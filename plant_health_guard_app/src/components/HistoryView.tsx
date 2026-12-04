import React, { useState, useEffect } from 'react';
import {
  Clock,
  Download,
  Search,
  Trash2,
  Printer,
  Scan,
  FlaskConical,
  Cpu,
  Calculator,
  Sprout,
  CheckCircle2,
  Layers,
  ChevronDown,
  ChevronUp,
  Droplets,
  ShieldAlert,
  ClipboardList,
  Sparkles,
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CoreModule,
  HistoryModule,
  HistoryRecord,
  MODULE_LABELS,
  getModuleHistory,
  deleteHistoryRecord,
  clearModuleHistory,
  syncAutoCombinedReport,
} from '../utils/historyStore';
import { CombinedFinalResultPanel } from './CombinedFinalResultPanel';

interface HistoryViewProps {
  onNavigateToTab?: (tab: any) => void;
}

const printHistoryItem = (item: HistoryRecord) => {
  const w = window.open("", "_blank", "width=820,height=680");
  if (!w) { window.print(); return; }
  const txt = ["PLANT HEALTH GUARD - REPORT", "ID: " + item.id, "Module: " + item.module, "Status: " + item.status, "Time: " + item.timestamp, "Title: " + item.title, "Conclusion: " + item.conclusion, "Details: " + (item.details || "-"), "Source: " + (item.source || "-")].join("\n\n");
  w.document.write("<html>" + txt + "</html>");
  w.document.close(); w.focus(); w.print();
};

const downloadHistoryItem = (item: HistoryRecord) => {
  const lines = ["PLANT HEALTH GUARD - INDIVIDUAL REPORT", "ID: " + item.id, "Module: " + item.module, "Status: " + item.status, "Time: " + item.timestamp, "Title: " + item.title, "Conclusion: " + item.conclusion, "Details: " + (item.details || "-"), "Source: " + (item.source || "-")];
  const html = "<!doctype html><html><meta charset=utf-8><title>" + item.id + "</title><body style=font-family:sans-serif;padding:24px;white-space:pre-wrap>" + lines.join("\n\n") + "</body></html>";
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = (item.id || "report") + "-" + item.module + "-report.html";
  document.body.appendChild(a); a.click(); document.body.removeChild(a); setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const HistoryView: React.FC<HistoryViewProps> = ({ onNavigateToTab }) => {
  const { t, ui, localizeText, localizeStatus } = useLanguage();
  const [filter, setFilter] = useState<'all' | HistoryModule>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [records, setRecords] = useState<HistoryRecord[]>(() => getModuleHistory('all'));
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    syncAutoCombinedReport();
    const refreshFromStorage = () => {
      setRecords(getModuleHistory('all'));
    };
    refreshFromStorage();
    window.addEventListener('kisan-history-updated', refreshFromStorage);
    window.addEventListener('storage', refreshFromStorage);
    return () => {
      window.removeEventListener('kisan-history-updated', refreshFromStorage);
      window.removeEventListener('storage', refreshFromStorage);
    };
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const counts: Record<'all' | HistoryModule, number> = {
    all: records.length,
    combined: records.filter((r) => r.module === 'combined').length,
    leaf: records.filter((r) => r.module === 'leaf').length,
    soil: records.filter((r) => r.module === 'soil').length,
    monitoring: records.filter((r) => r.module === 'monitoring').length,
    fertilizer: records.filter((r) => r.module === 'fertilizer').length,
    advisory: records.filter((r) => r.module === 'advisory').length,
  };

  const filtered = records.filter((item) => {
    if (filter !== 'all' && item.module !== filter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        localizeText(item.title).toLowerCase().includes(q) ||
        item.conclusion.toLowerCase().includes(q) ||
        localizeText(item.conclusion).toLowerCase().includes(q) ||
        item.details.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const exportCsv = () => {
    const esc = (v: string) => `"${String(v || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((e) =>
      [
        e.id,
        moduleDisplayLabel[e.module],
        e.timestamp,
        localizeText(e.title),
        localizeText(e.conclusion),
        localizeText(e.details),
        localizeText(e.source),
        localizeStatus(e.status),
      ]
        .map(esc)
        .join(',')
    );
    const header = [
      'ID',
      ui.colModuleTask,
      ui.colTime,
      localizeText('Title'),
      ui.colSavedConclusion,
      ui.colMetricsDetails,
      ui.colSource,
      ui.colStatus,
    ]
      .map(esc)
      .join(',');
    const csv = `${header}\n${rows.join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `plant-health-guard-history-${filter}-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const moduleDisplayLabel: Record<HistoryModule, string> = {
    combined: t.combinedReportsTab,
    leaf: t.leafDiseaseDetection,
    soil: t.soilReportAnalysis,
    monitoring: t.smartFarmMonitoring,
    fertilizer: t.fertilizerAndDosage,
    advisory: t.cropAdvisory,
  };

  const moduleBadgeStyle: Record<HistoryModule, { cls: string; icon: React.ReactNode }> = {
    combined: { cls: 'bg-emerald-950 text-emerald-200 border-emerald-800', icon: <Layers className="w-3 h-3" /> },
    leaf: { cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: <Scan className="w-3 h-3" /> },
    soil: { cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: <FlaskConical className="w-3 h-3" /> },
    monitoring: { cls: 'bg-sky-50 text-sky-800 border-sky-200', icon: <Cpu className="w-3 h-3" /> },
    fertilizer: { cls: 'bg-purple-50 text-purple-800 border-purple-200', icon: <Calculator className="w-3 h-3" /> },
    advisory: { cls: 'bg-teal-50 text-teal-800 border-teal-200', icon: <Sprout className="w-3 h-3" /> },
  };

  const summaryModules: HistoryModule[] = ['combined', 'leaf', 'soil', 'monitoring', 'fertilizer', 'advisory'];

  const tabs: Array<{ id: 'all' | HistoryModule; label: string }> = [
    { id: 'all', label: t.allLogsTab },
    { id: 'combined', label: t.combinedReportsTab },
    { id: 'leaf', label: t.leafDiseaseDetection },
    { id: 'soil', label: t.soilReportAnalysis },
    { id: 'monitoring', label: t.smartFarmMonitoring },
    { id: 'fertilizer', label: t.fertilizerAndDosage },
    { id: 'advisory', label: t.cropAdvisory },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#062419] to-[#0e3b2b] rounded-3xl p-6 text-white shadow-lg border border-emerald-900/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{t.historyHeroTitle}</h2>
          <p className="text-sm text-emerald-100/80 mt-1 max-w-xl">{t.historyHeroSubtitle}</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          {filtered.length > 0 && (
            <button type="button" onClick={() => setRecords(clearModuleHistory(filter))} className="px-3.5 py-2 bg-white/10 hover:bg-rose-600/80 text-white rounded-xl text-xs font-semibold border border-white/15 transition flex items-center gap-1.5 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /><span>{ui.clearBtn}</span></button>
          )}
        </div>
      </div>

      {/* Combined Final Result Generator (Generate / Refresh Anytime & Auto-Save to History) */}
      <CombinedFinalResultPanel onNavigateToTab={onNavigateToTab} compact />

      {/* Per-Module Summary Counts (Including Combined Reports) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {summaryModules.map((mod) => {
          const isSelected = filter === mod;
          return (
            <button
              key={mod}
              onClick={() => setFilter(isSelected ? 'all' : mod)}
              className={`text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                isSelected
                  ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20'
                  : 'bg-white border-slate-200/90 hover:border-emerald-300'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold border ${moduleBadgeStyle[mod].cls}`}>
                  {moduleBadgeStyle[mod].icon}
                </span>
                <span className="text-xl font-black text-slate-900 tabular-nums">{counts[mod]}</span>
              </div>
              <div className="text-xs font-bold text-slate-800 mt-2 truncate">{moduleDisplayLabel[mod]}</div>
              <div className="text-[10px] text-slate-400 truncate">{t.savedToHistoryLabel}</div>
            </button>
          );
        })}
      </div>

      {/* Module Filter Tabs & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/90 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                filter === tab.id
                  ? 'bg-[#062419] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  filter === tab.id ? 'bg-emerald-500/30 text-emerald-100' : 'bg-white text-slate-600'
                }`}
              >
                {counts[tab.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* History Table / Empty State */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200/90 shadow-xs text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Clock className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {filter === 'all' ? t.noModuleConclusionsYet : `${moduleDisplayLabel[filter]} (0)`}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            {t.historyHeroSubtitle}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-500 border-b border-slate-200 font-semibold">
                <tr>
                  <th className="p-3.5 pl-6">{ui.colModuleTask}</th>
                  <th className="p-3.5">{ui.colSavedConclusion}</th>
                  <th className="p-3.5">{ui.colMetricsDetails}</th>
                  <th className="p-3.5">{ui.colTime}</th>
                  <th className="p-3.5 pr-6 text-right">{ui.colStatus}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const style = moduleBadgeStyle[item.module] || moduleBadgeStyle.leaf;
                  const isCombined = item.module === 'combined' && Boolean(item.combinedData);
                  const isExpanded = Boolean(expandedIds[item.id]);
                  const isAlert =
                    item.status.toLowerCase().includes('action') ||
                    item.status.toLowerCase().includes('alert') ||
                    item.status.toLowerCase().includes('warning') ||
                    item.status.toLowerCase().includes('risk') ||
                    item.status.toLowerCase().includes('priority');

                  return (
                    <React.Fragment key={item.id}>
                      <tr
                        className={`transition align-top ${
                          isCombined ? 'bg-emerald-50/30 hover:bg-emerald-50/60' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="p-3.5 pl-6 min-w-[210px]">
                          <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${style.cls}`}>
                              {style.icon}
                              <span>{moduleDisplayLabel[item.module]}</span>
                            </span>
                            {isCombined && item.combinedData?.generationMode && item.combinedData.generationMode !== 'manual' && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                                <Sparkles className="w-2.5 h-2.5 text-teal-600" />
                                <span>
                                  {item.combinedData.generationMode === 'auto-updated'
                                    ? t.updatedAutomaticallyBadge
                                    : t.autoGeneratedBadge}
                                </span>
                              </span>
                            )}
                            <span className="font-mono text-[10px] text-slate-400">{item.id}</span>
                          </div>
                          <span className="font-bold text-slate-900 text-xs block">{localizeText(item.title)}</span>
                          {isCombined && (
                            <button
                              onClick={() => toggleExpand(item.id)}
                              className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#062419] hover:bg-emerald-900 text-white text-[10px] font-bold transition cursor-pointer"
                            >
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              <span>{isExpanded ? t.hideCombinedReport : t.inspectCombinedReport}</span>
                            </button>
                          )}
                        </td>
                        <td className="p-3.5 text-slate-800 font-medium max-w-md leading-relaxed">
                          <div className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span>{localizeText(item.conclusion)}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-slate-600 max-w-xs leading-relaxed">
                          <div>{localizeText(item.details)}</div>
                          <div className="text-[10px] font-mono text-slate-400 mt-0.5">{localizeText(item.source)}</div>
                        </td>
                        <td className="p-3.5 text-slate-500 font-medium whitespace-nowrap tabular-nums">{item.timestamp}</td>
                        <td className="p-3.5 pr-6 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-md text-[10px] font-bold ${
                                isAlert ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {localizeStatus(item.status)}
                            </span>
                            <button type="button" onClick={() => printHistoryItem(item)} title="Print Report" className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition cursor-pointer"><Printer className="w-3.5 h-3.5" /><span>Print</span></button>
                            <button
                              title={ui.deleteRecordTitle}
                              onClick={() => setRecords(deleteHistoryRecord(item.id))}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Combined Final Report Inspection Panel */}
                      {isCombined && isExpanded && item.combinedData && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={5} className="p-4 sm:p-6 border-t border-emerald-200/70">
                            <div className="space-y-4">
                              {/* Overall Field & Soil Status */}
                              <div
                                className={`p-4 rounded-2xl border space-y-1.5 ${
                                  item.combinedData.overallTone === 'rose'
                                    ? 'bg-rose-50 border-rose-200 text-rose-950'
                                    : item.combinedData.overallTone === 'amber'
                                      ? 'bg-amber-50 border-amber-200 text-amber-950'
                                      : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-2 flex-wrap">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider">
                                      {t.overallFieldSoilStatus} • {localizeStatus(item.combinedData.overallStatus)}
                                    </span>
                                    {item.combinedData.generationMode && item.combinedData.generationMode !== 'manual' && (
                                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-md bg-teal-600 text-white inline-flex items-center gap-1">
                                        <Sparkles className="w-2.5 h-2.5" />
                                        <span>
                                          {item.combinedData.generationMode === 'auto-updated'
                                            ? t.updatedAutomaticallyBadge
                                            : t.autoGeneratedBadge}
                                        </span>
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] font-mono opacity-80 tabular-nums">
                                    {item.id} • {item.timestamp}
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm font-bold leading-relaxed">
                                  {localizeText(item.combinedData.overallFieldAndSoilStatus)}
                                </p>
                              </div>

                              {/* Immediate Action Priorities */}
                              <div className="space-y-2">
                                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                  {t.immediatePrioritiesTitle}
                                </h5>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                  <div className="p-3.5 rounded-2xl bg-white border border-sky-200 space-y-1">
                                    <div className="flex items-center justify-between text-sky-900 font-bold text-[11px]">
                                      <span>{t.priorityIrrigation}</span>
                                      <Droplets className="w-3.5 h-3.5 text-sky-600" />
                                    </div>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      {localizeText(item.combinedData.priorities.irrigation)}
                                    </p>
                                  </div>
                                  <div className="p-3.5 rounded-2xl bg-white border border-rose-200 space-y-1">
                                    <div className="flex items-center justify-between text-rose-900 font-bold text-[11px]">
                                      <span>{t.priorityDiseasePest}</span>
                                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                                    </div>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      {localizeText(item.combinedData.priorities.diseasePest)}
                                    </p>
                                  </div>
                                  <div className="p-3.5 rounded-2xl bg-white border border-amber-200 space-y-1">
                                    <div className="flex items-center justify-between text-amber-900 font-bold text-[11px]">
                                      <span>{t.priorityFertilizer}</span>
                                      <FlaskConical className="w-3.5 h-3.5 text-amber-600" />
                                    </div>
                                    <p className="text-xs text-slate-700 leading-relaxed">
                                      {localizeText(item.combinedData.priorities.fertilizer)}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {/* Consolidated Recommendations & Next Steps */}
                              <div className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-2">
                                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
                                  <ClipboardList className="w-3.5 h-3.5 text-emerald-600" />
                                  <span>{t.consolidatedNextSteps}</span>
                                </h5>
                                <ul className="space-y-1.5">
                                  {item.combinedData.nextSteps.map((step, sIdx) => (
                                    <li key={sIdx} className="flex items-start gap-2 text-xs text-slate-700">
                                      <span className="w-4 h-4 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                        {sIdx + 1}
                                      </span>
                                      <span>{localizeText(step)}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Included Module Inputs & Conclusions */}
                              <div className="space-y-2">
                                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 tabular-nums">
                                  {t.includedModulesLabel} ({item.combinedData.includedModules.length}/5)
                                </h5>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                  {item.combinedData.includedModules.map((mod: CoreModule) => {
                                    const snap = item.combinedData?.moduleSnapshots[mod];
                                    if (!snap) return null;
                                    const modStyle = moduleBadgeStyle[mod];
                                    return (
                                      <div
                                        key={mod}
                                        className="p-3.5 rounded-2xl bg-white border border-slate-200 space-y-1.5"
                                      >
                                        <div className="flex items-center justify-between gap-2 flex-wrap">
                                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${modStyle.cls}`}>
                                            {modStyle.icon}
                                            <span>{moduleDisplayLabel[mod]}</span>
                                          </span>
                                          <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                                            {snap.id} • {snap.timestamp}
                                          </span>
                                        </div>
                                        <div className="text-xs font-bold text-slate-900">{localizeText(snap.title)}</div>
                                        <p className="text-xs text-slate-700 leading-relaxed">{localizeText(snap.conclusion)}</p>
                                        <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                                          <span>{localizeText(snap.details)}</span>
                                          <span className="font-bold text-emerald-700">{localizeStatus(snap.status)}</span>
                                        </div>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
