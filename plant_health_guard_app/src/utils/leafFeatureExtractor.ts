// Shared 100% Local Visual Feature Extractor, Botanical Descriptor Engine & Trained Local Classifier
// Uses 96x96 green-envelope segmentation (eliminating drop shadows), chlorophyll-loss (rgShift)
// interior lesion detection, speckle vs. blotch topology, parallel vs. netted venation anisotropy,
// 8-orientation dHash (rotation/flip-invariant), and a locally trained regularized linear classifier.
// Runs identically in Browser (<canvas>) and Node (jpeg-js / pngjs) with zero external API calls.

export interface LeafPathologyMetrics {
  greenRatio: number;
  darkGreenRatio: number;
  lightGreenRatio: number;
  yellowRatio: number;
  rustRatio: number;
  brownRatio: number;
  darkNecroticRatio: number;
  whiteRatio: number;
  // Interior (eroded-mask, chlorophyll-loss calibrated) lesion metrics
  interiorGreenRatio: number;
  interiorYellowRatio: number;
  interiorRustRatio: number;
  interiorBrownRatio: number;
  interiorDarkSpotRatio: number;
  interiorWhiteMildewRatio: number;
  // Advanced botanical & lesion-morphology descriptors
  speckleDensity: number;
  largeBlotchRatio: number;
  marginYellowRatio: number;
  jetBlackSpotRatio: number;
  veinAnisotropy: number;
  lesionSeverity: number;
  plantPixelRatio: number;
  leafCoverage: number;
  aspectRatio: number;
  textureEnergy: number;
  chlorosisIndex: number;
  compactness: number;
  spotContrast: number;
}

export interface LeafVisualFeatures {
  // Primary 64-bit difference hash stored as 16-char hex string
  dHash: string;
  // 8 dihedral symmetry dHashes (0/90/180/270 deg + horizontal flips) for rotation/flip-invariant exact matching
  dHashes?: string[];
  // 24-bin Hue histogram over foreground leaf pixels
  hueHist: number[];
  // 8-bin Saturation histogram over foreground leaf pixels
  satHist: number[];
  // 8-bin Value (brightness) histogram over foreground leaf pixels
  valHist: number[];
  // 25-bin (5x5) lighting-invariant opponent chromaticity (R-G vs Y-B) histogram over leaf foreground
  chromaHist: number[];
  // Pathology, interior lesion, texture & leaf shape descriptors
  pathology: LeafPathologyMetrics;
}

export interface LeafHealthAssessment {
  verdict: 'healthy' | 'mild_stress' | 'diseased';
  dominantSymptom:
    | 'healthy'
    | 'rust'
    | 'powdery_mildew'
    | 'yellow_curl'
    | 'dark_spot_scab'
    | 'brown_blight'
    | 'leaf_spot';
  lesionSeverity: number;
  isLikelyPlant: boolean;
  summary: string;
}

export interface LeafTrainingSample {
  id: string;
  fileName: string;
  imageUrl: string;
  plantVillageClass: string;
  crop: string;
  diseaseName: string;
  isHealthy: boolean;
  features: LeafVisualFeatures;
}

export interface TrainedLinearModel {
  classes: string[];
  featureMean: number[];
  featureStd: number[];
  // weights[classIdx][featureIdx], bias[classIdx]
  weights: number[][];
  bias: number[];
}

export interface VisualMatchCandidate {
  plantVillageClass: string;
  crop: string;
  diseaseName: string;
  isHealthy: boolean;
  score: number; // 0..1 calibrated confidence
  distance: number;
  dHashDistance: number;
  matchedSampleUrl: string;
  matchedFileName: string;
}

const GRID_SIZE = 96;

function rgbToHsv(r255: number, g255: number, b255: number): [number, number, number] {
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const v = max;
  const s = max === 0 ? 0 : d / max;
  let h = 0;
  if (d > 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
    if (h < 0) h += 360;
  }
  return [h, s, v];
}

// Bilinear resize of RGBA buffer into a dstW x dstH RGBA Uint8Array
function resizeRgba(
  src: Uint8Array | Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): Uint8Array {
  const out = new Uint8Array(dstW * dstH * 4);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;

  for (let y = 0; y < dstH; y++) {
    const sy = Math.min(srcH - 1, (y + 0.5) * scaleY - 0.5);
    const y0 = Math.max(0, Math.floor(sy));
    const y1 = Math.min(srcH - 1, y0 + 1);
    const fy = Math.max(0, sy - y0);

    for (let x = 0; x < dstW; x++) {
      const sx = Math.min(srcW - 1, (x + 0.5) * scaleX - 0.5);
      const x0 = Math.max(0, Math.floor(sx));
      const x1 = Math.min(srcW - 1, x0 + 1);
      const fx = Math.max(0, sx - x0);

      const i00 = (y0 * srcW + x0) * 4;
      const i10 = (y0 * srcW + x1) * 4;
      const i01 = (y1 * srcW + x0) * 4;
      const i11 = (y1 * srcW + x1) * 4;
      const oi = (y * dstW + x) * 4;

      for (let c = 0; c < 3; c++) {
        const top = src[i00 + c] * (1 - fx) + src[i10 + c] * fx;
        const bot = src[i01 + c] * (1 - fx) + src[i11 + c] * fx;
        out[oi + c] = Math.round(top * (1 - fy) + bot * fy);
      }
      out[oi + 3] = 255;
    }
  }
  return out;
}

// Transform a square RGBA grid by dihedral symmetry index (0..7)
export function transformSquareRgba(rgba: Uint8Array, size: number, sym: number): Uint8Array {
  if (sym === 0) return rgba;
  const out = new Uint8Array(size * size * 4);
  const flip = sym >= 4;
  const rot = sym % 4;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let sx = flip ? size - 1 - x : x;
      let sy = y;
      if (rot === 1) {
        const tx = sx;
        sx = sy;
        sy = size - 1 - tx;
      } else if (rot === 2) {
        sx = size - 1 - sx;
        sy = size - 1 - sy;
      } else if (rot === 3) {
        const tx = sx;
        sx = size - 1 - sy;
        sy = tx;
      }
      const srcIdx = (sy * size + sx) * 4;
      const dstIdx = (y * size + x) * 4;
      out[dstIdx] = rgba[srcIdx];
      out[dstIdx + 1] = rgba[srcIdx + 1];
      out[dstIdx + 2] = rgba[srcIdx + 2];
      out[dstIdx + 3] = 255;
    }
  }
  return out;
}

// Compute 64-bit dHash (9x8 grayscale luminance comparison)
function computeDHash(rgba: Uint8Array, w: number, h: number): string {
  const small = resizeRgba(rgba, w, h, 9, 8);
  const gray = new Float32Array(9 * 8);
  for (let i = 0; i < 9 * 8; i++) {
    const p = i * 4;
    gray[i] = 0.299 * small[p] + 0.587 * small[p + 1] + 0.114 * small[p + 2];
  }

  let hex = '';
  let nibble = 0;
  let bitCount = 0;
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const bit = gray[y * 9 + x] > gray[y * 9 + x + 1] ? 1 : 0;
      nibble = (nibble << 1) | bit;
      bitCount++;
      if (bitCount === 4) {
        hex += nibble.toString(16);
        nibble = 0;
        bitCount = 0;
      }
    }
  }
  return hex;
}

function computeDihedralDHashes(rgba96: Uint8Array): string[] {
  const hashes: string[] = [];
  for (let sym = 0; sym < 8; sym++) {
    const transformed = transformSquareRgba(rgba96, GRID_SIZE, sym);
    hashes.push(computeDHash(transformed, GRID_SIZE, GRID_SIZE));
  }
  return hashes;
}

export function hammingDistanceHex(a: string, b: string): number {
  if (!a || !b || a.length !== b.length) return 64;
  let dist = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x > 0) {
      dist += x & 1;
      x >>= 1;
    }
  }
  return dist;
}

function minDHashDistance(a: LeafVisualFeatures, b: LeafVisualFeatures): number {
  const aHashes = a.dHashes && a.dHashes.length > 0 ? a.dHashes : [a.dHash];
  const bHashes = b.dHashes && b.dHashes.length > 0 ? b.dHashes : [b.dHash];
  let best = 64;
  // Comparing a's primary hash against all 8 orientations of b covers all dihedral symmetries!
  const primaryA = aHashes[0];
  for (let i = 0; i < bHashes.length; i++) {
    const d = hammingDistanceHex(primaryA, bHashes[i]);
    if (d < best) best = d;
  }
  if (bHashes.length === 1 && aHashes.length > 1) {
    const primaryB = bHashes[0];
    for (let i = 1; i < aHashes.length; i++) {
      const d = hammingDistanceHex(aHashes[i], primaryB);
      if (d < best) best = d;
    }
  }
  return best;
}

function round3(v: number): number {
  return Math.round(v * 1000) / 1000;
}

export function extractLeafVisualFeatures(
  rawRgba: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number
): LeafVisualFeatures {
  const rgba = resizeRgba(rawRgba, width, height, GRID_SIZE, GRID_SIZE);
  const dHashes = computeDihedralDHashes(rgba);
  const dHash = dHashes[0];
  const totalPixels = GRID_SIZE * GRID_SIZE;

  // Estimate background RGB from border ring (3px)
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgCount = 0;
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (x < 3 || x >= GRID_SIZE - 3 || y < 3 || y >= GRID_SIZE - 3) {
        const idx = (y * GRID_SIZE + x) * 4;
        const br = rgba[idx];
        const bg = rgba[idx + 1];
        const bb = rgba[idx + 2];
        // Skip pure black rotation-padding corners (e.g., 30deg augmented PlantVillage images)
        if (br < 12 && bg < 12 && bb < 12) continue;
        bgR += br;
        bgG += bg;
        bgB += bb;
        bgCount++;
      }
    }
  }
  bgR /= Math.max(1, bgCount);
  bgG /= Math.max(1, bgCount);
  bgB /= Math.max(1, bgCount);
  const [bgH, bgS] = rgbToHsv(bgR, bgG, bgB);
  const borderIsGreenFoliage = bgH >= 50 && bgH <= 165 && bgS >= 0.16;

  const luma = new Float32Array(totalPixels);
  const hueArr = new Float32Array(totalPixels);
  const satArr = new Float32Array(totalPixels);
  const valArr = new Float32Array(totalPixels);
  const rgArr = new Float32Array(totalPixels);
  const greenSeed = new Uint8Array(totalPixels);

  let greenSeedCount = 0;
  let plantPixelCount = 0;

  // Pass 1: Extract HSV, luminance, normalized (R-G)/(R+G+B), and true foliage seeds
  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const p = y * GRID_SIZE + x;
      const idx = p * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const [h, s, v] = rgbToHsv(r, g, b);

      hueArr[p] = h;
      satArr[p] = s;
      valArr[p] = v;
      luma[p] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      rgArr[p] = (r - g) / Math.max(1, r + g + b);

      const isGreenSeed = h >= 44 && h <= 172 && s >= 0.13 && v >= 0.10;
      const isWarmProduceOrLesion =
        (h >= 12 && h < 44 && s >= 0.24 && v >= 0.16) ||
        ((h < 12 || h >= 335) && s >= 0.30 && v >= 0.18);

      if (isGreenSeed) {
        greenSeed[p] = 1;
        greenSeedCount++;
        plantPixelCount++;
      } else if (isWarmProduceOrLesion) {
        plantPixelCount++;
      }
    }
  }

  // Pass 2: Build Green-Envelope (row & column bounds of green foliage)
  const rowMinX = new Int16Array(GRID_SIZE).fill(GRID_SIZE);
  const rowMaxX = new Int16Array(GRID_SIZE).fill(-1);
  const colMinY = new Int16Array(GRID_SIZE).fill(GRID_SIZE);
  const colMaxY = new Int16Array(GRID_SIZE).fill(-1);

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      if (greenSeed[y * GRID_SIZE + x]) {
        if (x < rowMinX[y]) rowMinX[y] = x;
        if (x > rowMaxX[y]) rowMaxX[y] = x;
        if (y < colMinY[x]) colMinY[x] = y;
        if (y > colMaxY[x]) colMaxY[x] = y;
      }
    }
  }

  const hasSubstantialGreenLeaf = greenSeedCount >= Math.floor(totalPixels * 0.04);
  const mask = new Uint8Array(totalPixels);
  let minX = GRID_SIZE;
  let maxX = 0;
  let minY = GRID_SIZE;
  let maxY = 0;
  let leafPixelCount = 0;

  for (let y = 0; y < GRID_SIZE; y++) {
    for (let x = 0; x < GRID_SIZE; x++) {
      const p = y * GRID_SIZE + x;
      const idx = p * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const h = hueArr[p];
      const s = satArr[p];
      const v = valArr[p];

      const bgDist = Math.abs(r - bgR) + Math.abs(g - bgG) + Math.abs(b - bgB);
      const isPureBlackBg = r < 16 && g < 16 && b < 16;
      const isPureWhiteBg = r > 238 && g > 238 && b > 238 && s < 0.09;
      const isGrayTable = s < 0.14 && (h < 18 || h > 175) && v > 0.16 && v < 0.90;
      const isSkyOrBlueBg = h > 178 && h < 318 && s >= 0.14;
      const isCloseToNonGreenBorder = !borderIsGreenFoliage && bgDist < 46 && !greenSeed[p];

      const insideGreenEnvelope =
        hasSubstantialGreenLeaf &&
        x >= rowMinX[y] &&
        x <= rowMaxX[y] &&
        y >= colMinY[x] &&
        y <= colMaxY[x];

      let isForeground = false;
      if (greenSeed[p]) {
        isForeground = true;
      } else if (hasSubstantialGreenLeaf) {
        if (insideGreenEnvelope && !isPureBlackBg && !isPureWhiteBg && !isSkyOrBlueBg && !isCloseToNonGreenBorder) {
          const isDropShadowGap = v < 0.14 && s < 0.20;
          if (!isDropShadowGap) {
            isForeground = true;
          }
        }
      } else {
        const isWarmChroma = (h < 45 || h >= 330) && s >= 0.20 && v >= 0.12 && v <= 0.85;
        if (
          !isPureBlackBg &&
          !isPureWhiteBg &&
          !isGrayTable &&
          !isSkyOrBlueBg &&
          !isCloseToNonGreenBorder &&
          (isWarmChroma || (bgDist > 72 && s >= 0.14 && v >= 0.12))
        ) {
          isForeground = true;
        }
      }

      if (isForeground) {
        mask[p] = 1;
        leafPixelCount++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  // Fallback to center 60% if mask is too small
  if (leafPixelCount < Math.floor(totalPixels * 0.03)) {
    minX = Math.floor(GRID_SIZE * 0.2);
    maxX = Math.floor(GRID_SIZE * 0.8);
    minY = Math.floor(GRID_SIZE * 0.2);
    maxY = Math.floor(GRID_SIZE * 0.8);
    leafPixelCount = 0;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        mask[y * GRID_SIZE + x] = 1;
        leafPixelCount++;
      }
    }
  }

  // Pass 3: Build 2px eroded interior mask
  const interiorMask = new Uint8Array(totalPixels);
  let interiorCount = 0;
  for (let y = Math.max(2, minY); y <= Math.min(GRID_SIZE - 3, maxY); y++) {
    for (let x = Math.max(2, minX); x <= Math.min(GRID_SIZE - 3, maxX); x++) {
      const p = y * GRID_SIZE + x;
      if (!mask[p]) continue;
      if (
        mask[p - 1] &&
        mask[p + 1] &&
        mask[p - 2] &&
        mask[p + 2] &&
        mask[p - GRID_SIZE] &&
        mask[p + GRID_SIZE] &&
        mask[p - 2 * GRID_SIZE] &&
        mask[p + 2 * GRID_SIZE] &&
        mask[p - GRID_SIZE - 1] &&
        mask[p - GRID_SIZE + 1] &&
        mask[p + GRID_SIZE - 1] &&
        mask[p + GRID_SIZE + 1]
      ) {
        interiorMask[p] = 1;
        interiorCount++;
      }
    }
  }

  if (interiorCount < Math.max(40, Math.floor(leafPixelCount * 0.15))) {
    interiorCount = 0;
    for (let y = Math.max(1, minY); y <= Math.min(GRID_SIZE - 2, maxY); y++) {
      for (let x = Math.max(1, minX); x <= Math.min(GRID_SIZE - 2, maxX); x++) {
        const p = y * GRID_SIZE + x;
        if (mask[p] && mask[p - 1] && mask[p + 1] && mask[p - GRID_SIZE] && mask[p + GRID_SIZE]) {
          interiorMask[p] = 1;
          interiorCount++;
        }
      }
    }
  }
  const useInteriorMask = interiorCount >= 30;
  const effectiveInteriorDenom = Math.max(1, useInteriorMask ? interiorCount : leafPixelCount);

  // Pass 4: Compute leaf's own healthy chlorophyll baseline (30th percentile of rg)
  const rgSamples: number[] = [];
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const p = y * GRID_SIZE + x;
      if (mask[p] && (!useInteriorMask || interiorMask[p])) {
        rgSamples.push(rgArr[p]);
      }
    }
  }
  rgSamples.sort((a, b) => a - b);
  const rgBaseline =
    rgSamples.length > 0
      ? Math.min(-0.02, rgSamples[Math.floor(rgSamples.length * 0.30)])
      : -0.08;

  // Pass 5: Fast integral images of foreground luminance & rg for 9x9 local contrast
  const stride = GRID_SIZE + 1;
  const intLuma = new Float32Array(stride * stride);
  const intRg = new Float32Array(stride * stride);
  const intCount = new Int32Array(stride * stride);
  for (let y = 0; y < GRID_SIZE; y++) {
    let rowLuma = 0;
    let rowRg = 0;
    let rowCnt = 0;
    for (let x = 0; x < GRID_SIZE; x++) {
      const p = y * GRID_SIZE + x;
      if (mask[p]) {
        rowLuma += luma[p];
        rowRg += rgArr[p];
        rowCnt += 1;
      }
      const cur = (y + 1) * stride + (x + 1);
      const above = y * stride + (x + 1);
      intLuma[cur] = intLuma[above] + rowLuma;
      intRg[cur] = intRg[above] + rowRg;
      intCount[cur] = intCount[above] + rowCnt;
    }
  }

  const getLocalStats = (cx: number, cy: number, radius: number): { meanLuma: number; meanRg: number } => {
    const x0 = Math.max(0, cx - radius);
    const y0 = Math.max(0, cy - radius);
    const x1 = Math.min(GRID_SIZE - 1, cx + radius) + 1;
    const y1 = Math.min(GRID_SIZE - 1, cy + radius) + 1;
    const cnt =
      intCount[y1 * stride + x1] -
      intCount[y0 * stride + x1] -
      intCount[y1 * stride + x0] +
      intCount[y0 * stride + x0];
    if (cnt <= 0) return { meanLuma: luma[cy * GRID_SIZE + cx], meanRg: rgArr[cy * GRID_SIZE + cx] };
    const sumL =
      intLuma[y1 * stride + x1] -
      intLuma[y0 * stride + x1] -
      intLuma[y1 * stride + x0] +
      intLuma[y0 * stride + x0];
    const sumR =
      intRg[y1 * stride + x1] -
      intRg[y0 * stride + x1] -
      intRg[y1 * stride + x0] +
      intRg[y0 * stride + x0];
    return { meanLuma: sumL / cnt, meanRg: sumR / cnt };
  };

  const hueHist = new Array<number>(24).fill(0);
  const satHist = new Array<number>(8).fill(0);
  const valHist = new Array<number>(8).fill(0);
  const chromaHist = new Array<number>(25).fill(0);
  const lesionMap = new Uint8Array(totalPixels);

  let green = 0;
  let darkGreen = 0;
  let lightGreen = 0;
  let yellow = 0;
  let rust = 0;
  let brown = 0;
  let darkNecrotic = 0;
  let white = 0;

  let intGreen = 0;
  let intYellow = 0;
  let intRust = 0;
  let intBrown = 0;
  let intDarkSpot = 0;
  let intWhiteMildew = 0;
  let jetBlackSpots = 0;
  let marginYellow = 0;
  let marginPixels = 0;

  let hueWeightTotal = 0;
  let gradSum = 0;
  let gxSum = 0;
  let gySum = 0;
  let gradCount = 0;
  let perimeter = 0;

  let lumaSum = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const p = y * GRID_SIZE + x;
      if (mask[p]) lumaSum += luma[p];
    }
  }
  const meanLuma = lumaSum / Math.max(1, leafPixelCount);
  let lumaVarSum = 0;

  // Pass 6: Histograms & chlorophyll-loss lesion scoring
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const p = y * GRID_SIZE + x;
      if (!mask[p]) continue;

      const idx = p * 4;
      const r = rgba[idx];
      const g = rgba[idx + 1];
      const b = rgba[idx + 2];
      const h = hueArr[p];
      const s = satArr[p];
      const v = valArr[p];
      const lum = luma[p];
      const rg = rgArr[p];

      const isEdge =
        x === 0 ||
        x === GRID_SIZE - 1 ||
        y === 0 ||
        y === GRID_SIZE - 1 ||
        !mask[p - 1] ||
        !mask[p + 1] ||
        !mask[p - GRID_SIZE] ||
        !mask[p + GRID_SIZE];
      if (isEdge) perimeter++;

      const dl = lum - meanLuma;
      lumaVarSum += dl * dl;

      const hBin = Math.min(23, Math.floor((h / 360) * 24));
      const sBin = Math.min(7, Math.floor(s * 8));
      const vBin = Math.min(7, Math.floor(v * 8));
      const w = 0.2 + s;
      hueHist[hBin] += w;
      hueWeightTotal += w;
      satHist[sBin] += 1;
      valHist[vBin] += 1;

      const sumRgb = Math.max(1, r + g + b);
      const yb = ((r + g) * 0.5 - b) / sumRgb;
      const rgBin = Math.min(4, Math.max(0, Math.floor(((rg + 0.35) / 0.70) * 5)));
      const ybBin = Math.min(4, Math.max(0, Math.floor(((yb + 0.15) / 0.65) * 5)));
      chromaHist[ybBin * 5 + rgBin] += 1;

      const local = getLocalStats(x, y, 5);
      const lumaDrop = local.meanLuma - lum;
      const lumaSpike = lum - local.meanLuma;
      const localRgJump = rg - local.meanRg;
      const globalRgShift = rg - rgBaseline;

      // Track outer margin chlorosis (distinctive for Yellow Leaf Curl Virus & nutrient stress)
      const isMargin = useInteriorMask && !interiorMask[p];
      if (isMargin) {
        marginPixels++;
        if (h >= 40 && h < 72 && s >= 0.20 && v >= 0.28) {
          marginYellow++;
        }
      }

      // Global foreground color buckets
      if (h >= 62 && h <= 172 && s >= 0.12 && v >= 0.10) {
        green++;
        if (v < 0.42) darkGreen++;
        if (h < 88 && v >= 0.45) lightGreen++;
      } else if (h >= 40 && h < 62 && s >= 0.20 && v >= 0.24) {
        yellow++;
      } else if (h >= 14 && h < 40 && s >= 0.30 && v >= 0.22) {
        rust++;
      } else if ((h < 42 || h >= 338) && s >= 0.15 && v >= 0.10 && v <= 0.60) {
        brown++;
        if (v < 0.28) darkNecrotic++;
      } else if (v < 0.22 && lumaDrop > 0.08 && globalRgShift > 0.05) {
        darkNecrotic++;
      } else if (s < 0.16 && v > 0.72) {
        white++;
      }

      if (!useInteriorMask || interiorMask[p]) {
        const isInteriorRust =
          h >= 12 && h < 42 && s >= 0.28 && v >= 0.22 && rg > 0.01 && globalRgShift >= 0.06;
        const isInteriorBrown =
          (h < 46 || h >= 335) &&
          s >= 0.16 &&
          v >= 0.11 &&
          v <= 0.62 &&
          rg >= -0.015 &&
          globalRgShift >= 0.055 &&
          !isInteriorRust;
        const isLocalDarkLesion =
          (localRgJump >= 0.028 && lumaDrop >= 0.055 && v < 0.52 && rg > -0.045) ||
          (globalRgShift >= 0.075 && lumaDrop >= 0.07 && v < 0.42 && rg > -0.035);
        const isInteriorYellow =
          h >= 42 && h < 63 && s >= 0.22 && v >= 0.26 && globalRgShift >= 0.045;
        const isInteriorWhiteMildew =
          s < 0.16 && v > 0.65 && lumaSpike >= 0.07 && globalRgShift >= 0.04;
        const isInteriorGreen =
          h >= 60 && h <= 172 && s >= 0.12 && v >= 0.10 && !isLocalDarkLesion;

        if (isInteriorRust) {
          intRust++;
          lesionMap[p] = 1;
        } else if (isInteriorBrown) {
          intBrown++;
          lesionMap[p] = 1;
        } else if (isLocalDarkLesion) {
          intDarkSpot++;
          lesionMap[p] = 1;
          if (v < 0.22 && lumaDrop >= 0.10) jetBlackSpots++;
        } else if (isInteriorYellow) {
          intYellow++;
        } else if (isInteriorWhiteMildew) {
          intWhiteMildew++;
          lesionMap[p] = 1;
        } else if (isInteriorGreen) {
          intGreen++;
        }
      }

      if (
        x > 0 &&
        x < GRID_SIZE - 1 &&
        y > 0 &&
        y < GRID_SIZE - 1 &&
        mask[p - 1] &&
        mask[p + 1] &&
        mask[p - GRID_SIZE] &&
        mask[p + GRID_SIZE]
      ) {
        const gx = Math.abs(luma[p + 1] - luma[p - 1]);
        const gy = Math.abs(luma[p + GRID_SIZE] - luma[p - GRID_SIZE]);
        gxSum += gx;
        gySum += gy;
        gradSum += gx + gy;
        gradCount++;
      }
    }
  }

  // Pass 7: Separate fine rust/scab speckles from large contiguous blight blotches
  let speckleCount = 0;
  let blotchCount = 0;
  for (let y = Math.max(1, minY); y <= Math.min(GRID_SIZE - 2, maxY); y++) {
    for (let x = Math.max(1, minX); x <= Math.min(GRID_SIZE - 2, maxX); x++) {
      const p = y * GRID_SIZE + x;
      if (!lesionMap[p]) continue;
      const nCount =
        lesionMap[p - 1] +
        lesionMap[p + 1] +
        lesionMap[p - GRID_SIZE] +
        lesionMap[p + GRID_SIZE] +
        lesionMap[p - GRID_SIZE - 1] +
        lesionMap[p - GRID_SIZE + 1] +
        lesionMap[p + GRID_SIZE - 1] +
        lesionMap[p + GRID_SIZE + 1];
      if (nCount >= 5) blotchCount++;
      else speckleCount++;
    }
  }

  const denom = Math.max(1, leafPixelCount);
  const normHue = hueHist.map((val) => round3(val / Math.max(1e-6, hueWeightTotal)));
  const normSat = satHist.map((val) => round3(val / denom));
  const normVal = valHist.map((val) => round3(val / denom));
  const normChroma = chromaHist.map((val) => round3(val / denom));

  const bboxW = Math.max(1, maxX - minX + 1);
  const bboxH = Math.max(1, maxY - minY + 1);
  const greenRatio = round3(green / denom);
  const yellowRatio = round3(yellow / denom);
  const lightGreenRatio = round3(lightGreen / denom);
  const compactness = round3(Math.min(3.5, perimeter / Math.max(1, 2 * Math.sqrt(Math.PI * leafPixelCount))));
  const spotContrast = round3(Math.min(1, Math.sqrt(lumaVarSum / denom) * 4));

  const interiorGreenRatio = round3(intGreen / effectiveInteriorDenom);
  const interiorYellowRatio = round3(intYellow / effectiveInteriorDenom);
  const interiorRustRatio = round3(intRust / effectiveInteriorDenom);
  const interiorBrownRatio = round3(intBrown / effectiveInteriorDenom);
  const interiorDarkSpotRatio = round3(intDarkSpot / effectiveInteriorDenom);
  const interiorWhiteMildewRatio = round3(intWhiteMildew / effectiveInteriorDenom);
  const speckleDensity = round3(Math.min(1, (speckleCount / effectiveInteriorDenom) * 4));
  const largeBlotchRatio = round3(blotchCount / effectiveInteriorDenom);
  const marginYellowRatio = round3(marginYellow / Math.max(1, marginPixels));
  const jetBlackSpotRatio = round3(jetBlackSpots / effectiveInteriorDenom);
  const veinAnisotropy = round3(
    Math.abs(gxSum - gySum) / Math.max(1e-6, gxSum + gySum)
  );

  const lesionSeverity = round3(
    Math.min(
      1,
      interiorRustRatio * 4.5 +
        interiorBrownRatio * 3.5 +
        interiorDarkSpotRatio * 4.0 +
        interiorYellowRatio * 1.4 +
        interiorWhiteMildewRatio * 2.5
    )
  );

  return {
    dHash,
    dHashes,
    hueHist: normHue,
    satHist: normSat,
    valHist: normVal,
    chromaHist: normChroma,
    pathology: {
      greenRatio,
      darkGreenRatio: round3(darkGreen / denom),
      lightGreenRatio,
      yellowRatio,
      rustRatio: round3(rust / denom),
      brownRatio: round3(brown / denom),
      darkNecroticRatio: round3(darkNecrotic / denom),
      whiteRatio: round3(white / denom),
      interiorGreenRatio,
      interiorYellowRatio,
      interiorRustRatio,
      interiorBrownRatio,
      interiorDarkSpotRatio,
      interiorWhiteMildewRatio,
      speckleDensity,
      largeBlotchRatio,
      marginYellowRatio,
      jetBlackSpotRatio,
      veinAnisotropy,
      lesionSeverity,
      plantPixelRatio: round3(plantPixelCount / totalPixels),
      leafCoverage: round3(leafPixelCount / totalPixels),
      aspectRatio: round3(Math.min(2.5, Math.max(bboxW, bboxH) / Math.min(bboxW, bboxH))),
      textureEnergy: round3(Math.min(1, (gradSum / Math.max(1, gradCount)) * 3.5)),
      chlorosisIndex: round3((yellowRatio * 1.4 + lightGreenRatio * 0.7) / Math.max(0.15, greenRatio + yellowRatio)),
      compactness,
      spotContrast,
    },
  };
}

/**
 * Convert LeafVisualFeatures into a fixed-length numeric botanical vector (83 dims)
 * used by the locally trained multi-class Ridge Linear Classifier.
 */
export function toFeatureVector(f: LeafVisualFeatures): number[] {
  const p = f.pathology;
  const sqrt = (v: number | undefined) => Math.sqrt(Math.max(0, v ?? 0));
  return [
    ...f.hueHist.map(sqrt),
    ...f.chromaHist.map(sqrt),
    ...f.satHist.map(sqrt),
    ...f.valHist.map(sqrt),
    sqrt(p.greenRatio),
    sqrt(p.darkGreenRatio),
    sqrt(p.lightGreenRatio),
    sqrt(p.yellowRatio),
    sqrt(p.rustRatio),
    sqrt(p.brownRatio),
    sqrt(p.interiorGreenRatio),
    sqrt(p.interiorYellowRatio),
    sqrt(p.interiorRustRatio),
    sqrt(p.interiorBrownRatio),
    sqrt(p.interiorDarkSpotRatio),
    sqrt(p.interiorWhiteMildewRatio),
    p.speckleDensity ?? 0,
    sqrt(p.largeBlotchRatio),
    p.marginYellowRatio ?? 0,
    sqrt(p.jetBlackSpotRatio),
    p.veinAnisotropy ?? 0,
    p.lesionSeverity ?? 0,
    p.textureEnergy ?? 0,
    p.chlorosisIndex ?? 0,
    (p.compactness ?? 1) / 3.5,
    p.spotContrast ?? 0,
    (p.aspectRatio ?? 1) / 2.5,
  ];
}

/**
 * Train a deterministic multi-class L2-regularized linear classifier (softmax gradient descent)
 * purely in TypeScript over the extracted botanical feature vectors. Zero AI/API keys.
 */
export function trainLinearLeafModel(
  samples: Array<{ label: string; features: LeafVisualFeatures }>
): TrainedLinearModel {
  const classes = Array.from(new Set(samples.map((s) => s.label))).sort();
  const numClasses = classes.length;
  const vectors = samples.map((s) => toFeatureVector(s.features));
  const dims = vectors[0]?.length || 0;

  const Xraw = vectors;
  const yIdx = samples.map((s) => classes.indexOf(s.label));

  // Class-balanced sample weights so high-count classes (e.g. 248 Apple Scab) never skew
  // feature standardization or drown out smaller classes (1–6 samples)
  const classCounts = new Array<number>(numClasses).fill(0);
  for (const c of yIdx) classCounts[c]++;
  const sampleWeights = yIdx.map((c) => 1 / Math.max(1, classCounts[c]));
  const totalWeight = sampleWeights.reduce((a, b) => a + b, 0);

  // Compute class-balanced standardization mean & std
  const featureMean = new Array<number>(dims).fill(0);
  const featureStd = new Array<number>(dims).fill(1);
  for (let d = 0; d < dims; d++) {
    let sum = 0;
    for (let i = 0; i < Xraw.length; i++) sum += Xraw[i][d] * sampleWeights[i];
    featureMean[d] = sum / Math.max(1e-9, totalWeight);
    let sq = 0;
    for (let i = 0; i < Xraw.length; i++) {
      const diff = Xraw[i][d] - featureMean[d];
      sq += diff * diff * sampleWeights[i];
    }
    featureStd[d] = Math.max(0.02, Math.sqrt(sq / Math.max(1e-9, totalWeight)));
  }

  const X = Xraw.map((v) => v.map((val, d) => (val - featureMean[d]) / featureStd[d]));

  const weights: number[][] = Array.from({ length: numClasses }, () => new Array<number>(dims).fill(0));
  const bias = new Array<number>(numClasses).fill(0);

  const lr = 0.85;
  const l2 = 0.008;
  const epochs = 320;

  for (let ep = 0; ep < epochs; ep++) {
    const gradW: number[][] = Array.from({ length: numClasses }, () => new Array<number>(dims).fill(0));
    const gradB = new Array<number>(numClasses).fill(0);

    for (let i = 0; i < X.length; i++) {
      const xi = X[i];
      const target = yIdx[i];
      const sw = sampleWeights[i] / totalWeight;

      // Compute softmax logits
      let maxLogit = -Infinity;
      const logits = new Array<number>(numClasses);
      for (let c = 0; c < numClasses; c++) {
        let z = bias[c];
        const wc = weights[c];
        for (let d = 0; d < dims; d++) z += wc[d] * xi[d];
        logits[c] = z;
        if (z > maxLogit) maxLogit = z;
      }

      let expSum = 0;
      const probs = new Array<number>(numClasses);
      for (let c = 0; c < numClasses; c++) {
        const e = Math.exp(logits[c] - maxLogit);
        probs[c] = e;
        expSum += e;
      }

      for (let c = 0; c < numClasses; c++) {
        const diff = (probs[c] / expSum - (c === target ? 1 : 0)) * sw;
        gradB[c] += diff;
        const gwc = gradW[c];
        for (let d = 0; d < dims; d++) {
          gwc[d] += diff * xi[d];
        }
      }
    }

    for (let c = 0; c < numClasses; c++) {
      bias[c] -= lr * gradB[c];
      for (let d = 0; d < dims; d++) {
        weights[c][d] -= lr * (gradW[c][d] + l2 * weights[c][d]);
      }
    }
  }

  return {
    classes,
    featureMean: featureMean.map((v) => Math.round(v * 10000) / 10000),
    featureStd: featureStd.map((v) => Math.round(v * 10000) / 10000),
    weights: weights.map((row) => row.map((v) => Math.round(v * 10000) / 10000)),
    bias: bias.map((v) => Math.round(v * 10000) / 10000),
  };
}

export function scoreTrainedLinearModel(
  features: LeafVisualFeatures,
  model: TrainedLinearModel,
  allowedClasses?: string[]
): Map<string, number> {
  const vec = toFeatureVector(features);
  const probs = new Map<string, number>();
  if (!model || !model.classes || model.classes.length === 0 || vec.length !== model.featureMean.length) {
    return probs;
  }

  const x = vec.map((v, d) => (v - model.featureMean[d]) / Math.max(0.01, model.featureStd[d]));
  const activeIndices: number[] = [];
  for (let c = 0; c < model.classes.length; c++) {
    if (!allowedClasses || allowedClasses.length === 0 || allowedClasses.includes(model.classes[c])) {
      activeIndices.push(c);
    }
  }
  if (activeIndices.length === 0) return probs;

  let maxZ = -Infinity;
  const logits = new Map<number, number>();
  for (const c of activeIndices) {
    let z = model.bias[c];
    const wc = model.weights[c];
    for (let d = 0; d < x.length; d++) z += wc[d] * x[d];
    logits.set(c, z);
    if (z > maxZ) maxZ = z;
  }

  let expSum = 0;
  for (const c of activeIndices) {
    expSum += Math.exp((logits.get(c) || 0) - maxZ);
  }
  for (const c of activeIndices) {
    const p = Math.exp((logits.get(c) || 0) - maxZ) / Math.max(1e-9, expSum);
    probs.set(model.classes[c], p);
  }
  return probs;
}

/**
 * Deterministic agronomic health & dominant lesion classifier from extracted interior leaf metrics.
 */
export function assessLeafHealth(features: LeafVisualFeatures): LeafHealthAssessment {
  const p = features.pathology;
  const intGreen = typeof p.interiorGreenRatio === 'number' ? p.interiorGreenRatio : p.greenRatio;
  const intYellow = typeof p.interiorYellowRatio === 'number' ? p.interiorYellowRatio : p.yellowRatio;
  const intRust = typeof p.interiorRustRatio === 'number' ? p.interiorRustRatio : p.rustRatio;
  const intBrown = typeof p.interiorBrownRatio === 'number' ? p.interiorBrownRatio : p.brownRatio;
  const intDark = typeof p.interiorDarkSpotRatio === 'number' ? p.interiorDarkSpotRatio : p.darkNecroticRatio;
  const intWhite = typeof p.interiorWhiteMildewRatio === 'number' ? p.interiorWhiteMildewRatio : p.whiteRatio;
  const severity =
    typeof p.lesionSeverity === 'number'
      ? p.lesionSeverity
      : round3(Math.min(1, intRust * 4.5 + intBrown * 3.5 + intDark * 4.0 + intYellow * 1.4 + intWhite * 2.5));
  const plantRatio = typeof p.plantPixelRatio === 'number' ? p.plantPixelRatio : p.leafCoverage;

  const isLikelyPlant = plantRatio >= 0.055 || p.greenRatio >= 0.14;
  const totalNonGreenLesions = intRust + intBrown + intDark;

  const isClearlyHealthy =
    intGreen >= 0.88 &&
    intRust < 0.005 &&
    intBrown < 0.005 &&
    intDark < 0.006 &&
    totalNonGreenLesions < 0.010 &&
    intYellow < 0.012 &&
    intWhite < 0.03 &&
    p.chlorosisIndex < 0.18 &&
    severity < 0.045;

  if (isClearlyHealthy) {
    return {
      verdict: 'healthy',
      dominantSymptom: 'healthy',
      lesionSeverity: severity,
      isLikelyPlant,
      summary: `Uniform healthy green chlorophyll (${Math.round(intGreen * 100)}%) with minimal interior lesion coverage.`,
    };
  }

  let dominantSymptom: LeafHealthAssessment['dominantSymptom'] = 'leaf_spot';
  if (intWhite >= 0.05 && intGreen >= 0.20) {
    dominantSymptom = 'powdery_mildew';
  } else if (intRust >= 0.010 && intRust * 1.25 >= intBrown) {
    dominantSymptom = 'rust';
  } else if (intYellow >= 0.08 && intYellow >= (intBrown + intDark) * 1.4) {
    dominantSymptom = 'yellow_curl';
  } else if (intDark >= 0.015 && intDark >= intBrown) {
    dominantSymptom = 'dark_spot_scab';
  } else if (intBrown >= 0.015 || totalNonGreenLesions >= 0.025) {
    dominantSymptom = 'brown_blight';
  } else if (intYellow >= 0.03 || p.chlorosisIndex >= 0.35) {
    dominantSymptom = 'yellow_curl';
  } else {
    dominantSymptom = 'leaf_spot';
  }

  const verdict: LeafHealthAssessment['verdict'] =
    severity >= 0.11 ||
    intRust >= 0.010 ||
    intBrown >= 0.015 ||
    intDark >= 0.018 ||
    intYellow >= 0.07 ||
    intWhite >= 0.05
      ? 'diseased'
      : 'mild_stress';

  const summaryMap: Record<LeafHealthAssessment['dominantSymptom'], string> = {
    healthy: `Uniform healthy green foliage (${Math.round(intGreen * 100)}%).`,
    rust: `Detected orange-amber rust pustules (${Math.round(intRust * 100)}%) and chlorosis (${Math.round(intYellow * 100)}%) on interior leaf tissue.`,
    powdery_mildew: `Detected powdery white fungal patches (${Math.round(intWhite * 100)}%) over green foliage.`,
    yellow_curl: `Detected yellowing/chlorosis (${Math.round(intYellow * 100)}%) across foliage.`,
    dark_spot_scab: `Detected dark olive/black localized necrotic spots (${Math.round(intDark * 100)}%) on leaf tissue.`,
    brown_blight: `Detected brown/necrotic blight lesions (${Math.round((intBrown + intDark) * 100)}%) with ${Math.round(intYellow * 100)}% surrounding chlorosis.`,
    leaf_spot: `Detected localized foliar spotting/stress (${Math.round((intBrown + intDark + intYellow) * 100)}% affected interior area).`,
  };

  return {
    verdict,
    dominantSymptom,
    lesionSeverity: severity,
    isLikelyPlant,
    summary: summaryMap[dominantSymptom],
  };
}

// Hellinger distance in [0, 1]
function hellingerDistance(a: number[], b: number[]): number {
  let sum = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    const diff = Math.sqrt(Math.max(0, a[i])) - Math.sqrt(Math.max(0, b[i]));
    sum += diff * diff;
  }
  return Math.min(1, Math.sqrt(0.5 * sum));
}

export function computeFeatureDistance(a: LeafVisualFeatures, b: LeafVisualFeatures): {
  distance: number;
  dHashDistance: number;
} {
  const dHashDist = minDHashDistance(a, b);
  const dHashNorm = dHashDist / 64;

  const hueDist = hellingerDistance(a.hueHist, b.hueHist);
  const chromaDist = hellingerDistance(a.chromaHist, b.chromaHist);
  const satDist = hellingerDistance(a.satHist, b.satHist);
  const valDist = hellingerDistance(a.valHist, b.valHist);

  const pa = a.pathology;
  const pb = b.pathology;
  const aIntGreen = pa.interiorGreenRatio ?? pa.greenRatio;
  const bIntGreen = pb.interiorGreenRatio ?? pb.greenRatio;
  const aIntYellow = pa.interiorYellowRatio ?? pa.yellowRatio;
  const bIntYellow = pb.interiorYellowRatio ?? pb.yellowRatio;
  const aIntRust = pa.interiorRustRatio ?? pa.rustRatio;
  const bIntRust = pb.interiorRustRatio ?? pb.rustRatio;
  const aIntBrown = pa.interiorBrownRatio ?? pa.brownRatio;
  const bIntBrown = pb.interiorBrownRatio ?? pb.brownRatio;
  const aIntDark = pa.interiorDarkSpotRatio ?? pa.darkNecroticRatio;
  const bIntDark = pb.interiorDarkSpotRatio ?? pb.darkNecroticRatio;
  const aSeverity = pa.lesionSeverity ?? 0;
  const bSeverity = pb.lesionSeverity ?? 0;

  const pathDist =
    Math.abs(Math.sqrt(aIntGreen) - Math.sqrt(bIntGreen)) * 1.3 +
    Math.abs(Math.sqrt(aIntYellow) - Math.sqrt(bIntYellow)) * 2.0 +
    Math.abs(Math.sqrt(aIntRust) - Math.sqrt(bIntRust)) * 2.6 +
    Math.abs(Math.sqrt(aIntBrown) - Math.sqrt(bIntBrown)) * 2.1 +
    Math.abs(Math.sqrt(aIntDark) - Math.sqrt(bIntDark)) * 2.0 +
    Math.abs((pa.speckleDensity ?? 0) - (pb.speckleDensity ?? 0)) * 1.5 +
    Math.abs(Math.sqrt(pa.largeBlotchRatio ?? 0) - Math.sqrt(pb.largeBlotchRatio ?? 0)) * 1.8 +
    Math.abs((pa.marginYellowRatio ?? 0) - (pb.marginYellowRatio ?? 0)) * 1.3 +
    Math.abs(Math.sqrt(pa.jetBlackSpotRatio ?? 0) - Math.sqrt(pb.jetBlackSpotRatio ?? 0)) * 2.0 +
    Math.abs((pa.veinAnisotropy ?? 0) - (pb.veinAnisotropy ?? 0)) * 1.4 +
    Math.abs(aSeverity - bSeverity) * 1.4 +
    Math.abs(pa.textureEnergy - pb.textureEnergy) * 1.4 +
    Math.abs(pa.chlorosisIndex - pb.chlorosisIndex) * 1.1 +
    Math.abs(pa.compactness - pb.compactness) * 0.7 +
    Math.abs(pa.spotContrast - pb.spotContrast) * 1.0;
  const pathNorm = Math.min(1, pathDist / 8.5);

  // Exact or near-duplicate photo match across ANY rotation/flip/recompression
  if (dHashDist <= 8 && chromaDist < 0.30) {
    return { distance: dHashNorm * 0.16 + chromaDist * 0.16, dHashDistance: dHashDist };
  }

  const combined =
    pathNorm * 0.40 +
    chromaDist * 0.26 +
    hueDist * 0.22 +
    satDist * 0.06 +
    valDist * 0.06;

  return { distance: combined, dHashDistance: dHashDist };
}

function getSymptomClassCompatibilityPenalty(
  health: LeafHealthAssessment,
  sample: LeafTrainingSample
): number {
  const cls = `${sample.plantVillageClass} ${sample.diseaseName}`.toLowerCase();

  if (health.verdict === 'healthy') {
    return sample.isHealthy ? -0.06 : 0.22;
  }
  if (health.verdict === 'diseased') {
    if (sample.isHealthy) return 0.24;
    if (health.dominantSymptom === 'rust' && (cls.includes('rust') || cls.includes('sigatoka'))) {
      return -0.05;
    }
    if (health.dominantSymptom === 'yellow_curl' && (cls.includes('yellow') || cls.includes('curl') || cls.includes('blight') || cls.includes('rust'))) {
      return -0.04;
    }
    if (health.dominantSymptom === 'dark_spot_scab' && (cls.includes('scab') || cls.includes('black_spot') || cls.includes('early_blight') || cls.includes('blotch'))) {
      return -0.05;
    }
    if (health.dominantSymptom === 'brown_blight' && (cls.includes('blight') || cls.includes('sigatoka') || cls.includes('spot') || cls.includes('blotch'))) {
      return -0.04;
    }
  }
  return 0;
}

export function classifyLeafByVisualIndex(
  query: LeafVisualFeatures,
  dataset: LeafTrainingSample[],
  options?: { allowedClasses?: string[]; k?: number; linearModel?: TrainedLinearModel }
): {
  topMatch: VisualMatchCandidate | null;
  rankedClasses: VisualMatchCandidate[];
  nearestSamples: Array<{ sample: LeafTrainingSample; distance: number; dHashDistance: number }>;
  isExactVisualMatch: boolean;
  healthAssessment: LeafHealthAssessment;
} {
  const healthAssessment = assessLeafHealth(query);

  if (!dataset || dataset.length === 0) {
    return {
      topMatch: null,
      rankedClasses: [],
      nearestSamples: [],
      isExactVisualMatch: false,
      healthAssessment,
    };
  }

  const pool =
    options?.allowedClasses && options.allowedClasses.length > 0
      ? dataset.filter((s) => options.allowedClasses!.includes(s.plantVillageClass))
      : dataset;

  const activePool = pool.length > 0 ? pool : dataset;

  const rawScored = activePool
    .map((sample) => {
      const { distance, dHashDistance } = computeFeatureDistance(query, sample.features);
      return { sample, rawDistance: distance, dHashDistance };
    })
    .sort((a, b) => a.rawDistance - b.rawDistance);

  const rawBest = rawScored[0];
  const isExactVisualMatch = Boolean(rawBest && (rawBest.dHashDistance <= 8 || rawBest.rawDistance < 0.08));

  const linearProbs =
    !isExactVisualMatch && options?.linearModel
      ? scoreTrainedLinearModel(query, options.linearModel, options.allowedClasses)
      : null;

  const scored = rawScored
    .map((item) => {
      const penalty = isExactVisualMatch
        ? 0
        : getSymptomClassCompatibilityPenalty(healthAssessment, item.sample);
      const distance = Math.max(0, item.rawDistance + penalty);
      return { sample: item.sample, distance, dHashDistance: item.dHashDistance };
    })
    .sort((a, b) => a.distance - b.distance);

  const best = scored[0];

  const classGroups = new Map<
    string,
    Array<{ sample: LeafTrainingSample; distance: number; dHashDistance: number }>
  >();

  for (const item of scored) {
    const key = item.sample.plantVillageClass;
    const arr = classGroups.get(key) || [];
    arr.push(item);
    classGroups.set(key, arr);
  }

  const rankedClasses: VisualMatchCandidate[] = Array.from(classGroups.entries())
    .map(([clsKey, items]) => {
      const closest = items[0];
      const topTwoAvg =
        items.length >= 2 ? (items[0].distance + items[1].distance) / 2 : items[0].distance;
      const knnDist = closest.distance * 0.65 + topTwoAvg * 0.35;

      // Blend locally trained linear classifier probability (40%) with visual k-NN distance (60%)
      const linProb = linearProbs?.get(clsKey);
      const effectiveDist =
        !isExactVisualMatch && typeof linProb === 'number'
          ? knnDist * 0.60 + (1 - linProb) * 0.40
          : knnDist;

      const distQuality = Math.max(0, 1 - effectiveDist * 1.15);
      const isExact = isExactVisualMatch && closest.distance === best.distance;
      const rawScore = isExact
        ? 0.99
        : Math.min(0.96, Math.max(0.72, 0.56 + distQuality * 0.38));

      return {
        plantVillageClass: closest.sample.plantVillageClass,
        crop: closest.sample.crop,
        diseaseName: closest.sample.diseaseName,
        isHealthy: closest.sample.isHealthy,
        score: Math.round(rawScore * 100) / 100,
        distance: round3(effectiveDist),
        dHashDistance: closest.dHashDistance,
        matchedSampleUrl: closest.sample.imageUrl,
        matchedFileName: closest.sample.fileName,
      };
    })
    .sort((a, b) => a.distance - b.distance);

  return {
    topMatch: rankedClasses[0] || null,
    rankedClasses: rankedClasses.slice(0, 4),
    nearestSamples: scored.slice(0, 4),
    isExactVisualMatch,
    healthAssessment,
  };
}
