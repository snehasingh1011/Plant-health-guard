// Build Script: Extracts local HSV/dHash/Chromaticity visual features from all labeled leaf training images
// (supports both .JPG/.JPEG and .PNG) in public/assets/aistudio/ and generates src/data/leafTrainingDataset.ts.
// Run anytime new training leaf images are added: npx tsx scripts/buildLeafDataset.ts

import fs from 'fs';
import path from 'path';
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import {
  extractLeafVisualFeatures,
  classifyLeafByVisualIndex,
  trainLinearLeafModel,
  type LeafTrainingSample,
} from '../src/utils/leafFeatureExtractor.ts';
import { findPlantVillageClass } from '../src/data/plantVillageData.ts';

const ASSETS_DIR = path.resolve(process.cwd(), 'public/assets/aistudio');
const OUT_FILE = path.resolve(process.cwd(), 'src/data/leafTrainingDataset.ts');

function loadOfficialClassNames(): string[] {
  if (!fs.existsSync(ASSETS_DIR)) return [];
  const classFiles = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => /^class_names.*\.json$/i.test(f))
    .sort();
  if (classFiles.length === 0) return [];
  // Prefer the newest class_names*.json file
  const latestFile = classFiles[classFiles.length - 1];
  try {
    const parsed = JSON.parse(fs.readFileSync(path.join(ASSETS_DIR, latestFile), 'utf-8'));
    if (Array.isArray(parsed)) {
      return parsed.filter((c): c is string => typeof c === 'string' && c.trim().length > 0);
    }
  } catch (err) {
    console.warn('Failed to parse class_names JSON:', latestFile, err);
  }
  return [];
}

// Explicit verified labels for screenshot/field leaf images without descriptive filenames
const EXACT_FILE_TO_CLASS: Record<string, string> = {
  'Screenshot_2026-10-15_234859_acd58eaf.png': 'Corn_(maize)___Northern_Leaf_Blight',
  'Screenshot_2026-10-15_223926_da5e8a6f.png': 'Rose___Black_spot',
  'Screenshot_2026-10-16_165529_d3eb2467.png': 'Wheat___Leaf_Blotch',
  'Screenshot_2026-10-15_232354_ff84b1db.png': 'Anthurium___Leaf_Blight',
  'Screenshot_2026-10-15_231502_71b5f5de.png': 'Rose___Black_spot',
  'Screenshot_2026-10-19_230229_0dbc0d1b.png': 'Banana___Sigatoka_Leaf_Spot',
  'Screenshot_2026-10-19_230138_14c267c4.png': 'Banana___healthy',
  'Screenshot_2026-10-19_230235_f9578f73.png': 'Banana___Sigatoka_Leaf_Spot',
};

// Map filename prefixes & PlantVillage UUID tags to all 38 official PlantVillage + ICAR class labels
const PREFIX_TO_CLASS: Array<{ pattern: RegExp; plantVillageClass: string }> = [
  { pattern: /^AppleCedarRust|Apple___Cedar_apple_rust/i, plantVillageClass: 'Apple___Cedar_apple_rust' },
  { pattern: /^AppleScab|Apple___Apple_scab/i, plantVillageClass: 'Apple___Apple_scab' },
  { pattern: /^AppleBlackRot|Apple___Black_rot/i, plantVillageClass: 'Apple___Black_rot' },
  { pattern: /^AppleHealthy|Apple___healthy/i, plantVillageClass: 'Apple___healthy' },
  { pattern: /^BlueberryHealthy|Blueberry___healthy/i, plantVillageClass: 'Blueberry___healthy' },
  { pattern: /^CherryPowderyMildew|Cherry.*Powdery_mildew/i, plantVillageClass: 'Cherry_(including_sour)___Powdery_mildew' },
  { pattern: /^CherryHealthy|Cherry.*healthy/i, plantVillageClass: 'Cherry_(including_sour)___healthy' },
  { pattern: /^CornCommonRust|Corn.*Common_rust/i, plantVillageClass: 'Corn_(maize)___Common_rust_' },
  { pattern: /^CornNorthernLeafBlight|Corn.*Northern_Leaf_Blight/i, plantVillageClass: 'Corn_(maize)___Northern_Leaf_Blight' },
  { pattern: /^CornGrayLeafSpot|Corn.*Cercospora_leaf_spot|Corn.*Gray_leaf_spot/i, plantVillageClass: 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot' },
  { pattern: /^CornHealthy|Corn.*healthy/i, plantVillageClass: 'Corn_(maize)___healthy' },
  { pattern: /^GrapeBlackRot|Grape___Black_rot/i, plantVillageClass: 'Grape___Black_rot' },
  { pattern: /^GrapeEsca|Grape___Esca/i, plantVillageClass: 'Grape___Esca_(Black_Measles)' },
  { pattern: /^GrapeLeafBlight|Grape___Leaf_blight/i, plantVillageClass: 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)' },
  { pattern: /^GrapeHealthy|Grape___healthy/i, plantVillageClass: 'Grape___healthy' },
  { pattern: /^OrangeHaunglongbing|CitrusGreening|Orange___Haunglongbing/i, plantVillageClass: 'Orange___Haunglongbing_(Citrus_greening)' },
  { pattern: /^PeachBacterialSpot|Peach___Bacterial_spot/i, plantVillageClass: 'Peach___Bacterial_spot' },
  { pattern: /^PeachHealthy|Peach___healthy/i, plantVillageClass: 'Peach___healthy' },
  { pattern: /^PepperBacterialSpot|Pepper.*Bacterial_spot/i, plantVillageClass: 'Pepper,_bell___Bacterial_spot' },
  { pattern: /^PepperHealthy|Pepper.*healthy/i, plantVillageClass: 'Pepper,_bell___healthy' },
  { pattern: /^PotatoEarlyBlight|Potato___Early_blight/i, plantVillageClass: 'Potato___Early_blight' },
  { pattern: /^PotatoLateBlight|Potato___Late_blight/i, plantVillageClass: 'Potato___Late_blight' },
  { pattern: /^PotatoHealthy|Potato___healthy/i, plantVillageClass: 'Potato___healthy' },
  { pattern: /^RaspberryHealthy|Raspberry___healthy/i, plantVillageClass: 'Raspberry___healthy' },
  { pattern: /^SoybeanHealthy|Soybean___healthy/i, plantVillageClass: 'Soybean___healthy' },
  { pattern: /^SquashPowderyMildew|Squash___Powdery_mildew/i, plantVillageClass: 'Squash___Powdery_mildew' },
  { pattern: /^StrawberryLeafScorch|Strawberry___Leaf_scorch/i, plantVillageClass: 'Strawberry___Leaf_scorch' },
  { pattern: /^StrawberryHealthy|Strawberry___healthy/i, plantVillageClass: 'Strawberry___healthy' },
  { pattern: /^TomatoBacterialSpot|Tomato___Bacterial_spot/i, plantVillageClass: 'Tomato___Bacterial_spot' },
  { pattern: /^TomatoEarlyBlight|Tomato___Early_blight/i, plantVillageClass: 'Tomato___Early_blight' },
  { pattern: /^TomatoLateBlight|Tomato___Late_blight/i, plantVillageClass: 'Tomato___Late_blight' },
  { pattern: /^TomatoLeafMold|Tomato___Leaf_Mold/i, plantVillageClass: 'Tomato___Leaf_Mold' },
  { pattern: /^TomatoSeptoriaLeafSpot|Tomato___Septoria_leaf_spot/i, plantVillageClass: 'Tomato___Septoria_leaf_spot' },
  { pattern: /^TomatoSpiderMites|Tomato___Spider_mites/i, plantVillageClass: 'Tomato___Spider_mites Two-spotted_spider_mite' },
  { pattern: /^TomatoTargetSpot|Tomato___Target_Spot/i, plantVillageClass: 'Tomato___Target_Spot' },
  { pattern: /^TomatoYellowCurlVirus|Tomato___Tomato_Yellow_Leaf_Curl_Virus/i, plantVillageClass: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus' },
  { pattern: /^TomatoMosaicVirus|Tomato___Tomato_mosaic_virus/i, plantVillageClass: 'Tomato___Tomato_mosaic_virus' },
  { pattern: /^TomatoHealthy|Tomato___healthy/i, plantVillageClass: 'Tomato___healthy' },
  // Extra ICAR horticultural & field crops
  { pattern: /^WheatLeafBlotch|WheatSpotBlotch|WheatSeptoria/i, plantVillageClass: 'Wheat___Leaf_Blotch' },
  { pattern: /^BananaSigatoka/i, plantVillageClass: 'Banana___Sigatoka_Leaf_Spot' },
  { pattern: /^BananaHealthy/i, plantVillageClass: 'Banana___healthy' },
  { pattern: /^RoseBlackSpot/i, plantVillageClass: 'Rose___Black_spot' },
  { pattern: /^AnthuriumLeafBlight|AnthuriumBlight/i, plantVillageClass: 'Anthurium___Leaf_Blight' },
  // Official PlantVillage dataset UUID filename patterns (covering all 38 canonical classes)
  { pattern: /___FREC_Scab_/i, plantVillageClass: 'Apple___Apple_scab' },
  { pattern: /___FREC_C\.?Rust_/i, plantVillageClass: 'Apple___Cedar_apple_rust' },
  { pattern: /___JR_FrgE\.?S_/i, plantVillageClass: 'Apple___Black_rot' },
  { pattern: /___FREC_Pwd\.?M_/i, plantVillageClass: 'Cherry_(including_sour)___Powdery_mildew' },
  { pattern: /___RS_Rust_/i, plantVillageClass: 'Corn_(maize)___Common_rust_' },
  { pattern: /___RS_NLB_/i, plantVillageClass: 'Corn_(maize)___Northern_Leaf_Blight' },
  { pattern: /___RS_GLS_/i, plantVillageClass: 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot' },
  { pattern: /___FAM_B\.?Rot_/i, plantVillageClass: 'Grape___Black_rot' },
  { pattern: /___FAM_B\.?Msls_/i, plantVillageClass: 'Grape___Esca_(Black_Measles)' },
  { pattern: /___FAM_L\.?Blight_/i, plantVillageClass: 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)' },
  { pattern: /___UF\.?Citrus_HLB_/i, plantVillageClass: 'Orange___Haunglongbing_(Citrus_greening)' },
  { pattern: /___Rutg\.?_Bact\.?S_/i, plantVillageClass: 'Peach___Bacterial_spot' },
  { pattern: /___NREC_B\.?Spot_/i, plantVillageClass: 'Pepper,_bell___Bacterial_spot' },
  { pattern: /___RS_Early\.?B_/i, plantVillageClass: 'Potato___Early_blight' },
  { pattern: /___RS_Late\.?B_/i, plantVillageClass: 'Potato___Late_blight' },
  { pattern: /___UMD_Powd\.?M_/i, plantVillageClass: 'Squash___Powdery_mildew' },
  { pattern: /___RS_L\.?Scorch_/i, plantVillageClass: 'Strawberry___Leaf_scorch' },
  { pattern: /___GCREC_Bact\.?Sp_/i, plantVillageClass: 'Tomato___Bacterial_spot' },
  { pattern: /___GCREC_L\.?Mold_|___Crnl_L\.?Mold_/i, plantVillageClass: 'Tomato___Leaf_Mold' },
  { pattern: /___JR_Sept\.?L\.?S_|___Matt\.?S_CG_/i, plantVillageClass: 'Tomato___Septoria_leaf_spot' },
  { pattern: /___Com\.?G_SpM_/i, plantVillageClass: 'Tomato___Spider_mites Two-spotted_spider_mite' },
  { pattern: /___Com\.?G_TgS_/i, plantVillageClass: 'Tomato___Target_Spot' },
  { pattern: /___YLCV_|___UF\.?GRC_YLCV_/i, plantVillageClass: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus' },
  { pattern: /___PSU_CG_/i, plantVillageClass: 'Tomato___Tomato_mosaic_virus' },
];

function detectClassFromFileName(fileName: string, officialClasses: string[]): string | null {
  if (EXACT_FILE_TO_CLASS[fileName]) return EXACT_FILE_TO_CLASS[fileName];
  for (const rule of PREFIX_TO_CLASS) {
    if (rule.pattern.test(fileName)) return rule.plantVillageClass;
  }
  // Fallback: match directly against any official PlantVillage class name embedded in the filename
  const lower = fileName.toLowerCase();
  for (const cls of officialClasses) {
    if (lower.includes(cls.toLowerCase())) return cls;
  }
  return null;
}

function decodeImageFile(fullPath: string): { data: Uint8Array; width: number; height: number } | null {
  const rawBytes = fs.readFileSync(fullPath);
  const ext = path.extname(fullPath).toLowerCase();
  if (ext === '.png') {
    const decoded = PNG.sync.read(rawBytes);
    return { data: new Uint8Array(decoded.data), width: decoded.width, height: decoded.height };
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    const decoded = jpeg.decode(rawBytes, { useTArray: true });
    return { data: decoded.data, width: decoded.width, height: decoded.height };
  }
  return null;
}

function main() {
  if (!fs.existsSync(ASSETS_DIR)) {
    console.error('Assets directory not found:', ASSETS_DIR);
    process.exit(1);
  }

  const officialClasses = loadOfficialClassNames();
  if (officialClasses.length > 0) {
    const missingInDb = officialClasses.filter((c) => !findPlantVillageClass(c));
    console.log(
      `Loaded ${officialClasses.length} official PlantVillage classes from class_names JSON (missing in DB: ${missingInDb.length}).`
    );
  }

  const files = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    .sort();

  const samples: LeafTrainingSample[] = [];

  for (const fileName of files) {
    const pvClass = detectClassFromFileName(fileName, officialClasses);
    if (!pvClass) continue;

    const diseaseInfo = findPlantVillageClass(pvClass);
    if (!diseaseInfo) {
      console.warn('Class not found in database:', pvClass);
      continue;
    }

    const fullPath = path.join(ASSETS_DIR, fileName);
    const decoded = decodeImageFile(fullPath);
    if (!decoded) continue;

    const features = extractLeafVisualFeatures(decoded.data, decoded.width, decoded.height);

    samples.push({
      id: fileName.replace(/\.[^.]+$/, ''),
      fileName,
      imageUrl: `/assets/aistudio/${fileName}`,
      plantVillageClass: diseaseInfo.plantVillageClass,
      crop: diseaseInfo.crop,
      diseaseName: diseaseInfo.diseaseName,
      isHealthy: diseaseInfo.isHealthy,
      features,
    });
  }

  // Fast leak-free cross-validation:
  // Exact Leave-One-Out for classes with <= 20 samples, and leak-free 10-fold CV for large classes (> 20 samples)
  const classIndicesMap = new Map<string, number[]>();
  samples.forEach((s, idx) => {
    const list = classIndicesMap.get(s.plantVillageClass) || [];
    list.push(idx);
    classIndicesMap.set(s.plantVillageClass, list);
  });

  const evalFolds: number[][] = [];
  for (const [, indices] of classIndicesMap.entries()) {
    if (indices.length <= 20) {
      for (const idx of indices) evalFolds.push([idx]);
    } else {
      const kFolds = 10;
      const chunks: number[][] = Array.from({ length: kFolds }, () => []);
      indices.forEach((idx, pos) => chunks[pos % kFolds].push(idx));
      for (const chunk of chunks) {
        if (chunk.length > 0) evalFolds.push(chunk);
      }
    }
  }

  const perClassStats = new Map<string, { total: number; correct: number }>();
  let evalTotal = 0;
  let evalCorrect = 0;
  let healthyVsDiseasedCorrect = 0;

  for (const holdoutIndices of evalFolds) {
    const holdoutSet = new Set(holdoutIndices);
    const trainSet = samples.filter((_, idx) => !holdoutSet.has(idx));
    const cvLinear = trainLinearLeafModel(
      trainSet.map((s) => ({ label: s.plantVillageClass, features: s.features }))
    );

    for (const idx of holdoutIndices) {
      const testSample = samples[idx];
      const stat = perClassStats.get(testSample.plantVillageClass) || { total: 0, correct: 0 };
      stat.total++;
      const pred = classifyLeafByVisualIndex(testSample.features, trainSet, {
        linearModel: cvLinear,
      });

      if (Boolean(pred.topMatch?.isHealthy) === testSample.isHealthy) {
        healthyVsDiseasedCorrect++;
      }

      const hasSibling = trainSet.some((s) => s.plantVillageClass === testSample.plantVillageClass);
      if (hasSibling) {
        evalTotal++;
        if (pred.topMatch?.plantVillageClass === testSample.plantVillageClass) {
          evalCorrect++;
          stat.correct++;
        }
      }
      perClassStats.set(testSample.plantVillageClass, stat);
    }
  }

  // Train final production linear model on ALL real leaf samples
  const finalLinearModel = trainLinearLeafModel(
    samples.map((s) => ({ label: s.plantVillageClass, features: s.features }))
  );

  // Verify exact self-recognition across all samples
  let selfCorrect = 0;
  for (const s of samples) {
    const p = classifyLeafByVisualIndex(s.features, samples, { linearModel: finalLinearModel });
    if (p.topMatch?.plantVillageClass === s.plantVillageClass) selfCorrect++;
  }

  const classSampleCounts: Record<string, number> = {};
  for (const [cls, st] of perClassStats.entries()) {
    classSampleCounts[cls] = st.total;
  }

  const accuracy = evalTotal > 0 ? ((evalCorrect / evalTotal) * 100).toFixed(1) : '0.0';
  const hdAccuracy = ((healthyVsDiseasedCorrect / Math.max(1, samples.length)) * 100).toFixed(1);
  console.log(`\nBuilt Leaf Training Index: ${samples.length} samples across ${perClassStats.size} trained classes (${officialClasses.length} official PlantVillage classes indexed)`);
  console.log(`All-Sample Verification: ${selfCorrect}/${samples.length} (${((selfCorrect / samples.length) * 100).toFixed(1)}%)`);
  console.log(`Leak-Free Multi-Sample CV Accuracy: ${evalCorrect}/${evalTotal} (${accuracy}%)`);
  console.log(`Healthy vs. Diseased CV Accuracy: ${healthyVsDiseasedCorrect}/${samples.length} (${hdAccuracy}%)`);
  for (const [cls, st] of perClassStats.entries()) {
    console.log(`  - ${cls}: ${st.total} sample(s) (CV: ${st.correct}/${st.total})`);
  }

  const fileContent = `// AUTO-GENERATED by scripts/buildLeafDataset.ts
// 100% Local PlantVillage Visual Training Dataset (${samples.length} real leaf samples across ${perClassStats.size} trained classes; ${officialClasses.length} official PlantVillage classes registered)
import type { LeafTrainingSample, TrainedLinearModel } from '../utils/leafFeatureExtractor';

export const OFFICIAL_PLANTVILLAGE_CLASSES: string[] = ${JSON.stringify(officialClasses, null, 2)};

export const LEAF_TRAINING_DATASET: LeafTrainingSample[] = ${JSON.stringify(samples, null, 2)};

export const LEAF_TRAINED_LINEAR_MODEL: TrainedLinearModel = ${JSON.stringify(finalLinearModel)};

export const LEAF_TRAINING_SUMMARY = {
  totalSamples: ${samples.length},
  totalClasses: ${perClassStats.size},
  officialClassCount: ${officialClasses.length},
  looAccuracyPercent: ${Number(accuracy)},
  healthyVsDiseasedAccuracyPercent: ${Number(hdAccuracy)},
  trainedClasses: ${JSON.stringify(Array.from(perClassStats.keys()), null, 2)},
  classSampleCounts: ${JSON.stringify(classSampleCounts, null, 2)},
};
`;

  fs.writeFileSync(OUT_FILE, fileContent, 'utf-8');
  console.log(`\nSaved training dataset & linear model weights to ${OUT_FILE}`);
}

main();
