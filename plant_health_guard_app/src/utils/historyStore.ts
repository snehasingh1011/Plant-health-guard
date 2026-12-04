export type CoreModule = 'monitoring' | 'leaf' | 'soil' | 'fertilizer' | 'advisory';
export type HistoryModule = CoreModule | 'combined';

export interface ModuleSnapshot {
  id: string;
  module: CoreModule;
  title: string;
  conclusion: string;
  details: string;
  source: string;
  status: string;
  timestamp: string;
}

export interface CombinedReportData {
  includedModules: CoreModule[];
  moduleSnapshots: Partial<Record<CoreModule, ModuleSnapshot>>;
  overallStatus: string;
  overallTone: 'rose' | 'amber' | 'emerald';
  overallFieldAndSoilStatus: string;
  priorities: {
    irrigation: string;
    diseasePest: string;
    fertilizer: string;
  };
  nextSteps: string[];
  signature?: string;
  generationMode?: 'auto' | 'auto-updated' | 'manual';
}

export interface HistoryRecord {
  id: string;
  module: HistoryModule;
  title: string;
  conclusion: string;
  details: string;
  source: string;
  status: string;
  timestamp: string;
  createdAt: number;
  combinedData?: CombinedReportData;
}

const STORAGE_KEY = 'kisan_rog_module_history_v1';
const LEGACY_SCAN_KEY = 'kisan_rog_scan_history';
const MAX_RECORDS = 200;

export const CORE_MODULES: CoreModule[] = ['leaf', 'soil', 'monitoring', 'fertilizer', 'advisory'];
export const REQUIRED_CORE_MODULES: CoreModule[] = ['leaf', 'soil', 'monitoring'];

const MODULE_PREFIX: Record<HistoryModule, string> = {
  leaf: 'LEAF',
  soil: 'SOIL',
  monitoring: 'IOT',
  fertilizer: 'FERT',
  advisory: 'ADV',
  combined: 'COMB',
};

export const MODULE_LABELS: Record<HistoryModule, string> = {
  leaf: 'Crop, Veg & Fruit Health',
  soil: 'Soil Report Analysis',
  monitoring: 'Smart Farm Monitoring',
  fertilizer: 'Fertilizer & Dosage',
  advisory: 'Crop Advisory & Pest Alerts',
  combined: 'Combined Final Report',
};

function formatNow(): string {
  try {
    return new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return new Date().toLocaleTimeString();
  }
}

function migrateLegacyScans(): HistoryRecord[] {
  try {
    const legacyRaw = localStorage.getItem(LEGACY_SCAN_KEY);
    if (!legacyRaw) return [];
    const parsed = JSON.parse(legacyRaw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item: any, idx: number) => ({
      id: item.id || `LEAF-${Date.now().toString().slice(-4)}${idx}`,
      module: 'leaf' as const,
      title: item.title || 'Leaf Disease Diagnosis',
      conclusion: item.conclusion || item.details || 'Leaf pathology diagnosis completed.',
      details: item.details || '',
      source: item.source || 'PlantVillage Agronomic Engine',
      status: item.status || 'Analyzed',
      timestamp: item.timestamp || formatNow(),
      createdAt: item.createdAt || Date.now() - idx * 1000,
    }));
  } catch {
    return [];
  }
}

export function getModuleHistory(moduleFilter?: HistoryModule | 'all'): HistoryRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    let records: HistoryRecord[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        records = parsed;
      }
    } else {
      records = migrateLegacyScans();
      if (records.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
      }
    }

    const sorted = [...records].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    if (!moduleFilter || moduleFilter === 'all') {
      return sorted;
    }
    return sorted.filter((r) => r.module === moduleFilter);
  } catch {
    return [];
  }
}

export function getLatestModuleConclusions(): Partial<Record<CoreModule, HistoryRecord>> {
  const all = getModuleHistory('all');
  const latest: Partial<Record<CoreModule, HistoryRecord>> = {};
  for (const mod of CORE_MODULES) {
    const found = all.find((r) => r.module === mod);
    if (found) {
      latest[mod] = found;
    }
  }
  return latest;
}

export function hasRequiredCoreModules(
  latest: Partial<Record<CoreModule, HistoryRecord>> = getLatestModuleConclusions()
): boolean {
  return REQUIRED_CORE_MODULES.every((m) => Boolean(latest[m]));
}

export function buildCombinedSignature(
  latest: Partial<Record<CoreModule, HistoryRecord>>
): string {
  return CORE_MODULES.filter((m) => Boolean(latest[m]))
    .map((m) => {
      const rec = latest[m]!;
      return `${m}:${rec.title.trim()}|${rec.conclusion.trim()}|${rec.details.trim()}|${rec.status.trim()}`;
    })
    .join('||');
}

function persistHistoryRecord(record: HistoryRecord): HistoryRecord {
  const existing = getModuleHistory('all');
  const next = [record, ...existing].slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('kisan-history-updated', { detail: record }));
  } catch (err) {
    console.warn('Could not persist history record:', err);
  }
  return record;
}

export function saveModuleHistory(input: {
  module: HistoryModule;
  title: string;
  conclusion: string;
  details: string;
  source: string;
  status: string;
  combinedData?: CombinedReportData;
}): HistoryRecord {
  const record: HistoryRecord = {
    id: `${MODULE_PREFIX[input.module]}-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`,
    module: input.module,
    title: input.title,
    conclusion: input.conclusion,
    details: input.details,
    source: input.source,
    status: input.status,
    timestamp: formatNow(),
    createdAt: Date.now(),
    combinedData: input.combinedData,
  };

  persistHistoryRecord(record);

  // Automatically generate or refresh the Combined Final Result whenever a core or optional
  // module conclusion is saved AND all 3 core modules (monitoring, leaf, soil) are present.
  if (input.module !== 'combined') {
    syncAutoCombinedReport();
  }

  return record;
}

function isUrgentStatus(status: string): boolean {
  const s = status.toLowerCase();
  return (
    s.includes('action') ||
    s.includes('alert') ||
    s.includes('warning') ||
    s.includes('high risk') ||
    s.includes('infected')
  );
}

/**
 * Merges the latest completed conclusions from all available operational modules
 * into one unified Combined Final Result, saves it into History (skipping duplicates
 * when the underlying module conclusions have not changed), and returns it.
 * Returns null if no operational module has a saved conclusion yet.
 */
export function generateAndSaveCombinedReport(options?: {
  force?: boolean;
  mode?: 'auto' | 'auto-updated' | 'manual';
}): HistoryRecord | null {
  const latest = getLatestModuleConclusions();
  const includedModules = CORE_MODULES.filter((m) => Boolean(latest[m]));
  if (includedModules.length === 0) {
    return null;
  }

  const signature = buildCombinedSignature(latest);
  const existingCombined = getModuleHistory('combined');
  const latestCombined = existingCombined[0] || null;

  // Avoid duplicate identical combined reports when nothing has changed
  if (!options?.force && latestCombined?.combinedData?.signature === signature) {
    return latestCombined;
  }

  const moduleSnapshots: Partial<Record<CoreModule, ModuleSnapshot>> = {};
  for (const mod of includedModules) {
    const rec = latest[mod]!;
    moduleSnapshots[mod] = {
      id: rec.id,
      module: mod,
      title: rec.title,
      conclusion: rec.conclusion,
      details: rec.details,
      source: rec.source,
      status: rec.status,
      timestamp: rec.timestamp,
    };
  }

  const mon = latest.monitoring;
  const leaf = latest.leaf;
  const soil = latest.soil;
  const fert = latest.fertilizer;
  const adv = latest.advisory;

  const urgentCount = includedModules.filter((m) => isUrgentStatus(latest[m]!.status)).length;
  const overallTone: 'rose' | 'amber' | 'emerald' =
    urgentCount >= 2 ? 'rose' : urgentCount === 1 ? 'amber' : 'emerald';
  const overallStatus =
    urgentCount >= 2
      ? 'High Priority Action Required'
      : urgentCount === 1
        ? 'Attention Required'
        : 'Healthy & Balanced Farm';

  // 1. Overall Field & Soil Status
  const fieldParts: string[] = [];
  if (mon) fieldParts.push(`Field Sensors: ${mon.conclusion}`);
  if (soil) fieldParts.push(`Soil Profile: ${soil.conclusion}`);
  if (leaf) fieldParts.push(`Crop / Produce Health: ${leaf.status} (${leaf.title.replace(/^(Leaf|Crop|Health) Diagnosis:\s*/i, '')})`);
  if (fieldParts.length === 0 && fert) fieldParts.push(`Nutrient Plan: ${fert.conclusion}`);
  if (fieldParts.length === 0 && adv) fieldParts.push(`Seasonal Outlook: ${adv.conclusion}`);
  const overallFieldAndSoilStatus = fieldParts.join(' • ');

  // 2. Immediate Action Priorities
  const irrigationPriority = mon
    ? `${mon.conclusion}${adv ? ` | Seasonal Note: ${adv.details}` : ''}`
    : adv
      ? `Follow seasonal irrigation guidance from ${adv.title}: ${adv.details}`
      : 'Run a Smart Farm Monitoring check or Crop Advisory check to generate an exact irrigation volume schedule.';

  const diseasePestPriority = leaf
    ? `${leaf.conclusion}${adv ? ` | Seasonal Pest Watch: ${adv.conclusion}` : ''}`
    : adv
      ? `${adv.conclusion} (${adv.details})`
      : mon && mon.conclusion.toLowerCase().includes('fungal')
        ? `${mon.conclusion} — Scan leaves, vegetables, or fruits in Crop, Veg & Fruit Health.`
        : 'No crop, vegetable, fruit, or leaf health scan recorded yet. Scan any crop, vegetable, fruit, or leaf in Crop, Veg & Fruit Health for ICAR treatment dosages.';

  const fertilizerPriority =
    soil && fert
      ? `Soil Test: ${soil.conclusion} | Procurement Plan: ${fert.conclusion}`
      : soil
        ? `${soil.conclusion} (${soil.details})`
        : fert
          ? `${fert.conclusion} (${fert.details})`
          : 'Run Soil Report Analysis or Fertilizer & Dosage Calculator to lock in exact Urea, DAP, MOP, and pH amendment quantities.';

  // 3. Consolidated Next Steps (strictly derived from real module conclusions)
  const nextSteps: string[] = [];
  if (mon && isUrgentStatus(mon.status)) {
    nextSteps.push(`Immediate Field Action: ${mon.conclusion}`);
  }
  if (leaf && !leaf.status.toLowerCase().includes('healthy')) {
    nextSteps.push(`Disease Treatment: ${leaf.conclusion}`);
  }
  if (soil) {
    nextSteps.push(`Soil Conditioning: ${soil.conclusion}`);
  }
  if (fert) {
    nextSteps.push(`Fertilizer Procurement & Split Schedule: ${fert.conclusion}`);
  }
  if (adv) {
    nextSteps.push(`Seasonal Pest & Weather Action: ${adv.conclusion}`);
  }
  if (nextSteps.length === 0) {
    nextSteps.push('All completed checks are optimal. Continue routine weekly crop scouting and soil moisture verification.');
  }
  const missingModules = CORE_MODULES.filter((m) => !latest[m]);
  if (missingModules.length > 0) {
    nextSteps.push(
      `Optional for 100% coverage: Run ${missingModules.map((m) => MODULE_LABELS[m]).join(', ')} to auto-enrich this Combined Report.`
    );
  }

  const generationMode: 'auto' | 'auto-updated' | 'manual' =
    options?.mode || (existingCombined.length > 0 ? 'auto-updated' : 'auto');

  const combinedData: CombinedReportData = {
    includedModules,
    moduleSnapshots,
    overallStatus,
    overallTone,
    overallFieldAndSoilStatus,
    priorities: {
      irrigation: irrigationPriority,
      diseasePest: diseasePestPriority,
      fertilizer: fertilizerPriority,
    },
    nextSteps,
    signature,
    generationMode,
  };

  const mergedLabel = includedModules.map((m) => MODULE_LABELS[m]).join(', ');
  const headlineConclusion = `${overallStatus} (${includedModules.length}/5 modules merged): ${
    nextSteps[0] || overallFieldAndSoilStatus
  }`;

  const combinedRecord: HistoryRecord = {
    id: `${MODULE_PREFIX.combined}-${Date.now().toString().slice(-4)}${Math.floor(Math.random() * 10)}`,
    module: 'combined',
    title: `Combined Final Farming Report (${includedModules.length}/5 Modules)`,
    conclusion: headlineConclusion,
    details: `Included: ${mergedLabel}`,
    source:
      generationMode === 'manual'
        ? 'Plant Health Guard Combined Engine'
        : 'Plant Health Guard Auto-Combined Engine',
    status: overallStatus,
    timestamp: formatNow(),
    createdAt: Date.now() + 1,
    combinedData,
  };

  return persistHistoryRecord(combinedRecord);
}

/**
 * Automatically generates or updates the Combined Final Result once the 3 core
 * diagnostic tests (Smart Farm Monitoring, Crop/Veg/Fruit Health, Soil Report Analysis)
 * have conclusions. Skips saving if nothing has changed since the latest combined report.
 */
export function syncAutoCombinedReport(): HistoryRecord | null {
  const latest = getLatestModuleConclusions();
  if (!hasRequiredCoreModules(latest)) {
    return null;
  }

  const signature = buildCombinedSignature(latest);
  const existingCombined = getModuleHistory('combined');
  const latestCombined = existingCombined[0] || null;
  if (latestCombined?.combinedData?.signature === signature) {
    return null;
  }

  const mode: 'auto' | 'auto-updated' = existingCombined.length > 0 ? 'auto-updated' : 'auto';
  return generateAndSaveCombinedReport({ force: true, mode });
}

/**
 * Shared helper for Smart Farm Monitoring & Tinkercad Bridge to compute the field
 * conclusion from sensor values and auto-save it to Monitoring History (with deduplication
 * against an identical immediate reading, and automatic Combined Report trigger).
 */
export function saveMonitoringTelemetryConclusion(
  vals: { moisture: number; temp: number; humidity: number; soilTemp: number },
  triggerLabel: string
): HistoryRecord {
  const defPct = Math.max(0, 45 - vals.moisture);
  const wMm = vals.moisture < 30 ? Math.max(10, Math.round(defPct * 0.9)) : 0;
  const wLiters = wMm * 4047;

  let headline = 'All Field Conditions Optimal — Crop Safe';
  let status = 'Optimal';
  if (vals.moisture < 30) {
    headline = `Irrigate Immediately (~${wMm} mm / ${Math.round(wLiters / 1000)}k L per Acre) — Moisture ${vals.moisture}%`;
    status = 'Irrigation Alert';
  } else if (vals.humidity >= 78 && vals.temp >= 16 && vals.temp <= 31) {
    headline = `High Fungal Disease Risk (${vals.humidity}% RH at ${vals.temp.toFixed(1)}°C) — Inspect & Scan Crops`;
    status = 'Disease Warning';
  } else if (vals.moisture > 65) {
    headline = `Hold Irrigation & Check Drainage — Saturated Soil (${vals.moisture}%)`;
    status = 'Warning (Over-Watered)';
  } else if (vals.temp > 35) {
    headline = `Crop Heat Stress (${vals.temp.toFixed(1)}°C) — Water in Evening & Apply Mulch`;
    status = 'Heat Advisory';
  }

  const details = `Moisture: ${vals.moisture}%, Air Temp: ${vals.temp.toFixed(1)}°C, Humidity: ${vals.humidity}%, Soil Temp: ${vals.soilTemp.toFixed(1)}°C`;

  // Prevent duplicate identical monitoring logs from rapid repeated clicks/slider releases
  const latestMon = getLatestModuleConclusions().monitoring;
  if (latestMon && latestMon.details === details && latestMon.conclusion === headline) {
    syncAutoCombinedReport();
    return latestMon;
  }

  return saveModuleHistory({
    module: 'monitoring',
    title: `Field Telemetry Check (${triggerLabel})`,
    conclusion: headline,
    details,
    source: 'Tinkercad Arduino Node #1',
    status,
  });
}

export function deleteHistoryRecord(id: string): HistoryRecord[] {
  const next = getModuleHistory('all').filter((r) => r.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('kisan-history-updated'));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function clearModuleHistory(moduleFilter?: HistoryModule | 'all'): HistoryRecord[] {
  const existing = getModuleHistory('all');
  const next =
    !moduleFilter || moduleFilter === 'all'
      ? []
      : existing.filter((r) => r.module !== moduleFilter);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (!moduleFilter || moduleFilter === 'all') {
      localStorage.removeItem(LEGACY_SCAN_KEY);
    }
    window.dispatchEvent(new CustomEvent('kisan-history-updated'));
  } catch {
    // ignore storage errors
  }
  return next;
}
