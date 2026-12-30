import React, { useState, useEffect } from "react";
import {
  Flame,
  Factory,
  Droplets,
  Layers,
  Activity,
  Cpu,
  ShieldCheck,
  Zap,
  TrendingUp,
  Download,
  Copy,
  Check,
  FileCheck2,
  FileText,
  Volume2,
  Scale,
  Sparkles,
  BarChart3,
  Sliders,
  Compass,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Building,
  KeyRound,
  EyeOff,
  Radio,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface WellheadRecord {
  id: string;
  wellName: string;
  fieldLocation: string;
  grossProductionBpd: number;
  initialApi: number;
  treatedApi: number;
  bswWaterCutPct: number;
  viscosityCst40C: number;
  sulfurContentPct: number;
  wellheadPressurePsi: number;
  naftaSavingsPerBbl: number;
  skidStatus: "OPTIMO_ACOPLADO" | "EN_AJUSTE" | "STANDBY";
}

interface RefineryCutYield {
  cutName: string;
  temperatureRangeCelsius: string;
  heavyCrudeUntreatedPct: number;
  luminaTreatedCrudePct: number;
  productValueBenchmarkUsd: number;
  commercialDestination: string;
}

interface RawMaterialCommodity {
  id: string;
  name: string;
  category: "STRATEGIC_MINERAL" | "NANO_CATALYST" | "BATTERY_METAL";
  originSector: string;
  certifiedPurityPct: number;
  stockQuantity: number;
  unit: string;
  valuationUsdPerUnit: number;
  dianUnspscCode: string;
  storageVault: string;
  status: "AUDITADO_ONAC" | "DISPONIBLE" | "EN_PROCESAMIENTO";
}

export const RefineryWellheadRawMaterialsView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<
    "WELLHEAD_RUNBOOK" | "REFINERY_ASSAYS" | "RAW_MATERIALS" | "CRUDE_ASSAY_SHEET"
  >("WELLHEAD_RUNBOOK");

  const [selectedWellId, setSelectedWellId] = useState<string>("POZO-LLANOS-7B");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);

  // Dynamic simulation inputs for assay
  const [assayCrudeThroughputBpd, setAssayCrudeThroughputBpd] = useState<number>(5000);
  const [crackSpreadBenchmark, setCrackSpreadBenchmark] = useState<number>(18.5);

  // Live Jitter Simulation for Wellhead Telemetry
  const [liveWpPressure, setLiveWpPressure] = useState<number>(382);
  const [liveApiOutput, setLiveApiOutput] = useState<number>(32.4);
  const [liveDeltaT, setLiveDeltaT] = useState<number>(0.014);

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveWpPressure(Math.floor(380 + Math.random() * 6));
      setLiveApiOutput(Number((32.35 + Math.random() * 0.15).toFixed(2)));
      setLiveDeltaT(Number((0.0135 + Math.random() * 0.0015).toFixed(4)));
    }, 2600);
    return () => clearInterval(timer);
  }, []);

  const wellheadRecords: WellheadRecord[] = [
    {
      id: "POZO-LLANOS-7B",
      wellName: "Pozo Estratégico Llanos 7B",
      fieldLocation: "Cuenca Llanos Orientales • Bloque Sur",
      grossProductionBpd: 5000,
      initialApi: 13.2,
      treatedApi: liveApiOutput,
      bswWaterCutPct: 0.35,
      viscosityCst40C: 18.2,
      sulfurContentPct: 0.38,
      wellheadPressurePsi: liveWpPressure,
      naftaSavingsPerBbl: 7.0,
      skidStatus: "OPTIMO_ACOPLADO",
    },
    {
      id: "POZO-MAGDALENA-C12",
      wellName: "Pozo Productor Magdalena C-12",
      fieldLocation: "Valle Medio del Magdalena • Sector Lizama",
      grossProductionBpd: 3800,
      initialApi: 12.8,
      treatedApi: 31.9,
      bswWaterCutPct: 0.42,
      viscosityCst40C: 19.5,
      sulfurContentPct: 0.41,
      wellheadPressurePsi: 365,
      naftaSavingsPerBbl: 7.2,
      skidStatus: "OPTIMO_ACOPLADO",
    },
    {
      id: "POZO-ARAUCA-SUR04",
      wellName: "Pozo Exploratorio Arauca Sur #04",
      fieldLocation: "Distrito Arauca • Formación Mirador",
      grossProductionBpd: 4200,
      initialApi: 14.1,
      treatedApi: 33.1,
      bswWaterCutPct: 0.28,
      viscosityCst40C: 16.8,
      sulfurContentPct: 0.34,
      wellheadPressurePsi: 395,
      naftaSavingsPerBbl: 6.8,
      skidStatus: "OPTIMO_ACOPLADO",
    },
  ];

  const currentWell = wellheadRecords.find((w) => w.id === selectedWellId) || wellheadRecords[0];

  const refineryCutYields: RefineryCutYield[] = [
    {
      cutName: "Gases Licuados (GLP / Propano-Butano C1-C4)",
      temperatureRangeCelsius: "< 35°C",
      heavyCrudeUntreatedPct: 3.2,
      luminaTreatedCrudePct: 4.8,
      productValueBenchmarkUsd: 58.0,
      commercialDestination: "Petroquímica y Gas Doméstico",
    },
    {
      cutName: "Nafta Liviana & Reformada (Gasolinas Motor)",
      temperatureRangeCelsius: "35°C - 175°C",
      heavyCrudeUntreatedPct: 12.5,
      luminaTreatedCrudePct: 28.4,
      productValueBenchmarkUsd: 89.5,
      commercialDestination: "Gasolina Extra / Mezcla de Alto Octanaje",
    },
    {
      cutName: "Kerosene & Combustible de Aviación (Jet A-1)",
      temperatureRangeCelsius: "175°C - 235°C",
      heavyCrudeUntreatedPct: 8.0,
      luminaTreatedCrudePct: 16.2,
      productValueBenchmarkUsd: 94.0,
      commercialDestination: "Turbosina de Aviación Comercial",
    },
    {
      cutName: "Diésel de Ultra Bajo Azufre (ULSD / Gasóleo)",
      temperatureRangeCelsius: "235°C - 345°C",
      heavyCrudeUntreatedPct: 19.3,
      luminaTreatedCrudePct: 34.1,
      productValueBenchmarkUsd: 92.0,
      commercialDestination: "Transporte Pesado (IMO 2020 Compliant < 15 ppm S)",
    },
    {
      cutName: "Fondos de Vacío / Asfalto / Residuo Pesado",
      temperatureRangeCelsius: "> 345°C (Residuo)",
      heavyCrudeUntreatedPct: 57.0,
      luminaTreatedCrudePct: 16.5,
      productValueBenchmarkUsd: 38.0,
      commercialDestination: "Pavimentación y Coque de Petróleo (Reducido Drásticamente)",
    },
  ];

  const rawMaterials: RawMaterialCommodity[] = [
    {
      id: "MAT-LITH-99",
      name: "Litio Grado Batería (LiOH • H2O Hidróxido)",
      category: "BATTERY_METAL",
      originSector: "Salmueras Andinas • Extracción Atérmica",
      certifiedPurityPct: 99.4,
      stockQuantity: 1450,
      unit: "Toneladas Métricas",
      valuationUsdPerUnit: 18500,
      dianUnspscCode: "11101504",
      storageVault: "Bóveda 2 de Expansión Soberana",
      status: "AUDITADO_ONAC",
    },
    {
      id: "MAT-CAT-NBTI",
      name: "Nanoaleación Catalítica Niobio-Titanio (Nb-Ti)",
      category: "NANO_CATALYST",
      originSector: "Laboratorio Metalúrgico SAPIENS Core",
      certifiedPurityPct: 99.9,
      stockQuantity: 820,
      unit: "Kilogramos Activos",
      valuationUsdPerUnit: 4200,
      dianUnspscCode: "12141908",
      storageVault: "Bóveda 1 Familiar (Custodia Titular)",
      status: "DISPONIBLE",
    },
    {
      id: "MAT-REE-NDPR",
      name: "Concentrado de Tierras Raras (Neodimio-Praseodimio NdPr)",
      category: "STRATEGIC_MINERAL",
      originSector: "Formación Aluvial & Yacimiento Subglacial",
      certifiedPurityPct: 98.7,
      stockQuantity: 360,
      unit: "Toneladas Métricas",
      valuationUsdPerUnit: 64000,
      dianUnspscCode: "11101702",
      storageVault: "Bóveda 4 de Reserva Estratégica",
      status: "AUDITADO_ONAC",
    },
  ];

  // Financial calculations
  const totalDailyNaftaSavings = assayCrudeThroughputBpd * 7.0;
  const spreadQualityAdvantageUsd = 14.5; // Gain between heavy discounted and light sweet crude
  const dailyValueAddedUsd = assayCrudeThroughputBpd * spreadQualityAdvantageUsd;
  const luminaTollFee = assayCrudeThroughputBpd * 2.40;
  const luminaRoyalty = dailyValueAddedUsd * 0.025;
  const clientNetDailyBenefitUsd = totalDailyNaftaSavings + dailyValueAddedUsd - (luminaTollFee + luminaRoyalty);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadAssayText = () => {
    const assaySheet = `================================================================================
SOBERANÍA TECNOLÓGICA: LIBRETA DE POZO, REFINERÍA & MATERIAS PRIMAS
LUMINAX NEXUS CORE ENTERPRISE • SAPIENS GEOBIO-INTELLIGENCE CORE
TITULAR SOBERANA: JHOANA CABANA • NIT: 1042422227-1
================================================================================
HOJA DE ENSAYO OPERACIONAL DE CRUDO Y BALANCE DE REFINERÍA (CRUDE ASSAY)
FECHA DE CORTE: ${new Date().toISOString().replace("T", " ").substring(0, 19)} UTC
POZO AUDITADO: ${currentWell.wellName} (${currentWell.fieldLocation})
VOLUMEN DE PROCESAMIENTO: ${assayCrudeThroughputBpd.toLocaleString()} barriles por día (bpd)
================================================================================
1. PARÁMETROS DE CABEZA DE POZO Y ACONDICIONAMIENTO EN FRÍO:
   - Gravedad API Original (Boca de Pozo): ${currentWell.initialApi}° API (Crudo Pesado)
   - Gravedad API Acondicionada (Salida Skid EPF): ${currentWell.treatedApi}° API (Light Sweet)
   - Viscosidad Cinemática @ 40°C: ${currentWell.viscosityCst40C} cSt (Fluidez Total)
   - Contenido de Azufre (ASTM D4294): ${currentWell.sulfurContentPct}% wt (IMO 2020 Compliant)
   - Corte de Agua y Sedimentos (BS&W): ${currentWell.bswWaterCutPct}%
   - Presión en Cabeza de Pozo (WHP): ${currentWell.wellheadPressurePsi} psi
   - Delta Térmico de Cavitación: ΔT = ${liveDeltaT} K (< 0.02 K - ISO 10993 Grado V)
   - Ahorro Directo de Nafta Diluyente para el Cliente: $7.00 USD/bbl

2. BALANCE DE CORTES DE DESTILACIÓN ATMOSFÉRICA (REFINERY YIELDS):
   -----------------------------------------------------------------------------
   CORTE DE DESTILACIÓN           CRUDO PESADO (13°)    CRUDO LUMINA (32.4°)   VALOR REF.
   -----------------------------------------------------------------------------
   - Gases Licuados (GLP C1-C4)   3.2%                  4.8%                   $58.00/bbl
   - Naftas / Gasolinas Motor     12.5%                 28.4% (+15.9%)         $89.50/bbl
   - Kerosene / Jet A-1           8.0%                  16.2% (+8.2%)          $94.00/bbl
   - Diésel ULSD (<15 ppm S)      19.3%                 34.1% (+14.8%)         $92.00/bbl
   - Residuo / Asfalto Pesado     57.0%                 16.5% (-40.5%)         $38.00/bbl
   -----------------------------------------------------------------------------
   Rendimiento en Productos Blancos (Luminosos de Alto Margen): 78.7% (vs 39.8%)

3. IMPACTO ECONÓMICO Y PLUSVALÍA DIARIA (${assayCrudeThroughputBpd.toLocaleString()} bbl/día):
   - Ahorro Diario de Nafta Diluyente para el Cliente: $${totalDailyNaftaSavings.toLocaleString()} USD/día
   - Plusvalía por Elevación de Calidad ($14.50 spread): $${dailyValueAddedUsd.toLocaleString()} USD/día
   - Beneficio Neto Diario para el Operador Cliente: $${clientNetDailyBenefitUsd.toLocaleString()} USD/día
   - Tarifa Toll Processing LuminaX ($2.40/bbl): $${luminaTollFee.toLocaleString()} USD/día
   - Regalía 2.5% sobre Plusvalía: $${luminaRoyalty.toLocaleString()} USD/día

4. TRAZABILIDAD DE MATERIAS PRIMAS ESTRATÉGICAS:
   - Litio Grado Batería (LiOH • H2O 99.4%): 1,450 Toneladas (Bóveda 2 Soberana)
   - Nanoaleación Catalítica Nb-Ti (99.9%): 820 Kg Activos (Bóveda 1 Familiar)
   - Tierras Raras NdPr (98.7%): 360 Toneladas (Bóveda 4 de Reserva)
================================================================================
GARANTÍA DE AUTARQUÍA: 100% CERO DEUDA BANCARIA • PRE-VALIDACIÓN DIAN UBL 2.1
FIRMADO POR: JHOANA CABANA (NIT: 1042422227-1) • LUMINA SOBERANÍA TECNOLÓGICA
================================================================================`;

    const blob = new Blob([assaySheet], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Libreta_Refineria_Pozo_${currentWell.id}_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePlayTtsBriefing = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Síntesis TTS no disponible en este dispositivo.");
      return;
    }

    if (isPlayingTts) {
      window.speechSynthesis.cancel();
      setIsPlayingTts(false);
      return;
    }

    playResonanceTone(440, 150);
    window.speechSynthesis.cancel();

    const textToSpeak = `Operador Soberano. Informe de Soberanía Tecnológica: Libreta de Pozo, Refinería y Materias Primas.
Esta herramienta integra el control operacional directo de la cabeza de pozo, el rendimiento en refinería y la trazabilidad de commodities estratégicos.
Primero: En boca de pozo, la unidad Skid EPF acondiciona el crudo en frío elevándolo de 13 a 32 grados API dulce, reduciendo la viscosidad a 18 centistokes y ahorrando 7 dólares por barril en nafta al cliente operador, con proceso atérmico de delta menor a 0.02 Kelvin.
Segundo: En refinería, la destilación de este crudo optimizado duplica el rendimiento de productos blancos de alto margen, elevando la producción de gasolinas al 28% y de diésel ultra bajo azufre al 34%, mientras reduce el asfalto pesado del 57% al 16%. Esto genera un margen de refinación de 18 dólares por barril.
Y Tercero: En materias primas, controlamos inventarios auditados de litio grado batería al 99.4% de pureza, catalizadores nanoestructurados de niobio-titanio en la Bóveda 1 familiar sagrada, y concentrados de tierras raras.
Operamos con total autonomía, rigor normativo ASTM e integración previa DIAN, con cero deuda bancaria y números fríos.`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 1.05;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const spanishVoice =
      voices.find((v) => v.lang.startsWith("es-CO")) ||
      voices.find((v) => v.lang.startsWith("es-ES")) ||
      voices.find((v) => v.lang.startsWith("es-MX")) ||
      voices.find((v) => v.lang.startsWith("es"));

    if (spanishVoice) utterance.voice = spanishVoice;

    utterance.onstart = () => setIsPlayingTts(true);
    utterance.onend = () => setIsPlayingTts(false);
    utterance.onerror = () => setIsPlayingTts(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & SOVEREIGN REFINERY TITLE BANNER                           */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-amber-950/40 via-neutral-900 to-black border-2 border-amber-500/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.3)] shrink-0">
              <Factory className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/50">
                  SOBERANÍA TECNOLÓGICA • REFINERÍA, POZO Y MATERIAS PRIMAS
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                  LIBRETAS DE REFINERÍAS
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
                  ENSAYOS ASTM & BALANCE DE CORTES
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2 font-mono">
                Libreta Operacional de Pozo, Refinería & Materias Primas
                <span className="text-sm font-normal text-neutral-400">
                  (Titular: Jhoana Cabana • NIT: 1042422227-1)
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-3xl leading-relaxed">
                Control metrológico e industrial desde la boca de pozo (13° a 32° API en frío) hasta el balance de cortes en torre de destilación atmosférica y custodia de materias primas estratégicas (Litio grado batería, aleaciones catalíticas Nb-Ti y tierras raras).
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 self-stretch sm:self-auto justify-end">
            <button
              onClick={handlePlayTtsBriefing}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition shadow-lg cursor-pointer ${
                isPlayingTts
                  ? "bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_16px_rgba(245,158,11,0.5)]"
                  : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_16px_rgba(34,211,238,0.5)]"
              }`}
            >
              <Volume2 className="w-4 h-4 fill-current" />
              <span>{isPlayingTts ? "Pausar Síntesis TTS" : "Escuchar Libreta Operacional"}</span>
            </button>
            <button
              onClick={handleDownloadAssayText}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 font-mono text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Descargar Hoja de Ensayo (.txt)</span>
            </button>
          </div>
        </div>

        {/* Global Refinery Metrics Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-white/10 font-mono text-xs">
          <div className="bg-black/60 border border-amber-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">GRAVEDAD POZO</span>
            <span className="font-bold text-amber-300 text-sm">{currentWell.treatedApi}° API</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Elevación en Frío (13°→32°)</span>
          </div>
          <div className="bg-black/60 border border-cyan-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">AHORRO NAFTA</span>
            <span className="font-bold text-cyan-300 text-sm">$7.00 USD/bbl</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Cero Diluyente Fósil</span>
          </div>
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">PRODUCTOS BLANCOS</span>
            <span className="font-bold text-emerald-400 text-sm">78.7% Rendimiento</span>
            <span className="text-[9px] text-emerald-300 block mt-0.5">+38.9% vs Crudo Pesado</span>
          </div>
          <div className="bg-black/60 border border-purple-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">REDUCCIÓN ASFALTO</span>
            <span className="font-bold text-purple-300 text-sm">57% → 16.5%</span>
            <span className="text-[9px] text-purple-400 block mt-0.5">-40.5% en Fondos de Vacío</span>
          </div>
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">DELTA TÉRMICO</span>
            <span className="font-bold text-white text-sm">ΔT = {liveDeltaT} K</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">ISO 10993 Grado V</span>
          </div>
          <div className="bg-black/60 border border-amber-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">MARGEN REFINERÍA</span>
            <span className="font-bold text-amber-300 text-sm">+$14.50 USD/bbl</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Crack Spread 3:2:1</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SUB-NAVIGATION TABS ACROSS THE 4 NOTEBOOK REGISTERS                    */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveSubTab("WELLHEAD_RUNBOOK")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeSubTab === "WELLHEAD_RUNBOOK"
              ? "bg-amber-950/80 text-amber-300 border-amber-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Droplets className="w-4 h-4 text-amber-400" />
          1. Libreta de Pozo & Acondicionamiento EPF
        </button>

        <button
          onClick={() => setActiveSubTab("REFINERY_ASSAYS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeSubTab === "REFINERY_ASSAYS"
              ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Flame className="w-4 h-4 text-cyan-400" />
          2. Libreta de Refinería & Balance de Cortes (Assays)
        </button>

        <button
          onClick={() => setActiveSubTab("RAW_MATERIALS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeSubTab === "RAW_MATERIALS"
              ? "bg-emerald-950/80 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Layers className="w-4 h-4 text-emerald-400" />
          3. Materias Primas Estratégicas (Litio, Nb-Ti, REE)
        </button>

        <button
          onClick={() => setActiveSubTab("CRUDE_ASSAY_SHEET")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeSubTab === "CRUDE_ASSAY_SHEET"
              ? "bg-purple-950/80 text-purple-300 border-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <FileText className="w-4 h-4 text-purple-400" />
          4. Hoja de Ensayo Oficial (Crude Assay Sheet)
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: LIBRETA DE POZO & ACONDICIONAMIENTO EPF                            */}
      {/* ========================================================================= */}
      {activeSubTab === "WELLHEAD_RUNBOOK" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Well Selection & Telemetry */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
                <h2 className="text-sm font-bold text-white font-mono uppercase">
                  Pozos Productores Activos & Monitoreo en Cabeza de Pozo
                </h2>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                TRANSMISIÓN CORIOLIS 100 HZ
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {wellheadRecords.map((well) => {
                const isSelected = well.id === selectedWellId;
                return (
                  <div
                    key={well.id}
                    onClick={() => {
                      setSelectedWellId(well.id);
                      playResonanceTone(520, 80);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                      isSelected
                        ? "bg-amber-950/40 border-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.2)]"
                        : "bg-black/70 border-white/10 hover:border-amber-500/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-950 border border-amber-500/30 text-[10px] font-mono text-amber-300 font-bold">
                            {well.id}
                          </span>
                          <span className="text-xs text-neutral-400 font-mono">
                            {well.fieldLocation}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white mt-1.5 font-mono group-hover:text-amber-300 transition">
                          {well.wellName}
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold">
                        {well.skidStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-3 border-t border-white/10 font-mono text-[11px]">
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Producción:</span>
                        <strong className="text-white">{well.grossProductionBpd.toLocaleString()} bpd</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Elevación API:</span>
                        <strong className="text-amber-300">{well.initialApi}° → {well.treatedApi}°</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Viscosidad:</span>
                        <strong className="text-cyan-300">{well.viscosityCst40C} cSt</strong>
                      </div>
                      <div>
                        <span className="text-[10px] text-neutral-400 block">Ahorro Nafta:</span>
                        <strong className="text-emerald-400">${well.naftaSavingsPerBbl.toFixed(2)} USD/bbl</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Detailed Wellhead Inspector */}
          <div className="lg:col-span-5 bg-neutral-950 border border-amber-500/30 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 font-mono text-xs">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Droplets className="w-5 h-5 text-amber-400" />
                  <h3 className="text-xs font-bold text-white uppercase">
                    Auditoría de Boca de Pozo: {currentWell.id}
                  </h3>
                </div>
                <span className="text-[10px] text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                  {currentWell.wellheadPressurePsi} PSI WHP
                </span>
              </div>

              <div className="space-y-3 mt-4">
                <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                    Transformación Molecular Atérmica:
                  </span>
                  <div className="flex items-center justify-between mt-1 text-xs">
                    <span className="text-neutral-400">Crudo Pesado Entrada:</span>
                    <strong className="text-red-400">{currentWell.initialApi}° API (Viscoso)</strong>
                  </div>
                  <div className="flex items-center justify-between mt-1 text-xs">
                    <span className="text-neutral-400">Crudo Liviano Salida:</span>
                    <strong className="text-emerald-400">{currentWell.treatedApi}° API (Light Sweet)</strong>
                  </div>
                  <div className="mt-2 text-[10px] text-emerald-300 bg-emerald-950/40 p-2 rounded border border-emerald-500/20">
                    Delta Térmico: <strong>ΔT = {liveDeltaT} K (&lt; 0.02 K permitido ISO 10993)</strong>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Azufre Residual (XRF):</span>
                    <strong className="text-cyan-300">{currentWell.sulfurContentPct}% wt (IMO 2020)</strong>
                  </div>
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Corte de Agua (BS&W):</span>
                    <strong className="text-white">{currentWell.bswWaterCutPct}% (&lt; 0.5% límite)</strong>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30">
                  <span className="text-[10px] text-amber-300 font-bold block uppercase">
                    Ahorro Directo en Boca de Pozo:
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-xl font-bold text-amber-300">
                      ${(currentWell.grossProductionBpd * currentWell.naftaSavingsPerBbl).toLocaleString()} USD/día
                    </span>
                    <span className="text-[10px] text-neutral-400">Sin solventes fósiles</span>
                  </div>
                  <p className="text-[10px] text-neutral-300 mt-1 font-sans">
                    El operador prescinde por completo de nafta diluyente para transporte por oleoducto.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 text-[10px] text-neutral-500 flex items-center justify-between">
              <span>Bridas ANSI B16.5 Clase 150/300</span>
              <span>Acople en 48 Horas Conforme</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: LIBRETA DE REFINERÍA & BALANCE DE CORTES                           */}
      {/* ========================================================================= */}
      {activeSubTab === "REFINERY_ASSAYS" && (
        <div className="bg-neutral-950 border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-5 font-mono text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <h2 className="text-base font-bold text-white uppercase tracking-wide">
                  Balance de Cortes de Refinería (Refinery Cut Assay Yields)
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                Comparativo de rendimientos en torre de destilación: Crudo pesado 13° API vs. Crudo acondicionado por LuminaX a 32.4° API dulce.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-black/60 px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-neutral-400 text-[10px]">THROUGHPUT:</span>
              <input
                type="number"
                step={500}
                value={assayCrudeThroughputBpd}
                onChange={(e) => setAssayCrudeThroughputBpd(Math.max(500, Number(e.target.value)))}
                className="w-20 bg-neutral-900 border border-white/20 rounded px-1.5 py-0.5 text-xs text-cyan-300 font-bold text-right focus:outline-none focus:border-cyan-400"
              />
              <span className="text-neutral-400 text-[10px]">bpd</span>
            </div>
          </div>

          {/* Cuts Comparison Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[10px] text-neutral-400 uppercase tracking-wider">
                  <th className="py-2.5 px-3">Fracción / Corte de Destilación</th>
                  <th className="py-2.5 px-3">Rango de Temp.</th>
                  <th className="py-2.5 px-3 text-red-400">Crudo 13° (Sin Tratar)</th>
                  <th className="py-2.5 px-3 text-emerald-400">Crudo LuminaX (32.4°)</th>
                  <th className="py-2.5 px-3 text-cyan-400">Variación</th>
                  <th className="py-2.5 px-3">Destino Comercial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-[11px]">
                {refineryCutYields.map((cut, idx) => {
                  const diff = cut.luminaTreatedCrudePct - cut.heavyCrudeUntreatedPct;
                  return (
                    <tr key={idx} className="hover:bg-white/5 transition">
                      <td className="py-3 px-3 font-bold text-white flex items-center gap-2">
                        <Flame className="w-3.5 h-3.5 text-amber-400" />
                        {cut.cutName}
                      </td>
                      <td className="py-3 px-3 text-neutral-400">{cut.temperatureRangeCelsius}</td>
                      <td className="py-3 px-3 text-neutral-300">{cut.heavyCrudeUntreatedPct.toFixed(1)}%</td>
                      <td className="py-3 px-3 text-emerald-300 font-bold">{cut.luminaTreatedCrudePct.toFixed(1)}%</td>
                      <td className="py-3 px-3 font-bold">
                        <span className={diff > 0 ? "text-emerald-400" : "text-purple-400"}>
                          {diff > 0 ? `+${diff.toFixed(1)}%` : `${diff.toFixed(1)}%`}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-neutral-400 text-[10px]">{cut.commercialDestination}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Gross Refining Margin (GRM) & Crack Spread Card */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
            <div className="bg-black/60 p-4 rounded-xl border border-white/10">
              <span className="text-[10px] text-neutral-400 uppercase block font-bold">
                Rendimiento en Productos Blancos:
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold text-emerald-300">78.7%</span>
                <span className="text-[10px] text-neutral-500">vs 39.8% tradicional</span>
              </div>
              <p className="text-[10px] text-neutral-400 mt-1 font-sans">
                Gasolinas, Jet Fuel y Diésel ULSD listos para comercialización directa con prima de calidad.
              </p>
            </div>

            <div className="bg-black/60 p-4 rounded-xl border border-white/10">
              <span className="text-[10px] text-neutral-400 uppercase block font-bold">
                Reducción de Asfalto & Coque Residual:
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold text-purple-300">-40.5%</span>
                <span className="text-[10px] text-neutral-500">De 57% a 16.5%</span>
              </div>
              <p className="text-[10px] text-neutral-400 mt-1 font-sans">
                Elimina los cuellos de botella de coquizador y fondos de vacío en las refinerías.
              </p>
            </div>

            <div className="bg-amber-950/30 p-4 rounded-xl border border-amber-500/40">
              <span className="text-[10px] text-amber-300 uppercase block font-bold">
                Plusvalía Económica Capturada:
              </span>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold text-amber-300">
                  +${(assayCrudeThroughputBpd * 14.5).toLocaleString()} USD/día
                </span>
                <span className="text-[10px] text-neutral-400">+$14.50/bbl</span>
              </div>
              <p className="text-[10px] text-neutral-300 mt-1 font-sans">
                Spread de calidad capturado gracias a la desulfuración catalítica selectiva con Nb-Ti.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MATERIAS PRIMAS ESTRATÉGICAS (LITIO, NB-TI, TIERRAS RARAS)        */}
      {/* ========================================================================= */}
      {activeSubTab === "RAW_MATERIALS" && (
        <div className="space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h2 className="text-sm font-bold text-white uppercase">
                Inventario de Materias Primas Estratégicas & Commodities Críticos
              </h2>
            </div>
            <span className="text-[10px] text-neutral-400">
              CUSTODIA EN BÓVEDAS SOBERANAS
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {rawMaterials.map((mat) => (
              <div
                key={mat.id}
                className="bg-black/70 border border-white/10 rounded-xl p-5 flex flex-col justify-between hover:border-emerald-500/40 transition space-y-4"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-emerald-300 font-bold">
                      {mat.id}
                    </span>
                    <span className="text-neutral-400">UNSPSC: {mat.dianUnspscCode}</span>
                  </div>

                  <h3 className="text-sm font-bold text-white leading-tight font-mono">
                    {mat.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400 mt-1 font-sans">
                    {mat.originSector}
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10 text-[11px]">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Pureza Certificada:</span>
                    <strong className="text-emerald-400">{mat.certifiedPurityPct}%</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Stock Físico Auditado:</span>
                    <strong className="text-white">{mat.stockQuantity.toLocaleString()} {mat.unit}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Valoración Nominal:</span>
                    <strong className="text-amber-300">
                      ${(mat.stockQuantity * mat.valuationUsdPerUnit).toLocaleString()} USD
                    </strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-[10px] flex items-center justify-between">
                  <span className="text-purple-300 truncate mr-2">{mat.storageVault}</span>
                  <span className="px-1.5 py-0.5 rounded bg-neutral-900 text-emerald-300 border border-emerald-500/20 text-[9px]">
                    {mat.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: HOJA DE ENSAYO OFICIAL (CRUDE ASSAY SHEET)                         */}
      {/* ========================================================================= */}
      {activeSubTab === "CRUDE_ASSAY_SHEET" && (
        <div className="bg-black border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl space-y-4 font-mono text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-[10px] text-amber-400 uppercase tracking-widest block font-bold">
                HOJA DE ENSAYO OFICIAL DE REFINERÍA & BOCA DE POZO (CRUDE ASSAY SHEET)
              </span>
              <h3 className="text-base font-bold text-white">
                Ficha Técnica: {currentWell.wellName}
              </h3>
            </div>
            <button
              onClick={handleDownloadAssayText}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold uppercase tracking-wider transition cursor-pointer self-start sm:self-auto shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Ficha Oficial (.txt)</span>
            </button>
          </div>

          <div className="space-y-3 text-[11px] text-neutral-300 leading-relaxed">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-neutral-950 p-3 rounded-xl border border-white/10">
              <div>
                <span className="text-[10px] text-neutral-500 block">TITULAR:</span>
                <strong className="text-white">Jhoana Cabana</strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">NIT TRIBUTARIO:</span>
                <strong className="text-white">1042422227-1</strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">LOCALIZACIÓN:</span>
                <strong className="text-cyan-300">{currentWell.fieldLocation}</strong>
              </div>
              <div>
                <span className="text-[10px] text-neutral-500 block">CERTIFICACIÓN:</span>
                <strong className="text-emerald-400">ASTM D287 / ISO 10993</strong>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
              <h4 className="text-xs font-bold text-amber-300 uppercase">
                Síntesis Ejecutiva de Despacho & Ahorro
              </h4>
              <p className="text-neutral-300 text-xs font-sans">
                La unidad modular Skid EPF acoplada en el pozo <strong>{currentWell.wellName}</strong> opera con cavitación molecular no térmica (ΔT &lt; 0.02 K), transformando crudo agrio pesado de <strong>{currentWell.initialApi}° API</strong> en crudo liviano dulce de <strong>{currentWell.treatedApi}° API</strong>.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] font-mono">
                <div className="bg-black/60 p-2 rounded border border-white/5">
                  <span className="text-neutral-400 text-[10px] block">Ahorro Nafta Diluyente:</span>
                  <strong className="text-emerald-400">$7.00 USD / barril</strong>
                </div>
                <div className="bg-black/60 p-2 rounded border border-white/5">
                  <span className="text-neutral-400 text-[10px] block">Rendimiento Destilación:</span>
                  <strong className="text-cyan-300">78.7% Productos Blancos</strong>
                </div>
                <div className="bg-black/60 p-2 rounded border border-white/5">
                  <span className="text-neutral-400 text-[10px] block">Reducción de Asfalto:</span>
                  <strong className="text-purple-300">De 57% a solo 16.5%</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-neutral-500">
            <span>Soberanía Tecnológica 100% Autárquica • Cero Deuda Bancaria</span>
            <span className="text-emerald-400 font-bold">ESTATUS: AUDITADO & DISPONIBLE</span>
          </div>
        </div>
      )}
    </div>
  );
};
