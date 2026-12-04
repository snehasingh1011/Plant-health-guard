import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Copy, 
  Check, 
  Send, 
  Play, 
  Pause, 
  AlertCircle, 
  Sliders, 
  Code, 
  Info, 
  Wifi, 
  Layers, 
  ExternalLink,
  Zap,
  CheckCircle2
} from 'lucide-react';
import { saveMonitoringTelemetryConclusion } from '../utils/historyStore';
import { useLanguage } from '../i18n/LanguageContext';
import { ArduinoWiringVisual } from './visuals/FarmVisuals';

interface TinkercadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTelemetryUpdated: () => void;
}

export const TinkercadModal: React.FC<TinkercadModalProps> = ({
  isOpen,
  onClose,
  onTelemetryUpdated
}) => {
  const { t, ui, localizeStatus, localizeText } = useLanguage();
  const [simMoisture, setSimMoisture] = useState<number>(28);
  const [simTemp, setSimTemp] = useState<number>(32.5);
  const [simHumidity, setSimHumidity] = useState<number>(62);
  const [simSoilTemp, setSimSoilTemp] = useState<number>(24.1);
  const [activeTab, setActiveTab] = useState<'controls' | 'code' | 'wiring' | 'api'>('controls');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [sendSuccess, setSendSuccess] = useState<boolean>(false);
  const [autoSimulate, setAutoSimulate] = useState<boolean>(false);

  // Auto simulate fluctuations
  useEffect(() => {
    if (!autoSimulate) return;
    const interval = setInterval(async () => {
      const nextMoisture = Math.max(12, Math.min(85, simMoisture + (Math.random() * 4 - 2)));
      const nextTemp = Math.max(18, Math.min(42, simTemp + (Math.random() * 0.8 - 0.4)));
      const nextHum = Math.max(30, Math.min(90, simHumidity + (Math.random() * 2 - 1)));
      const nextSoilTemp = Math.max(15, Math.min(38, nextTemp - 2.5));

      setSimMoisture(Math.round(nextMoisture * 10) / 10);
      setSimTemp(Math.round(nextTemp * 10) / 10);
      setSimHumidity(Math.round(nextHum * 10) / 10);
      setSimSoilTemp(Math.round(nextSoilTemp * 10) / 10);

      try {
        await fetch('/api/iot/telemetry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            moisture: nextMoisture,
            temp: nextTemp,
            humidity: nextHum,
            soilTemp: nextSoilTemp,
            source: 'tinkercad_sim',
          }),
        });
        onTelemetryUpdated();
      } catch (e) {
        console.error(e);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [autoSimulate, simMoisture, simTemp, simHumidity, onTelemetryUpdated]);

  const sendSinglePacket = async () => {
    setIsSending(true);
    try {
      const res = await fetch('/api/iot/telemetry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moisture: simMoisture,
          temp: simTemp,
          humidity: simHumidity,
          soilTemp: simSoilTemp,
          source: 'tinkercad_sim',
        }),
      });
      if (res.ok) {
        saveMonitoringTelemetryConclusion(
          {
            moisture: simMoisture,
            temp: simTemp,
            humidity: simHumidity,
            soilTemp: simSoilTemp,
          },
          'Tinkercad Modal Bridge'
        );
        setSendSuccess(true);
        setTimeout(() => setSendSuccess(false), 2000);
        onTelemetryUpdated();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const arduinoCode = `/*
  ==============================================================
  Plant Health Guard: Deep Learning Based Disease Detection and
  Soil Analytics System — Arduino UNO Tinkercad Simulation Code
  Sensors: Soil Moisture Probe (A0) + TMP36 Temperature (A1)
  ==============================================================
*/

const int SOIL_SENSOR_PIN = A0;   // Analog input for soil probe
const int TEMP_SENSOR_PIN = A1;   // Analog input for TMP36
const int LED_STATUS_PIN = 13;    // Activity LED

void setup() {
  Serial.begin(9600);
  pinMode(LED_STATUS_PIN, OUTPUT);
}

void loop() {
  // Read sensor ADC (0 to 1023)
  int rawMoisture = analogRead(SOIL_SENSOR_PIN);
  int rawTemp = analogRead(TEMP_SENSOR_PIN);

  // Convert raw reading to calibrated %
  // 1023 in Tinkercad potentiometer/probe is dry, 0 is wet
  float moisture = map(rawMoisture, 1023, 0, 0, 100);
  moisture = constrain(moisture, 0, 100);

  // Convert TMP36 reading to Celsius
  float voltage = (rawTemp * 5.0) / 1024.0;
  float temperature = (voltage - 0.5) * 100.0;
  float humidity = 62.0; // Simulated humidity
  float soilTemp = temperature - 2.5;

  digitalWrite(LED_STATUS_PIN, HIGH);
  delay(100);
  digitalWrite(LED_STATUS_PIN, LOW);

  // Serial output for Plant Health Guard Dashboard Telemetry
  Serial.print("{\\"moisture\\":");
  Serial.print(moisture, 1);
  Serial.print(",\\"temp\\":");
  Serial.print(temperature, 1);
  Serial.print(",\\"humidity\\":");
  Serial.print(humidity, 1);
  Serial.print(",\\"soilTemp\\":");
  Serial.print(soilTemp, 1);
  Serial.println("}");

  delay(3000); // Poll every 3 seconds
}`;

  const copyCode = () => {
    navigator.clipboard.writeText(arduinoCode);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/65 z-50 flex items-center justify-center p-3 sm:p-6 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#062419] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white">
                  {ui.tinkercadTitle}
                </h3>
                <span className="text-[10px] bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-md font-mono font-bold">
                  {ui.liveBadge}
                </span>
              </div>
              <p className="text-xs text-emerald-200/80">
                {ui.tinkercadSubtitle}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label={ui.closeBtn}
            className="p-1.5 rounded-xl text-emerald-300 hover:text-white hover:bg-emerald-900/40 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-200 px-6 bg-slate-50 text-xs font-semibold overflow-x-auto">
          <button
            onClick={() => setActiveTab('controls')}
            className={`py-3 px-4 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'controls'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{ui.tinkercadTabSim}</span>
          </button>

          <button
            onClick={() => setActiveTab('code')}
            className={`py-3 px-4 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'code'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>{ui.tinkercadTabCode}</span>
          </button>

          <button
            onClick={() => setActiveTab('wiring')}
            className={`py-3 px-4 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'wiring'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{ui.tinkercadTabWiring}</span>
          </button>

          <button
            onClick={() => setActiveTab('api')}
            className={`py-3 px-4 border-b-2 transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'api'
                ? 'border-emerald-600 text-emerald-700 bg-white'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{ui.tinkercadTabApi}</span>
          </button>
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* TAB 1: INTERACTIVE SIMULATOR */}
          {activeTab === 'controls' && (
            <div className="space-y-6">
              {/* Notice Banner */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{ui.tinkercadNoticeTitle}</p>
                  <p className="text-[11px] text-amber-800/90 mt-0.5">
                    {ui.tinkercadNoticeBody}
                  </p>
                </div>
              </div>

              {/* Sliders Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Moisture Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">{t.soilMoisture} (Pin A0)</span>
                    <span className={`text-base font-extrabold tabular-nums ${simMoisture < 30 ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {simMoisture}% ({simMoisture < 30 ? localizeStatus('Low') : localizeStatus('Optimal')})
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="95"
                    step="0.5"
                    value={simMoisture}
                    onChange={(e) => setSimMoisture(parseFloat(e.target.value))}
                    className="w-full accent-emerald-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                    <span>5% {localizeText('Dry')} (1023 ADC)</span>
                    <span>30% {localizeText('Threshold')}</span>
                    <span>95% {localizeText('Saturated')} (0 ADC)</span>
                  </div>
                </div>

                {/* Temperature Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">{t.temperature} (Pin A1)</span>
                    <span className="text-base font-extrabold text-amber-600 tabular-nums">
                      {simTemp.toFixed(1)}°C
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="45"
                    step="0.1"
                    value={simTemp}
                    onChange={(e) => setSimTemp(parseFloat(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                    <span>15°C</span>
                    <span>32.5°C</span>
                    <span>45°C</span>
                  </div>
                </div>

                {/* Humidity Slider */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">{t.humidity} (%)</span>
                    <span className="text-base font-extrabold text-sky-600 tabular-nums">
                      {simHumidity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="95"
                    step="1"
                    value={simHumidity}
                    onChange={(e) => setSimHumidity(parseFloat(e.target.value))}
                    className="w-full accent-sky-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                    <span>20%</span>
                    <span>62%</span>
                    <span>95%</span>
                  </div>
                </div>

                {/* Soil Temperature */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-700">{t.soilTemperature} (°C)</span>
                    <span className="text-base font-extrabold text-[#8c6747] tabular-nums">
                      {simSoilTemp.toFixed(1)}°C
                    </span>
                  </div>
                  <input
                    type="range"
                    min="15"
                    max="40"
                    step="0.1"
                    value={simSoilTemp}
                    onChange={(e) => setSimSoilTemp(parseFloat(e.target.value))}
                    className="w-full accent-[#8c6747] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 mt-1 tabular-nums">
                    <span>15°C</span>
                    <span>24.1°C</span>
                    <span>40°C</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setAutoSimulate(!autoSimulate)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                      autoSimulate
                        ? 'bg-amber-600 hover:bg-amber-700 text-white'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                    }`}
                  >
                    {autoSimulate ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-white" />
                        <span>{ui.stopLoopBtn}</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-slate-800" />
                        <span>{ui.startLoopBtn}</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  onClick={sendSinglePacket}
                  disabled={isSending}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
                >
                  {sendSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-white" />
                      <span>{ui.packetReceivedBtn}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>{isSending ? ui.sendingBtn : ui.pushValuesBtn}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: ARDUINO C++ SKETCH */}
          {activeTab === 'code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{ui.tinkercadTabCode}</h4>
                  <p className="text-xs text-slate-500">{ui.tinkercadSubtitle}</p>
                </div>
                <button
                  onClick={copyCode}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition cursor-pointer shrink-0"
                >
                  {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopied ? ui.copiedBtn : ui.copyCodeBtn}</span>
                </button>
              </div>

              <pre className="p-4 bg-slate-950 text-emerald-400 font-mono text-xs rounded-2xl overflow-x-auto max-h-96 border border-slate-800 leading-relaxed">
                {arduinoCode}
              </pre>
            </div>
          )}

          {/* TAB 3: CIRCUIT WIRING GUIDE */}
          {activeTab === 'wiring' && (
            <div className="space-y-4 text-xs">
              <h4 className="text-sm font-bold text-slate-900">{ui.tinkercadTabWiring}</h4>

              <ArduinoWiringVisual
                moisture={simMoisture}
                temp={simTemp}
                humidity={simHumidity}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block text-sm">1. {t.soilMoisture} (A0)</span>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
                    <li>VCC → Arduino 5V</li>
                    <li>GND → Arduino GND</li>
                    <li>SIG / OUT → Arduino Pin A0</li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block text-sm">2. {localizeText('TMP36 Temperature Sensor')}</span>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
                    <li>VCC → Arduino 5V</li>
                    <li>Vout → Arduino Pin A1</li>
                    <li>GND → Arduino GND</li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block text-sm">3. {localizeText('DHT11 / Humidity Sensor')}</span>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
                    <li>VCC → Arduino 5V</li>
                    <li>GND → Arduino GND</li>
                    <li>DATA → Arduino Pin D2</li>
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-bold text-slate-900 block text-sm">4. {localizeText('Status Indicator LED')}</span>
                  <ul className="list-disc list-inside mt-2 space-y-1 text-slate-600">
                    <li>(+) → Arduino Pin D13</li>
                    <li>(-) → GND (220Ω)</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: API WEBHOOK BRIDGE */}
          {activeTab === 'api' && (
            <div className="space-y-4 text-xs">
              <h4 className="text-sm font-bold text-slate-900">{localizeText('Serial Bridge / HTTP Webhook Endpoint')}</h4>
              <p className="text-slate-600">
                {ui.tinkercadNoticeBody}
              </p>

              <div className="p-3 bg-slate-900 text-emerald-400 font-mono rounded-xl">
                POST /api/iot/telemetry
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <span className="font-bold text-slate-800">{localizeText('Sample curl command')}:</span>
                <pre className="p-2.5 bg-slate-950 text-slate-200 rounded-lg overflow-x-auto">
{`curl -X POST http://localhost:3000/api/iot/telemetry \\
  -H "Content-Type: application/json" \\
  -d '{"moisture": 28, "temp": 32.5, "humidity": 62, "soilTemp": 24.1, "source": "tinkercad_sim"}'`}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 font-medium truncate">
            {ui.tinkercadFooter}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold rounded-xl transition cursor-pointer shrink-0"
          >
            {ui.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
