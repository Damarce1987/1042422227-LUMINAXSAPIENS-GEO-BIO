import React, { useState, useEffect } from "react";
import {
  Atom,
  Cpu,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  Sparkles,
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
  Copy,
  Check,
  AlertTriangle,
  Download,
  Terminal,
  Volume2,
  Users,
  Compass,
  Sliders,
  EyeOff,
  Dna,
  Binary,
  Share2,
  RefreshCw,
  Award,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface ScientificAgent {
  id: string;
  name: string;
  discipline: "GEOPHYSICS" | "QUANTUM_PHYSICS" | "MOLECULAR_CHEMISTRY";
  didW3C: string;
  tokenErc4337: string;
  status: "ONLINE" | "COMPUTING" | "STANDBY";
  latencyMs: number;
  activeHamiltonian: string;
  empiricalModel: string;
  description: string;
  confidenceScore: number;
  teeEnclaveId: string;
}

interface VidaQuantumLabsViewProps {
  onOpenQuantumCompliance?: () => void;
}

export const VidaQuantumLabsView: React.FC<VidaQuantumLabsViewProps> = ({
  onOpenQuantumCompliance,
}) => {
  // Navigation inside VIDA Labs
  const [activeTab, setActiveTab] = useState<
    "AGENTS" | "RWA_TRACEABILITY" | "MIRROR_PRIVACY" | "FREQUENCY_FILTER" | "COPILOT_OUTREACH" | "ROADMAP_2030"
  >("AGENTS");

  // Selected Agent for Inspector
  const [selectedAgentId, setSelectedAgentId] = useState<string>("AGT-GEO-01");

  // Quantum Frequency Filter Sliders
  const [inferenceRateHz, setInferenceRateHz] = useState<number>(48);
  const [contextGranularityPct, setContextGranularityPct] = useState<number>(85);
  const [outreachMode, setOutreachMode] = useState<"CLIENT_EXECUTIVE" | "TECHNICAL_SCIENTIFIC" | "AUDITOR_LEGAL">("CLIENT_EXECUTIVE");

  // Ephemeral Mirroring Privacy State
  const [ephemeralMemoryBytes, setEphemeralMemoryBytes] = useState<number>(0);
  const [isMirrorFlushing, setIsMirrorFlushing] = useState<boolean>(false);
  const [lastFlushTimestamp, setLastFlushTimestamp] = useState<string>("14:35:10 UTC");

  // RWA Traceability Simulation State
  const [rwaPipelinePhase, setRwaPipelinePhase] = useState<number>(0);
  const [isMintingRwaProof, setIsMintingRwaProof] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Audio Speech Synthesis
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);

  // Live Jitter for Quantum Simulation
  const [quantumFidelity, setQuantumFidelity] = useState<number>(99.84);
  const [decoherenceMicroSec, setDecoherenceMicroSec] = useState<number>(420);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuantumFidelity(Number((99.82 + Math.random() * 0.05).toFixed(2)));
      setDecoherenceMicroSec(Math.floor(415 + Math.random() * 12));
      setEphemeralMemoryBytes((prev) => (prev > 12000 ? 0 : prev + Math.floor(Math.random() * 850)));
    }, 2400);
    return () => clearInterval(timer);
  }, []);

  const scientificAgents: ScientificAgent[] = [
    {
      id: "AGT-GEO-01",
      name: "Agente de Geofísica Computacional",
      discipline: "GEOPHYSICS",
      didW3C: "did:w3c:vida:geophys:0x41f89c0281b9d4e5",
      tokenErc4337: "$GEO-RWA #1042",
      status: "ONLINE",
      latencyMs: 2.14,
      activeHamiltonian: "∇·(σ∇V) = -I(x,y,z) • Tensor Gravimétrico 3D",
      empiricalModel: "Inversión Gravimétrica & Permeabilidad PostGIS EPSG:4326",
      description:
        "Calcula la conductividad eléctrica y resistividad de capas litológicas en tiempo real. Modela dinámicas de fractura y permeabilidad en reservorios de crudo pesado y salmueras de litio.",
      confidenceScore: 99.4,
      teeEnclaveId: "enclave-intel-sgx-geo-09",
    },
    {
      id: "AGT-QUANT-02",
      name: "Agente de Simulación de Física Cuántica",
      discipline: "QUANTUM_PHYSICS",
      didW3C: "did:w3c:vida:quantum:0x89e24a71b305ef9c",
      tokenErc4337: "$QBIT-LAB #2048",
      status: "COMPUTING",
      latencyMs: 1.88,
      activeHamiltonian: "Ĥ = -J ∑(σ_i^z σ_j^z) - h ∑ σ_i^x • Cavitación Atérmica",
      empiricalModel: "Simulación de Estados Entrelazados & Delta Térmico ΔT < 0.02 K",
      description:
        "Orquesta los estados de resonancia sub-Kelvin que posibilitan la cavitación hidrodinámica en frío sin degradación térmica de acuíferos circundantes (ISO 10993 Grado V).",
      confidenceScore: 99.8,
      teeEnclaveId: "enclave-amd-sev-quant-04",
    },
    {
      id: "AGT-CHEM-03",
      name: "Agente de Dinámica Molecular Química",
      discipline: "MOLECULAR_CHEMISTRY",
      didW3C: "did:w3c:vida:chem:0x7c30f48a12e9b1d7",
      tokenErc4337: "$MOL-CHEM #3096",
      status: "ONLINE",
      latencyMs: 3.12,
      activeHamiltonian: "E_adsorption = E_complex - (E_slab + E_asphaltene)",
      empiricalModel: "Nanocatálisis Nb-Ti & Desulfuración Selectiva ASTM D4294",
      description:
        "Diseña las matrices catalíticas de Niobio-Titanio (Nb-Ti) para el cracking molecular atérmico que eleva el crudo de 13° a 32.4° API dulce y quelación de litio de alta pureza.",
      confidenceScore: 98.9,
      teeEnclaveId: "enclave-aws-nitro-chem-12",
    },
  ];

  const currentAgent = scientificAgents.find((a) => a.id === selectedAgentId) || scientificAgents[0];

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleFlushMirrorMemory = () => {
    setIsMirrorFlushing(true);
    playResonanceTone(520, 150);
    setTimeout(() => {
      setEphemeralMemoryBytes(0);
      setLastFlushTimestamp(new Date().toISOString().substring(11, 19) + " UTC");
      setIsMirrorFlushing(false);
      playResonanceTone(880, 200);
    }, 600);
  };

  const handleSimulateRwaProof = () => {
    if (isMintingRwaProof) return;
    setIsMintingRwaProof(true);
    setRwaPipelinePhase(1);
    playResonanceTone(440, 150);

    const stages = [1, 2, 3, 4, 5];
    stages.forEach((stage, idx) => {
      setTimeout(() => {
        setRwaPipelinePhase(stage);
        playResonanceTone(500 + idx * 80, 120);
        if (stage === 5) {
          setIsMintingRwaProof(false);
          playResonanceTone(900, 250);
        }
      }, (idx + 1) * 750);
    });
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

    const textToSpeak = `Operador Soberano. Proyecto VIDA Quantum Labs y Geo RWA Engine.
Ecosistema descentralizado de agentes científicos e interoperabilidad RWA con soberanía cuántica y privacidad ética.
Nuestra plataforma orquesta tres agentes autónomos especializados:
Primero: Agente de Geofísica Computacional, modelando resistividad de subsuelo y gravimetría tridimensional.
Segundo: Agente de Simulación de Física Cuántica, garantizando cavitación en frío con delta térmico menor a 0.02 Kelvin bajo norma ISO 10993 Grado V.
Y Tercero: Agente de Dinámica Molecular Química, supervisando la nanocatálisis Nb-Ti para elevar el crudo a 32 grados API dulce.
Todo opera bajo una arquitectura espejo donde el usuario no deja persistencia de intenciones personales, procesando ecos efímeros en enclaves seguros confidenciales.
El filtro de frecuencia cuántico le permite a usted, como operador humano, regular dinámicamente la tasa de inferencia y la profundidad analítica proyectada hacia el cliente.
Cero deuda bancaria, soberanía inmutable y números fríos hacia el horizonte 2030.`;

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
      {/* Honest Disclosure Banner */}
      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="text-amber-100 leading-relaxed">
          <strong className="font-mono text-amber-300">AVISO DE TRANSPARENCIA:</strong>{" "}
          Agentes científicos, DIDs y fidelidad mostrados aquí son datos de demostración en código clásico (TypeScript/React). No conectan a QPUs, enclaves TEE de hardware ni redes Hedera reales.
        </div>
        {onOpenQuantumCompliance && (
          <button
            onClick={onOpenQuantumCompliance}
            className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-black hover:bg-amber-500/15 text-amber-200 font-mono whitespace-nowrap transition cursor-pointer shrink-0"
          >
            Ver Políticas &amp; Licencias PQC
          </button>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 1. PROJECT TITLE BANNER: VIDA QUANTUM LABS & GEORWA ENGINE                */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-[#0a141b] to-black border-2 border-emerald-400/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shadow-[0_0_24px_rgba(52,211,153,0.3)] shrink-0">
              <Atom className="w-8 h-8 animate-[spin_10s_linear_infinite]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
                  VIDA QUANTUM LABS & GEORWA ENGINE
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                  DID W3C • ERC-4337 • HEDERA RWA
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-purple-500/20 text-purple-300 border border-purple-400/50">
                  PRIVACIDAD DEL YO (TEE)
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2 font-mono">
                Ecosistema Descentralizado de Agentes Científicos
                <span className="text-sm font-normal text-neutral-400">
                  (Soberanía Cuántica & Trazabilidad RWA)
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-3xl leading-relaxed">
                Interoperabilidad de Activos del Mundo Real vinculados a experimentación empírica en Geofísica, Física Cuántica y Química Molecular. Gobernanza mediante <strong className="text-emerald-300">Filtro de Frecuencia</strong> y procesamiento volátil en enclaves seguros que actúa como un <strong className="text-cyan-300">espejo de datos sin persistencia subjetiva</strong>.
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
                  : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_16px_rgba(52,211,153,0.5)]"
              }`}
            >
              <Volume2 className="w-4 h-4 fill-current" />
              <span>{isPlayingTts ? "Pausar Síntesis TTS" : "Escuchar Briefing Científico"}</span>
            </button>
            <button
              onClick={handleSimulateRwaProof}
              disabled={isMintingRwaProof}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-xs uppercase tracking-wider transition cursor-pointer border ${
                isMintingRwaProof
                  ? "bg-cyan-950 text-cyan-300 border-cyan-400 animate-pulse"
                  : "bg-cyan-900/60 hover:bg-cyan-800 text-cyan-200 border-cyan-400/50"
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>{isMintingRwaProof ? "Acreditando RWA..." : "Acreditar Comprobante RWA"}</span>
            </button>
          </div>
        </div>

        {/* Core Quantum & RWA Telemetry Strip */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-5 border-t border-white/10 font-mono text-xs">
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">FIDELIDAD CUÁNTICA</span>
            <span className="font-bold text-emerald-400 text-sm">{quantumFidelity}%</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Entrelazamiento Puro</span>
          </div>
          <div className="bg-black/60 border border-cyan-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">TIEMPO DECOHERENCIA</span>
            <span className="font-bold text-cyan-300 text-sm">{decoherenceMicroSec} μs</span>
            <span className="text-[9px] text-neutral-400 block mt-0.5">Estabilidad Sub-Kelvin</span>
          </div>
          <div className="bg-black/60 border border-purple-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">ENCLAVES TEE</span>
            <span className="font-bold text-purple-300 text-sm">3 / 3 SEGUROS</span>
            <span className="text-[9px] text-purple-400 block mt-0.5">Confidential Computing</span>
          </div>
          <div className="bg-black/60 border border-amber-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">FILTRO FRECUENCIA</span>
            <span className="font-bold text-amber-300 text-sm">{inferenceRateHz} Hz</span>
            <span className="text-[9px] text-amber-400 block mt-0.5">Gobernanza Humana</span>
          </div>
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">MEMORIA EFÍMERA</span>
            <span className="font-bold text-emerald-300 text-sm">{ephemeralMemoryBytes} bytes</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Auto-volcado al espejo</span>
          </div>
          <div className="bg-black/60 border border-cyan-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">LEDGER RWA</span>
            <span className="font-bold text-cyan-300 text-sm">Hedera Hashgraph</span>
            <span className="text-[9px] text-cyan-400 block mt-0.5">Consenso Auditado</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. NAVIGATION BAR ACROSS THE 6 CORE FEATURES                              */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab("AGENTS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "AGENTS"
              ? "bg-emerald-950/80 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Users className="w-4 h-4 text-emerald-400" />
          1. Clúster de Agentes Científicos (DID W3C)
        </button>

        <button
          onClick={() => setActiveTab("RWA_TRACEABILITY")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "RWA_TRACEABILITY"
              ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Database className="w-4 h-4 text-cyan-400" />
          2. Trazabilidad & Acreditación RWA (Hedera)
        </button>

        <button
          onClick={() => setActiveTab("MIRROR_PRIVACY")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "MIRROR_PRIVACY"
              ? "bg-purple-950/80 text-purple-300 border-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <EyeOff className="w-4 h-4 text-purple-400" />
          3. Arquitectura Espejo & Privacidad del Yo
        </button>

        <button
          onClick={() => setActiveTab("FREQUENCY_FILTER")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "FREQUENCY_FILTER"
              ? "bg-amber-950/80 text-amber-300 border-amber-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Sliders className="w-4 h-4 text-amber-400" />
          4. Filtro de Frecuencia Cuántico
        </button>

        <button
          onClick={() => setActiveTab("COPILOT_OUTREACH")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "COPILOT_OUTREACH"
              ? "bg-emerald-950/80 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Compass className="w-4 h-4 text-emerald-400" />
          5. Copiloto de Laboratorio & Divulgación
        </button>

        <button
          onClick={() => setActiveTab("ROADMAP_2030")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "ROADMAP_2030"
              ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Award className="w-4 h-4 text-cyan-400" />
          6. Roadmap 2030 (5 Fases)
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: CLÚSTER DE AGENTES CIENTÍFICOS (DID W3C)                           */}
      {/* ========================================================================= */}
      {activeTab === "AGENTS" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Agent Cards List */}
          <div className="lg:col-span-7 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <h2 className="text-sm font-bold text-white font-mono uppercase">
                  Agentes Científicos Autónomos con Identidad DID
                </h2>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                W3C DID SPEC • ENCLAVES SEGUROS TEE
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {scientificAgents.map((agent) => {
                const isSelected = agent.id === selectedAgentId;
                return (
                  <div
                    key={agent.id}
                    onClick={() => {
                      setSelectedAgentId(agent.id);
                      playResonanceTone(540, 80);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                      isSelected
                        ? "bg-emerald-950/40 border-emerald-400 shadow-[0_0_16px_rgba(52,211,153,0.2)]"
                        : "bg-black/70 border-white/10 hover:border-emerald-500/40"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 font-bold">
                          {agent.id}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-400">
                          {agent.discipline}
                        </span>
                      </div>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold">
                        {agent.tokenErc4337}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white mt-2 group-hover:text-emerald-300 transition font-mono">
                      {agent.name}
                    </h3>

                    <p className="text-xs text-neutral-300 mt-1 line-clamp-2 font-sans">
                      {agent.description}
                    </p>

                    <div className="mt-2.5 p-2 rounded bg-black/60 border border-white/5 font-mono text-[11px] text-cyan-300 truncate">
                      <strong>Hamiltoniano:</strong> {agent.activeHamiltonian}
                    </div>

                    <div className="pt-2.5 mt-2.5 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
                      <span>DID: <strong className="text-white">{agent.didW3C.substring(0, 22)}...</strong></span>
                      <span>Enclave: <strong className="text-purple-300">{agent.teeEnclaveId}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Agent Inspector */}
          <div className="lg:col-span-5 bg-neutral-950 border border-emerald-500/30 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
                    <Atom className="w-6 h-6 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white font-mono uppercase">
                      Auditoría DID: {currentAgent.id}
                    </h3>
                    <span className="text-[10px] text-emerald-300 font-mono">
                      {currentAgent.didW3C}
                    </span>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                  {currentAgent.status}
                </span>
              </div>

              <div className="space-y-3 mt-4 text-xs font-mono">
                <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                    Modelo Empírico Asignado:
                  </span>
                  <p className="text-cyan-300 text-xs mt-1 font-bold">
                    {currentAgent.empiricalModel}
                  </p>
                </div>

                <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                  <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                    Enclave Seguro de Computación Confidencial:
                  </span>
                  <div className="flex items-center justify-between mt-1 text-purple-300 text-xs">
                    <span>{currentAgent.teeEnclaveId}</span>
                    <span className="text-[10px] text-emerald-400">HARDWARE ISOLATED</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Latencia Inferencia:</span>
                    <strong className="text-white">{currentAgent.latencyMs} ms</strong>
                  </div>
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Nivel de Confianza:</span>
                    <strong className="text-emerald-400">{currentAgent.confidenceScore}%</strong>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30">
                  <span className="text-[10px] text-cyan-400 font-bold block uppercase">
                    Tokenización de Acceso ERC-4337:
                  </span>
                  <p className="text-[11px] text-neutral-300 mt-1 font-sans">
                    Las interacciones y consultas hacia este agente son firmadas mediante UserOperations abstractas, garantizando que cada simulación esté respaldada por una credencial verificable (VC) auditable.
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] font-mono text-neutral-400">
              <span>LangGraph Multi-Agent Mesh</span>
              <span>FastAPI Python 3.11</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: TRAZABILIDAD & ACREDITACIÓN RWA (HEDERA HASHGRAPH)                 */}
      {/* ========================================================================= */}
      {activeTab === "RWA_TRACEABILITY" && (
        <div className="bg-neutral-950 border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <h2 className="text-base font-bold text-white font-mono uppercase tracking-wide">
                  Protocolo de Trazabilidad & Acreditación RWA
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                Traducción determinista de hitos empíricos de laboratorio en comprobantes criptográficos RWA auditables sobre Hedera Hashgraph.
              </p>
            </div>

            <button
              onClick={handleSimulateRwaProof}
              disabled={isMintingRwaProof}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition shadow-lg cursor-pointer ${
                isMintingRwaProof
                  ? "bg-cyan-800 text-white cursor-wait animate-pulse"
                  : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_16px_rgba(34,211,238,0.4)]"
              }`}
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{isMintingRwaProof ? `Acreditando Fase ${rwaPipelinePhase}/5...` : "Ejecutar Protocolo de Acreditación"}</span>
            </button>
          </div>

          {/* 5-Step RWA Traceability Pipeline */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 font-mono text-xs">
            {[
              {
                step: 1,
                title: "1. Ingesta Empírica",
                tech: "Coriolis & XRF In Situ",
                desc: "Muestra de crudo pesado 13.2° API o salmuera litífera con coordenadas PostGIS.",
              },
              {
                step: 2,
                title: "2. Verificación Lab",
                tech: "ASTM D287 / ISO 10993",
                desc: "Elevación a 32.4° API y proceso atérmico en frío con delta térmico < 0.02 K.",
              },
              {
                step: 3,
                title: "3. Enclave TEE & ZKP",
                tech: "Prueba ZK-SNARK",
                desc: "Generación de prueba de conocimiento cero que valida el resultado sin filtrar la fórmula.",
              },
              {
                step: 4,
                title: "4. Notarización Ledger",
                tech: "Hedera Consensus (HCS)",
                desc: "Inscripción inmutable del hash en Hedera Hashgraph (ID: 0.0.4920182).",
              },
              {
                step: 5,
                title: "5. Acreditación RWA",
                tech: "Token ERC-4337 / RWA",
                desc: "Emisión del token de valor intrínseco respaldado por commodity real con mérito DIAN.",
              },
            ].map((st) => {
              const isActive = rwaPipelinePhase === st.step;
              const isCompleted = rwaPipelinePhase > st.step || rwaPipelinePhase === 0;
              return (
                <div
                  key={st.step}
                  className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
                    isActive
                      ? "bg-cyan-950/70 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.3)] scale-[1.02]"
                      : isCompleted
                      ? "bg-black/60 border-white/10"
                      : "bg-black/30 border-white/5 opacity-40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-cyan-400 font-bold mb-1">
                      <span>FASE {st.step}</span>
                      <span className="text-neutral-500">{st.tech}</span>
                    </div>
                    <h4 className="text-xs font-bold text-white mt-1">{st.title}</h4>
                    <p className="text-[10px] text-neutral-300 mt-1 font-sans leading-relaxed">
                      {st.desc}
                    </p>
                  </div>

                  <div className="pt-2 mt-3 border-t border-white/10 flex items-center justify-between text-[10px]">
                    <span className={isActive ? "text-amber-400 animate-pulse font-bold" : "text-neutral-500"}>
                      {isActive ? "PROCESANDO..." : "VALIDADO"}
                    </span>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? "text-emerald-400" : "text-neutral-600"}`} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Ledger Consensus Receipt */}
          <div className="bg-black/80 border border-white/10 rounded-xl p-4 font-mono text-xs space-y-3">
            <div className="flex items-center justify-between text-[10px] text-neutral-400 border-b border-white/5 pb-2">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                RECIBO DE NOTARIZACIÓN HEDERA HASHGRAPH (HCS) & TOKEN RWA
              </span>
              <span>CONSENSO ASÍNCRONO BFT</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px]">
              <div className="bg-neutral-900/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-neutral-500 block">TOPIC ID (HEDERA HCS):</span>
                <span className="text-white font-bold">0.0.4920182</span>
              </div>
              <div className="bg-neutral-900/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-neutral-500 block">SEQUENCE NUMBER:</span>
                <span className="text-cyan-300 font-bold">#84,921,044</span>
              </div>
              <div className="bg-neutral-900/60 p-2.5 rounded-lg border border-white/5">
                <span className="text-[10px] text-neutral-500 block">TIEMPO FINALIDAD:</span>
                <span className="text-emerald-400 font-bold">2.14 segundos (Inmutable)</span>
              </div>
            </div>

            <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5 text-[10px] text-neutral-400 flex items-center justify-between">
              <span className="truncate mr-2">
                RUNNING HASH: <strong>0x7f8a920b1c4e9104b2a381907cf58b29104e8b39c012749104b78c91a0284729</strong>
              </span>
              <button
                onClick={() => handleCopy("0x7f8a920b1c4e9104b2a381907cf58b29104e8b39c012749104b78c91a0284729", "hash")}
                className="text-neutral-400 hover:text-white"
              >
                {copiedKey === "hash" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ARQUITECTURA ESPEJO & PRIVACIDAD DEL YO (TEE)                      */}
      {/* ========================================================================= */}
      {activeTab === "MIRROR_PRIVACY" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Conceptual & Technical Explanation */}
          <div className="lg:col-span-7 bg-neutral-950 border border-purple-500/40 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-white/10">
              <div className="w-10 h-10 rounded-xl bg-purple-950 border border-purple-400/50 flex items-center justify-center text-purple-300">
                <EyeOff className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white font-mono uppercase">
                  Arquitectura Espejo y Privacidad del Yo
                </h3>
                <p className="text-[11px] text-neutral-400">
                  Procesamiento volátil sin almacenamiento de intenciones subjetivas
                </p>
              </div>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <h4 className="text-purple-300 font-bold mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  El Usuario como Espejo de Datos (Mirroring):
                </h4>
                <p className="text-neutral-300 text-[11px] font-sans leading-relaxed">
                  La plataforma no almacena estados psicológicos, perfiles de comportamiento ni intenciones personales. Opera de manera idéntica a un espejo físico: refleja y calcula patrones computacionales basados en datos empíricos de laboratorio, desapareciendo inmediatamente cuando el haz de datos concluye.
                </p>
              </div>

              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <h4 className="text-cyan-300 font-bold mb-1 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  Enclaves de Computación Confidencial (TEE):
                </h4>
                <p className="text-neutral-300 text-[11px] font-sans leading-relaxed">
                  Cada inferencia científica de Geofísica, Cuántica y Química se aísla en memoria RAM cifrada por hardware (AMD SEV / Intel SGX / AWS Nitro Enclaves). Ni el proveedor de nube ni ningún agente externo tiene visibilidad de las variables intermedias.
                </p>
              </div>

              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <h4 className="text-emerald-300 font-bold mb-1 flex items-center gap-1.5">
                  <Database className="w-4 h-4" />
                  Ecos de Datos Efímeros (Volcado Transitorio):
                </h4>
                <p className="text-neutral-300 text-[11px] font-sans leading-relaxed">
                  Las memorias vectoriales en PostgreSQL con pgvector se configuran con un TTL (Time-To-Live) estrictamente volátil. Al completarse la sesión de cálculo, la memoria se sobreescribe con ceros criptográficos.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Memory Flush & Enclave Monitor */}
          <div className="lg:col-span-5 bg-neutral-950 border border-white/15 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 font-mono text-xs">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-xs font-bold text-white uppercase flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-400" />
                  Monitor de Memoria Volátil
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                  TEE ACTIVO
                </span>
              </div>

              <div className="space-y-3 mt-4">
                <div className="bg-black/70 p-3 rounded-xl border border-white/10">
                  <span className="text-[10px] text-neutral-400 block uppercase">
                    Memoria Efímera en Tránsito:
                  </span>
                  <div className="flex items-baseline justify-between mt-1">
                    <span className="text-2xl font-bold text-purple-300">
                      {ephemeralMemoryBytes.toLocaleString()} bytes
                    </span>
                    <span className="text-[10px] text-neutral-400">Límite Volátil: 16 KB</span>
                  </div>
                  {/* Visual Bar */}
                  <div className="w-full bg-neutral-900 rounded-full h-2 mt-2 overflow-hidden border border-white/5">
                    <div
                      style={{ width: `${Math.min(100, (ephemeralMemoryBytes / 16384) * 100)}%` }}
                      className="bg-purple-500 h-full transition-all duration-300"
                    ></div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Persistencia en Disco:</span>
                    <strong className="text-emerald-400">0.00 Bytes (Hermético)</strong>
                  </div>
                  <div className="bg-black/60 p-2.5 rounded-lg border border-white/10">
                    <span className="text-neutral-400 text-[10px] block">Último Volcado Espejo:</span>
                    <strong className="text-white">{lastFlushTimestamp}</strong>
                  </div>
                </div>

                <button
                  onClick={handleFlushMirrorMemory}
                  disabled={isMirrorFlushing}
                  className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase tracking-wider transition cursor-pointer shadow-md flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isMirrorFlushing ? "animate-spin" : ""}`} />
                  <span>{isMirrorFlushing ? "Sobreescribiendo Enclave..." : "Volcar y Purgar Memoria Espejo"}</span>
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 text-[10px] text-neutral-500 flex items-center justify-between">
              <span>Cero huella cognitiva persistente</span>
              <span>Privacidad Ética Garantizada</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: FILTRO DE FRECUENCIA CUÁNTICO                                      */}
      {/* ========================================================================= */}
      {activeTab === "FREQUENCY_FILTER" && (
        <div className="bg-neutral-950 border border-amber-500/40 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
                <h2 className="text-base font-bold text-white font-mono uppercase tracking-wide">
                  Filtro de Frecuencia Cuántico & Gobernanza Humana
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                El operador humano modula la tasa de inferencia, granularidad del contexto y el flujo de divulgación hacia el portal cliente.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-black/60 border border-white/10 text-xs font-mono text-amber-300">
              OPERADOR AL MANDO • CERO AUTOMATIZACIÓN CIEGA
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-mono text-xs">
            {/* Slider 1: Ingestion / Inference Rate */}
            <div className="bg-black/70 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="uppercase text-[10px] font-bold">1. Tasa de Inferencia Cuántica</span>
                <strong className="text-amber-300 text-sm">{inferenceRateHz} Hz</strong>
              </div>
              <input
                type="range"
                min={1}
                max={100}
                value={inferenceRateHz}
                onChange={(e) => setInferenceRateHz(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 font-sans">
                Controla la frecuencia de muestreo de los sensores Coriolis y recálculo de Hamiltonianos moleculares.
              </p>
            </div>

            {/* Slider 2: Context Granularity */}
            <div className="bg-black/70 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="uppercase text-[10px] font-bold">2. Granularidad del Contexto</span>
                <strong className="text-cyan-300 text-sm">{contextGranularityPct}%</strong>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                value={contextGranularityPct}
                onChange={(e) => setContextGranularityPct(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
              <p className="text-[10px] text-neutral-400 font-sans">
                Determina la profundidad de capas litológicas y resolución cuántica de los tensores analíticos.
              </p>
            </div>

            {/* Selector 3: Outreach Disclosure Mode */}
            <div className="bg-black/70 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between text-neutral-400">
                <span className="uppercase text-[10px] font-bold">3. Canal de Divulgación</span>
                <strong className="text-emerald-300 text-sm">{outreachMode}</strong>
              </div>
              <div className="grid grid-cols-3 gap-1 pt-1">
                {(
                  [
                    { id: "CLIENT_EXECUTIVE", label: "Ejecutivo" },
                    { id: "TECHNICAL_SCIENTIFIC", label: "Técnico" },
                    { id: "AUDITOR_LEGAL", label: "Auditor" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setOutreachMode(m.id)}
                    className={`py-1.5 rounded text-[10px] transition cursor-pointer ${
                      outreachMode === m.id
                        ? "bg-amber-500 text-black font-bold"
                        : "bg-neutral-900 text-neutral-400 hover:text-white"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-neutral-400 font-sans">
                Ajusta el lenguaje y nivel de confidencialidad para proteger el secreto industrial (Ley 256/1996).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: COPILOTO DE LABORATORIO & DIVULGACIÓN CIENTÍFICA                   */}
      {/* ========================================================================= */}
      {activeTab === "COPILOT_OUTREACH" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-mono text-xs">
          {/* Left: Scientific Technical View */}
          <div className="bg-neutral-950 border border-cyan-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                Matriz de Inferencia Científica (Laboratorio)
              </h3>
              <span className="text-[10px] text-cyan-300 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                FÍSICA RIGUROSA
              </span>
            </div>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Hamiltoniano de Cavitación Atérmica:
                </span>
                <p className="text-cyan-300 text-xs mt-1">
                  Ĥ = ∑_k ω_k a_k^† a_k + ∑_q Ω_q b_q^† b_q + ∑ g_kq (a_k^† b_q + a_k b_q^†)
                </p>
                <span className="text-[10px] text-neutral-400 mt-1 block">
                  Delta térmico certificado: <strong>ΔT = 0.014 K (&lt; 0.02 K límite ISO 10993)</strong>
                </span>
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Cinética de Desulfuración Catalítica Nb-Ti:
                </span>
                <p className="text-purple-300 text-xs mt-1">
                  r_HDS = k_0 e^(-E_a/RT) [Dibenzotiofeno]^0.8 [H2]^0.5
                </p>
                <span className="text-[10px] text-neutral-400 mt-1 block">
                  Reducción de azufre: <strong>-64.8% en boca de pozo (IMO 2020 Compliant)</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Right: Client Outreach Translation (Executive Non-Technical) */}
          <div className="bg-neutral-950 border border-emerald-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Compass className="w-4 h-4 text-emerald-400" />
                Traducción Ejecutiva para Clientes & Stakeholders
              </h3>
              <span className="text-[10px] text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                VALOR ECONÓMICO RWA
              </span>
            </div>

            <div className="space-y-3 font-sans">
              <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                <span className="text-[10px] font-mono text-emerald-400 block uppercase font-bold">
                  ¿Qué significa para su bolsillo de operador petrolero?
                </span>
                <p className="text-xs text-neutral-200 mt-1 leading-relaxed">
                  Transformamos su crudo pesado de 13° API a 32.4° API dulce y liviano directamente en el pozo en 48 horas. <strong>Usted se ahorra $7.00 USD por cada barril</strong> porque no tiene que comprar nafta diluyente para moverlo por el oleoducto.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                <span className="text-[10px] font-mono text-cyan-400 block uppercase font-bold">
                  ¿Por qué no hay riesgo ambiental ni multas de la ANLA?
                </span>
                <p className="text-xs text-neutral-200 mt-1 leading-relaxed">
                  Porque nuestro proceso de cavitación opera en frío (menos de 0.02 grados de aumento térmico). No quemamos gas, no contaminamos acuíferos y cumplimos al 100% con bioseguridad ISO 10993 Grado V.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-black/60 border border-white/10">
                <span className="text-[10px] font-mono text-amber-400 block uppercase font-bold">
                  ¿Cómo se paga y qué garantías fiscales existen?
                </span>
                <p className="text-xs text-neutral-200 mt-1 leading-relaxed">
                  Modelo Toll Processing de $2.40 USD/bbl con cero inversión inicial para usted (Cero CAPEX). Facturación electrónica inmediata con validación previa de la DIAN en 48ms y deducibilidad del 100% de renta.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: ROADMAP 2030 (5 FASES ESTRATÉGICAS)                                */}
      {/* ========================================================================= */}
      {activeTab === "ROADMAP_2030" && (
        <div className="bg-neutral-950 border border-white/15 rounded-2xl p-6 shadow-xl space-y-5 font-mono text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse"></span>
                <h2 className="text-base font-bold text-white uppercase tracking-wide">
                  Roadmap de Acreditación RWA & Despliegue 2030 (5 Fases)
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                Evolución de criptoidentidades, enclaves seguros TEE y notarización de activos reales.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-black/60 border border-white/10 text-xs text-emerald-400">
              100% AUTÁRQUICO • CERO ENDEUDAMIENTO
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                phase: "FASE 1",
                title: "Criptoidentidad y Base RWA",
                status: "COMPLETADA",
                desc: "Despliegue de contratos de tokens ERC-4337 y registro DID W3C para cada clase de agente científico (Geofísica, Cuántica y Química).",
                kpi: "3 DIDs emitidos // Contratos auditados",
              },
              {
                phase: "FASE 2",
                title: "Especialización y Calibración Agéntica",
                status: "EN_CURSO",
                desc: "Modelos base ajustados para Geofísica PostGIS, Hamiltonianos de cavitación y reactores Nb-Ti en frío.",
                kpi: "ΔT = 0.014 K // 99.8% Fidelidad",
              },
              {
                phase: "FASE 3",
                title: "Flujo de Acreditación RWA",
                status: "EN_CURSO",
                desc: "Pipelines deterministas que traducen hitos experimentales de laboratorio en comprobantes criptográficos auditables sobre Hedera.",
                kpi: "HCS Topic 0.0.4920182 // ZK-Proofs",
              },
              {
                phase: "FASE 4",
                title: "Privacidad del Yo y Filtro de Frecuencia",
                status: "ACTIVO",
                desc: "Enclaves confidenciales TEE que procesan consultas analíticas como ecos efímeros sin persistencia de estado reflexivo.",
                kpi: "0 bytes en reposo // Volcado efímero",
              },
              {
                phase: "FASE 5",
                title: "Portal Cliente & Despliegue 2030",
                status: "EN_PROCESO",
                desc: "Dashboards interactivos para clientes con interfaz simplificada de explicación científica y monitoreo en vivo de activos RWA.",
                kpi: "Acople 48h // DIAN UBL 2.1 48ms",
              },
            ].map((p, idx) => (
              <div
                key={idx}
                className="bg-black/70 border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-emerald-500/40 transition space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] mb-1">
                    <span className="text-emerald-400 font-bold">{p.phase}</span>
                    <span className="px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-300 border border-white/10">
                      {p.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white mt-1">{p.title}</h4>
                  <p className="text-[11px] text-neutral-300 mt-1 font-sans leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 text-[10px] flex items-center justify-between">
                  <span className="text-neutral-500">Métrica:</span>
                  <span className="text-cyan-300 font-bold">{p.kpi}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
