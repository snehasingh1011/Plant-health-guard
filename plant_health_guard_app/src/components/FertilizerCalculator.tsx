import React, { useState } from 'react';
import { Calculator, Info, CheckCircle2, Printer, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { saveModuleHistory } from '../utils/historyStore';
import { SUGGESTED_CROPS, resolveCropProfile } from '../data/cropProfiles';

interface CalculatedResult {
  crop: string;
  acres: number;
  soilType: 'Loamy' | 'Clay' | 'Sandy';
  npkRatio: string;
  totalUrea: number;
  totalDap: number;
  totalMop: number;
  totalFym: number;
  totalWeightKg: number;
  totalCost: number;
  costPerAcre: number;
  ureaBags: number;
  dapBags: number;
  mopBags: number;
  totalBags: number;
  basalUrea: number;
  ureaSplits: number;
  ureaPerTopDress: number;
  splitSchedule: string;
  verdictBadge: string;
  soilAdvice: string;
  savedId: string;
}

export const FertilizerCalculator: React.FC = () => {
  const { t, ui, localizeCrop, localizeText, localizeSoilTexture } = useLanguage();
  const [acres, setAcres] = useState<number>(5);
  const [crop, setCrop] = useState<string>('Tomato');
  const [soilType, setSoilType] = useState<'Loamy' | 'Clay' | 'Sandy'>('Loamy');
  const [result, setResult] = useState<CalculatedResult | null>(null);

  const handleCalculateConclusion = () => {
    const soilProfile =
      soilType === 'Sandy'
        ? {
            nFactor: 1.08,
            costFactor: 1.04,
            ureaSplits: 3,
            splitSchedule: 'Basal 25% + 3 top-dress splits (Day 15, Day 35, Day 55)',
            verdictBadge: 'Split-Dose Required (Sandy Soil)',
            soilAdvice:
              'Sandy soils leach Nitrogen quickly. Never apply all Urea at once—divide Urea into 3 light splits with light irrigation and add organic compost/FYM to hold moisture.',
          }
        : soilType === 'Clay'
          ? {
              nFactor: 0.95,
              costFactor: 0.98,
              ureaSplits: 2,
              splitSchedule: 'Basal 30% + 2 top-dress splits (Day 25, Day 55)',
              verdictBadge: 'High Retention (Black Clay)',
              soilAdvice:
                'Black clay holds nutrients well—5% less Nitrogen avoids excess vegetative growth. Ensure drainage channels before Urea top-dressing to prevent waterlogging lockup.',
            }
          : {
              nFactor: 1.0,
              costFactor: 1.0,
              ureaSplits: 2,
              splitSchedule: 'Basal 30% + 2 top-dress splits (Day 25–30, Day 50–55)',
              verdictBadge: 'Balanced Standard (Loamy)',
              soilAdvice:
                'Alluvial/Loamy soil offers ideal nutrient uptake. Incorporate DAP & MOP deep near the root zone during sowing, and broadcast Urea after light irrigation.',
            };

    const selected = resolveCropProfile(crop);
    const cropDisplay = selected.displayName;
    const totalUrea = Math.round(selected.urea * soilProfile.nFactor * acres);
    const totalDap = Math.round(selected.dap * acres);
    const totalMop = Math.round(selected.mop * acres);
    const totalFym = Math.round(selected.fymTons * acres);
    const totalWeightKg = totalUrea + totalDap + totalMop;
    const totalCost = Math.round(selected.costEstimatePerAcre * soilProfile.costFactor * acres);
    const costPerAcre = Math.round(totalCost / Math.max(0.5, acres));

    const ureaBags = Math.ceil(totalUrea / 45);
    const dapBags = Math.ceil(totalDap / 50);
    const mopBags = Math.ceil(totalMop / 50);
    const totalBags = ureaBags + dapBags + mopBags;

    const basalUrea = Math.round(totalUrea * (soilType === 'Sandy' ? 0.25 : 0.3));
    const remainingUrea = Math.max(0, totalUrea - basalUrea);
    const ureaPerTopDress = Math.round(remainingUrea / soilProfile.ureaSplits);

    const saved = saveModuleHistory({
      module: 'fertilizer',
      title: `Fertilizer Plan: ${cropDisplay} (${acres} Acre, ${soilType} Soil)`,
      conclusion: `Buy ${totalBags} bags (${ureaBags} Urea, ${dapBags} DAP, ${mopBags} MOP) = ${totalWeightKg} kg • Budget ₹${totalCost.toLocaleString('en-IN')} + ${totalFym}T FYM. ${soilProfile.splitSchedule}.`,
      details: `Urea ${totalUrea} kg, DAP ${totalDap} kg, MOP ${totalMop} kg (NPK ${selected.npkRatio}) • ₹${costPerAcre.toLocaleString('en-IN')}/acre`,
      source: 'ICAR Dosage Calculator',
      status: 'Calculated',
    });

    setResult({
      crop: cropDisplay,
      acres,
      soilType,
      npkRatio: selected.npkRatio,
      totalUrea,
      totalDap,
      totalMop,
      totalFym,
      totalWeightKg,
      totalCost,
      costPerAcre,
      ureaBags,
      dapBags,
      mopBags,
      totalBags,
      basalUrea,
      ureaSplits: soilProfile.ureaSplits,
      ureaPerTopDress,
      splitSchedule: soilProfile.splitSchedule,
      verdictBadge: soilProfile.verdictBadge,
      soilAdvice: soilProfile.soilAdvice,
      savedId: saved.id,
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Print-Only Header with Full Project Title */}
      <div className="hidden print:block pb-3 mb-3 border-b border-slate-300">
        <h1 className="text-base font-extrabold text-slate-900">{ui.printReportHeader}</h1>
        <p className="text-xs text-slate-600">{t.fertHeroTitle}</p>
      </div>

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#062419] to-[#0e3b2b] rounded-3xl p-6 text-white shadow-lg border border-emerald-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t.fertHeroTitle}</h2>
          <p className="text-sm text-emerald-100/80 mt-1 max-w-xl">{t.fertHeroSubtitle}</p>
        </div>
        {result && (
          <button
            type="button"
            onClick={() => window.print()}
            className="self-start sm:self-center shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold border border-white/15 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPrescription}</span>
          </button>
        )}
      </div>

      {/* Main Input & Bag Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Acreage & Crop input (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-emerald-600" />
            <span>{t.farmDimensionsTitle}</span>
          </h3>

          <div>
            <label htmlFor="fert-target-crop-input" className="text-xs font-semibold text-slate-600 block mb-1">
              {t.targetCropLabel}
            </label>
            <input
              id="fert-target-crop-input"
              type="text"
              list="fert-crop-suggestions"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder={t.cropInputPlaceholder}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <datalist id="fert-crop-suggestions">
              {SUGGESTED_CROPS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>{t.fieldAreaLabel}</span>
              <span className="font-bold text-slate-900 tabular-nums">{acres} {ui.acreUnit}</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="50"
              step="0.5"
              value={acres}
              onChange={(e) => setAcres(parseFloat(e.target.value))}
              className="w-full accent-emerald-600 cursor-pointer"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1">{t.soilTextureLabel}</label>
            <select
              value={soilType}
              onChange={(e) => setSoilType(e.target.value as 'Loamy' | 'Clay' | 'Sandy')}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="Loamy">{ui.soilLoamyOpt}</option>
              <option value="Clay">{ui.soilClayOpt}</option>
              <option value="Sandy">{ui.soilSandyOpt}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleCalculateConclusion}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.calcDosageBtn}</span>
          </button>
        </div>

        {/* Quantities Card (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5 flex flex-col justify-center">
          {!result ? (
            <div className="text-center py-10 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Calculator className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                {ui.fertEmptyTitle}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                {ui.fertEmptyHint}
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{t.recommendedFertTitle}</h3>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {result.acres} {ui.acreUnit} • {localizeCrop(result.crop)} • {localizeSoilTexture(result.soilType)} • NPK {result.npkRatio}
                  </p>
                </div>
                <span className="text-xs font-bold px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full tabular-nums">
                  {t.estimatedTotalLabel}: ₹{result.totalCost.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-500">{localizeText('Urea (46% N)')}</span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{result.totalUrea} kg</div>
                  <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block tabular-nums">
                    {result.ureaBags} {ui.bagsLabel} (45 kg)
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-500">{localizeText('DAP (18-46-0)')}</span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{result.totalDap} kg</div>
                  <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block tabular-nums">
                    {result.dapBags} {ui.bagsLabel} (50 kg)
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-500">{localizeText('MOP (60% K₂O)')}</span>
                  <div className="text-2xl font-black text-slate-900 mt-1 tabular-nums">{result.totalMop} kg</div>
                  <span className="text-[11px] text-emerald-700 font-semibold mt-0.5 block tabular-nums">
                    {result.mopBags} {ui.bagsLabel} (50 kg)
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">{t.applicationScheduleTitle}</p>
                  <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
                    {localizeText(
                      `${result.splitSchedule}. Apply 100% DAP (${result.totalDap} kg) + 100% MOP (${result.totalMop} kg) + ${result.basalUrea} kg Urea at field preparation, then top-dress ${result.ureaPerTopDress} kg Urea × ${result.ureaSplits} splits after light irrigation.`
                    )}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* FINAL CONCLUSION & ACTIONABLE OUTPUT PANEL (Shown AFTER performing calculation & auto-saved to History) */}
      {result && (
        <div className="rounded-3xl p-5 sm:p-6 bg-emerald-50 border border-emerald-200 text-emerald-950 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-600 text-white">
                  {localizeText(result.verdictBadge)}
                </span>
                <span className="text-xs font-bold text-emerald-900/80">{t.fertConclusionTitle}</span>
                <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                  <span>{t.savedToHistoryLabel} ({result.savedId})</span>
                </span>
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-emerald-950 tabular-nums">
                {localizeText(
                  `Buy ${result.totalBags} Fertilizer Bags (${result.totalWeightKg} kg total) • Budget ₹${result.totalCost.toLocaleString('en-IN')} for ${result.acres} Acre ${result.crop}`
                )}
              </h3>
              <p className="text-xs sm:text-sm text-emerald-900/85 max-w-3xl">
                {localizeText(
                  `Exact procurement & split-dose conclusion adjusted for ${result.soilType} soil (~₹${result.costPerAcre.toLocaleString('en-IN')}/acre) + ${result.totalFym} tons organic FYM/compost for sustained soil fertility.`
                )}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white/95 rounded-2xl p-4 border border-emerald-200/80 text-slate-900 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  {t.fertPurchaseOutputLabel}
                </span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
              <p className="text-xs font-bold text-slate-900 tabular-nums">
                {localizeText(`${result.ureaBags} Urea + ${result.dapBags} DAP + ${result.mopBags} MOP = ${result.totalBags} Bags`)}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                {localizeText(
                  `Total chemical weight: ${result.totalWeightKg} kg. Estimated cost: ₹${result.totalCost.toLocaleString('en-IN')} (₹${result.costPerAcre.toLocaleString('en-IN')}/acre).`
                )}
              </p>
            </div>

            <div className="bg-white/95 rounded-2xl p-4 border border-emerald-200/80 text-slate-900 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  {t.fertStagePlanOutputLabel}
                </span>
                <Layers className="w-4 h-4 text-amber-600 shrink-0" />
              </div>
              <p className="text-xs font-bold text-slate-900 tabular-nums">
                {localizeText(`Day 0 Basal + ${result.ureaSplits} Urea Top-Dressing Splits`)}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed tabular-nums">
                {localizeText(
                  `Basal (Sowing): ${result.totalDap} kg DAP + ${result.totalMop} kg MOP + ${result.basalUrea} kg Urea. Top-Dress: ${result.ureaPerTopDress} kg Urea per split (${result.ureaSplits} times) after watering.`
                )}
              </p>
            </div>

            <div className="bg-white/95 rounded-2xl p-4 border border-emerald-200/80 text-slate-900 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                  {t.fertSoilVerdictOutputLabel}
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              </div>
              <p className="text-xs font-bold text-slate-900 tabular-nums">
                {localizeText(`Add ${result.totalFym} Tons Organic FYM / Vermicompost`)}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">{localizeText(result.soilAdvice)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
