import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  AlertTriangle,
  Droplets,
  ClipboardCheck,
  CheckCircle2,
  Sprout,
  Snowflake,
  CloudRain,
  Sun,
  X,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { getModuleHistory, saveModuleHistory } from '../utils/historyStore';
import { SUGGESTED_CROPS, resolveCropProfile } from '../data/cropProfiles';

interface CropAdvisoryItem {
  crop: string;
  stage: string;
  riskLevel: 'High' | 'Moderate';
  irrigationNotice: string;
  pestWarning: string;
  recommendedAction: string;
  sprayWindow: string;
}

type SeasonKey = 'rabi' | 'kharif' | 'zaid';

const ADVISORIES: Record<SeasonKey, CropAdvisoryItem[]> = {
  rabi: [
    {
      crop: 'Wheat (Winter)',
      stage: 'Crown Root Initiation (CRI)',
      riskLevel: 'Moderate',
      irrigationNotice: 'Critical first irrigation required within 20–25 days of sowing.',
      pestWarning: 'Monitor for Termite, Yellow Rust, and Early Shoot Borer in light soils.',
      recommendedAction:
        'Apply Chlorpyrifos 20 EC @ 2 ml/L soil drench if termites appear; Propiconazole 25 EC @ 1 ml/L for yellow rust.',
      sprayWindow: 'Morning 8–10 AM after dew dries',
    },
    {
      crop: 'Mustard',
      stage: 'Flowering & Pod Formation',
      riskLevel: 'High',
      irrigationNotice: 'Maintain light soil moisture at pre-flowering and pod-filling; avoid waterlogging.',
      pestWarning: 'High Aphid (Chepa) & Mustard Sawfly threat due to cool morning fog.',
      recommendedAction:
        'Spray Imidacloprid 17.8 SL @ 0.5 ml/L or Neem Oil 1500 ppm @ 3 ml/L in late afternoon to protect bees.',
      sprayWindow: 'Late afternoon 4–6 PM (bee-safe)',
    },
    {
      crop: 'Potato',
      stage: 'Tuber Bulking',
      riskLevel: 'High',
      irrigationNotice: 'Irrigate every 7–10 days lightly to prevent tuber cracking and hollow heart.',
      pestWarning: 'High risk of Early & Late Blight in overcast, humid, foggy weather.',
      recommendedAction:
        'Preventive spray of Mancozeb 75 WP @ 2 g/L; switch to Cymoxanil + Mancozeb if blight lesions appear.',
      sprayWindow: 'Clear dry morning 8–11 AM',
    },
  ],
  kharif: [
    {
      crop: 'Paddy (Rice)',
      stage: 'Panicle Initiation',
      riskLevel: 'High',
      irrigationNotice: 'Maintain 2–3 cm standing water during panicle emergence; use AWD cycle otherwise.',
      pestWarning: 'Brown Planthopper (BPH), Leaf Folder & Stem Borer outbreak risk.',
      recommendedAction:
        'Drain field for 2 days if BPH > 10/hill; spray Pymetrozine 50 WG @ 0.6 g/L directed at stem base.',
      sprayWindow: 'Morning 7–10 AM with low wind',
    },
    {
      crop: 'Cotton',
      stage: 'Boll Development',
      riskLevel: 'High',
      irrigationNotice: 'Avoid monsoon waterlogging; keep ridge-and-furrow drainage open.',
      pestWarning: 'Pink Bollworm & Whitefly population surge in humid spells.',
      recommendedAction:
        'Install Pheromone traps @ 5 traps/acre + yellow sticky cards; spray Neem Oil or Spinosad if threshold crossed.',
      sprayWindow: 'Early morning or evening 4–6 PM',
    },
    {
      crop: 'Soybean',
      stage: 'Pod Filling',
      riskLevel: 'Moderate',
      irrigationNotice: 'Ensure moisture during pod filling if monsoon dry spell exceeds 12 days.',
      pestWarning: 'Girdle Beetle, Semilooper, and Yellow Mosaic Virus spread by whiteflies.',
      recommendedAction:
        'Rogue virus-infected plants early; spray Chlorantraniliprole 18.5 SC @ 0.3 ml/L if leaf defoliation > 20%.',
      sprayWindow: 'Clear morning without rain forecast',
    },
  ],
  zaid: [
    {
      crop: 'Watermelon & Muskmelon',
      stage: 'Vine Growth & Flowering',
      riskLevel: 'High',
      irrigationNotice: 'Drip irrigation recommended daily in early morning hours; stop excess watering near ripening.',
      pestWarning: 'Red Pumpkin Beetle, Fruit Fly, and Powdery Mildew.',
      recommendedAction:
        'Install Cue-lure fruit fly traps @ 6/acre and spray Wettable Sulphur @ 2 g/L or Neem Oil @ 3 ml/L.',
      sprayWindow: 'Early morning 6–9 AM (avoid midday heat)',
    },
    {
      crop: 'Moong (Green Gram)',
      stage: 'Flowering & Pod Set',
      riskLevel: 'Moderate',
      irrigationNotice: 'Provide 1 light irrigation at 25 days and 1 at pod formation; avoid flood irrigation.',
      pestWarning: 'Thrips, Whitefly & Yellow Mosaic Virus under dry summer heat.',
      recommendedAction:
        'Install yellow/blue sticky traps @ 8/acre; spray Thiamethoxam 25 WG @ 0.4 g/L if vector count rises.',
      sprayWindow: 'Evening 5–7 PM to prevent flower drop',
    },
    {
      crop: 'Okra (Bhindi)',
      stage: 'Fruiting & Picking',
      riskLevel: 'High',
      irrigationNotice: 'Irrigate every 4–5 days during peak summer heat; apply straw mulch to cool roots.',
      pestWarning: 'Shoot & Fruit Borer and Spider Mites in hot, dry weather.',
      recommendedAction:
        'Clip bored shoots weekly; spray Emamectin Benzoate 5 SG @ 0.4 g/L right after picking.',
      sprayWindow: 'Evening after harvest picking',
    },
  ],
};

const SEASON_SUMMARY: Record<
  SeasonKey,
  {
    badge: string;
    headline: string;
    summary: string;
    pestSummary: string;
    waterSummary: string;
    checklist: string;
    tone: 'amber' | 'rose' | 'emerald';
  }
> = {
  rabi: {
    badge: 'High Fog, Blight & Aphid Watch',
    headline: 'Rabi Conclusion: Protect Potato & Mustard from Fog Blight/Aphids & Never Miss Wheat CRI Irrigation',
    summary:
      'Cool nights and morning fog create peak fungal blight and sucking pest risk. Prioritize preventive sprays and timely light irrigation.',
    pestSummary:
      'Top Threats: Potato Late Blight, Mustard Aphids, Wheat Yellow Rust. Apply preventive Mancozeb / Neem Oil before heavy fog spreads spores.',
    waterSummary:
      'Critical Window: Wheat CRI stage (Day 20–25) is mandatory. Keep Potato moisture steady every 7–10 days without waterlogging Mustard.',
    checklist:
      'Scout lower leaf undersides every 3 days → Spray late afternoon on flowering crops to protect honeybees → Avoid late-evening overhead watering.',
    tone: 'amber',
  },
  kharif: {
    badge: 'High Monsoon Pest & Drainage Alert',
    headline: 'Kharif Conclusion: Deploy Pheromone Traps for Cotton Bollworm & Drain Standing Water Against Paddy BPH',
    summary:
      'Warm humid monsoon spells accelerate planthoppers, bollworms, and root rot. Focus on field drainage, trap monitoring, and base-targeted sprays.',
    pestSummary:
      'Top Threats: Paddy BPH & Stem Borer, Cotton Pink Bollworm & Whitefly. Install 5 pheromone traps/acre and inspect stem bases twice weekly.',
    waterSummary:
      'Critical Window: Maintain 2–3 cm water in Paddy during panicle initiation, but open drainage ridges immediately in Cotton & Soybean after heavy rain.',
    checklist:
      'Check pheromone trap catch every 48 hrs → Practice Alternate Wetting & Drying (AWD) in Paddy → Avoid spraying just before rain.',
    tone: 'rose',
  },
  zaid: {
    badge: 'Summer Heat, Thrips & Drip Priority',
    headline: 'Zaid Conclusion: Switch to Morning Drip/Mulch Irrigation & Control Fruit Fly, Thrips & Mites Early',
    summary:
      'High afternoon temperatures increase flower drop, spider mites, and fruit fly damage. Water early morning and spray strictly in cool hours.',
    pestSummary:
      'Top Threats: Melon Fruit Fly, Powdery Mildew, Okra Fruit Borer, and Summer Thrips. Set up Cue-lure + sticky traps before flowering peaks.',
    waterSummary:
      'Critical Window: Irrigate every 4–5 days (or daily drip) between 6–9 AM and apply straw/organic mulch to reduce root heat stress by 30%.',
    checklist:
      'Apply organic mulch between rows → Harvest okra/melons before spraying → Never spray chemicals between 11 AM and 4 PM to avoid leaf scorch.',
    tone: 'amber',
  },
};

export const CropAdvisory: React.FC = () => {
  const { t, ui, localizeCrop, localizeText } = useLanguage();
  const [season, setSeason] = useState<SeasonKey>('rabi');
  const [selectedCropIndex, setSelectedCropIndex] = useState<number | null>(null);
  const [typedCropInput, setTypedCropInput] = useState<string>('');
  const [lastSavedId, setLastSavedId] = useState<string | null>(null);
  const lastSavedSignatureRef = useRef<string | null>(null);

  const items = ADVISORIES[season];
  const activeSummary = SEASON_SUMMARY[season];

  // Dynamically derive the focused crop whenever the user types a crop name or picks a seasonal crop card
  const focusedCrop = useMemo<CropAdvisoryItem | null>(() => {
    const cleaned = typedCropInput.trim();
    if (cleaned.length >= 2) {
      const matchedSeasonal = items.find((item) => item.crop.toLowerCase() === cleaned.toLowerCase());
      if (matchedSeasonal) {
        return matchedSeasonal;
      }
      const profile = resolveCropProfile(cleaned);
      return {
        crop: profile.displayName,
        stage: profile.advisory.stage,
        riskLevel: profile.advisory.riskLevel,
        irrigationNotice: profile.advisory.irrigationNotice,
        pestWarning: profile.advisory.pestWarning,
        recommendedAction: profile.advisory.recommendedAction,
        sprayWindow: profile.advisory.sprayWindow,
      };
    }

    if (selectedCropIndex !== null && items[selectedCropIndex]) {
      return items[selectedCropIndex];
    }

    return null;
  }, [typedCropInput, selectedCropIndex, items]);

  // Build deterministic payload + signature for deduplicated automatic History saving
  const advisoryPayload = useMemo(() => {
    const seasonName = season.charAt(0).toUpperCase() + season.slice(1);
    const title = focusedCrop
      ? `Crop Advisory: ${focusedCrop.crop} (${seasonName})`
      : `Seasonal Pest & Irrigation Check: ${seasonName}`;
    const conclusion = focusedCrop
      ? `${focusedCrop.crop} (${focusedCrop.stage}): ${focusedCrop.recommendedAction}`
      : activeSummary.headline;
    const details = focusedCrop
      ? `Threat: ${focusedCrop.pestWarning} | Spray: ${focusedCrop.sprayWindow}`
      : `${activeSummary.badge} | ${activeSummary.waterSummary}`;
    const status = focusedCrop ? `${focusedCrop.riskLevel} Risk` : 'Alert Reviewed';
    const signature = `${title}|${conclusion}|${details}|${status}`;

    return {
      title,
      conclusion,
      details,
      source: 'ICAR Agro-Met Advisory Engine',
      status,
      signature,
    };
  }, [season, focusedCrop, activeSummary]);

  const persistIfChanged = (payload: typeof advisoryPayload) => {
    if (lastSavedSignatureRef.current === payload.signature) {
      return;
    }

    // Prevent duplicates even across page reloads or revisiting this tab
    const latestExisting = getModuleHistory('advisory')[0];
    if (latestExisting) {
      const existingSig = `${latestExisting.title}|${latestExisting.conclusion}|${latestExisting.details}|${latestExisting.status}`;
      if (existingSig === payload.signature) {
        lastSavedSignatureRef.current = payload.signature;
        setLastSavedId(latestExisting.id);
        return;
      }
    }

    const saved = saveModuleHistory({
      module: 'advisory',
      title: payload.title,
      conclusion: payload.conclusion,
      details: payload.details,
      source: payload.source,
      status: payload.status,
    });
    lastSavedSignatureRef.current = payload.signature;
    setLastSavedId(saved.id);
  };

  // Automatically save conclusion whenever season, picked crop, or typed crop changes.
  // Debounce lightly (450ms) only while actively typing so partial keystrokes do not flood History.
  useEffect(() => {
    const isTypingCustomCrop = typedCropInput.trim().length >= 2 && selectedCropIndex === null;
    if (isTypingCustomCrop) {
      const timer = window.setTimeout(() => {
        persistIfChanged(advisoryPayload);
      }, 450);
      return () => window.clearTimeout(timer);
    }

    persistIfChanged(advisoryPayload);
  }, [advisoryPayload, typedCropInput, selectedCropIndex]);

  const handleSelectSeason = (nextSeason: SeasonKey) => {
    setSeason(nextSeason);
    setSelectedCropIndex(null);
    setTypedCropInput('');
  };

  const handleSelectCropCard = (idx: number) => {
    setSelectedCropIndex(idx);
    setTypedCropInput('');
  };

  const handleTypedInputChange = (val: string) => {
    setTypedCropInput(val);
    if (val.trim().length > 0) {
      setSelectedCropIndex(null);
    }
  };

  const handleTypedFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typedCropInput.trim().length >= 2) {
      persistIfChanged(advisoryPayload);
    }
  };

  const seasons: { key: SeasonKey; label: string; icon: React.ReactNode }[] = [
    { key: 'rabi', label: t.rabiSeason, icon: <Snowflake className="w-3.5 h-3.5 shrink-0" /> },
    { key: 'kharif', label: t.kharifSeason, icon: <CloudRain className="w-3.5 h-3.5 shrink-0" /> },
    { key: 'zaid', label: t.zaidSeason, icon: <Sun className="w-3.5 h-3.5 shrink-0" /> },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#062419] to-[#0e3b2b] rounded-3xl p-6 text-white shadow-lg border border-emerald-900/30">
        <h2 className="text-2xl font-bold tracking-tight">{t.advisoryHeroTitle}</h2>
        <p className="text-sm text-emerald-100/80 mt-1 max-w-xl">{t.advisoryHeroSubtitle}</p>
      </div>

      {/* Typeable Crop / Vegetable / Fruit Advisory Bar (Auto-updates & auto-saves) */}
      <form
        onSubmit={handleTypedFormSubmit}
        className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <label htmlFor="advisory-typed-crop" className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Sprout className="w-4 h-4 text-emerald-600" />
            <span>{t.targetCropLabel}</span>
          </label>
          <span className="text-[11px] font-medium text-emerald-700">
            {localizeText('Auto-updates as you type')}
          </span>
        </div>
        <div className="relative">
          <input
            id="advisory-typed-crop"
            type="text"
            list="advisory-crop-suggestions"
            value={typedCropInput}
            onChange={(e) => handleTypedInputChange(e.target.value)}
            placeholder={t.cropInputPlaceholder}
            className="w-full px-4 py-2.5 pr-10 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          {typedCropInput && (
            <button
              type="button"
              onClick={() => handleTypedInputChange('')}
              aria-label={ui.clearBtn}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <datalist id="advisory-crop-suggestions">
            {SUGGESTED_CROPS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
      </form>

      {/* Season Toggle (Auto-generates season conclusion on click — no manual button) */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {seasons.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => handleSelectSeason(s.key)}
              className={`px-4 py-2 rounded-2xl text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                season === s.key
                  ? 'bg-[#062419] text-white shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              {s.icon}
              <span>{s.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Clean Seasonal Crop Cards (No inline recommendations or bottom action links) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {items.map((adv, idx) => {
          const isSelected = selectedCropIndex === idx && typedCropInput.trim().length < 2;
          return (
            <button
              key={adv.crop}
              type="button"
              onClick={() => handleSelectCropCard(idx)}
              className={`bg-white rounded-2xl p-5 border text-left transition cursor-pointer flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/30 shadow-sm'
                  : 'border-slate-200/90 hover:border-emerald-300 hover:bg-slate-50/60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-extrabold text-slate-900 text-base truncate">
                    {localizeCrop(adv.crop)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    {localizeText(adv.stage)}
                  </div>
                </div>
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span
                  className={`text-[11px] font-bold px-2.5 py-0.5 rounded-lg border ${
                    adv.riskLevel === 'High'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-800 border-amber-200'
                  }`}
                >
                  {adv.riskLevel === 'High' ? ui.highRiskTag : ui.moderateRiskTag}
                </span>
                {isSelected && (
                  <span className="text-[11px] font-semibold text-emerald-700">
                    {localizeText('Selected')}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* AUTOMATIC CONCLUSION & ACTIONABLE OUTPUT PANEL (Always live & auto-saved to History) */}
      <div
        className={`rounded-3xl p-5 sm:p-6 border shadow-xs space-y-4 ${
          activeSummary.tone === 'rose'
            ? 'bg-rose-50 border-rose-200 text-rose-950'
            : 'bg-amber-50 border-amber-200 text-amber-950'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md text-white ${
                  activeSummary.tone === 'rose' ? 'bg-rose-600' : 'bg-amber-600'
                }`}
              >
                {focusedCrop
                  ? `${localizeCrop(focusedCrop.crop)} • ${
                      focusedCrop.riskLevel === 'High' ? ui.highRiskTag : ui.moderateRiskTag
                    }`
                  : localizeText(activeSummary.badge)}
              </span>
              <span className="text-xs font-bold opacity-80">{t.advisoryConclusionTitle}</span>
            </div>

            {lastSavedId && (
              <span className="text-[11px] font-semibold text-emerald-800 inline-flex items-center gap-1.5 tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>
                  {localizeText('Auto-saved to History')} ({lastSavedId})
                </span>
              </span>
            )}
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
            {focusedCrop
              ? `${localizeCrop(focusedCrop.crop)} (${localizeText(focusedCrop.stage)}): ${localizeText(
                  focusedCrop.recommendedAction
                )}`
              : localizeText(activeSummary.headline)}
          </h3>
          <p className="text-xs sm:text-sm opacity-90 max-w-3xl">
            {focusedCrop
              ? localizeText('Automatically generated and saved to Crop Advisory History')
              : localizeText(activeSummary.summary)}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="bg-white/95 rounded-2xl p-4 border border-slate-200/80 text-slate-900 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                {t.advisoryPestOutputLabel}
              </span>
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {focusedCrop
                ? localizeText(`${focusedCrop.pestWarning} ${ui.actionLabel}: ${focusedCrop.recommendedAction}`)
                : localizeText(activeSummary.pestSummary)}
            </p>
          </div>

          <div className="bg-white/95 rounded-2xl p-4 border border-slate-200/80 text-slate-900 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                {t.advisoryWaterOutputLabel}
              </span>
              <Droplets className="w-4 h-4 text-sky-600 shrink-0" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {focusedCrop ? localizeText(focusedCrop.irrigationNotice) : localizeText(activeSummary.waterSummary)}
            </p>
          </div>

          <div className="bg-white/95 rounded-2xl p-4 border border-slate-200/80 text-slate-900 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                {t.advisoryActionOutputLabel}
              </span>
              <ClipboardCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              {focusedCrop
                ? `${localizeText('Best Spray Window')}: ${localizeText(focusedCrop.sprayWindow)}. ${localizeText(
                    'Re-inspect field 72 hours after treatment and repeat only if pest count exceeds threshold'
                  )}.`
                : localizeText(activeSummary.checklist)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
