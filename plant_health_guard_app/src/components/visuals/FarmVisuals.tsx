import React from 'react';

interface FarmHeroBackdropProps {
  className?: string;
}

export const FarmHeroBackdrop: React.FC<FarmHeroBackdropProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 1200 420"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    <defs>
      <linearGradient id="phg-hero-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#052e20" />
        <stop offset="52%" stopColor="#0a4430" />
        <stop offset="100%" stopColor="#0f5c3e" />
      </linearGradient>
      <radialGradient id="phg-hero-glow" cx="78%" cy="22%" r="55%">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="phg-contour" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.06" />
        <stop offset="50%" stopColor="#6ee7b7" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.05" />
      </linearGradient>
    </defs>

    <rect width="1200" height="420" fill="url(#phg-hero-bg)" />
    <rect width="1200" height="420" fill="url(#phg-hero-glow)" />

    {/* Topographic agricultural field contours */}
    <path
      d="M-40 310 C180 250, 360 355, 620 285 C860 220, 1020 290, 1240 235"
      fill="none"
      stroke="url(#phg-contour)"
      strokeWidth="1.5"
    />
    <path
      d="M-40 345 C210 290, 395 385, 650 320 C890 258, 1045 322, 1240 272"
      fill="none"
      stroke="url(#phg-contour)"
      strokeWidth="1.25"
    />
    <path
      d="M-40 380 C240 330, 430 412, 680 355 C920 298, 1070 354, 1240 312"
      fill="none"
      stroke="url(#phg-contour)"
      strokeWidth="1"
    />

    {/* Botanical leaf vein motif on right */}
    <g transform="translate(880, 38)" opacity="0.16" stroke="#a7f3d0" fill="none">
      <path d="M180 12 C90 42, 26 126, 20 258 C126 244, 212 174, 244 74 C252 48, 224 18, 180 12 Z" strokeWidth="2" />
      <path d="M22 256 C86 184, 146 112, 198 30" strokeWidth="2" />
      <path d="M62 212 L128 196" strokeWidth="1.4" />
      <path d="M96 172 L172 152" strokeWidth="1.4" />
      <path d="M130 128 L204 108" strokeWidth="1.4" />
      <path d="M96 172 L78 112" strokeWidth="1.4" />
      <path d="M130 128 L116 74" strokeWidth="1.4" />
    </g>

    {/* Subtle precision grid points */}
    <g fill="#6ee7b7" opacity="0.14">
      <circle cx="84" cy="64" r="2" />
      <circle cx="144" cy="64" r="2" />
      <circle cx="204" cy="64" r="2" />
      <circle cx="84" cy="124" r="2" />
      <circle cx="144" cy="124" r="2" />
      <circle cx="760" cy="84" r="2" />
      <circle cx="820" cy="84" r="2" />
      <circle cx="760" cy="144" r="2" />
    </g>
  </svg>
);

export interface FieldSensorZoneLabels {
  title: string;
  canopyTemp: string;
  ambientHumidity: string;
  rootMoisture: string;
  soilTemp: string;
  fungalRiskHigh: string;
  fungalRiskSafe: string;
  irrigationNeeded: string;
  moistureOptimal: string;
  sensorProbe: string;
}

interface FieldSensorZoneDiagramProps {
  moisture: number;
  temp: number;
  humidity: number;
  soilTemp: number;
  labels: FieldSensorZoneLabels;
}

export const FieldSensorZoneDiagram: React.FC<FieldSensorZoneDiagramProps> = ({
  moisture,
  temp,
  humidity,
  soilTemp,
  labels,
}) => {
  const clampedMoisture = Math.max(0, Math.min(100, Number.isFinite(moisture) ? moisture : 0));
  const waterHeight = Math.round((clampedMoisture / 100) * 110);
  const waterY = 278 - waterHeight;
  const isFungalHigh = humidity >= 78;
  const isDry = clampedMoisture < 35;
  const isWet = clampedMoisture > 78;

  const moistureFill = isDry ? '#f59e0b' : isWet ? '#2563eb' : '#10b981';

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3">
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {labels.title}
        </span>
        <span
          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
            isFungalHigh
              ? 'bg-amber-100 text-amber-800 border border-amber-200'
              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}
        >
          {isFungalHigh ? labels.fungalRiskHigh : labels.fungalRiskSafe}
        </span>
      </div>

      <svg
        viewBox="0 0 640 300"
        className="w-full h-auto rounded-lg border border-slate-200/80 bg-white"
        role="img"
        aria-label={labels.title}
      >
        <defs>
          <linearGradient id="phg-sky" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#eff6ff" />
            <stop offset="100%" stopColor="#f0fdf4" />
          </linearGradient>
          <linearGradient id="phg-soil" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#784b2a" />
            <stop offset="100%" stopColor="#452715" />
          </linearGradient>
          <linearGradient id="phg-water" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={moistureFill} stopOpacity="0.45" />
            <stop offset="100%" stopColor={moistureFill} stopOpacity="0.72" />
          </linearGradient>
        </defs>

        {/* Sky & Canopy Layer */}
        <rect x="0" y="0" width="640" height="162" fill="url(#phg-sky)" />

        {/* Subtle humidity droplets when humid */}
        {humidity >= 60 && (
          <g fill="#38bdf8" opacity={isFungalHigh ? 0.55 : 0.25}>
            <circle cx="96" cy="48" r="3" />
            <circle cx="130" cy="70" r="2.5" />
            <circle cx="164" cy="42" r="3" />
            <circle cx="496" cy="54" r="3" />
            <circle cx="534" cy="76" r="2.5" />
            <circle cx="566" cy="44" r="3" />
          </g>
        )}

        {/* Sun thermal indicator */}
        <circle cx="574" cy="44" r="20" fill={temp >= 35 ? '#f97316' : '#fbbf24'} opacity="0.22" />
        <circle cx="574" cy="44" r="11" fill={temp >= 35 ? '#ea580c' : '#f59e0b'} />

        {/* Crop Plant Stem & Leaves */}
        <g transform="translate(278, 38)">
          <path d="M42 124 C42 92, 42 54, 42 22" stroke="#15803d" strokeWidth="5" strokeLinecap="round" />
          <path d="M42 94 C14 82, 4 64, 8 48 C28 48, 40 66, 42 84 Z" fill="#16a34a" />
          <path d="M42 82 C70 68, 82 50, 76 34 C56 36, 44 54, 42 74 Z" fill="#22c55e" />
          <path d="M42 54 C18 42, 12 24, 20 12 C34 18, 42 32, 42 48 Z" fill="#22c55e" />
          <path d="M42 46 C64 34, 72 18, 64 8 C50 14, 44 28, 42 42 Z" fill="#15803d" />
        </g>

        {/* Grassline / Soil Surface */}
        <rect x="0" y="156" width="640" height="10" fill="#16a34a" opacity="0.75" />

        {/* Subsurface Soil Profile */}
        <rect x="0" y="166" width="640" height="134" fill="url(#phg-soil)" />

        {/* Dynamic Root Moisture Water-Level Band */}
        <rect x="0" y={waterY} width="640" height={278 - waterY + 22} fill="url(#phg-water)" />
        <line
          x1="0"
          y1={waterY}
          x2="640"
          y2={waterY}
          stroke={moistureFill}
          strokeWidth="2"
          strokeDasharray="6 4"
        />

        {/* Plant Root System */}
        <g stroke="#fde68a" strokeWidth="2" fill="none" opacity="0.8">
          <path d="M320 166 C318 192, 304 214, 286 238" />
          <path d="M320 166 C322 198, 336 222, 358 244" />
          <path d="M320 178 C306 196, 284 204, 266 214" />
          <path d="M320 182 C338 198, 360 206, 376 218" />
          <path d="M320 166 C320 202, 320 232, 318 258" />
        </g>

        {/* Field IoT Sensor Stake */}
        <g transform="translate(414, 108)">
          <rect x="0" y="0" width="28" height="36" rx="5" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <circle cx="14" cy="12" r="3.5" fill="#10b981" />
          <rect x="6" y="22" width="16" height="4" rx="2" fill="#94a3b8" />
          <rect x="9" y="36" width="4" height="108" rx="1.5" fill="#cbd5e1" />
          <rect x="15" y="36" width="4" height="108" rx="1.5" fill="#94a3b8" />
          <text x="36" y="22" fontSize="10.5" fontWeight="700" fill="#0f172a">
            {labels.sensorProbe}
          </text>
        </g>

        {/* Left Top Callout: Canopy Air Temp */}
        <g transform="translate(18, 18)">
          <rect width="176" height="52" rx="8" fill="#ffffff" fillOpacity="0.94" stroke="#cbd5e1" />
          <text x="12" y="20" fontSize="10.5" fontWeight="600" fill="#475569">
            {labels.canopyTemp}
          </text>
          <text x="12" y="40" fontSize="17" fontWeight="800" fill="#0f172a">
            {Number.isFinite(temp) ? temp.toFixed(1) : '0.0'}°C
          </text>
        </g>

        {/* Left Mid Callout: Ambient Humidity */}
        <g transform="translate(18, 82)">
          <rect width="176" height="52" rx="8" fill="#ffffff" fillOpacity="0.94" stroke="#cbd5e1" />
          <text x="12" y="20" fontSize="10.5" fontWeight="600" fill="#475569">
            {labels.ambientHumidity}
          </text>
          <text x="12" y="40" fontSize="17" fontWeight="800" fill={isFungalHigh ? '#b45309' : '#0369a1'}>
            {Number.isFinite(humidity) ? humidity.toFixed(0) : '0'}%
          </text>
        </g>

        {/* Bottom Left Callout: Root Zone Moisture */}
        <g transform="translate(18, 184)">
          <rect width="206" height="62" rx="8" fill="#0f172a" fillOpacity="0.84" stroke="#334155" />
          <text x="12" y="20" fontSize="10.5" fontWeight="600" fill="#cbd5e1">
            {labels.rootMoisture}
          </text>
          <text x="12" y="41" fontSize="17" fontWeight="800" fill="#ffffff">
            {clampedMoisture.toFixed(1)}%
          </text>
          <text x="12" y="55" fontSize="10" fontWeight="600" fill={isDry ? '#fbbf24' : '#6ee7b7'}>
            {isDry ? labels.irrigationNeeded : labels.moistureOptimal}
          </text>
        </g>

        {/* Bottom Right Callout: Soil Temp */}
        <g transform="translate(466, 184)">
          <rect width="156" height="56" rx="8" fill="#0f172a" fillOpacity="0.84" stroke="#334155" />
          <text x="12" y="21" fontSize="10.5" fontWeight="600" fill="#cbd5e1">
            {labels.soilTemp}
          </text>
          <text x="12" y="43" fontSize="17" fontWeight="800" fill="#ffffff">
            {Number.isFinite(soilTemp) ? soilTemp.toFixed(1) : '0.0'}°C
          </text>
        </g>
      </svg>
    </div>
  );
};

export interface ArduinoWiringLabels {
  moistureNode: string;
  tempNode: string;
  humidityNode: string;
  relayNode: string;
  pumpOn: string;
  standby: string;
}

interface ArduinoWiringVisualProps {
  moisture: number;
  temp: number;
  humidity: number;
  title: string;
  labels?: Partial<ArduinoWiringLabels>;
}

export const ArduinoWiringVisual: React.FC<ArduinoWiringVisualProps> = ({
  moisture,
  temp,
  humidity,
  title,
  labels,
}) => {
  const adcMoisture = Math.max(0, Math.min(1023, Math.round((moisture / 100) * 1023)));
  const voltageTmp = Math.max(0, ((temp + 50) / 100)).toFixed(2);
  const pumpAlert = moisture < 35;

  const moistureNode = labels?.moistureNode || 'Soil Moisture (A0)';
  const tempNode = labels?.tempNode || 'TMP36 Temp (A1)';
  const humidityNode = labels?.humidityNode || 'DHT11 Humid (D2)';
  const relayNode = labels?.relayNode || 'Alert Relay (D13)';
  const pumpOn = labels?.pumpOn || 'HIGH · PUMP ON';
  const standby = labels?.standby || 'LOW · STANDBY';

  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          {title}
        </span>
        <span className="text-[11px] font-mono text-slate-500 tabular-nums">
          UNO R3 · A0 / A1 / D2 / D13
        </span>
      </div>

      <svg
        viewBox="0 0 640 210"
        className="w-full h-auto rounded-lg bg-slate-950"
        role="img"
        aria-label={title}
      >
        {/* Arduino UNO Board */}
        <rect x="220" y="30" width="200" height="150" rx="10" fill="#0f766e" stroke="#2dd4bf" strokeWidth="2" />
        <rect x="206" y="54" width="20" height="32" rx="3" fill="#94a3b8" />
        <rect x="206" y="132" width="20" height="22" rx="3" fill="#1e293b" />
        <rect x="284" y="84" width="76" height="42" rx="4" fill="#0f172a" stroke="#475569" />
        <text x="322" y="108" textAnchor="middle" fontSize="11" fontWeight="700" fill="#e2e8f0">
          ATmega328P
        </text>
        <text x="320" y="54" textAnchor="middle" fontSize="12" fontWeight="800" fill="#f0fdfa">
          ARDUINO UNO R3
        </text>

        {/* Pin Labels on Board */}
        <text x="234" y="76" fontSize="10" fontFamily="monospace" fill="#fef08a">A0</text>
        <text x="234" y="136" fontSize="10" fontFamily="monospace" fill="#fdba74">A1</text>
        <text x="404" y="76" textAnchor="end" fontSize="10" fontFamily="monospace" fill="#7dd3fc">D2</text>
        <text x="404" y="136" textAnchor="end" fontSize="10" fontFamily="monospace" fill="#fca5a5">D13</text>

        {/* Left Sensors */}
        {/* Soil Moisture Sensor -> A0 */}
        <rect x="18" y="34" width="154" height="58" rx="8" fill="#1e293b" stroke="#38bdf8" strokeWidth="1.5" />
        <text x="30" y="55" fontSize="10.5" fontWeight="700" fill="#f8fafc">{moistureNode}</text>
        <text x="30" y="76" fontSize="11" fontFamily="monospace" fill="#7dd3fc">
          {moisture.toFixed(1)}% · ADC {adcMoisture}
        </text>
        <path d="M172 64 L220 72" stroke="#fef08a" strokeWidth="2.5" fill="none" />

        {/* TMP36 Temp Sensor -> A1 */}
        <rect x="18" y="114" width="154" height="58" rx="8" fill="#1e293b" stroke="#fb923c" strokeWidth="1.5" />
        <text x="30" y="135" fontSize="10.5" fontWeight="700" fill="#f8fafc">{tempNode}</text>
        <text x="30" y="156" fontSize="11" fontFamily="monospace" fill="#fdba74">
          {temp.toFixed(1)}°C · {voltageTmp}V
        </text>
        <path d="M172 142 L220 132" stroke="#fdba74" strokeWidth="2.5" fill="none" />

        {/* Right Sensors */}
        {/* DHT11 Humidity -> D2 */}
        <rect x="468" y="34" width="154" height="58" rx="8" fill="#1e293b" stroke="#34d399" strokeWidth="1.5" />
        <text x="480" y="55" fontSize="10.5" fontWeight="700" fill="#f8fafc">{humidityNode}</text>
        <text x="480" y="76" fontSize="11" fontFamily="monospace" fill="#6ee7b7">
          RH {humidity.toFixed(0)}%
        </text>
        <path d="M420 72 L468 64" stroke="#7dd3fc" strokeWidth="2.5" fill="none" />

        {/* Pump / Alert LED -> D13 */}
        <rect
          x="468"
          y="114"
          width="154"
          height="58"
          rx="8"
          fill="#1e293b"
          stroke={pumpAlert ? '#f87171' : '#64748b'}
          strokeWidth="1.5"
        />
        <text x="480" y="135" fontSize="10.5" fontWeight="700" fill="#f8fafc">{relayNode}</text>
        <text x="480" y="156" fontSize="10.5" fontFamily="monospace" fill={pumpAlert ? '#fca5a5' : '#94a3b8'}>
          {pumpAlert ? pumpOn : standby}
        </text>
        <path d="M420 132 L468 142" stroke="#fca5a5" strokeWidth="2.5" fill="none" />
      </svg>
    </div>
  );
};

export interface SoilNpkChartLabels {
  title: string;
  low: string;
  optimal: string;
  high: string;
  nitrogen: string;
  phosphorus: string;
  potassium: string;
  organicCarbon: string;
}

interface SoilNpkBalanceChartProps {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  organicCarbon: number;
  labels: SoilNpkChartLabels;
}

export const SoilNpkBalanceChart: React.FC<SoilNpkBalanceChartProps> = ({
  nitrogen,
  phosphorus,
  potassium,
  organicCarbon,
  labels,
}) => {
  const rows = [
    {
      label: labels.nitrogen,
      value: nitrogen,
      unit: 'kg/ha',
      minOpt: 280,
      maxOpt: 560,
      maxScale: 700,
    },
    {
      label: labels.phosphorus,
      value: phosphorus,
      unit: 'kg/ha',
      minOpt: 11,
      maxOpt: 25,
      maxScale: 50,
    },
    {
      label: labels.potassium,
      value: potassium,
      unit: 'kg/ha',
      minOpt: 120,
      maxOpt: 280,
      maxScale: 420,
    },
    {
      label: labels.organicCarbon,
      value: organicCarbon,
      unit: '%',
      minOpt: 0.5,
      maxOpt: 0.75,
      maxScale: 1.5,
    },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h4 className="text-sm font-bold text-slate-800">{labels.title}</h4>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            {labels.low}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            {labels.optimal}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-amber-500" />
            {labels.high}
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {rows.map((row) => {
          const val = Number.isFinite(row.value) ? Math.max(0, row.value) : 0;
          const pct = Math.min(100, (val / row.maxScale) * 100);
          const optLeft = (row.minOpt / row.maxScale) * 100;
          const optWidth = ((row.maxOpt - row.minOpt) / row.maxScale) * 100;
          const isLow = val < row.minOpt;
          const isHigh = val > row.maxOpt;
          const barColor = isLow ? 'bg-rose-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-600';
          const statusLabel = isLow ? labels.low : isHigh ? labels.high : labels.optimal;
          const statusClass = isLow
            ? 'text-rose-700 bg-rose-50 border-rose-200'
            : isHigh
            ? 'text-amber-700 bg-amber-50 border-amber-200'
            : 'text-emerald-700 bg-emerald-50 border-emerald-200';

          return (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700">{row.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    {row.unit === '%' ? val.toFixed(2) : Math.round(val)} {row.unit}
                  </span>
                  <span className={`px-2 py-0.5 rounded-md border text-[10px] font-semibold ${statusClass}`}>
                    {statusLabel}
                  </span>
                </div>
              </div>
              <div className="relative h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200/80">
                {/* ICAR optimal target window */}
                <div
                  className="absolute inset-y-0 bg-emerald-100/90 border-x border-emerald-300/80"
                  style={{ left: `${optLeft}%`, width: `${optWidth}%` }}
                />
                {/* Live value bar */}
                <div
                  className={`relative h-full rounded-full transition-all duration-300 ${barColor}`}
                  style={{ width: `${Math.max(3, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface SoilPhScaleLabels {
  title: string;
  acidic: string;
  ideal: string;
  alkaline: string;
  limeHint: string;
  gypsumHint: string;
}

interface SoilPhScaleDiagramProps {
  ph: number;
  labels: SoilPhScaleLabels;
}

export const SoilPhScaleDiagram: React.FC<SoilPhScaleDiagramProps> = ({ ph, labels }) => {
  const safePh = Number.isFinite(ph) ? Math.max(4.0, Math.min(10.0, ph)) : 7.0;
  const markerX = 28 + ((safePh - 4.0) / 6.0) * 524;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h4 className="text-sm font-bold text-slate-800">{labels.title}</h4>
        <span className="font-mono text-sm font-extrabold text-slate-900 tabular-nums">
          pH {safePh.toFixed(1)}
        </span>
      </div>

      <svg viewBox="0 0 580 112" className="w-full h-auto" role="img" aria-label={labels.title}>
        <defs>
          <linearGradient id="phg-ph-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="30%" stopColor="#f59e0b" />
            <stop offset="48%" stopColor="#10b981" />
            <stop offset="60%" stopColor="#10b981" />
            <stop offset="78%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>

        {/* Ideal band highlight (6.0 to 7.5) */}
        <rect x="202" y="16" width="132" height="58" rx="6" fill="#ecfdf5" stroke="#a7f3d0" />

        {/* Spectrum bar */}
        <rect x="28" y="38" width="524" height="16" rx="8" fill="url(#phg-ph-gradient)" />

        {/* Tick labels */}
        {[4, 5, 6, 7, 8, 9, 10].map((val) => {
          const x = 28 + ((val - 4) / 6) * 524;
          return (
            <g key={val}>
              <line x1={x} y1="56" x2={x} y2="63" stroke="#94a3b8" strokeWidth="1.5" />
              <text x={x} y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#475569">
                {val}.0
              </text>
            </g>
          );
        })}

        {/* Zone captions */}
        <text x="108" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b45309">
          {labels.acidic}
        </text>
        <text x="268" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#047857">
          {labels.ideal} (6.0–7.5)
        </text>
        <text x="448" y="29" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#4338ca">
          {labels.alkaline}
        </text>

        {/* Amendment guidance hints */}
        <text x="28" y="100" fontSize="10" fontWeight="600" fill="#9a3412">
          ← {labels.limeHint}
        </text>
        <text x="552" y="100" textAnchor="end" fontSize="10" fontWeight="600" fill="#3730a3">
          {labels.gypsumHint} →
        </text>

        {/* Live pH Marker */}
        <g transform={`translate(${markerX}, 46)`}>
          <circle r="10" fill="#0f172a" stroke="#ffffff" strokeWidth="3" />
          <polygon points="0,-16 -5,-23 5,-23" fill="#0f172a" />
        </g>
      </svg>
    </div>
  );
};

interface SoilUploadGuideVisualProps {
  title: string;
  step1: string;
  step2: string;
  step3: string;
}

export const SoilUploadGuideVisual: React.FC<SoilUploadGuideVisualProps> = ({
  title,
  step1,
  step2,
  step3,
}) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5">
    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-2.5">
      {title}
    </div>
    <svg viewBox="0 0 600 92" className="w-full h-auto" role="img" aria-label={title}>
      {/* Step 1 */}
      <rect x="4" y="8" width="172" height="76" rx="10" fill="#ffffff" stroke="#cbd5e1" />
      <circle cx="28" cy="34" r="13" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.5" />
      <text x="28" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#047857">1</text>
      <text x="48" y="34" fontSize="11" fontWeight="700" fill="#0f172a">PDF / JPG / CSV</text>
      <text x="16" y="66" fontSize="10.5" fontWeight="600" fill="#475569">{step1}</text>

      {/* Arrow 1 -> 2 */}
      <path d="M182 46 L206 46" stroke="#10b981" strokeWidth="2" />
      <polygon points="208,46 201,42 201,50" fill="#10b981" />

      {/* Step 2 */}
      <rect x="214" y="8" width="172" height="76" rx="10" fill="#ffffff" stroke="#cbd5e1" />
      <circle cx="238" cy="34" r="13" fill="#eff6ff" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="238" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1d4ed8">2</text>
      <text x="258" y="34" fontSize="11" fontWeight="700" fill="#0f172a">Offline OCR + ICAR</text>
      <text x="226" y="66" fontSize="10.5" fontWeight="600" fill="#475569">{step2}</text>

      {/* Arrow 2 -> 3 */}
      <path d="M392 46 L416 46" stroke="#10b981" strokeWidth="2" />
      <polygon points="418,46 411,42 411,50" fill="#10b981" />

      {/* Step 3 */}
      <rect x="424" y="8" width="172" height="76" rx="10" fill="#ffffff" stroke="#cbd5e1" />
      <circle cx="448" cy="34" r="13" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.5" />
      <text x="448" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#b45309">3</text>
      <text x="468" y="34" fontSize="11" fontWeight="700" fill="#0f172a">N · P · K · pH Plan</text>
      <text x="436" y="66" fontSize="10.5" fontWeight="600" fill="#475569">{step3}</text>
    </svg>
  </div>
);
