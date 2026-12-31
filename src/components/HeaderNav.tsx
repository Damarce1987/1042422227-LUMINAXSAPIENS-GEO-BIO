import React, { useEffect, useState, useRef } from "react";
import {
  Activity,
  Layers,
  Radio,
  BrainCircuit,
  Network,
  ShieldCheck,
  CalendarRange,
  Bot,
  Zap,
  Globe2,
  Boxes,
  FileCheck2,
  Compass,
  Sliders,
  FileSpreadsheet,
  LayoutGrid,
  ChevronDown,
  Search,
  X,
  Sparkles,
  ExternalLink,
  Cpu,
  ArrowRight,
  Award,
  BookOpen,
  Atom,
  Target,
  Factory,
  Scale,
  FolderLock,
} from "lucide-react";
import { BiometricProfile } from "../types";

export type NavTab =
  | "geospatial"
  | "resonance"
  | "sapiens"
  | "inventory"
  | "dian"
  | "antarctica"
  | "rules"
  | "forms"
  | "eventbus"
  | "biometrics"
  | "roadmap"
  | "manual_gremio"
  | "quantum_nexus"
  | "sapiens_projects"
  | "rwa_agents"
  | "lumina_oracles"
  | "vida_quantum_labs"
  | "refinery_wellhead"
  | "confidential_computing"
  | "governance_os"
  | "lumina_legacy"
  | "nexus_rwa_infra"
  | "expansion_guard"
  | "sovereign_ict"
  | "quantum_compliance";


interface HeaderNavProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  biometricProfile: BiometricProfile;
  onOpenCopilot: () => void;
  onlineNodeCount: number;
}

interface ModuleInfo {
  id: NavTab;
  label: string;
  category: "EXPLORACION" | "EMPRESARIAL" | "NUCLEO" | "SEGURIDAD";
  description: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentTab,
  onSelectTab,
  biometricProfile,
  onOpenCopilot,
  onlineNodeCount,
}) => {
  const [liveLatency, setLiveLatency] = useState(4.18);
  const [pulse, setPulse] = useState(false);
  const [isModulesOpen, setIsModulesOpen] = useState(false);
  const [moduleSearch, setModuleSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      // Sub-10ms realistic jitter
      const newLatency = Number((3.2 + Math.random() * 2.6).toFixed(2));
      setLiveLatency(newLatency);
      setPulse((prev) => !prev);
    }, 1200);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsModulesOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsModulesOpen(false);
      }
    };

    if (isModulesOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModulesOpen]);

  const allModules: ModuleInfo[] = [
    // 1. Exploración & Geo-Estrategia
    {
      id: "geospatial",
      label: "Tectónica & Mapa",
      category: "EXPLORACION",
      description: "Cartografía PostGIS EPSG:4326, sismología andina y fallas geológicas",
      badge: "POSTGIS R-TREE",
      icon: Globe2,
    },
    {
      id: "resonance",
      label: "Resonancia EM",
      category: "EXPLORACION",
      description: "Espectrometría no destructiva de litio y tierras raras (0.1Hz - 100MHz)",
      badge: "ESPECTROMETRÍA",
      icon: Radio,
    },
    {
      id: "antarctica",
      label: "Oráculo Antártida",
      category: "EXPLORACION",
      description: "Protocolo de Madrid (1991), PostGIS EPSG:3031, sondeo no invasivo y compuerta ASPA/ASMA",
      badge: "MADRID 1991",
      icon: Compass,
    },
    {
      id: "sovereign_ict",
      label: "Motor ICT & SFM",
      category: "EXPLORACION",
      description: "Índice de Convergencia Territorial (dónde NO perforar), RT-4326, EREM 4D y Modelo Financiero Soberano (IVE/IFL/VTA)",
      badge: "CONVERGENCIA ICT",
      icon: Target,
    },

    // 2. Gestión Empresarial & Cumplimiento
    {
      id: "inventory",
      label: "Inventarios & Activos",
      category: "EMPRESARIAL",
      description: "Control de maquinaria pesada, stocks de litio, RFID y transferencias",
      badge: "CADENA CUSTODIA",
      icon: Boxes,
    },
    {
      id: "dian",
      label: "Normativa DIAN",
      category: "EMPRESARIAL",
      description: "Facturación electrónica UBL 2.1 Anexo 1.8, cálculo CUFE SHA-384 y retenciones",
      badge: "UBL 2.1 VPFE",
      icon: FileCheck2,
    },
    {
      id: "forms",
      label: "Formularios I+D",
      category: "EMPRESARIAL",
      description: "Generador de esquemas dinámicos para auditorías y fichas de campo con ZKP",
      badge: "SELLADO ZKP",
      icon: FileSpreadsheet,
    },
    {
      id: "manual_gremio",
      label: "Guía del Gremio & Benchmark",
      category: "EMPRESARIAL",
      description: "Roles de decisión, jerarquía 4 niveles, ficha técnica Skid EPF, decálogo de estatus propio y descarga PDF",
      badge: "ESTATUS PROPIO",
      icon: Award,
    },
    {
      id: "sapiens_projects",
      label: "Gestión Soberana & TTS",
      category: "EMPRESARIAL",
      description: "Backlog algorítmico 24h, minutas frías, jerarquía 4 niveles, telemetría 2.14ms, Skid EPF y audio TTS",
      badge: "SAPIENS 2030",
      icon: Target,
    },
    {
      id: "rwa_agents",
      label: "Bots & Flujo RWA",
      category: "EMPRESARIAL",
      description: "1042422227/ORGANIZACION-DE-BOT-Y-FLUJO-DE-TRABAJO: Enjambre de 6 agentes institucionales RWA, oráculos y pipeline de despacho",
      badge: "AGENTES RWA",
      icon: Bot,
    },
    {
      id: "lumina_oracles",
      label: "Oráculos & Garantías",
      category: "EMPRESARIAL",
      description: "1042422227/Lumina-or-culos-: Garantías firmes en libre espacio, oráculos en tiempo real y gestión de proyectos 2030",
      badge: "GARANTÍAS 2030",
      icon: Compass,
    },
    {
      id: "refinery_wellhead",
      label: "Pozo, Refinería & MP",
      category: "EMPRESARIAL",
      description: "Libreta de pozo & acondicionamiento EPF (13° a 32° API), balance de cortes (Assays), materias primas (Litio 99.4%, Nb-Ti, REE) y cavitación fría",
      badge: "LIBRETAS & ENSAYO",
      icon: Factory,
    },
    {
      id: "governance_os",
      label: "Governance & Operations OS",
      category: "EMPRESARIAL",
      description: "Aduanas geopolíticas, conciliación física-cripto QLDB/CockroachDB, economía circular, Filtro de Frecuencia y cierre operativo",
      badge: "GOVERNANCE OS",
      icon: Scale,
    },
    {
      id: "lumina_legacy",
      label: "LuminaOfSol Legacy",
      category: "EMPRESARIAL",
      description: "Tokenización RWA con oráculos, IA KYC/AML con ZKP, gobernanza DAO hereditaria (Shamir 3/5) y despliegue AWS Multi-Región Go/K8s",
      badge: "LEGACY RWA DAO",
      icon: Layers,
    },
    {
      id: "nexus_rwa_infra",
      label: "Nexus RWA Infra (3-Capas)",
      category: "EMPRESARIAL",
      description: "Segregación Sandbox/Staging/Producción, depuración .xlsx SHA-256, Chainlink PoR, Cripto-Fiat y RBAC Colaboradoras 1 y 2",
      badge: "CHAINLINK POR",
      icon: ShieldCheck,
    },
    {
      id: "expansion_guard",
      label: "Plan Operativo & Cero Error",
      category: "SEGURIDAD",
      description: "Carpetas 00_sandbox..99_archivo, validador RegistroEstandarLumina, cuarentena QRT-*, canarios 0 fugas y puerta local-nube 6/6",
      badge: "CERO ERROR",
      icon: FolderLock,
    },
    {
      id: "quantum_compliance",
      label: "Licencias & PQC",
      category: "SEGURIDAD",
      description: "Puerta de salida 4/4, Cuántica vs. PQC (FIPS 203/204/205), reglas BIS/EAR, auditoría de package.json y escáner pre-salida",
      badge: "PUERTA 4/4",
      icon: Scale,
    },

    // 3. Núcleo & Inteligencia
    {
      id: "vida_quantum_labs",
      label: "VIDA Quantum Labs & GeoRWA",
      category: "NUCLEO",
      description: "Agentes científicos (Geofísica, Cuántica, Química), privacidad del yo TEE, filtro de frecuencia y Hedera Hashgraph",
      badge: "VIDA LABS 2030",
      icon: Atom,
    },
    {
      id: "quantum_nexus",
      label: "Lumina-Quantum Nexus",
      category: "NUCLEO",
      description: "Qubits virtuales, filtro de frecuencia en tiempo real, motor de privacidad del yo y traducción semántica",
      badge: "QUANTUM 2030",
      icon: Atom,
    },
    {
      id: "sapiens",
      label: "Sapiens IA Cognitiva",
      category: "NUCLEO",
      description: "Orquestación neuronal de tensores IEC, análisis multivariable y diagnóstico",
      badge: "GEMINI 3.7",
      icon: BrainCircuit,
    },
    {
      id: "rules",
      label: "Motor de Reglas",
      category: "NUCLEO",
      description: "Evaluación declarativa de políticas de seguridad y disparadores sub-5ms",
      badge: "MOTOR POLÍTICAS",
      icon: Sliders,
    },
    {
      id: "eventbus",
      label: "Bus de Eventos",
      category: "NUCLEO",
      description: "Malla distribuida Kafka / Event Mesh para telemetría y trazabilidad",
      badge: "KAFKA MESH",
      icon: Network,
    },

    // 4. Seguridad & Gobernanza
    {
      id: "confidential_computing",
      label: "Confidential Computing (TEE)",
      category: "SEGURIDAD",
      description: "Enclaves TEE RISC-V/SEV-SNP/TDX para agentes Sapiens, aislamiento por hardware, zeroize RAM y cifrado en tiempo real",
      badge: "TEE ENCLAVES",
      icon: Cpu,
    },
    {
      id: "biometrics",
      label: "Firma Biocuántica",
      category: "SEGURIDAD",
      description: "Llavero criptográfico ZKP, gráficos de frecuencia de auditoría y acceso TIER-3",
      badge: "LOGS GRÁFICOS",
      icon: ShieldCheck,
    },
    {
      id: "roadmap",
      label: "Horizonte 2030",
      category: "SEGURIDAD",
      description: "Plan de hitos estratégicos, certificación y despliegue hacia 2030",
      badge: "ROADMAP 2030",
      icon: CalendarRange,
    },
  ];

  const categories = [
    { id: "EXPLORACION", name: "Operaciones & Exploración" },
    { id: "EMPRESARIAL", name: "Gestión Empresarial & DIAN" },
    { id: "NUCLEO", name: "Núcleo Cognitivo & Kafka" },
    { id: "SEGURIDAD", name: "Seguridad, ZKP & Gobernanza" },
  ];

  const filteredModules = allModules.filter(
    (m) =>
      m.label.toLowerCase().includes(moduleSearch.toLowerCase()) ||
      m.description.toLowerCase().includes(moduleSearch.toLowerCase()) ||
      m.badge.toLowerCase().includes(moduleSearch.toLowerCase())
  );

  const activeModuleInfo = allModules.find((m) => m.id === currentTab) || allModules[0];
  const ActiveIcon = activeModuleInfo.icon;

  const handleSelectModuleFromDropdown = (tab: NavTab) => {
    onSelectTab(tab);
    setIsModulesOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#050505]/95 backdrop-blur-md">
      {/* Top Telemetry Ticker */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-1.5 text-xs border-b border-white/5 bg-black/60 font-mono">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></span>
            </span>
            <span className="font-light tracking-[0.15em] text-white uppercase text-[11px]">NEXUS CORE ENTERPRISE</span>
            <span className="text-white/20">|</span>
            <span className="text-neutral-500 uppercase tracking-widest text-[10px]">DIAN • POSTGIS • ANTÁRTIDA • ZKP</span>
          </div>

          <div className="flex items-center gap-2 px-2.5 py-0.5 rounded bg-neutral-900/80 border border-white/5 text-[10px] uppercase tracking-wider text-neutral-400">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>LATENCY:</span>
            <span className="font-bold font-mono text-white text-xs">{liveLatency}ms</span>
            <span className="text-[9px] text-emerald-400 font-mono">[SUB-10MS OK]</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-2.5 py-0.5 rounded bg-neutral-900/80 border border-white/5 text-[10px] uppercase tracking-wider text-neutral-400">
            <Activity className={`w-3 h-3 text-cyan-400 transition-transform duration-300 ${pulse ? "scale-125" : "scale-100"}`} />
            <span>NODES:</span>
            <span className="font-bold font-mono text-cyan-400">{onlineNodeCount} ONLINE</span>
          </div>

          <div className="hidden md:flex items-center gap-2 px-2.5 py-0.5 rounded bg-neutral-900/80 border border-white/5 text-[10px] uppercase tracking-wider text-neutral-400">
            <Layers className="w-3 h-3 text-amber-400" />
            <span>POSTGIS:</span>
            <span className="text-white font-bold font-mono">EPSG:4326 + EPSG:3031</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[8px] uppercase tracking-tighter text-neutral-500">Keycloak OIDC + ZKP</span>
            <span className="text-[11px] font-mono text-emerald-400">[ {biometricProfile.clearanceLevel} // CUFE READY ]</span>
          </div>

          <div className="h-6 w-[1px] bg-white/10"></div>

          <button
            id="open-vida-quantum-btn"
            onClick={() => onSelectTab("vida_quantum_labs")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "vida_quantum_labs"
                ? "bg-emerald-500/25 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)] font-bold ring-1 ring-emerald-400/50"
                : "border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-500/20 text-emerald-300"
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-emerald-400 animate-[spin_6s_linear_infinite]" />
            <span className="hidden sm:inline">VIDA Quantum Labs</span>
            <span className="sm:hidden">VIDA Labs</span>
          </button>

          <button
            id="open-quantum-nexus-btn"
            onClick={() => onSelectTab("quantum_nexus")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "quantum_nexus"
                ? "bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)] font-bold ring-1 ring-cyan-400/50"
                : "border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-500/20 text-cyan-300"
            }`}
          >
            <Atom className="w-3.5 h-3.5 text-cyan-400 animate-[spin_8s_linear_infinite]" />
            <span className="hidden sm:inline">Quantum Nexus 2030</span>
            <span className="sm:hidden">Quantum</span>
          </button>

          <button
            id="open-manual-gremio-btn"
            onClick={() => onSelectTab("manual_gremio")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "manual_gremio"
                ? "bg-amber-500/25 text-amber-300 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)] font-bold ring-1 ring-amber-400/50"
                : "border-amber-500/40 bg-amber-950/40 hover:bg-amber-500/20 text-amber-300"
            }`}
          >
            <Award className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Guía Gremio & Benchmark</span>
            <span className="sm:hidden">Guía Gremio</span>
          </button>

          <button
            id="open-rwa-agents-btn"
            onClick={() => onSelectTab("rwa_agents")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "rwa_agents"
                ? "bg-purple-500/25 text-purple-300 border-purple-400 shadow-[0_0_12px_rgba(168,85,247,0.3)] font-bold ring-1 ring-purple-400/50"
                : "border-purple-500/40 bg-purple-950/40 hover:bg-purple-500/20 text-purple-300"
            }`}
          >
            <Bot className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">1042422227 / Bots RWA</span>
            <span className="sm:hidden">Bots RWA</span>
          </button>

          <button
            id="open-lumina-oracles-btn"
            onClick={() => onSelectTab("lumina_oracles")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "lumina_oracles"
                ? "bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)] font-bold ring-1 ring-cyan-400/50"
                : "border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-500/20 text-cyan-300"
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">1042422227 / Oráculos</span>
            <span className="sm:hidden">Garantías</span>
          </button>

          <button
            id="open-refinery-wellhead-btn"
            onClick={() => onSelectTab("refinery_wellhead")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "refinery_wellhead"
                ? "bg-amber-500/25 text-amber-300 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)] font-bold ring-1 ring-amber-400/50"
                : "border-amber-500/40 bg-amber-950/40 hover:bg-amber-500/20 text-amber-300"
            }`}
          >
            <Factory className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Pozo & Refinería</span>
            <span className="sm:hidden">Refinería</span>
          </button>

          <button
            id="open-confidential-computing-btn"
            onClick={() => onSelectTab("confidential_computing")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "confidential_computing"
                ? "bg-emerald-500/25 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)] font-bold ring-1 ring-emerald-400/50"
                : "border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-500/20 text-emerald-300"
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Enclaves TEE</span>
            <span className="sm:hidden">TEE</span>
          </button>

          <button
            id="open-governance-os-btn"
            onClick={() => onSelectTab("governance_os")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "governance_os"
                ? "bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)] font-bold ring-1 ring-cyan-400/50"
                : "border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-500/20 text-cyan-300"
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Governance OS</span>
            <span className="sm:hidden">Gov OS</span>
          </button>

          <button
            id="open-lumina-legacy-btn"
            onClick={() => onSelectTab("lumina_legacy")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "lumina_legacy"
                ? "bg-amber-500/25 text-amber-300 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)] font-bold ring-1 ring-amber-400/50"
                : "border-amber-500/40 bg-amber-950/40 hover:bg-amber-500/20 text-amber-300"
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">LuminaOfSol Legacy</span>
            <span className="sm:hidden">Legacy</span>
          </button>

          <button
            id="open-nexus-rwa-infra-btn"
            onClick={() => onSelectTab("nexus_rwa_infra")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "nexus_rwa_infra"
                ? "bg-emerald-500/25 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)] font-bold ring-1 ring-emerald-400/50"
                : "border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-500/20 text-emerald-300"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">RWA Infra 3-Capas</span>
            <span className="sm:hidden">RWA 3L</span>
          </button>

          <button
            id="open-expansion-guard-btn"
            onClick={() => onSelectTab("expansion_guard")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "expansion_guard"
                ? "bg-cyan-500/25 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)] font-bold ring-1 ring-cyan-400/50"
                : "border-cyan-500/40 bg-cyan-950/40 hover:bg-cyan-500/20 text-cyan-300"
            }`}
          >
            <FolderLock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Cero Error &amp; Cuarentena</span>
            <span className="sm:hidden">Cero Error</span>
          </button>

          <button
            id="open-sovereign-ict-btn"
            onClick={() => onSelectTab("sovereign_ict")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "sovereign_ict"
                ? "bg-emerald-500/25 text-emerald-300 border-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)] font-bold ring-1 ring-emerald-400/50"
                : "border-emerald-500/40 bg-emerald-950/40 hover:bg-emerald-500/20 text-emerald-300"
            }`}
          >
            <Target className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Motor ICT &amp; SFM</span>
            <span className="sm:hidden">ICT / SFM</span>
          </button>

          <button
            id="open-quantum-compliance-btn"
            onClick={() => onSelectTab("quantum_compliance")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-[11px] tracking-widest uppercase font-mono transition cursor-pointer ${
              currentTab === "quantum_compliance"
                ? "bg-amber-500/25 text-amber-200 border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.3)] font-bold ring-1 ring-amber-400/50"
                : "border-amber-500/40 bg-amber-950/40 hover:bg-amber-500/20 text-amber-300"
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">Licencias &amp; PQC</span>
            <span className="sm:hidden">PQC</span>
          </button>

          <button
            id="open-copilot-btn"
            onClick={onOpenCopilot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-cyan-400/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-[11px] tracking-widest uppercase font-mono shadow-[0_0_10px_rgba(34,211,238,0.15)] transition cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5 text-cyan-400" />
            <span>Copiloto Sapiens</span>
          </button>
        </div>
      </div>

      {/* Main Navigation Bar Row */}
      <div className="relative px-6 py-2.5 max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3">
        {/* LEFT SECTION: BRAND + PROMINENT DEPLOYABLE MODULES BUTTON */}
        <div className="flex items-center gap-4 flex-wrap">
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded border border-cyan-400/30 bg-black flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
              <BrainCircuit className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h1 className="text-base font-light tracking-[0.2em] text-white uppercase italic leading-tight">
                Luminax <span className="font-bold text-cyan-400">Nexus Core</span>
              </h1>
              <p className="text-[9px] tracking-widest text-cyan-400/70 uppercase font-mono">
                Enterprise Hub 2030
              </p>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* BOTÓN EN LA PARTE IZQUIERDA DEL NAVEGADOR PARA DESPLEGAR LOS MÓDULOS      */}
          {/* ========================================================================= */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="modules-menu-trigger-btn"
              onClick={() => setIsModulesOpen((prev) => !prev)}
              aria-expanded={isModulesOpen}
              className={`flex items-center gap-2.5 px-3.5 py-2 rounded-lg border transition-all cursor-pointer font-mono text-xs uppercase tracking-wider ${
                isModulesOpen
                  ? "bg-cyan-950/90 text-cyan-300 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.3)] ring-1 ring-cyan-400/50"
                  : "bg-neutral-900/90 hover:bg-neutral-800 text-white border-white/20 hover:border-cyan-400/60 shadow-lg"
              }`}
            >
              <div className="w-5 h-5 rounded bg-cyan-950/80 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
                <LayoutGrid className="w-3.5 h-3.5" />
              </div>
              
              <div className="flex flex-col items-start text-left">
                <span className="font-bold flex items-center gap-1.5 leading-none text-white">
                  MÓDULOS DEL SISTEMA
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                    {allModules.length}
                  </span>
                </span>
                <span className="text-[9px] text-cyan-400/80 font-normal truncate max-w-[140px] mt-0.5">
                  Activo: {activeModuleInfo.label}
                </span>
              </div>

              <ChevronDown
                className={`w-4 h-4 text-cyan-400 transition-transform duration-200 ml-1 ${
                  isModulesOpen ? "rotate-180" : "rotate-0"
                }`}
              />
            </button>

            {/* ========================================================================= */}
            {/* DESPLEGABLE DE MÓDULOS ANCLADO A LA IZQUIERDA DEL NAVEGADOR               */}
            {/* ========================================================================= */}
            {isModulesOpen && (
              <div
                id="modules-dropdown-panel"
                className="absolute left-0 top-full mt-2 w-[340px] sm:w-[560px] md:w-[680px] lg:w-[740px] rounded-xl bg-black/98 border border-cyan-500/40 shadow-[0_10px_40px_rgba(0,0,0,0.9),0_0_20px_rgba(34,211,238,0.15)] z-50 p-4.5 backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150"
              >
                {/* Dropdown Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded bg-cyan-950/60 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
                      <LayoutGrid className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                        Despliegue de Módulos Nexus Core
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                          ARQUITECTURA HEXAGONAL
                        </span>
                      </h3>
                      <p className="text-[10px] text-neutral-400">
                        Seleccione un módulo operativo para acceder a su consola de comando
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsModulesOpen(false)}
                    className="p-1 rounded text-neutral-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Module Search Input */}
                <div className="relative mb-3.5">
                  <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Filtrar módulos por nombre, norma o tecnología..."
                    value={moduleSearch}
                    onChange={(e) => setModuleSearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-neutral-950 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400 font-mono"
                    autoFocus
                  />
                </div>

                {/* Categorized Modules Grid */}
                <div className="max-h-[440px] overflow-y-auto pr-1 space-y-4">
                  {categories.map((cat) => {
                    const catModules = filteredModules.filter((m) => m.category === cat.id);
                    if (catModules.length === 0) return null;

                    return (
                      <div key={cat.id} className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-wider text-neutral-400 font-semibold border-b border-white/5 pb-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                          <span>{cat.name}</span>
                          <span className="text-neutral-600">({catModules.length})</span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {catModules.map((item) => {
                            const IconComponent = item.icon;
                            const isActive = currentTab === item.id;

                            return (
                              <button
                                key={item.id}
                                id={`dropdown-module-${item.id}`}
                                onClick={() => handleSelectModuleFromDropdown(item.id)}
                                className={`flex items-start gap-3 p-2.5 rounded-lg border text-left transition-all cursor-pointer group ${
                                  isActive
                                    ? "bg-cyan-950/70 border-cyan-400/60 shadow-[0_0_12px_rgba(34,211,238,0.15)] ring-1 ring-cyan-400/30"
                                    : "bg-neutral-950/80 hover:bg-neutral-900 border-white/5 hover:border-cyan-500/40"
                                }`}
                              >
                                <div
                                  className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 border transition-colors ${
                                    isActive
                                      ? "bg-cyan-900/60 border-cyan-400 text-cyan-300"
                                      : "bg-black border-white/10 text-neutral-400 group-hover:text-cyan-400 group-hover:border-cyan-400/40"
                                  }`}
                                >
                                  <IconComponent className="w-4 h-4" />
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between gap-1">
                                    <span
                                      className={`text-xs font-mono font-bold truncate ${
                                        isActive ? "text-cyan-300" : "text-white group-hover:text-cyan-300"
                                      }`}
                                    >
                                      {item.label}
                                    </span>
                                    <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-black/60 border border-white/10 text-neutral-400 shrink-0">
                                      {item.badge}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-neutral-400 line-clamp-2 leading-tight mt-0.5 font-sans">
                                    {item.description}
                                  </p>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}

                  {filteredModules.length === 0 && (
                    <div className="p-6 text-center text-xs font-mono text-neutral-500 bg-neutral-950 rounded border border-white/5">
                      No se encontraron módulos coincidentes con "{moduleSearch}".
                    </div>
                  )}
                </div>

                {/* Dropdown Footer */}
                <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-3 text-[10px] font-mono text-neutral-500">
                  <span>Presione ESC para cerrar</span>
                  <span className="text-cyan-400">{allModules.length} Módulos Operativos Sincronizados</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT SECTION: QUICK ACCESS HORIZONTAL TABS */}
        <nav className="flex items-center gap-1 overflow-x-auto w-full lg:w-auto py-1 scrollbar-none">
          {allModules.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-[11px] tracking-wider uppercase font-medium transition cursor-pointer whitespace-nowrap ${
                  isActive
                    ? "bg-neutral-900 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.15)]"
                    : "text-neutral-400 hover:text-white hover:bg-white/5 border border-white/5"
                }`}
                title={item.description}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-cyan-400" : "text-neutral-500"}`} />
                <span className={isActive ? "text-white font-bold" : ""}>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
