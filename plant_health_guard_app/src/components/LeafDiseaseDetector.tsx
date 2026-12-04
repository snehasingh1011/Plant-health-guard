import { predictWithKerasModel } from '../utils/mlModelService';
import React, { useState, useRef } from 'react';
import {
  Upload,
  Camera,
  Scan,
  AlertTriangle,
  CheckCircle2,
  Info,
  Droplet,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  BookmarkCheck,
  Printer,
  Sprout,
  RotateCcw,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { findPlantVillageClass, DiseaseInfo } from '../data/plantVillageData';
import {
  OFFICIAL_LEAF_CLASSES_38,
  OFFICIAL_FRUIT_VEG_CLASSES_28,
  resolveFruitVegClassInfo,
} from '../data/fruitVegTaxonomy';
import {
  runSelfContainedHealthScan,
  MODEL_INPUT_SHAPE,
  type ScannerPlantPart,
  type SelfContainedPrediction,
} from '../utils/selfContainedScannerEngine';
import { saveModuleHistory } from '../utils/historyStore';

// Suggested crops matching the exact 38 Leaf classes + 28 Fruit & Vegetable classes
const SUPPORTED_SCANNER_CROPS: string[] = [
  'Apple',
  'Banana',
  'Bell Pepper',
  'Blueberry',
  'Carrot',
  'Cherry',
  'Corn (Maize)',
  'Cucumber',
  'Grape',
  'Guava',
  'Jujube',
  'Mango',
  'Orange',
  'Peach',
  'Pomegranate',
  'Potato',
  'Raspberry',
  'Soybean',
  'Squash',
  'Strawberry',
  'Tomato',
];

const PLANT_PART_OPTIONS: Array<{ id: ScannerPlantPart; label: string }> = [
  { id: 'auto', label: 'Auto / Any Part' },
  { id: 'leaf', label: 'Leaf' },
  { id: 'fruit', label: 'Fruit' },
  { id: 'vegetable', label: 'Vegetable / Pod' },
  { id: 'stem_root', label: 'Stem / Bulb / Root' },
];

const SYMPTOM_SUGGESTIONS: string[] = [
  'Apple Scab / corky olive-black lesions',
  'Black Rot / dark sunken spots on fruit or leaf',
  'Cedar Apple Rust / orange-brown rust pustules',
  'Powdery white coating on leaves (Powdery Mildew)',
  'Gray Leaf Spot / Cercospora rectangular lesions',
  'Common Rust / orange-brown pustules on corn leaf',
  'Northern Leaf Blight / long cigar-shaped gray lesions',
  'Esca (Black Measles) / tiger-stripe grape leaf',
  'Citrus Greening (Huanglongbing) / blotchy yellow mottling',
  'Bacterial Spot / dark water-soaked specks',
  'Early Blight / concentric brown target rings',
  'Late Blight / dark water-soaked blight patches',
  'Leaf Mold / pale yellow spots with olive underside',
  'Septoria Leaf Spot / small circular gray-centered spots',
  'Spider Mites / yellow stippling and fine webbing',
  'Yellow Leaf Curl Virus / upward yellowing leaf curl',
  'Mosaic Virus / mottled light and dark green foliage',
  'Leaf Scorch / dark purple-brown marginal scorching',
  'Rotten / soft dark bruised or moldy produce surface',
  'Healthy / fresh clean skin and uniform green foliage',
];

// Client-side image optimization: compresses phone camera photos into a fast preview JPEG
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_DIM = 1280;
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_DIM) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          }
        } else {
          if (height > MAX_DIM) {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.88));
        } else {
          resolve(img.src);
        }
      };
      img.onerror = () => reject(new Error('Failed to render uploaded photo'));
    };
    reader.onerror = (err) => reject(err);
  });
};

export const LeafDiseaseDetector: React.FC = () => {
  const { t, ui, localizeCrop, localizeStatus, localizeText } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Scanner state
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [selectedCropHint, setSelectedCropHint] = useState<string>('');
  const [selectedPlantPart, setSelectedPlantPart] = useState<ScannerPlantPart>('auto');
  const [selectedSymptomHint, setSelectedSymptomHint] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorStatus, setErrorStatus] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<SelfContainedPrediction | null>(null);
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [savedNotification, setSavedNotification] = useState<boolean>(false);
  const [lastSavedHistoryId, setLastSavedHistoryId] = useState<string | null>(null);

  const recordLeafDiagnosis = (result: SelfContainedPrediction, sourceLabel: string) => {
    if (!result || !result.isLeaf) return;
    const confidencePct =
      result.confidencePercent !== undefined
        ? result.confidencePercent
        : Math.round((result.confidence || 0.94) * 100);
    const primaryChem = result.chemicalTreatment?.[0];
    const primaryOrg = result.organicTreatment?.[0];
    const partNote = result.affectedParts ? ` [${result.affectedParts}]` : '';
    const cropLabel = result.crop || 'Crop / Produce';

    const conclusionText = result.isHealthy
      ? `${cropLabel}${partNote} is healthy (${confidencePct}% match). No chemical spray required—continue balanced watering and regular scouting.`
      : `${result.diseaseName} detected on ${cropLabel}${partNote} (${confidencePct}% match, ${result.severity || 'Moderate'}). Immediate action: ${primaryChem || primaryOrg || 'Apply ICAR recommended fungicide/bio-control.'}`;

    const saved = saveModuleHistory({
      module: 'leaf',
      title: `Health Diagnosis: ${cropLabel} - ${result.diseaseName || 'Condition'}`,
      conclusion: conclusionText,
      details: `Class: ${result.className || result.plantVillageClass || 'Classified'} • Part: ${result.affectedParts || 'Crop / Produce'} • Pathogen: ${result.pathogen || 'None'} • Confidence: ${confidencePct}%`,
      source: sourceLabel,
      status: result.isHealthy ? 'Healthy' : 'Action Required',
    });
    setLastSavedHistoryId(saved.id);
    setSavedNotification(true);
  };

  // Switch to an alternative class strictly within the 38 Leaf or 28 Fruit/Veg taxonomies
  const applyAlternativeClass = (disease: DiseaseInfo, score?: number) => {
    const isFruitVeg = OFFICIAL_FRUIT_VEG_CLASSES_28.includes(disease.plantVillageClass);
    const conf = typeof score === 'number' && score > 0 ? score : disease.confidence;
    const pred: SelfContainedPrediction = {
      isLeaf: true,
      modelDomain: isFruitVeg ? 'fruit-veg-28' : 'leaf-38',
      inputShape: MODEL_INPUT_SHAPE,
      className: disease.plantVillageClass,
      plantVillageClass: disease.plantVillageClass,
      crop: disease.crop,
      affectedParts: disease.affectedParts,
      diseaseName: disease.diseaseName,
      isHealthy: disease.isHealthy,
      confidence: conf,
      confidencePercent: Math.round(conf * 1000) / 10,
      severity: disease.severity,
      symptoms: disease.symptoms,
      pathogen: disease.pathogen,
      pathogenScientific: disease.pathogenScientific,
      chemicalTreatment: disease.chemicalTreatment,
      organicTreatment: disease.organicTreatment,
      preventativeMeasures: disease.preventativeMeasures,
      wateringAdvice: disease.wateringAdvice,
      note: isFruitVeg
        ? `Selected from the 28-Class Fruit & Vegetable taxonomy (input [160, 160, 3]).`
        : `Selected from the 38-Class Leaf Disease taxonomy (input [160, 160, 3]).`,
    };
    setPrediction(pred);
    setErrorStatus(null);
    recordLeafDiagnosis(
      pred,
      isFruitVeg ? '28-Class Fruit & Vegetable Model' : '38-Class Leaf Disease Model'
    );
  };

  // Self-contained [160, 160, 3] scanner execution (100% in-app, zero external API calls)
  const runAnalysis = async (
    imageOverride?: string | null,
    fileNameOverride?: string,
    cropOverride?: string,
    symptomOverride?: string,
    partOverride?: ScannerPlantPart
  ) => {
    const imgToUse = imageOverride !== undefined ? imageOverride : selectedImage;
    const nameToUse = fileNameOverride !== undefined ? fileNameOverride : selectedFileName;
    const cropToUse = (cropOverride !== undefined ? cropOverride : selectedCropHint).trim();
    const symptomToUse = (symptomOverride !== undefined ? symptomOverride : selectedSymptomHint).trim();
    const partToUse = partOverride !== undefined ? partOverride : selectedPlantPart;

    const hasRuleInputs = cropToUse.length > 0 || symptomToUse.length > 0;
    if (!imgToUse && !hasRuleInputs) {
      setErrorStatus('Please upload a crop/vegetable/fruit/leaf photo OR type a Crop/Vegetable/Fruit name or Observed Symptom to diagnose.');
      return;
    }

    setIsLoading(true);
    setErrorStatus(null);
    setSavedNotification(false);

    try {
      const result = await runSelfContainedHealthScan({
        imageDataUrl: imgToUse,
        fileName: nameToUse,
        cropHint: cropToUse,
        symptomHint: symptomToUse,
        plantPart: partToUse,
      });

      if (imgToUse) {
        try {
          const blob = await (await fetch(imgToUse)).blob();
          const applyMlResult = (mlRes, dom) => {
            const rawLabel = String(mlRes.top_prediction.label);
            const conf = Number(mlRes.top_prediction.confidence);
            const safeConf = Number.isNaN(conf) ? 0 : conf;
            const parts = rawLabel.split(/___|__|_/g).filter(Boolean);
            const derivedCrop = parts.length > 0 ? parts[0].replace(/[^a-zA-Z0-9 ]/g, " ").trim() : (result.crop || "Crop");
            const healthyFlag = /healthy/i.test(rawLabel) && !/rotten/i.test(rawLabel);
            const cleanLabel = rawLabel.replace(/___/g, " - ").replace(/__/g, " ").replace(/_/g, " ");
            result.className = rawLabel;
            result.crop = derivedCrop || result.crop;
            result.isHealthy = healthyFlag;
            result.diseaseName = healthyFlag ? `${derivedCrop} Healthy` : cleanLabel;
            result.confidence = safeConf;
            result.confidencePercent = Math.round(safeConf * 1000) / 10;
            result.modelDomain = dom;
            result.isLeaf = true;
            const isFvDom = dom === "fruit-veg-28";
            const domainTitle = isFvDom ? "28-Class Fruit and Vegetable Model" : "38-Class Leaf Disease Model";
            const pct = Math.round(safeConf * 1000) / 10;
            result.affectedPart = isFvDom ? `${derivedCrop} (Fruit / Vegetable)` : `${derivedCrop} (Leaf / Foliage)`;
            result.plantVillageClass = rawLabel;
            result.taxonomy = `${derivedCrop} - ${cleanLabel}`;
            result.pathogen = healthyFlag ? "None (Healthy)" : `ML Prediction: ${cleanLabel} (${pct}%)`;
            result.symptoms = healthyFlag ? [`${cleanLabel} — no visible disease spots or rot detected.`, `Verified via ${domainTitle} (${pct}% confidence).`] : [`${cleanLabel} detected (${pct}% confidence).`, `Classified via ${domainTitle}.`];
            result.visualMatches = [{ label: `${derivedCrop}: ${cleanLabel}`, confidence: Math.round(pct) }];
            if (healthyFlag) {
              result.severity = "None";
              result.chemicalTreatment = ["No chemical spray required."];
              result.organicTreatment = ["Maintain normal care, proper irrigation, and storage."];
            }
          };
          if (partToUse === "fruit" || partToUse === "vegetable") {
            const mlRes = await predictWithKerasModel(blob, "fruit_veg");
            if (mlRes && mlRes.top_prediction && mlRes.top_prediction.label) applyMlResult(mlRes, "fruit-veg-28");
          } else if (partToUse === "leaf") {
            const mlRes = await predictWithKerasModel(blob, "leaf");
            if (mlRes && mlRes.top_prediction && mlRes.top_prediction.label) applyMlResult(mlRes, "leaf-38");
          } else {
            const [leafRes, fvRes] = await Promise.all([predictWithKerasModel(blob, "leaf").catch(() => null), predictWithKerasModel(blob, "fruit_veg").catch(() => null)]);
            const lConf = Number(leafRes?.top_prediction?.confidence || 0);
            const fConf = Number(fvRes?.top_prediction?.confidence || 0);
            const fLabel = String(fvRes?.top_prediction?.label || "");
            const pickFv = Boolean(fLabel) && (fConf >= lConf || (fConf >= 0.45 && lConf < 0.85));
            if (pickFv) applyMlResult(fvRes, "fruit-veg-28");
            else if (leafRes?.top_prediction?.label) applyMlResult(leafRes, "leaf-38");
          }
        } catch (mlErr) {
          console.warn("Local Keras API unavailable, using fallback scanner:", mlErr);
        }
      }
      setPrediction(result);
      if (result.isLeaf) {
        recordLeafDiagnosis(
          result,
          result.modelDomain === 'fruit-veg-28'
            ? '28-Class Fruit & Vegetable Model'
            : '38-Class Leaf Disease Model'
        );
      }
    } catch (err: any) {
      console.error('Self-contained scanner error:', err);
      setErrorStatus('Unable to analyze this image. Please try another clear crop, leaf, vegetable, or fruit photo.');
    } finally {
      setIsLoading(false);
    }
  };

  // Shared image loader for file picker & drag-and-drop
  const loadImageFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorStatus('Please select a valid image file (.jpg, .jpeg, .png, .webp).');
      return;
    }

    try {
      setErrorStatus(null);
      setPrediction(null);
      setSelectedFileName(file.name);
      const optimizedBase64 = await compressImage(file);
      setSelectedImage(optimizedBase64);
      await runAnalysis(optimizedBase64, file.name, selectedCropHint, selectedSymptomHint, selectedPlantPart);
    } catch (err) {
      console.error('Image compression failed:', err);
      const reader = new FileReader();
      reader.onload = async () => {
        const raw = reader.result as string;
        setSelectedImage(raw);
        await runAnalysis(raw, file.name, selectedCropHint, selectedSymptomHint, selectedPlantPart);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await loadImageFile(file);
  };

  const handleAnalyze = async () => {
    await runAnalysis();
  };

  const handleSaveToHistory = () => {
    if (!prediction) return;
    recordLeafDiagnosis(
      prediction,
      prediction.modelDomain === 'fruit-veg-28'
        ? '28-Class Fruit & Vegetable Model'
        : '38-Class Leaf Disease Model'
    );
  };

  // Camera capture controls
  const handleToggleCamera = async () => {
    if (isCameraActive) {
      setIsCameraActive(false);
      return;
    }
    try {
      setIsCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setErrorStatus('Unable to access device camera. Please upload a leaf photo or use crop & symptom selection instead.');
      setIsCameraActive(false);
    }
  };

  const handleCaptureFrame = async () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUri = canvas.toDataURL('image/jpeg', 0.88);
      setSelectedImage(dataUri);
      setSelectedFileName('camera_crop_capture.jpg');
      setErrorStatus(null);
      setPrediction(null);
      setIsCameraActive(false);
      const stream = videoRef.current.srcObject as MediaStream;
      stream?.getTracks().forEach((track) => track.stop());
      await runAnalysis(dataUri, 'camera_crop_capture.jpg', selectedCropHint, selectedSymptomHint, selectedPlantPart);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Print-Only Header with Full Project Title */}
      <div className="hidden print:block pb-3 mb-3 border-b border-slate-300">
        <h1 className="text-base font-extrabold text-slate-900">{ui.printReportHeader}</h1>
        <p className="text-xs text-slate-600">{t.leafHeroTitle}</p>
      </div>

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#062419] to-[#0e3b2b] rounded-3xl p-6 text-white shadow-lg border border-emerald-900/30">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1 text-xs text-emerald-200/90 tabular-nums">
              <span className="font-semibold text-emerald-300">
                {ui.appShortTitle}
              </span>
              <span className="text-emerald-500/60">·</span>
              <span>
                {OFFICIAL_LEAF_CLASSES_38.length} {localizeText('Leaf')} + {OFFICIAL_FRUIT_VEG_CLASSES_28.length} {localizeText('Fruit')} &amp; {localizeText('Vegetable')} · [{MODEL_INPUT_SHAPE.join('×')}] · {localizeText('100% Offline')}
              </span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">{t.leafHeroTitle}</h2>
            <p className="text-sm text-emerald-100/80 mt-1 max-w-2xl">
              {t.leafHeroSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* CROP, VEGETABLE & FRUIT PHOTO SCANNER */}
      <div className="space-y-6">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />

        {/* Active Camera View */}
        {isCameraActive && (
          <div className="bg-black rounded-3xl p-4 border border-slate-700 relative overflow-hidden max-w-2xl mx-auto shadow-2xl">
            <video ref={videoRef} autoPlay playsInline className="w-full h-80 object-cover rounded-2xl" />
            <div className="flex justify-between items-center mt-3 px-2">
              <button
                onClick={() => setIsCameraActive(false)}
                className="text-xs font-semibold text-slate-300 hover:text-white px-3 py-1.5 cursor-pointer"
              >
                {localizeText('Cancel')}
              </button>
              <button
                onClick={handleCaptureFrame}
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-lg flex items-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>{localizeText('Capture Photo')}</span>
              </button>
            </div>
          </div>
        )}

        {/* Initial Upload & Input Area */}
        {!selectedImage && !isCameraActive && (
          <div className="bg-white rounded-3xl p-8 border border-slate-200/90 shadow-sm max-w-4xl mx-auto">
            <div className="text-center max-w-xl mx-auto mb-6">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3 ring-8 ring-emerald-50/50">
                <Scan className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">
                {t.leafScanHeading}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                {t.leafScanDesc}
              </p>
            </div>

            {/* Typeable Crop / Vegetable / Fruit, Plant Part & Symptom Inputs */}
            <div className="max-w-2xl mx-auto mb-6 p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3.5">
              <datalist id="scanner-crop-suggestions">
                {SUPPORTED_SCANNER_CROPS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
              <datalist id="scanner-symptom-suggestions">
                {SYMPTOM_SUGGESTIONS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="crop-hint-input" className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                    <Sprout className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{t.selectCropLabel}</span>
                  </label>
                  <input
                    id="crop-hint-input"
                    type="text"
                    list="scanner-crop-suggestions"
                    value={selectedCropHint}
                    onChange={(e) => setSelectedCropHint(e.target.value)}
                    placeholder={t.cropInputPlaceholder}
                    className="w-full px-3 py-2 bg-white text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="symptom-hint-input" className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mb-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>{t.observedSymptomLabel}</span>
                  </label>
                  <input
                    id="symptom-hint-input"
                    type="text"
                    list="scanner-symptom-suggestions"
                    value={selectedSymptomHint}
                    onChange={(e) => setSelectedSymptomHint(e.target.value)}
                    placeholder={t.symptomInputPlaceholder}
                    className="w-full px-3 py-2 bg-white text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                  />
                </div>
              </div>

              {/* Plant Part Selector */}
              <div>
                <span className="text-[11px] font-bold text-slate-600 block mb-1.5">
                  {t.plantPartLabel}:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PLANT_PART_OPTIONS.map((part) => (
                    <button
                      key={part.id}
                      type="button"
                      onClick={() => setSelectedPlantPart(part.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                        selectedPlantPart === part.id
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
                      }`}
                    >
                      {localizeText(part.label)}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedCropHint.trim().length > 0 || selectedSymptomHint.trim().length > 0) && (
                <div className="flex items-center justify-between pt-2.5 border-t border-slate-200/80 gap-3">
                  <span className="text-[11px] text-slate-600">
                    <strong>{selectedCropHint.trim() ? localizeCrop(selectedCropHint.trim()) : t.leafHeroTitle}</strong> · {localizeText('100% Offline')}
                  </span>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Scan className="w-3.5 h-3.5" />
                    <span>{t.predictDisease}</span>
                  </button>
                </div>
              )}
            </div>

            {errorStatus && (
              <div className="max-w-xl mx-auto mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{localizeText(errorStatus)}</span>
              </div>
            )}

            {prediction && prediction.isLeaf && (
              <div className="max-w-3xl mx-auto mb-6 text-left">
                {renderDiagnosisCard(prediction)}
              </div>
            )}

            {/* Upload Dropzone */}
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) void loadImageFile(dropped);
              }}
              className="border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-3xl p-10 text-center cursor-pointer transition bg-emerald-50/20 hover:bg-emerald-50/40 group max-w-xl mx-auto"
            >
              <div className="w-14 h-14 rounded-2xl bg-emerald-600 text-white flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition shadow-md">
                <Upload className="w-7 h-7" />
              </div>
              <h4 className="text-base font-bold text-slate-900 group-hover:text-emerald-800 transition">
                {t.uploadLeaf}
              </h4>
              <p className="text-xs text-slate-500 mt-1">JPEG, PNG, WEBP · [160×160×3]</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <span className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-emerald-700 shadow-xs hover:bg-emerald-50 transition">
                  {t.uploadLeaf}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleCamera();
                  }}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{t.openCamera}</span>
                </button>
              </div>
            </div>

            {/* Photo Guidelines */}
            <div className="mt-8 pt-6 border-t border-slate-100 max-w-xl mx-auto">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 text-center">
                {localizeText('Tips for 100% Accurate Diagnosis')}
              </h5>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <Camera className="w-4 h-4 text-emerald-600 mx-auto mb-1.5" />
                  <span className="text-xs font-bold text-slate-800 block">{localizeText('Close-up View')}</span>
                  <span className="text-[10px] text-slate-500">{localizeText('Hold leaf close to fill frame')}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <Scan className="w-4 h-4 text-emerald-600 mx-auto mb-1.5" />
                  <span className="text-xs font-bold text-slate-800 block">{localizeText('Focus on Lesion')}</span>
                  <span className="text-[10px] text-slate-500">{localizeText('Keep spots and blight in focus')}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <Sparkles className="w-4 h-4 text-amber-500 mx-auto mb-1.5" />
                  <span className="text-xs font-bold text-slate-800 block">{localizeText('Natural Light')}</span>
                  <span className="text-[10px] text-slate-500">{localizeText('Avoid harsh glare or shadow')}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Scan 2-Column Layout */}
        {selectedImage && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Photo Preview & Hints */}
            <div className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <Sprout className="w-4 h-4 text-emerald-600" />
                    <span>{localizeText('Loaded Crop / Produce Photo')}</span>
                  </h3>
                  <button
                    onClick={() => {
                      setSelectedImage(null);
                      setPrediction(null);
                      setErrorStatus(null);
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-lg transition flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{localizeText('New Photo')}</span>
                  </button>
                </div>

                {/* Photo Preview */}
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 aspect-4/3 bg-slate-950 flex items-center justify-center group shadow-inner">
                  <img
                    src={selectedImage}
                    alt={localizeText('Loaded Crop / Produce Photo')}
                    className="max-h-full max-w-full object-contain"
                  />

                  {isLoading && (
                    <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none overflow-hidden">
                      <div className="absolute inset-x-0 bottom-3 text-center">
                        <span className="px-3 py-1 bg-black/80 text-emerald-400 text-[11px] font-mono font-bold rounded-full border border-emerald-500/30">
                          {localizeText('Analyzing Crop / Produce Health...')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Typeable Crop, Part & Symptom Controls */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                  <datalist id="scanner-crop-suggestions-loaded">
                    {SUPPORTED_SCANNER_CROPS.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>
                  <datalist id="scanner-symptom-suggestions-loaded">
                    {SYMPTOM_SUGGESTIONS.map((item) => (
                      <option key={item} value={item} />
                    ))}
                  </datalist>

                  <div>
                    <label htmlFor="crop-hint-input-loaded" className="text-xs font-bold text-slate-700 block mb-1">
                      {t.selectCropLabel}:
                    </label>
                    <input
                      id="crop-hint-input-loaded"
                      type="text"
                      list="scanner-crop-suggestions-loaded"
                      value={selectedCropHint}
                      onChange={(e) => setSelectedCropHint(e.target.value)}
                      placeholder={t.cropInputPlaceholder}
                      className="w-full px-3 py-2 bg-white text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>

                  <div>
                    <span className="text-xs font-bold text-slate-700 block mb-1">{t.plantPartLabel}:</span>
                    <div className="flex flex-wrap gap-1">
                      {PLANT_PART_OPTIONS.map((part) => (
                        <button
                          key={part.id}
                          type="button"
                          onClick={() => setSelectedPlantPart(part.id)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition cursor-pointer ${
                            selectedPlantPart === part.id
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-400'
                          }`}
                        >
                          {localizeText(part.label)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="symptom-hint-input-loaded" className="text-xs font-bold text-slate-700 block mb-1">
                      {t.observedSymptomLabel}:
                    </label>
                    <input
                      id="symptom-hint-input-loaded"
                      type="text"
                      list="scanner-symptom-suggestions-loaded"
                      value={selectedSymptomHint}
                      onChange={(e) => setSelectedSymptomHint(e.target.value)}
                      placeholder={t.symptomInputPlaceholder}
                      className="w-full px-3 py-2 bg-white text-xs font-semibold text-slate-800 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={isLoading}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white rounded-2xl font-bold text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>{localizeText('Diagnosing Crop / Produce Health...')}</span>
                    </>
                  ) : (
                    <>
                      <Scan className="w-4 h-4" />
                      <span>{t.predictDisease}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 pt-1 text-xs text-slate-500">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                  >
                    {localizeText('Change Photo')}
                  </button>
                  <span>·</span>
                  <button
                    onClick={handleToggleCamera}
                    className="text-emerald-700 font-semibold hover:underline cursor-pointer"
                  >
                    {localizeText('Use Camera')}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Diagnosis Results */}
            <div className="lg:col-span-7">
              {errorStatus && (
                <div className="p-5 rounded-3xl bg-rose-50 border border-rose-200 text-rose-900 mb-6 shadow-xs">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-bold">{localizeText('Diagnostic Notice')}</h4>
                      <p className="text-xs text-rose-800 mt-1 leading-relaxed">{localizeText(errorStatus)}</p>
                    </div>
                  </div>
                </div>
              )}

              {!prediction && !isLoading && (
                <div className="bg-white rounded-3xl p-8 border border-slate-200/90 text-center shadow-xs flex flex-col items-center justify-center min-h-[380px]">
                  <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4 ring-8 ring-emerald-50/50">
                    <Scan className="w-8 h-8" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{localizeText('Leaf Photo Loaded')}</h3>
                  <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
                    {t.leafScanDesc}
                  </p>
                  <button
                    onClick={handleAnalyze}
                    className="mt-5 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <Scan className="w-4 h-4" />
                    <span>{localizeText('Start Diagnosis Now')}</span>
                  </button>
                </div>
              )}

              {isLoading && (
                <div className="bg-white rounded-3xl p-8 border border-slate-200/90 text-center shadow-xs flex flex-col items-center justify-center min-h-[380px] space-y-4">
                  <div className="w-14 h-14 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
                  <h4 className="text-base font-bold text-slate-800">
                    {localizeText('Analyzing Leaf Pathology & Symptoms...')}
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                    {t.leafScanDesc}
                  </p>
                </div>
              )}

              {prediction && !prediction.isLeaf && (
                <div className="bg-white rounded-3xl p-6 border border-amber-300 shadow-xs space-y-4">
                  <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950">
                    <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-amber-900">{localizeText('Crop Leaf Notice')}</h4>
                      <p className="text-xs text-amber-800 mt-1 leading-relaxed font-medium">
                        {localizeText(prediction.message || 'Please upload a clear, focused close-up photo of a crop leaf, fruit, or vegetable.')}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3.5 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{localizeText('Upload Clear Photo')}</span>
                        </button>
                        <button
                          onClick={handleToggleCamera}
                          className="px-3.5 py-1.5 bg-white border border-amber-300 text-amber-900 hover:bg-amber-100/60 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>{localizeText('Take Photo')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {prediction && prediction.isLeaf && renderDiagnosisCard(prediction)}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Helper renderer for Diagnosis Result Card
  function renderDiagnosisCard(result: SelfContainedPrediction) {
    const primaryTreatment = result.chemicalTreatment?.[0] || result.organicTreatment?.[0];
    const displayConfidence =
      result.confidencePercent !== undefined
        ? result.confidencePercent
        : Math.round((result.confidence || 0.95) * 1000) / 10;
    const confidenceBarWidth = Math.max(0, Math.min(100, displayConfidence));
    const displayClassLabel =
      result.className || result.plantVillageClass || result.diseaseName || 'Unknown';
    const isFruitVegModel = result.modelDomain === 'fruit-veg-28';

    return (
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-6">
        {/* Final Leaf Detection Conclusion Banner (Auto-Saved to Module History) */}
        <div
          className={`p-4 rounded-2xl border space-y-1.5 ${
            result.isHealthy
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-rose-50 border-rose-200 text-rose-950'
          }`}
        >
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md text-white ${
                  result.isHealthy ? 'bg-emerald-600' : 'bg-rose-600'
                }`}
              >
                {result.isHealthy ? ui.healthyPlantTag : ui.diseaseDetectedTag}
              </span>
              <span className="text-xs font-bold opacity-80">{t.leafHeroTitle}</span>
            </div>
            {savedNotification && (
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                <span>{t.savedToHistoryLabel}{lastSavedHistoryId ? ` (${lastSavedHistoryId})` : ''}</span>
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm font-bold leading-snug">
            {result.isHealthy
              ? localizeText(
                  `Conclusion: Your ${result.crop || 'crop/produce'} is healthy (${displayConfidence}% match). No pesticide or fungicide spray is needed.`
                )
              : localizeText(
                  `Conclusion: ${result.diseaseName} detected on ${result.crop || 'crop/produce'} (${result.severity || 'Active Condition'}). Start treatment with ${primaryTreatment || 'certified ICAR fungicide/bio-control'} and follow field care & watering advice below.`
                )}
          </p>
        </div>

        {/* Dedicated Model Class Label & Confidence Score Readout */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                {localizeText('Prediction Label')}
              </span>
              <div className="text-base sm:text-lg font-extrabold text-slate-900 break-words mt-0.5 font-mono">
                {displayClassLabel}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                <span className="font-semibold px-2 py-0.5 rounded-md border bg-emerald-50 text-emerald-800 border-emerald-200">
                  {isFruitVegModel
                    ? localizeText('28-Class Fruit & Vegetable Model')
                    : localizeText('38-Class Leaf Disease Model')}
                </span>
                <span className="font-mono text-[10px] text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200 tabular-nums">
                  [{result.inputShape.join(', ')}]
                </span>
                {typeof result.inferenceMs === 'number' && (
                  <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                    {result.inferenceMs} ms
                  </span>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                {ui.confidenceLabel}
              </span>
              <span
                className={`text-2xl font-extrabold font-mono tabular-nums ${
                  result.isHealthy ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {displayConfidence}%
              </span>
            </div>
          </div>

          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                result.isHealthy ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
              style={{ width: `${confidenceBarWidth}%` }}
            />
          </div>
        </div>

        {/* Diagnosis Header: Prominent Crop/Veg/Fruit Name & Condition */}
        <div className="pb-5 border-b border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-emerald-50 text-emerald-900 px-3 py-1.5 rounded-xl border border-emerald-200/80">
                <Sprout className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">{t.targetCropLabel}:</span>
                <strong className="text-sm font-extrabold text-emerald-950">
                  {localizeCrop(result.crop || 'Crop / Produce')}
                </strong>
              </div>
              {result.affectedParts && (
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200">
                  {t.plantPartLabel}: {localizeText(result.affectedParts)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200">
              <span className="text-xs text-slate-500 font-medium">{ui.confidenceLabel}:</span>
              <span className="text-sm font-extrabold text-emerald-700 font-mono tabular-nums">
                {displayConfidence}%
              </span>
            </div>
          </div>

          {/* Disease / Health Status Title */}
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-1">
              <h3 className="text-2xl font-extrabold text-slate-900">
                {localizeText(result.diseaseName || '')}
              </h3>
              {result.isHealthy ? (
                <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300">
                  {ui.healthyPlantTag}
                </span>
              ) : (
                <span className="text-xs font-bold px-3 py-1 bg-rose-100 text-rose-800 rounded-full border border-rose-200">
                  {localizeStatus(result.severity || 'Infected')}
                </span>
              )}
            </div>

            <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1 mt-2">
              <span>
                {localizeText('Pathogen')}: <strong className="text-slate-800">{localizeText(result.pathogen || 'Fungal')}</strong>
                {result.pathogenScientific && (
                  <span className="italic text-slate-400 ml-1">({result.pathogenScientific})</span>
                )}
              </span>
              {result.plantVillageClass && (
                <span>
                  {ui.taxonomyLabel}: <code className="text-slate-600 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">{result.plantVillageClass}</code>
                </span>
              )}
              <span>
                {ui.engineLabel}: <strong className="text-emerald-700">{ui.appShortTitle}</strong>
              </span>
            </div>

            {result.visualMetrics && (
              <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    {localizeText('Leaf Surface Chlorophyll & Spot Scan')}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      result.visualMetrics.verdict === 'healthy'
                        ? 'bg-emerald-100 text-emerald-800'
                        : result.visualMetrics.verdict === 'diseased'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {result.visualMetrics.verdict === 'healthy'
                      ? localizeStatus('Healthy Surface')
                      : result.visualMetrics.verdict === 'diseased'
                        ? localizeStatus('Lesions Detected')
                        : localizeStatus('Mild Stress')}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-emerald-100">
                    <span className="text-[10px] text-slate-400 block">{localizeText('Healthy Green')}</span>
                    <strong className="text-emerald-700 font-mono tabular-nums">{result.visualMetrics.healthyGreenPct}%</strong>
                  </div>
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-amber-100">
                    <span className="text-[10px] text-slate-400 block">{localizeText('Brown / Blight')}</span>
                    <strong className="text-amber-800 font-mono tabular-nums">{result.visualMetrics.brownLesionPct}%</strong>
                  </div>
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-rose-100">
                    <span className="text-[10px] text-slate-400 block">{localizeText('Dark Spots')}</span>
                    <strong className="text-rose-700 font-mono tabular-nums">{result.visualMetrics.darkSpotPct}%</strong>
                  </div>
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-yellow-100">
                    <span className="text-[10px] text-slate-400 block">{localizeText('Yellowing')}</span>
                    <strong className="text-yellow-700 font-mono tabular-nums">{result.visualMetrics.yellowChlorosisPct}%</strong>
                  </div>
                  <div className="bg-white rounded-lg px-2.5 py-1.5 border border-orange-100">
                    <span className="text-[10px] text-slate-400 block">{localizeText('Rust / Powdery')}</span>
                    <strong className="text-orange-700 font-mono tabular-nums">
                      {result.visualMetrics.rustPct + result.visualMetrics.powderyPct}%
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {result.note && (
              <div className="mt-2.5 flex items-center gap-3 bg-emerald-50/80 border border-emerald-200/70 rounded-xl p-2.5">
                {result.matchedSampleUrl && (
                  <img
                    src={result.matchedSampleUrl}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="w-12 h-12 rounded-lg object-cover border border-emerald-300/80 shrink-0 bg-slate-900"
                  />
                )}
                <div className="min-w-0">
                  {result.matchedSampleUrl && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
                      {localizeText('Closest Visual Reference Match')}
                    </span>
                  )}
                  <p className="text-[11px] text-emerald-800 leading-snug">{localizeText(result.note)}</p>
                </div>
              </div>
            )}

            {result.alternatives && result.alternatives.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                  {localizeText('Other Visual Matches (tap to switch)')}:
                </span>
                {result.alternatives.map((alt) => (
                  <button
                    key={alt.plantVillageClass}
                    type="button"
                    onClick={() => {
                      const found = OFFICIAL_FRUIT_VEG_CLASSES_28.includes(alt.plantVillageClass)
                        ? resolveFruitVegClassInfo(alt.plantVillageClass)
                        : OFFICIAL_LEAF_CLASSES_38.includes(alt.plantVillageClass)
                          ? findPlantVillageClass(alt.plantVillageClass)
                          : undefined;
                      if (found) applyAlternativeClass(found, alt.score);
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-900 border border-slate-200 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    {alt.matchedSampleUrl && (
                      <img
                        src={alt.matchedSampleUrl}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="w-4 h-4 rounded object-cover shrink-0"
                      />
                    )}
                    <span className="tabular-nums">
                      {localizeCrop(alt.crop)}: {localizeText(alt.diseaseName)}
                      {typeof alt.score === 'number' && alt.score > 0
                        ? ` (${Math.round(alt.score * 100)}%)`
                        : ''}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Symptoms */}
        {result.symptoms && result.symptoms.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span>{t.observedSymptomLabel}</span>
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {result.symptoms.map((sym, idx) => (
                <li key={idx} className="flex items-start gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <span className="text-slate-700 leading-relaxed">{localizeText(sym)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Treatment Plans: Chemical (ICAR) & Organic */}
        {!result.isHealthy && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Chemical Treatment */}
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-100 text-xs">
              <span className="font-bold text-rose-900 flex items-center gap-1.5 mb-2.5">
                <Droplet className="w-4 h-4 text-rose-600" />
                <span className="text-sm">{localizeText('Chemical Treatment (ICAR Dosages)')}</span>
              </span>
              <ul className="space-y-2 text-slate-700">
                {(result.chemicalTreatment && result.chemicalTreatment.length > 0
                  ? result.chemicalTreatment
                  : [
                      'Mancozeb 75 WP @ 2.5g / liter water',
                      'Copper Oxychloride 50 WP @ 3g / liter water',
                    ]
                ).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-rose-100">
                    <span className="text-rose-600 font-bold">•</span>
                    <span className="font-medium text-slate-800">{localizeText(item)}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Organic Treatment */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 text-xs">
              <span className="font-bold text-emerald-900 flex items-center gap-1.5 mb-2.5">
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span className="text-sm">{localizeText('Organic & Bio-Control')}</span>
              </span>
              <ul className="space-y-2 text-slate-700">
                {(result.organicTreatment && result.organicTreatment.length > 0
                  ? result.organicTreatment
                  : [
                      'Neem Oil 10,000 PPM @ 5ml / liter water',
                      'Trichoderma viride 1% WP soil drenching @ 5g/L',
                    ]
                ).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-white/80 p-2.5 rounded-xl border border-emerald-100">
                    <span className="text-emerald-600 font-bold">•</span>
                    <span className="font-medium text-slate-800">{localizeText(item)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Irrigation & Preventative Advice */}
        <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-100 text-xs text-sky-950 flex items-start gap-3">
          <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold text-slate-900 text-sm">{t.irrigationGuidanceLabel}</h5>
            <p className="mt-1 text-slate-700 leading-relaxed font-medium">
              {localizeText(
                result.wateringAdvice ||
                  'Avoid sprinkler or overhead foliage watering during active spore release. Water at root base using drip irrigation to keep canopy dry.'
              )}
            </p>
          </div>
        </div>

        {/* Action Buttons: Save to History & Print Prescription */}
        <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 gap-3">
          <button
            onClick={handleSaveToHistory}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <BookmarkCheck className="w-4 h-4" />
            <span>{localizeText('Save to Farm History Log')}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedImage(null);
                setPrediction(null);
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
            >
              {localizeText('Scan Another Crop / Produce')}
            </button>
            <button
              onClick={() => window.print()}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.printPrescription}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
};
