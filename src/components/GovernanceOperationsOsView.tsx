import React, { useState, useEffect, useMemo } from "react";
import {
  Scale,
  ShieldCheck,
  Lock,
  Radio,
  RefreshCw,
  Download,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Database,
  Layers,
  Activity,
  Server,
  Globe2,
  Sliders,
  EyeOff,
  Recycle,
  FlaskConical,
  Factory,
  Cpu,
  Plus,
  Copy,
  Check,
  ArrowRight,
  Power,
  FileCheck2,
  Network,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { playResonanceTone } from "../utils/audio";

type OsSubTab =
  | "CUMPLIMIENTO"
  | "CONCILIACION"
  | "FILTRO_ESPEJO"
  | "CIERRE_ARQUITECTURA";

type RegulatoryDomain =
  | "ADUANAS"
  | "AMBIENTAL"
  | "CAMBIARIO"
  | "REFINERIA";

interface RegulatoryDossier {
  id: string;
  title: string;
  domain: RegulatoryDomain;
  jurisdiction: string;
  referenceCode: string;
  amountUsd: number;
  status: "EN_TRAMITE" | "VERIFICACION_ZK" | "SELLADO_QLDB";
  zkProofHash: string;
  updatedAtUtc: string;
}

interface HybridReconciliationItem {
  id: string;
  physicalAsset: string;
  tangibleQty: string;
  tokenInstrument: string;
  onChainBalance: string;
  valuationUsd: number;
  driftPct: number;
  ledgerState: "CONCILIADO_QLDB" | "PENDIENTE_RUST";
  lastSyncUtc: string;
}

interface DataStreamPolicy {
  id: string;
  consumer: string;
  channel: string;
  protocol: string;
  granularity: "SOLO_PRUEBA_ZK" | "ECO_EFIMERO" | "REVOCADO";
  allowed: boolean;
  blockedProfilingEvents: number;
}

interface OperationalClosureStep {
  id: string;
  facility: "REFINERIA_EPF" | "DATA_CENTER_K8S";
  label: string;
  detail: string;
  verified: boolean;
  latencyMs: number;
}

interface MirrorTelemetryPoint {
  time: string;
  ecosEntrantes: number;
  metadatosPurificados: number;
  perfiladoBloqueadoPct: number;
}

const INITIAL_DOSSIERS: RegulatoryDossier[] = [
  {
    id: "REG-ADU-401",
    title: "Despacho Aduanero Litio LCE 99.4% — Corredor Pacífico",
    domain: "ADUANAS",
    jurisdiction: "CAN / Buenaventura · HS 2836.91",
    referenceCode: "DEX-2026-884120",
    amountUsd: 2480000,
    status: "SELLADO_QLDB",
    zkProofHash: "zkp:91a4f8c20b7e441d90a2c118f03e9d2b",
    updatedAtUtc: "16:38:12 UTC",
  },
  {
    id: "REG-AMB-209",
    title: "Licencia Cavitación Fría ΔT < 0.02 K — ISO 14001 / ANLA",
    domain: "AMBIENTAL",
    jurisdiction: "Cuenca Magdalena Medio · Cero Vertimiento",
    referenceCode: "ANLA-ENV-2026-094",
    amountUsd: 890000,
    status: "SELLADO_QLDB",
    zkProofHash: "zkp:44c10e7b8a2f1903d44e1190c2ab871f",
    updatedAtUtc: "16:40:05 UTC",
  },
  {
    id: "REG-CAM-512",
    title: "Declaración Cambiaria Geopolítica & Liquidación L2",
    domain: "CAMBIARIO",
    jurisdiction: "Banco de la República · Formulario No. 2 + USDC/ETH",
    referenceCode: "FX-BR-2026-33109",
    amountUsd: 1776000,
    status: "VERIFICACION_ZK",
    zkProofHash: "zkp:pending-fido2-attestation",
    updatedAtUtc: "16:45:22 UTC",
  },
  {
    id: "REG-REF-118",
    title: "Certificación Crudo 32.4° API & Facturación DIAN UBL 2.1",
    domain: "REFINERIA",
    jurisdiction: "DIAN Software ID 955c659e · ASTM D287/D4294",
    referenceCode: "SETP-990001842",
    amountUsd: 3120000,
    status: "EN_TRAMITE",
    zkProofHash: "zkp:awaiting-xades-sha384",
    updatedAtUtc: "16:49:10 UTC",
  },
];

const INITIAL_RECONCILIATIONS: HybridReconciliationItem[] = [
  {
    id: "REC-01",
    physicalAsset: "Crudo Acondicionado 32.4° API (Skid EPF)",
    tangibleQty: "42,500 bbl",
    tokenInstrument: "$OIL-EPF (L2 Vault)",
    onChainBalance: "42,500.00 $OIL-EPF",
    valuationUsd: 3315000,
    driftPct: 0.0,
    ledgerState: "CONCILIADO_QLDB",
    lastSyncUtc: "16:50:01 UTC",
  },
  {
    id: "REC-02",
    physicalAsset: "Carbonato de Litio Grado Batería (99.4%)",
    tangibleQty: "185.00 TM LCE",
    tokenInstrument: "$LCE-RWA (ERC-1400)",
    onChainBalance: "185,000.00 kg-LCE",
    valuationUsd: 2590000,
    driftPct: 0.0,
    ledgerState: "CONCILIADO_QLDB",
    lastSyncUtc: "16:49:44 UTC",
  },
  {
    id: "REC-03",
    physicalAsset: "Oro Físico 999.9 Good Delivery (Bóveda 1)",
    tangibleQty: "1,200.00 oz",
    tokenInstrument: "xAU-Lumina (LBMA 1:1)",
    onChainBalance: "1,200.00 xAU",
    valuationUsd: 3180000,
    driftPct: 0.0,
    ledgerState: "CONCILIADO_QLDB",
    lastSyncUtc: "16:51:08 UTC",
  },
  {
    id: "REC-04",
    physicalAsset: "Nanoaleación Catalítica Nb-Ti (Reciclado I+D)",
    tangibleQty: "14.80 TM",
    tokenInstrument: "$NBTI-CIRC",
    onChainBalance: "14.78 TM eq.",
    valuationUsd: 1184000,
    driftPct: 0.14,
    ledgerState: "PENDIENTE_RUST",
    lastSyncUtc: "16:42:19 UTC",
  },
];

const INITIAL_MASS_BALANCE = [
  {
    stream: "Litio Salmueras",
    entradaTon: 100,
    recuperadoTon: 94.6,
    subproductoValorizadoTon: 4.8,
    mermaTon: 0.6,
  },
  {
    stream: "Catalizador Nb-Ti",
    entradaTon: 100,
    recuperadoTon: 97.2,
    subproductoValorizadoTon: 2.5,
    mermaTon: 0.3,
  },
  {
    stream: "Agua Proceso EPF",
    entradaTon: 100,
    recuperadoTon: 98.8,
    subproductoValorizadoTon: 1.0,
    mermaTon: 0.2,
  },
  {
    stream: "Solventes I+D",
    entradaTon: 100,
    recuperadoTon: 93.4,
    subproductoValorizadoTon: 5.9,
    mermaTon: 0.7,
  },
];

const INITIAL_STREAM_POLICIES: DataStreamPolicy[] = [
  {
    id: "STR-01",
    consumer: "Ventanilla Aduanera Geopolítica",
    channel: "kafka.customs.zk.exports",
    protocol: "mTLS 1.3 + ZK-SNARK",
    granularity: "SOLO_PRUEBA_ZK",
    allowed: true,
    blockedProfilingEvents: 1420,
  },
  {
    id: "STR-02",
    consumer: "Oráculos Financieros Externos",
    channel: "grpc.oracles.settlement",
    protocol: "gRPC + ECDHE-P384",
    granularity: "ECO_EFIMERO",
    allowed: true,
    blockedProfilingEvents: 3890,
  },
  {
    id: "STR-03",
    consumer: "Autoridad Ambiental & Balance Circular",
    channel: "kafka.env.anla.telemetry",
    protocol: "mTLS 1.3 + SHA-384",
    granularity: "SOLO_PRUEBA_ZK",
    allowed: true,
    blockedProfilingEvents: 615,
  },
  {
    id: "STR-04",
    consumer: "Indexadores de Telemetría Terceros",
    channel: "egress.external.analytics",
    protocol: "Bloqueo Zero-Trust",
    granularity: "REVOCADO",
    allowed: false,
    blockedProfilingEvents: 9412,
  },
];

const INITIAL_CLOSURE_STEPS: OperationalClosureStep[] = [
  {
    id: "CLS-01",
    facility: "REFINERIA_EPF",
    label: "Conciliación Volumétrica Skid EPF & ASTM D287",
    detail: "Verifica crudo de salida 32.4° API, cero agua libre y registro en QLDB.",
    verified: true,
    latencyMs: 1.84,
  },
  {
    id: "CLS-02",
    facility: "REFINERIA_EPF",
    label: "Validación DIAN UBL 2.1 & Liquidación Cambiaria",
    detail: "Emisión de CUFE SHA-384 y cuadre FX sin exposición de claves privadas.",
    verified: true,
    latencyMs: 2.31,
  },
  {
    id: "CLS-03",
    facility: "DATA_CENTER_K8S",
    label: "Consenso Multirregión CockroachDB & Redis Purge",
    detail: "Commit distribuido de estados regulatorios finales y limpieza de caché efímera.",
    verified: true,
    latencyMs: 1.45,
  },
  {
    id: "CLS-04",
    facility: "DATA_CENTER_K8S",
    label: "Atestación Nodos Kubernetes Perimetrales & Kafka mTLS",
    detail: "Revisión de enclaves Rust Actix-web y rotación de certificados mTLS.",
    verified: false,
    latencyMs: 2.05,
  },
  {
    id: "CLS-05",
    facility: "DATA_CENTER_K8S",
    label: "Purga Deliberativa Acting as a Mirror + Firma FIDO2",
    detail: "Eliminación de buffers subjetivos y sellado criptográfico del cierre operacional.",
    verified: false,
    latencyMs: 1.12,
  },
];

const ROADMAP_PHASES = [
  {
    phase: 1,
    title: "Diseño Ontológico y Matrices Regulatorias",
    desc: "Mapeo de aduanas, divisas geopolíticas, refinerías y permisos ambientales.",
    status: "COMPLETADO",
    progress: 100,
  },
  {
    phase: 2,
    title: "Infraestructura Zero-Trust y Esquemas ZK",
    desc: "Keycloak OIDC federado, ZK-SNARKs y WebAuthn/FIDO2 para Privacidad del Yo.",
    status: "COMPLETADO",
    progress: 100,
  },
  {
    phase: 3,
    title: "Núcleo de Microservicios en Rust (Actix + Tokio)",
    desc: "Conciliación en tiempo real de materias primas, tokens y logística aduanera vía gRPC.",
    status: "ACTIVO",
    progress: 92,
  },
  {
    phase: 4,
    title: "Conectores de Telemetría & Filtro de Frecuencia",
    desc: "Integración de laboratorios I+D, data centers y plantas de reciclaje circular.",
    status: "ACTIVO",
    progress: 86,
  },
  {
    phase: 5,
    title: "Auditorías Cruzadas y Cierre Operacional Enterprise",
    desc: "Simulaciones multilaterales en QLDB y calibración final de cierre de refinerías.",
    status: "CALIBRACIÓN",
    progress: 74,
  },
];

const randomHex = (len: number) => {
  const chars = "0123456789abcdef";
  let res = "";
  for (let i = 0; i < len; i++) {
    res += chars[Math.floor(Math.random() * chars.length)];
  }
  return res;
};

const generateInitialMirrorSeries = (): MirrorTelemetryPoint[] => {
  const now = Date.now();
  return Array.from({ length: 14 }, (_, idx) => {
    const t = new Date(now - (13 - idx) * 2000).toISOString().substring(11, 19);
    const incoming = Math.round(310 + Math.sin(idx * 0.5) * 45 + Math.random() * 25);
    const filtered = Math.round(incoming * 0.18);
    return {
      time: t,
      ecosEntrantes: incoming,
      metadatosPurificados: filtered,
      perfiladoBloqueadoPct: Number((99.4 + Math.random() * 0.59).toFixed(2)),
    };
  });
};

export const GovernanceOperationsOsView: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<OsSubTab>("CUMPLIMIENTO");
  const [domainFilter, setDomainFilter] = useState<RegulatoryDomain | "TODOS">("TODOS");
  const [dossiers, setDossiers] = useState<RegulatoryDossier[]>(INITIAL_DOSSIERS);
  const [reconciliations, setReconciliations] = useState<HybridReconciliationItem[]>(
    INITIAL_RECONCILIATIONS
  );
  const [streamPolicies, setStreamPolicies] = useState<DataStreamPolicy[]>(INITIAL_STREAM_POLICIES);
  const [closureSteps, setClosureSteps] = useState<OperationalClosureStep[]>(INITIAL_CLOSURE_STEPS);
  const [mirrorSeries, setMirrorSeries] = useState<MirrorTelemetryPoint[]>(
    generateInitialMirrorSeries
  );

  // Sovereign Frequency Filter & Mirror State
  const [frequencyHz, setFrequencyHz] = useState<number>(64);
  const [noiseEntropyPct, setNoiseEntropyPct] = useState<number>(92);
  const [zeroTrustLock, setZeroTrustLock] = useState<boolean>(false);
  const [ephemeralIntentKb, setEphemeralIntentKb] = useState<number>(48);
  const [isPurgingMirror, setIsPurgingMirror] = useState<boolean>(false);
  const [lastMirrorPurgeUtc, setLastMirrorPurgeUtc] = useState<string>("16:48:30 UTC");
  const [isExecutingClosure, setIsExecutingClosure] = useState<boolean>(false);
  const [closureSealHash, setClosureSealHash] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activePhase, setActivePhase] = useState<number>(3);

  // Lab I+D interactive calibration
  const [labPurityPct, setLabPurityPct] = useState<number>(99.42);
  const [circularRecoveryPct, setCircularRecoveryPct] = useState<number>(96.8);

  // New Dossier Form
  const [showNewDossierForm, setShowNewDossierForm] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newDomain, setNewDomain] = useState<RegulatoryDomain>("ADUANAS");
  const [newJurisdiction, setNewJurisdiction] = useState<string>("");
  const [newAmountUsd, setNewAmountUsd] = useState<string>("1250000");

  // Live Kafka + Mirror telemetry stream
  useEffect(() => {
    const timer = setInterval(() => {
      if (zeroTrustLock) return;
      const t = new Date().toISOString().substring(11, 19);
      const ratio = Math.max(0.06, 0.34 - (noiseEntropyPct / 100) * 0.24);
      const incoming = Math.round(280 + Math.random() * 90 + frequencyHz * 0.6);
      const purified = Math.round(incoming * ratio);
      const blockedPct = Number(
        Math.min(99.99, 96.2 + (noiseEntropyPct / 100) * 3.7).toFixed(2)
      );

      setMirrorSeries((prev) => [
        ...prev.slice(1),
        {
          time: t,
          ecosEntrantes: incoming,
          metadatosPurificados: purified,
          perfiladoBloqueadoPct: blockedPct,
        },
      ]);

      setEphemeralIntentKb((prev) => (prev > 240 ? 12 : prev + Math.floor(Math.random() * 24)));
      setLabPurityPct(Number((99.38 + Math.random() * 0.08).toFixed(2)));
    }, 2200);

    return () => clearInterval(timer);
  }, [frequencyHz, noiseEntropyPct, zeroTrustLock]);

  const metrics = useMemo(() => {
    const sealedDossiers = dossiers.filter((d) => d.status === "SELLADO_QLDB").length;
    const totalValuationUsd = reconciliations.reduce((acc, r) => acc + r.valuationUsd, 0);
    const reconciledCount = reconciliations.filter((r) => r.ledgerState === "CONCILIADO_QLDB").length;
    const activeChannels = streamPolicies.filter((s) => s.allowed).length;
    const blockedProfiling = streamPolicies.reduce((acc, s) => acc + s.blockedProfilingEvents, 0);
    const verifiedClosureSteps = closureSteps.filter((c) => c.verified).length;
    return {
      sealedDossiers,
      totalDossiers: dossiers.length,
      totalValuationUsd,
      reconciledCount,
      totalReconciliations: reconciliations.length,
      activeChannels,
      blockedProfiling,
      verifiedClosureSteps,
      totalClosureSteps: closureSteps.length,
    };
  }, [dossiers, reconciliations, streamPolicies, closureSteps]);

  const filteredDossiers = useMemo(() => {
    if (domainFilter === "TODOS") return dossiers;
    return dossiers.filter((d) => d.domain === domainFilter);
  }, [dossiers, domainFilter]);

  const handleSealDossier = (id: string) => {
    playResonanceTone(760, 180);
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setDossiers((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              status: "SELLADO_QLDB",
              zkProofHash: `zkp:${randomHex(32)}`,
              updatedAtUtc: nowUtc,
            }
          : d
      )
    );
  };

  const handleCreateDossier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newJurisdiction.trim()) return;
    const prefix = newDomain.slice(0, 3);
    const created: RegulatoryDossier = {
      id: `REG-${prefix}-${Math.floor(600 + Math.random() * 399)}`,
      title: newTitle.trim(),
      domain: newDomain,
      jurisdiction: newJurisdiction.trim(),
      referenceCode: `${prefix}-2026-${Math.floor(10000 + Math.random() * 89999)}`,
      amountUsd: Math.max(0, Number(newAmountUsd) || 0),
      status: "VERIFICACION_ZK",
      zkProofHash: `zkp:mirror-ephemeral-${randomHex(8)}`,
      updatedAtUtc: new Date().toISOString().substring(11, 19) + " UTC",
    };
    setDossiers((prev) => [created, ...prev]);
    setNewTitle("");
    setNewJurisdiction("");
    setShowNewDossierForm(false);
    playResonanceTone(820, 180);
  };

  const handleReconcileLot = (id: string) => {
    playResonanceTone(840, 200);
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setReconciliations((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              driftPct: 0.0,
              ledgerState: "CONCILIADO_QLDB",
              onChainBalance: item.tangibleQty.includes("14.80")
                ? "14.80 TM eq."
                : item.onChainBalance,
              lastSyncUtc: nowUtc,
            }
          : item
      )
    );
  };

  const handleToggleStreamPolicy = (id: string) => {
    playResonanceTone(580, 140);
    setStreamPolicies((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextAllowed = !s.allowed;
        return {
          ...s,
          allowed: nextAllowed,
          granularity: nextAllowed ? "SOLO_PRUEBA_ZK" : "REVOCADO",
        };
      })
    );
  };

  const handlePurgeMirrorMemory = () => {
    setIsPurgingMirror(true);
    playResonanceTone(460, 160);
    setTimeout(() => {
      setEphemeralIntentKb(0);
      setLastMirrorPurgeUtc(new Date().toISOString().substring(11, 19) + " UTC");
      setIsPurgingMirror(false);
      playResonanceTone(920, 200);
    }, 500);
  };

  const handleToggleZeroTrustLock = () => {
    const next = !zeroTrustLock;
    setZeroTrustLock(next);
    playResonanceTone(next ? 280 : 760, 220);
    if (next) {
      setStreamPolicies((prev) =>
        prev.map((s) => ({ ...s, allowed: false, granularity: "REVOCADO" }))
      );
    }
  };

  const handleToggleClosureStep = (id: string) => {
    playResonanceTone(680, 140);
    setClosureSteps((prev) =>
      prev.map((step) => (step.id === id ? { ...step, verified: !step.verified } : step))
    );
  };

  const handleExecuteAuditedClosure = () => {
    setIsExecutingClosure(true);
    playResonanceTone(600, 180);
    setTimeout(() => {
      setClosureSteps((prev) => prev.map((s) => ({ ...s, verified: true })));
      setClosureSealHash(`QLDB-SEAL-${randomHex(16).toUpperCase()}`);
      setIsExecutingClosure(false);
      playResonanceTone(980, 240);
    }, 700);
  };

  const handleExportGovernanceReport = () => {
    const payload = {
      platform: "Luminax Nexus Governance & Operations OS",
      timestampUtc: new Date().toISOString(),
      architecture: "Acting as a Mirror + Apache Kafka mTLS + Rust Actix/Tokio + CockroachDB/QLDB",
      frequencyFilterHz: frequencyHz,
      profilingNeutralizationPct: noiseEntropyPct,
      dossiers,
      reconciliations,
      circularRecoveryPct,
      closureSealHash: closureSealHash || "PENDING_CLOSURE",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LuminaX_Governance_OS_Audit_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    playResonanceTone(800, 180);
  };

  const handleSpeakSummary = () => {
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = `Luminax Nexus Governance and Operations OS. Trámites normativos sellados en Ledger QLDB: ${metrics.sealedDossiers} de ${metrics.totalDossiers}. Valoración híbrida tangible y cripto conciliada: ${metrics.totalValuationUsd.toLocaleString()} dólares. Filtro de frecuencia operando a ${frequencyHz} hercios bajo arquitectura Acting as a Mirror con cero almacenamiento de intenciones subjetivas y recuperación circular del ${circularRecoveryPct} por ciento.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-CO";
    utterance.rate = 1.02;
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* TOP HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
              <span>Luminax Nexus Governance & Operations OS</span>
              <span aria-hidden="true">·</span>
              <span>Rust Actix + Tokio gRPC</span>
              <span aria-hidden="true">·</span>
              <span>CockroachDB + QLDB + Kafka mTLS</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Gobernanza Regulatoria, Activos Híbridos & Privacidad del Yo
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Plataforma soberana para trámites aduaneros y ambientales, conciliación física-cripto, economía circular y ejecución deliberativa bajo el paradigma Acting as a Mirror.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSpeakSummary}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                isSpeaking
                  ? "bg-cyan-500/20 border-cyan-400 text-cyan-300"
                  : "bg-neutral-900 border-white/15 text-neutral-300 hover:text-white hover:border-white/30"
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isSpeaking ? "Detener Audio" : "Resumen OS"}</span>
            </button>

            <button
              onClick={handlePurgeMirrorMemory}
              disabled={isPurgingMirror}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-950/30 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isPurgingMirror ? "animate-spin" : ""}`} />
              <span>{isPurgingMirror ? "Purgando Espejo..." : "Purgar Ecos Espejo"}</span>
            </button>

            <button
              onClick={handleExportGovernanceReport}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Auditoría</span>
            </button>

            <button
              onClick={handleToggleZeroTrustLock}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                zeroTrustLock
                  ? "bg-red-600/25 border-red-500 text-red-200"
                  : "bg-neutral-900 border-red-500/35 text-red-400 hover:bg-red-950/40"
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{zeroTrustLock ? "Restaurar Flujos" : "Revocación Total"}</span>
            </button>
          </div>
        </header>

        {/* ZERO-TRUST REVOCATION BANNER */}
        {zeroTrustLock && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-red-200">
                  Revocación Soberana Zero-Trust Activada
                </h2>
                <p className="text-xs text-red-300/80 mt-0.5">
                  Todos los canales externos del Filtro de Frecuencia han sido revocados explícitamente. El bus Apache Kafka mTLS opera exclusivamente en aislamiento local.
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleZeroTrustLock}
              className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400 text-xs font-medium text-white shrink-0 cursor-pointer"
            >
              Desbloquear Canales
            </button>
          </div>
        )}

        {/* PRIMARY KPI SUMMARY STRIP */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Trámites Sellados (ZK + QLDB)</span>
              <Scale className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {metrics.sealedDossiers} / {metrics.totalDossiers}
            </div>
            <p className="text-xs text-emerald-400 font-mono">
              Aduanas · Ambiental · Cambiario · Refinería
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Cartera Híbrida Tangible + Cripto</span>
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              ${(metrics.totalValuationUsd / 1000000).toFixed(2)}M USD
            </div>
            <p className="text-xs text-neutral-400 font-mono tabular-nums">
              {metrics.reconciledCount}/{metrics.totalReconciliations} lotes conciliados en CockroachDB
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Filtro de Frecuencia & Espejo</span>
              <Radio className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {frequencyHz} Hz
            </div>
            <p className="text-xs text-amber-300 font-mono tabular-nums">
              {metrics.blockedProfiling.toLocaleString()} perfilados bloqueados · RAM {ephemeralIntentKb} KB
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Economía Circular & Masa I+D</span>
              <Recycle className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {circularRecoveryPct}%
            </div>
            <p className="text-xs text-emerald-400 font-mono tabular-nums">
              Pureza Lab Nb-Ti/LCE: {labPurityPct}%
            </p>
          </div>
        </section>

        {/* SEGMENTED SUB-NAVIGATION */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-neutral-950 border border-white/10">
          {[
            { id: "CUMPLIMIENTO" as const, label: "1. Cumplimiento & Aduanas", icon: Scale },
            { id: "CONCILIACION" as const, label: "2. Activos Híbridos & Circular", icon: Recycle },
            { id: "FILTRO_ESPEJO" as const, label: "3. Filtro Frecuencia & Espejo", icon: EyeOff },
            { id: "CIERRE_ARQUITECTURA" as const, label: "4. Cierre Operativo & Roadmap", icon: Factory },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-cyan-950/70 text-cyan-300 border border-cyan-400/50"
                    : "text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ========================================================================= */}
        {/* TAB 1: MOTOR UNIFICADO DE TRÁMITE Y CUMPLIMIENTO NORMATIVO                */}
        {/* ========================================================================= */}
        {activeSubTab === "CUMPLIMIENTO" && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["TODOS", "ADUANAS", "AMBIENTAL", "CAMBIARIO", "REFINERIA"] as const).map((dom) => (
                  <button
                    key={dom}
                    onClick={() => setDomainFilter(dom)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                      domainFilter === dom
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50"
                        : "bg-neutral-950 text-neutral-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {dom}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowNewDossierForm((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Radicar Trámite Soberano</span>
              </button>
            </div>

            {showNewDossierForm && (
              <form
                onSubmit={handleCreateDossier}
                className="p-5 rounded-xl bg-neutral-950 border border-cyan-500/40 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">
                    Radicación Efímera (Solo se persiste estado final ZK en QLDB)
                  </h3>
                  <span className="text-xs font-mono text-cyan-400">Acting as a Mirror</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Descripción del trámite normativo"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="md:col-span-2 px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                  />
                  <select
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value as RegulatoryDomain)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="ADUANAS">ADUANAS GEOPOLÍTICAS</option>
                    <option value="AMBIENTAL">LICENCIA AMBIENTAL</option>
                    <option value="CAMBIARIO">CAMBIARIO / DIVISAS</option>
                    <option value="REFINERIA">CERTIFICACIÓN REFINERÍA</option>
                  </select>
                  <input
                    type="number"
                    min={0}
                    placeholder="Valor USD"
                    value={newAmountUsd}
                    onChange={(e) => setNewAmountUsd(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Jurisdicción / Entidad (ej. CAN / DIAN / ANLA / BanRep)"
                    value={newJurisdiction}
                    onChange={(e) => setNewJurisdiction(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                  />
                  <div className="flex items-center gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowNewDossierForm(false)}
                      className="px-3 py-2 text-xs text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-cyan-500/20 border border-cyan-400 text-xs font-medium text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
                    >
                      Iniciar Trámite ZK
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredDossiers.map((dossier) => {
                const isSealed = dossier.status === "SELLADO_QLDB";
                return (
                  <div
                    key={dossier.id}
                    className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3 text-xs font-mono">
                        <span className="text-cyan-400">
                          {dossier.id} · {dossier.domain}
                        </span>
                        <span
                          className={
                            isSealed
                              ? "text-emerald-400 font-semibold"
                              : dossier.status === "VERIFICACION_ZK"
                              ? "text-amber-300 font-semibold"
                              : "text-neutral-300"
                          }
                        >
                          {isSealed
                            ? "SELLADO QLDB"
                            : dossier.status === "VERIFICACION_ZK"
                            ? "VERIFICACIÓN ZK-SNARK"
                            : "EN TRÁMITE"}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-white">{dossier.title}</h3>
                      <p className="text-xs text-neutral-400">{dossier.jurisdiction}</p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-black/70 border border-white/10 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-400">Referencia Documental</span>
                        <span className="text-white">{dossier.referenceCode}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-400">Cuantía Auditada</span>
                        <span className="text-emerald-300 tabular-nums">
                          ${dossier.amountUsd.toLocaleString()} USD
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-neutral-400">Prueba ZK / Hash QLDB</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-cyan-300 truncate max-w-[180px]">
                            {dossier.zkProofHash}
                          </span>
                          <button
                            onClick={() => handleCopy(dossier.zkProofHash, dossier.id)}
                            className="text-neutral-400 hover:text-white cursor-pointer"
                            title="Copiar hash ZK"
                          >
                            {copiedKey === dossier.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono text-neutral-500">
                        Actualizado: {dossier.updatedAtUtc}
                      </span>
                      {!isSealed ? (
                        <button
                          onClick={() => handleSealDossier(dossier.id)}
                          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-950/40 hover:bg-emerald-500/20 border border-emerald-500/40 text-xs font-medium text-emerald-300 transition cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Sellar Prueba ZK en QLDB</span>
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Estado Final Inmutable</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: GESTIÓN HÍBRIDA TANGIBLE/CRIPTO & ECONOMÍA CIRCULAR / LABS I+D     */}
        {/* ========================================================================= */}
        {activeSubTab === "CONCILIACION" && (
          <section className="space-y-6">
            {/* HYBRID ASSET RECONCILIATION TABLE */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Conciliación Transaccional en Tiempo Real: Materias Primas & Criptoactivos
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Sincronización Rust gRPC entre bóvedas físicas, CockroachDB multirregión y Ledger QLDB
                  </p>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  Caché Redis Enterprise · Latencia 1.4ms
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400">
                      <th className="py-2.5 pr-4 font-medium">Activo Tangible</th>
                      <th className="py-2.5 pr-4 font-medium">Stock Físico</th>
                      <th className="py-2.5 pr-4 font-medium">Contraparte Cripto</th>
                      <th className="py-2.5 pr-4 font-medium">Balance On-Chain</th>
                      <th className="py-2.5 pr-4 font-medium">Valoración USD</th>
                      <th className="py-2.5 pr-4 font-medium">Desviación</th>
                      <th className="py-2.5 font-medium text-right">Acción QLDB</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {reconciliations.map((item) => {
                      const isOk = item.ledgerState === "CONCILIADO_QLDB";
                      return (
                        <tr key={item.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            <div className="text-white font-semibold font-sans">{item.physicalAsset}</div>
                            <div className="text-[11px] text-neutral-500">
                              {item.id} · Sync {item.lastSyncUtc}
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-cyan-300 tabular-nums">{item.tangibleQty}</td>
                          <td className="py-3 pr-4 text-neutral-300">{item.tokenInstrument}</td>
                          <td className="py-3 pr-4 text-neutral-300 tabular-nums">{item.onChainBalance}</td>
                          <td className="py-3 pr-4 text-white tabular-nums">
                            ${item.valuationUsd.toLocaleString()}
                          </td>
                          <td className="py-3 pr-4 tabular-nums">
                            <span className={item.driftPct === 0 ? "text-emerald-400" : "text-amber-400"}>
                              {item.driftPct.toFixed(2)}%
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            {isOk ? (
                              <span className="text-emerald-400 font-semibold">CONCILIADO</span>
                            ) : (
                              <button
                                onClick={() => handleReconcileLot(item.id)}
                                className="px-3 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 transition cursor-pointer"
                              >
                                Conciliar Ahora
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* CIRCULAR ECONOMY MASS BALANCE & R&D LABS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Balance de Masa & Economía Circular Industrial (%)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Flujos de reciclaje cerrado en planta EPF, recuperación de litio y catalizadores Nb-Ti
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setCircularRecoveryPct(Number((96.6 + Math.random() * 0.9).toFixed(1)));
                      playResonanceTone(740, 160);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-xs text-emerald-300 cursor-pointer"
                  >
                    Recalibrar Balance
                  </button>
                </div>

                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={INITIAL_MASS_BALANCE} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="stream" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 11 }} />
                      <YAxis stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 11 }} domain={[0, 105]} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0a0a0a",
                          borderColor: "rgba(52,211,153,0.3)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "#fff",
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Bar dataKey="recuperadoTon" name="Material Recuperado (%)" fill="#34d399" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="subproductoValorizadoTon" name="Subproducto Valorizado (%)" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-base font-semibold text-white flex items-center gap-2">
                    <FlaskConical className="w-4 h-4 text-cyan-400" />
                    <span>Monitoreo de Laboratorios I+D</span>
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Telemetría en línea de ensayos ASTM, pureza Nb-Ti y reciclaje de salmueras
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-4 rounded-lg bg-black/60 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-300 font-medium">Lixiviación Cerrada Li2CO3</span>
                      <span className="font-mono text-emerald-400 tabular-nums">{labPurityPct}% pureza</span>
                    </div>
                    <p className="text-neutral-400">
                      Reutilización de aguas industriales al 98.8% sin descarga de efluentes térmicos.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-black/60 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-300 font-medium">Regeneración Catalítica Nb-Ti 47/53</span>
                      <span className="font-mono text-cyan-300 tabular-nums">97.2% actividad</span>
                    </div>
                    <p className="text-neutral-400">
                      Ciclo de recuperación magnética tras cracking atérmico ΔT &lt; 0.02 K en Skid EPF.
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-black/60 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-300 font-medium">Espectrometría WebAssembly Client-Side</span>
                      <span className="font-mono text-amber-300 tabular-nums">SHA-384 Local</span>
                    </div>
                    <p className="text-neutral-400">
                      Firma criptográfica de curvas de ensayo en navegador antes del envío gRPC mTLS.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: FILTRO DE FRECUENCIA SOBERANO & ACTING AS A MIRROR                 */}
        {/* ========================================================================= */}
        {activeSubTab === "FILTRO_ESPEJO" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* FREQUENCY FILTER CONTROLS + LIVE CHART */}
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
                <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Filtro de Frecuencia Criptográfico & Ecos Efímeros
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Neutraliza el perfilado predictivo y procesa únicamente ecos transaccionales efímeros
                    </p>
                  </div>
                  <span className="text-xs font-mono text-cyan-400 tabular-nums">
                    Última purga RAM: {lastMirrorPurgeUtc}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 p-4 rounded-xl bg-black/60 border border-white/10">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-300">Tasa de Muestreo del Filtro</span>
                      <span className="font-mono text-cyan-400 font-semibold tabular-nums">
                        {frequencyHz} Hz
                      </span>
                    </div>
                    <input
                      type="range"
                      min={8}
                      max={256}
                      step={8}
                      value={frequencyHz}
                      onChange={(e) => setFrequencyHz(Number(e.target.value))}
                      className="w-full accent-cyan-400 cursor-pointer"
                    />
                    <p className="text-[11px] text-neutral-500">
                      Limita la ventana temporal expuesta al bus Kafka perimetral.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-neutral-300">Ofuscación Anti-Perfilado</span>
                      <span className="font-mono text-emerald-400 font-semibold tabular-nums">
                        {noiseEntropyPct}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={40}
                      max={100}
                      step={2}
                      value={noiseEntropyPct}
                      onChange={(e) => setNoiseEntropyPct(Number(e.target.value))}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                    <p className="text-[11px] text-neutral-500">
                      Reduce metadatos salientes a pruebas ZK estrictamente indispensables.
                    </p>
                  </div>
                </div>

                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mirrorSeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                      <defs>
                        <linearGradient id="mirrorEcoGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                        </linearGradient>
                        <linearGradient id="mirrorCleanGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#34d399" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="time" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10 }} />
                      <YAxis stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0a0a0a",
                          borderColor: "rgba(34,211,238,0.3)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "#fff",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="ecosEntrantes"
                        name="Ecos Efímeros Entrantes (pkt/s)"
                        stroke="#22d3ee"
                        fill="url(#mirrorEcoGrad)"
                      />
                      <Area
                        type="monotone"
                        dataKey="metadatosPurificados"
                        name="Pruebas ZK Emitidas (pkt/s)"
                        stroke="#34d399"
                        fill="url(#mirrorCleanGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* ACTING AS A MIRROR + EXPLICIT DATA-SHARING REVOCATION */}
              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
                <div className="border-b border-white/10 pb-4">
                  <h2 className="text-base font-semibold text-white">
                    Privacidad del Yo (Acting as a Mirror)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Modulación y revocación explícita del flujo de datos compartidos; cero persistencia de intenciones subjetivas
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Intenciones Subjetivas en DB</span>
                    <span className="text-emerald-400 font-semibold">0 BYTES PERSISTIDOS</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Buffer Volátil Rust RAM (Espejo)</span>
                    <span className="text-amber-300 tabular-nums">{ephemeralIntentKb} KB efímeros</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-400">Identidad Federada</span>
                    <span className="text-cyan-300">Keycloak OIDC + FIDO2 + ZK-SNARK</span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="text-xs font-medium text-neutral-300">
                    Control Explícito de Flujos Compartidos (Apache Kafka mTLS)
                  </div>
                  {streamPolicies.map((policy) => (
                    <div
                      key={policy.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        policy.allowed
                          ? "bg-black/60 border-white/10"
                          : "bg-red-950/20 border-red-500/30"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {policy.consumer}
                        </div>
                        <div className="text-[11px] font-mono text-neutral-400 truncate">
                          {policy.channel} · {policy.protocol}
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleStreamPolicy(policy.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold shrink-0 transition cursor-pointer ${
                          policy.allowed
                            ? "bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 hover:bg-red-950/40 hover:border-red-400 hover:text-red-300"
                            : "bg-red-950/50 border border-red-500/40 text-red-300 hover:bg-emerald-950/40 hover:border-emerald-400 hover:text-emerald-300"
                        }`}
                      >
                        {policy.allowed ? "ACTIVO · REVOCAR" : "REVOCADO · ACTIVAR"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: ORQUESTADOR DE CIERRE OPERATIVO, STACK & ROADMAP 5 FASES           */}
        {/* ========================================================================= */}
        {activeSubTab === "CIERRE_ARQUITECTURA" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* OPERATIONAL CLOSURE ORCHESTRATOR */}
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Orquestador de Cierre Operativo Auditado
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Protocolo determinista para refinerías EPF y despliegues críticos en Data Centers soberanos
                    </p>
                  </div>
                  <button
                    onClick={handleExecuteAuditedClosure}
                    disabled={isExecutingClosure}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <FileCheck2 className={`w-4 h-4 ${isExecutingClosure ? "animate-pulse" : ""}`} />
                    <span>
                      {isExecutingClosure ? "Sellando Cierre..." : "Ejecutar Cierre Auditado"}
                    </span>
                  </button>
                </div>

                {closureSealHash && (
                  <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-500/40 flex items-center justify-between text-xs font-mono">
                    <span className="text-emerald-300">Cierre Operacional Sellado en QLDB</span>
                    <span className="text-white font-semibold">{closureSealHash}</span>
                  </div>
                )}

                <div className="space-y-2.5">
                  {closureSteps.map((step) => (
                    <button
                      key={step.id}
                      onClick={() => handleToggleClosureStep(step.id)}
                      className={`w-full p-4 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-4 ${
                        step.verified
                          ? "bg-emerald-950/20 border-emerald-500/40"
                          : "bg-black/60 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-400">
                          <span className="text-cyan-400">{step.id}</span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {step.facility === "REFINERIA_EPF" ? "Refinería EPF" : "Data Center K8s"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{step.latencyMs} ms</span>
                        </div>
                        <div className="text-sm font-semibold text-white">{step.label}</div>
                        <p className="text-xs text-neutral-400">{step.detail}</p>
                      </div>
                      <span
                        className={`text-xs font-mono font-semibold shrink-0 mt-1 ${
                          step.verified ? "text-emerald-400" : "text-amber-400"
                        }`}
                      >
                        {step.verified ? "VERIFICADO" : "PENDIENTE"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* STACK TECNOLÓGICO & ARQUITECTURA KAFKA mTLS */}
              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-base font-semibold text-white">
                    Arquitectura & Stack Soberano
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Topología distribuida orientada a eventos con mTLS de extremo a extremo
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  {[
                    {
                      layer: "Frontend & Criptografía Client-Side",
                      tech: "Next.js 14 RSC · TailwindCSS · WebAssembly",
                      detail: "Cálculo local de pruebas y firma antes de abandonar el perímetro del operador.",
                    },
                    {
                      layer: "Backend & Orquestación gRPC",
                      tech: "Rust (Actix-web + Tokio Async Runtime)",
                      detail: "Microservicios desacoplados para aduanas, cripto, activos físicos y ambiental.",
                    },
                    {
                      layer: "Persistencia & Ledger Inmutable",
                      tech: "CockroachDB Multirregión · QLDB · Redis Enterprise",
                      detail: "Almacena únicamente pruebas criptográficas finales sin intenciones subjetivas.",
                    },
                    {
                      layer: "Identidad Zero-Knowledge",
                      tech: "Keycloak OIDC · ZK-SNARKs · WebAuthn/FIDO2",
                      detail: "Autenticación soberana sin exposición de identidad ni perfilado predictivo.",
                    },
                    {
                      layer: "Despliegue & Event Mesh",
                      tech: "Kubernetes Multicloud Híbrido · Apache Kafka mTLS",
                      detail: "Centros de datos soberanos perimetrales bajo políticas estrictas Zero-Trust.",
                    },
                  ].map((row) => (
                    <div key={row.layer} className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1">
                      <div className="font-semibold text-white">{row.layer}</div>
                      <div className="font-mono text-cyan-300 text-[11px]">{row.tech}</div>
                      <p className="text-neutral-400 leading-relaxed">{row.detail}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ROADMAP ESTRATÉGICO DE 5 FASES */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Roadmap de Implementación & Calibración (5 Fases)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Seleccione una fase para inspeccionar su alcance técnico y avance operativo
                  </p>
                </div>
                <span className="text-xs font-mono text-cyan-400">
                  Fase Enfoque Actual: Fase {activePhase}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {ROADMAP_PHASES.map((item) => {
                  const isSelected = activePhase === item.phase;
                  return (
                    <button
                      key={item.phase}
                      onClick={() => setActivePhase(item.phase)}
                      className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between space-y-3 ${
                        isSelected
                          ? "bg-cyan-950/30 border-cyan-400/60"
                          : "bg-black/60 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-cyan-400 font-semibold">FASE {item.phase}</span>
                          <span className="text-emerald-400">{item.progress}%</span>
                        </div>
                        <div className="text-xs font-semibold text-white leading-snug">
                          {item.title}
                        </div>
                        <p className="text-[11px] text-neutral-400 leading-relaxed">{item.desc}</p>
                      </div>

                      <div className="space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-neutral-900 overflow-hidden">
                          <div
                            className="h-full bg-cyan-400"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500">{item.status}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
