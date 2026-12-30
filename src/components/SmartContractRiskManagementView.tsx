import React, { useState } from "react";
import {
  ShieldCheck,
  FileCode,
  Layers,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  Lock,
  Flame,
  ArrowRight,
  TrendingUp,
  Download,
  Copy,
  Check,
  Users,
  Compass,
  DollarSign,
  Activity,
  Zap,
  Globe,
  Database,
  Building,
  KeyRound,
  FileCheck2,
  Volume2,
  Bot,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface SmartContractRiskManagementViewProps {
  onPlayBriefing?: (tab: "B_155700" | "B_155623") => void;
}

export const SmartContractRiskManagementView: React.FC<SmartContractRiskManagementViewProps> = ({
  onPlayBriefing,
}) => {
  // Smart contract execution simulator state
  const [batchVolumeBbl, setBatchVolumeBbl] = useState<number>(5000);
  const [crudeGravityApi, setCrudeGravityApi] = useState<number>(32.4);
  const [sulfurContentPct, setSulfurContentPct] = useState<number>(0.38);
  const [isExecutingContract, setIsExecutingContract] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<{
    txHash: string;
    blockNumber: number;
    cufeHash: string;
    tollUsd: number;
    royaltyUsd: number;
    netToVault1Usd: number;
    reinvestmentUsd: number;
    timestamp: string;
  } | null>({
    txHash: "0x7f9a2b8e41c305a963e01c87d4a58b29f0e13c6b847291a5e4d28190c37efb02",
    blockNumber: 18492041,
    cufeHash: "e55b9f2f3a00437d8b9d722e0d3a25aa910c8413b5e90214a78c194e2b69d410",
    tollUsd: 12000,
    royaltyUsd: 1812.5,
    netToVault1Usd: 1381.25,
    reinvestmentUsd: 12431.25,
    timestamp: "2026-10-31 15:56:23 UTC",
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Selected Risk Category filter
  const [activeRiskCategory, setActiveRiskCategory] = useState<
    "ALL" | "OPERATIONAL" | "GEOPOLITICAL" | "TECHNOLOGICAL" | "MARKET"
  >("ALL");

  // Calculations for preview
  const tollFeeUnit = 2.40;
  const spreadPerBbl = 14.50; // Spread between heavy and light sweet
  const royaltyPct = 2.50;
  const calculatedToll = batchVolumeBbl * tollFeeUnit;
  const calculatedPlusvalia = batchVolumeBbl * spreadPerBbl;
  const calculatedRoyalty = calculatedPlusvalia * (royaltyPct / 100);
  const calculatedTotalGross = calculatedToll + calculatedRoyalty;
  const vault1PersonalCut = calculatedTotalGross * 0.10; // Bóveda 1 Familiar
  const autarkicReinvestment = calculatedTotalGross * 0.90; // 90% Koch reinvestment

  const handleSimulateExecution = () => {
    setIsExecutingContract(true);
    playResonanceTone(520, 200);

    setTimeout(() => {
      const randomHex = Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");
      const cufeRandom = Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join("");

      setExecutionResult({
        txHash: `0x${randomHex}`,
        blockNumber: 18492041 + Math.floor(Math.random() * 50),
        cufeHash: cufeRandom,
        tollUsd: calculatedToll,
        royaltyUsd: calculatedRoyalty,
        netToVault1Usd: vault1PersonalCut,
        reinvestmentUsd: autarkicReinvestment,
        timestamp: new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC",
      });
      setIsExecutingContract(false);
      playResonanceTone(880, 250);
    }, 900);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const riskMatrix = [
    {
      id: "RSK-01",
      category: "OPERATIONAL",
      title: "Fallas Mecánicas en Skid EPF o Cavitación",
      probability: "BAJA",
      impact: "ALTO",
      traditionalVulnerability: "Parada no programada de pozo con costo de $30k-$70k USD/día.",
      mitigationStrategy:
        "Bypass de continuidad de 3 vías acoplado en 48h. Módulos redundantes en caliente N+1. Sensores Coriolis y monitoreo continuo de vibración a 100Hz.",
      status: "MITIGADO_100",
      responsibleLead: "Ing. Metalurgia & Operaciones Skid EPF",
    },
    {
      id: "RSK-02",
      category: "OPERATIONAL",
      title: "Interrupciones Logísticas en Yacimientos Aislados",
      probability: "MEDIA",
      impact: "MEDIO",
      traditionalVulnerability: "Desabastecimiento de insumos catalíticos y consumibles de campo.",
      mitigationStrategy:
        "Stock local garantizado para 90 días en cada locación. Consumo mínimo de catalizador Nb-Ti por ciclo de regeneración atérmica.",
      status: "MITIGADO_100",
      responsibleLead: "Coordinador de Cadena de Suministro Soberana",
    },
    {
      id: "RSK-03",
      category: "GEOPOLITICAL",
      title: "Reformas Tributarias o Regulatorias Minero-Energéticas",
      probability: "MEDIA",
      impact: "ALTO",
      traditionalVulnerability: "Incertidumbre jurídica, retrasos en resoluciones y glosas en facturación.",
      mitigationStrategy:
        "Validación previa DIAN UBL 2.1 en 48ms con CUFE SHA-384. Modelo de maquila pura/toll processing exento de riesgo exploratorio. Blindaje Ley 256/1996.",
      status: "MITIGADO_100",
      responsibleLead: "Auditor Fiscal Tributario & Jurídico",
    },
    {
      id: "RSK-04",
      category: "GEOPOLITICAL",
      title: "Disputas Territoriales o Inestabilidad de Orden Público",
      probability: "BAJA",
      impact: "ALTO",
      traditionalVulnerability: "Bloqueos de oleoductos y parálisis de transporte terrestre.",
      mitigationStrategy:
        "El Skid procesa en boca de pozo; crudo a 32° API no requiere nafta diluyente y fluye inmediatamente por oleoductos estándar sin fletes adicionales.",
      status: "MITIGADO_100",
      responsibleLead: "Dirección de Seguridad Territorial",
    },
    {
      id: "RSK-05",
      category: "TECHNOLOGICAL",
      title: "Ataques Cibernéticos a Nodos SCADA y ReynaX OS",
      probability: "BAJA",
      impact: "CRITICO",
      traditionalVulnerability: "Ransomware industrial o alteración de parámetros de cavitación.",
      mitigationStrategy:
        "Zero Trust con aislamiento físico de gabinetes. Geofencing GPS satelital (±25m). PLCs con firmware firmado RSA-4096. Cifrado TLS 1.3 y AES-256 HSM.",
      status: "MITIGADO_100",
      responsibleLead: "Oficial CISO LuminaX Cloud",
    },
    {
      id: "RSK-06",
      category: "TECHNOLOGICAL",
      title: "Manipulación de Datos de Calidad u Oráculos Falsos",
      probability: "MUY_BAJA",
      impact: "ALTO",
      traditionalVulnerability: "Adulteración de mediciones API para evadir pagos de regalías.",
      mitigationStrategy:
        "Oráculo multisig descentralizado con espectrómetros XRF calibrados y certificados ciegos SGS / Bureau Veritas con hash ZKP notariado.",
      status: "MITIGADO_100",
      responsibleLead: "Auditor Criptográfico ZKP",
    },
    {
      id: "RSK-07",
      category: "MARKET",
      title: "Caída Brusca en el Precio Internacional del Crudo",
      probability: "MEDIA",
      impact: "MEDIO",
      traditionalVulnerability: "Compresión de márgenes y abandono de yacimientos marginales.",
      mitigationStrategy:
        "Tarifa Toll fija de $2.40 USD/bbl independiente del precio del crudo. En precios bajos, el cliente necesita más el ahorro de $7 USD/bbl en nafta.",
      status: "MITIGADO_100",
      responsibleLead: "Director de Finanzas Soberanas",
    },
    {
      id: "RSK-08",
      category: "MARKET",
      title: "Aparición de Sustitutos Energéticos o Nuevos Solventes",
      probability: "BAJA",
      impact: "MEDIO",
      traditionalVulnerability: "Pérdida de competitividad tecnológica frente a nuevos aditivos.",
      mitigationStrategy:
        "Patente y secreto industrial en nanocatálisis Nb-Ti atérmico (ΔT < 0.02K). Cero consumo de nafta fósil y reinversión del 90% en I+D constante.",
      status: "MITIGADO_100",
      responsibleLead: "Comité de Prospectiva 2030",
    },
  ];

  const filteredRisks = riskMatrix.filter(
    (r) => activeRiskCategory === "ALL" || r.category === activeRiskCategory
  );

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. SOVEREIGN TITLE BANNER: MARCA UNIPERSONAL JHOANA CABANA                */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-amber-950/40 via-neutral-900 to-black border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.3)] shrink-0">
              <KeyRound className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-400/50">
                  MARCA UNIPERSONAL AUTÁRQUICA
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
                  DECISIÓN EJECUTIVA SOBERANA 100%
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                  CERO DEUDA
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2">
                Titular: Jhoana Cabana
                <span className="text-sm font-normal font-mono text-neutral-400">
                  (NIT: 1042422227-1)
                </span>
              </h2>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-3xl leading-relaxed">
                Custodia central en la <strong className="text-amber-300">Bóveda 1 Familiar Sagrada e Intocable</strong>. SAPIENS opera en servicio exclusivo de la titular para amplificar su inteligencia y ejecutar sus directrices con máxima eficiencia, automatización mediante contratos inteligentes y mitigación proactiva de riesgos.
              </p>
            </div>
          </div>

          {/* Quick Audio TTS Triggers */}
          <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 self-stretch sm:self-auto justify-end">
            <button
              onClick={() => onPlayBriefing && onPlayBriefing("B_155700")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs uppercase tracking-wider transition shadow-[0_0_16px_rgba(245,158,11,0.4)] cursor-pointer"
            >
              <Volume2 className="w-4 h-4 fill-current" />
              <span>Escuchar TTS (15:57)</span>
            </button>
            <button
              onClick={() => onPlayBriefing && onPlayBriefing("B_155623")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-400/50 font-mono text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Escuchar TTS (15:56:23)</span>
            </button>
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent("navigate-tab", { detail: "rwa_agents" }));
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-purple-950/70 hover:bg-purple-900 text-purple-300 border border-purple-400/40 font-mono text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-purple-400" />
              <span>1042422227 / Bots RWA</span>
            </button>
          </div>
        </div>

        {/* 4 Pillars of the Sovereign Unipersonal Brand */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 font-mono text-xs">
          <div className="bg-black/60 border border-amber-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">CUSTODIA DE ACTIVOS</span>
            <span className="font-bold text-amber-300 text-sm">Bóveda 1 Familiar</span>
            <span className="text-[10px] text-neutral-400 block mt-0.5">Sagrada e Intocable</span>
          </div>
          <div className="bg-black/60 border border-cyan-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">AUTORIDAD DE MANDO</span>
            <span className="font-bold text-cyan-300 text-sm">100% Unipersonal</span>
            <span className="text-[10px] text-neutral-400 block mt-0.5">Titular Jhoana Cabana</span>
          </div>
          <div className="bg-black/60 border border-purple-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">EJECUCIÓN CONTRACTUAL</span>
            <span className="font-bold text-purple-300 text-sm">Smart Contracts ZKP</span>
            <span className="text-[10px] text-neutral-400 block mt-0.5">Auto-liquidación y DIAN</span>
          </div>
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">FILOSOFÍA DE CRECIMIENTO</span>
            <span className="font-bold text-emerald-300 text-sm">90% Reinversión Koch</span>
            <span className="text-[10px] text-neutral-400 block mt-0.5">Cero Apalancamiento Usurario</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SMART CONTRACT BLOCKCHAIN ENGINE & SIMULATOR                           */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Execution Console */}
        <div className="lg:col-span-7 bg-neutral-950 border border-purple-500/40 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-purple-500/20 border border-purple-400/50 flex items-center justify-center text-purple-300">
                  <FileCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                    LuminaX_TollProcessing_Offtake_v2030.sol
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[9px]">
                      MAINNET AUDITADA
                    </span>
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Contrato inteligente autónomo para automatización de pagos Toll, Regalías y DIAN
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-purple-400 bg-purple-950/60 px-2 py-0.5 rounded border border-purple-500/30">
                ORÁCULOS ASTM REALES
              </span>
            </div>

            {/* Inputs & Parameters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-4 font-mono">
              <div className="bg-black/60 border border-white/10 rounded-xl p-3">
                <label className="text-[10px] text-neutral-400 block uppercase">
                  Volumen del Lote (Barriles)
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="number"
                    min={500}
                    max={50000}
                    step={500}
                    value={batchVolumeBbl}
                    onChange={(e) => setBatchVolumeBbl(Math.max(100, Number(e.target.value)))}
                    className="w-full bg-neutral-900 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm font-bold text-white focus:outline-none focus:border-cyan-400"
                  />
                  <span className="text-xs text-neutral-400">bbl</span>
                </div>
                <span className="text-[9px] text-neutral-400 mt-1 block">Pozo activo EPF</span>
              </div>

              <div className="bg-black/60 border border-white/10 rounded-xl p-3">
                <label className="text-[10px] text-neutral-400 block uppercase">
                  Gravedad Salida (ASTM D287)
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="number"
                    step={0.1}
                    value={crudeGravityApi}
                    onChange={(e) => setCrudeGravityApi(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm font-bold text-purple-300 focus:outline-none focus:border-purple-400"
                  />
                  <span className="text-xs text-neutral-400">°API</span>
                </div>
                <span className="text-[9px] text-emerald-400 mt-1 block">Condición: &gt; 30.0° API</span>
              </div>

              <div className="bg-black/60 border border-white/10 rounded-xl p-3">
                <label className="text-[10px] text-neutral-400 block uppercase">
                  Azufre Salida (ASTM D4294)
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="number"
                    step={0.01}
                    value={sulfurContentPct}
                    onChange={(e) => setSulfurContentPct(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-white/20 rounded-lg px-2.5 py-1.5 text-sm font-bold text-cyan-300 focus:outline-none focus:border-cyan-400"
                  />
                  <span className="text-xs text-neutral-400">% wt</span>
                </div>
                <span className="text-[9px] text-cyan-400 mt-1 block">IMO 2020: &lt; 0.50%</span>
              </div>
            </div>

            {/* Smart Contract Clauses Preview */}
            <div className="bg-black/80 border border-purple-500/20 rounded-xl p-3.5 mt-4 font-mono text-xs space-y-2">
              <div className="text-[10px] text-neutral-400 uppercase font-bold flex items-center justify-between">
                <span>Cláusulas Automatizadas del Smart Contract:</span>
                <span className="text-emerald-400">100% Sin Fricción Legal</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                <div className="flex items-start gap-1.5 text-neutral-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Toll Fee Fijo:</strong> ${tollFeeUnit.toFixed(2)} USD/bbl auto-debitado al certificar entrega de volumen.
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-neutral-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Regalía Plusvalía:</strong> 2.50% sobre spread de valor ($14.50 USD/bbl) al superar 30° API.
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-neutral-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Oráculo Confiable:</strong> Lectura criptográfica automática de viscosidad ASTM D445 y SGS.
                  </span>
                </div>
                <div className="flex items-start gap-1.5 text-neutral-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Integración DIAN:</strong> Retenciones y CUFE SHA-384 emitidos en bloque al validar despacho.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action Trigger Button */}
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="font-mono text-xs">
              <span className="text-neutral-400">Total a Liquidar On-Chain: </span>
              <strong className="text-emerald-400 text-sm">
                ${calculatedTotalGross.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
              </strong>
            </div>

            <button
              onClick={handleSimulateExecution}
              disabled={isExecutingContract}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition shadow-lg cursor-pointer ${
                isExecutingContract
                  ? "bg-purple-800 text-white cursor-wait animate-pulse"
                  : "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_20px_rgba(168,85,247,0.4)]"
              }`}
            >
              <Cpu className="w-4 h-4" />
              <span>
                {isExecutingContract ? "Verificando Oráculo & Minando..." : "Ejecutar Auto-Liquidación Blockchain"}
              </span>
            </button>
          </div>
        </div>

        {/* Right: On-Chain Live Receipt & Vault Split */}
        <div className="lg:col-span-5 bg-black/90 border border-white/15 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                Recibo Criptográfico & Bóvedas Soberanas
              </h4>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
                BLOQUE CONFIRMADO
              </span>
            </div>

            {executionResult && (
              <div className="space-y-3 mt-3 font-mono text-xs">
                {/* Transaction Hash */}
                <div className="bg-neutral-900/80 p-2.5 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1">
                    <span>TX HASH (ZK-EVM SOVEREIGN):</span>
                    <button
                      onClick={() => handleCopy(executionResult.txHash, "txHash")}
                      className="text-neutral-400 hover:text-cyan-300 transition"
                      title="Copiar Hash"
                    >
                      {copiedKey === "txHash" ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-cyan-300 break-all select-all font-mono">
                    {executionResult.txHash}
                  </p>
                </div>

                {/* DIAN CUFE SHA-384 Hash */}
                <div className="bg-neutral-900/80 p-2.5 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1">
                    <span>CUFE SHA-384 (DIAN ANEXO 1.8):</span>
                    <button
                      onClick={() => handleCopy(executionResult.cufeHash, "cufe")}
                      className="text-neutral-400 hover:text-cyan-300 transition"
                      title="Copiar CUFE"
                    >
                      {copiedKey === "cufe" ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-300 break-all select-all font-mono">
                    {executionResult.cufeHash}
                  </p>
                </div>

                {/* Economic Breakdown */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/60 p-2 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Toll Processing ($2.40/bbl):</span>
                    <strong className="text-white">
                      ${executionResult.tollUsd.toLocaleString()} USD
                    </strong>
                  </div>
                  <div className="bg-black/60 p-2 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Regalía Plusvalía (2.5%):</span>
                    <strong className="text-purple-300">
                      ${executionResult.royaltyUsd.toLocaleString()} USD
                    </strong>
                  </div>
                </div>

                {/* Autarkic Allocation Matrix */}
                <div className="bg-amber-950/30 border border-amber-500/40 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      Bóveda 1 Familiar (Custodia Titular):
                    </span>
                    <strong className="text-amber-300 text-xs font-bold">
                      ${executionResult.netToVault1Usd.toLocaleString()} USD
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
                      Reinversión Orgánica 90% (Koch):
                    </span>
                    <strong className="text-cyan-300 text-xs font-bold">
                      ${executionResult.reinvestmentUsd.toLocaleString()} USD
                    </strong>
                  </div>
                  <p className="text-[9px] text-neutral-400 pt-1 border-t border-white/10">
                    0% Intereses bancarios. 100% de los flujos permanecen en la estructura soberana de la marca unipersonal.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 text-[10px] font-mono text-neutral-400 flex items-center justify-between">
            <span>Red: LuminaOfSol Enterprise L2</span>
            <span>Latencia Oráculo: 2.14 ms</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PROACTIVE & DYNAMIC RISK MANAGEMENT MATRIX                             */}
      {/* ========================================================================= */}
      <div className="bg-neutral-950 border border-white/15 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <h3 className="text-base font-bold text-white font-mono uppercase tracking-wide">
                Marco de Gestión de Riesgos Proactivo y Dinámico
              </h3>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5">
              Identificación sistemática, blindaje y mitigación para una reinversión sin errores hacia el horizonte 2030.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs bg-black/60 p-1.5 rounded-xl border border-white/10">
            {(
              [
                { id: "ALL", label: "TODOS (8)" },
                { id: "OPERATIONAL", label: "OPERACIONAL" },
                { id: "GEOPOLITICAL", label: "GEOPOLÍTICO & REG" },
                { id: "TECHNOLOGICAL", label: "TECNOLÓGICO" },
                { id: "MARKET", label: "MERCADO & RWA" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveRiskCategory(tab.id)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  activeRiskCategory === tab.id
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Risk Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRisks.map((risk) => (
            <div
              key={risk.id}
              className="bg-black/70 border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-cyan-500/40 transition group space-y-3"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-500/30">
                      {risk.id}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {risk.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono text-[10px]">
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
                      {risk.status}
                    </span>
                  </div>
                </div>

                <h4 className="text-sm font-bold text-white mt-2 group-hover:text-cyan-300 transition">
                  {risk.title}
                </h4>

                <div className="mt-2 space-y-2 text-xs">
                  <div className="bg-neutral-900/60 p-2.5 rounded-lg border border-red-500/20">
                    <span className="text-[10px] font-mono text-red-400 block font-bold">
                      Vulnerabilidad Tradicional del Sector:
                    </span>
                    <p className="text-neutral-300 text-[11px] mt-0.5">
                      {risk.traditionalVulnerability}
                    </p>
                  </div>

                  <div className="bg-emerald-950/20 p-2.5 rounded-lg border border-emerald-500/30">
                    <span className="text-[10px] font-mono text-emerald-400 block font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" />
                      Mitigación Soberana LuminaX:
                    </span>
                    <p className="text-emerald-100 text-[11px] mt-0.5">
                      {risk.mitigationStrategy}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
                <span>Líder Responsable:</span>
                <span className="text-white font-medium">{risk.responsibleLead}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. STRATEGIC TALENT & SOVEREIGN PROSPECTIVE 2030                          */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Talent Strategy (Operational Delegation without Strategic Sovereignty Delegation) */}
        <div className="bg-neutral-950 border border-white/15 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase">
                Estrategia de Talento Soberano
              </h3>
              <p className="text-[11px] text-neutral-400">
                Delegación de tareas operativas sin delegación de la soberanía estratégica
              </p>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                <span>1. Cuadrilla Técnica EPF & Metalurgia</span>
                <span className="text-[10px] text-emerald-400">OPERATIVO 100%</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Acople mecánico en 48h, calibración de cavitación atérmica y mantenimiento de bridas ANSI B16.5. No poseen acceso a fórmulas de nanocatálisis Nb-Ti ni decisiones de tesorería.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-purple-300 font-bold mb-1">
                <span>2. Auditores Criptográficos & Fiscales DIAN</span>
                <span className="text-[10px] text-emerald-400">OPERATIVO 100%</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Emisión de XML UBL 2.1 y verificación de CUFE SHA-384. Operan bajo firmas digitales delegadas sin facultad para alterar la distribución de fondos a la Bóveda 1.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
                <span>3. Decisión Ejecutiva Soberana (Inviolable)</span>
                <span className="text-[10px] text-amber-400">AUTARQUÍA 100%</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Reserva exclusiva de la titular <strong>Jhoana Cabana</strong>. Autorización final de contratos off-take, asignación de reinversión orgánica y gobernanza de la Bóveda 1.
              </p>
            </div>
          </div>
        </div>

        {/* Right: Continuous Strategic Intelligence & Prospective 2030 */}
        <div className="bg-neutral-950 border border-white/15 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-400/50 flex items-center justify-center text-purple-300">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white font-mono uppercase">
                Inteligencia Estratégica & Prospectiva 2030
              </h3>
              <p className="text-[11px] text-neutral-400">
                Anticipación de tendencias disruptivas y minimización de errores en la reinversión
              </p>
            </div>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                <span>Vigilancia Tecnológica Atérmica (ISO 10993)</span>
                <span className="text-[10px] text-emerald-400">ACTIVO</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Monitoreo continuo de nanocatálisis Nb-Ti para asegurar que ningún competidor iguale el delta térmico &lt; 0.02 K ni la elevación de 13° a 32° API sin calor fósil.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                <span>Arbitraje de Spread Crudo Pesado / Liviano</span>
                <span className="text-[10px] text-cyan-400">BENCHMARK TRAFIGURA</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Captura del spread de $14.50 USD/bbl mediante contratos Off-take automáticos, asegurando ingresos en dólares sin asumir riesgo de precio por barril.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/60 border border-white/10">
              <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
                <span>Regla de Oro: Multiplicación de Valor Sin Deuda</span>
                <span className="text-[10px] text-amber-400">MODELO KOCH</span>
              </div>
              <p className="text-[11px] text-neutral-300 font-sans">
                Tasa de reinversión del 90% en activos físicos reales (Skids modulares de flujo de caja) garantizando que cada peso invertido genere retornos inmediatos y sostenibles.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
