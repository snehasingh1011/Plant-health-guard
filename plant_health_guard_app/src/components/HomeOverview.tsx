import React from 'react';
import {
  Scan,
  LayoutDashboard,
  FlaskConical,
  Pill,
  Sun,
  CloudRain,
  Wind,
  Droplets,
  ChevronRight,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { CombinedFinalResultPanel } from './CombinedFinalResultPanel';
import { FarmHeroBackdrop } from './visuals/FarmVisuals';

interface HomeOverviewProps {
  onNavigateToTab: (tab: any) => void;
  onOpenTinkercad: () => void;
}

export const HomeOverview: React.FC<HomeOverviewProps> = ({
  onNavigateToTab,
}) => {
  const { t, ui } = useLanguage();

  const coreModuleItems = [
    {
      id: 'leaf-disease',
      label: t.leafDiseaseDetection,
      icon: Scan,
      iconCls: 'bg-sky-50 text-sky-600 border-sky-200/70',
    },
    {
      id: 'soil-analysis',
      label: t.soilReportAnalysis,
      icon: FlaskConical,
      iconCls: 'bg-amber-50 text-amber-600 border-amber-200/70',
    },
    {
      id: 'smart-monitoring',
      label: t.smartFarmMonitoring,
      icon: LayoutDashboard,
      iconCls: 'bg-emerald-50 text-emerald-600 border-emerald-200/70',
      badge: ui.liveBadge,
    },
    {
      id: 'fertilizer',
      label: t.fertilizerAndDosage,
      icon: Pill,
      iconCls: 'bg-rose-50 text-rose-600 border-rose-200/70',
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Banner (100% Local Offline SVG Backdrop) */}
      <div className="relative rounded-3xl overflow-hidden border border-emerald-900/25 min-h-[168px] flex items-center bg-[#062419]">
        <FarmHeroBackdrop className="absolute inset-0 w-full h-full object-cover" />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-between w-full">
          <div className="max-w-3xl space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300 block">
              {t.welcomeBadge}
            </span>
            <h2 className="text-xl sm:text-2xl lg:text-[26px] font-extrabold text-white leading-snug tracking-tight">
              {t.homeHeroTitle}
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/85 max-w-2xl leading-relaxed">
              {t.homeHeroSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Weather Snapshot Bar */}
      <div className="bg-white rounded-2xl px-5 py-4 border border-slate-200/90 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-500 border border-amber-200/60 flex items-center justify-center shrink-0">
            <Sun className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-medium block">{t.weatherStation}</span>
            <div className="text-lg font-extrabold text-slate-900 tabular-nums">{t.weatherCondition}</div>
          </div>
        </div>

        <div className="flex items-center gap-6 text-xs text-slate-600 tabular-nums">
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-sky-500" />
            <div>
              <span className="text-slate-400 block text-[10px]">{t.humidity}</span>
              <span className="font-bold text-slate-800">62%</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-slate-400" />
            <div>
              <span className="text-slate-400 block text-[10px]">{t.windLabel}</span>
              <span className="font-bold text-slate-800">11 km/h {ui.windDirNE}</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <CloudRain className="w-4 h-4 text-blue-500" />
            <div>
              <span className="text-slate-400 block text-[10px]">{t.precipitationLabel}</span>
              <span className="font-bold text-slate-800">0%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Clean Single-Line Core Modules List in Exact Sequence */}
      <div className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {ui.coreModulesHeading}
          </h3>
        </div>

        <div className="divide-y divide-slate-100">
          {coreModuleItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateToTab(item.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50/90 transition-colors group cursor-pointer"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${item.iconCls}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-sm sm:text-[15px] font-semibold text-slate-900 group-hover:text-emerald-800 truncate">
                    {item.label}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {item.badge && (
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Combined Final Result Across All Modules */}
      <CombinedFinalResultPanel onNavigateToTab={onNavigateToTab} />
    </div>
  );
};
