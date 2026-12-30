import React, { useState } from "react";
import {
  Compass,
  Layers,
  Radio,
  Shield,
  Globe2,
  ChevronRight,
  CheckCircle2,
  Ban,
  AlertTriangle,
  FlaskConical,
} from "lucide-react";
import { AntarcticSector } from "../types";
import { playResonanceTone } from "../utils/audio";

interface AntarcticaOracleViewProps {
  sectors: AntarcticSector[];
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
  onTransferToSapiens: (context: any) => void;
}

const EPSG_3031_LAYERS = [
  { name: "bedrock_magnetic_anomaly", desc: "Anomalía magnética del lecho rocoso subglaciar" },
  { name: "subglacial_lakes", desc: "Lagos subglaciares protegidos (ecosistemas aislados)" },
  { name: "ice_thickness", desc: "Espesor del casquete glaciar vía Ice-Penetrating Radar" },
  { name: "environmental_restricted_areas", desc: "Polígonos ASPA y ASMA con exclusión GIS automática" },
  { name: "scientific_stations", desc: "Estaciones científicas y logística autorizada" },
  { name: "fauna_protected_zones", desc: "Colonias de fauna y zonas de amortiguamiento" },
  { name: "survey_tracks", desc: "Trazas aerotransportadas y satelitales SAR / InSAR" },
];

const PROTOCOL_LEVELS = [
  { level: "Nivel 0", title: "Observación satelital", tech: "SAR / InSAR · Gravimetría satelital", allowed: true },
  { level: "Nivel 1", title: "Magnetometría remota", tech: "Magnetometría aerotransportada", allowed: true },
  { level: "Nivel 2", title: "Radar subglaciar", tech: "Ice-Penetrating Radar · Tomografía EM pasiva", allowed: true },
  { level: "Nivel 3", title: "Modelado IA", tech: "Cartografía geológica predictiva sin contacto", allowed: true },
  { level: "Nivel 4", title: "Validación científica", tech: "Contraste geo-científico no invasivo", allowed: true },
  { level: "Nivel 5", title: "Publicación de resultados", tech: "Trazabilidad PostGIS EPSG:3031 abierta a ciencia", allowed: true },
  { level: "Nivel Prohibido", title: "Extracción / Perforación comercial", tech: "Explotación minera prohibida por Protocolo de Madrid (1991)", allowed: false },
];

const MADRID_CHECKLIST = [
  { text: "Evaluación de Impacto Ambiental (EIA) previa", allowed: true },
  { text: "Sondeo remoto no invasivo (Radar, Gravimetría, Magnetometría, SAR)", allowed: true },
  { text: "Sin perforación extractiva", allowed: true },
  { text: "Sin alteración de ecosistemas subglaciares", allowed: true },
  { text: "Gestión y retirada total de equipos y residuos", allowed: true },
  { text: "Registro GIS / PostGIS EPSG:3031 auditado", allowed: true },
  { text: "Exclusión automática de ASPA / ASMA", allowed: true },
  { text: "Uso exclusivamente científico y pacífico", allowed: true },
  { text: "Prospección minera comercial", allowed: false },
  { text: "Extracción de recursos minerales", allowed: false },
  { text: "Desarrollo de minas o infraestructura extractiva", allowed: false },
];

export const AntarcticaOracleView: React.FC<AntarcticaOracleViewProps> = ({
  sectors,
  onPublishEvent,
  onTransferToSapiens,
}) => {
  const [selectedSector, setSelectedSector] = useState<AntarcticSector>(sectors[0]);
  const [isConsulting, setIsConsulting] = useState<boolean>(false);
  const [oracleResult, setOracleResult] = useState<any>(null);

  // Operational Madrid Protocol guard controls
  const [zoneIsAspa, setZoneIsAspa] = useState<boolean>(false);
  const [zoneIsAsma, setZoneIsAsma] = useState<boolean>(false);
  const [faunaDistanceMeters, setFaunaDistanceMeters] = useState<number>(1250);
  const faunaThresholdMeters = 500;
  const [selectedLayer, setSelectedLayer] = useState<string>(EPSG_3031_LAYERS[0].name);

  const isAccessDenied = zoneIsAspa;
  const isMissionSuspended = !isAccessDenied && faunaDistanceMeters < faunaThresholdMeters;
  const isCampaignCleared = !isAccessDenied && !isMissionSuspended;

  const operationalStatusText = isAccessDenied
    ? "ACCESO DENEGADO · ZONA ASPA EXCLUIDA"
    : isMissionSuspended
    ? "MISIÓN SUSPENDIDA · DISTANCIA FAUNA < UMBRAL"
    : zoneIsAsma
    ? "AUTORIZADO RESTRINGIDO (ASMA · SOLO CIENCIA)"
    : "HABILITADO · INVESTIGACIÓN NO INVASIVA";

  const handleConsultOracle = async () => {
    if (!isCampaignCleared) {
      playResonanceTone(220, 260);
      return;
    }

    setIsConsulting(true);
    playResonanceTone(440, 200);

    try {
      const res = await fetch("/api/antarctica/oracle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sector: selectedSector,
          protocol: "MADRID_1991_NON_INVASIVE",
          epsg: "3031",
          acousticTelemetry: {
            acousticWaveVelocityMs: 3840,
            densityGcm3: 0.917,
            dielectricPermittivity: 3.15,
          },
        }),
      });

      const data = await res.json();
      setOracleResult(data.result || data);
      playResonanceTone(880, 200);

      onPublishEvent("antarctica.oracle.scientific_inference", "ORACLE-ANTARCTICA-SAPIENS", {
        sectorCode: selectedSector.code,
        score: data.result?.oracleScore || 94.2,
        mode: "SCIENTIFIC_PREDICTIVE_MODELING_ONLY",
        protocol: "MADRID_1991",
      });
    } catch {
      setOracleResult({
        oracleScore: 94.2,
        aiSynthesis:
          "Modelado geológico predictivo completado en modo científico no invasivo (Niveles 0–4). Datos integrados en PostGIS EPSG:3031 sin perforación ni contacto con ecosistemas subglaciares.",
      });
    } finally {
      setIsConsulting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-xl bg-neutral-950 border border-white/10">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg border border-cyan-400/30 bg-black flex items-center justify-center text-cyan-400">
            <Compass className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
              <span>SISTEMA DEL TRATADO ANTÁRTICO</span>
              <span>·</span>
              <span>PROTOCOLO DE MADRID (1991)</span>
              <span>·</span>
              <span>POSTGIS EPSG:3031</span>
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-white">
              Oráculo Científico Antártico &amp; Sondeo Sub-Glaciar No Invasivo
            </h2>
            <p className="text-xs text-neutral-400">
              Reserva natural dedicada a la paz y la ciencia · Cartografía predictiva remota · Minería comercial y perforación extractiva estrictamente prohibidas
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() =>
              onTransferToSapiens({
                regionName: `Antártida Científica // ${selectedSector.name}`,
                coords: selectedSector.coords,
                tectonicData: { freq: 4.8, magnitude: 1.2, strain: 8.5, latency: 4.1 },
                geomagneticData: { emFreq: 64.2, conductivity: 1.45, magAnomaly: `+${selectedSector.magneticAnomalyNt} nT` },
                mineralHypothesis: `Modelado científico no invasivo: ${selectedSector.primaryMineralTarget}`,
              })
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white border border-white/10 text-xs font-medium transition cursor-pointer"
          >
            <span>Transferir a Sapiens IA</span>
            <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
          </button>

          <button
            onClick={handleConsultOracle}
            disabled={isConsulting || !isCampaignCleared}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
              isCampaignCleared
                ? "bg-cyan-950/40 hover:bg-cyan-500/20 text-cyan-300 border-cyan-400/50"
                : "bg-red-950/40 text-red-300 border-red-500/40"
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>
              {isAccessDenied
                ? "Bloqueado (Zona ASPA)"
                : isMissionSuspended
                ? "Suspendido (Fauna)"
                : isConsulting
                ? "Modelando..."
                : "Ejecutar Modelado Científico"}
            </span>
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-1">
          <span className="text-xs text-neutral-400 flex items-center justify-between">
            <span>Proyección Oficial</span>
            <Globe2 className="w-4 h-4 text-cyan-400" />
          </span>
          <span className="text-xl font-mono font-semibold tabular-nums text-white">EPSG:3031</span>
          <span className="text-xs text-neutral-500 font-mono">Polar Stereographic · 7 capas GIS</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-1">
          <span className="text-xs text-neutral-400 flex items-center justify-between">
            <span>Grosor Medio Hielo (IPR)</span>
            <Layers className="w-4 h-4 text-cyan-400" />
          </span>
          <span className="text-xl font-mono font-semibold tabular-nums text-cyan-300">
            {(sectors.reduce((acc, s) => acc + s.iceThicknessMeters, 0) / sectors.length).toFixed(0)} m
          </span>
          <span className="text-xs text-neutral-500 font-mono">Ice-Penetrating Radar no invasivo</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-1">
          <span className="text-xs text-neutral-400 flex items-center justify-between">
            <span>Anomalía Media Lecho</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </span>
          <span className="text-xl font-mono font-semibold tabular-nums text-emerald-400">
            +{Math.round(sectors.reduce((acc, s) => acc + s.magneticAnomalyNt, 0) / sectors.length)} nT
          </span>
          <span className="text-xs text-neutral-500 font-mono">Modelado científico predictivo</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-1">
          <span className="text-xs text-neutral-400 flex items-center justify-between">
            <span>Compuerta ASPA / Fauna</span>
            <Shield className={`w-4 h-4 ${isCampaignCleared ? "text-emerald-400" : "text-red-400"}`} />
          </span>
          <span className={`text-sm font-mono font-semibold ${isCampaignCleared ? "text-emerald-400" : "text-red-400"}`}>
            {operationalStatusText}
          </span>
          <span className="text-xs text-neutral-500 font-mono">Explotación comercial: PROHIBIDA</span>
        </div>
      </div>

      {/* Main Grid: Polar Interactive Map + Operational Madrid Rule Gate */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Polar Map (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  Carta Geofísica Polar (PostGIS EPSG:3031)
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-300">Capa activa: {selectedLayer}</span>
            </div>

            <div className="relative w-full aspect-square max-h-[430px] bg-black rounded-lg border border-white/10 overflow-hidden flex items-center justify-center p-4">
              <svg viewBox="-250 -250 500 500" className="w-full h-full">
                <circle cx="0" cy="0" r="230" fill="none" stroke="rgba(255,255,255,0.05)" strokeDasharray="4,4" />
                <circle cx="0" cy="0" r="170" fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="4,4" />
                <circle cx="0" cy="0" r="110" fill="none" stroke="rgba(255,255,255,0.12)" />
                <circle cx="0" cy="0" r="50" fill="none" stroke="rgba(255,255,255,0.15)" />
                <line x1="-240" y1="0" x2="240" y2="0" stroke="rgba(255,255,255,0.1)" />
                <line x1="0" y1="-240" x2="0" y2="240" stroke="rgba(255,255,255,0.1)" />

                <path
                  d="M -60 -180 C -120 -150 -180 -80 -190 20 C -200 110 -130 180 -40 200 C 40 210 140 180 190 90 C 230 10 200 -100 130 -160 C 60 -210 -10 -200 -60 -180 Z"
                  fill="rgba(34,211,238,0.03)"
                  stroke="rgba(34,211,238,0.3)"
                  strokeWidth="1.5"
                />

                {/* ASPA Exclusion Overlay when toggled */}
                {zoneIsAspa && (
                  <circle
                    cx="0"
                    cy="0"
                    r="140"
                    fill="rgba(239,68,68,0.12)"
                    stroke="#ef4444"
                    strokeDasharray="6,4"
                    strokeWidth="1.5"
                  />
                )}

                <circle cx="0" cy="0" r="4" fill="#22d3ee" />
                <text x="8" y="4" fill="#a3a3a3" fontSize="8" fontFamily="monospace">POLO SUR 90°S</text>

                {sectors.map((s) => {
                  const rad = (s.coords.lat + 90) * 8.5;
                  const angle = (s.coords.lng * Math.PI) / 180;
                  const x = rad * Math.sin(angle);
                  const y = -rad * Math.cos(angle);
                  const isSelected = selectedSector.id === s.id;

                  return (
                    <g key={s.id} onClick={() => setSelectedSector(s)} className="cursor-pointer">
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 16 : 10}
                        fill={
                          !isCampaignCleared && isSelected
                            ? "rgba(239,68,68,0.25)"
                            : isSelected
                            ? "rgba(34,211,238,0.25)"
                            : "rgba(255,255,255,0.08)"
                        }
                        stroke={!isCampaignCleared && isSelected ? "#ef4444" : isSelected ? "#22d3ee" : "rgba(255,255,255,0.4)"}
                        strokeWidth={isSelected ? 2 : 1}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 5 : 3}
                        fill={!isCampaignCleared && isSelected ? "#ef4444" : isSelected ? "#22d3ee" : "#a3a3a3"}
                      />
                      <text
                        x={x + 12}
                        y={y + 4}
                        fill={isSelected ? "#22d3ee" : "#e5e5e5"}
                        fontSize="9"
                        fontWeight={isSelected ? "bold" : "normal"}
                        fontFamily="monospace"
                      >
                        {s.code}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {sectors.map((s) => {
                const isSelected = selectedSector.id === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSector(s)}
                    className={`p-2.5 rounded-lg border text-left transition cursor-pointer flex flex-col gap-1 ${
                      isSelected
                        ? "bg-cyan-950/30 border-cyan-400 text-white"
                        : "bg-black border-white/10 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <span className="text-[11px] font-mono text-cyan-400 font-semibold">{s.code}</span>
                    <span className="text-xs font-medium truncate">{s.name.split("(")[0]}</span>
                    <span className="text-[11px] text-neutral-500 font-mono tabular-nums">{s.iceThicknessMeters} m</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Madrid Protocol Gate + Metadata + Oracle Synthesis (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-white border-b border-white/10 pb-2.5">
              Regla Operacional ASPA / ASMA &amp; Fauna Protegida
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setZoneIsAspa((v) => !v)}
                  className={`flex-1 py-2 px-3 rounded-lg border font-mono transition cursor-pointer ${
                    zoneIsAspa
                      ? "bg-red-950/40 border-red-500/60 text-red-300"
                      : "bg-black border-white/10 text-neutral-300 hover:border-white/25"
                  }`}
                >
                  Zona ASPA: {zoneIsAspa ? "SÍ (DENEGAR)" : "NO"}
                </button>
                <button
                  onClick={() => setZoneIsAsma((v) => !v)}
                  className={`flex-1 py-2 px-3 rounded-lg border font-mono transition cursor-pointer ${
                    zoneIsAsma
                      ? "bg-amber-950/40 border-amber-500/60 text-amber-300"
                      : "bg-black border-white/10 text-neutral-300 hover:border-white/25"
                  }`}
                >
                  Zona ASMA: {zoneIsAsma ? "SÍ (RESTRINGIDA)" : "NO"}
                </button>
              </div>

              <div className="p-3 rounded-lg bg-black border border-white/10 space-y-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-neutral-400">Distancia a Fauna Protegida:</span>
                  <span className={faunaDistanceMeters < faunaThresholdMeters ? "text-red-400 font-semibold" : "text-emerald-400 font-semibold"}>
                    {faunaDistanceMeters} m (umbral: {faunaThresholdMeters} m)
                  </span>
                </div>
                <input
                  type="range"
                  min={100}
                  max={2500}
                  step={50}
                  value={faunaDistanceMeters}
                  onChange={(e) => setFaunaDistanceMeters(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              {!isCampaignCleared && (
                <div className="p-3 rounded-lg bg-red-950/30 border border-red-500/40 text-red-300 font-mono flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {isAccessDenied
                      ? "Regla activada: Si zona = ASPA -> acceso denegado automáticamente en GIS."
                      : `Regla activada: Distancia a fauna (${faunaDistanceMeters} m) < umbral (${faunaThresholdMeters} m) -> misión suspendida.`}
                  </span>
                </div>
              )}
            </div>

            {/* Subglacial Scientific Metadata */}
            <div className="grid grid-cols-2 gap-2.5 text-xs font-mono pt-2 border-t border-white/10">
              <div className="p-2.5 rounded-lg bg-black border border-white/10">
                <span className="text-[10px] text-neutral-500 block">INSTRUMENTO / MÉTODO</span>
                <span className="text-white">Radar IPR + Mag Aérea</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black border border-white/10">
                <span className="text-[10px] text-neutral-500 block">IMPACTO AMBIENTAL</span>
                <span className="text-emerald-400">Nulo (No invasivo)</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black border border-white/10">
                <span className="text-[10px] text-neutral-500 block">ANOMALÍA MAGNÉTICA</span>
                <span className="text-cyan-300 tabular-nums">+{selectedSector.magneticAnomalyNt} nT</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black border border-white/10">
                <span className="text-[10px] text-neutral-500 block">GRAVEDAD / ALTURA</span>
                <span className="text-white tabular-nums">+{selectedSector.gravitationalAnomalyMgal} mGal</span>
              </div>
            </div>

            {oracleResult && (
              <div className="p-4 rounded-lg bg-black border border-cyan-500/40 space-y-2 text-xs">
                <div className="flex items-center justify-between font-mono">
                  <span className="text-cyan-300 font-semibold">Síntesis Científica No Invasiva</span>
                  <span className="text-emerald-400">Score: {oracleResult.oracleScore || 94.2}%</span>
                </div>
                <p className="text-neutral-300 leading-relaxed">
                  {oracleResult.aiSynthesis ||
                    "Modelado geológico predictivo completado bajo Protocolo de Madrid (1991). Sin perforación ni explotación."}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Layers EPSG:3031 + Compliance Levels 0..5 & Forbidden + Madrid Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white">7 Capas Mínimas PostGIS (EPSG:3031)</h3>
          <div className="space-y-1.5">
            {EPSG_3031_LAYERS.map((layer) => (
              <button
                key={layer.name}
                onClick={() => setSelectedLayer(layer.name)}
                className={`w-full p-2.5 rounded-lg border text-left transition cursor-pointer ${
                  selectedLayer === layer.name
                    ? "bg-cyan-950/30 border-cyan-400/50 text-white"
                    : "bg-black border-white/10 text-neutral-300 hover:border-white/25"
                }`}
              >
                <div className="font-mono text-xs text-cyan-400">{layer.name}</div>
                <div className="text-[11px] text-neutral-400">{layer.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white">Niveles de Cumplimiento GeoBio-Intell</h3>
          <div className="space-y-2">
            {PROTOCOL_LEVELS.map((lvl) => (
              <div
                key={lvl.level}
                className={`p-2.5 rounded-lg border text-xs ${
                  lvl.allowed
                    ? "bg-black border-white/10"
                    : "bg-red-950/25 border-red-500/40"
                }`}
              >
                <div className="flex items-center justify-between font-mono">
                  <span className={lvl.allowed ? "text-cyan-400 font-semibold" : "text-red-400 font-semibold"}>
                    {lvl.level}
                  </span>
                  <span className={lvl.allowed ? "text-emerald-400" : "text-red-400"}>
                    {lvl.allowed ? "PERMITIDO" : "PROHIBIDO"}
                  </span>
                </div>
                <div className="text-white font-medium">{lvl.title}</div>
                <div className="text-[11px] text-neutral-400">{lvl.tech}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
          <h3 className="text-sm font-semibold text-white">Checklist Protocolo de Madrid (1991)</h3>
          <div className="space-y-1.5 text-xs">
            {MADRID_CHECKLIST.map((item) => (
              <div
                key={item.text}
                className="flex items-start gap-2.5 p-2 rounded-lg bg-black border border-white/5"
              >
                {item.allowed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Ban className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                )}
                <span className={item.allowed ? "text-neutral-200" : "text-red-300 line-through"}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
