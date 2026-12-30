import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Radio,
  TrendingUp,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
} from "recharts";
import { playResonanceTone } from "../utils/audio";

type SovereignSubTab = "MOTOR_ICT" | "TECTONICO_EREM" | "MODELO_FINANCIERO_SFM";

interface SectorCandidate {
  id: string;
  name: string;
  geo: number;
  gpf: number;
  hyd: number;
  tec: number;
  reg: number;
  env: number;
  mkt: number;
  inf: number;
  redLayerBlocked: boolean;
  redLayerReason?: string;
  yellowPenaltyPts: number;
  yellowReason?: string;
  targetMineral: string;
  signalsCount: number;
}

const INITIAL_SECTORS: SectorCandidate[] = [
  {
    id: "SECTOR-A",
    name: "Sector A · Salar Andino Norte (LMX-087)",
    geo: 90,
    gpf: 88,
    hyd: 81,
    tec: 82,
    reg: 95,
    env: 90,
    mkt: 85,
    inf: 82,
    redLayerBlocked: false,
    yellowPenaltyPts: 0,
    targetMineral: "Litio + Tierras Raras + Acuífero Profundo",
    signalsCount: 4,
  },
  {
    id: "SECTOR-B",
    name: "Sector B · Anomalía Alta / Parque Nacional",
    geo: 98,
    gpf: 92,
    hyd: 65,
    tec: 70,
    reg: 20,
    env: 10,
    mkt: 90,
    inf: 45,
    redLayerBlocked: true,
    redLayerReason: "Capa Roja: Superposición con Parque Nacional y Humedal Protegido",
    yellowPenaltyPts: 20,
    yellowReason: "Capa Amarilla: Corredor biológico",
    targetMineral: "Cobre / Litio (Objetivo Descartado)",
    signalsCount: 3,
  },
  {
    id: "LMX-091",
    name: "Sector LMX-091 · Cuenca Evaporítica Sur",
    geo: 85,
    gpf: 82,
    hyd: 74,
    tec: 78,
    reg: 80,
    env: 76,
    mkt: 85,
    inf: 70,
    redLayerBlocked: false,
    yellowPenaltyPts: 8,
    yellowReason: "Capa Amarilla: Zona de amortiguamiento hídrico (-8 pts)",
    targetMineral: "Salmuera de Litio + Potasio",
    signalsCount: 4,
  },
  {
    id: "LMX-204",
    name: "Sector LMX-204 · Complejo EREM Polimetálico",
    geo: 87,
    gpf: 82,
    hyd: 58,
    tec: 66,
    reg: 72,
    env: 68,
    mkt: 88,
    inf: 60,
    redLayerBlocked: false,
    yellowPenaltyPts: 12,
    yellowReason: "Capa Amarilla: Consulta previa territorial (-12 pts)",
    targetMineral: "Litio 87% · REE 76% · ICM 82",
    signalsCount: 4,
  },
];

const RT4326_LAYERS = [
  "tectonic_plates",
  "active_faults",
  "seismic_events",
  "crustal_deformation",
  "gravity_anomalies",
  "magnetic_anomalies",
  "mineral_targets",
  "risk_zones",
];

const EREM_LAYERS = [
  "electromagnetic_anomalies",
  "mineral_charge_index",
  "aquifer_probability",
  "lithium_probability",
  "rare_earth_probability",
  "conductive_structures",
  "spectral_resonance_zones",
];

const SPECTRAL_BANDS = [
  { band: "Ultra Baja Frecuencia", range: "0.1 Hz – 10 Hz", uses: "Estructuras profundas, fallas conductoras, acuíferos regionales" },
  { band: "Baja Frecuencia", range: "10 Hz – 10 kHz", uses: "Salmueras, litio en cuencas evaporíticas, conductividad del terreno" },
  { band: "Radiofrecuencia", range: "10 kHz – 100 MHz", uses: "Estratos someros, hidrogeología local, cartografía geoeléctrica" },
];

export const LuminaSovereignIntelligenceView: React.FC = () => {
  const [subTab, setSubTab] = useState<SovereignSubTab>("MOTOR_ICT");
  const [sectors, setSectors] = useState<SectorCandidate[]>(INITIAL_SECTORS);
  const [selectedSectorId, setSelectedSectorId] = useState<string>("SECTOR-A");

  // Tectonic & EREM live simulator state
  const [stressIndex, setStressIndex] = useState<number>(82);
  const [deformMm, setDeformMm] = useState<number>(2.4);
  const [microSeismsIncreasing, setMicroSeismsIncreasing] = useState<boolean>(false);
  const [rtriVars, setRtriVars] = useState({ G: 84, H: 78, S: 65, M: 88, V: 82, Q: 79 });
  const [icmSignals, setIcmSignals] = useState({
    geofisica: true,
    geologia: true,
    geoquimica: true,
    perforacionesHistoricas: false,
  });

  // Financial SFM / IVE state
  const [sfmScenario, setSfmScenario] = useState<"CONSERVADOR" | "BASE" | "OPTIMISTA">("BASE");
  const [tonnesLce, setTonnesLce] = useState<number>(1500000);
  const [priceUsdPerTonne, setPriceUsdPerTonne] = useState<number>(12000);
  const [royaltyRatePct, setRoyaltyRatePct] = useState<3 | 5 | 10>(5);
  const [taxRatePct, setTaxRatePct] = useState<20 | 30 | 35>(20);
  const [iveInputs, setIveInputs] = useState({ pg: 85, fm: 85, fa: 70, fr: 30 });
  const [ihsScore, setIhsScore] = useState<number>(81);

  const computeIct = (s: SectorCandidate) => {
    const raw =
      s.geo * 0.2 +
      s.gpf * 0.15 +
      s.hyd * 0.15 +
      s.tec * 0.1 +
      s.reg * 0.15 +
      s.env * 0.1 +
      s.mkt * 0.1 +
      s.inf * 0.05;
    const adjusted = Math.max(0, Math.round(raw - s.yellowPenaltyPts));
    if (s.redLayerBlocked) {
      return { score: adjusted, effectiveState: "BLOQUEADO · DESCARTAR", tier: "BLOCKED" as const };
    }
    if (adjusted >= 80) {
      return { score: adjusted, effectiveState: "PRIORIDAD 1 · ACTIVO ESTRATÉGICO", tier: "PRIORITY" as const };
    }
    if (adjusted >= 60) {
      return { score: adjusted, effectiveState: "PRIORIZAR EXPLORACIÓN", tier: "WATCH_HIGH" as const };
    }
    if (adjusted >= 40) {
      return { score: adjusted, effectiveState: "MONITOREAR", tier: "WATCH" as const };
    }
    return { score: adjusted, effectiveState: "DESCARTAR", tier: "DISCARD" as const };
  };

  const selectedSector = useMemo(
    () => sectors.find((s) => s.id === selectedSectorId) || sectors[0],
    [sectors, selectedSectorId]
  );

  const selectedIct = useMemo(() => computeIct(selectedSector), [selectedSector]);

  const updateSelectedSectorField = (patch: Partial<SectorCandidate>) => {
    setSectors((prev) =>
      prev.map((s) => (s.id === selectedSector.id ? { ...s, ...patch } : s))
    );
  };

  // Tectonic Stress Alert Classification
  const tectonicStressBand = useMemo(() => {
    if (stressIndex > 90 && microSeismsIncreasing) {
      return { label: "ALERTA ROJA (> 90 + Micro-sismos)", color: "text-red-400", bg: "bg-red-950/30 border-red-500/40" };
    }
    if (stressIndex > 80 && deformMm > 1.8) {
      return { label: "ALERTA NARANJA (> 80 + Deformación)", color: "text-amber-400", bg: "bg-amber-950/30 border-amber-500/40" };
    }
    if (stressIndex >= 40) {
      return { label: "AMARILLO (40–70 · Seguimiento)", color: "text-yellow-300", bg: "bg-yellow-950/20 border-yellow-500/30" };
    }
    return { label: "VERDE (< 40 · Nominal)", color: "text-emerald-400", bg: "bg-emerald-950/20 border-emerald-500/30" };
  }, [stressIndex, deformMm, microSeismsIncreasing]);

  const rtriAverage = useMemo(() => {
    const vals = Object.values(rtriVars) as number[];
    return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
  }, [rtriVars]);

  const convergenceConfidence = useMemo(() => {
    const count = Object.values(icmSignals).filter(Boolean).length;
    if (count >= 4) return { level: "Muy Alta (Objetivo Prioritario)", risk: "Bajo riesgo de falso positivo", count };
    if (count === 3) return { level: "Alta (Geofísica + Geología + Geoquímica)", risk: "Validación favorable", count };
    if (count === 2) return { level: "Media (Geofísica + Geología)", risk: "Requiere geoquímica superficial", count };
    return { level: "Baja (Solo Geofísica)", risk: "Riesgo alto de falso positivo", count };
  }, [icmSignals]);

  // SFM Calculations
  const sfmMetrics = useMemo(() => {
    const vbrMillions = (tonnesLce * priceUsdPerTonne) / 1_000_000;
    const geoProb = sfmScenario === "CONSERVADOR" ? 0.6 : sfmScenario === "BASE" ? 0.8 : 0.95;
    const totalCostsRatio = sfmScenario === "CONSERVADOR" ? 0.444 : sfmScenario === "BASE" ? 0.333 : 0.25;
    const costsMillions = vbrMillions * totalCostsRatio;
    const royaltiesMillions = vbrMillions * (royaltyRatePct / 100);
    const taxesMillions = Math.max(0, (vbrMillions - costsMillions - royaltiesMillions) * (taxRatePct / 100));
    const adjustedVtaMillions = Math.max(
      0,
      (vbrMillions - costsMillions - royaltiesMillions - taxesMillions) * geoProb
    );
    const ive = Number(
      (
        iveInputs.pg * 0.4 +
        iveInputs.fm * 0.3 +
        iveInputs.fa * 0.2 -
        iveInputs.fr * 0.1
      ).toFixed(1)
    );
    const ifl = Number(
      (
        selectedSector.geo * 0.3 +
        iveInputs.fm * 0.2 +
        selectedSector.inf * 0.15 +
        ihsScore * 0.1 +
        (100 - iveInputs.fr) * 0.15 +
        selectedSector.reg * 0.1
      ).toFixed(1)
    );
    return {
      vbrMillions,
      geoProbPct: Math.round(geoProb * 100),
      costsMillions,
      royaltiesMillions,
      taxesMillions,
      adjustedVtaMillions,
      ive,
      ifl,
    };
  }, [tonnesLce, priceUsdPerTonne, sfmScenario, royaltyRatePct, taxRatePct, iveInputs, selectedSector, ihsScore]);

  const applySfmPreset = (preset: "CONSERVADOR" | "BASE" | "OPTIMISTA") => {
    setSfmScenario(preset);
    playResonanceTone(preset === "OPTIMISTA" ? 880 : preset === "BASE" ? 660 : 480, 160);
    if (preset === "CONSERVADOR") {
      setTonnesLce(500000);
      setIveInputs({ pg: 70, fm: 75, fa: 50, fr: 40 });
    } else if (preset === "BASE") {
      setTonnesLce(1500000);
      setIveInputs({ pg: 85, fm: 85, fa: 70, fr: 30 });
    } else {
      setTonnesLce(5000000);
      setIveInputs({ pg: 95, fm: 95, fa: 85, fr: 15 });
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E4E4] px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* TOP HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
              <span>LUMINAX SOVEREIGN INTELLIGENCE</span>
              <span>·</span>
              <span>DATOS -&gt; CONOCIMIENTO -&gt; RIESGO -&gt; VALOR -&gt; DECISIÓN</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              Motor ICT, Protocolo RT-4326, EREM 4D &amp; Modelo Financiero SFM
            </h1>
            <p className="text-sm text-neutral-400 max-w-3xl">
              Prioriza territorios por convergencia geológica, geofísica, hídrica, ambiental y jurídica para responder{" "}
              <span className="text-white font-medium">¿dónde NO perforar?</span> sin sustituir certificaciones oficiales.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-neutral-950 border border-white/10">
            {[
              { id: "MOTOR_ICT" as const, label: "1. Motor ICT (Dónde NO Perforar)", icon: ShieldCheck },
              { id: "TECTONICO_EREM" as const, label: "2. RT-4326 & EREM 4D", icon: Radio },
              { id: "MODELO_FINANCIERO_SFM" as const, label: "3. SFM · IVE · IFL", icon: TrendingUp },
            ].map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setSubTab(t.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-cyan-950/70 text-cyan-300 border border-cyan-400/50"
                      : "text-neutral-400 hover:text-white border border-transparent"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* ========================================================================= */}
        {/* TAB 1: MOTOR CENTRAL DE DECISIÓN ICT (CAPA ROJA / AMARILLA / VERDE)       */}
        {/* ========================================================================= */}
        {subTab === "MOTOR_ICT" && (
          <section className="space-y-6">
            {/* Ranking Strip */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {sectors.map((s) => {
                const res = computeIct(s);
                const selected = s.id === selectedSector.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSectorId(s.id)}
                    className={`p-4 rounded-xl border text-left transition cursor-pointer space-y-2 ${
                      selected
                        ? "bg-cyan-950/25 border-cyan-400/60"
                        : "bg-neutral-950 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-cyan-400 font-semibold">{s.id}</span>
                      <span
                        className={
                          res.tier === "BLOCKED"
                            ? "text-red-400 font-semibold"
                            : res.tier === "PRIORITY"
                            ? "text-emerald-400 font-semibold"
                            : "text-amber-400 font-semibold"
                        }
                      >
                        {res.tier === "BLOCKED" ? "BLOQUEADO" : `ICT ${res.score}`}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{s.name}</div>
                    <div className="text-[11px] font-mono text-neutral-400">{res.effectiveState}</div>
                  </button>
                );
              })}
            </div>

            {/* Interactive 8-Variable Evaluator + 3-Layer Exclusion */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Evaluador ICT · {selectedSector.name}
                    </h2>
                    <p className="text-xs font-mono text-neutral-400">
                      ICT = 20% GEO + 15% GPF + 15% HYD + 10% TEC + 15% REG + 10% ENV + 10% MKT + 5% INF
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <div
                      className={`text-2xl font-bold tabular-nums ${
                        selectedIct.tier === "BLOCKED"
                          ? "text-red-400"
                          : selectedIct.score >= 80
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      {selectedIct.tier === "BLOCKED" ? "BLOQUEADO" : `${selectedIct.score} / 100`}
                    </div>
                    <div className="text-[11px] text-neutral-400">{selectedIct.effectiveState}</div>
                  </div>
                </div>

                {/* 8 Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {(
                    [
                      { key: "geo", label: "GEO · Geología (20%)" },
                      { key: "gpf", label: "GPF · Geofísica (15%)" },
                      { key: "hyd", label: "HYD · Hidrología (15%)" },
                      { key: "tec", label: "TEC · Tectónica (10%)" },
                      { key: "reg", label: "REG · Regulación (15%)" },
                      { key: "env", label: "ENV · Ambiental (10%)" },
                      { key: "mkt", label: "MKT · Mercado (10%)" },
                      { key: "inf", label: "INF · Infraestructura (5%)" },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between font-mono">
                        <span className="text-neutral-300">{item.label}</span>
                        <span className="text-cyan-300 font-semibold tabular-nums">
                          {selectedSector[item.key]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedSector[item.key]}
                        onChange={(e) =>
                          updateSelectedSectorField({ [item.key]: Number(e.target.value) } as Partial<SectorCandidate>)
                        }
                        className="w-full accent-cyan-400 cursor-pointer"
                      />
                    </div>
                  ))}
                </div>

                {/* Capa Roja / Capa Amarilla Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    onClick={() => {
                      playResonanceTone(!selectedSector.redLayerBlocked ? 220 : 720, 180);
                      updateSelectedSectorField({ redLayerBlocked: !selectedSector.redLayerBlocked });
                    }}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                      selectedSector.redLayerBlocked
                        ? "bg-red-950/35 border-red-500/60 text-red-200"
                        : "bg-black border-white/10 text-neutral-300 hover:border-red-500/40"
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-mono font-semibold">
                      <span>CAPA ROJA (Exclusión Absoluta)</span>
                      <span>{selectedSector.redLayerBlocked ? "ACTIVA" : "DESPEJADA"}</span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      Parques Nacionales, Humedales, Reservas o ASPA/ASMA -&gt; ICT = BLOQUEADO sin excepción
                    </p>
                  </button>

                  <div className="p-3.5 rounded-xl border bg-black border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-amber-300 font-semibold">CAPA AMARILLA (Penalización)</span>
                      <span className="text-amber-400 tabular-nums">-{selectedSector.yellowPenaltyPts} pts</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={35}
                      value={selectedSector.yellowPenaltyPts}
                      onChange={(e) =>
                        updateSelectedSectorField({ yellowPenaltyPts: Number(e.target.value) })
                      }
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <p className="text-[11px] text-neutral-400">
                      Territorios indígenas, corredores biológicos o protección hídrica
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Radar Chart + Capa Verde / Decision Rule */}
              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Perfil de Convergencia de 8 Pilares</h3>
                  <p className="text-xs text-neutral-400">
                    Descarta automáticamente sectores con fallo legal o ambiental aunque la anomalía mineral sea alta
                  </p>
                </div>

                <div className="h-[290px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart
                      data={[
                        { pillar: "GEO", value: selectedSector.geo },
                        { pillar: "GPF", value: selectedSector.gpf },
                        { pillar: "HYD", value: selectedSector.hyd },
                        { pillar: "TEC", value: selectedSector.tec },
                        { pillar: "REG", value: selectedSector.reg },
                        { pillar: "ENV", value: selectedSector.env },
                        { pillar: "MKT", value: selectedSector.mkt },
                        { pillar: "INF", value: selectedSector.inf },
                      ]}
                    >
                      <PolarGrid stroke="#262626" />
                      <PolarAngleAxis dataKey="pillar" stroke="#a3a3a3" fontSize={11} />
                      <Radar
                        name={selectedSector.id}
                        dataKey="value"
                        stroke={selectedIct.tier === "BLOCKED" ? "#ef4444" : "#22d3ee"}
                        fill={selectedIct.tier === "BLOCKED" ? "#ef4444" : "#22d3ee"}
                        fillOpacity={0.22}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="p-4 rounded-xl bg-black border border-white/10 space-y-2 text-xs">
                  <div className="font-mono text-emerald-400 font-semibold">CAPA VERDE · Potencial Territorial</div>
                  <div className="text-white font-medium">{selectedSector.targetMineral}</div>
                  <p className="text-neutral-400 leading-relaxed">
                    El activo no afirma &ldquo;existe una mina&rdquo;, sino convergencia simultánea de indicadores geológicos, legales, ambientales, hídricos e infraestructura.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: PROTOCOLO RT-4326 & ORÁCULO EREM 4D                                */}
        {/* ========================================================================= */}
        {subTab === "TECTONICO_EREM" && (
          <section className="space-y-6">
            {/* Three Complementary Dimensions */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
                <div className="text-xs font-mono text-cyan-400">LUMINA TECTONIC · SRID 4326</div>
                <div className="text-base font-semibold text-white">¿Qué se está moviendo?</div>
                <p className="text-xs text-neutral-400">
                  InSAR, GNSS, microsismicidad y deformación cortical (`crustal_deformation`) con streaming Kafka sub-10 ms.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
                <div className="text-xs font-mono text-amber-400">LUMINA GEO-DEEP</div>
                <div className="text-base font-semibold text-white">¿Qué estructura existe?</div>
                <p className="text-xs text-neutral-400">
                  Gravimetría, magnetometría y lineamientos tectónicos profundos para detectar fallas activas o reactivables.
                </p>
              </div>
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
                <div className="text-xs font-mono text-emerald-400">LUMINA EREM · 0.1 Hz – 100 MHz</div>
                <div className="text-base font-semibold text-white">¿De qué está compuesto?</div>
                <p className="text-xs text-neutral-400">
                  Conductividad, permitividad, polarización inducida (MT/TEM/IP) para inferir litio, REE y acuíferos sin perforar.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* RT-4326 Crustal Stress & RTRI Calculator */}
              <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <h2 className="text-base font-semibold text-white border-b border-white/10 pb-2.5">
                  Motor de Alertas RT-4326 &amp; Modelo RTRI (G + H + S + M + V + Q)
                </h2>

                <div className={`p-4 rounded-xl border ${tectonicStressBand.bg} flex items-center justify-between`}>
                  <div>
                    <div className="text-xs text-neutral-400 font-mono">ESTADO ESTRÉS CORTICAL</div>
                    <div className={`text-sm font-mono font-bold ${tectonicStressBand.color}`}>
                      {tectonicStressBand.label}
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs text-neutral-300">
                    <div>stress_index: {stressIndex}</div>
                    <div>movement_mm: {deformMm} mm</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                    <div className="flex justify-between font-mono">
                      <span className="text-neutral-400">Índice Estrés Cortical</span>
                      <span className="text-white tabular-nums">{stressIndex}</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={stressIndex}
                      onChange={(e) => setStressIndex(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                    <div className="flex justify-between font-mono">
                      <span className="text-neutral-400">Deformación (mm/evento)</span>
                      <span className="text-white tabular-nums">{deformMm} mm</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={6}
                      step={0.1}
                      value={deformMm}
                      onChange={(e) => setDeformMm(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setMicroSeismsIncreasing((v) => !v)}
                  className={`w-full py-2 px-3 rounded-lg border text-xs font-mono transition cursor-pointer ${
                    microSeismsIncreasing
                      ? "bg-red-950/30 border-red-500/40 text-red-300"
                      : "bg-black border-white/10 text-neutral-300"
                  }`}
                >
                  Micro-sismos crecientes: {microSeismsIncreasing ? "SÍ (ACTIVO)" : "NO"}
                </button>

                <div className="pt-2 border-t border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-neutral-400">RTRI Integrado (G+H+S+M+V+Q):</span>
                    <span className="text-cyan-300 font-semibold tabular-nums">{rtriAverage} / 100</span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center font-mono text-xs">
                    {(Object.keys(rtriVars) as Array<keyof typeof rtriVars>).map((k) => (
                      <div key={k} className="p-2 rounded bg-black border border-white/10">
                        <div className="text-neutral-500">{k}</div>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={rtriVars[k]}
                          onChange={(e) =>
                            setRtriVars((prev) => ({ ...prev, [k]: Math.min(100, Math.max(0, Number(e.target.value))) }))
                          }
                          className="w-full bg-transparent text-center text-white font-semibold focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="text-[11px] font-mono text-neutral-400">
                  Capas SRID 4326: {RT4326_LAYERS.join(" · ")}
                </div>
              </div>

              {/* EREM Bands + Convergence Matrix Against False Positives */}
              <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <h2 className="text-base font-semibold text-white border-b border-white/10 pb-2.5">
                  Matriz de Convergencia EREM (Control de Falsos Positivos)
                </h2>

                <div className="space-y-2">
                  {SPECTRAL_BANDS.map((b) => (
                    <div key={b.band} className="p-3 rounded-lg bg-black border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-semibold text-white">{b.band}</span>
                        <span className="text-cyan-400 font-mono ml-2">{b.range}</span>
                      </div>
                      <span className="text-neutral-400 text-[11px]">{b.uses}</span>
                    </div>
                  ))}
                </div>

                <div className="p-4 rounded-xl bg-black border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Evidencias Coincidentes (&ldquo;Mutuos&rdquo;)</span>
                    <span className="font-mono text-emerald-400">{convergenceConfidence.count} / 4 Activas</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {(
                      [
                        { key: "geofisica", label: "Anomalía EM / Geofísica" },
                        { key: "geologia", label: "Estructura Geológica" },
                        { key: "geoquimica", label: "Geoquímica Superficial" },
                        { key: "perforacionesHistoricas", label: "Perforaciones Históricas" },
                      ] as const
                    ).map((sig) => (
                      <button
                        key={sig.key}
                        onClick={() =>
                          setIcmSignals((prev) => ({ ...prev, [sig.key]: !prev[sig.key] }))
                        }
                        className={`p-2.5 rounded-lg border text-left font-mono transition cursor-pointer ${
                          icmSignals[sig.key]
                            ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-300"
                            : "bg-neutral-950 border-white/10 text-neutral-400"
                        }`}
                      >
                        {icmSignals[sig.key] ? "✓ " : "○ "}
                        {sig.label}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                    <span className="text-white">{convergenceConfidence.level}</span>
                    <span className={convergenceConfidence.count <= 1 ? "text-red-400" : "text-cyan-300"}>
                      {convergenceConfidence.risk}
                    </span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-neutral-400">
                  Capas EREM PostGIS: {EREM_LAYERS.join(" · ")}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: MODELO FINANCIERO SOBERANO SFM / IVE / IFL / IHS                   */}
        {/* ========================================================================= */}
        {subTab === "MODELO_FINANCIERO_SFM" && (
          <section className="space-y-6">
            {/* Mandatory Non-Certification Legal/Technical Banner */}
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-xs">
                  <div className="font-semibold text-amber-300">
                    REGLA FINANCIERA ESTRICTA: RECURSO POTENCIAL ≠ RESERVA CERTIFICADA ≠ PROYECTO RENTABLE
                  </div>
                  <p className="text-neutral-300">
                    La geofísica por sí sola no certifica reservas NI 43-101 / CRIRSCO. Todo resultado financiero se expresa como{" "}
                    <span className="font-mono text-white">probabilidad mineral · potencial inferido · objetivo de exploración</span>.
                  </p>
                </div>
              </div>
            </div>

            {/* Scenario Buttons + SFM KPI Strip */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(["CONSERVADOR", "BASE", "OPTIMISTA"] as const).map((sc) => (
                  <button
                    key={sc}
                    onClick={() => applySfmPreset(sc)}
                    className={`px-4 py-2 rounded-lg text-xs font-mono border transition cursor-pointer ${
                      sfmScenario === sc
                        ? "bg-cyan-950/60 border-cyan-400/60 text-cyan-300"
                        : "bg-neutral-950 border-white/10 text-neutral-400 hover:text-white"
                    }`}
                  >
                    Escenario {sc} ({sc === "CONSERVADOR" ? "60%" : sc === "BASE" ? "80%" : "95%"})
                  </button>
                ))}
              </div>

              <div className="text-xs font-mono text-neutral-400">
                IVE = (PG×0.40) + (FM×0.30) + (FA×0.20) - (FR×0.10)
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1">
                <div className="text-xs text-neutral-400">Valor Bruto Potencial (VBR)</div>
                <div className="text-2xl font-mono font-semibold tabular-nums text-white">
                  ${sfmMetrics.vbrMillions.toLocaleString("en-US", { maximumFractionDigits: 0 })} M
                </div>
                <div className="text-xs font-mono text-neutral-500">
                  {(tonnesLce / 1000).toLocaleString()} kt × ${priceUsdPerTonne.toLocaleString()}/t
                </div>
              </div>

              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1">
                <div className="text-xs text-neutral-400">Valor Territorial Ajustado (VTA)</div>
                <div className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
                  ${sfmMetrics.adjustedVtaMillions.toLocaleString("en-US", { maximumFractionDigits: 0 })} M
                </div>
                <div className="text-xs font-mono text-neutral-500">
                  Prob. Geológica {sfmMetrics.geoProbPct}% · Post-CAPEX/OPEX/Imp.
                </div>
              </div>

              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1">
                <div className="text-xs text-neutral-400">Índice Valor Estratégico (IVE)</div>
                <div className="text-2xl font-mono font-semibold tabular-nums text-cyan-300">
                  {sfmMetrics.ive} / 100
                </div>
                <div className="text-xs font-mono text-neutral-500">
                  {sfmMetrics.ive >= 85 ? "Activo soberano prioritario" : sfmMetrics.ive >= 70 ? "Activo estratégico" : "Requiere validación adicional"}
                </div>
              </div>

              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1">
                <div className="text-xs text-neutral-400">IFL · Índice Hídrico (IHS)</div>
                <div className="text-2xl font-mono font-semibold tabular-nums text-white">
                  IFL {sfmMetrics.ifl} · IHS {ihsScore}
                </div>
                <div className="text-xs font-mono text-cyan-400">
                  {ihsScore >= 70 ? "Acuífero Estratégico" : "Acuífero Regional"}
                </div>
              </div>
            </div>

            {/* Interactive Inputs + Financial Waterfall Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <h3 className="text-sm font-semibold text-white border-b border-white/10 pb-2">
                  Parámetros de Simulación Soberana (SFM)
                </h3>

                <div className="space-y-3 text-xs font-mono">
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Objetivo LCE Inferido (t)</span>
                      <span className="text-white">{tonnesLce.toLocaleString()} t</span>
                    </div>
                    <input
                      type="range"
                      min={250000}
                      max={5000000}
                      step={250000}
                      value={tonnesLce}
                      onChange={(e) => setTonnesLce(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Precio de Mercado (USD/t)</span>
                      <span className="text-white">${priceUsdPerTonne.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min={6000}
                      max={24000}
                      step={500}
                      value={priceUsdPerTonne}
                      onChange={(e) => setPriceUsdPerTonne(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-2.5 rounded-lg bg-black border border-white/10 space-y-1">
                      <span className="text-neutral-400 block">Regalías</span>
                      <div className="flex gap-1">
                        {([3, 5, 10] as const).map((r) => (
                          <button
                            key={r}
                            onClick={() => setRoyaltyRatePct(r)}
                            className={`flex-1 py-1 rounded border cursor-pointer ${
                              royaltyRatePct === r
                                ? "bg-cyan-950/50 border-cyan-400 text-cyan-300"
                                : "border-white/10 text-neutral-400"
                            }`}
                          >
                            {r}%
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-black border border-white/10 space-y-1">
                      <span className="text-neutral-400 block">Impuestos</span>
                      <div className="flex gap-1">
                        {([20, 30, 35] as const).map((t) => (
                          <button
                            key={t}
                            onClick={() => setTaxRatePct(t)}
                            className={`flex-1 py-1 rounded border cursor-pointer ${
                              taxRatePct === t
                                ? "bg-cyan-950/50 border-cyan-400 text-cyan-300"
                                : "border-white/10 text-neutral-400"
                            }`}
                          >
                            {t}%
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Índice Hídrico Soberano (IHS)</span>
                      <span className="text-cyan-300">{ihsScore} / 100</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={ihsScore}
                      onChange={(e) => setIhsScore(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Desglose SFM (Millones USD)</h3>
                  <p className="text-xs text-neutral-400">
                    Comparativa entre Valor Bruto Potencial, Costes CAPEX/OPEX, Regalías, Impuestos y VTA Ajustado
                  </p>
                </div>

                <div className="h-[260px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={[
                        { name: "VBR Bruto", value: Math.round(sfmMetrics.vbrMillions) },
                        { name: "Costes CAPEX/OPEX", value: Math.round(sfmMetrics.costsMillions) },
                        { name: "Regalías", value: Math.round(sfmMetrics.royaltiesMillions) },
                        { name: "Impuestos", value: Math.round(sfmMetrics.taxesMillions) },
                        { name: "VTA Ajustado", value: Math.round(sfmMetrics.adjustedVtaMillions) },
                      ]}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                      <XAxis dataKey="name" stroke="#a3a3a3" fontSize={11} />
                      <YAxis stroke="#a3a3a3" fontSize={11} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0a0a0a",
                          border: "1px solid rgba(255,255,255,0.15)",
                          fontSize: "12px",
                        }}
                      />
                      <Bar dataKey="value" fill="#22d3ee" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
