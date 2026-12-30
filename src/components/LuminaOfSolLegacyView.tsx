import React, { useState, useEffect, useMemo } from "react";
import {
  Layers,
  Key,
  Users,
  Globe2,
  Server,
  FileCheck2,
  RefreshCw,
  Download,
  Volume2,
  EyeOff,
  CheckCircle2,
  Plus,
  Copy,
  Check,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { playResonanceTone } from "../utils/audio";

type LegacySubTab =
  | "KYC_AML_IA"
  | "TOKENIZACION_RWA"
  | "GOBERNANZA_DAO"
  | "ARQUITECTURA_ROADMAP";

interface KycDocumentRecord {
  id: string;
  entityName: string;
  docType: string;
  jurisdiction: string;
  aiConfidencePct: number;
  amlStatus: "CLEAR_VERIFIED" | "REVIEW_PENDING";
  zkpProofId: string;
  webAuthnVerified: boolean;
  piiSegregated: boolean;
  updatedAtUtc: string;
}

interface RwaTokenAsset {
  id: string;
  symbol: string;
  underlyingAsset: string;
  custodyLocation: string;
  oracleNodes: string;
  oracleDeviationPct: number;
  mintedSupply: string;
  valuationUsd: number;
  standard: "ERC-1400" | "SPL-RWA";
  ledgerStatus: "AUDITADO_INMUTABLE" | "PENDIENTE_ORACULO";
  blockHash: string;
}

interface SuccessionShard {
  id: string;
  custodian: string;
  role: string;
  method: string;
  active: boolean;
  lastHeartbeatUtc: string;
}

interface DaoProposal {
  id: string;
  title: string;
  category: "SUCESION_HEREDITARIA" | "CONTRATO_RWA" | "DESPLIEGUE_MULTIREGION";
  votesFor: number;
  votesAgainst: number;
  quorumRequired: number;
  status: "APROBADA" | "EN_VOTACION";
  userVoted?: "FOR" | "AGAINST";
}

interface LedgerAuditEntry {
  id: string;
  timestampUtc: string;
  eventType: string;
  goService: string;
  txHash: string;
  region: string;
}

interface RegionCluster {
  code: string;
  name: string;
  k8sNodes: number;
  goGoroutines: number;
  cockroachLagMs: number;
  status: "ONLINE" | "FAILOVER_STANDBY";
}

const INITIAL_KYC_DOCS: KycDocumentRecord[] = [
  {
    id: "KYC-8801",
    entityName: "Fideicomiso Patrimonial Bóveda 1 (Unipersonal)",
    docType: "Escritura Fiduciaria & NIT 1042422227-1",
    jurisdiction: "Colombia · Decisión 486 CAN",
    aiConfidencePct: 99.7,
    amlStatus: "CLEAR_VERIFIED",
    zkpProofId: "zkp:fido2:88a1e4c920d17b",
    webAuthnVerified: true,
    piiSegregated: true,
    updatedAtUtc: "14:41:12 UTC",
  },
  {
    id: "KYC-8802",
    entityName: "Consorcio Andino — Lote Litio Salmuera LCE",
    docType: "Certificado de Origen + Licencia Exportación",
    jurisdiction: "CAN / Pacífico · HS 2836.91",
    aiConfidencePct: 99.2,
    amlStatus: "CLEAR_VERIFIED",
    zkpProofId: "zkp:fido2:19c3b7a455e82f",
    webAuthnVerified: true,
    piiSegregated: true,
    updatedAtUtc: "14:44:05 UTC",
  },
  {
    id: "KYC-8803",
    entityName: "Operador Off-Take Crudo 32.4° API",
    docType: "Estados Financieros & Debida Diligencia AML",
    jurisdiction: "Internacional · Suiza / EE.UU.",
    aiConfidencePct: 96.4,
    amlStatus: "REVIEW_PENDING",
    zkpProofId: "zkp:pending-ai-seal",
    webAuthnVerified: false,
    piiSegregated: true,
    updatedAtUtc: "14:52:19 UTC",
  },
];

const INITIAL_RWA_ASSETS: RwaTokenAsset[] = [
  {
    id: "RWA-XAU",
    symbol: "xAU-Lumina",
    underlyingAsset: "Oro Físico 999.9 Good Delivery (1,200 oz)",
    custodyLocation: "Bóveda Certificada LBMA 1:1",
    oracleNodes: "3 / 3 Oráculos Consenso",
    oracleDeviationPct: 0.0,
    mintedSupply: "1,200.00 xAU",
    valuationUsd: 3180000,
    standard: "ERC-1400",
    ledgerStatus: "AUDITADO_INMUTABLE",
    blockHash: "0x8f41c09e2a7b...d144",
  },
  {
    id: "RWA-OIL",
    symbol: "$OIL-EPF",
    underlyingAsset: "Crudo Acondicionado 32.4° API (42,500 bbl)",
    custodyLocation: "Skid EPF Cuenca Magdalena",
    oracleNodes: "3 / 3 Oráculos ASTM",
    oracleDeviationPct: 0.0,
    mintedSupply: "42,500.00 $OIL",
    valuationUsd: 3315000,
    standard: "SPL-RWA",
    ledgerStatus: "AUDITADO_INMUTABLE",
    blockHash: "0x3c91a40b8e2f...9a02",
  },
  {
    id: "RWA-LCE",
    symbol: "$LCE-RWA",
    underlyingAsset: "Carbonato de Litio Grado Batería 99.4% (185 TM)",
    custodyLocation: "Almacén Soberano Zona Franca",
    oracleNodes: "3 / 3 Oráculos Espectrales",
    oracleDeviationPct: 0.0,
    mintedSupply: "185,000.00 kg-LCE",
    valuationUsd: 2590000,
    standard: "ERC-1400",
    ledgerStatus: "AUDITADO_INMUTABLE",
    blockHash: "0x72b9e11d04c8...3e55",
  },
  {
    id: "RWA-EMR",
    symbol: "$EMR-NI43",
    underlyingAsset: "Esmeraldas Colombianas Grado Gemológico (14,800 cts)",
    custodyLocation: "Bóveda 1 Familiar Segregada",
    oracleNodes: "2 / 3 Oráculos Activos",
    oracleDeviationPct: 0.04,
    mintedSupply: "14,800.00 cts-RWA",
    valuationUsd: 4440000,
    standard: "ERC-1400",
    ledgerStatus: "PENDIENTE_ORACULO",
    blockHash: "0xpending-oracle-3of3",
  },
];

const INITIAL_SHARDS: SuccessionShard[] = [
  {
    id: "SHARD-01",
    custodian: "Titular Soberana — Jhoana Cabana",
    role: "Autoridad Fundadora (NIT 1042422227-1)",
    method: "WebAuthn FIDO2 + Firma ZKP",
    active: true,
    lastHeartbeatUtc: "14:56:00 UTC",
  },
  {
    id: "SHARD-02",
    custodian: "Hardware HSM — Bóveda 1 Familiar",
    role: "Custodia Fría Hereditaria Primaria",
    method: "Llave Física Air-Gapped",
    active: true,
    lastHeartbeatUtc: "14:55:42 UTC",
  },
  {
    id: "SHARD-03",
    custodian: "Fiduciario Legal Internacional",
    role: "Ejecución Sucesoria & Cumplimiento CAN 486",
    method: "Multisig Institucional + ZKP",
    active: true,
    lastHeartbeatUtc: "14:50:18 UTC",
  },
  {
    id: "SHARD-04",
    custodian: "Enclave Go Consensus Guard",
    role: "Verificador de Inactividad Temporal (Dead-Man)",
    method: "AWS Nitro + Kubernetes Cron",
    active: true,
    lastHeartbeatUtc: "14:56:10 UTC",
  },
  {
    id: "SHARD-05",
    custodian: "Respaldo Geográfico Zúrich / Frankfurt",
    role: "Fragmento de Recuperación ante Desastres",
    method: "Shamir SSS Offline",
    active: false,
    lastHeartbeatUtc: "12:00:00 UTC",
  },
];

const INITIAL_PROPOSALS: DaoProposal[] = [
  {
    id: "DAO-PROP-14",
    title: "Renovación Automática de Contrato Off-Take Litio & Oro LBMA Q1-2027",
    category: "CONTRATO_RWA",
    votesFor: 4,
    votesAgainst: 0,
    quorumRequired: 3,
    status: "APROBADA",
  },
  {
    id: "DAO-PROP-15",
    title: "Regla de Sucesión Hereditaria: Timelock de 180 días y Custodia Fiduciaria",
    category: "SUCESION_HEREDITARIA",
    votesFor: 2,
    votesAgainst: 0,
    quorumRequired: 3,
    status: "EN_VOTACION",
  },
  {
    id: "DAO-PROP-16",
    title: "Expansión de Clúster CockroachDB + K8s a Región AWS ap-southeast-1",
    category: "DESPLIEGUE_MULTIREGION",
    votesFor: 2,
    votesAgainst: 1,
    quorumRequired: 3,
    status: "EN_VOTACION",
  },
];

const INITIAL_REGIONS: RegionCluster[] = [
  {
    code: "us-east-1",
    name: "AWS N. Virginia (Primaria)",
    k8sNodes: 12,
    goGoroutines: 4280,
    cockroachLagMs: 1.4,
    status: "ONLINE",
  },
  {
    code: "eu-central-1",
    name: "AWS Frankfurt (Réplica UE)",
    k8sNodes: 8,
    goGoroutines: 2910,
    cockroachLagMs: 4.8,
    status: "ONLINE",
  },
  {
    code: "sa-east-1",
    name: "AWS São Paulo (LatAm Soberana)",
    k8sNodes: 8,
    goGoroutines: 3140,
    cockroachLagMs: 3.2,
    status: "ONLINE",
  },
];

const LEGACY_ROADMAP = [
  {
    step: 1,
    title: "Base de Cumplimiento Legal y Licencias Regulatorias",
    desc: "Estructuración jurídica internacional, protección Decisión 486 CAN y segregación patrimonial.",
    progress: 100,
    state: "COMPLETADO",
  },
  {
    step: 2,
    title: "Núcleo de IA para Validación Documental (KYC/AML)",
    desc: "Extracción inteligente automatizada y emisión de pruebas ZKP sin almacenar PII en el libro mayor.",
    progress: 100,
    state: "COMPLETADO",
  },
  {
    step: 3,
    title: "Protocolo de Tokenización RWA con Auditoría de Oráculos",
    desc: "Acuñación ERC-1400/SPL condicionada a consenso 3/3 de oráculos físicos y libro mayor inmutable.",
    progress: 94,
    state: "ACTIVO",
  },
  {
    step: 4,
    title: "Gobernanza DAO y Sucesión Hereditaria",
    desc: "Gestión compartida de claves Shamir (3 de 5) y ejecución autónoma de continuidad institucional.",
    progress: 88,
    state: "ACTIVO",
  },
  {
    step: 5,
    title: "Despliegue Global AWS Multi-Región con Redundancia",
    desc: "Kubernetes inmutable, microservicios concurrentes en Go y CockroachDB + PostgreSQL cifrado.",
    progress: 82,
    state: "DESPLIEGUE",
  },
];

const randomHex = (len: number) => {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < len; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
};

const generateInitialEdaSeries = () => {
  const now = Date.now();
  return Array.from({ length: 14 }, (_, idx) => {
    const t = new Date(now - (13 - idx) * 2000).toISOString().substring(11, 19);
    const eventsPerSec = Math.round(1450 + Math.sin(idx * 0.5) * 180 + Math.random() * 90);
    return {
      time: t,
      eventsPerSec,
      mirrorZeroPersistencePct: 100,
      goLatencyMs: Number((1.6 + Math.cos(idx * 0.4) * 0.25 + Math.random() * 0.15).toFixed(2)),
    };
  });
};

export const LuminaOfSolLegacyView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<LegacySubTab>("KYC_AML_IA");
  const [kycDocs, setKycDocs] = useState<KycDocumentRecord[]>(INITIAL_KYC_DOCS);
  const [rwaAssets, setRwaAssets] = useState<RwaTokenAsset[]>(INITIAL_RWA_ASSETS);
  const [shards, setShards] = useState<SuccessionShard[]>(INITIAL_SHARDS);
  const [proposals, setProposals] = useState<DaoProposal[]>(INITIAL_PROPOSALS);
  const [regions, setRegions] = useState<RegionCluster[]>(INITIAL_REGIONS);
  const [edaSeries, setEdaSeries] = useState(generateInitialEdaSeries);
  const [auditEntries, setAuditEntries] = useState<LedgerAuditEntry[]>([
    {
      id: "LED-901",
      timestampUtc: "14:55:12 UTC",
      eventType: "RWA_ORACLE_SYNC",
      goService: "go-rwa-tokenizer",
      txHash: "0x8f41c09e2a7b4410d144",
      region: "us-east-1",
    },
    {
      id: "LED-900",
      timestampUtc: "14:52:04 UTC",
      eventType: "ZKP_KYC_ATTESTATION",
      goService: "go-compliance-ai",
      txHash: "0x19c3b7a455e82f990c11",
      region: "eu-central-1",
    },
    {
      id: "LED-899",
      timestampUtc: "14:48:39 UTC",
      eventType: "MIRROR_RAM_PURGE",
      goService: "go-mirror-privacy",
      txHash: "0x44a209bc17f08e12aa03",
      region: "sa-east-1",
    },
  ]);

  // Mirror & Infra Controls
  const [ephemeralMirrorBytes, setEphemeralMirrorBytes] = useState<number>(36);
  const [isPurgingMirror, setIsPurgingMirror] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [successionSimulated, setSuccessionSimulated] = useState<boolean>(false);
  const [selectedRoadmapStep, setSelectedRoadmapStep] = useState<number>(3);

  // New KYC Form State
  const [showNewKycForm, setShowNewKycForm] = useState<boolean>(false);
  const [newEntityName, setNewEntityName] = useState<string>("");
  const [newDocType, setNewDocType] = useState<string>("");
  const [newJurisdiction, setNewJurisdiction] = useState<string>("");

  // Live EDA + Go Microservice telemetry loop
  useEffect(() => {
    const interval = setInterval(() => {
      const t = new Date().toISOString().substring(11, 19);
      const eventsPerSec = Math.round(1420 + Math.random() * 260);
      const goLatencyMs = Number((1.45 + Math.random() * 0.45).toFixed(2));

      setEdaSeries((prev) => [
        ...prev.slice(1),
        {
          time: t,
          eventsPerSec,
          mirrorZeroPersistencePct: 100,
          goLatencyMs,
        },
      ]);

      setEphemeralMirrorBytes((prev) => (prev > 160 ? 8 : prev + Math.floor(Math.random() * 18)));

      setRegions((prev) =>
        prev.map((reg) => ({
          ...reg,
          goGoroutines:
            reg.status === "ONLINE"
              ? Math.max(1200, reg.goGoroutines + Math.round((Math.random() - 0.5) * 90))
              : 0,
        }))
      );
    }, 2300);

    return () => clearInterval(interval);
  }, []);

  const stats = useMemo(() => {
    const clearKyc = kycDocs.filter((d) => d.amlStatus === "CLEAR_VERIFIED").length;
    const totalRwaUsd = rwaAssets.reduce((acc, a) => acc + a.valuationUsd, 0);
    const auditedRwa = rwaAssets.filter((a) => a.ledgerStatus === "AUDITADO_INMUTABLE").length;
    const activeShards = shards.filter((s) => s.active).length;
    const onlineRegions = regions.filter((r) => r.status === "ONLINE").length;
    return {
      clearKyc,
      totalKyc: kycDocs.length,
      totalRwaUsd,
      auditedRwa,
      totalRwa: rwaAssets.length,
      activeShards,
      totalShards: shards.length,
      onlineRegions,
      totalRegions: regions.length,
    };
  }, [kycDocs, rwaAssets, shards, regions]);

  const appendAuditEntry = (eventType: string, goService: string, region = "us-east-1") => {
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setAuditEntries((prev) => [
      {
        id: `LED-${Math.floor(905 + Math.random() * 90)}`,
        timestampUtc: nowUtc,
        eventType,
        goService,
        txHash: `0x${randomHex(20)}`,
        region,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const handleValidateKycWithAi = (id: string) => {
    playResonanceTone(780, 180);
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setKycDocs((prev) =>
      prev.map((d) =>
        d.id === id
          ? {
              ...d,
              aiConfidencePct: 99.5,
              amlStatus: "CLEAR_VERIFIED",
              zkpProofId: `zkp:fido2:${randomHex(14)}`,
              webAuthnVerified: true,
              updatedAtUtc: nowUtc,
            }
          : d
      )
    );
    appendAuditEntry("ZKP_KYC_ATTESTATION", "go-compliance-ai", "eu-central-1");
  };

  const handleSubmitNewKyc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntityName.trim() || !newDocType.trim()) return;
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    const created: KycDocumentRecord = {
      id: `KYC-${Math.floor(8810 + Math.random() * 180)}`,
      entityName: newEntityName.trim(),
      docType: newDocType.trim(),
      jurisdiction: newJurisdiction.trim() || "Internacional · Segregación Estricta",
      aiConfidencePct: 98.9,
      amlStatus: "CLEAR_VERIFIED",
      zkpProofId: `zkp:fido2:${randomHex(14)}`,
      webAuthnVerified: true,
      piiSegregated: true,
      updatedAtUtc: nowUtc,
    };
    setKycDocs((prev) => [created, ...prev]);
    setNewEntityName("");
    setNewDocType("");
    setNewJurisdiction("");
    setShowNewKycForm(false);
    appendAuditEntry("AI_DOCUMENT_VERIFIED", "go-compliance-ai", "us-east-1");
    playResonanceTone(860, 200);
  };

  const handleAuditRwaOracle = (id: string) => {
    playResonanceTone(840, 200);
    setRwaAssets((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              oracleNodes: "3 / 3 Oráculos Consenso",
              oracleDeviationPct: 0.0,
              ledgerStatus: "AUDITADO_INMUTABLE",
              blockHash: `0x${randomHex(12)}...${randomHex(4)}`,
            }
          : a
      )
    );
    appendAuditEntry("RWA_ORACLE_MINT_AUDIT", "go-rwa-tokenizer", "us-east-1");
  };

  const handleToggleShard = (id: string) => {
    playResonanceTone(620, 140);
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setShards((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, active: !s.active, lastHeartbeatUtc: nowUtc } : s
      )
    );
  };

  const handleVoteProposal = (id: string, vote: "FOR" | "AGAINST") => {
    playResonanceTone(760, 160);
    setProposals((prev) =>
      prev.map((p) => {
        if (p.id !== id || p.userVoted) return p;
        const nextFor = vote === "FOR" ? p.votesFor + 1 : p.votesFor;
        const nextAgainst = vote === "AGAINST" ? p.votesAgainst + 1 : p.votesAgainst;
        return {
          ...p,
          votesFor: nextFor,
          votesAgainst: nextAgainst,
          status: nextFor >= p.quorumRequired ? "APROBADA" : p.status,
          userVoted: vote,
        };
      })
    );
    appendAuditEntry("DAO_ZKP_VOTE_COMMIT", "go-dao-governance", "sa-east-1");
  };

  const handleSimulateSuccession = () => {
    if (stats.activeShards < 3) {
      playResonanceTone(280, 220);
      return;
    }
    setSuccessionSimulated((prev) => !prev);
    appendAuditEntry("HEREDITARY_QUORUM_CHECK_3OF5", "go-legacy-vault", "eu-central-1");
    playResonanceTone(900, 220);
  };

  const handleSimulateMultiRegionFailover = () => {
    playResonanceTone(520, 180);
    setRegions((prev) => {
      const hasStandby = prev.some((r) => r.status === "FAILOVER_STANDBY");
      if (hasStandby) {
        return prev.map((r) => ({ ...r, status: "ONLINE", goGoroutines: 3400 }));
      }
      return prev.map((r) =>
        r.code === "eu-central-1"
          ? { ...r, status: "FAILOVER_STANDBY", goGoroutines: 0 }
          : { ...r, goGoroutines: r.goGoroutines + 1450 }
      );
    });
    appendAuditEntry("AWS_K8S_MULTIREGION_FAILOVER", "go-mesh-router", "sa-east-1");
  };

  const handlePurgeMirror = () => {
    setIsPurgingMirror(true);
    playResonanceTone(460, 150);
    setTimeout(() => {
      setEphemeralMirrorBytes(0);
      setIsPurgingMirror(false);
      appendAuditEntry("MIRROR_RAM_PURGE", "go-mirror-privacy", "us-east-1");
      playResonanceTone(920, 200);
    }, 450);
  };

  const handleExportLegacyManifest = () => {
    const manifest = {
      project: "LuminaOfSol Legacy Infrastructure",
      exportedAtUtc: new Date().toISOString(),
      stack: {
        frontend: "Next.js 14 TypeScript Sovereign Access",
        backend: "Go (Golang) Concurrent Microservices",
        database: "PostgreSQL Encrypted at Rest + CockroachDB Distributed",
        auth: "Decentralized IdP (ZKP + WebAuthn)",
        deployment: "Immutable Kubernetes on AWS Multi-Region",
      },
      kycCompliance: kycDocs,
      rwaAssets,
      daoQuorum: { activeShards: stats.activeShards, threshold: 3 },
      regions,
      auditLedger: auditEntries,
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LuminaOfSol_Legacy_Manifest_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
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
    const text = `Infraestructura LuminaOfSol Legacy. Validación documental con inteligencia artificial y pruebas ZKP: ${stats.clearKyc} de ${stats.totalKyc} expedientes verificados. Activos del mundo real tokenizados y auditados por oráculos por ${(stats.totalRwaUsd / 1000000).toFixed(2)} millones de dólares. Quórum de sucesión hereditaria activo con ${stats.activeShards} de 5 fragmentos Shamir sobre ${stats.onlineRegions} regiones de Kubernetes en AWS y microservicios en Go.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-CO";
    utterance.rate = 1.02;
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1600);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* TOP EXECUTIVE HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400">
              <span>LuminaOfSol Legacy Infrastructure</span>
              <span aria-hidden="true">·</span>
              <span>Go Concurrent Microservices</span>
              <span aria-hidden="true">·</span>
              <span>AWS K8s Multi-Región + CockroachDB</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Tokenización RWA, Gobernanza Autónoma & Continuidad de Legado
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Arquitectura orientada a eventos (EDA) con segregación estricta de datos, validación documental por IA, gobernanza DAO hereditaria y privacidad ética Acting as a Mirror.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleSpeakSummary}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                isSpeaking
                  ? "bg-amber-500/20 border-amber-400 text-amber-300"
                  : "bg-neutral-900 border-white/15 text-neutral-300 hover:text-white hover:border-white/30"
              }`}
            >
              <Volume2 className="w-4 h-4" />
              <span>{isSpeaking ? "Detener Audio" : "Resumen Legado"}</span>
            </button>

            <button
              onClick={handlePurgeMirror}
              disabled={isPurgingMirror}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isPurgingMirror ? "animate-spin" : ""}`} />
              <span>{isPurgingMirror ? "Purgando..." : "Purgar Mirror RAM"}</span>
            </button>

            <button
              onClick={handleSimulateMultiRegionFailover}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer"
            >
              <Globe2 className="w-4 h-4" />
              <span>Simular Failover AWS</span>
            </button>

            <button
              onClick={handleExportLegacyManifest}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-950/30 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Manifiesto</span>
            </button>
          </div>
        </header>

        {/* PRIMARY KPI SUMMARY */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Validación IA KYC/AML + ZKP</span>
              <FileCheck2 className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {stats.clearKyc} / {stats.totalKyc}
            </div>
            <p className="text-xs text-emerald-400 font-mono">
              Segregación PII activa · WebAuthn
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Activos RWA Tokenizados</span>
              <Layers className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              ${(stats.totalRwaUsd / 1000000).toFixed(2)}M USD
            </div>
            <p className="text-xs text-neutral-400 font-mono tabular-nums">
              {stats.auditedRwa}/{stats.totalRwa} lotes validados por oráculos
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Custodia Hereditaria (Shamir 3/5)</span>
              <Key className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {stats.activeShards} / {stats.totalShards}
            </div>
            <p className="text-xs text-emerald-400 font-mono">
              {stats.activeShards >= 3 ? "Quórum sucesorio listo" : "Quórum insuficiente"}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Clústeres AWS Multi-Región (Go)</span>
              <Globe2 className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {stats.onlineRegions} / {stats.totalRegions}
            </div>
            <p className="text-xs text-cyan-300 font-mono tabular-nums">
              Buffer Mirror RAM: {ephemeralMirrorBytes} KB
            </p>
          </div>
        </section>

        {/* SUB-NAVIGATION */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-neutral-950 border border-white/10">
          {[
            { id: "KYC_AML_IA" as const, label: "1. IA Documental & KYC/AML", icon: FileCheck2 },
            { id: "TOKENIZACION_RWA" as const, label: "2. Tokenización RWA & Ledger", icon: Layers },
            { id: "GOBERNANZA_DAO" as const, label: "3. DAO, Sucesión & Mirror", icon: Users },
            { id: "ARQUITECTURA_ROADMAP" as const, label: "4. AWS Multi-Región & Roadmap", icon: Server },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-amber-950/60 text-amber-300 border border-amber-400/50"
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
        {/* TAB 1: IA PARA VALIDACIÓN DOCUMENTAL & CUMPLIMIENTO KYC/AML (ZKP)         */}
        {/* ========================================================================= */}
        {activeTab === "KYC_AML_IA" && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Núcleo de IA Documental & Cumplimiento Regulatorio Automatizado
                </h2>
                <p className="text-xs text-neutral-400">
                  Validación KYC/AML con segregación estricta de PII y emisión de pruebas ZKP + WebAuthn
                </p>
              </div>

              <button
                onClick={() => setShowNewKycForm((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-950/30 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Evaluar Documento con IA</span>
              </button>
            </div>

            {showNewKycForm && (
              <form
                onSubmit={handleSubmitNewKyc}
                className="p-5 rounded-xl bg-neutral-950 border border-amber-500/40 space-y-4"
              >
                <div className="text-xs font-semibold text-amber-300">
                  Evaluación Automatizada KYC/AML (Cero PII almacenado en Libro Mayor)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Entidad o Contraparte"
                    value={newEntityName}
                    onChange={(e) => setNewEntityName(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Tipo de Documento (ej. Escritura / Off-Take)"
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="text"
                    placeholder="Jurisdicción (ej. CAN / Suiza / EE.UU.)"
                    value={newJurisdiction}
                    onChange={(e) => setNewJurisdiction(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowNewKycForm(false)}
                    className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-amber-500/20 border border-amber-400 text-xs font-medium text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                  >
                    Validar IA + Emitir ZKP
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {kycDocs.map((doc) => {
                const isClear = doc.amlStatus === "CLEAR_VERIFIED";
                return (
                  <div
                    key={doc.id}
                    className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-amber-400">{doc.id}</span>
                        <span className={isClear ? "text-emerald-400 font-semibold" : "text-amber-300 font-semibold"}>
                          {isClear ? "VERIFICADO ZKP" : "REVISIÓN IA"}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white">{doc.entityName}</h3>
                      <p className="text-xs text-neutral-400">{doc.docType}</p>
                      <p className="text-[11px] font-mono text-neutral-500">{doc.jurisdiction}</p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-black/70 border border-white/10 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-400">Confianza Motor IA</span>
                        <span className="text-cyan-300 tabular-nums">{doc.aiConfidencePct}%</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-neutral-400">Segregación Datos (PII)</span>
                        <span className="text-emerald-400">AISLADO CIFRADO</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-neutral-400">Prueba ZKP</span>
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-neutral-200 truncate max-w-[140px]">
                            {doc.zkpProofId}
                          </span>
                          <button
                            onClick={() => handleCopy(doc.zkpProofId, doc.id)}
                            className="text-neutral-400 hover:text-white cursor-pointer"
                            title="Copiar prueba ZKP"
                          >
                            {copiedId === doc.id ? (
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
                        {doc.updatedAtUtc}
                      </span>
                      {!isClear ? (
                        <button
                          onClick={() => handleValidateKycWithAi(doc.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-500/20 border border-emerald-500/40 text-xs font-medium text-emerald-300 transition cursor-pointer"
                        >
                          Sellar IA + WebAuthn
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>AML Clear</span>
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
        {/* TAB 2: TOKENIZACIÓN RWA CON ORÁCULOS & LIBRO MAYOR DISTRIBUIDO            */}
        {/* ========================================================================= */}
        {activeTab === "TOKENIZACION_RWA" && (
          <section className="space-y-6">
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Activos del Mundo Real (RWA) Validados por Oráculos
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Contratos inteligentes auditados con respaldo físico 1:1 en bóvedas certificadas
                  </p>
                </div>
                <span className="text-xs font-mono text-amber-400">
                  Microservicio Go: go-rwa-tokenizer
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400">
                      <th className="py-2.5 pr-4 font-medium">Token / Estándar</th>
                      <th className="py-2.5 pr-4 font-medium">Activo Subyacente & Custodia</th>
                      <th className="py-2.5 pr-4 font-medium">Consenso Oráculos</th>
                      <th className="py-2.5 pr-4 font-medium">Suministro Acuñado</th>
                      <th className="py-2.5 pr-4 font-medium">Valoración USD</th>
                      <th className="py-2.5 font-medium text-right">Auditoría Ledger</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {rwaAssets.map((asset) => {
                      const isAudited = asset.ledgerStatus === "AUDITADO_INMUTABLE";
                      return (
                        <tr key={asset.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            <div className="text-amber-300 font-semibold">{asset.symbol}</div>
                            <div className="text-[11px] text-neutral-500">{asset.standard}</div>
                          </td>
                          <td className="py-3 pr-4 font-sans">
                            <div className="text-white font-medium">{asset.underlyingAsset}</div>
                            <div className="text-[11px] text-neutral-400">{asset.custodyLocation}</div>
                          </td>
                          <td className="py-3 pr-4">
                            <div className={isAudited ? "text-emerald-400" : "text-amber-300"}>
                              {asset.oracleNodes}
                            </div>
                            <div className="text-[11px] text-neutral-500 tabular-nums">
                              Desviación: {asset.oracleDeviationPct.toFixed(2)}%
                            </div>
                          </td>
                          <td className="py-3 pr-4 text-cyan-300 tabular-nums">{asset.mintedSupply}</td>
                          <td className="py-3 pr-4 text-white tabular-nums">
                            ${asset.valuationUsd.toLocaleString()}
                          </td>
                          <td className="py-3 text-right">
                            {isAudited ? (
                              <span className="text-emerald-400">
                                INMUTABLE ({asset.blockHash})
                              </span>
                            ) : (
                              <button
                                onClick={() => handleAuditRwaOracle(asset.id)}
                                className="px-3 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 transition cursor-pointer"
                              >
                                Validar Oráculo 3/3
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

            {/* IMMUTABLE DISTRIBUTED LEDGER AUDIT LOG */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Libro Mayor Distribuido de Auditoría Inmutable
                </h2>
                <p className="text-xs text-neutral-400">
                  Registro de eventos EDA firmados criptográficamente sin exposición de datos sensibles
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400">
                      <th className="py-2 pr-4 font-medium">ID</th>
                      <th className="py-2 pr-4 font-medium">Hora UTC</th>
                      <th className="py-2 pr-4 font-medium">Evento EDA</th>
                      <th className="py-2 pr-4 font-medium">Servicio Go</th>
                      <th className="py-2 pr-4 font-medium">Región AWS</th>
                      <th className="py-2 font-medium text-right">Hash Inmutable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {auditEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-white/[0.02]">
                        <td className="py-2.5 pr-4 text-neutral-400">{entry.id}</td>
                        <td className="py-2.5 pr-4 text-neutral-300 tabular-nums">{entry.timestampUtc}</td>
                        <td className="py-2.5 pr-4 text-cyan-300">{entry.eventType}</td>
                        <td className="py-2.5 pr-4 text-neutral-300">{entry.goService}</td>
                        <td className="py-2.5 pr-4 text-emerald-400">{entry.region}</td>
                        <td className="py-2.5 text-right text-neutral-400">{entry.txHash}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: GOBERNANZA DAO, SUCESIÓN HEREDITARIA & ACTING AS A MIRROR          */}
        {/* ========================================================================= */}
        {activeTab === "GOBERNANZA_DAO" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* SHAMIR KEY SHARDS FOR HEREDITARY CONTINUITY */}
              <div className="lg:col-span-6 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Custodia Compartida & Sucesión Hereditaria (3 de 5)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Gestión distribuida de fragmentos Shamir para garantizar la continuidad del legado
                    </p>
                  </div>
                  <button
                    onClick={handleSimulateSuccession}
                    className="px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-xs font-medium text-emerald-300 cursor-pointer shrink-0"
                  >
                    {successionSimulated ? "Protocolo Listo (3/5)" : "Verificar Quórum Sucesorio"}
                  </button>
                </div>

                {successionSimulated && (
                  <div className="p-3.5 rounded-lg bg-emerald-950/30 border border-emerald-500/40 text-xs text-emerald-200">
                    Quórum sucesorio verificado ({stats.activeShards}/5 fragmentos activos). La transferencia de gobernanza hereditaria puede ejecutarse de forma determinista y sin intermediarios bancarios.
                  </div>
                )}

                <div className="space-y-2.5">
                  {shards.map((shard) => (
                    <div
                      key={shard.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                        shard.active
                          ? "bg-black/60 border-white/10"
                          : "bg-neutral-900/40 border-white/5 opacity-75"
                      }`}
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {shard.custodian}
                        </div>
                        <div className="text-[11px] text-neutral-400 truncate">
                          {shard.role} · {shard.method}
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500">
                          Último latido: {shard.lastHeartbeatUtc}
                        </div>
                      </div>
                      <button
                        onClick={() => handleToggleShard(shard.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-semibold shrink-0 cursor-pointer ${
                          shard.active
                            ? "bg-emerald-950/40 border border-emerald-500/40 text-emerald-300"
                            : "bg-neutral-900 border border-white/15 text-neutral-400"
                        }`}
                      >
                        {shard.active ? "ACTIVO" : "EN ESPERA"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* DAO AUTONOMOUS GOVERNANCE PROPOSALS */}
              <div className="lg:col-span-6 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-base font-semibold text-white">
                    Capa de Gobernanza Autónoma DAO (WebAuthn + ZKP)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Toma de decisiones ejecutiva con quórum criptográfico de 3 votos
                  </p>
                </div>

                <div className="space-y-3">
                  {proposals.map((prop) => (
                    <div
                      key={prop.id}
                      className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-3"
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-amber-400">
                          {prop.id} · {prop.category}
                        </span>
                        <span
                          className={
                            prop.status === "APROBADA"
                              ? "text-emerald-400 font-semibold"
                              : "text-cyan-300 font-semibold"
                          }
                        >
                          {prop.status} ({prop.votesFor}/{prop.quorumRequired})
                        </span>
                      </div>

                      <div className="text-sm font-semibold text-white">{prop.title}</div>

                      <div className="flex items-center justify-between gap-3 pt-1">
                        <div className="text-xs font-mono text-neutral-400 tabular-nums">
                          A favor: {prop.votesFor} · En contra: {prop.votesAgainst}
                        </div>

                        {prop.userVoted ? (
                          <span className="text-xs font-mono text-emerald-400">
                            Voto ZKP emitido ({prop.userVoted === "FOR" ? "A FAVOR" : "EN CONTRA"})
                          </span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleVoteProposal(prop.id, "FOR")}
                              className="px-3 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-500/20 border border-emerald-500/40 text-xs text-emerald-300 cursor-pointer"
                            >
                              Aprobar (ZKP)
                            </button>
                            <button
                              onClick={() => handleVoteProposal(prop.id, "AGAINST")}
                              className="px-3 py-1.5 rounded-lg bg-red-950/30 hover:bg-red-500/20 border border-red-500/35 text-xs text-red-300 cursor-pointer"
                            >
                              Rechazar
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* ACTING AS A MIRROR PRIVACY GUARANTEE */}
                <div className="p-4 rounded-xl bg-cyan-950/15 border border-cyan-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                      <EyeOff className="w-4 h-4" />
                      <span>Privacidad Ética Absoluta · Acting as a Mirror</span>
                    </span>
                    <span className="text-xs font-mono text-emerald-400">
                      0% Perfilado
                    </span>
                  </div>
                  <p className="text-xs text-neutral-300 leading-relaxed">
                    Toda deliberación DAO y validación de documentos ocurre en memoria volátil aislada sin persistir trazas conductuales en PostgreSQL ni CockroachDB.
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: AWS MULTI-REGIÓN, GO EDA TELEMETRY, STACK & ROADMAP                */}
        {/* ========================================================================= */}
        {activeTab === "ARQUITECTURA_ROADMAP" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* EDA LIVE STREAM CHART */}
              <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">
                      Telemetría EDA en Tiempo Real (Microservicios Go)
                    </h2>
                    <p className="text-xs text-neutral-400">
                      Flujo de eventos internacionales y latencia de consenso distribuido
                    </p>
                  </div>
                  <span className="text-xs font-mono text-emerald-400">E2E ENCRYPTED</span>
                </div>

                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={edaSeries} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                      <defs>
                        <linearGradient id="legacyEdaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="time" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10 }} />
                      <YAxis stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 10 }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0a0a0a",
                          borderColor: "rgba(245,158,11,0.3)",
                          borderRadius: "8px",
                          fontSize: "12px",
                          color: "#fff",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="eventsPerSec"
                        name="Eventos EDA (msg/s)"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        fill="url(#legacyEdaGrad)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* AWS MULTI-REGION + COCKROACHDB CLUSTERS */}
              <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-base font-semibold text-white">
                    Infraestructura Inmutable AWS Multi-Región
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Kubernetes + PostgreSQL cifrado en reposo + CockroachDB
                  </p>
                </div>

                <div className="space-y-3">
                  {regions.map((reg) => (
                    <div
                      key={reg.code}
                      className="p-3.5 rounded-xl bg-black/60 border border-white/10 space-y-1.5 text-xs font-mono"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-white font-semibold font-sans">{reg.name}</span>
                        <span
                          className={
                            reg.status === "ONLINE" ? "text-emerald-400" : "text-amber-400"
                          }
                        >
                          {reg.status === "ONLINE" ? "ACTIVO" : "FAILOVER STANDBY"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-neutral-400 tabular-nums">
                        <span>Región: {reg.code} · {reg.k8sNodes} nodos K8s</span>
                        <span>Lag CockroachDB: {reg.cockroachLagMs} ms</span>
                      </div>
                      <div className="text-[11px] text-cyan-300 tabular-nums">
                        Goroutines Go activas: {reg.goGoroutines.toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* TECH STACK MATRIX */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {[
                {
                  layer: "Frontend Soberano",
                  tech: "Next.js 14 · TypeScript",
                  note: "Componentes de acceso soberano y firma local WebAuthn.",
                },
                {
                  layer: "Backend Concurrente",
                  tech: "Go (Golang)",
                  note: "Microservicios de alta concurrencia y seguridad EDA.",
                },
                {
                  layer: "Base de Datos",
                  tech: "PostgreSQL + CockroachDB",
                  note: "Cifrado en reposo y replicación distribuida multi-región.",
                },
                {
                  layer: "Identidad Descentralizada",
                  tech: "ZKP + WebAuthn",
                  note: "Identity Provider sin exposición de datos personales.",
                },
                {
                  layer: "Despliegue Global",
                  tech: "Kubernetes · AWS Multi-Región",
                  note: "Infraestructura inmutable con redundancia geográfica.",
                },
              ].map((item) => (
                <div
                  key={item.layer}
                  className="p-4 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5"
                >
                  <div className="text-xs font-semibold text-white">{item.layer}</div>
                  <div className="text-[11px] font-mono text-amber-300">{item.tech}</div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">{item.note}</p>
                </div>
              ))}
            </div>

            {/* 5-STEP LEGACY ROADMAP */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Roadmap Estratégico LuminaOfSol Legacy
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Cinco fases hacia la resiliencia institucional global
                  </p>
                </div>
                <span className="text-xs font-mono text-amber-400">
                  Paso seleccionado: {selectedRoadmapStep} / 5
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {LEGACY_ROADMAP.map((item) => {
                  const selected = selectedRoadmapStep === item.step;
                  return (
                    <button
                      key={item.step}
                      onClick={() => setSelectedRoadmapStep(item.step)}
                      className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between space-y-3 ${
                        selected
                          ? "bg-amber-950/30 border-amber-400/60"
                          : "bg-black/60 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-amber-400 font-semibold">PASO {item.step}</span>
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
                            className="h-full bg-amber-400"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500">{item.state}</div>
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
