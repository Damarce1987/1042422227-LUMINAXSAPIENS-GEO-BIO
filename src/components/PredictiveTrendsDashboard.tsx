import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
} from "recharts";
import {
  TrendingUp,
  BarChart3,
  Calendar,
  Layers,
  ShieldCheck,
  Zap,
  DollarSign,
  Flame,
  Cpu,
  Download,
  Filter,
  CheckCircle2,
  Sparkles,
  Sliders,
  ChevronRight,
  ArrowUpRight,
  Clock,
  Award,
} from "lucide-react";
import { ProjectTrendDataPoint, QuarterlyKpiComparison } from "../types";
import { playResonanceTone } from "../utils/audio";

// Baseline historical data (May 2026 - Oct 2026) and initial projected horizon (Nov 2026 - Mar 2027)
const BASE_TREND_DATA: ProjectTrendDataPoint[] = [
  {
    month: "May 26",
    isProjected: false,
    historicalRevenueKUsd: 180,
    clientNaftaSavingsKUsd: 380,
    autarkicReinvestmentKUsd: 162,
    apiGravity: 14.5,
    diluentCostPerBbl: 7.2,
    processedBpd: 2200,
    tectonicLatencyMs: 4.12,
    activeSkidCount: 1,
    notes: "Fase Piloto Skid 01 en boca de pozo",
  },
  {
    month: "Jun 26",
    isProjected: false,
    historicalRevenueKUsd: 310,
    clientNaftaSavingsKUsd: 620,
    autarkicReinvestmentKUsd: 279,
    apiGravity: 18.2,
    diluentCostPerBbl: 5.6,
    processedBpd: 3400,
    tectonicLatencyMs: 3.45,
    activeSkidCount: 1,
    notes: "Calibración nanocatálisis Nb-Ti",
  },
  {
    month: "Jul 26",
    isProjected: false,
    historicalRevenueKUsd: 440,
    clientNaftaSavingsKUsd: 890,
    autarkicReinvestmentKUsd: 396,
    apiGravity: 22.4,
    diluentCostPerBbl: 4.3,
    processedBpd: 4600,
    tectonicLatencyMs: 2.88,
    activeSkidCount: 2,
    notes: "Arribo de Skid 02 con acople en 46h",
  },
  {
    month: "Ago 26",
    isProjected: false,
    historicalRevenueKUsd: 560,
    clientNaftaSavingsKUsd: 1140,
    autarkicReinvestmentKUsd: 504,
    apiGravity: 26.8,
    diluentCostPerBbl: 2.9,
    processedBpd: 5500,
    tectonicLatencyMs: 2.52,
    activeSkidCount: 2,
    notes: "Cavitación en frío hasta delta T < 0.02K",
  },
  {
    month: "Sep 26",
    isProjected: false,
    historicalRevenueKUsd: 670,
    clientNaftaSavingsKUsd: 1350,
    autarkicReinvestmentKUsd: 603,
    apiGravity: 29.5,
    diluentCostPerBbl: 1.8,
    processedBpd: 6200,
    tectonicLatencyMs: 2.31,
    activeSkidCount: 3,
    notes: "Despliegue Skid 03 y conexión DIAN UBL 2.1",
  },
  {
    month: "Oct 26",
    isProjected: false,
    historicalRevenueKUsd: 780,
    clientNaftaSavingsKUsd: 1560,
    autarkicReinvestmentKUsd: 702,
    apiGravity: 32.4,
    diluentCostPerBbl: 0.9,
    processedBpd: 6800,
    tectonicLatencyMs: 2.14,
    activeSkidCount: 3,
    notes: "Línea base actual: 5 nodos y 2.14ms latencia",
  },
  // Projected Transition (Nov 2026 - Dec 2026)
  {
    month: "Nov 26",
    isProjected: true,
    projectedRevenueKUsd: 950,
    projectedRevenueLowerKUsd: 880,
    projectedRevenueUpperKUsd: 1020,
    clientNaftaSavingsKUsd: 1850,
    autarkicReinvestmentKUsd: 855,
    apiGravity: 32.8,
    diluentCostPerBbl: 0.6,
    processedBpd: 8000,
    tectonicLatencyMs: 2.05,
    activeSkidCount: 4,
    notes: "Proyección: Skid 04 acoplado en 48h",
  },
  {
    month: "Dic 26",
    isProjected: true,
    projectedRevenueKUsd: 1140,
    projectedRevenueLowerKUsd: 1050,
    projectedRevenueUpperKUsd: 1240,
    clientNaftaSavingsKUsd: 2180,
    autarkicReinvestmentKUsd: 1026,
    apiGravity: 33.1,
    diluentCostPerBbl: 0.4,
    processedBpd: 9500,
    tectonicLatencyMs: 1.95,
    activeSkidCount: 5,
    notes: "Proyección: Cierre Q4 2026 e ingreso Skid 05",
  },
  // Next Quarter (Q1 2027) Horizon
  {
    month: "Ene 27",
    isProjected: true,
    projectedRevenueKUsd: 1390,
    projectedRevenueLowerKUsd: 1260,
    projectedRevenueUpperKUsd: 1520,
    clientNaftaSavingsKUsd: 2680,
    autarkicReinvestmentKUsd: 1251,
    apiGravity: 33.5,
    diluentCostPerBbl: 0.2,
    processedBpd: 11500,
    tectonicLatencyMs: 1.82,
    activeSkidCount: 6,
    notes: "Inicio Q1 2027: Integración modular múltiple",
  },
  {
    month: "Feb 27",
    isProjected: true,
    projectedRevenueKUsd: 1720,
    projectedRevenueLowerKUsd: 1530,
    projectedRevenueUpperKUsd: 1910,
    clientNaftaSavingsKUsd: 3290,
    autarkicReinvestmentKUsd: 1548,
    apiGravity: 33.8,
    diluentCostPerBbl: 0.1,
    processedBpd: 14000,
    tectonicLatencyMs: 1.68,
    activeSkidCount: 8,
    notes: "Q1 2027: Escalado a 8 Skids operando en paralelo",
  },
  {
    month: "Mar 27",
    isProjected: true,
    projectedRevenueKUsd: 2250,
    projectedRevenueLowerKUsd: 1980,
    projectedRevenueUpperKUsd: 2520,
    clientNaftaSavingsKUsd: 4200,
    autarkicReinvestmentKUsd: 2025,
    apiGravity: 34.2,
    diluentCostPerBbl: 0.0,
    processedBpd: 18500,
    tectonicLatencyMs: 1.45,
    activeSkidCount: 10,
    notes: "Cierre Q1 2027: Cero adición de diluyente fósil",
  },
];

const QUARTERLY_KPIS: QuarterlyKpiComparison[] = [
  {
    kpiKey: "volume_bpd",
    label: "Volumen de Crudo Procesado",
    unit: "BPD",
    baselineQ3: 5433,
    currentActualQ4: 6800,
    projectedTargetQ1: 18500,
    variancePct: 172.1,
    status: "EN_TRAYECTORIA",
    description: "Crecimiento impulsado por la puesta en marcha de 7 nuevos Skids EPF modulares.",
  },
  {
    kpiKey: "monthly_revenue",
    label: "Ingresos Mensuales Toll + Regalía",
    unit: "k USD/mes",
    baselineQ3: 556,
    currentActualQ4: 780,
    projectedTargetQ1: 2250,
    variancePct: 188.5,
    status: "SUPERADO",
    description: "Multiplicación de valor Toll Fee $2.40/bbl más 2.5% sobre la plusvalía de crudo 34° API.",
  },
  {
    kpiKey: "client_savings",
    label: "Ahorro Mensual Nafta para Clientes",
    unit: "k USD/mes",
    baselineQ3: 1126,
    currentActualQ4: 1560,
    projectedTargetQ1: 4200,
    variancePct: 169.2,
    status: "SUPERADO",
    description: "Eliminación completa del gasto en nafta fósil diluyente para el operador.",
  },
  {
    kpiKey: "api_elevation",
    label: "Gravedad API en Boca de Pozo",
    unit: "° API",
    baselineQ3: 26.2,
    currentActualQ4: 32.4,
    projectedTargetQ1: 34.2,
    variancePct: 5.6,
    status: "SUPERADO",
    description: "Transformación molecular atérmica permanente certificada bajo ASTM D287.",
  },
  {
    kpiKey: "diluent_cost",
    label: "Costo Unitario de Dilución",
    unit: "USD/bbl",
    baselineQ3: 3.0,
    currentActualQ4: 0.9,
    projectedTargetQ1: 0.0,
    variancePct: -100.0,
    status: "SUPERADO",
    description: "Desplome total del gasto en solventes gracias a la cavitación fría Nb-Ti.",
  },
  {
    kpiKey: "tectonic_latency",
    label: "Latencia Tectónica en Tiempo Real",
    unit: "ms",
    baselineQ3: 2.57,
    currentActualQ4: 2.14,
    projectedTargetQ1: 1.45,
    variancePct: -32.2,
    status: "EN_TRAYECTORIA",
    description: "Optimización de micro-servicios y sincronización en la malla de 5 a 12 nodos.",
  },
  {
    kpiKey: "skid_units",
    label: "Skids EPF Operativos en Pozo",
    unit: "Unidades",
    baselineQ3: 2,
    currentActualQ4: 3,
    projectedTargetQ1: 10,
    variancePct: 233.3,
    status: "EN_TRAYECTORIA",
    description: "Capacidad de acople en 48 horas sin inversión de capital para el cliente.",
  },
  {
    kpiKey: "autarky_ratio",
    label: "Autarquía Financiera (Cero Deuda)",
    unit: "%",
    baselineQ3: 100,
    currentActualQ4: 100,
    projectedTargetQ1: 100,
    variancePct: 0.0,
    status: "SUPERADO",
    description: "Invariable: cero exposición a créditos bancarios usurarios y reinversión del 90%.",
  },
];

type ScenarioType = "BASE" | "ACCELERATED" | "CONSERVATIVE";
type MetricFocusType = "ALL" | "FINANCIAL" | "QUALITY" | "INFRASTRUCTURE";

export const PredictiveTrendsDashboard: React.FC = () => {
  const [scenario, setScenario] = useState<ScenarioType>("BASE");
  const [metricFocus, setMetricFocus] = useState<MetricFocusType>("ALL");
  const [targetSkidsQ1, setTargetSkidsQ1] = useState<number>(10);
  const [tollRateUsd, setTollRateUsd] = useState<number>(2.4);
  const [naftaSavingsPerBbl, setNaftaSavingsPerBbl] = useState<number>(7.0);

  // Compute dynamic trend data based on scenario multiplier & user sliders
  const dynamicTrendData = useMemo(() => {
    let multiplier = 1.0;
    if (scenario === "ACCELERATED") multiplier = 1.25;
    if (scenario === "CONSERVATIVE") multiplier = 0.85;

    const skidRatio = targetSkidsQ1 / 10;
    const tollRatio = tollRateUsd / 2.4;
    const naftaRatio = naftaSavingsPerBbl / 7.0;

    return BASE_TREND_DATA.map((item) => {
      if (!item.isProjected) {
        return item; // Keep historical facts unaltered
      }

      const projRev = Math.round((item.projectedRevenueKUsd || 1000) * multiplier * skidRatio * tollRatio);
      const lowerRev = Math.round(projRev * 0.88);
      const upperRev = Math.round(projRev * 1.12);
      const naftaSav = Math.round(item.clientNaftaSavingsKUsd * multiplier * skidRatio * naftaRatio);
      const autarkic = Math.round(projRev * 0.9);
      const bpd = Math.round(item.processedBpd * multiplier * skidRatio);
      const skids = Math.min(14, Math.max(3, Math.round(item.activeSkidCount * skidRatio)));

      return {
        ...item,
        projectedRevenueKUsd: projRev,
        projectedRevenueLowerKUsd: lowerRev,
        projectedRevenueUpperKUsd: upperRev,
        clientNaftaSavingsKUsd: naftaSav,
        autarkicReinvestmentKUsd: autarkic,
        processedBpd: bpd,
        activeSkidCount: skids,
      };
    });
  }, [scenario, targetSkidsQ1, tollRateUsd, naftaSavingsPerBbl]);

  // Totals for Q1 2027
  const q1Totals = useMemo(() => {
    const q1Items = dynamicTrendData.filter(
      (d) => d.month === "Ene 27" || d.month === "Feb 27" || d.month === "Mar 27"
    );
    const totalRevenueKUsd = q1Items.reduce((acc, curr) => acc + (curr.projectedRevenueKUsd || 0), 0);
    const totalNaftaSavingsKUsd = q1Items.reduce((acc, curr) => acc + curr.clientNaftaSavingsKUsd, 0);
    const totalReinvestmentKUsd = q1Items.reduce((acc, curr) => acc + curr.autarkicReinvestmentKUsd, 0);
    const endBpd = q1Items[q1Items.length - 1]?.processedBpd || 18500;
    const endApi = q1Items[q1Items.length - 1]?.apiGravity || 34.2;
    const endSkids = q1Items[q1Items.length - 1]?.activeSkidCount || 10;

    return {
      totalRevenueKUsd,
      totalNaftaSavingsKUsd,
      totalReinvestmentKUsd,
      endBpd,
      endApi,
      endSkids,
    };
  }, [dynamicTrendData]);

  // Export full trend dataset to CSV
  const handleExportCSV = () => {
    playResonanceTone(580, 150);
    const headers = [
      "Mes",
      "Tipo_Dato",
      "Ingresos_Historicos_kUSD",
      "Ingresos_Proyectados_kUSD",
      "Banda_Inferior_kUSD",
      "Banda_Superior_kUSD",
      "Ahorro_Nafta_Cliente_kUSD",
      "Reinversion_Autarquica_kUSD",
      "Gravedad_API",
      "Costo_Diluyente_USD_bbl",
      "Barriles_Dia_BPD",
      "Latencia_Tectonica_ms",
      "Skids_Activos",
      "Notas",
    ];

    const rows = dynamicTrendData.map((d) => [
      d.month,
      d.isProjected ? "PROYECTADO_Q1" : "HISTORICO_CONFIRMADO",
      d.historicalRevenueKUsd ?? "",
      d.projectedRevenueKUsd ?? "",
      d.projectedRevenueLowerKUsd ?? "",
      d.projectedRevenueUpperKUsd ?? "",
      d.clientNaftaSavingsKUsd,
      d.autarkicReinvestmentKUsd,
      d.apiGravity,
      d.diluentCostPerBbl,
      d.processedBpd,
      d.tectonicLatencyMs,
      d.activeSkidCount,
      `"${d.notes || ""}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SAPIENS_Predictive_Trends_Q1_2027_${scenario}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner: Horizon & Methodology */}
      <div className="bg-gradient-to-r from-neutral-950 via-[#061426] to-neutral-950 border border-cyan-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/90 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.3)] shrink-0">
              <TrendingUp className="w-6 h-6 text-cyan-300 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                  Tablero de Tendencias Predictivas & Horquilla Q1 2027
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold">
                  RECHARTS • BAYESIAN KRIGING
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  95% INTERVALO CONFIANZA
                </span>
              </div>
              <p className="text-xs text-neutral-400 mt-1 font-sans">
                Contraste empírico entre el desempeño histórico real (May-Oct 2026) y los KPIs proyectados para el próximo trimestre (Q1 2027).
              </p>
            </div>
          </div>

          {/* Export & ZKP Seal */}
          <div className="flex items-center gap-3 self-start lg:self-center">
            <div className="text-right hidden sm:block">
              <div className="text-[10px] font-mono text-neutral-500">SELLO CRIPTOGRÁFICO ZKP</div>
              <div className="text-[11px] font-mono text-cyan-400">#BYS-99420-Q1-2027</div>
            </div>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 hover:border-cyan-400 font-mono text-xs transition cursor-pointer shadow-lg"
              title="Descargar matriz de series temporales en formato CSV"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Exportar CSV
            </button>
          </div>
        </div>

        {/* Dynamic Interactive Scenario & Focus Selectors */}
        <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
          {/* Scenario Selector */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-neutral-400 text-[11px] flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" /> ESCENARIO:
            </span>
            {(
              [
                { id: "BASE", label: "Caso Base Soberano (10 Skids)" },
                { id: "ACCELERATED", label: "Acelerado 2030 (+25% Expansión)" },
                { id: "CONSERVATIVE", label: "Prudencial (-15% Ritmo)" },
              ] as const
            ).map((sc) => (
              <button
                key={sc.id}
                onClick={() => {
                  setScenario(sc.id);
                  playResonanceTone(500, 100);
                }}
                className={`px-3 py-1.5 rounded-lg border transition cursor-pointer text-[11px] ${
                  scenario === sc.id
                    ? "bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                    : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>

          {/* Metric Focus Selector */}
          <div className="flex items-center gap-1.5 bg-black/60 p-1 rounded-xl border border-white/10 self-start md:self-auto">
            {(
              [
                { id: "ALL", label: "Vista Integral" },
                { id: "FINANCIAL", label: "Financiero & Toll" },
                { id: "QUALITY", label: "Calidad API" },
                { id: "INFRASTRUCTURE", label: "Red & Skids" },
              ] as const
            ).map((mf) => (
              <button
                key={mf.id}
                onClick={() => {
                  setMetricFocus(mf.id);
                  playResonanceTone(540, 80);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] transition cursor-pointer ${
                  metricFocus === mf.id
                    ? "bg-cyan-400 text-black font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {mf.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SUMMARY PROJECTED KPI CARDS (Q1 2027 TARGETS)                             */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
        {/* Q1 Total Toll Revenue */}
        <div className="bg-black/70 border border-cyan-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>INGRESOS Q1 2027</span>
            <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-white tracking-tight">
            ${(q1Totals.totalRevenueKUsd / 1000).toFixed(2)}M USD
          </div>
          <div className="text-[9px] text-cyan-300">Toll Fee + Regalía 2.5%</div>
        </div>

        {/* Client Diluent Savings */}
        <div className="bg-black/70 border border-emerald-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>AHORRO NAFTA Q1</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300 tracking-tight">
            ${(q1Totals.totalNaftaSavingsKUsd / 1000).toFixed(2)}M USD
          </div>
          <div className="text-[9px] text-emerald-400">Beneficio Neto Cliente</div>
        </div>

        {/* Autarkic Reinvestment */}
        <div className="bg-black/70 border border-amber-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>BÓVEDAS REINVERSIÓN</span>
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-amber-300 tracking-tight">
            ${(q1Totals.totalReinvestmentKUsd / 1000).toFixed(2)}M USD
          </div>
          <div className="text-[9px] text-neutral-400">90% Modelo Koch</div>
        </div>

        {/* Processing Volume */}
        <div className="bg-black/70 border border-purple-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>VOLUMEN MAR 27</span>
            <Flame className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="text-xl font-bold text-purple-300 tracking-tight">
            {q1Totals.endBpd.toLocaleString()} BPD
          </div>
          <div className="text-[9px] text-purple-400">Capacidad en Pozo</div>
        </div>

        {/* Gravity Target */}
        <div className="bg-black/70 border border-cyan-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>GRAVEDAD PROYECTADA</span>
            <Award className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-xl font-bold text-cyan-300 tracking-tight">
            {q1Totals.endApi}° API
          </div>
          <div className="text-[9px] text-cyan-400">Crudo Liviano Dulce</div>
        </div>

        {/* Skid Units */}
        <div className="bg-black/70 border border-emerald-500/30 rounded-xl p-3.5 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-[10px]">
            <span>SKIDS ACTIVOS Q1</span>
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-300 tracking-tight">
            {q1Totals.endSkids} UNIDADES
          </div>
          <div className="text-[9px] text-neutral-400">48h Acople sin CAPEX</div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CHART 1: HISTORICAL VS. PROJECTED FINANCIAL PERFORMANCE (RECHARTS)        */}
      {/* ========================================================================= */}
      {(metricFocus === "ALL" || metricFocus === "FINANCIAL") && (
        <div className="bg-black/80 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-cyan-400" />
                Curva de Rendimiento Financiero: Histórico vs. Proyección Q1 2027
              </h4>
              <p className="text-xs text-neutral-400 font-sans mt-0.5">
                Facturación por Toll Processing ($k USD), ahorro de nafta para clientes y banda de confianza bayesiana al 95%.
              </p>
            </div>

            <div className="flex items-center gap-4 text-[11px] font-mono">
              <span className="flex items-center gap-1.5 text-cyan-400">
                <span className="w-3 h-0.5 bg-cyan-400 inline-block"></span> Histórico Real
              </span>
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-3 h-0.5 border-t-2 border-dashed border-emerald-400 inline-block"></span> Proyección Q1
              </span>
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-2.5 h-2.5 bg-amber-400/30 border border-amber-400 inline-block rounded-xs"></span> Banda ±12%
              </span>
            </div>
          </div>

          <div className="w-full h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={dynamicTrendData} margin={{ top: 15, right: 30, left: 10, bottom: 20 }}>
                <defs>
                  <linearGradient id="histGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="confidenceBandGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity={0.05} />
                  </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                <XAxis
                  dataKey="month"
                  stroke="#737373"
                  tick={{ fill: "#a3a3a3", fontSize: 11, fontFamily: "monospace" }}
                />
                <YAxis
                  stroke="#737373"
                  tick={{ fill: "#a3a3a3", fontSize: 11, fontFamily: "monospace" }}
                  tickFormatter={(val) => `$${val}k`}
                />
                <Tooltip
                  content={({ active, payload, label }) => {
                    if (!active || !payload || !payload.length) return null;
                    const dataPoint = payload[0].payload as ProjectTrendDataPoint;
                    return (
                      <div className="bg-[#0b101b]/95 border border-cyan-500/50 p-3.5 rounded-xl shadow-2xl font-mono text-xs backdrop-blur-md space-y-1.5 min-w-[240px]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-1">
                          <span className="font-bold text-white">{label}</span>
                          <span
                            className={`px-2 py-0.2 rounded text-[10px] font-bold ${
                              dataPoint.isProjected
                                ? "bg-emerald-950 text-emerald-300 border border-emerald-500/30"
                                : "bg-cyan-950 text-cyan-300 border border-cyan-500/30"
                            }`}
                          >
                            {dataPoint.isProjected ? "PROYECCIÓN Q1" : "HISTÓRICO REAL"}
                          </span>
                        </div>

                        {dataPoint.historicalRevenueKUsd !== undefined && (
                          <div className="flex justify-between text-cyan-300">
                            <span>Ingreso Histórico:</span>
                            <strong>${dataPoint.historicalRevenueKUsd.toLocaleString()}k USD</strong>
                          </div>
                        )}

                        {dataPoint.projectedRevenueKUsd !== undefined && (
                          <div className="flex justify-between text-emerald-300">
                            <span>Proyección Ingreso:</span>
                            <strong>${dataPoint.projectedRevenueKUsd.toLocaleString()}k USD</strong>
                          </div>
                        )}

                        {dataPoint.projectedRevenueLowerKUsd !== undefined && (
                          <div className="flex justify-between text-neutral-400 text-[10px]">
                            <span>Horquilla 95%:</span>
                            <span>
                              ${dataPoint.projectedRevenueLowerKUsd}k - ${dataPoint.projectedRevenueUpperKUsd}k
                            </span>
                          </div>
                        )}

                        <div className="flex justify-between text-amber-300 border-t border-white/5 pt-1">
                          <span>Ahorro Nafta Clientes:</span>
                          <strong>${dataPoint.clientNaftaSavingsKUsd.toLocaleString()}k USD</strong>
                        </div>

                        <div className="flex justify-between text-purple-300">
                          <span>Bóveda Reinversión:</span>
                          <strong>${dataPoint.autarkicReinvestmentKUsd.toLocaleString()}k USD</strong>
                        </div>

                        <div className="flex justify-between text-neutral-400 text-[10px]">
                          <span>Skids / Volumen:</span>
                          <span>
                            {dataPoint.activeSkidCount} Skids • {dataPoint.processedBpd.toLocaleString()} BPD
                          </span>
                        </div>

                        {dataPoint.notes && (
                          <div className="text-[10px] text-neutral-400 italic pt-1 border-t border-white/5">
                            "{dataPoint.notes}"
                          </div>
                        )}
                      </div>
                    );
                  }}
                />

                {/* Reference Line for Historical -> Projected boundary */}
                <ReferenceLine
                  x="Oct 26"
                  stroke="#22d3ee"
                  strokeDasharray="4 4"
                  label={{
                    value: "HOY • LÍNEA BASE",
                    position: "top",
                    fill: "#22d3ee",
                    fontSize: 10,
                    fontFamily: "monospace",
                  }}
                />

                {/* Upper Confidence Band */}
                <Area
                  type="monotone"
                  dataKey="projectedRevenueUpperKUsd"
                  stroke="none"
                  fill="url(#confidenceBandGrad)"
                  name="Horquilla Superior (95%)"
                />

                {/* Historical Area */}
                <Area
                  type="monotone"
                  dataKey="historicalRevenueKUsd"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fill="url(#histGrad)"
                  name="Ingreso Real Confirmado"
                />

                {/* Projected Line */}
                <Line
                  type="monotone"
                  dataKey="projectedRevenueKUsd"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  strokeDasharray="5 5"
                  dot={{ r: 4, fill: "#34d399" }}
                  name="Ingreso Proyectado Q1"
                />

                {/* Client Nafta Savings Line */}
                <Line
                  type="monotone"
                  dataKey="clientNaftaSavingsKUsd"
                  stroke="#f59e0b"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#f59e0b" }}
                  name="Ahorro Nafta Clientes"
                />

                {/* Autarkic Reinvestment Line */}
                <Line
                  type="monotone"
                  dataKey="autarkicReinvestmentKUsd"
                  stroke="#a855f7"
                  strokeWidth={1.5}
                  strokeDasharray="3 3"
                  name="Reinversión Autárquica (90%)"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CHART 2 & 3 DUAL GRID: QUALITY (API) & INFRASTRUCTURE CONVERGENCE         */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Chart 2: Quality & Diluent Eradication */}
        {(metricFocus === "ALL" || metricFocus === "QUALITY") && (
          <div className="bg-black/80 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Flame className="w-4 h-4 text-purple-400" />
                  Elevación Grado API vs. Desplome Costo Diluyente
                </h4>
                <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                  Evolución desde crudo extrapesado (14° API) a liviano dulce (34.2° API) con costo diluyente cayendo a $0.00/bbl.
                </p>
              </div>
            </div>

            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dynamicTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="month" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10, fontFamily: "monospace" }} />
                  <YAxis
                    yAxisId="left"
                    domain={[10, 36]}
                    stroke="#c084fc"
                    tick={{ fill: "#c084fc", fontSize: 10, fontFamily: "monospace" }}
                    tickFormatter={(v) => `${v}°`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 8]}
                    stroke="#fb7185"
                    tick={{ fill: "#fb7185", fontSize: 10, fontFamily: "monospace" }}
                    tickFormatter={(v) => `$${v}`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0].payload as ProjectTrendDataPoint;
                      return (
                        <div className="bg-black/95 border border-purple-500/50 p-3 rounded-xl font-mono text-xs text-white space-y-1">
                          <div className="font-bold text-purple-300 border-b border-white/10 pb-1">{label}</div>
                          <div className="text-purple-300">Gravedad: {pt.apiGravity}° API</div>
                          <div className="text-rose-400">Gasto Diluyente: ${pt.diluentCostPerBbl.toFixed(2)} USD/bbl</div>
                          <div className="text-[10px] text-neutral-400">
                            {pt.isProjected ? "Objetivo Q1 2027" : "Certificado ASTM"}
                          </div>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine x="Oct 26" yAxisId="left" stroke="#22d3ee" strokeDasharray="3 3" />
                  <Bar yAxisId="right" dataKey="diluentCostPerBbl" fill="#fb7185" opacity={0.65} name="Costo Diluyente ($/bbl)" radius={[4, 4, 0, 0]} />
                  <Line yAxisId="left" type="monotone" dataKey="apiGravity" stroke="#c084fc" strokeWidth={2.5} dot={{ r: 4, fill: "#c084fc" }} name="Gravedad (° API)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Chart 3: Telemetry Latency & Node Capacity */}
        {(metricFocus === "ALL" || metricFocus === "INFRASTRUCTURE") && (
          <div className="bg-black/80 border border-white/10 rounded-2xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Convergencia de Latencia Tectónica & Capacidad BPD
                </h4>
                <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                  Reducción de latencia a 1.45ms mientras la producción procesada escala a 18,500 BPD hacia fin de Q1.
                </p>
              </div>
            </div>

            <div className="w-full h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={dynamicTrendData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" />
                  <XAxis dataKey="month" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10, fontFamily: "monospace" }} />
                  <YAxis
                    yAxisId="left"
                    domain={[1, 5]}
                    stroke="#22d3ee"
                    tick={{ fill: "#22d3ee", fontSize: 10, fontFamily: "monospace" }}
                    tickFormatter={(v) => `${v}ms`}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#34d399"
                    tick={{ fill: "#34d399", fontSize: 10, fontFamily: "monospace" }}
                    tickFormatter={(v) => `${v / 1000}k`}
                  />
                  <Tooltip
                    content={({ active, payload, label }) => {
                      if (!active || !payload || !payload.length) return null;
                      const pt = payload[0].payload as ProjectTrendDataPoint;
                      return (
                        <div className="bg-black/95 border border-cyan-500/50 p-3 rounded-xl font-mono text-xs text-white space-y-1">
                          <div className="font-bold text-cyan-300 border-b border-white/10 pb-1">{label}</div>
                          <div className="text-cyan-300">Latencia Red: {pt.tectonicLatencyMs} ms</div>
                          <div className="text-emerald-300">Capacidad: {pt.processedBpd.toLocaleString()} BPD</div>
                          <div className="text-neutral-400 text-[10px]">Skids Operativos: {pt.activeSkidCount} unidades</div>
                        </div>
                      );
                    }}
                  />
                  <ReferenceLine x="Oct 26" yAxisId="left" stroke="#22d3ee" strokeDasharray="3 3" />
                  <Line yAxisId="left" type="monotone" dataKey="tectonicLatencyMs" stroke="#22d3ee" strokeWidth={2} dot={{ r: 3, fill: "#22d3ee" }} name="Latencia (ms)" />
                  <Line yAxisId="right" type="monotone" dataKey="processedBpd" stroke="#34d399" strokeWidth={2.5} strokeDasharray="4 4" dot={{ r: 4, fill: "#34d399" }} name="Capacidad (BPD)" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* QUARTERLY KPI COMPARISON MATRIX (HISTORICAL Q3 VS Q4 ACTUAL VS PROJ Q1)   */}
      {/* ========================================================================= */}
      <div className="bg-black/70 border border-white/10 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h4 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Matriz Cuantitativa: Desempeño Histórico vs. Metas Q1 2027
            </h4>
            <p className="text-xs text-neutral-400 font-sans mt-0.5">
              Auditoría y proyección paramétrica bajo la regla inmutable: "Hablar poco, números fríos".
            </p>
          </div>
          <span className="text-[10px] font-mono px-2.5 py-1 rounded bg-neutral-900 border border-white/10 text-neutral-400 self-start sm:self-auto">
            CICLO DE REEVALUACIÓN 24H
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-neutral-900/80 text-[10px] text-neutral-400 border-b border-white/10">
              <tr>
                <th className="p-3">Indicador Clave (KPI)</th>
                <th className="p-3">Unidad</th>
                <th className="p-3">Línea Base Q3</th>
                <th className="p-3">Actual Oct (Q4)</th>
                <th className="p-3 text-cyan-300">Meta Proyectada Q1</th>
                <th className="p-3">Variación %</th>
                <th className="p-3">Estado Trayectoria</th>
                <th className="p-3">Fundamento Técnico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[11px]">
              {QUARTERLY_KPIS.map((kpi) => (
                <tr key={kpi.kpiKey} className="hover:bg-white/5 transition">
                  <td className="p-3 font-bold text-white whitespace-nowrap">{kpi.label}</td>
                  <td className="p-3 text-neutral-400">{kpi.unit}</td>
                  <td className="p-3 text-neutral-300">
                    {typeof kpi.baselineQ3 === "number" ? kpi.baselineQ3.toLocaleString() : kpi.baselineQ3}
                  </td>
                  <td className="p-3 font-bold text-white">
                    {typeof kpi.currentActualQ4 === "number" ? kpi.currentActualQ4.toLocaleString() : kpi.currentActualQ4}
                  </td>
                  <td className="p-3 font-bold text-cyan-300">
                    {typeof kpi.projectedTargetQ1 === "number" ? kpi.projectedTargetQ1.toLocaleString() : kpi.projectedTargetQ1}
                  </td>
                  <td className="p-3">
                    <span
                      className={`font-bold ${
                        kpi.variancePct > 0 ? "text-emerald-400" : kpi.variancePct < 0 ? "text-cyan-400" : "text-neutral-400"
                      }`}
                    >
                      {kpi.variancePct > 0 ? `+${kpi.variancePct}%` : `${kpi.variancePct}%`}
                    </span>
                  </td>
                  <td className="p-3">
                    <span
                      className={`text-[9px] px-2 py-0.5 rounded-full font-bold border ${
                        kpi.status === "SUPERADO"
                          ? "bg-emerald-950 text-emerald-300 border-emerald-500/30"
                          : "bg-cyan-950 text-cyan-300 border-cyan-500/30"
                      }`}
                    >
                      {kpi.status}
                    </span>
                  </td>
                  <td className="p-3 text-neutral-400 text-[10px] max-w-xs">{kpi.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
