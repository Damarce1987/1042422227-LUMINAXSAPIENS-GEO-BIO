import React, { useState, useEffect } from "react";
import {
  Bot,
  Cpu,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  ArrowRight,
  Play,
  RotateCcw,
  CheckCircle2,
  Clock,
  Database,
  Lock,
  Flame,
  Scale,
  DollarSign,
  FileCheck2,
  Radio,
  Sparkles,
  Copy,
  Check,
  AlertTriangle,
  Download,
  Terminal,
  Volume2,
  Users,
  Compass,
  TrendingUp,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface BotAgent {
  id: string;
  name: string;
  codename: string;
  role: string;
  category: "TELEMETRY_ORACLE" | "CONTRACT_LIQUIDATOR" | "TAX_DIAN" | "COMMERCIAL_OFFTAKE" | "SECURITY_CENTINEL" | "AUTARKY_FINANCE";
  status: "ONLINE" | "BUSY" | "STANDBY";
  latencyMs: number;
  tasksCompleted: number;
  securityClearance: string;
  assignedStandard: string;
  activeDescription: string;
}

export const RwaInstitutionalAgentsView: React.FC = () => {
  // Workflow Execution State
  const [activeWorkflowPhase, setActiveWorkflowPhase] = useState<number>(0);
  const [isExecutingWorkflow, setIsExecutingWorkflow] = useState<boolean>(false);
  const [workflowVolumeBbl, setWorkflowVolumeBbl] = useState<number>(6500);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Live simulation log
  const [workflowLogs, setWorkflowLogs] = useState<Array<{ timestamp: string; botId: string; message: string; badge: string; isSuccess: boolean }>>([
    {
      timestamp: "14:05:12 UTC",
      botId: "BOT-01: ORACULO-RWA",
      message: "Monitoreo continuo de pozo Llanos 7B: Gravedad 32.4° API, viscosidad 18.2 cSt @ 40°C, azufre 0.38%. ΔT = 0.014 K.",
      badge: "ASTM D287 / ISO 10993",
      isSuccess: true,
    },
    {
      timestamp: "14:05:18 UTC",
      botId: "BOT-03: DIAN-VPFE",
      message: "Pre-validación DIAN código 00 emitida en 48ms. CUFE SHA-384 calculado y firmado digitalmente.",
      badge: "DIAN UBL 2.1",
      isSuccess: true,
    },
    {
      timestamp: "14:05:25 UTC",
      botId: "BOT-02: TOLL-SMART",
      message: "Smart Contract LuminaX_TollProcessing_Offtake_v2030 ejecutado: Liquidación Toll $15,600 USD + Regalía $2,356.25 USD.",
      badge: "EVM ZKP AUDITED",
      isSuccess: true,
    },
    {
      timestamp: "14:05:32 UTC",
      botId: "BOT-06: AUTARKY-FINANCE",
      message: "Asignación inmutable: 10% a Bóveda 1 Familiar (Jhoana Cabana) y 90% a Bóveda Reinversión Orgánica Koch.",
      badge: "CERO DEUDA",
      isSuccess: true,
    },
  ]);

  // Selected bot agent for detailed inspector
  const [selectedBotId, setSelectedBotId] = useState<string>("BOT-01");

  // TTS audio state
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);

  const botFleet: BotAgent[] = [
    {
      id: "BOT-01",
      name: "Oráculo de Activos Físicos & Calidad RWA",
      codename: "ORACULO-RWA-METRICS",
      role: "Certificación continua en boca de pozo y fluidos minerales",
      category: "TELEMETRY_ORACLE",
      status: "ONLINE",
      latencyMs: 2.14,
      tasksCompleted: 14820,
      securityClearance: "Nivel 1 (ASTM) & Nivel 2 (ISO 10993)",
      assignedStandard: "ASTM D287 • ASTM D4294 • ASTM D445 • ISO 10993 Grado V",
      activeDescription:
        "Toma lecturas a 100Hz desde sensores Coriolis y viscosímetros en línea. Certifica proceso atérmico en frío (ΔT < 0.02 K) y emite prueba ZKP inmutable para autorizar el bombeo.",
    },
    {
      id: "BOT-02",
      name: "Liquidador Contractual & Smart Contracts",
      codename: "TOLL-SMART-LIQUIDATOR",
      role: "Auto-liquidación de tarifa Toll ($2.40/bbl) y Regalías (2.5%)",
      category: "CONTRACT_LIQUIDATOR",
      status: "ONLINE",
      latencyMs: 3.42,
      tasksCompleted: 4230,
      securityClearance: "Nivel 3 (Secreto Ley 256/1996) & EVM ZKP",
      assignedStandard: "LuminaX_TollProcessing_Offtake_v2030.sol",
      activeDescription:
        "Codifica y ejecuta automáticamente el débito de $2.40 USD por barril acondicionado y el 2.5% de regalía sobre plusvalía de elevación de 13° a 32° API sin intermediarios financieros.",
    },
    {
      id: "BOT-03",
      name: "Auditor & Validador Fiscal Automático DIAN",
      codename: "DIAN-VPFE-ROBOT",
      role: "Generación de factura XML UBL 2.1 y cálculo instantáneo CUFE",
      category: "TAX_DIAN",
      status: "ONLINE",
      latencyMs: 48.0,
      tasksCompleted: 3890,
      securityClearance: "Certificado Digital Delegado NIT: 1042422227-1",
      assignedStandard: "DIAN Anexo Técnico 1.8 • UBL 2.1 • Hash SHA-384",
      activeDescription:
        "Aplica los 5 filtros tributarios en menos de 100ms. Deduce Retefuente, ReteICA y ReteIVA, generando el ApplicationResponse con código de aprobación 00 antes de entrega comercial.",
    },
    {
      id: "BOT-04",
      name: "Agente de Despacho & Contratos Off-take",
      codename: "OFFTAKE-ARBITRAGEUR",
      role: "Programación de despachos y captura de spread de calidad",
      category: "COMMERCIAL_OFFTAKE",
      status: "ONLINE",
      latencyMs: 5.12,
      tasksCompleted: 1940,
      securityClearance: "Benchmark Trafigura & Vitol / CCI Arbitration",
      assignedStandard: "Contratos Marco Maquila / Incoterms FOB & CIF",
      activeDescription:
        "Supervisa la inyección directa a oleoductos de crudo 32.4° API dulce. Valida el ahorro de $7.00 USD/bbl en nafta para el cliente operador y asegura el pago contra despacho.",
    },
    {
      id: "BOT-05",
      name: "Centinela Físico-Digital & Geofencing GPS",
      codename: "ZERO-TRUST-CENTINEL",
      role: "Seguridad perimetral satelital y detección de intrusiones",
      category: "SECURITY_CENTINEL",
      status: "ONLINE",
      latencyMs: 1.85,
      tasksCompleted: 87500,
      securityClearance: "CISO Sovereign • Firmware RSA-4096 • Kill Chain",
      assignedStandard: "Geofencing GPS Satelital (±25m) • TLS 1.3 • AES-256 HSM",
      activeDescription:
        "Monitorea sensores de gabinete sellado, coordenadas satelitales en pozo y firma criptográfica de PLCs. Dispara bloqueo de emergencia y alerta SMS satelital ante anomalías.",
    },
    {
      id: "BOT-06",
      name: "Orquestador de Reinversión & 4 Bóvedas Koch",
      codename: "AUTARKY-REINVESTMENT-BOT",
      role: "Gobernanza financiera soberana: 90% reinversión y 0% deuda",
      category: "AUTARKY_FINANCE",
      status: "ONLINE",
      latencyMs: 2.70,
      tasksCompleted: 2150,
      securityClearance: "Nivel 4 (Decisión Ejecutiva Titular Jhoana Cabana)",
      assignedStandard: "Modelo Koch Industries • Bóveda 1 Familiar Intocable",
      activeDescription:
        "Aplica la regla de oro: 10% transferido a Bóveda 1 Familiar personal y 90% reinvertido orgánicamente en la manufactura y despliegue de nuevos Skids EPF sin un solo peso de deuda.",
    },
  ];

  const currentSelectedBot = botFleet.find((b) => b.id === selectedBotId) || botFleet[0];

  // Financial preview based on workflowVolumeBbl
  const tollRevenue = workflowVolumeBbl * 2.40;
  const spreadRevenue = workflowVolumeBbl * 14.50 * 0.025; // 2.5% royalty on $14.50 spread
  const totalWorkflowGross = tollRevenue + spreadRevenue;
  const vault1Share = totalWorkflowGross * 0.10;
  const reinvestmentShare = totalWorkflowGross * 0.90;
  const clientNaftaSavings = workflowVolumeBbl * 7.00;

  // Simulate Multi-Phase Workflow Execution
  const handleExecuteFullWorkflow = () => {
    if (isExecutingWorkflow) return;
    setIsExecutingWorkflow(true);
    setActiveWorkflowPhase(1);
    playResonanceTone(520, 180);

    const phases = [
      {
        phase: 1,
        botId: "BOT-01: ORACULO-RWA",
        badge: "ASTM D287 / D445",
        msg: `Fase 1 completada: Ingesta de ${workflowVolumeBbl.toLocaleString()} barriles certificada. Gravedad: 32.4° API dulce. Delta térmico ΔT = 0.014 K (< 0.02 K límite).`,
      },
      {
        phase: 2,
        botId: "BOT-05: ZERO-TRUST",
        badge: "GEOFENCING OK",
        msg: `Fase 2 completada: Perímetro de seguridad en boca de pozo validado (±25m GPS). Gabinete Skid EPF sellado y PLCs conformes.`,
      },
      {
        phase: 3,
        botId: "BOT-03: DIAN-VPFE",
        badge: "CUFE SHA-384",
        msg: `Fase 3 completada: Facturación UBL 2.1 Anexo 1.8 pre-validada por la DIAN en 48ms con código de aprobación 00.`,
      },
      {
        phase: 4,
        botId: "BOT-02: TOLL-SMART",
        badge: "SMART CONTRACT",
        msg: `Fase 4 completada: Contrato inteligente auto-liquidado por $${totalWorkflowGross.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD. Cero intermediarios bancarios.`,
      },
      {
        phase: 5,
        botId: "BOT-04: OFFTAKE-ARBITRAGE",
        badge: "OFF-TAKE ACTIVO",
        msg: `Fase 5 completada: Despacho a oleoducto completado. Ahorro de $${clientNaftaSavings.toLocaleString()} USD en nafta diluyente entregado al cliente.`,
      },
      {
        phase: 6,
        botId: "BOT-06: AUTARKY-FINANCE",
        badge: "BÓVEDAS KOCH",
        msg: `Fase 6 completada: 10% ($${vault1Share.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD) a Bóveda 1 Familiar (Jhoana Cabana) y 90% ($${reinvestmentShare.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD) a Reinversión Orgánica.`,
      },
    ];

    phases.forEach((p, index) => {
      setTimeout(() => {
        setActiveWorkflowPhase(p.phase);
        setWorkflowLogs((prev) => [
          {
            timestamp: new Date().toISOString().substring(11, 19) + " UTC",
            botId: p.botId,
            message: p.msg,
            badge: p.badge,
            isSuccess: true,
          },
          ...prev.slice(0, 15),
        ]);
        playResonanceTone(600 + index * 60, 150);

        if (index === phases.length - 1) {
          setIsExecutingWorkflow(false);
          playResonanceTone(880, 300);
        }
      }, (index + 1) * 850);
    });
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handlePlayTtsBriefing = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Síntesis TTS no disponible.");
      return;
    }

    if (isPlayingTts) {
      window.speechSynthesis.cancel();
      setIsPlayingTts(false);
      return;
    }

    playResonanceTone(440, 150);
    window.speechSynthesis.cancel();

    const briefingText = `Operador Soberano. Organización de Bots y Flujo de Trabajo para Agentes Institucionales RWA, bajo titularidad de la marca unipersonal Jhoana Cabana, NIT 1042422227 guion 1.
Nuestra arquitectura organiza un enjambre de seis agentes institucionales autónomos y especializados en activos del mundo real:
Primero: BOT-01, Oráculo de Activos Físicos y Calidad RWA, validando en tiempo real gravedad API de 32 grados, viscosidad ASTM D445 y delta térmico menor a 0.02 Kelvin.
Segundo: BOT-02, Liquidador Contractual de Smart Contracts, ejecutando el cobro de dos dólares con cuarenta centavos por barril y la regalía del 2.5% sobre la plusvalía sin intermediación bancaria.
Tercero: BOT-03, Validador Fiscal DIAN, emitiendo facturación UBL 2.1 con hash CUFE SHA-384 en 48 milisegundos con código de aprobación 00.
Cuarto: BOT-04, Agente de Despacho y Arbitraje Off-take, capturando el spread de calidad y garantizando el ahorro de 7 dólares por barril en nafta al operador.
Quinto: BOT-05, Centinela Zero Trust, custodiando las unidades Skid EPF con geofencing satelital de 25 metros de tolerancia y firmware firmado digitalmente.
Y Sexto: BOT-06, Orquestador de Reinversión y Autarquía, asignando inmutablemente el 10% a la Bóveda 1 familiar sagrada e intocable, y el 90% a la reinversión en capital productivo estilo Koch Industries.
El flujo de trabajo opera sin fallas, con números fríos y cero deuda bancaria.`;

    const utterance = new SpeechSynthesisUtterance(briefingText);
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
      {/* 1. TOP HEADER & SOVEREIGN IDENTIFIER BANNER                               */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-neutral-950 via-[#0d121f] to-black border-2 border-cyan-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.3)] shrink-0">
              <Bot className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                  1042422227 / ORGANIZACIÓN DE BOT Y FLUJO DE TRABAJO
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/20 text-amber-300 border border-amber-400/50">
                  AGENTES INSTITUCIONALES RWA
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
                  MARCA UNIPERSONAL AUTÁRQUICA
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2 font-mono">
                Enjambre de Bots & Pipeline de Despacho RWA
                <span className="text-sm font-normal text-neutral-400">
                  (Titular: Jhoana Cabana • NIT: 1042422227-1)
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-3xl leading-relaxed">
                Orquestación automatizada de 6 bots institucionales dedicados a Real World Assets (RWA). Separación estricta de deberes, validación físico-química in situ, contratos inteligentes sin intermediarios y canalización a la <strong className="text-amber-300">Bóveda 1 Familiar Sagrada</strong> y <strong className="text-cyan-300">Reinversión Orgánica Koch (90%)</strong>.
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
              <span>{isPlayingTts ? "Pausar Síntesis TTS" : "Escuchar Briefing Bots (TTS)"}</span>
            </button>
            <button
              onClick={handleExecuteFullWorkflow}
              disabled={isExecutingWorkflow}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider transition cursor-pointer border ${
                isExecutingWorkflow
                  ? "bg-purple-950 text-purple-300 border-purple-500 cursor-wait animate-pulse"
                  : "bg-purple-900/60 hover:bg-purple-800 text-purple-200 border-purple-400/50"
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>{isExecutingWorkflow ? "Ejecutando Flujo RWA..." : "Ejecutar Pipeline RWA Completo"}</span>
            </button>
            <button
              onClick={() => {
                window.dispatchEvent(new CustomEvent("navigate-tab", { detail: "lumina_oracles" }));
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900 text-cyan-300 border border-cyan-400/40 font-mono text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-cyan-400" />
              <span>1042422227 / Oráculos & Garantías</span>
            </button>
          </div>
        </div>

        {/* Global Fleet Telemetry Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-white/10 font-mono text-xs">
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">BOTS ACTIVOS</span>
            <span className="font-bold text-emerald-400 text-sm">6 / 6 EN LÍNEA</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Enjambre 100% Operativo</span>
          </div>
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">LATENCIA MEDIA</span>
            <span className="font-bold text-cyan-300 text-sm">2.14 ms</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Nodos SCADA Pozo</span>
          </div>
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">TARIFA TOLL RWA</span>
            <span className="font-bold text-white text-sm">$2.40 USD/bbl</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Auto-débito On-Chain</span>
          </div>
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">REGALÍA SPREAD</span>
            <span className="font-bold text-purple-300 text-sm">2.50% Plusvalía</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Spread $14.50 USD/bbl</span>
          </div>
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">CUSTODIA TITULAR</span>
            <span className="font-bold text-amber-300 text-sm">Bóveda 1 Familiar</span>
            <span className="text-[9px] text-amber-400/80 block mt-0.5">Sagrada e Intocable</span>
          </div>
          <div className="bg-black/60 border border-white/10 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">APALANCAMIENTO</span>
            <span className="font-bold text-emerald-400 text-sm">0.00% DEUDA</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">100% Autarquía Koch</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ENJAMBRE DE 6 BOTS INSTITUCIONALES (GRID & INSPECTOR)                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: 6 Bot Fleet Grid */}
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
              <h2 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Organización del Enjambre de Bots (Roles Institucionales RWA)
              </h2>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              SELECCIONE UN BOT PARA AUDITORÍA
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {botFleet.map((b) => {
              const isSelected = b.id === selectedBotId;
              return (
                <div
                  key={b.id}
                  onClick={() => {
                    setSelectedBotId(b.id);
                    playResonanceTone(580, 80);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                    isSelected
                      ? "bg-cyan-950/40 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.2)]"
                      : "bg-black/70 border-white/10 hover:border-cyan-500/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-cyan-950 border border-cyan-500/30 text-[10px] font-mono text-cyan-300 font-bold">
                        {b.id}
                      </span>
                      <span className="text-[10px] font-mono text-neutral-400">
                        {b.codename}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      {b.status}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-white mt-2 group-hover:text-cyan-300 transition">
                    {b.name}
                  </h3>

                  <p className="text-[11px] text-neutral-400 mt-1 line-clamp-2">
                    {b.role}
                  </p>

                  <div className="pt-2.5 mt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
                    <span>Latencia: <strong className="text-cyan-300">{b.latencyMs}ms</strong></span>
                    <span>Tareas: <strong className="text-white">{b.tasksCompleted.toLocaleString()}</strong></span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Bot Detailed Inspector */}
        <div className="lg:col-span-5 bg-neutral-950 border border-cyan-500/30 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white font-mono uppercase">
                    Ficha Técnica: {currentSelectedBot.id} ({currentSelectedBot.codename})
                  </h3>
                  <span className="text-[10px] text-cyan-300 font-mono">
                    {currentSelectedBot.securityClearance}
                  </span>
                </div>
              </div>
              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                100% AUDITADO
              </span>
            </div>

            <div className="space-y-3 mt-4 text-xs font-mono">
              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Estándar & Especificación Regulada:
                </span>
                <p className="text-amber-300 text-[11px] mt-0.5 font-bold">
                  {currentSelectedBot.assignedStandard}
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Protocolo de Ejecución Activo:
                </span>
                <p className="text-neutral-300 text-[11px] mt-1 leading-relaxed font-sans">
                  {currentSelectedBot.activeDescription}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                  <span className="text-neutral-400 text-[10px] block">Nivel de Confianza:</span>
                  <strong className="text-emerald-400">Zero Trust Strict</strong>
                </div>
                <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                  <span className="text-neutral-400 text-[10px] block">Permisos sobre Bóveda 1:</span>
                  <strong className="text-amber-300">Solo Depósito (0% Retiro)</strong>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30">
                <div className="flex items-center gap-1.5 text-purple-300 text-[11px] font-bold">
                  <Lock className="w-3.5 h-3.5 text-purple-400" />
                  Blindaje Jurídico & Autarquía Titular:
                </div>
                <p className="text-neutral-400 text-[10px] mt-1 font-sans">
                  Las órdenes de ejecución de este bot no pueden ser alteradas externamente. Todo despacho responde a la firma digital de <strong>Jhoana Cabana (NIT: 1042422227-1)</strong>.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
            <span>Canal: LuminaX Private Mesh</span>
            <span>Cifrado: TLS 1.3 / AES-256</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. FLUJO DE TRABAJO RWA EN CASCADA (PIPELINE DE 6 FASES)                  */}
      {/* ========================================================================= */}
      <div className="bg-neutral-950 border border-white/15 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse"></span>
              <h2 className="text-base font-bold text-white font-mono uppercase tracking-wide">
                Flujo de Trabajo Operacional RWA (Pipeline de 6 Fases)
              </h2>
            </div>
            <p className="text-xs text-neutral-400 mt-0.5 font-sans">
              Secuencia continua desde la extracción y certificación físico-química del activo hasta la liquidación tributaria DIAN y el reparto autárquico.
            </p>
          </div>

          {/* Volume input & execution controls */}
          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-xl border border-white/10">
              <span className="text-neutral-400 text-[10px]">LOTE RWA:</span>
              <input
                type="number"
                step={500}
                value={workflowVolumeBbl}
                onChange={(e) => setWorkflowVolumeBbl(Math.max(500, Number(e.target.value)))}
                className="w-20 bg-neutral-900 border border-white/20 rounded px-1.5 py-0.5 text-xs text-white font-bold text-right focus:outline-none focus:border-cyan-400"
              />
              <span className="text-neutral-400 text-[10px]">bbl</span>
            </div>

            <button
              onClick={handleExecuteFullWorkflow}
              disabled={isExecutingWorkflow}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold uppercase tracking-wider transition shadow-lg cursor-pointer ${
                isExecutingWorkflow
                  ? "bg-purple-800 text-white cursor-wait animate-pulse"
                  : "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_16px_rgba(168,85,247,0.4)]"
              }`}
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isExecutingWorkflow ? `Fase ${activeWorkflowPhase}/6...` : "Ejecutar Pipeline"}</span>
            </button>
          </div>
        </div>

        {/* 6-Phase Interactive Stepper Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            {
              phase: 1,
              botCode: "BOT-01",
              title: "1. Ingesta & Pozo",
              badge: "ASTM D287 / D445",
              desc: "Medición Coriolis in situ, viscosidad cinemática y ΔT < 0.02K.",
              statusColor: "cyan",
            },
            {
              phase: 2,
              botCode: "BOT-05",
              title: "2. Geofencing GPS",
              badge: "±25M SATELITAL",
              desc: "Inspección de perímetro seguro y sensores anti-manipulación de gabinete.",
              statusColor: "purple",
            },
            {
              phase: 3,
              botCode: "BOT-03",
              title: "3. DIAN UBL 2.1",
              badge: "CUFE SHA-384",
              desc: "Generación de factura electrónica y código 00 en 48ms.",
              statusColor: "emerald",
            },
            {
              phase: 4,
              botCode: "BOT-02",
              title: "4. Smart Contract",
              badge: "TOLL $2.40/BBL",
              desc: "Auto-liquidación de tarifa Toll y regalía 2.5% sobre plusvalía.",
              statusColor: "amber",
            },
            {
              phase: 5,
              botCode: "BOT-04",
              title: "5. Despacho Off-take",
              badge: "AHORRO $7/BBL",
              desc: "Entrega a oleoducto de crudo 32° API sin consumo de nafta fósil.",
              statusColor: "cyan",
            },
            {
              phase: 6,
              botCode: "BOT-06",
              title: "6. Reparto Bóvedas",
              badge: "90% REINVERSIÓN",
              desc: "10% a Bóveda 1 Familiar y 90% a crecimiento orgánico con cero deuda.",
              statusColor: "emerald",
            },
          ].map((step) => {
            const isActive = activeWorkflowPhase === step.phase;
            const isCompleted = activeWorkflowPhase > step.phase || activeWorkflowPhase === 0;
            return (
              <div
                key={step.phase}
                className={`p-3.5 rounded-xl border transition-all font-mono text-xs flex flex-col justify-between ${
                  isActive
                    ? "bg-purple-950/60 border-purple-400 shadow-[0_0_16px_rgba(168,85,247,0.3)] scale-[1.02]"
                    : isCompleted
                    ? "bg-black/60 border-white/10"
                    : "bg-black/40 border-white/5 opacity-50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1.5">
                    <span className="text-cyan-400 font-bold">{step.botCode}</span>
                    <span className="px-1.5 py-0.2 rounded bg-neutral-900 text-neutral-300 text-[9px] border border-white/10">
                      {step.badge}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white font-sans">{step.title}</h4>
                  <p className="text-[10px] text-neutral-400 mt-1 font-sans leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="pt-2 mt-2 border-t border-white/10 flex items-center justify-between text-[9px]">
                  <span className={isActive ? "text-amber-400 font-bold animate-pulse" : "text-neutral-500"}>
                    {isActive ? "EJECUTANDO..." : "CONFORME"}
                  </span>
                  <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? "text-emerald-400" : "text-neutral-600"}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Live Terminal Execution Logs */}
        <div className="bg-black/90 border border-white/10 rounded-xl p-4 font-mono text-xs space-y-2">
          <div className="flex items-center justify-between text-[10px] text-neutral-500 border-b border-white/5 pb-1">
            <span className="flex items-center gap-1.5 text-neutral-400">
              <Terminal className="w-3.5 h-3.5 text-cyan-400" />
              REGISTRO DE EVENTOS EN VIVO DEL ENJAMBRE DE BOTS (EVENT BUS LOGS)
            </span>
            <span className="text-emerald-400">CANAL DE AUDITORÍA INMUTABLE</span>
          </div>

          <div className="max-h-40 overflow-y-auto space-y-1.5 pt-1">
            {workflowLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2 text-[11px] p-1.5 rounded hover:bg-white/5 transition">
                <span className="text-neutral-500 text-[10px] shrink-0">{log.timestamp}</span>
                <span className="text-cyan-400 font-bold shrink-0">{log.botId}:</span>
                <span className="text-neutral-300 flex-1">{log.message}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-neutral-900 text-purple-300 border border-purple-500/20 shrink-0">
                  {log.badge}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. FINANCIAL ALLOCATION SUMMARY MATRIX (KOCH MODEL & BÓVEDA 1)             */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
        <div className="bg-gradient-to-br from-amber-950/40 to-black border border-amber-500/40 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>CUSTODIA TITULAR (10%)</span>
            <ShieldCheck className="w-4 h-4 text-amber-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-amber-300 font-mono">
              ${vault1Share.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
            </div>
            <p className="text-xs text-neutral-300 mt-1">Bóveda 1 Familiar (Jhoana Cabana)</p>
          </div>
          <span className="text-[10px] text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-500/30">
            SAGRADA E INTOCABLE
          </span>
        </div>

        <div className="bg-gradient-to-br from-cyan-950/40 to-black border border-cyan-500/40 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>REINVERSIÓN KOCH (90%)</span>
            <TrendingUp className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-cyan-300 font-mono">
              ${reinvestmentShare.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
            </div>
            <p className="text-xs text-neutral-300 mt-1">Manufactura & Despliegue de Skids EPF</p>
          </div>
          <span className="text-[10px] text-cyan-400 bg-cyan-950/60 px-2 py-0.5 rounded border border-cyan-500/30">
            CRECIMIENTO ORGÁNICO SOBERANO
          </span>
        </div>

        <div className="bg-gradient-to-br from-emerald-950/40 to-black border border-emerald-500/40 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 text-xs">
            <span>AHORRO CLIENTE OPERADOR</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="my-2">
            <div className="text-2xl font-black text-emerald-300 font-mono">
              ${clientNaftaSavings.toLocaleString("en-US", { minimumFractionDigits: 2 })} USD
            </div>
            <p className="text-xs text-neutral-300 mt-1">En nafta diluyente ($7.00 USD/bbl)</p>
          </div>
          <span className="text-[10px] text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
            CERO CAPEX PARA EL CLIENTE
          </span>
        </div>
      </div>
    </div>
  );
};
