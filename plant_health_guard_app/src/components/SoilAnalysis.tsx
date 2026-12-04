import React, { useState, useRef } from 'react';
import { 
  FlaskConical, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  FileText, 
  Upload, 
  FileUp, 
  Sparkles, 
  RefreshCw, 
  Printer, 
  Camera, 
  Sliders, 
  Info, 
  Check, 
  X,
  FileCheck2,
  FileCode,
  Layers,
  Sprout,
  ShieldCheck,
  ChevronDown,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { saveModuleHistory } from '../utils/historyStore';
import { SUGGESTED_CROPS, resolveCropProfile } from '../data/cropProfiles';
import {
  SoilNpkBalanceChart,
  SoilPhScaleDiagram,
  SoilUploadGuideVisual,
} from './visuals/FarmVisuals';

interface ExtractedSoilReport {
  farmerName?: string;
  sampleId?: string;
  labName?: string;
  testDate?: string;
  soilTexture?: string;
  location?: string;
  targetCrop?: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  organicCarbon: number;
  ec?: number;
  sulfur?: number;
  zinc?: number;
  iron?: number;
  overallGrade?: string;
  soilHealthStatus?: string;
  summaryNotes?: string;
  confidence?: number;
  extractedFrom?: string;
  extractionMethod?: string;
  matchedFields?: string[];
  matchedFieldsCount?: number;
  rawTextPreview?: string;
}

export const SoilAnalysis: React.FC = () => {
  const { t, ui, localizeCrop, localizeText, localizeSoilTexture } = useLanguage();

  // Primary Soil Nutrient Parameters (modifiable manually or imported)
  const [nitrogen, setNitrogen] = useState<number>(240); // kg/ha (low < 280)
  const [phosphorus, setPhosphorus] = useState<number>(18); // kg/ha (medium 10-25)
  const [potassium, setPotassium] = useState<number>(210); // kg/ha (medium 110-280)
  const [ph, setPh] = useState<number>(6.8); // Neutral 6.5 - 7.5
  const [organicCarbon, setOrganicCarbon] = useState<number>(0.52); // % (medium 0.5 - 0.75)
  const [ec, setEc] = useState<number>(0.42); // dS/m
  const [cropType, setCropType] = useState<string>('Tomato');
  const [farmArea, setFarmArea] = useState<number>(1.0); // Acres

  // Import State
  const [activeMode, setActiveMode] = useState<'import' | 'manual'>('import');
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [extractionError, setExtractionError] = useState<string | null>(null);
  const [importedReport, setImportedReport] = useState<ExtractedSoilReport | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [selectedFileType, setSelectedFileType] = useState<'pdf' | 'doc' | 'image' | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [pastedReportText, setPastedReportText] = useState<string>('');
  const [showRawText, setShowRawText] = useState<boolean>(false);
  const [hasTestedSoil, setHasTestedSoil] = useState<boolean>(false);
  const [lastSavedSoilId, setLastSavedSoilId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper to get localized status rating
  const getStatus = (val: number, low: number, high: number) => {
    if (val < low) return { text: ui.lowDeficient, level: 'low', color: 'text-rose-700 bg-rose-50 border-rose-200' };
    if (val > high) return { text: ui.highLevel, level: 'high', color: 'text-amber-700 bg-amber-50 border-amber-200' };
    return { text: ui.optimalBalanced, level: 'optimal', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
  };

  const getPhStatus = (val: number) => {
    if (val < 5.5) return { text: ui.stronglyAcidic, color: 'text-red-700 bg-red-50 border-red-200', note: ui.phNoteAcidic };
    if (val < 6.5) return { text: ui.slightlyAcidic, color: 'text-amber-700 bg-amber-50 border-amber-200', note: ui.phNoteSlightAcidic };
    if (val <= 7.5) return { text: ui.neutralIdeal, color: 'text-emerald-700 bg-emerald-50 border-emerald-200', note: ui.phNoteIdeal };
    if (val <= 8.5) return { text: ui.moderatelyAlkaline, color: 'text-amber-700 bg-amber-50 border-amber-200', note: ui.phNoteAlkaline };
    return { text: ui.stronglyAlkaline, color: 'text-purple-700 bg-purple-50 border-purple-200', note: ui.phNoteStrongAlkaline };
  };

  const getOcStatus = (val: number) => {
    if (val < 0.5) return { text: ui.ocLow, color: 'text-rose-700 bg-rose-50 border-rose-200', note: ui.ocNoteLow };
    if (val <= 0.75) return { text: ui.ocMedium, color: 'text-amber-700 bg-amber-50 border-amber-200', note: ui.ocNoteMedium };
    return { text: ui.ocHigh, color: 'text-emerald-700 bg-emerald-50 border-emerald-200', note: ui.ocNoteHigh };
  };

  const nStatus = getStatus(nitrogen, 280, 560);
  const pStatus = getStatus(phosphorus, 10, 25);
  const kStatus = getStatus(potassium, 110, 280);
  const phStatus = getPhStatus(ph);
  const ocStatus = getOcStatus(organicCarbon);

  // Compute Soil Test conclusion & save to Soil Analysis module history
  const recordSoilTestConclusion = (
    vals: {
      n: number;
      p: number;
      k: number;
      phVal: number;
      oc: number;
      crop: string;
      area: number;
      sourceName: string;
    }
  ) => {
    const deficits: string[] = [];
    if (vals.n < 280) deficits.push('Low Nitrogen');
    if (vals.p < 10) deficits.push('Low Phosphorus');
    if (vals.k < 110) deficits.push('Low Potassium');
    if (vals.oc < 0.5) deficits.push('Low Organic Carbon');
    if (vals.phVal < 6.2) deficits.push(`Acidic pH (${vals.phVal.toFixed(1)})`);
    else if (vals.phVal > 8.0) deficits.push(`Alkaline pH (${vals.phVal.toFixed(1)})`);

    const grade = deficits.length === 0 ? 'Optimal Fertile Soil' : `Action Required (${deficits.join(', ')})`;
    const amendment =
      vals.phVal > 8.0
        ? `Apply ${Math.round(250 * vals.area)} kg Gypsum.`
        : vals.phVal < 6.2
          ? `Apply ${Math.round(200 * vals.area)} kg Agricultural Lime.`
          : 'Soil pH is balanced (no chemical amendment needed).';

    const profile = resolveCropProfile(vals.crop);
    const cropLabel = profile.displayName;
    const fymTons = Math.round(profile.fymTons * vals.area);

    const saved = saveModuleHistory({
      module: 'soil',
      title: `Soil Test: ${cropLabel} (${vals.area} Acre) • ${vals.sourceName}`,
      conclusion: `${grade}. ${amendment} Add ${fymTons}T FYM/vermicompost for ${cropLabel}.`,
      details: `N: ${vals.n} kg/ha, P: ${vals.p} kg/ha, K: ${vals.k} kg/ha, pH: ${vals.phVal.toFixed(1)}, OC: ${vals.oc.toFixed(2)}%`,
      source: 'ICAR Rule-Based Soil Engine',
      status: deficits.length === 0 ? 'Optimal' : 'Action Required',
    });
    setHasTestedSoil(true);
    setLastSavedSoilId(saved.id);
  };

  // Apply extracted report data to state & auto-log conclusion
  const applyExtractedData = (data: ExtractedSoilReport, filename: string, type: 'pdf' | 'doc' | 'image') => {
    const nextCrop = data.targetCrop || cropType;
    setImportedReport(data);
    setSelectedFileName(filename);
    setSelectedFileType(type);
    setNitrogen(data.nitrogen);
    setPhosphorus(data.phosphorus);
    setPotassium(data.potassium);
    setPh(data.ph);
    setOrganicCarbon(data.organicCarbon);
    if (typeof data.ec === 'number') setEc(data.ec);
    if (data.targetCrop) setCropType(data.targetCrop);
    setExtractionError(null);
    recordSoilTestConclusion({
      n: data.nitrogen,
      p: data.phosphorus,
      k: data.potassium,
      phVal: data.ph,
      oc: data.organicCarbon,
      crop: nextCrop,
      area: farmArea,
      sourceName: filename,
    });
  };

  // Direct 1-Click Sample Import
  const handleSampleImport = async (sampleType: 'govt_shc_alluvial' | 'state_lab_black' | 'horticulture_red') => {
    setIsExtracting(true);
    setExtractionError(null);

    try {
      const res = await fetch('/api/soil-analysis/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleType }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        let type: 'pdf' | 'doc' | 'image' = 'pdf';
        if (sampleType === 'state_lab_black') type = 'image';
        if (sampleType === 'horticulture_red') type = 'doc';

        applyExtractedData(json.data, json.data.extractedFrom || 'Sample_Soil_Report', type);
      } else {
        setExtractionError(json.message || 'Failed to extract soil data from sample.');
      }
    } catch (err: any) {
      setExtractionError(err?.message || 'Network error while importing sample report.');
    } finally {
      setIsExtracting(false);
    }
  };

  // Handle User File Upload (PDF, DOC/DOCX/TXT, PNG/JPG)
  const handleFileUpload = async (file: File) => {
    if (!file) return;

    setIsExtracting(true);
    setExtractionError(null);
    setSelectedFileName(file.name);

    let detectedType: 'pdf' | 'doc' | 'image' = 'pdf';
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.pdf')) detectedType = 'pdf';
    else if (lowerName.endsWith('.png') || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg') || lowerName.endsWith('.webp')) detectedType = 'image';
    else if (lowerName.endsWith('.doc') || lowerName.endsWith('.docx') || lowerName.endsWith('.txt') || lowerName.endsWith('.csv')) detectedType = 'doc';
    setSelectedFileType(detectedType);

    try {
      // If it is a plain text or CSV document, extract text directly for local regex parsing
      let fileText = '';
      if (lowerName.endsWith('.txt') || lowerName.endsWith('.csv')) {
        fileText = await file.text();
      }

      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64Data = reader.result as string;

        try {
          const res = await fetch('/api/soil-analysis/extract', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileBase64: base64Data,
              mimeType: file.type || (detectedType === 'pdf' ? 'application/pdf' : 'image/jpeg'),
              fileName: file.name,
              fileText,
            }),
          });

          const json = await res.json();
          if (json.success && json.data) {
            applyExtractedData(json.data, file.name, detectedType);
          } else {
            setExtractionError(json.message || 'Could not parse soil values from the uploaded document.');
          }
        } catch (postErr: any) {
          setExtractionError(postErr?.message || 'Failed to process document with soil analyzer.');
        } finally {
          setIsExtracting(false);
        }
      };

      reader.onerror = () => {
        setExtractionError('Failed to read the selected file. Please try again.');
        setIsExtracting(false);
      };

      reader.readAsDataURL(file);
    } catch (err: any) {
      setExtractionError(err?.message || 'Error uploading soil test document.');
      setIsExtracting(false);
    }
  };

  // Local Regex Parsing from Pasted Soil Report Text
  const handleParsePastedText = async () => {
    if (!pastedReportText.trim()) return;
    setIsExtracting(true);
    setExtractionError(null);
    try {
      const res = await fetch('/api/soil-analysis/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: 'Pasted_Soil_Report.txt',
          fileText: pastedReportText,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        applyExtractedData(json.data, 'Pasted_Soil_Report.txt', 'doc');
      } else {
        setExtractionError(json.message || 'Could not parse soil values from the pasted text.');
      }
    } catch (err: any) {
      setExtractionError(err?.message || 'Error running ICAR Rule-Based Soil Engine.');
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Calculate Precision ICAR Fertilizer Dosages
  // Standard N-P-K requirement calculation for ANY typed crop, vegetable, or fruit
  const calculateFertilizerPrescription = () => {
    const profile = resolveCropProfile(cropType);
    const reqN = profile.reqN;
    const reqP = profile.reqP;
    const reqK = profile.reqK;

    // Adjust based on soil test values:
    // Low (<280 N, <10 P, <110 K): Increase fertilizer recommendation by +25%
    // Optimal (280-560 N, 10-25 P, 110-280 K): Normal 100% dose
    // High (>560 N, >25 P, >280 K): Decrease recommendation by -25% to -35%
    const adjFactorN = nitrogen < 280 ? 1.25 : nitrogen > 560 ? 0.65 : 1.0;
    const adjFactorP = phosphorus < 10 ? 1.30 : phosphorus > 25 ? 0.70 : 1.0;
    const adjFactorK = potassium < 110 ? 1.25 : potassium > 280 ? 0.65 : 1.0;

    const netN = Math.round(reqN * adjFactorN * farmArea);
    const netP = Math.round(reqP * adjFactorP * farmArea);
    const netK = Math.round(reqK * adjFactorK * farmArea);

    // DAP (18% N, 46% P2O5) supplies P and some N
    const dapNeeded = Math.round((netP / 0.46));
    const nFromDap = Math.round(dapNeeded * 0.18);

    // Remaining N supplied by Urea (46% N)
    const remainingN = Math.max(0, netN - nFromDap);
    const ureaNeeded = Math.round(remainingN / 0.46);

    // MOP (Muriate of Potash - 60% K2O)
    const mopNeeded = Math.round(netK / 0.60);

    // Amendments
    let amendmentText = 'Soil reaction (pH) is balanced. No chemical amendment required.';
    let amendmentDose = 'None';
    if (ph > 8.0) {
      amendmentText = 'Alkaline / Sodic Soil Condition: High soil pH reduces Phosphorus and Zinc uptake. Apply Agricultural Gypsum (CaSO4·2H2O) to displace exchangeable Sodium.';
      amendmentDose = `${Math.round(250 * farmArea)} kg Gypsum / ${farmArea} Acre`;
    } else if (ph < 6.2) {
      amendmentText = 'Acidic Soil Condition: Low pH causes Aluminum toxicity and fixes Phosphorus. Apply Agricultural Lime (CaCO3) or Dolomite to raise soil pH.';
      amendmentDose = `${Math.round(200 * farmArea)} kg Agricultural Lime / ${farmArea} Acre`;
    }

    // Organic recommendation scaled to resolved crop profile
    const fymNeeded = Math.round(profile.fymTons * farmArea);

    return {
      cropDisplayName: profile.displayName,
      netN, netP, netK,
      ureaNeeded,
      dapNeeded,
      mopNeeded,
      amendmentText,
      amendmentDose,
      fymNeeded,
    };
  };

  const rx = calculateFertilizerPrescription();

  return (
    <div className="space-y-6 pb-12">
      {/* Print-Only Header with Full Project Title */}
      <div className="hidden print:block pb-3 mb-3 border-b border-slate-300">
        <h1 className="text-base font-extrabold text-slate-900">{ui.printReportHeader}</h1>
        <p className="text-xs text-slate-600">{t.soilHealthCardTitle}</p>
      </div>

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#062419] to-[#0e3b2b] rounded-3xl p-6 sm:p-7 text-white shadow-lg border border-emerald-900/30">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="text-xs font-bold px-3 py-1 bg-emerald-500/25 text-emerald-300 border border-emerald-400/30 rounded-full inline-block">
                {localizeText('ICAR Rule-Based Soil Engine')}
              </span>
              {importedReport && (
                <span className="text-xs font-bold px-2.5 py-1 bg-emerald-400 text-emerald-950 rounded-full flex items-center gap-1 shadow-xs">
                  <Check className="w-3.5 h-3.5" />
                  <span>{ui.readyLabel}</span>
                </span>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {t.soilHeroTitle}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/85 mt-1 max-w-2xl leading-relaxed">
              {t.soilHeroSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-2 self-start md:self-center shrink-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-md border border-white/15 transition shadow-xs"
              title={t.printPrescription}
            >
              <Printer className="w-3.5 h-3.5" />
              <span>{t.printPrescription}</span>
            </button>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-emerald-800/40">
          <button
            onClick={() => setActiveMode('import')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
              activeMode === 'import'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-emerald-950/50 hover:bg-emerald-900/40 text-emerald-100 border border-emerald-800/40'
            }`}
          >
            <FileUp className="w-4 h-4" />
            <span>{t.soilImportTab}</span>
          </button>

          <button
            onClick={() => setActiveMode('manual')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-xs ${
              activeMode === 'manual'
                ? 'bg-emerald-500 text-white shadow-md'
                : 'bg-emerald-950/50 hover:bg-emerald-900/40 text-emerald-100 border border-emerald-800/40'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>{t.soilManualTab}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: DIRECT FILE IMPORT ZONE (Shown when in 'import' mode or always accessible) */}
      {activeMode === 'import' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emerald-600" />
                <span>{t.soilImportTab}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.soilUploadDesc}
              </p>
            </div>

            {/* Supported file badge */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-md">
                PDF
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md">
                DOC / DOCX
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded-md">
                JPG / PNG
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-md">
                TXT / CSV
              </span>
            </div>
          </div>

          <SoilUploadGuideVisual
            title={ui.soilUploadGuideTitle}
            step1={ui.soilStep1Label}
            step2={ui.soilStep2Label}
            step3={ui.soilStep3Label}
          />

          {/* Drag & Drop Upload Container */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-3xl p-7 text-center transition flex flex-col items-center justify-center relative cursor-pointer ${
              isDragOver
                ? 'border-emerald-500 bg-emerald-50/70'
                : 'border-slate-300 hover:border-emerald-500/70 bg-slate-50/60 hover:bg-slate-50'
            }`}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.csv,.png,.jpg,.jpeg,.webp"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFileUpload(e.target.files[0]);
                }
                e.target.value = '';
              }}
              className="hidden"
            />

            <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-3 shadow-inner">
              <Upload className="w-8 h-8" />
            </div>

            <h4 className="text-sm font-bold text-slate-800">
              {t.soilUploadHeading}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-md">
              {t.soilUploadDesc}
            </p>

            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs font-semibold px-4 py-2 bg-emerald-600 text-white rounded-xl shadow-xs hover:bg-emerald-500 transition">
                {t.soilSelectFileBtn}
              </span>
            </div>
          </div>

          {/* Local Text Paste Extractor */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="paste-soil-report" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-emerald-600" />
                <span>{t.soilPasteHeading}</span>
              </label>
              <span className="text-[10px] text-slate-500">N, P, K, pH &amp; OC</span>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <textarea
                id="paste-soil-report"
                rows={2}
                value={pastedReportText}
                onChange={(e) => setPastedReportText(e.target.value)}
                placeholder={localizeText('Nitrogen: 215 kg/ha, Phosphorus: 14.5 kg/ha, Potassium: 240 kg/ha, pH: 7.1, Organic Carbon: 0.48%, Wheat')}
                className="flex-1 p-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
              <button
                type="button"
                onClick={handleParsePastedText}
                disabled={isExtracting || !pastedReportText.trim()}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition shrink-0 self-end sm:self-stretch cursor-pointer"
              >
                {t.soilExtractBtn}
              </button>
            </div>
          </div>

          {/* Loading Indicator during extraction */}
          {isExtracting && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-emerald-900">
              <RefreshCw className="w-5 h-5 text-emerald-600 animate-spin shrink-0" />
              <div>
                <p className="text-xs font-bold">
                  {selectedFileType === 'image'
                    ? localizeText('Running Local Image OCR (Tesseract)...')
                    : selectedFileType === 'pdf'
                      ? localizeText('Parsing PDF Document (OCR)...')
                      : localizeText('Extracting Soil Parameters...')}
                </p>
                <p className="text-[11px] text-emerald-700">
                  {selectedFileName} · {localizeText('Nitrogen')} (N), {localizeText('Phosphorus')} (P), {localizeText('Potassium')} (K), pH &amp; {localizeText('Organic Carbon')}
                </p>
              </div>
            </div>
          )}

          {/* Extraction Error Notice */}
          {extractionError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">{localizeText('Extraction Notice')}</p>
                <p className="mt-0.5">{localizeText(extractionError)}</p>
              </div>
            </div>
          )}

          {/* Quick 1-Click Sample Reports for Instant Testing */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3 gap-2">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{localizeText('Or Try Verified Sample Lab Reports')}</span>
              </span>
              <span className="text-[11px] text-slate-400">{localizeText('Click to instantly load')}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Sample 1: Govt SHC PDF */}
              <button
                type="button"
                onClick={() => handleSampleImport('govt_shc_alluvial')}
                className="text-left p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/80 hover:border-emerald-300 transition group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                    PDF
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">SHC-MH-8812</span>
                </div>
                <h5 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                  {localizeText('Govt Soil Health Card (Alluvial Soil)')}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {localizeText('Deficient N (195 kg/ha) • Optimal P (16.5) • pH 7.2 • Wheat')}
                </p>
              </button>

              {/* Sample 2: State Lab Slip Image */}
              <button
                type="button"
                onClick={() => handleSampleImport('state_lab_black')}
                className="text-left p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/80 hover:border-emerald-300 transition group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                    JPG / PNG
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">STL-4491</span>
                </div>
                <h5 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                  {localizeText('KVK Soil Lab Scan (Black Cotton Soil)')}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {localizeText('Alkaline pH 8.2 • Low P (8.5) • High K (340) • Cotton')}
                </p>
              </button>

              {/* Sample 3: Horticulture Clinic Doc */}
              <button
                type="button"
                onClick={() => handleSampleImport('horticulture_red')}
                className="text-left p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/80 hover:border-emerald-300 transition group cursor-pointer"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                    DOCX
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">HORT-702</span>
                </div>
                <h5 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800">
                  {localizeText('Agri-Clinic Soil Report (Red Loam)')}
                </h5>
                <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {localizeText('Acidic pH 5.6 • Low K (95 kg/ha) • Low OC (0.38%) • Tomato')}
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* IMPORT RESULT NOTIFICATION BANNER */}
      {importedReport && (
        <div
          className={`p-4 rounded-3xl border shadow-xs space-y-3 ${
            importedReport.matchedFieldsCount === 0
              ? 'bg-amber-50 border-amber-300 text-amber-950'
              : 'bg-emerald-50 border-emerald-300 text-emerald-950'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 ${
                  importedReport.matchedFieldsCount === 0 ? 'bg-amber-500' : 'bg-emerald-600'
                }`}
              >
                {importedReport.matchedFieldsCount === 0 ? (
                  <AlertTriangle className="w-5 h-5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold">
                    {importedReport.matchedFieldsCount === 0
                      ? `${localizeText('Could Not Detect Soil Numbers in')}: ${selectedFileName || importedReport.extractedFrom}`
                      : `${localizeText('Values Extracted from')}: ${selectedFileName || importedReport.extractedFrom}`}
                  </span>
                  {importedReport.extractionMethod && (
                    <span className="text-[10px] font-semibold px-2 py-0.5 bg-white/80 text-slate-800 border border-slate-200 rounded-md">
                      {localizeText(importedReport.extractionMethod)}
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md tabular-nums ${
                      importedReport.matchedFieldsCount === 0
                        ? 'bg-amber-200/80 text-amber-900'
                        : 'bg-emerald-200/70 text-emerald-900'
                    }`}
                  >
                    {ui.confidenceLabel}: {(importedReport.confidence ? importedReport.confidence * 100 : 95).toFixed(0)}%
                  </span>
                </div>

                <p className="text-xs opacity-90">
                  {importedReport.farmerName} • #{importedReport.sampleId} • <strong>{localizeSoilTexture(importedReport.soilTexture || 'Loamy')}</strong> • {importedReport.labName}
                </p>

                {importedReport.matchedFields && importedReport.matchedFields.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
                    <span className="text-[10px] font-bold uppercase tracking-wide opacity-75">{ui.detectedFieldsLabel}:</span>
                    {importedReport.matchedFields.map((field) => (
                      <span
                        key={field}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-600 text-white"
                      >
                        ✓ {localizeText(field)}
                      </span>
                    ))}
                  </div>
                )}

                {importedReport.summaryNotes && (
                  <p className="text-[11px] opacity-85 italic">
                    &ldquo;{localizeText(importedReport.summaryNotes)}&rdquo;
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-start shrink-0">
              {importedReport.rawTextPreview && (
                <button
                  type="button"
                  onClick={() => setShowRawText((prev) => !prev)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-slate-200 text-slate-800 transition cursor-pointer"
                >
                  {showRawText ? ui.hideReadTextBtn : ui.viewReadTextBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setImportedReport(null);
                  setSelectedFileName(null);
                  setShowRawText(false);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-xl hover:bg-white/60 border border-current/20 transition cursor-pointer"
              >
                {ui.clearDocumentBtn}
              </button>
            </div>
          </div>

          {showRawText && importedReport.rawTextPreview && (
            <div className="bg-white/90 rounded-2xl p-3 border border-slate-200 text-[11px] font-mono text-slate-700 whitespace-pre-wrap max-h-40 overflow-y-auto">
              <div className="flex items-center justify-between mb-1.5 pb-1 border-b border-slate-100 font-sans">
                <span className="text-[10px] font-bold text-slate-500 uppercase">{localizeText('Raw Text Read from File')}</span>
                <button
                  type="button"
                  onClick={() => {
                    setPastedReportText(importedReport.rawTextPreview || '');
                    setActiveMode('import');
                  }}
                  className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                >
                  {localizeText('Copy to Text Box to Edit & Re-Extract')} →
                </button>
              </div>
              {importedReport.rawTextPreview}
            </div>
          )}
        </div>
      )}

      {/* MAIN TWO-COLUMN WORKSPACE: Inputs (5 cols) & ICAR Prescription (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interactive Inputs & Sliders (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-600" />
                <span>{t.soilParamsHeading}</span>
              </h3>
              <p className="text-[11px] text-slate-500">N, P, K, pH &amp; OC</p>
            </div>
            <span className="text-[10px] font-bold px-2 py-1 rounded bg-slate-100 text-slate-700 tabular-nums">
              {farmArea} {ui.acreUnit}
            </span>
          </div>

          {/* Farm Setup: Target Crop & Acreage */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="soil-target-crop-input" className="text-xs font-semibold text-slate-700 block mb-1">
                {t.targetCropLabel}
              </label>
              <input
                id="soil-target-crop-input"
                type="text"
                list="soil-crop-suggestions"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
                placeholder={t.cropInputPlaceholder}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <datalist id="soil-crop-suggestions">
                {SUGGESTED_CROPS.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">{t.fieldAreaLabel}</label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="50"
                value={farmArea}
                onChange={(e) => setFarmArea(Math.max(0.5, Number(e.target.value)))}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* 1. Nitrogen Slider & Input */}
          <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700">{t.nitrogenLabel}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="50"
                  max="700"
                  value={nitrogen}
                  onChange={(e) => setNitrogen(Number(e.target.value))}
                  className="w-16 p-1 text-center font-extrabold text-slate-900 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <span className="text-[10px] text-slate-500">kg/ha</span>
              </div>
            </div>
            <input
              type="range"
              min="50"
              max="700"
              value={nitrogen}
              onChange={(e) => setNitrogen(Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">{t.low} &lt;280</span>
              <span className={`font-bold px-1.5 py-0.2 rounded ${nStatus.color}`}>{nStatus.text}</span>
              <span className="text-slate-400">{t.high} &gt;560</span>
            </div>
          </div>

          {/* 2. Phosphorus Slider & Input */}
          <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700">{t.phosphorusLabel}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="0.5"
                  min="2"
                  max="150"
                  value={phosphorus}
                  onChange={(e) => setPhosphorus(Number(e.target.value))}
                  className="w-16 p-1 text-center font-extrabold text-slate-900 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <span className="text-[10px] text-slate-500">kg/ha</span>
              </div>
            </div>
            <input
              type="range"
              min="2"
              max="150"
              step="0.5"
              value={phosphorus}
              onChange={(e) => setPhosphorus(Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">{t.low} &lt;10</span>
              <span className={`font-bold px-1.5 py-0.2 rounded ${pStatus.color}`}>{pStatus.text}</span>
              <span className="text-slate-400">{t.high} &gt;25</span>
            </div>
          </div>

          {/* 3. Potassium Slider & Input */}
          <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-700">{t.potassiumLabel}</span>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min="30"
                  max="600"
                  value={potassium}
                  onChange={(e) => setPotassium(Number(e.target.value))}
                  className="w-16 p-1 text-center font-extrabold text-slate-900 bg-white border border-slate-200 rounded-lg text-xs"
                />
                <span className="text-[10px] text-slate-500">kg/ha</span>
              </div>
            </div>
            <input
              type="range"
              min="30"
              max="600"
              value={potassium}
              onChange={(e) => setPotassium(Number(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between items-center text-[10px]">
              <span className="text-slate-400">{t.low} &lt;110</span>
              <span className={`font-bold px-1.5 py-0.2 rounded ${kStatus.color}`}>{kStatus.text}</span>
              <span className="text-slate-400">{t.high} &gt;280</span>
            </div>
          </div>

          {/* 4. Soil pH & Organic Carbon */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                <span>{t.soilPhLabel}</span>
                <span className="font-extrabold text-slate-900">{ph.toFixed(1)}</span>
              </div>
              <input
                type="range"
                step="0.1"
                min="4.0"
                max="10.0"
                value={ph}
                onChange={(e) => setPh(Number(e.target.value))}
                className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border block mt-1.5 text-center truncate ${phStatus.color}`}>
                {phStatus.text}
              </span>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50/80 border border-slate-100">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-700 mb-1">
                <span>{t.organicCarbonLabel}</span>
                <span className="font-extrabold text-slate-900">{organicCarbon.toFixed(2)}%</span>
              </div>
              <input
                type="range"
                step="0.02"
                min="0.1"
                max="2.0"
                value={organicCarbon}
                onChange={(e) => setOrganicCarbon(Number(e.target.value))}
                className="w-full accent-emerald-600 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border block mt-1.5 text-center truncate ${ocStatus.color}`}>
                {ocStatus.text}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              recordSoilTestConclusion({
                n: nitrogen,
                p: phosphorus,
                k: potassium,
                phVal: ph,
                oc: organicCarbon,
                crop: cropType,
                area: farmArea,
                sourceName: selectedFileName || 'Manual Soil Test',
              })
            }
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <FlaskConical className="w-4 h-4" />
            <span>{t.runSoilTestBtn}</span>
          </button>
        </div>

        {/* Right Column: Official ICAR Soil Health Card & Recommendations (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
          {!hasTestedSoil ? (
            <div className="min-h-[420px] flex flex-col items-center justify-center text-center p-6 space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-emerald-50 text-emerald-600 flex items-center justify-center ring-8 ring-emerald-50/50">
                <FlaskConical className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {ui.soilEmptyTitle}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {ui.soilEmptyHint}
                </p>
              </div>
              <div className="w-full max-w-lg text-left">
                <SoilPhScaleDiagram
                  ph={ph}
                  labels={{
                    title: ui.soilPhScaleTitle,
                    acidic: ui.acidicZone,
                    ideal: ui.idealZone,
                    alkaline: ui.alkalineZone,
                    limeHint: ui.limeNeededZone,
                    gypsumHint: ui.gypsumNeededZone,
                  }}
                />
              </div>
            </div>
          ) : (
            <>
              {/* Final Soil Test Conclusion Banner */}
              <div
                className={`p-4 rounded-2xl border space-y-1.5 ${
                  nitrogen >= 280 && phosphorus >= 10 && potassium >= 110 && ph >= 6.2 && ph <= 8.0
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-amber-50 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md text-white ${
                        nitrogen >= 280 && phosphorus >= 10 && potassium >= 110 && ph >= 6.2 && ph <= 8.0
                          ? 'bg-emerald-600'
                          : 'bg-amber-600'
                      }`}
                    >
                      {ui.soilFinalConclusionLabel}
                    </span>
                    <span className="text-xs font-bold opacity-80 tabular-nums">
                      {localizeCrop(rx.cropDisplayName)} • {farmArea} {ui.acreUnit}
                    </span>
                  </div>
                  {lastSavedSoilId && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{t.savedToHistoryLabel} ({lastSavedSoilId})</span>
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm font-bold leading-snug">
                  {localizeText(
                    `Apply ${rx.ureaNeeded} kg Urea + ${rx.dapNeeded} kg DAP + ${rx.mopNeeded} kg MOP + ${rx.fymNeeded}T FYM. ${
                      rx.amendmentDose !== 'None'
                        ? `Soil Amendment: ${rx.amendmentDose}.`
                        : 'Soil pH is balanced for nutrient uptake.'
                    }`
                  )}
                </p>
              </div>

              {/* Official Soil Health Card Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-slate-100 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                      ICAR
                    </span>
                    <h3 className="text-base font-extrabold text-slate-900">
                      {t.soilHealthCardTitle}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {importedReport?.farmerName ? `${importedReport.farmerName} • ` : ''}#{importedReport?.sampleId || 'SHC-4B'} • {localizeSoilTexture(importedReport?.soilTexture || 'Loamy')}
                  </p>
                </div>

                <div className="self-start sm:self-center">
                  <span className={`text-xs font-extrabold px-3 py-1 rounded-full border shadow-xs ${
                    nitrogen >= 280 && phosphorus >= 10 && potassium >= 110 && ph >= 6.0 && ph <= 7.8
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border-amber-300'
                  }`}>
                    {localizeText(
                      importedReport?.overallGrade ||
                        (nitrogen >= 280 ? 'Grade A- Fertile' : 'Grade B- (Deficient Nitrogen)')
                    )}
                  </span>
                </div>
              </div>

              {/* 3 Nutrient Metric Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">{t.nitrogenLabel}</span>
                    <span className="text-[10px] text-slate-400">{ui.availableLabel}</span>
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    {nitrogen} <span className="text-xs font-normal text-slate-500">kg/ha</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border inline-block mt-1.5 ${nStatus.color}`}>
                    {nStatus.text}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">{t.phosphorusLabel}</span>
                    <span className="text-[10px] text-slate-400">{ui.availableLabel}</span>
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    {phosphorus} <span className="text-xs font-normal text-slate-500">kg/ha</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border inline-block mt-1.5 ${pStatus.color}`}>
                    {pStatus.text}
                  </span>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500 font-semibold">{t.potassiumLabel}</span>
                    <span className="text-[10px] text-slate-400">{ui.availableLabel}</span>
                  </div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1 tabular-nums">
                    {potassium} <span className="text-xs font-normal text-slate-500">kg/ha</span>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border inline-block mt-1.5 ${kStatus.color}`}>
                    {kStatus.text}
                  </span>
                </div>
              </div>

              {/* Secondary Soil Properties Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <span className="font-bold text-emerald-950 tabular-nums">{t.soilPhLabel}: {ph.toFixed(1)}</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${phStatus.color}`}>
                      {phStatus.text}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800/90">
                    {phStatus.note}
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <span className="font-bold text-emerald-950 tabular-nums">{t.organicCarbonLabel}: {organicCarbon.toFixed(2)}%</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${ocStatus.color}`}>
                      {ocStatus.text}
                    </span>
                  </div>
                  <p className="text-[11px] text-emerald-800/90">
                    {ocStatus.note}
                  </p>
                </div>
              </div>

              {/* Visual Soil Nutrient & pH Diagnostics */}
              <div className="space-y-4">
                <SoilNpkBalanceChart
                  nitrogen={nitrogen}
                  phosphorus={phosphorus}
                  potassium={potassium}
                  organicCarbon={organicCarbon}
                  labels={{
                    title: ui.soilNpkChartTitle,
                    low: t.low,
                    optimal: t.optimal,
                    high: t.high,
                    nitrogen: t.nitrogenLabel,
                    phosphorus: t.phosphorusLabel,
                    potassium: t.potassiumLabel,
                    organicCarbon: t.organicCarbonLabel,
                  }}
                />
                <SoilPhScaleDiagram
                  ph={ph}
                  labels={{
                    title: ui.soilPhScaleTitle,
                    acidic: ui.acidicZone,
                    ideal: ui.idealZone,
                    alkaline: ui.alkalineZone,
                    limeHint: ui.limeNeededZone,
                    gypsumHint: ui.gypsumNeededZone,
                  }}
                />
              </div>

              {/* Precision Fertilizer Prescription Table */}
              <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wider">
                    <FlaskConical className="w-4 h-4 text-emerald-600" />
                    <span>{ui.customPrescriptionTitle} — {localizeCrop(rx.cropDisplayName)} ({farmArea} {ui.acreUnit})</span>
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono">ICAR STCR</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Urea Card */}
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">{localizeText('Urea (46% N)')}</div>
                    <div className="text-lg font-extrabold text-emerald-700 mt-0.5 tabular-nums">
                      {rx.ureaNeeded} <span className="text-xs font-normal text-slate-500">kg</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      {localizeText('Split: 50% basal at sowing, 50% top-dressing at vegetative stage.')}
                    </p>
                  </div>

                  {/* DAP Card */}
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">{localizeText('DAP (18:46:0)')}</div>
                    <div className="text-lg font-extrabold text-blue-700 mt-0.5 tabular-nums">
                      {rx.dapNeeded} <span className="text-xs font-normal text-slate-500">kg</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      {localizeText('Apply 100% basal dose during land preparation/root placement.')}
                    </p>
                  </div>

                  {/* MOP Card */}
                  <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-2xs">
                    <div className="text-[10px] text-slate-500 font-semibold uppercase">{localizeText('MOP (60% K2O)')}</div>
                    <div className="text-lg font-extrabold text-amber-700 mt-0.5 tabular-nums">
                      {rx.mopNeeded} <span className="text-xs font-normal text-slate-500">kg</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-tight">
                      {localizeText('Apply basal or in 2 split doses for fruit and tuber crops.')}
                    </p>
                  </div>
                </div>

                {/* Organic & Amendment Prescription */}
                <div className="pt-2 border-t border-slate-200 space-y-2 text-xs">
                  <div className="flex items-start gap-2 text-slate-700">
                    <Sprout className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">{ui.organicMatterTitle}: </span>
                      {localizeText(
                        `Apply ${rx.fymNeeded} Tons Farmyard Manure (FYM) / Vermicompost + 2 kg/acre PSB to improve phosphorus availability.`
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-700">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-900">{ui.soilAmendmentTitle}: </span>
                      {localizeText(rx.amendmentText)} <strong>({localizeText(rx.amendmentDose)})</strong>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
