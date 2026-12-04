import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Thermometer, 
  Droplets, 
  Leaf, 
  ChevronDown, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  ClipboardCheck, 
  Sparkles, 
  Compass, 
  ShieldCheck, 
  ExternalLink,
  RefreshCw,
  Cpu,
  Layers,
  Play,
  Square,
  Radio,
  Send
} from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeMonitoringAlert } from '../i18n/dynamicLocalizer';
import {
  getLatestModuleConclusions,
  saveMonitoringTelemetryConclusion,
} from '../utils/historyStore';
import {
  FarmHeroBackdrop,
  FieldSensorZoneDiagram,
  ArduinoWiringVisual,
} from './visuals/FarmVisuals';

interface MonitoringDashboardProps {
  onOpenTinkercad: () => void;
  onNavigateToTab: (tab: any) => void;
}

export const MonitoringDashboard: React.FC<MonitoringDashboardProps> = ({
  onOpenTinkercad,
  onNavigateToTab,
}) => {
  const { t, ui, currentLang, localizeStatus, localizeText } = useLanguage();

  // Telemetry state
  const [moisture, setMoisture] = useState<number>(28);
  const [temperature, setTemperature] = useState<number>(32.5);
  const [humidity, setHumidity] = useState<number>(62);
  const [soilTemp, setSoilTemp] = useState<number>(24.1);
  const [timeRange, setTimeRange] = useState<string>('Last 24 Hours');
  const [tempTimeRange, setTempTimeRange] = useState<string>('Last 24 Hours');
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState<boolean>(false);
  const [isAlertsModalOpen, setIsAlertsModalOpen] = useState<boolean>(false);
  const [isSyncingSim, setIsSyncingSim] = useState<boolean>(false);
  const [isTinkercadLoop, setIsTinkercadLoop] = useState<boolean>(false);
  const [simMoisture, setSimMoisture] = useState<number>(28);
  const [simTemp, setSimTemp] = useState<number>(32.5);
  const [simHumidity, setSimHumidity] = useState<number>(62);
  const [simSoilTemp, setSimSoilTemp] = useState<number>(24.1);
  const [lastBridgeSync, setLastBridgeSync] = useState<string | null>(null);
  const [hasRunFieldCheck, setHasRunFieldCheck] = useState<boolean>(() =>
    Boolean(getLatestModuleConclusions().monitoring)
  );
  const [lastSavedMonitorId, setLastSavedMonitorId] = useState<string | null>(
    () => getLatestModuleConclusions().monitoring?.id || null
  );
  const [serverHistory, setServerHistory] = useState<Array<{
    timeFormatted: string;
    moisture: number;
    temp: number;
    humidity: number;
    soilTemp: number;
    source: string;
  }>>([]);

  // Chart hover states
  const [hoveredMoistureIndex, setHoveredMoistureIndex] = useState<number | null>(null);
  const [hoveredTempIndex, setHoveredTempIndex] = useState<number | null>(null);

  // Read latest telemetry from server
  const fetchTelemetry = async () => {
    try {
      const res = await fetch('/api/iot/telemetry');
      if (res.ok) {
        const data = await res.json();
        setMoisture(data.moisture ?? 28);
        setTemperature(data.temp ?? 32.5);
        setHumidity(data.humidity ?? 62);
        setSoilTemp(data.soilTemp ?? 24.1);
        if (Array.isArray(data.history) && data.history.length > 0) {
          setServerHistory(data.history);
        }
      }
    } catch (err) {
      console.warn('Using client IoT telemetry cache:', err);
    }
  };

  // Helper to compute verdict summary & save to Monitoring module history (auto-triggers Combined Report when core tests ready)
  const logMonitoringConclusionToHistory = (
    vals: { moisture: number; temp: number; humidity: number; soilTemp: number },
    triggerLabel: string
  ) => {
    const saved = saveMonitoringTelemetryConclusion(vals, triggerLabel);
    setHasRunFieldCheck(true);
    setLastSavedMonitorId(saved.id);
  };

  // Push simulated Tinkercad sensor values to server so charts, alerts, and conclusion react live
  const pushSimulatedReading = async (
    next: { moisture: number; temp: number; humidity: number; soilTemp: number },
    source: 'tinkercad' | 'manual' = 'tinkercad',
    saveToHistoryLabel?: string
  ) => {
    setMoisture(next.moisture);
    setTemperature(next.temp);
    setHumidity(next.humidity);
    setSoilTemp(next.soilTemp);
    setSimMoisture(next.moisture);
    setSimTemp(next.temp);
    setSimHumidity(next.humidity);
    setSimSoilTemp(next.soilTemp);
    setIsSyncingSim(true);
    if (saveToHistoryLabel) {
      logMonitoringConclusionToHistory(next, saveToHistoryLabel);
    }
    try {
      const res = await fetch('/api/iot/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...next, source }),
      });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json?.state?.history)) {
          setServerHistory(json.state.history);
        }
        setLastBridgeSync(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
      }
    } catch {
      // keep local state
    } finally {
      setIsSyncingSim(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
    const interval = setInterval(fetchTelemetry, 6000);
    return () => clearInterval(interval);
  }, []);

  // Live Tinkercad Arduino UNO continuous telemetry loop (streams every 3.5s)
  useEffect(() => {
    if (!isTinkercadLoop) return;
    const timer = setInterval(() => {
      const nextMoisture = Math.max(10, Math.min(92, Math.round(simMoisture + (Math.random() * 4 - 2))));
      const nextTemp = Number(Math.max(14, Math.min(45, simTemp + (Math.random() * 0.8 - 0.4))).toFixed(1));
      const nextHum = Math.max(20, Math.min(95, Math.round(simHumidity + (Math.random() * 4 - 2))));
      const nextSoilTemp = Number(Math.max(12, Math.min(36, simSoilTemp + (Math.random() * 0.4 - 0.2))).toFixed(1));
      void pushSimulatedReading(
        { moisture: nextMoisture, temp: nextTemp, humidity: nextHum, soilTemp: nextSoilTemp },
        'tinkercad'
      );
    }, 3500);
    return () => clearInterval(timer);
  }, [isTinkercadLoop, simMoisture, simTemp, simHumidity, simSoilTemp]);

  // =========================================================================
  // LIVE AGRONOMIC CONCLUSION & ACTIONABLE OUTPUT ENGINE (100% Rule-Based)
  // =========================================================================
  const moistureBadge =
    moisture < 30
      ? { label: t.low, cls: 'bg-rose-50 text-rose-600 border-rose-200', bar: 'bg-rose-500' }
      : moisture > 65
        ? { label: t.high, cls: 'bg-sky-50 text-sky-700 border-sky-200', bar: 'bg-sky-500' }
        : { label: t.optimal, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200', bar: 'bg-emerald-500' };

  const tempBadge =
    temperature > 35
      ? { label: ui.heatAlertBadge, cls: 'bg-rose-50 text-rose-600 border-rose-200', bar: 'bg-rose-500' }
      : temperature < 15
        ? { label: ui.coldBadge, cls: 'bg-sky-50 text-sky-700 border-sky-200', bar: 'bg-sky-500' }
        : { label: t.normal, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200', bar: 'bg-emerald-500' };

  const humidityBadge =
    humidity > 78
      ? { label: ui.highRiskBadge, cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500' }
      : humidity < 35
        ? { label: ui.dryAirBadge, cls: 'bg-amber-50 text-amber-700 border-amber-200', bar: 'bg-amber-500' }
        : { label: t.normal, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200', bar: 'bg-blue-500' };

  const soilTempBadge =
    soilTemp > 30
      ? { label: ui.warmRootBadge, cls: 'bg-amber-50 text-amber-700 border-amber-200' }
      : soilTemp < 15
        ? { label: ui.coolRootBadge, cls: 'bg-sky-50 text-sky-700 border-sky-200' }
        : { label: t.normal, cls: 'bg-emerald-50 text-emerald-600 border-emerald-200' };

  // 1. Irrigation Conclusion & Water Volume Output (mm & Liters per Acre)
  const deficitPct = Math.max(0, 45 - moisture);
  const waterMm = moisture < 30 ? Math.max(10, Math.round(deficitPct * 0.9)) : 0;
  const waterLitersPerAcre = waterMm * 4047; // 1 mm rainfall/irrigation = 4,047 liters per acre

  const irrigationConclusion =
    moisture < 30
      ? {
          status: 'Irrigate Immediately',
          tone: 'rose' as const,
          detail: `Soil moisture (${moisture}%) is below the 30% safety threshold. Apply ~${waterMm} mm (~${Math.round(waterLitersPerAcre / 1000)}k L/acre) preferably in early morning or evening.`,
        }
      : moisture > 65
        ? {
            status: 'Hold Irrigation (Drainage Watch)',
            tone: 'amber' as const,
            detail: `Soil is saturated (${moisture}%). Stop watering to prevent root rot, fungal collar rot, and nitrogen leaching.`,
          }
        : {
            status: 'No Irrigation Needed',
            tone: 'emerald' as const,
            detail: `Root-zone moisture (${moisture}%) is in the optimal 30%–65% range. Next field moisture check recommended in 12 hours.`,
          };

  // 2. Fungal & Pest Disease Risk Output (Humidity + Temperature Interaction)
  const diseaseRisk =
    humidity >= 78 && temperature >= 16 && temperature <= 31
      ? {
          level: 'High Fungal / Blight Risk',
          tone: 'rose' as const,
          detail: `High humidity (${humidity}%) + ${temperature.toFixed(1)}°C favors Late Blight, Rust, and Leaf Spot. Avoid overhead spraying and inspect lower leaves now.`,
        }
      : humidity >= 68 && temperature >= 18 && temperature <= 33
        ? {
            level: 'Moderate Disease Watch',
            tone: 'amber' as const,
            detail: `Humid canopy (${humidity}%) can trigger early fungal spores. Ensure airflow and monitor leaf underside spots.`,
          }
        : humidity < 35 && temperature > 33
          ? {
              level: 'Pest / Mite Risk (Dry Heat)',
              tone: 'amber' as const,
              detail: `Hot, dry air (${temperature.toFixed(1)}°C, ${humidity}% RH) favors Spider Mites & Thrips. Inspect tender shoots.`,
            }
          : {
              level: 'Low Disease Pressure',
              tone: 'emerald' as const,
              detail: `Temperature (${temperature.toFixed(1)}°C) and humidity (${humidity}%) do not favor rapid fungal or bacterial outbreaks.`,
            };

  // 3. Crop Heat & Root Zone Conclusion
  const heatConclusion =
    temperature > 35 || soilTemp > 30
      ? {
          status: 'Heat / Evaporation Stress',
          tone: 'amber' as const,
          detail: `High canopy (${temperature.toFixed(1)}°C) or root temp (${soilTemp.toFixed(1)}°C) speeds up water loss. Apply straw mulch and avoid midday fertilizer spraying.`,
        }
      : {
          status: 'Healthy Root & Canopy Zone',
          tone: 'emerald' as const,
          detail: `Canopy (${temperature.toFixed(1)}°C) and root zone (${soilTemp.toFixed(1)}°C) support active photosynthesis and nutrient absorption.`,
        };

  // Overall Final Verdict
  const finalVerdict =
    moisture < 30
      ? {
          headline: `Action Required: Irrigate Field (~${waterMm} mm / ${Math.round(waterLitersPerAcre / 1000)}k L per Acre)`,
          summary: `Soil moisture dropped to ${moisture}% (<30% threshold). Watering now prevents wilting and yield loss.`,
          badge: 'Irrigation Alert',
          bg: 'bg-rose-50 border-rose-200 text-rose-950',
          badgeCls: 'bg-rose-600 text-white',
        }
      : diseaseRisk.tone === 'rose'
        ? {
            headline: 'Action Required: High Fungal Disease Risk — Scan Leaves',
            summary: `High humidity (${humidity}%) with ${temperature.toFixed(1)}°C creates ideal conditions for Blight & Leaf Spot.`,
            badge: 'Disease Warning',
            bg: 'bg-amber-50 border-amber-200 text-amber-950',
            badgeCls: 'bg-amber-600 text-white',
          }
        : moisture > 65
          ? {
              headline: 'Action Required: Pause Irrigation & Check Drainage',
              summary: `Excess soil moisture (${moisture}%) risks root suffocation and nutrient washout.`,
              badge: 'Over-Watered',
              bg: 'bg-sky-50 border-sky-200 text-sky-950',
              badgeCls: 'bg-sky-600 text-white',
            }
          : temperature > 35
            ? {
                headline: 'Caution: Crop Heat Stress Detected',
                summary: `Canopy temperature (${temperature.toFixed(1)}°C) is high. Schedule evening watering and avoid foliar chemical spray at noon.`,
                badge: 'Heat Advisory',
                bg: 'bg-amber-50 border-amber-200 text-amber-950',
                badgeCls: 'bg-amber-600 text-white',
              }
            : {
                headline: 'All Field Conditions Optimal — Crop Safe',
                summary: `Soil moisture (${moisture}%), temperature (${temperature.toFixed(1)}°C), and humidity (${humidity}%) are balanced for healthy growth.`,
                badge: 'Optimal Field',
                bg: 'bg-emerald-50 border-emerald-200 text-emerald-950',
                badgeCls: 'bg-emerald-600 text-white',
              };

  // 24 Hour Moisture Chart Data (matching reference curve)
  const moisturePoints = [
    { time: '12 AM', val: 36, x: 20, y: 76 },
    { time: '2 AM', val: 48, x: 75, y: 64 },
    { time: '4 AM', val: 44, x: 130, y: 68 },
    { time: '6 AM', val: 37, x: 185, y: 75 },
    { time: '8 AM', val: 30, x: 240, y: 82 },
    { time: '10 AM', val: 27, x: 295, y: 85 },
    { time: '12 PM', val: 24, x: 350, y: 88 },
    { time: '2 PM', val: 23, x: 405, y: 89 },
    { time: '4 PM', val: 22, x: 460, y: 90 },
    { time: '6 PM', val: 25, x: 515, y: 87 },
    { time: '8 PM', val: 30, x: 570, y: 82 },
    { time: 'Now', val: moisture, x: 625, y: Math.max(20, Math.min(100, 112 - moisture * 1.0)) },
  ];

  // Temperature and Humidity Trend Data (matching reference curve)
  const tempHumPoints = [
    { time: '12 AM', temp: 19.5, hum: 68, x: 35 },
    { time: '2 AM', temp: 20.2, hum: 65, x: 90 },
    { time: '4 AM', temp: 21.0, hum: 64, x: 145 },
    { time: '6 AM', temp: 23.5, hum: 61, x: 200 },
    { time: '8 AM', temp: 28.0, hum: 55, x: 255 },
    { time: '10 AM', temp: 33.2, hum: 48, x: 310 },
    { time: '12 PM', temp: 36.5, hum: 41, x: 365 },
    { time: '2 PM', temp: 36.0, hum: 39, x: 420 },
    { time: '4 PM', temp: 34.2, hum: 42, x: 475 },
    { time: '6 PM', temp: 30.5, hum: 52, x: 530 },
    { time: '8 PM', temp: 28.0, hum: 62, x: 585 },
    { time: 'Now', temp: temperature, hum: humidity, x: 640 },
  ];

  // Helper to construct smooth SVG path
  const moistureSvgPath = moisturePoints.reduce((acc, curr, idx, arr) => {
    if (idx === 0) return `M ${curr.x} ${curr.y}`;
    const prev = arr[idx - 1];
    const cp1x = prev.x + (curr.x - prev.x) / 2;
    const cp1y = prev.y;
    const cp2x = prev.x + (curr.x - prev.x) / 2;
    const cp2y = curr.y;
    return `${acc} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${curr.x} ${curr.y}`;
  }, '');

  const moistureAreaPath = `${moistureSvgPath} L ${moisturePoints[moisturePoints.length - 1].x} 120 L ${moisturePoints[0].x} 120 Z`;

  // Live readings table derived from server telemetry history
  const latestReadings =
    serverHistory.length > 0
      ? serverHistory.slice(0, 6).map((row) => ({
          time: row.timeFormatted,
          moisture: `${row.moisture}%`,
          temp: row.temp.toFixed(1),
          humidity: `${row.humidity}%`,
          soilTemp: row.soilTemp.toFixed(1),
          source: row.source === 'manual' ? 'Live-Sim' : 'Tinkercad-Sim',
          status: row.moisture < 30 ? 'Low' : row.moisture > 65 ? 'Wet' : row.moisture >= 34 ? 'Optimal' : 'Normal',
        }))
      : [
          { time: 'Now', moisture: `${moisture}%`, temp: temperature.toFixed(1), humidity: `${humidity}%`, soilTemp: soilTemp.toFixed(1), source: 'Tinkercad-Sim', status: moisture < 30 ? 'Low' : moisture > 65 ? 'Wet' : 'Optimal' },
          { time: '10:00 AM', moisture: '32%', temp: '31.8', humidity: '60%', soilTemp: '24.1', source: 'Tinkercad-Sim', status: 'Normal' },
          { time: '09:30 AM', moisture: '31%', temp: '31.2', humidity: '58%', soilTemp: '24.0', source: 'Tinkercad-Sim', status: 'Normal' },
          { time: '09:00 AM', moisture: '35%', temp: '30.9', humidity: '57%', soilTemp: '23.8', source: 'Tinkercad-Sim', status: 'Optimal' },
          { time: '08:30 AM', moisture: '34%', temp: '30.1', humidity: '55%', soilTemp: '23.5', source: 'Tinkercad-Sim', status: 'Optimal' },
        ];

  return (
    <div className="space-y-6 pb-12">
      {/* 1. TOP BANNER: Smart Farm Monitoring (100% Local Offline SVG Backdrop) */}
      <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-emerald-900/20 min-h-[160px] bg-[#062419]">
        <FarmHeroBackdrop className="absolute inset-0 w-full h-full object-cover" />

        {/* Banner Content */}
        <div className="relative z-10 p-5 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 h-full">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {t.monitoringTitle}
            </h2>
            <p className="text-emerald-100/90 text-sm sm:text-base mt-1 font-normal max-w-2xl">
              {t.monitoringSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenTinkercad}
            className="self-start md:self-center shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            <Cpu className="w-4 h-4" />
            <span>{t.openTinkercadBridge}</span>
          </button>
        </div>
      </div>

      {/* 2. FOUR SENSOR METRIC CARDS (exact visual matching) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Soil Moisture */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-500 flex items-center justify-center shadow-xs">
                <Droplet className="w-6 h-6 fill-sky-500" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500">
                  {t.soilMoisture}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                  {moisture}%
                </div>
              </div>
            </div>

            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${moistureBadge.cls}`}>
              {moistureBadge.label}
            </span>
          </div>

          {/* Progress bar matching reference */}
          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className={`${moistureBadge.bar} h-2 rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(100, Math.max(5, moisture))}%` }}
            />
          </div>
        </div>

        {/* Card 2: Temperature */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shadow-xs">
                <Thermometer className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500">
                  {t.temperature}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                  {temperature.toFixed(1)}°C
                </div>
              </div>
            </div>

            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${tempBadge.cls}`}>
              {tempBadge.label}
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className={`${tempBadge.bar} h-2 rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(100, Math.max(5, (temperature / 50) * 100))}%` }}
            />
          </div>
        </div>

        {/* Card 3: Humidity */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center shadow-xs">
                <Droplets className="w-6 h-6" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500">
                  {t.humidity}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                  {humidity}%
                </div>
              </div>
            </div>

            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${humidityBadge.cls}`}>
              {humidityBadge.label}
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className={`${humidityBadge.bar} h-2 rounded-full transition-all duration-500`}
              style={{ width: `${Math.min(100, Math.max(5, humidity))}%` }}
            />
          </div>
        </div>

        {/* Card 4: Soil Temperature */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-xs">
                <Leaf className="w-6 h-6 fill-emerald-600" />
              </div>
              <div>
                <span className="text-xs font-medium text-slate-500">
                  {t.soilTemperature}
                </span>
                <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5 tabular-nums">
                  {soilTemp.toFixed(1)}°C
                </div>
              </div>
            </div>

            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md border ${soilTempBadge.cls}`}>
              {soilTempBadge.label}
            </span>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
            <div 
              className="bg-[#8c6747] h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(5, (soilTemp / 50) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2B. FIELD MONITORING CONCLUSION & ACTIONABLE OUTPUT PANEL */}
      {!hasRunFieldCheck ? (
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-dashed border-emerald-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 inline-block">
              {t.fieldConclusionTitle}
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              {t.runFieldCheckBtn}
            </h3>
            <p className="text-xs text-slate-500 max-w-2xl">
              {t.tinkercadBridgeSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              logMonitoringConclusionToHistory(
                { moisture, temp: temperature, humidity, soilTemp },
                'Live Field Check'
              )
            }
            className="self-start md:self-center shrink-0 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t.runFieldCheckBtn}</span>
          </button>
        </div>
      ) : (
        <div className={`rounded-2xl sm:rounded-3xl p-5 sm:p-6 border space-y-4 ${finalVerdict.bg}`}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md ${finalVerdict.badgeCls}`}>
                  {localizeStatus(finalVerdict.badge)}
                </span>
                <span className="text-xs font-bold opacity-80">
                  {t.fieldConclusionTitle}
                </span>
                {lastSavedMonitorId && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-md bg-white text-emerald-800 border border-emerald-300 inline-flex items-center gap-1 tabular-nums">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>{t.savedToHistoryLabel} ({lastSavedMonitorId})</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                {localizeText(finalVerdict.headline)}
              </h3>
              <p className="text-xs sm:text-sm opacity-90 max-w-3xl">
                {localizeText(finalVerdict.summary)}
              </p>
            </div>
          </div>

          {/* 3 Computed Actionable Outputs */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white/95 rounded-2xl p-3.5 border border-slate-200/80 text-slate-900">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">{t.irrigationOutputLabel}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  irrigationConclusion.tone === 'rose'
                    ? 'bg-rose-100 text-rose-700'
                    : irrigationConclusion.tone === 'amber'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {localizeStatus(irrigationConclusion.status)}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{localizeText(irrigationConclusion.detail)}</p>
            </div>

            <div className="bg-white/95 rounded-2xl p-3.5 border border-slate-200/80 text-slate-900">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">{t.diseaseRiskOutputLabel}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  diseaseRisk.tone === 'rose'
                    ? 'bg-rose-100 text-rose-700'
                    : diseaseRisk.tone === 'amber'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {localizeStatus(diseaseRisk.level)}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{localizeText(diseaseRisk.detail)}</p>
            </div>

            <div className="bg-white/95 rounded-2xl p-3.5 border border-slate-200/80 text-slate-900">
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">{t.rootHeatOutputLabel}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded shrink-0 ${
                  heatConclusion.tone === 'amber'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-emerald-100 text-emerald-700'
                }`}>
                  {localizeStatus(heatConclusion.status)}
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{localizeText(heatConclusion.detail)}</p>
            </div>
          </div>
        </div>
      )}

      {/* 2C. EMBEDDED TINKERCAD ARDUINO UNO SIMULATION BRIDGE (Shown & Directly Usable on Smart Farm Monitoring) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-emerald-200/80 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Cpu className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-slate-900">
                  {t.tinkercadBridgeTitle}
                </h3>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center gap-1 ${
                  isTinkercadLoop
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-slate-50 text-slate-600 border border-slate-200'
                }`}>
                  <Radio className={`w-3 h-3 ${isTinkercadLoop ? 'text-emerald-600' : ''}`} />
                  <span>{isTinkercadLoop ? `${localizeText('Live Streaming')} (3.5s)` : localizeText('Arduino UNO Pin A0 / A1 Ready')}</span>
                </span>
                {lastBridgeSync && (
                  <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                    {localizeText('Synced')} {lastBridgeSync}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.tinkercadBridgeSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const nextLoop = !isTinkercadLoop;
                setIsTinkercadLoop(nextLoop);
                if (nextLoop) {
                  void pushSimulatedReading(
                    { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                    'tinkercad',
                    'Tinkercad Live Loop'
                  );
                }
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer ${
                isTinkercadLoop
                  ? 'bg-rose-600 hover:bg-rose-700 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-700 text-white'
              }`}
            >
              {isTinkercadLoop ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isTinkercadLoop ? t.stopLiveLoop : t.startLiveLoop}</span>
            </button>

            <button
              type="button"
              onClick={onOpenTinkercad}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
              <span>{t.openTinkercadBridge}</span>
            </button>
          </div>
        </div>

        {/* Preset Scenario Buttons + Live ADC Readouts */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-bold text-slate-500 mr-1">{ui.quickFieldScenarios}:</span>
            <button
              type="button"
              onClick={() =>
                void pushSimulatedReading(
                  { moisture: 20, temp: 37.5, humidity: 31, soilTemp: 31.4 },
                  'tinkercad',
                  'Tinkercad Preset: Dry Heat Stress'
                )
              }
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 cursor-pointer"
            >
              {ui.presetDryHeat}
            </button>
            <button
              type="button"
              onClick={() =>
                void pushSimulatedReading(
                  { moisture: 54, temp: 24.5, humidity: 86, soilTemp: 22.0 },
                  'tinkercad',
                  'Tinkercad Preset: High Fungal Risk'
                )
              }
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 cursor-pointer"
            >
              {ui.presetFungalRisk}
            </button>
            <button
              type="button"
              onClick={() =>
                void pushSimulatedReading(
                  { moisture: 74, temp: 26.0, humidity: 70, soilTemp: 22.5 },
                  'tinkercad',
                  'Tinkercad Preset: Over-Watered'
                )
              }
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 cursor-pointer"
            >
              {ui.presetOverWatered}
            </button>
            <button
              type="button"
              onClick={() =>
                void pushSimulatedReading(
                  { moisture: 48, temp: 28.0, humidity: 58, soilTemp: 23.5 },
                  'tinkercad',
                  'Tinkercad Preset: Optimal Field'
                )
              }
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-pointer"
            >
              {ui.presetOptimal}
            </button>
          </div>

          <button
            type="button"
            disabled={isSyncingSim}
            onClick={() =>
              void pushSimulatedReading(
                { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                'tinkercad',
                'Tinkercad Bridge Push'
              )
            }
            className="px-3.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isSyncingSim ? ui.sendingBtn : t.pushToDashboard}</span>
          </button>
        </div>

        {/* Tinkercad Virtual Potentiometer / Sensor Pin Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex justify-between font-semibold mb-1.5">
              <span className="text-slate-700">{t.soilMoisture} (A0)</span>
              <span className="font-extrabold text-emerald-700 tabular-nums">{simMoisture}%</span>
            </div>
            <input
              type="range"
              min={5}
              max={95}
              value={simMoisture}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSimMoisture(v);
                void pushSimulatedReading({ moisture: v, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp }, 'tinkercad');
              }}
              onMouseUp={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              onTouchEnd={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 tabular-nums">
              <span>ADC: {Math.round(simMoisture * 8.76)}</span>
              <span>{localizeText('Dry')} &lt;30%</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex justify-between font-semibold mb-1.5">
              <span className="text-slate-700">{t.temperature} (A1)</span>
              <span className="font-extrabold text-rose-600 tabular-nums">{simTemp.toFixed(1)}°C</span>
            </div>
            <input
              type="range"
              min={10}
              max={48}
              step={0.5}
              value={simTemp}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSimTemp(v);
                void pushSimulatedReading({ moisture: simMoisture, temp: v, humidity: simHumidity, soilTemp: simSoilTemp }, 'tinkercad');
              }}
              onMouseUp={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              onTouchEnd={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              className="w-full accent-rose-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 tabular-nums">
              <span>TMP36: {((simTemp * 0.01) + 0.5).toFixed(2)}V</span>
              <span>{ui.heatAlertBadge} &gt;35°C</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex justify-between font-semibold mb-1.5">
              <span className="text-slate-700">{t.humidity} (DHT11)</span>
              <span className="font-extrabold text-blue-600 tabular-nums">{simHumidity}%</span>
            </div>
            <input
              type="range"
              min={15}
              max={98}
              value={simHumidity}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSimHumidity(v);
                void pushSimulatedReading({ moisture: simMoisture, temp: simTemp, humidity: v, soilTemp: simSoilTemp }, 'tinkercad');
              }}
              onMouseUp={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              onTouchEnd={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              className="w-full accent-blue-500 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1 tabular-nums">
              <span>Digital D2</span>
              <span>{localizeText('Fungal')} &gt;78%</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <div className="flex justify-between font-semibold mb-1.5">
              <span className="text-slate-700">{t.soilTemperature}</span>
              <span className="font-extrabold text-amber-700 tabular-nums">{simSoilTemp.toFixed(1)}°C</span>
            </div>
            <input
              type="range"
              min={10}
              max={40}
              step={0.5}
              value={simSoilTemp}
              onChange={(e) => {
                const v = Number(e.target.value);
                setSimSoilTemp(v);
                void pushSimulatedReading({ moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: v }, 'tinkercad');
              }}
              onMouseUp={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              onTouchEnd={() =>
                logMonitoringConclusionToHistory(
                  { moisture: simMoisture, temp: simTemp, humidity: simHumidity, soilTemp: simSoilTemp },
                  'Tinkercad Sensor Adjustment'
                )
              }
              className="w-full accent-amber-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-1">
              <span>DS18B20</span>
              <span>{localizeText('Root Zone')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. MIDDLE ROW: TWO CHARTS (exact visual layout matching reference) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Chart: Moisture Trend (Last 24 Hours) */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between pb-4">
            <h3 className="text-base font-bold text-slate-900">
              {t.moistureTrend}
            </h3>

            <div className="relative">
              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 py-1.5 pl-3 pr-7 rounded-xl outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="Last 24 Hours">{ui.last24Hours}</option>
                <option value="Last 12 Hours">{ui.last12Hours}</option>
                <option value="Last 6 Hours">{ui.last6Hours}</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* SVG Area Chart matching reference */}
          <div className="relative w-full h-64 pt-2">
            <svg 
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 140"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="moistureGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="20" y1="20" x2="630" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="20" y1="45" x2="630" y2="45" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="20" y1="70" x2="630" y2="70" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="20" y1="95" x2="630" y2="95" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="20" y1="120" x2="630" y2="120" stroke="#e2e8f0" strokeWidth="1" />

              {/* Y-Axis Labels */}
              <text x="2" y="24" className="text-[10px] fill-slate-400 font-medium">100</text>
              <text x="8" y="49" className="text-[10px] fill-slate-400 font-medium">80</text>
              <text x="8" y="74" className="text-[10px] fill-slate-400 font-medium">60</text>
              <text x="8" y="99" className="text-[10px] fill-slate-400 font-medium">40</text>
              <text x="8" y="123" className="text-[10px] fill-slate-400 font-medium">0</text>

              {/* Red Dashed Threshold Line (30%) matching reference */}
              <line 
                x1="20" 
                y1="82" 
                x2="570" 
                y2="82" 
                stroke="#ef4444" 
                strokeWidth="1.75" 
                strokeDasharray="4 4" 
              />
              <text x="575" y="85" className="text-[10px] fill-rose-600 font-bold">
                {t.threshold}
              </text>

              {/* Area fill */}
              <path d={moistureAreaPath} fill="url(#moistureGrad)" />

              {/* Smooth line */}
              <path 
                d={moistureSvgPath} 
                fill="none" 
                stroke="#16a34a" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
              />

              {/* Data points */}
              {moisturePoints.map((pt, i) => (
                <g key={i}>
                  <circle 
                    cx={pt.x} 
                    cy={pt.y} 
                    r={hoveredMoistureIndex === i ? "5.5" : "3.5"} 
                    className="fill-emerald-600 stroke-white stroke-2 cursor-pointer transition-all"
                    onMouseEnter={() => setHoveredMoistureIndex(i)}
                    onMouseLeave={() => setHoveredMoistureIndex(null)}
                  />
                  {hoveredMoistureIndex === i && (
                    <g>
                      <rect 
                        x={pt.x - 30} 
                        y={pt.y - 28} 
                        width="60" 
                        height="20" 
                        rx="4" 
                        fill="#062419" 
                      />
                      <text 
                        x={pt.x} 
                        y={pt.y - 14} 
                        fill="#ffffff" 
                        fontSize="9" 
                        textAnchor="middle" 
                        fontWeight="bold"
                      >
                        {pt.val}%
                      </text>
                    </g>
                  )}
                </g>
              ))}

              {/* X-Axis labels matching reference */}
              <text x="20" y="136" className="text-[10px] fill-slate-400 font-medium">12 AM</text>
              <text x="130" y="136" className="text-[10px] fill-slate-400 font-medium">4 AM</text>
              <text x="240" y="136" className="text-[10px] fill-slate-400 font-medium">8 AM</text>
              <text x="350" y="136" className="text-[10px] fill-slate-400 font-medium">12 PM</text>
              <text x="460" y="136" className="text-[10px] fill-slate-400 font-medium">4 PM</text>
              <text x="570" y="136" className="text-[10px] fill-slate-400 font-medium">8 PM</text>
            </svg>
          </div>
          <div className="text-[11px] text-slate-400 font-medium mt-2 pl-2">
            {ui.moistureUnitLabel}
          </div>
        </div>

        {/* Right Chart: Temperature & Humidity Trend */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between pb-3">
            <h3 className="text-base font-bold text-slate-900">
              {t.tempHumidityTrend}
            </h3>

            <div className="relative">
              <select
                value={tempTimeRange}
                onChange={(e) => setTempTimeRange(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 py-1.5 pl-3 pr-7 rounded-xl outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="Last 24 Hours">{ui.last24Hours}</option>
                <option value="Last 12 Hours">{ui.last12Hours}</option>
                <option value="Last 6 Hours">{ui.last6Hours}</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          <div className="flex items-center justify-end gap-5 text-xs pb-1 pr-2">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
              <span className="text-slate-600 font-medium">{ui.tempUnitLabel}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
              <span className="text-slate-600 font-medium">{ui.humidityUnitLabel}</span>
            </div>
          </div>

          {/* SVG Dual-Line Chart */}
          <div className="relative w-full h-64 pt-2">
            <svg 
              className="w-full h-full overflow-visible"
              viewBox="0 0 650 140"
              preserveAspectRatio="none"
            >
              {/* Grid Lines */}
              <line x1="30" y1="20" x2="620" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="45" x2="620" y2="45" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="70" x2="620" y2="70" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="95" x2="620" y2="95" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="120" x2="620" y2="120" stroke="#e2e8f0" strokeWidth="1" />

              {/* Left Y-axis (Temperature: 0 to 50) */}
              <text x="12" y="24" className="text-[10px] fill-slate-400 font-medium">50</text>
              <text x="12" y="49" className="text-[10px] fill-slate-400 font-medium">40</text>
              <text x="12" y="74" className="text-[10px] fill-slate-400 font-medium">30</text>
              <text x="12" y="99" className="text-[10px] fill-slate-400 font-medium">20</text>
              <text x="12" y="112" className="text-[10px] fill-slate-400 font-medium">10</text>
              <text x="16" y="123" className="text-[10px] fill-slate-400 font-medium">0</text>

              {/* Right Y-axis (Humidity: 0 to 100) */}
              <text x="625" y="24" className="text-[10px] fill-slate-400 font-medium">100</text>
              <text x="625" y="49" className="text-[10px] fill-slate-400 font-medium">80</text>
              <text x="625" y="74" className="text-[10px] fill-slate-400 font-medium">60</text>
              <text x="625" y="99" className="text-[10px] fill-slate-400 font-medium">40</text>
              <text x="625" y="112" className="text-[10px] fill-slate-400 font-medium">20</text>
              <text x="625" y="123" className="text-[10px] fill-slate-400 font-medium">0</text>

              {/* Orange Line: Temperature */}
              <path 
                d={tempHumPoints.reduce((acc, curr, idx, arr) => {
                  // Temp mapping 0-50 to y 120-20
                  const y = 120 - (curr.temp / 50) * 100;
                  if (idx === 0) return `M ${curr.x} ${y}`;
                  const prev = arr[idx - 1];
                  const prevY = 120 - (prev.temp / 50) * 100;
                  const cpx = prev.x + (curr.x - prev.x) / 2;
                  return `${acc} C ${cpx} ${prevY}, ${cpx} ${y}, ${curr.x} ${y}`;
                }, '')}
                fill="none" 
                stroke="#f59e0b" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
              />

              {/* Blue Line: Humidity */}
              <path 
                d={tempHumPoints.reduce((acc, curr, idx, arr) => {
                  // Humidity mapping 0-100 to y 120-20
                  const y = 120 - (curr.hum / 100) * 100;
                  if (idx === 0) return `M ${curr.x} ${y}`;
                  const prev = arr[idx - 1];
                  const prevY = 120 - (prev.hum / 100) * 100;
                  const cpx = prev.x + (curr.x - prev.x) / 2;
                  return `${acc} C ${cpx} ${prevY}, ${cpx} ${y}, ${curr.x} ${y}`;
                }, '')}
                fill="none" 
                stroke="#0284c7" 
                strokeWidth="2.5" 
                strokeLinecap="round" 
              />

              {/* Data points */}
              {tempHumPoints.map((pt, i) => {
                const tempY = 120 - (pt.temp / 50) * 100;
                const humY = 120 - (pt.hum / 100) * 100;
                return (
                  <g key={i}>
                    <circle cx={pt.x} cy={tempY} r="3.5" className="fill-amber-500 stroke-white stroke-2" />
                    <circle cx={pt.x} cy={humY} r="3.5" className="fill-sky-500 stroke-white stroke-2" />
                  </g>
                );
              })}

              {/* X-axis labels */}
              <text x="35" y="136" className="text-[10px] fill-slate-400 font-medium">12 AM</text>
              <text x="145" y="136" className="text-[10px] fill-slate-400 font-medium">4 AM</text>
              <text x="255" y="136" className="text-[10px] fill-slate-400 font-medium">8 AM</text>
              <text x="365" y="136" className="text-[10px] fill-slate-400 font-medium">12 PM</text>
              <text x="475" y="136" className="text-[10px] fill-slate-400 font-medium">4 PM</text>
              <text x="585" y="136" className="text-[10px] fill-slate-400 font-medium">8 PM</text>
            </svg>
          </div>
          <div className="flex justify-between text-[11px] text-slate-400 font-medium mt-2 pl-2 pr-2">
            <span>{ui.tempUnitLabel}</span>
            <span>{ui.humidityUnitLabel}</span>
          </div>
        </div>
      </div>

      {/* 4. BOTTOM ROW 1: FIELD SENSOR DIAGNOSTICS & RECENT ALERTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Field Sensor Diagnostics (Spans 7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-600" />
                <span>{t.fieldDiagnostics}</span>
              </h3>
              <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                {ui.nodeOnlineLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <Droplet className="w-5 h-5 fill-blue-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">{t.soilMoisture} (A0)</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${moisture < 30 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {moisture < 30 ? t.low : t.optimal}
                    </span>
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
                    {moisture}%
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-0.5">
                    {ui.optimalTargetVwc}
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-100 flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500">{ui.canopyZoneLabel} (A1)</span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${tempBadge.cls}`}>
                      {tempBadge.label}
                    </span>
                  </div>
                  <div className="text-lg font-black text-slate-900 mt-0.5 tabular-nums">
                    {temperature.toFixed(1)}°C
                  </div>
                  <p className="text-[10.5px] text-slate-500 mt-0.5 tabular-nums">
                    {t.soilTemperature}: {soilTemp.toFixed(1)}°C
                  </p>
                </div>
              </div>
            </div>

            {/* Interactive Offline Arduino UNO Pinout & Sensor Schematic */}
            <ArduinoWiringVisual
              moisture={moisture}
              temp={temperature}
              humidity={humidity}
              title={ui.arduinoWiringTitle}
              labels={{
                moistureNode: `${t.soilMoisture} (A0)`,
                tempNode: `${t.temperature} (A1)`,
                humidityNode: `${t.humidity} (D2)`,
                relayNode: `${localizeText('Alert Relay')} (D13)`,
                pumpOn: `HIGH · ${localizeText('PUMP ON')}`,
                standby: `LOW · ${localizeText('STANDBY')}`,
              }}
            />

            {/* Hardware Node Telemetry specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 text-center">
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-medium">{ui.mcuController}</span>
                <span className="text-xs font-bold text-slate-800">Arduino UNO R3</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-medium">{ui.adcResolution}</span>
                <span className="text-xs font-bold text-slate-800 tabular-nums">10-Bit (1024)</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-medium">{ui.samplingRate}</span>
                <span className="text-xs font-bold text-slate-800 tabular-nums">3.0s</span>
              </div>
              <div className="p-2 bg-slate-50 rounded-xl">
                <span className="text-[10px] text-slate-400 block font-medium">{ui.telemetryProtocol}</span>
                <span className="text-xs font-bold text-slate-800">Serial JSON</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <span className="text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{ui.sensorsCalibratedNote}</span>
            </span>
            <button
              onClick={onOpenTinkercad}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800 hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>{ui.launchCircuitBridge}</span>
              <span>→</span>
            </button>
          </div>
        </div>

        {/* Right: Recent Alerts (Spans 5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {t.recentAlerts}
              </h3>
              <button
                onClick={() => setIsAlertsModalOpen(true)}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                {t.viewAll}
              </button>
            </div>

            <div className="mt-3 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-rose-50 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                  </div>
                  <span className="text-slate-800 font-medium">
                    {localizeMonitoringAlert('moisture_low', currentLang, `${moisture}%`)}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">10m</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  </div>
                  <span className="text-slate-800 font-medium">
                    {localizeMonitoringAlert('temp_high', currentLang, `${temperature.toFixed(1)}°C`)}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">1h</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-teal-50 flex items-center justify-center shrink-0">
                    <Info className="w-3.5 h-3.5 text-teal-600" />
                  </div>
                  <span className="text-slate-800 font-medium">
                    {localizeMonitoringAlert('calibration', currentLang)}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0 tabular-nums">3h</span>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs py-1">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-6 h-6 rounded-lg bg-emerald-50 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-slate-800 font-medium">
                    {localizeMonitoringAlert('online', currentLang)}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{ui.liveBadge}</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 font-medium">
              {ui.nodeOnlineLabel}
            </span>
            <button
              onClick={onOpenTinkercad}
              className="text-xs text-emerald-600 font-semibold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{ui.testCircuitBtn}</span>
              <ExternalLink className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* 5. BOTTOM ROW 2: LIVE FIELD SENSOR ZONES VISUAL, LATEST READINGS & RECOMMENDATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Offline Live Field Sensor Zones Diagram - Spans 4 cols */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 flex flex-col justify-between">
          <h3 className="text-sm font-bold text-slate-900 mb-3">
            {t.liveFieldView}
          </h3>

          <FieldSensorZoneDiagram
            moisture={moisture}
            temp={temperature}
            humidity={humidity}
            soilTemp={soilTemp}
            labels={{
              title: ui.fieldZoneDiagramTitle,
              canopyTemp: ui.canopyZoneLabel,
              ambientHumidity: ui.ambientHumidityLabel,
              rootMoisture: ui.rootZoneMoistureLabel,
              soilTemp: ui.rootZoneTempLabel,
              fungalRiskHigh: ui.highRiskBadge,
              fungalRiskSafe: t.normal,
              irrigationNeeded: localizeStatus('Irrigate Immediately'),
              moistureOptimal: t.optimal,
              sensorProbe: 'IOT-01',
            }}
          />
        </div>

        {/* Middle: Latest Readings Table - Spans 4 cols */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                {t.latestReadings}
              </h3>
              <button
                onClick={() => setIsHistoryModalOpen(true)}
                className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 cursor-pointer"
              >
                {t.viewHistory}
              </button>
            </div>

            <div className="overflow-x-auto mt-2">
              <table className="w-full text-xs text-left tabular-nums">
                <thead>
                  <tr className="text-slate-400 font-medium border-b border-slate-100">
                    <th className="py-2 font-semibold">{ui.colTime}</th>
                    <th className="py-2 font-semibold">{ui.colMoisture}</th>
                    <th className="py-2 font-semibold">{ui.colTemp}</th>
                    <th className="py-2 font-semibold">{ui.colHumidity}</th>
                    <th className="py-2 font-semibold text-center">{ui.colStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {latestReadings.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/70 transition">
                      <td className="py-2.5 font-medium text-slate-700">{row.time}</td>
                      <td className="py-2.5 font-bold text-slate-900">{row.moisture}</td>
                      <td className="py-2.5 text-slate-700">{row.temp}</td>
                      <td className="py-2.5 text-slate-700">{row.humidity}</td>
                      <td className="py-2.5 text-center">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            row.status === 'Optimal'
                              ? 'bg-emerald-100 text-emerald-800'
                              : row.status === 'Normal'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {localizeStatus(row.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 text-[11px] text-slate-400 text-right">
            {ui.syncedWithArduino}
          </div>
        </div>

        {/* Right: Rule-Based Agronomic Recommendations - Spans 4 cols */}
        <div className="lg:col-span-4 bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <ClipboardCheck className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                {t.aiRecommendations}
              </h3>
            </div>

            <div className="mt-3 space-y-2 text-xs">
              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                irrigationConclusion.tone === 'rose'
                  ? 'bg-rose-50/80 border-rose-100 text-rose-950'
                  : irrigationConclusion.tone === 'amber'
                    ? 'bg-amber-50/80 border-amber-100 text-amber-950'
                    : 'bg-emerald-50/80 border-emerald-100 text-emerald-950'
              }`}>
                {irrigationConclusion.tone === 'emerald' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${irrigationConclusion.tone === 'rose' ? 'text-rose-600' : 'text-amber-600'}`} />
                )}
                <span className="font-medium text-[11.5px] leading-snug">
                  <strong>{localizeStatus(irrigationConclusion.status)}:</strong> {localizeText(irrigationConclusion.detail)}
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                diseaseRisk.tone === 'rose'
                  ? 'bg-rose-50/80 border-rose-100 text-rose-950'
                  : diseaseRisk.tone === 'amber'
                    ? 'bg-amber-50/80 border-amber-100 text-amber-950'
                    : 'bg-emerald-50/80 border-emerald-100 text-emerald-950'
              }`}>
                {diseaseRisk.tone === 'emerald' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${diseaseRisk.tone === 'rose' ? 'text-rose-600' : 'text-amber-600'}`} />
                )}
                <span className="font-medium text-[11.5px] leading-snug">
                  <strong>{localizeStatus(diseaseRisk.level)}:</strong> {localizeText(diseaseRisk.detail)}
                </span>
              </div>

              <div className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                heatConclusion.tone === 'amber'
                  ? 'bg-amber-50/80 border-amber-100 text-amber-950'
                  : 'bg-sky-50/80 border-sky-100 text-sky-950'
              }`}>
                <Info className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${heatConclusion.tone === 'amber' ? 'text-amber-600' : 'text-sky-600'}`} />
                <span className="font-medium text-[11.5px] leading-snug">
                  <strong>{localizeStatus(heatConclusion.status)}:</strong> {localizeText(heatConclusion.detail)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">{ui.appShortTitle}</span>
            <button
              onClick={() => onNavigateToTab('leaf-disease')}
              className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{ui.scanLeafDiseaseCta}</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>

      {/* History Modal */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{ui.histTelemetryLog}</h3>
                <p className="text-xs text-slate-500">{ui.tinkercadSubtitle}</p>
              </div>
              <button
                onClick={() => setIsHistoryModalOpen(false)}
                aria-label={ui.closeBtn}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="my-4 max-h-80 overflow-y-auto">
              <table className="w-full text-xs text-left tabular-nums">
                <thead className="bg-slate-50 sticky top-0">
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="p-2.5">{ui.colTime}</th>
                    <th className="p-2.5">{ui.colMoisture}</th>
                    <th className="p-2.5">{ui.colTemp}</th>
                    <th className="p-2.5">{ui.colHumidity}</th>
                    <th className="p-2.5">{ui.colSoilTemp}</th>
                    <th className="p-2.5">{ui.colStatus}</th>
                    <th className="p-2.5">{ui.colSource}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {latestReadings.map((r, i) => (
                    <tr key={i} className="hover:bg-slate-50">
                      <td className="p-2.5 font-semibold text-slate-800">{r.time}</td>
                      <td className="p-2.5 text-slate-900 font-bold">{r.moisture}</td>
                      <td className="p-2.5 text-slate-700">{r.temp}°C</td>
                      <td className="p-2.5 text-slate-700">{r.humidity}</td>
                      <td className="p-2.5 text-slate-700">{r.soilTemp}°C</td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${r.status === 'Optimal' ? 'bg-emerald-100 text-emerald-800' : r.status === 'Normal' ? 'bg-blue-50 text-blue-700' : 'bg-amber-100 text-amber-800'}`}>
                          {localizeStatus(r.status)}
                        </span>
                      </td>
                      <td className="p-2.5 text-slate-400 font-mono text-[10px]">{r.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-200">
              <span className="text-xs text-slate-500 tabular-nums">{latestReadings.length}</span>
              <button
                onClick={() => {
                  const csv = latestReadings.map(r => `${r.time},${r.moisture},${r.temp},${r.humidity},${localizeStatus(r.status)}`).join('\n');
                  const blob = new Blob([`${ui.colTime},${ui.colMoisture},${ui.colTemp},${ui.colHumidity},${ui.colStatus}\n${csv}`], { type: 'text/csv' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `plant-health-guard-telemetry-${Date.now()}.csv`;
                  a.click();
                }}
                className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-semibold hover:bg-emerald-700 transition cursor-pointer"
              >
                {ui.exportCsvData}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Alerts Modal */}
      {isAlertsModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200">
              <h3 className="text-lg font-bold text-slate-900">{ui.allSystemAlerts}</h3>
              <button
                onClick={() => setIsAlertsModalOpen(false)}
                aria-label={ui.closeBtn}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="my-4 space-y-3 text-xs">
              <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-950">
                <div className="flex items-center justify-between font-bold">
                  <span>{localizeMonitoringAlert('moisture_low', currentLang, `${moisture}%`)}</span>
                  <span className="text-[10px] text-rose-700 tabular-nums">10m</span>
                </div>
                <p className="mt-1 text-slate-700">{localizeText(irrigationConclusion.detail)}</p>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950">
                <div className="flex items-center justify-between font-bold">
                  <span>{localizeMonitoringAlert('temp_high', currentLang, `${temperature.toFixed(1)}°C`)}</span>
                  <span className="text-[10px] text-amber-700 tabular-nums">1h</span>
                </div>
                <p className="mt-1 text-slate-700">{localizeText(heatConclusion.detail)}</p>
              </div>

              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                <div className="flex items-center justify-between font-bold">
                  <span>{localizeMonitoringAlert('calibration', currentLang)}</span>
                  <span className="text-[10px] text-emerald-700 tabular-nums">3h</span>
                </div>
                <p className="mt-1 text-slate-700">{ui.sensorsCalibratedNote}</p>
              </div>
            </div>

            <div className="text-right">
              <button
                onClick={() => setIsAlertsModalOpen(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {ui.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
