import { extractText, extractImages } from 'unpdf';
import mammoth from 'mammoth';
import tesseract, { type Worker } from 'tesseract.js';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import path from 'path';
import os from 'os';

const { createWorker } = tesseract;

export interface ParsedSoilReport {
  farmerName: string;
  sampleId: string;
  labName: string;
  testDate: string;
  soilTexture: string;
  location: string;
  targetCrop: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  organicCarbon: number;
  ec: number;
  sulfur: number;
  zinc: number;
  iron: number;
  overallGrade: string;
  soilHealthStatus: string;
  summaryNotes: string;
  confidence: number;
  extractedFrom: string;
  extractionMethod: string;
  matchedFields: string[];
  matchedFieldsCount: number;
  rawTextPreview: string;
}

let ocrWorkerPromise: Promise<Worker> | null = null;

async function getOcrWorker(): Promise<Worker> {
  if (!ocrWorkerPromise) {
    const cachePath = path.join(os.tmpdir(), 'kisan-tesseract-cache');
    ocrWorkerPromise = createWorker('eng', 1, {
      cachePath,
      logger: () => {},
    }).catch((err) => {
      ocrWorkerPromise = null;
      throw err;
    });
  }
  return ocrWorkerPromise;
}

/**
 * Enhance contrast & convert JPEG/PNG image buffer to grayscale high-contrast PNG
 * for cleaner OCR on mobile camera photos of paper soil lab slips.
 */
function preprocessImageForOcr(buf: Buffer, mimeType: string): Buffer | null {
  try {
    let width = 0;
    let height = 0;
    let rgba: Uint8Array | Buffer | null = null;

    if (mimeType.includes('png') || (buf[0] === 0x89 && buf[1] === 0x50)) {
      const decoded = PNG.sync.read(buf);
      width = decoded.width;
      height = decoded.height;
      rgba = decoded.data;
    } else if (mimeType.includes('jpeg') || mimeType.includes('jpg') || (buf[0] === 0xff && buf[1] === 0xd8)) {
      const decoded = jpeg.decode(buf, { useTArray: true });
      width = decoded.width;
      height = decoded.height;
      rgba = decoded.data;
    }

    if (!rgba || !width || !height) return null;

    // Upscale small images (< 900px wide) by 2x for sharper Tesseract recognition
    const scale = width < 900 ? 2 : 1;
    const outW = width * scale;
    const outH = height * scale;

    // Compute luminance min/max (2nd & 98th percentile approx via histogram) for auto-contrast
    const hist = new Uint32Array(256);
    const totalPixels = width * height;
    for (let i = 0; i < totalPixels; i++) {
      const idx = i * 4;
      const lum = Math.round(0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2]);
      hist[lum]++;
    }

    let minLum = 0;
    let acc = 0;
    for (let v = 0; v < 256; v++) {
      acc += hist[v];
      if (acc >= totalPixels * 0.02) {
        minLum = v;
        break;
      }
    }
    let maxLum = 255;
    acc = 0;
    for (let v = 255; v >= 0; v--) {
      acc += hist[v];
      if (acc >= totalPixels * 0.02) {
        maxLum = v;
        break;
      }
    }
    const range = Math.max(20, maxLum - minLum);

    const png = new PNG({ width: outW, height: outH });
    for (let y = 0; y < outH; y++) {
      const sy = Math.floor(y / scale);
      for (let x = 0; x < outW; x++) {
        const sx = Math.floor(x / scale);
        const sIdx = (sy * width + sx) * 4;
        const dIdx = (y * outW + x) * 4;
        const lum = 0.299 * rgba[sIdx] + 0.587 * rgba[sIdx + 1] + 0.114 * rgba[sIdx + 2];
        const stretched = Math.max(0, Math.min(255, Math.round(((lum - minLum) / range) * 255)));
        png.data[dIdx] = stretched;
        png.data[dIdx + 1] = stretched;
        png.data[dIdx + 2] = stretched;
        png.data[dIdx + 3] = 255;
      }
    }
    return PNG.sync.write(png);
  } catch {
    return null;
  }
}

async function runLocalOcrOnBuffer(buf: Buffer, mimeType = 'image/png'): Promise<string> {
  const worker = await getOcrWorker();
  const preprocessed = preprocessImageForOcr(buf, mimeType);
  const firstInput = preprocessed || buf;

  const firstPass = await worker.recognize(firstInput);
  const firstText = (firstPass?.data?.text || '').trim();

  // If preprocessed image yielded very little text, try original buffer as fallback
  if (firstText.length < 30 && preprocessed) {
    const fallbackPass = await worker.recognize(buf);
    const fallbackText = (fallbackPass?.data?.text || '').trim();
    return fallbackText.length > firstText.length ? fallbackText : firstText;
  }

  return firstText;
}

/**
 * Extract embedded raw JPEG streams from a scanned PDF buffer (fallback if unpdf extractImages fails)
 */
function findEmbeddedJpegsInPdf(pdfBuf: Buffer): Buffer[] {
  const jpegs: Buffer[] = [];
  let offset = 0;
  while (offset < pdfBuf.length - 4) {
    const start = pdfBuf.indexOf(Buffer.from([0xff, 0xd8, 0xff]), offset);
    if (start === -1) break;
    const end = pdfBuf.indexOf(Buffer.from([0xff, 0xd9]), start + 3);
    if (end === -1) break;
    const slice = pdfBuf.subarray(start, end + 2);
    if (slice.length > 4096) {
      jpegs.push(slice);
    }
    offset = end + 2;
    if (jpegs.length >= 3) break;
  }
  return jpegs.sort((a, b) => b.length - a.length);
}

/**
 * Encode raw RGB/RGBA/Grayscale pixels extracted from unpdf into a PNG buffer for Tesseract OCR
 */
function rawImageToPngBuffer(img: {
  data: Uint8Array | Uint8ClampedArray;
  width: number;
  height: number;
  channels?: number;
}): Buffer {
  const png = new PNG({ width: img.width, height: img.height });
  const total = img.width * img.height;
  const channels = img.channels || Math.round(img.data.length / Math.max(1, total));
  for (let i = 0; i < total; i++) {
    const dIdx = i * 4;
    if (channels === 4) {
      png.data[dIdx] = img.data[i * 4];
      png.data[dIdx + 1] = img.data[i * 4 + 1];
      png.data[dIdx + 2] = img.data[i * 4 + 2];
      png.data[dIdx + 3] = 255;
    } else if (channels === 3) {
      png.data[dIdx] = img.data[i * 3];
      png.data[dIdx + 1] = img.data[i * 3 + 1];
      png.data[dIdx + 2] = img.data[i * 3 + 2];
      png.data[dIdx + 3] = 255;
    } else {
      const g = img.data[i];
      png.data[dIdx] = g;
      png.data[dIdx + 1] = g;
      png.data[dIdx + 2] = g;
      png.data[dIdx + 3] = 255;
    }
  }
  return PNG.sync.write(png);
}

/**
 * Extract full text from any uploaded Soil Report (PDF, Scanned PDF, DOCX, DOC, JPG, PNG, WebP, TXT, CSV)
 */
export async function extractDocumentTextLocally(params: {
  fileBase64?: string;
  mimeType?: string;
  fileName?: string;
  fileText?: string;
}): Promise<{ text: string; method: string }> {
  const { fileBase64, mimeType = '', fileName = '', fileText = '' } = params;

  if (fileText && fileText.trim().length > 0) {
    return { text: fileText.trim(), method: 'Direct Text / CSV Parser' };
  }

  if (!fileBase64 || typeof fileBase64 !== 'string') {
    return { text: '', method: 'No File Content' };
  }

  let rawBase64 = fileBase64.trim();
  let detectedMime = mimeType.toLowerCase();
  if (rawBase64.startsWith('data:')) {
    const commaIdx = rawBase64.indexOf(',');
    if (commaIdx !== -1) {
      const header = rawBase64.substring(0, commaIdx).toLowerCase();
      const mimeMatch = header.match(/^data:([^;]+)/);
      if (mimeMatch) detectedMime = mimeMatch[1];
      rawBase64 = rawBase64.substring(commaIdx + 1);
    }
  }

  const buf = Buffer.from(rawBase64.replace(/\s+/g, ''), 'base64');
  const lowerName = fileName.toLowerCase();

  // 1. Plain text / CSV
  if (
    detectedMime.includes('text/plain') ||
    detectedMime.includes('text/csv') ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.csv')
  ) {
    return { text: buf.toString('utf8'), method: 'Plain Text / CSV Parser' };
  }

  // 2. PDF (Digital PDF text layer + Automatic Scanned PDF OCR fallback)
  const isPdf =
    detectedMime.includes('pdf') ||
    lowerName.endsWith('.pdf') ||
    buf.subarray(0, 5).toString('ascii') === '%PDF-';

  if (isPdf) {
    let pdfText = '';
    try {
      const result = await extractText(new Uint8Array(buf), { mergePages: true });
      pdfText = (typeof result.text === 'string' ? result.text : '').trim();
    } catch (err) {
      console.warn('unpdf extractText failed, falling back:', err);
    }

    // If selectable text is sufficient, use it directly
    if (pdfText.length >= 25) {
      return { text: pdfText, method: 'PDF Document Parser (Local)' };
    }

    // Otherwise this is likely a SCANNED / Image-only PDF -> Extract embedded image(s) and OCR!
    const ocrChunks: string[] = [];
    try {
      const pageImages = await extractImages(new Uint8Array(buf), 1);
      if (pageImages && pageImages.length > 0) {
        const sorted = [...pageImages].sort((a, b) => b.width * b.height - a.width * a.height);
        for (const img of sorted.slice(0, 2)) {
          if (img.width >= 100 && img.height >= 80) {
            const pngBuf = rawImageToPngBuffer(img);
            const ocrText = await runLocalOcrOnBuffer(pngBuf, 'image/png');
            if (ocrText) ocrChunks.push(ocrText);
          }
        }
      }
    } catch (imgErr) {
      console.warn('unpdf extractImages fallback:', imgErr);
    }

    if (ocrChunks.length === 0) {
      const embeddedJpegs = findEmbeddedJpegsInPdf(buf);
      for (const jpgBuf of embeddedJpegs.slice(0, 2)) {
        try {
          const ocrText = await runLocalOcrOnBuffer(jpgBuf, 'image/jpeg');
          if (ocrText) ocrChunks.push(ocrText);
        } catch {
          // skip corrupted embedded jpeg
        }
      }
    }

    if (ocrChunks.length > 0) {
      return {
        text: [pdfText, ...ocrChunks].filter(Boolean).join('\n'),
        method: 'Scanned PDF Local OCR (Tesseract)',
      };
    }

    return { text: pdfText, method: 'PDF Document Parser (Local)' };
  }

  // 3. DOCX (Word OpenXML)
  const isDocx =
    detectedMime.includes('wordprocessingml') ||
    lowerName.endsWith('.docx') ||
    (buf[0] === 0x50 && buf[1] === 0x4b && (lowerName.endsWith('.docx') || lowerName.endsWith('.doc')));

  if (isDocx) {
    try {
      const res = await mammoth.extractRawText({ buffer: buf });
      if (res.value && res.value.trim().length > 0) {
        return { text: res.value.trim(), method: 'Word Document (.docx) Parser' };
      }
    } catch (err) {
      console.warn('mammoth docx parse failed:', err);
    }
  }

  // 4. JPG / PNG / WebP / BMP Images -> Local Tesseract OCR
  const isImage =
    detectedMime.startsWith('image/') ||
    /\.(jpg|jpeg|png|webp|bmp|tif|tiff)$/i.test(lowerName) ||
    (buf[0] === 0xff && buf[1] === 0xd8) ||
    (buf[0] === 0x89 && buf[1] === 0x50);

  if (isImage) {
    const ocrText = await runLocalOcrOnBuffer(buf, detectedMime || 'image/jpeg');
    return { text: ocrText, method: 'Local Image OCR (Tesseract)' };
  }

  // 5. Legacy .doc or generic document fallback
  const slice = buf.subarray(0, 300_000).toString('latin1');
  const segments = slice.match(/[A-Za-z0-9%.,:/()\-_=+\s]{3,}/g);
  return {
    text: segments ? segments.join(' ') : '',
    method: 'Document Text Scanner',
  };
}

/**
 * Clean OCR / PDF text quirks before extracting numeric soil parameters
 */
function normalizeReportText(raw: string): string {
  return raw
    // Fix OCR letter 'O' used in decimals like O.45 -> 0.45
    .replace(/\b[Oo](\.\d+)/g, '0$1')
    // Fix European/OCR comma decimals like 7,2 or 0,48 -> 7.2 / 0.48
    .replace(/(\d),(\d{1,2})\b/g, '$1.$2')
    // Remove soil-water suspension ratios like (1:2), (1:2.5), 1:2.5, (1:5) so pH regex doesn't grab them
    .replace(/\(?\s*1\s*[:/]\s*2(?:\.5)?\s*\)?/gi, ' ')
    .replace(/\(?\s*1\s*[:/]\s*5\s*\)?/gi, ' ')
    // Normalize chemical formulas so digits inside P2O5 / K2O / CaCO3 are not captured as values
    .replace(/\bP2O5\b/gi, 'Phosphate')
    .replace(/\bP205\b/gi, 'Phosphate')
    .replace(/\bK2O\b/gi, 'Potash')
    .replace(/\bK20\b/gi, 'Potash')
    // Normalize weird unicode dashes/pipes/bullets
    .replace(/[|•·–—]/g, ' ')
    .replace(/\r\n/g, '\n');
}

/**
 * Search lines first (for tabular Soil Health Cards), then full text,
 * extracting the first valid numeric value in [min, max] after any label pattern.
 */
function extractNumericParameter(
  lines: string[],
  fullText: string,
  labelRegex: RegExp,
  minVal: number,
  maxVal: number,
  options?: { preferDecimal?: boolean }
): number | null {
  // Pass 1: Line-by-line (best for tables like "4. Available Nitrogen (N)   kg/ha   195.4   Low   280-560")
  for (const line of lines) {
    const match = line.match(labelRegex);
    if (!match || match.index === undefined) continue;

    // Inspect substring AFTER the matched label on this line
    const afterLabel = line.slice(match.index + match[0].length);
    // Strip standard range pairs like "280 - 560" or "0.50-0.75" ONLY if there's already a standalone value before them
    const numMatches = Array.from(afterLabel.matchAll(/(?<![A-Za-z0-9.])(\d{1,4}(?:\.\d{1,3})?)(?![A-Za-z])/g));

    const validNums: number[] = [];
    for (const nm of numMatches) {
      const val = parseFloat(nm[1]);
      if (!Number.isNaN(val) && val >= minVal && val <= maxVal) {
        validNums.push(val);
      }
    }

    if (validNums.length > 0) {
      if (options?.preferDecimal) {
        const dec = validNums.find((v) => !Number.isInteger(v));
        if (dec !== undefined) return dec;
      }
      return validNums[0];
    }
  }

  // Pass 2: Cross-line window (handles PDFs where label is on line N and value is on line N+1)
  const globalMatch = fullText.match(labelRegex);
  if (globalMatch && globalMatch.index !== undefined) {
    const windowStr = fullText.slice(globalMatch.index + globalMatch[0].length, globalMatch.index + globalMatch[0].length + 90);
    const numMatches = Array.from(windowStr.matchAll(/(?<![A-Za-z0-9.])(\d{1,4}(?:\.\d{1,3})?)(?![A-Za-z])/g));
    for (const nm of numMatches) {
      const val = parseFloat(nm[1]);
      if (!Number.isNaN(val) && val >= minVal && val <= maxVal) {
        return val;
      }
    }
  }

  return null;
}

export function parseSoilReportFromText(params: {
  rawText: string;
  fileName?: string;
  extractionMethod: string;
}): ParsedSoilReport {
  const { rawText, fileName = '', extractionMethod } = params;
  const normalized = normalizeReportText(rawText || '');
  const lines = normalized
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const flatText = lines.join(' ');

  const matchedFields: string[] = [];

  // Extract Nitrogen (kg/ha) — range 15 to 1200
  const nVal = extractNumericParameter(
    lines,
    flatText,
    /(?:available\s+)?(?:nitrogen|नाइट्रोजन|नत्रजन|\(n\)|\bn\s*[:=\-])/i,
    15,
    1200
  );
  if (nVal !== null) matchedFields.push('Nitrogen (N)');

  // Extract Phosphorus (kg/ha) — range 1 to 250
  const pVal = extractNumericParameter(
    lines,
    flatText,
    /(?:available\s+)?(?:phosphorus|phosphorous|phosphate|फॉस्फोरस|स्फुरद|\(p\)|\bp\s*[:=\-])/i,
    1,
    250
  );
  if (pVal !== null) matchedFields.push('Phosphorus (P)');

  // Extract Potassium (kg/ha) — range 15 to 1200
  const kVal = extractNumericParameter(
    lines,
    flatText,
    /(?:available\s+)?(?:potassium|potash|पोटाश|पोटैशियम|\(k\)|\bk\s*[:=\-])/i,
    15,
    1200
  );
  if (kVal !== null) matchedFields.push('Potassium (K)');

  // Extract pH — range 3.5 to 10.5
  const phVal = extractNumericParameter(
    lines,
    flatText,
    /(?:soil\s+reaction|soil\s+p\.?\s*h\.?|\bp\.?\s*h\.?\b|पी\.?\s*एच)/i,
    3.5,
    10.5,
    { preferDecimal: true }
  );
  if (phVal !== null) matchedFields.push('Soil pH');

  // Extract Organic Carbon (%) — range 0.05 to 5.0
  const ocVal = extractNumericParameter(
    lines,
    flatText,
    /(?:organic\s+carbon|org\.?\s*carbon|जैविक\s+कार्बन|\(oc\)|\boc\b)/i,
    0.05,
    5.0,
    { preferDecimal: true }
  );
  if (ocVal !== null) matchedFields.push('Organic Carbon (OC)');

  // Extract Electrical Conductivity (dS/m) — range 0.01 to 12.0
  const ecVal = extractNumericParameter(
    lines,
    flatText,
    /(?:electrical\s+conductivity|conductivity|\(ec\)|\bec\b)/i,
    0.01,
    12.0,
    { preferDecimal: true }
  );
  if (ecVal !== null) matchedFields.push('EC');

  // Optional Micronutrients (S, Zn, Fe)
  const sVal = extractNumericParameter(lines, flatText, /(?:available\s+)?(?:sulphur|sulfur|\(s\))/i, 1, 100);
  const znVal = extractNumericParameter(lines, flatText, /(?:available\s+)?(?:zinc|\(zn\))/i, 0.05, 20);
  const feVal = extractNumericParameter(lines, flatText, /(?:available\s+)?(?:iron|\(fe\))/i, 0.5, 50);

  // Metadata extraction
  const farmerMatch = normalized.match(/(?:farmer(?:'s)?[ \t]*name|name[ \t]+of[ \t]+farmer|किसान[ \t]+का[ \t]+नाम)[ \t]*[:=\-]?[ \t]*([A-Za-z][A-Za-z .]{2,35})/i);
  const sampleIdMatch = normalized.match(/(?:sample[ \t]*(?:id|no\.?|number)|card[ \t]*(?:no\.?|id)|shc[ \t]*(?:no\.?|id))[ \t]*[:=\-#]?[ \t]*([A-Z0-9/\-]{4,24})/i);
  const labMatch = normalized.match(/(?:lab(?:oratory)?[ \t]*name|testing[ \t]+lab(?:oratory)?)[ \t]*[:=\-]?[ \t]*([A-Za-z0-9, .()\-]{5,65})/i);
  const cropMatch = flatText.match(/\b(Tomato|Potato|Wheat|Rice|Paddy|Cotton|Sugarcane|Corn|Maize|Soybean|Mustard|Onion|Chilli|Banana)\b/i);
  const textureMatch = flatText.match(/\b(Alluvial\s+Loam|Sandy\s+Loam|Clay\s+Loam|Black\s+Cotton|Red\s+Lateritic|Silty\s+Loam|Loamy|Sandy|Clayey)\b/i);

  const clampedN = Math.round(Math.min(700, Math.max(50, nVal ?? 240)));
  const clampedP = Math.round(Math.min(150, Math.max(2, pVal ?? 18)) * 10) / 10;
  const clampedK = Math.round(Math.min(600, Math.max(30, kVal ?? 210)));
  const clampedPh = Math.round(Math.min(10, Math.max(4, phVal ?? 6.8)) * 10) / 10;
  const clampedOc = Math.round(Math.min(2.5, Math.max(0.1, ocVal ?? 0.52)) * 100) / 100;
  const clampedEc = Math.round(Math.min(4.0, Math.max(0.05, ecVal ?? 0.42)) * 100) / 100;

  // Derive ICAR Fertility Grade
  const deficiencies: string[] = [];
  if (clampedN < 280) deficiencies.push('Low Nitrogen');
  if (clampedP < 10) deficiencies.push('Low Phosphorus');
  if (clampedK < 110) deficiencies.push('Low Potassium');
  if (clampedPh < 6.0) deficiencies.push('Acidic Soil');
  if (clampedPh > 8.0) deficiencies.push('Alkaline Soil');
  if (clampedOc < 0.5) deficiencies.push('Low Organic Carbon');

  const overallGrade =
    deficiencies.length === 0
      ? 'Grade A (Optimal Soil Fertility)'
      : deficiencies.length <= 2
        ? `Grade B (${deficiencies.join(' & ')})`
        : `Grade C (${deficiencies.slice(0, 2).join(' & ')})`;

  let targetCrop = 'Tomato';
  if (cropMatch) {
    const lowerCrop = cropMatch[1].toLowerCase();
    if (lowerCrop === 'maize') targetCrop = 'Corn';
    else if (lowerCrop === 'paddy') targetCrop = 'Rice';
    else targetCrop = lowerCrop.charAt(0).toUpperCase() + lowerCrop.slice(1);
  }

  const matchedFieldsCount = matchedFields.length;
  const confidence =
    matchedFieldsCount >= 4
      ? 0.96
      : matchedFieldsCount === 3
        ? 0.91
        : matchedFieldsCount >= 1
          ? 0.84
          : 0.45;

  const summaryNotes =
    matchedFieldsCount > 0
      ? `${extractionMethod} successfully extracted ${matchedFieldsCount} parameter(s) (${matchedFields.join(', ')}) from ${fileName || 'your report'}.`
      : `Could not detect clear N, P, K, pH, or Organic Carbon labels inside ${fileName || 'this file'} (${extractionMethod}). Please check the extracted text preview below, upload a sharper photo/PDF, or enter values using the manual sliders.`;

  return {
    farmerName: farmerMatch ? farmerMatch[1].trim() : 'Farm Soil Sample',
    sampleId: sampleIdMatch ? sampleIdMatch[1].trim() : 'SHC-' + Math.floor(1000 + Math.random() * 9000),
    labName: labMatch ? labMatch[1].trim() : 'ICAR Soil Health Analysis Lab',
    testDate: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    soilTexture: textureMatch ? `${textureMatch[1]} Soil` : 'Loamy Agricultural Soil',
    location: 'Local Farm Plot',
    targetCrop,
    nitrogen: clampedN,
    phosphorus: clampedP,
    potassium: clampedK,
    ph: clampedPh,
    organicCarbon: clampedOc,
    ec: clampedEc,
    sulfur: sVal !== null ? Math.round(sVal * 10) / 10 : 11.5,
    zinc: znVal !== null ? Math.round(znVal * 100) / 100 : 0.65,
    iron: feVal !== null ? Math.round(feVal * 10) / 10 : 5.1,
    overallGrade,
    soilHealthStatus:
      deficiencies.length === 0
        ? 'All primary macronutrients and soil reaction are within optimal ICAR ranges.'
        : `Attention needed: ${deficiencies.join(', ')}. Follow the ICAR fertilizer prescription below.`,
    summaryNotes,
    confidence,
    extractedFrom: fileName || 'Soil Report',
    extractionMethod,
    matchedFields,
    matchedFieldsCount,
    rawTextPreview: (rawText || '').trim().slice(0, 700),
  };
}
