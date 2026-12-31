import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Radio,
  TrendingUp,
  AlertTriangle,
  RotateCcw,
  SlidersHorizontal,
  Download,
  Plus,
  Ban,
  CheckCircle2,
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
  Legend,
} from "recharts";
import { playResonanceTone } from "../utils/audio";
import {
  CANONICAL_ICT_WEIGHTS,
  DISTORTION_SOURCE_RULES,
  DistortionSourceKey,
  FREQUENCY_BAND_META,
  FrequencyBandKey,
  GREEN_RESOURCE_LABELS,
  GreenResourceKey,
  ICT_VARIABLE_META,
  IctEvaluationResult,
  IctVariableKey,
  IctWeights,
  RED_LAYER_RULES,
  RedLayerFlags,
  RedLayerKey,
  SignalClarityInput,
  SignalClarityResult,
  YELLOW_LAYER_RULES,
  YellowLayerFlags,
  YellowLayerKey,
  computeSha256Hex,
  evaluateIct,
  evaluateSignalClarity,
} from "../utils/ictEngine";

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
  redFlags: RedLayerFlags;
  yellowFlags: YellowLayerFlags;
  yellowCustomPenalty: number;
  greenResources: GreenResourceKey[];
  signalClarity: SignalClarityInput;
  targetMineral: string;
  signalsCount: number;
}

interface IctAuditSnapshot {
  id: string;
  timestampIso: string;
  sectorId: string;
  sectorName: string;
  formulaMode: "GEOMETRICA" | "LINEAL";
  ictGeometric: number;
  ictLinear: number;
  tier: string;
  redBlocked: boolean;
  yellowPenaltyTotal: number;
  sha256: string;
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
    redFlags: {
      parqueNacional: false,
      humedalProtegido: false,
      reservaEcologicaAspa: false,
      areaProhibidaLegal: false,
    },
    yellowFlags: {
      territorioIndigena: false,
      proteccionHidrica: false,
      corredorBiologico: false,
      patrimonioArqueologico: false,
    },
    yellowCustomPenalty: 0,
    greenResources: ["litio", "ree", "agua"],
    signalClarity: {
      frequencyBand: "LF_10HZ_10KHZ",
      energySnrDb: 28,
      channelIsolationPct: 94,
      distortionSources: {
        ruido_em_urbano: false,
        sobrecarga_conductiva: false,
        microsismo_ambiental: false,
        interferencia_canal: false,
        residuo_sandbox: false,
      },
    },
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
    redFlags: {
      parqueNacional: true,
      humedalProtegido: true,
      reservaEcologicaAspa: false,
      areaProhibidaLegal: false,
    },
    yellowFlags: {
      territorioIndigena: false,
      proteccionHidrica: false,
      corredorBiologico: true,
      patrimonioArqueologico: false,
    },
    yellowCustomPenalty: 0,
    greenResources: ["cobre", "litio"],
    signalClarity: {
      frequencyBand: "ULF_0.1_10HZ",
      energySnrDb: 19,
      channelIsolationPct: 78,
      distortionSources: {
        ruido_em_urbano: false,
        sobrecarga_conductiva: false,
        microsismo_ambiental: true,
        interferencia_canal: false,
        residuo_sandbox: false,
      },
    },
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
    redFlags: {
      parqueNacional: false,
      humedalProtegido: false,
      reservaEcologicaAspa: false,
      areaProhibidaLegal: false,
    },
    yellowFlags: {
      territorioIndigena: false,
      proteccionHidrica: true,
      corredorBiologico: false,
      patrimonioArqueologico: false,
    },
    yellowCustomPenalty: 0,
    greenResources: ["litio", "agua"],
    signalClarity: {
      frequencyBand: "LF_10HZ_10KHZ",
      energySnrDb: 22,
      channelIsolationPct: 86,
      distortionSources: {
        ruido_em_urbano: false,
        sobrecarga_conductiva: true,
        microsismo_ambiental: false,
        interferencia_canal: false,
        residuo_sandbox: false,
      },
    },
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
    redFlags: {
      parqueNacional: false,
      humedalProtegido: false,
      reservaEcologicaAspa: false,
      areaProhibidaLegal: false,
    },
    yellowFlags: {
      territorioIndigena: true,
      proteccionHidrica: false,
      corredorBiologico: false,
      patrimonioArqueologico: false,
    },
    yellowCustomPenalty: 2,
    greenResources: ["litio", "ree", "niquel"],
    signalClarity: {
      frequencyBand: "RF_10KHZ_100MHZ",
      energySnrDb: 15,
      channelIsolationPct: 68,
      distortionSources: {
        ruido_em_urbano: true,
        sobrecarga_conductiva: false,
        microsismo_ambiental: false,
        interferencia_canal: true,
        residuo_sandbox: false,
      },
    },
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
  const [weights, setWeights] = useState<IctWeights>(CANONICAL_ICT_WEIGHTS);
  const [showWeightEditor, setShowWeightEditor] = useState<boolean>(false);
  const [formulaMode, setFormulaMode] = useState<"GEOMETRICA" | "LINEAL">("GEOMETRICA");
  const [applyClarityToIct, setApplyClarityToIct] = useState<boolean>(true);
  const [auditSnapshots, setAuditSnapshots] = useState<IctAuditSnapshot[]>([]);
  const [showAddSectorForm, setShowAddSectorForm] = useState<boolean>(false);
  const [newSectorName, setNewSectorName] = useState<string>("");
  const [isHashing, setIsHashing] = useState<boolean>(false);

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

  const sectorClarityMap = useMemo(() => {
    const map: Record<string, SignalClarityResult> = {};
    sectors.forEach((s) => {
      map[s.id] = evaluateSignalClarity(s.signalClarity);
    });
    return map;
  }, [sectors]);

  const sectorEvaluations = useMemo(() => {
    const map: Record<string, IctEvaluationResult> = {};
    sectors.forEach((s) => {
      const clarity = sectorClarityMap[s.id];
      const effectiveGpf = applyClarityToIct
        ? Math.round(s.gpf * (0.4 + 0.6 * clarity.signalFactor))
        : s.gpf;
      map[s.id] = evaluateIct(
        {
          geo: s.geo,
          gpf: effectiveGpf,
          hyd: s.hyd,
          tec: s.tec,
          reg: s.reg,
          env: s.env,
          mkt: s.mkt,
          inf: s.inf,
        },
        weights,
        s.redFlags,
        s.yellowFlags,
        s.yellowCustomPenalty,
        s.greenResources
      );
    });
    return map;
  }, [sectors, weights, sectorClarityMap, applyClarityToIct]);

  const rankedSectors = useMemo(() => {
    return [...sectors].sort((a, b) => {
      const evA = sectorEvaluations[a.id];
      const evB = sectorEvaluations[b.id];
      const scoreA = formulaMode === "GEOMETRICA" ? evA.finalScoreGeometric : evA.finalScoreLinear;
      const scoreB = formulaMode === "GEOMETRICA" ? evB.finalScoreGeometric : evB.finalScoreLinear;
      return scoreB - scoreA;
    });
  }, [sectors, sectorEvaluations, formulaMode]);

  const selectedSector = useMemo(
    () => sectors.find((s) => s.id === selectedSectorId) || sectors[0],
    [sectors, selectedSectorId]
  );

  const selectedIct = sectorEvaluations[selectedSector.id];
  const selectedClarity = sectorClarityMap[selectedSector.id];

  const negativeSpaceStats = useMemo(() => {
    const hardNoDrill = sectors.filter((s) => sectorEvaluations[s.id].redBlocked);
    const holdNoDrill = sectors.filter(
      (s) =>
        !sectorEvaluations[s.id].redBlocked &&
        (sectorClarityMap[s.id].noDrillBecauseSignal ||
          sectorEvaluations[s.id].tier === "DISCARD")
    );
    const viable = sectors.filter(
      (s) =>
        !sectorEvaluations[s.id].redBlocked &&
        !sectorClarityMap[s.id].noDrillBecauseSignal &&
        sectorEvaluations[s.id].tier !== "DISCARD"
    );
    const blockedCount = hardNoDrill.length;
    const priorityCount = viable.filter((s) => sectorEvaluations[s.id].tier === "PRIORITY").length;
    const discardCount = holdNoDrill.length;
    return {
      total: sectors.length,
      hardNoDrill,
      holdNoDrill,
      viable,
      blockedCount,
      priorityCount,
      discardCount,
      excludedPct: Math.round(((blockedCount + discardCount) / Math.max(1, sectors.length)) * 100),
    };
  }, [sectors, sectorEvaluations, sectorClarityMap]);

  const updateSelectedSectorField = (patch: Partial<SectorCandidate>) => {
    setSectors((prev) =>
      prev.map((s) => (s.id === selectedSector.id ? { ...s, ...patch } : s))
    );
  };

  const toggleRedFlag = (key: RedLayerKey) => {
    const nextVal = !selectedSector.redFlags[key];
    playResonanceTone(nextVal ? 210 : 720, 160);
    updateSelectedSectorField({
      redFlags: { ...selectedSector.redFlags, [key]: nextVal },
    });
  };

  const toggleYellowFlag = (key: YellowLayerKey) => {
    const nextVal = !selectedSector.yellowFlags[key];
    playResonanceTone(nextVal ? 420 : 680, 120);
    updateSelectedSectorField({
      yellowFlags: { ...selectedSector.yellowFlags, [key]: nextVal },
    });
  };

  const toggleGreenResource = (key: GreenResourceKey) => {
    const exists = selectedSector.greenResources.includes(key);
    const next = exists
      ? selectedSector.greenResources.filter((r) => r !== key)
      : [...selectedSector.greenResources, key];
    updateSelectedSectorField({ greenResources: next });
  };

  const updateSignalClarity = (patch: Partial<SignalClarityInput>) => {
    updateSelectedSectorField({
      signalClarity: { ...selectedSector.signalClarity, ...patch },
    });
  };

  const toggleDistortionSource = (key: DistortionSourceKey) => {
    const nextVal = !selectedSector.signalClarity.distortionSources[key];
    playResonanceTone(nextVal ? 280 : 720, 140);
    updateSignalClarity({
      distortionSources: {
        ...selectedSector.signalClarity.distortionSources,
        [key]: nextVal,
      },
    });
  };

  const handlePurgeDistortions = () => {
    playResonanceTone(860, 180);
    updateSignalClarity({
      energySnrDb: Math.max(selectedSector.signalClarity.energySnrDb, 28),
      channelIsolationPct: Math.max(selectedSector.signalClarity.channelIsolationPct, 92),
      distortionSources: {
        ruido_em_urbano: false,
        sobrecarga_conductiva: false,
        microsismo_ambiental: false,
        interferencia_canal: false,
        residuo_sandbox: false,
      },
    });
  };

  const handleNormalizeWeights = () => {
    const sum = (Object.values(weights) as number[]).reduce((a, b) => a + b, 0);
    if (sum <= 0) {
      setWeights(CANONICAL_ICT_WEIGHTS);
      return;
    }
    const normalized = {} as IctWeights;
    (Object.keys(weights) as IctVariableKey[]).forEach((k) => {
      normalized[k] = Number((weights[k] / sum).toFixed(4));
    });
    setWeights(normalized);
    playResonanceTone(740, 140);
  };

  const handleResetIctEngine = () => {
    setSectors(INITIAL_SECTORS);
    setWeights(CANONICAL_ICT_WEIGHTS);
    setSelectedSectorId("SECTOR-A");
    playResonanceTone(640, 150);
  };

  const handleAddSector = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSectorName.trim();
    if (!trimmed) return;
    const nextId = `LMX-${Math.floor(300 + Math.random() * 600)}`;
    const created: SectorCandidate = {
      id: nextId,
      name: `${nextId} · ${trimmed}`,
      geo: 75,
      gpf: 72,
      hyd: 70,
      tec: 74,
      reg: 78,
      env: 76,
      mkt: 75,
      inf: 65,
      redFlags: {
        parqueNacional: false,
        humedalProtegido: false,
        reservaEcologicaAspa: false,
        areaProhibidaLegal: false,
      },
      yellowFlags: {
        territorioIndigena: false,
        proteccionHidrica: false,
        corredorBiologico: false,
        patrimonioArqueologico: false,
      },
      yellowCustomPenalty: 0,
      greenResources: ["litio"],
      signalClarity: {
        frequencyBand: "LF_10HZ_10KHZ",
        energySnrDb: 24,
        channelIsolationPct: 88,
        distortionSources: {
          ruido_em_urbano: false,
          sobrecarga_conductiva: false,
          microsismo_ambiental: false,
          interferencia_canal: false,
          residuo_sandbox: false,
        },
      },
      targetMineral: "Evaluación territorial preliminar",
      signalsCount: 2,
    };
    setSectors((prev) => [...prev, created]);
    setSelectedSectorId(nextId);
    setNewSectorName("");
    setShowAddSectorForm(false);
    playResonanceTone(780, 160);
  };

  const handleRecordAuditSnapshot = async () => {
    setIsHashing(true);
    try {
      const timestampIso = new Date().toISOString();
      const payload = {
        timestampIso,
        sector: selectedSector,
        weights,
        applyClarityToIct,
        signalClarity: selectedClarity,
        result: selectedIct,
      };
      const sha256 = await computeSha256Hex(payload);
      const snap: IctAuditSnapshot = {
        id: `ICT-${String(auditSnapshots.length + 1).padStart(3, "0")}`,
        timestampIso,
        sectorId: selectedSector.id,
        sectorName: selectedSector.name,
        formulaMode,
        ictGeometric: selectedIct.finalScoreGeometric,
        ictLinear: selectedIct.finalScoreLinear,
        tier: selectedClarity.noDrillBecauseSignal && !selectedIct.redBlocked
          ? "NO PERFORAR · SEÑAL DISTORSIONADA"
          : selectedIct.effectiveState,
        redBlocked: selectedIct.redBlocked,
        yellowPenaltyTotal: selectedIct.yellowPenaltyTotal,
        sha256,
      };
      setAuditSnapshots((prev) => [snap, ...prev].slice(0, 12));
      playResonanceTone(880, 180);
    } finally {
      setIsHashing(false);
    }
  };

  const handleExportIctJson = () => {
    const exportPayload = {
      exportedAt: new Date().toISOString(),
      formula: "ICT_geom = prod(x_i ^ w_i) * (1 - yellow_penalty/100); 0 if any Red Layer active",
      weights,
      formulaMode,
      applyClarityToIct,
      evaluations: sectors.map((s) => ({
        sector: s,
        signalClarity: sectorClarityMap[s.id],
        evaluation: sectorEvaluations[s.id],
      })),
      auditSnapshots,
    };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lumina_ict_evaluacion_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
        {/* TAB 1: MOTOR CENTRAL DE DECISIÓN ICT (FÓRMULA GEOMÉTRICA + 3 CAPAS)       */}
        {/* ========================================================================= */}
        {subTab === "MOTOR_ICT" && (
          <section className="space-y-6">
            {/* Executive Answer: ¿Dónde NO perforar? */}
            <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Respuesta directa: ¿Dónde NO perforar?
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Combina la exclusión por Capas Roja/Amarilla/Verde, la fórmula geométrica ICT y la claridad de señal (frecuencia, energía SNR, aislamiento de canales y entornos).
                  </p>
                </div>
                <button
                  onClick={() => setApplyClarityToIct((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    applyClarityToIct
                      ? "bg-cyan-950/60 border-cyan-400/50 text-cyan-300"
                      : "bg-black border-white/10 text-neutral-400 hover:text-white"
                  }`}
                >
                  Filtro de claridad en GPF: {applyClarityToIct ? "Activo" : "Solo lectura"}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-lg bg-red-950/20 border border-red-500/30 space-y-1.5">
                  <div className="font-mono font-semibold text-red-400">
                    NO PERFORAR · Capa Roja ({negativeSpaceStats.hardNoDrill.length})
                  </div>
                  {negativeSpaceStats.hardNoDrill.length === 0 ? (
                    <p className="text-neutral-400">Sin exclusiones absolutas activas.</p>
                  ) : (
                    negativeSpaceStats.hardNoDrill.map((s) => (
                      <div key={s.id} className="text-neutral-200">
                        <span className="font-mono text-red-300">{s.id}</span> · {sectorEvaluations[s.id].redActiveReasons.join(", ")}
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 rounded-lg bg-amber-950/20 border border-amber-500/30 space-y-1.5">
                  <div className="font-mono font-semibold text-amber-300">
                    NO PERFORAR AÚN · Señal o Convergencia ({negativeSpaceStats.holdNoDrill.length})
                  </div>
                  {negativeSpaceStats.holdNoDrill.length === 0 ? (
                    <p className="text-neutral-400">Sin retenidos por distorsión o bajo puntaje.</p>
                  ) : (
                    negativeSpaceStats.holdNoDrill.map((s) => (
                      <div key={s.id} className="text-neutral-200">
                        <span className="font-mono text-amber-300">{s.id}</span> ·{" "}
                        {sectorClarityMap[s.id].noDrillBecauseSignal
                          ? `Señal distorsionada (${sectorClarityMap[s.id].clarityScore}/100)`
                          : sectorEvaluations[s.id].effectiveState}
                      </div>
                    ))
                  )}
                </div>

                <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                  <div className="font-mono font-semibold text-emerald-400">
                    VIABLE PARA VALIDACIÓN ({negativeSpaceStats.viable.length})
                  </div>
                  {negativeSpaceStats.viable.length === 0 ? (
                    <p className="text-neutral-400">Ningún sector supera todos los filtros actualmente.</p>
                  ) : (
                    negativeSpaceStats.viable.map((s) => (
                      <div key={s.id} className="text-neutral-200">
                        <span className="font-mono text-emerald-300">{s.id}</span> · ICT{" "}
                        <span className="tabular-nums font-mono">
                          {sectorEvaluations[s.id].finalScoreGeometric.toFixed(1)}
                        </span>{" "}
                        · Señal {sectorClarityMap[s.id].clarityStatus}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Engine Toolbar: Mode Switch, Weight Validator & Actions */}
            <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 rounded-lg bg-black border border-white/10">
                  <button
                    onClick={() => setFormulaMode("GEOMETRICA")}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                      formulaMode === "GEOMETRICA"
                        ? "bg-cyan-950/80 text-cyan-300 border border-cyan-400/50"
                        : "text-neutral-400 hover:text-white border border-transparent"
                    }`}
                  >
                    Geométrica (Estricta)
                  </button>
                  <button
                    onClick={() => setFormulaMode("LINEAL")}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                      formulaMode === "LINEAL"
                        ? "bg-neutral-800 text-white border border-white/20"
                        : "text-neutral-400 hover:text-white border border-transparent"
                    }`}
                  >
                    Lineal (Referencia)
                  </button>
                </div>

                <div className="text-xs font-mono text-neutral-400 flex flex-wrap items-center gap-2">
                  <span>
                    Suma de pesos:{" "}
                    <strong className={selectedIct.weightsValid ? "text-emerald-400" : "text-amber-400"}>
                      {(selectedIct.weightsSum * 100).toFixed(1)}%
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Exclusión negativa: {negativeSpaceStats.blockedCount + negativeSpaceStats.discardCount}/{negativeSpaceStats.total} ({negativeSpaceStats.excludedPct}%)
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowWeightEditor((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:border-cyan-400/40 text-xs text-neutral-200 transition cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{showWeightEditor ? "Ocultar pesos" : "Ajustar pesos"}</span>
                </button>
                <button
                  onClick={() => setShowAddSectorForm((v) => !v)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:border-cyan-400/40 text-xs text-neutral-200 transition cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Nuevo sector</span>
                </button>
                <button
                  onClick={handleResetIctEngine}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:border-white/25 text-xs text-neutral-300 transition cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restaurar</span>
                </button>
                <button
                  onClick={handleExportIctJson}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-xs text-cyan-300 transition cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Exportar JSON</span>
                </button>
              </div>
            </div>

            {/* Optional Weight Editor Drawer */}
            {showWeightEditor && (
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-sm font-semibold text-white">
                      Ponderación de las 8 Variables (Exponente Geométrico wᵢ)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Si la suma difiere de 100%, el motor normaliza internamente y muestra el estado de validación.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleNormalizeWeights}
                      className="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-xs text-emerald-300 transition cursor-pointer"
                    >
                      Normalizar a 100%
                    </button>
                    <button
                      onClick={() => setWeights(CANONICAL_ICT_WEIGHTS)}
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:border-white/25 text-xs text-neutral-300 transition cursor-pointer"
                    >
                      Pesos canónicos
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5 text-xs">
                  {ICT_VARIABLE_META.map((meta) => (
                    <div key={meta.key} className="p-2.5 rounded-lg bg-black border border-white/10 space-y-1.5">
                      <div className="font-mono text-cyan-400 font-semibold">{meta.code}</div>
                      <div className="text-[11px] text-neutral-400 truncate">{meta.label}</div>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step={1}
                        value={Math.round(weights[meta.key] * 100)}
                        onChange={(e) => {
                          const pct = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                          setWeights((prev) => ({ ...prev, [meta.key]: pct / 100 }));
                        }}
                        className="w-full px-2 py-1 rounded bg-neutral-950 border border-white/10 font-mono text-white tabular-nums focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Optional Add Sector Form */}
            {showAddSectorForm && (
              <form
                onSubmit={handleAddSector}
                className="p-4 rounded-xl bg-neutral-950 border border-cyan-500/30 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
              >
                <input
                  type="text"
                  value={newSectorName}
                  onChange={(e) => setNewSectorName(e.target.value)}
                  placeholder="Nombre del nuevo sector territorial (ej. Cuenca Altiplano Este)"
                  className="flex-1 px-3 py-2 rounded-lg bg-black border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-cyan-950/60 border border-cyan-400/50 text-cyan-300 text-xs font-medium hover:bg-cyan-500/20 transition cursor-pointer"
                  >
                    Agregar sector
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddSectorForm(false)}
                    className="px-3 py-2 rounded-lg border border-white/10 text-xs text-neutral-400 hover:text-white transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {/* Ranked Sector Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {rankedSectors.map((s) => {
                const res = sectorEvaluations[s.id];
                const activeScore =
                  formulaMode === "GEOMETRICA" ? res.finalScoreGeometric : res.finalScoreLinear;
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
                        className={`tabular-nums font-semibold ${
                          res.tier === "BLOCKED" || res.tier === "DISCARD"
                            ? "text-red-400"
                            : res.tier === "PRIORITY"
                            ? "text-emerald-400"
                            : "text-amber-400"
                        }`}
                      >
                        {res.redBlocked ? "ICT 0 · BLOQ." : `ICT ${activeScore.toFixed(1)}`}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white truncate">{s.name}</div>
                    <div className="text-[11px] font-mono text-neutral-400 truncate">
                      {sectorClarityMap[s.id].noDrillBecauseSignal && !res.redBlocked
                        ? "RETENIDO · SEÑAL DISTORSIONADA"
                        : res.effectiveState}
                    </div>
                    <div className="text-[11px] font-mono text-neutral-500 flex items-center justify-between pt-1 border-t border-white/5 tabular-nums">
                      <span>Geom {res.finalScoreGeometric.toFixed(1)}</span>
                      <span>Clar. {sectorClarityMap[s.id].clarityScore}</span>
                      <span>Δ {res.convergenceDelta.toFixed(1)}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Interactive 8-Variable Engine + Live Result & Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left 7 cols: 8 Variables + Formula Summary */}
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
                  <div className="space-y-1">
                    <h2 className="text-base font-semibold text-white">
                      Evaluador Geométrico ICT · {selectedSector.name}
                    </h2>
                    <p className="text-xs font-mono text-neutral-400">
                      ICT = (∏ xᵢ^wᵢ) × (1 − penalización_amarilla/100) · Capa Roja ⇒ ICT = 0
                    </p>
                  </div>
                  <div className="text-right font-mono">
                    <div
                      className={`text-2xl font-bold tabular-nums ${
                        selectedIct.tier === "BLOCKED" || selectedIct.tier === "DISCARD"
                          ? "text-red-400"
                          : selectedIct.tier === "PRIORITY"
                          ? "text-emerald-400"
                          : "text-amber-400"
                      }`}
                    >
                      {selectedIct.redBlocked
                        ? "0.00 · BLOQUEADO"
                        : `${(formulaMode === "GEOMETRICA"
                            ? selectedIct.finalScoreGeometric
                            : selectedIct.finalScoreLinear
                          ).toFixed(2)} / 100`}
                    </div>
                    <div className="text-[11px] text-neutral-400">{selectedIct.effectiveState}</div>
                  </div>
                </div>

                {/* Metric Comparison Row */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-0.5">
                    <div className="text-neutral-500">Geométrico base</div>
                    <div className="text-base font-semibold text-cyan-300 tabular-nums">
                      {selectedIct.geometricRaw.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-0.5">
                    <div className="text-neutral-500">Lineal ref.</div>
                    <div className="text-base font-semibold text-neutral-200 tabular-nums">
                      {selectedIct.linearRaw.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-0.5">
                    <div className="text-neutral-500">Dispersión (Δ)</div>
                    <div className="text-base font-semibold text-amber-300 tabular-nums">
                      {selectedIct.convergenceDelta.toFixed(2)}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-black border border-white/10 space-y-0.5">
                    <div className="text-neutral-500">Factor Amarillo</div>
                    <div className="text-base font-semibold text-white tabular-nums">
                      ×{selectedIct.yellowMultiplier.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* 8 Variable Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {ICT_VARIABLE_META.map((meta) => {
                    const weightPct = (
                      (weights[meta.key] / (selectedIct.weightsSum || 1)) *
                      100
                    ).toFixed(0);
                    const value = selectedSector[meta.key];
                    const term = selectedIct.termBreakdown.find((t) => t.key === meta.key);
                    return (
                      <div
                        key={meta.key}
                        className="p-3 rounded-lg bg-black border border-white/10 space-y-1.5"
                      >
                        <div className="flex items-center justify-between font-mono">
                          <span className="text-neutral-200">
                            {meta.code} · {meta.label} ({weightPct}%)
                          </span>
                          <span
                            className={`font-semibold tabular-nums ${
                              value === 0 ? "text-red-400" : "text-cyan-300"
                            }`}
                          >
                            {value}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={value}
                          onChange={(e) =>
                            updateSelectedSectorField({
                              [meta.key]: Number(e.target.value),
                            } as Partial<SectorCandidate>)
                          }
                          className="w-full accent-cyan-400 cursor-pointer"
                        />
                        <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500 tabular-nums">
                          <span>{meta.domain}</span>
                          <span>x^w = {term?.geometricFactor.toFixed(3)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Verdict & Expanded Formula */}
                <div
                  className={`p-3.5 rounded-lg border text-xs space-y-1.5 ${
                    selectedIct.redBlocked || selectedIct.zeroPillars.length > 0
                      ? "bg-red-950/25 border-red-500/40 text-red-200"
                      : selectedIct.yellowPenaltyTotal > 0
                      ? "bg-amber-950/20 border-amber-500/30 text-amber-100"
                      : "bg-emerald-950/20 border-emerald-500/30 text-emerald-100"
                  }`}
                >
                  <div className="font-medium flex items-center gap-2">
                    {selectedIct.redBlocked || selectedIct.zeroPillars.length > 0 ? (
                      <Ban className="w-4 h-4 text-red-400 shrink-0" />
                    ) : selectedIct.yellowPenaltyTotal > 0 ? (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    )}
                    <span>{selectedIct.exclusionSummary}</span>
                  </div>
                  <div className="font-mono text-[11px] text-neutral-300 break-all">
                    {selectedIct.formulaExpression}
                  </div>
                </div>
              </div>

              {/* Right 5 cols: Radar + Comparison Chart */}
              <div className="lg:col-span-5 flex flex-col gap-6">
                <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Perfil de Convergencia de 8 Pilares
                    </h3>
                    <p className="text-xs text-neutral-400">
                      La media geométrica penaliza asimetrías: un solo pilar crítico bajo reduce todo el índice.
                    </p>
                  </div>

                  <div className="h-[250px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart
                        data={ICT_VARIABLE_META.map((m) => ({
                          pillar: m.code,
                          value: selectedSector[m.key],
                        }))}
                      >
                        <PolarGrid stroke="#262626" />
                        <PolarAngleAxis dataKey="pillar" stroke="#a3a3a3" fontSize={11} />
                        <Radar
                          name={selectedSector.id}
                          dataKey="value"
                          stroke={
                            selectedIct.tier === "BLOCKED" || selectedIct.tier === "DISCARD"
                              ? "#ef4444"
                              : "#22d3ee"
                          }
                          fill={
                            selectedIct.tier === "BLOCKED" || selectedIct.tier === "DISCARD"
                              ? "#ef4444"
                              : "#22d3ee"
                          }
                          fillOpacity={0.22}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Comparativa Geométrica vs. Lineal
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Efecto de exclusión de Capa Roja y atenuación de Capa Amarilla por sector
                    </p>
                  </div>

                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={rankedSectors.map((s) => ({
                          id: s.id,
                          Geometrica: sectorEvaluations[s.id].finalScoreGeometric,
                          Lineal: sectorEvaluations[s.id].finalScoreLinear,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                        <XAxis dataKey="id" stroke="#a3a3a3" fontSize={11} />
                        <YAxis domain={[0, 100]} stroke="#a3a3a3" fontSize={11} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: "#0a0a0a",
                            border: "1px solid rgba(255,255,255,0.15)",
                            fontSize: "12px",
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: "11px" }} />
                        <Bar dataKey="Geometrica" name="ICT Geométrico" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Lineal" name="Lineal Ref." fill="#525252" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Three Exclusion Layer Validation Matrix (Red / Yellow / Green) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Red Layer */}
              <div className="p-5 rounded-xl bg-neutral-950 border border-red-500/25 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="text-sm font-semibold text-red-400">
                    Capa Roja · Exclusión Absoluta
                  </h3>
                  <span className="text-xs font-mono text-red-300">
                    {selectedIct.redBlocked ? `${selectedIct.redActiveReasons.length} ACTIVA(S)` : "DESPEJADA"}
                  </span>
                </div>
                <p className="text-xs text-neutral-400">
                  Cualquier coincidencia fija ICT = 0 sin excepción y bloquea la exploración.
                </p>
                <div className="space-y-2">
                  {(Object.keys(RED_LAYER_RULES) as RedLayerKey[]).map((key) => {
                    const active = selectedSector.redFlags[key];
                    const rule = RED_LAYER_RULES[key];
                    return (
                      <button
                        key={key}
                        onClick={() => toggleRedFlag(key)}
                        className={`w-full p-2.5 rounded-lg border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                          active
                            ? "bg-red-950/35 border-red-500/50 text-red-200"
                            : "bg-black border-white/10 text-neutral-300 hover:border-red-500/30"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium">{rule.label}</div>
                          <div className="text-[11px] text-neutral-400">{rule.detail}</div>
                        </div>
                        <span className="text-[11px] font-mono shrink-0">
                          {active ? "BLOQ" : "NO"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Yellow Layer */}
              <div className="p-5 rounded-xl bg-neutral-950 border border-amber-500/25 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h3 className="text-sm font-semibold text-amber-300">
                    Capa Amarilla · Restricción Relativa
                  </h3>
                  <span className="text-xs font-mono text-amber-300 tabular-nums">
                    −{selectedIct.yellowPenaltyTotal}% (×{selectedIct.yellowMultiplier.toFixed(2)})
                  </span>
                </div>
                <p className="text-xs text-neutral-400">
                  No bloquea; atenúa multiplicativamente la convergencia según riesgo social o hídrico.
                </p>
                <div className="space-y-2">
                  {(Object.keys(YELLOW_LAYER_RULES) as YellowLayerKey[]).map((key) => {
                    const active = selectedSector.yellowFlags[key];
                    const rule = YELLOW_LAYER_RULES[key];
                    return (
                      <button
                        key={key}
                        onClick={() => toggleYellowFlag(key)}
                        className={`w-full p-2.5 rounded-lg border text-left transition cursor-pointer flex items-start justify-between gap-2 ${
                          active
                            ? "bg-amber-950/30 border-amber-500/50 text-amber-100"
                            : "bg-black border-white/10 text-neutral-300 hover:border-amber-500/30"
                        }`}
                      >
                        <div className="space-y-0.5">
                          <div className="text-xs font-medium">{rule.label}</div>
                          <div className="text-[11px] text-neutral-400">{rule.detail}</div>
                        </div>
                        <span className="text-[11px] font-mono shrink-0 tabular-nums">
                          {active ? `−${rule.penaltyPts}%` : "0%"}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <div className="p-2.5 rounded-lg bg-black border border-white/10 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="text-neutral-400">Ajuste adicional manual</span>
                    <span className="text-amber-300 tabular-nums">
                      −{selectedSector.yellowCustomPenalty}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={35}
                    value={selectedSector.yellowCustomPenalty}
                    onChange={(e) =>
                      updateSelectedSectorField({ yellowCustomPenalty: Number(e.target.value) })
                    }
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Green Layer */}
              <div className="p-5 rounded-xl bg-neutral-950 border border-emerald-500/25 space-y-3 flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <h3 className="text-sm font-semibold text-emerald-400">
                      Capa Verde · Potencial Territorial
                    </h3>
                    <span className="text-xs font-mono text-emerald-300 tabular-nums">
                      {selectedSector.greenResources.length}/6 recursos
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Registra objetivos estratégicos. Nunca invalida un bloqueo de Capa Roja ni un pilar en 0.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(Object.keys(GREEN_RESOURCE_LABELS) as GreenResourceKey[]).map((key) => {
                      const active = selectedSector.greenResources.includes(key);
                      return (
                        <button
                          key={key}
                          onClick={() => toggleGreenResource(key)}
                          className={`p-2.5 rounded-lg border text-left text-xs font-medium transition cursor-pointer ${
                            active
                              ? "bg-emerald-950/30 border-emerald-500/50 text-emerald-200"
                              : "bg-black border-white/10 text-neutral-400 hover:text-white"
                          }`}
                        >
                          {active ? "✓ " : "○ "}
                          {GREEN_RESOURCE_LABELS[key]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-black border border-white/10 text-xs space-y-1">
                  <div className="font-mono text-neutral-400">Validación de Capa Verde</div>
                  <div
                    className={`font-medium ${
                      selectedIct.greenValidated ? "text-emerald-400" : "text-amber-300"
                    }`}
                  >
                    {selectedIct.redBlocked
                      ? "Inhabilitada por Capa Roja activa"
                      : selectedIct.zeroPillars.length > 0
                      ? "Inhabilitada por pilar crítico en 0"
                      : selectedIct.greenActiveResources.length === 0
                      ? "Seleccione al menos un recurso estratégico"
                      : `Habilitada · ${selectedIct.greenActiveResources.join(", ")}`}
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Signal Clarity & Distortion Guard Panel */}
            <div
              className={`p-6 rounded-xl bg-neutral-950 border space-y-5 ${
                selectedClarity.clarityStatus === "DISTORSIONADA"
                  ? "border-red-500/35"
                  : selectedClarity.clarityStatus === "ATENUADA"
                  ? "border-amber-500/35"
                  : "border-cyan-500/30"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-white">
                      Control de Claridad de Señal · Frecuencias, Energía, Canales y Entornos
                    </h3>
                    <span className="text-xs font-mono text-neutral-400">
                      [{selectedSector.id}]
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400">
                    Aísla distorsiones electromagnéticas, conductivas, sísmicas o residuos de prueba antes de validar si corresponde perforar.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0">
                  <div className="text-right font-mono tabular-nums">
                    <div
                      className={`text-xs font-semibold ${
                        selectedClarity.clarityStatus === "CLARA"
                          ? "text-emerald-400"
                          : selectedClarity.clarityStatus === "ATENUADA"
                          ? "text-amber-300"
                          : "text-red-400"
                      }`}
                    >
                      SEÑAL {selectedClarity.clarityStatus}
                    </div>
                    <div className="text-sm text-white">
                      {selectedClarity.clarityScore.toFixed(1)}{" "}
                      <span className="text-xs text-neutral-500">/ 100</span>
                    </div>
                  </div>
                  <button
                    onClick={handlePurgeDistortions}
                    className="px-3.5 py-2 rounded-lg border border-cyan-400/40 bg-cyan-950/35 hover:bg-cyan-500/20 text-cyan-200 text-xs font-medium transition cursor-pointer whitespace-nowrap"
                  >
                    Purgar distorsiones
                  </button>
                </div>
              </div>

              {/* Live Verdict Callout */}
              <div
                className={`p-3.5 rounded-lg border text-xs flex flex-col md:flex-row md:items-center justify-between gap-2 ${
                  selectedClarity.noDrillBecauseSignal
                    ? "bg-red-950/25 border-red-500/40 text-red-200"
                    : selectedClarity.clarityStatus === "ATENUADA"
                    ? "bg-amber-950/20 border-amber-500/35 text-amber-100"
                    : "bg-emerald-950/20 border-emerald-500/30 text-emerald-200"
                }`}
              >
                <span className="font-medium">{selectedClarity.message}</span>
                <span className="font-mono tabular-nums shrink-0 text-neutral-200">
                  {applyClarityToIct ? (
                    <>
                      GPF {selectedSector.gpf} -&gt;{" "}
                      <strong className="text-cyan-300">
                        {Math.round(selectedSector.gpf * (0.4 + 0.6 * selectedClarity.signalFactor))}
                      </strong>{" "}
                      (×{selectedClarity.signalFactor.toFixed(2)})
                    </>
                  ) : (
                    <>GPF sin ajuste ({selectedSector.gpf}) · modo solo lectura</>
                  )}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Frequency Band + Energy SNR + Channel Isolation */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="text-xs font-mono text-neutral-400">
                      Banda de Frecuencia Operativa
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(Object.keys(FREQUENCY_BAND_META) as FrequencyBandKey[]).map((bandKey) => {
                        const meta = FREQUENCY_BAND_META[bandKey];
                        const active = selectedSector.signalClarity.frequencyBand === bandKey;
                        return (
                          <button
                            key={bandKey}
                            onClick={() => updateSignalClarity({ frequencyBand: bandKey })}
                            className={`p-3 rounded-lg border text-left transition cursor-pointer space-y-1 ${
                              active
                                ? "bg-cyan-950/45 border-cyan-400/50 text-white"
                                : "bg-black border-white/10 text-neutral-400 hover:border-white/25 hover:text-neutral-200"
                            }`}
                          >
                            <div className="text-xs font-semibold">{meta.label}</div>
                            <div className="text-[11px] font-mono text-cyan-300 tabular-nums">
                              {meta.range}
                            </div>
                            <div className="text-[11px] text-neutral-400 leading-snug">
                              {meta.focus}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Energy SNR Slider */}
                  <div className="p-3.5 rounded-lg bg-black border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-neutral-300">Energía de Señal (SNR)</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          selectedSector.signalClarity.energySnrDb < 10
                            ? "text-red-400"
                            : selectedSector.signalClarity.energySnrDb < 20
                            ? "text-amber-300"
                            : "text-emerald-400"
                        }`}
                      >
                        {selectedSector.signalClarity.energySnrDb.toFixed(0)} dB
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={45}
                      step={1}
                      value={selectedSector.signalClarity.energySnrDb}
                      onChange={(e) =>
                        updateSignalClarity({ energySnrDb: Number(e.target.value) })
                      }
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                      <span>0 dB · ruido</span>
                      <span>10 dB · umbral mín.</span>
                      <span>45 dB · óptima</span>
                    </div>
                  </div>

                  {/* Channel Isolation Slider */}
                  <div className="p-3.5 rounded-lg bg-black border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-neutral-300">Aislamiento entre Canales</span>
                      <span
                        className={`tabular-nums font-semibold ${
                          selectedSector.signalClarity.channelIsolationPct < 55
                            ? "text-red-400"
                            : selectedSector.signalClarity.channelIsolationPct < 80
                            ? "text-amber-300"
                            : "text-emerald-400"
                        }`}
                      >
                        {selectedSector.signalClarity.channelIsolationPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={selectedSector.signalClarity.channelIsolationPct}
                      onChange={(e) =>
                        updateSignalClarity({ channelIsolationPct: Number(e.target.value) })
                      }
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] font-mono text-neutral-500">
                      <span>0% · cruce total</span>
                      <span>75% · aceptable</span>
                      <span>100% · aislado</span>
                    </div>
                  </div>
                </div>

                {/* Right: 5 Distorting Environments */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-neutral-400">
                      Entornos y Fuentes que Distorsionan la Señal
                    </span>
                    <span className="text-amber-300 tabular-nums">
                      Penalización: −{selectedClarity.distortionPenaltyPct}%
                    </span>
                  </div>
                  <div className="space-y-2">
                    {(Object.keys(DISTORTION_SOURCE_RULES) as DistortionSourceKey[]).map((key) => {
                      const rule = DISTORTION_SOURCE_RULES[key];
                      const active = selectedSector.signalClarity.distortionSources[key];
                      const isHardHold = Boolean(rule.hardHold);
                      return (
                        <button
                          key={key}
                          onClick={() => toggleDistortionSource(key)}
                          className={`w-full p-3 rounded-lg border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                            active
                              ? isHardHold
                                ? "bg-red-950/35 border-red-500/60 text-red-100"
                                : "bg-amber-950/30 border-amber-500/50 text-amber-100"
                              : "bg-black border-white/10 text-neutral-300 hover:border-white/25"
                          }`}
                        >
                          <div className="space-y-0.5">
                            <div className="text-xs font-medium flex flex-wrap items-center gap-2">
                              <span>{rule.label}</span>
                              {isHardHold && (
                                <span className="text-[10px] font-mono text-red-300 border border-red-500/40 px-1.5 py-0.5 rounded">
                                  NO PERFORAR
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-neutral-400">{rule.detail}</div>
                          </div>
                          <span
                            className={`text-[11px] font-mono shrink-0 tabular-nums ${
                              active
                                ? isHardHold
                                  ? "text-red-300 font-semibold"
                                  : "text-amber-300 font-semibold"
                                : "text-neutral-500"
                            }`}
                          >
                            {active ? `ACTIVA (−${rule.penaltyPct}%)` : `INACTIVA`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-neutral-400 tabular-nums">
                <span>
                  SNR norm.: <strong className="text-neutral-200">{selectedClarity.snrNormalized}%</strong> · Aislamiento:{" "}
                  <strong className="text-neutral-200">{selectedClarity.channelIsolationPct}%</strong> · Distorsión:{" "}
                  <strong className="text-neutral-200">−{selectedClarity.distortionPenaltyPct}%</strong>
                </span>
                <span>
                  Activas:{" "}
                  <strong className="text-neutral-200">
                    {selectedClarity.activeDistortions.length}
                  </strong>{" "}
                  / 5 · Factor señal:{" "}
                  <strong className="text-cyan-300">×{selectedClarity.signalFactor.toFixed(2)}</strong>
                </span>
              </div>
            </div>

            {/* Step-by-Step Term Breakdown & SHA-256 Evaluation Audit */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base font-semibold text-white">
                    Desglose Matemático por Variable &amp; Registro SHA-256
                  </h3>
                  <p className="text-xs text-neutral-400">
                    Verifica cada término xᵢ^wᵢ del producto geométrico y sella una instantánea auditable con Web Crypto SHA-256
                  </p>
                </div>
                <button
                  onClick={handleRecordAuditSnapshot}
                  disabled={isHashing}
                  className="px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
                >
                  {isHashing ? "Calculando SHA-256..." : "Registrar evaluación"}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400 font-mono">
                      <th className="py-2 pr-3">Variable</th>
                      <th className="py-2 pr-3">Valor (xᵢ)</th>
                      <th className="py-2 pr-3">Peso norm. (wᵢ)</th>
                      <th className="py-2 pr-3">Factor geom. (xᵢ^wᵢ)</th>
                      <th className="py-2">Aporte lineal (wᵢ·xᵢ)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono tabular-nums">
                    {selectedIct.termBreakdown.map((term) => (
                      <tr key={term.key}>
                        <td className="py-2.5 pr-3 text-white">
                          <span className="text-cyan-400 font-semibold">{term.code}</span>{" "}
                          <span className="font-sans text-neutral-300">{term.label}</span>
                        </td>
                        <td
                          className={`py-2.5 pr-3 ${
                            term.value === 0 ? "text-red-400 font-semibold" : "text-neutral-200"
                          }`}
                        >
                          {term.value.toFixed(0)}
                        </td>
                        <td className="py-2.5 pr-3 text-neutral-300">
                          {(term.normalizedWeight * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 pr-3 text-cyan-300">
                          {term.geometricFactor.toFixed(4)}
                        </td>
                        <td className="py-2.5 text-neutral-400">
                          {term.linearContribution.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {auditSnapshots.length > 0 && (
                <div className="pt-3 border-t border-white/10 space-y-2">
                  <div className="text-xs font-mono text-neutral-400">
                    Instantáneas registradas en esta sesión ({auditSnapshots.length})
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/10 text-neutral-500 font-mono">
                          <th className="py-2 pr-3">ID</th>
                          <th className="py-2 pr-3">Sector</th>
                          <th className="py-2 pr-3">Geom / Lin</th>
                          <th className="py-2 pr-3">Estado</th>
                          <th className="py-2">Hash SHA-256 (Web Crypto)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 font-mono tabular-nums">
                        {auditSnapshots.map((snap) => (
                          <tr key={snap.id}>
                            <td className="py-2 pr-3 text-cyan-400">{snap.id}</td>
                            <td className="py-2 pr-3 text-white">{snap.sectorId}</td>
                            <td className="py-2 pr-3 text-neutral-200">
                              {snap.ictGeometric.toFixed(2)} / {snap.ictLinear.toFixed(2)}
                            </td>
                            <td
                              className={`py-2 pr-3 ${
                                snap.redBlocked ? "text-red-400" : "text-emerald-400"
                              }`}
                            >
                              {snap.tier}
                            </td>
                            <td className="py-2 text-neutral-400">
                              {snap.sha256.slice(0, 24)}…
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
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
