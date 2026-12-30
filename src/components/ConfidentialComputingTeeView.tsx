import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Unlock,
  Cpu,
  HardDrive,
  Database,
  Server,
  Activity,
  RefreshCw,
  Key,
  EyeOff,
  Terminal,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Layers,
  Download,
  Volume2,
  Plus,
  Power,
  Binary,
  Copy,
  Check,
  Radio,
  Network,
  FileCheck2,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from "recharts";
import { playResonanceTone } from "../utils/audio";

type TeeHardwareType =
  | "RISC-V Keystone PMP"
  | "AMD SEV-SNP"
  | "Intel TDX / SGX v2"
  | "AWS Nitro Enclave";

type CipherSuiteType =
  | "AES-256-XTS (MKTME)"
  | "AES-256-GCM (Per-Page)"
  | "ChaCha20-Poly1305 (RISC-V)";

type IsolationMode =
  | "AISLAMIENTO ESTRICTO (ZERO-COPY)"
  | "ESPEJO COGNITIVO (EPHEMERAL RAM)"
  | "AUDITORÍA ZKP (SOLO LECTURA)";

interface AgentEnclaveConfig {
  id: string;
  name: string;
  role: string;
  layer: "CAPA 0 · ÁGORA-BLINDAJE" | "CAPA 1 · NÚCLEO SAPIENS" | "CAPA 2 · VALIDADOR";
  runtime: string;
  hardware: TeeHardwareType;
  cipher: CipherSuiteType;
  isolationMode: IsolationMode;
  status: "SEALED" | "ATTESTING" | "ISOLATED_FAULT" | "PAUSED";
  memoryAllocatedMb: number;
  memoryUsedMb: number;
  encryptionThroughputGbps: number;
  syscallLatencyMs: number;
  frequencyFilterHz: number;
  ephemeralTtlSec: number;
  zeroizeOnExit: boolean;
  blockNonOracleEgress: boolean;
  deterministicPostValidation: boolean;
  reinaxSyscallsEnabled: boolean;
  mrEnclaveHash: string;
  ephemeralKeyFingerprint: string;
  lastAttestationUtc: string;
  vectorSpaceId: string;
}

interface TelemetryPoint {
  time: string;
  throughputGbps: number;
  encryptedPagesPct: number;
  ramUsedMb: number;
  syscallLatencyMs: number;
}

interface MemoryPageSlot {
  index: number;
  address: string;
  state: "ENCRYPTED" | "ZEROIZED" | "GUARD" | "ATTESTED" | "ANOMALY_PROBE";
  entropyBits: number;
  ownerEnclaveId: string;
}

interface AttestationLog {
  id: string;
  timestamp: string;
  enclaveId: string;
  hardware: TeeHardwareType;
  mrEnclave: string;
  nonce: string;
  result:
    | "VERIFIED_OK"
    | "KEY_ROTATED"
    | "RAM_ZEROIZED"
    | "INTEGRITY_VERIFIED"
    | "INJECTION_NEUTRALIZED";
}

const INITIAL_ENCLAVES: AgentEnclaveConfig[] = [
  {
    id: "TEE-AGORA-00",
    name: "Perímetro Ágora-Blindaje",
    role: "Frontera de ciber-inmunidad, anonimización Espejo y purga RAM",
    layer: "CAPA 0 · ÁGORA-BLINDAJE",
    runtime: "Rust Actix-web + Wasm + Reinax OS",
    hardware: "RISC-V Keystone PMP",
    cipher: "ChaCha20-Poly1305 (RISC-V)",
    isolationMode: "ESPEJO COGNITIVO (EPHEMERAL RAM)",
    status: "SEALED",
    memoryAllocatedMb: 2048,
    memoryUsedMb: 742,
    encryptionThroughputGbps: 38.4,
    syscallLatencyMs: 1.42,
    frequencyFilterHz: 120,
    ephemeralTtlSec: 15,
    zeroizeOnExit: true,
    blockNonOracleEgress: true,
    deterministicPostValidation: true,
    reinaxSyscallsEnabled: true,
    mrEnclaveHash: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
    ephemeralKeyFingerprint: "ECDH-P384:4A9F-C102-88B4-E71D",
    lastAttestationUtc: "15:02:18 UTC",
    vectorSpaceId: "ns-agora-zero-state",
  },
  {
    id: "TEE-SAPIENS-GEO",
    name: "Sapiens Geo-Bio & Prospección",
    role: "Inversión gravimétrica, resonancia EM 44.82 THz y prospección RWA",
    layer: "CAPA 1 · NÚCLEO SAPIENS",
    runtime: "Tokio Async Runtime + RocksDB Cifrado",
    hardware: "AMD SEV-SNP",
    cipher: "AES-256-XTS (MKTME)",
    isolationMode: "AISLAMIENTO ESTRICTO (ZERO-COPY)",
    status: "SEALED",
    memoryAllocatedMb: 4096,
    memoryUsedMb: 2310,
    encryptionThroughputGbps: 44.1,
    syscallLatencyMs: 2.14,
    frequencyFilterHz: 64,
    ephemeralTtlSec: 30,
    zeroizeOnExit: true,
    blockNonOracleEgress: true,
    deterministicPostValidation: true,
    reinaxSyscallsEnabled: true,
    mrEnclaveHash: "4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce",
    ephemeralKeyFingerprint: "MKTME-SLOT-02:91D3-77A0-F21C",
    lastAttestationUtc: "15:01:44 UTC",
    vectorSpaceId: "ns-pinecone-geosapien-isolated",
  },
  {
    id: "TEE-RWA-RISK",
    name: "Agente Analista de Riesgo RWA",
    role: "Evaluación de colateral minero-energético y límites de exposición",
    layer: "CAPA 1 · NÚCLEO SAPIENS",
    runtime: "NestJS + LangChain (Solo Lectura)",
    hardware: "Intel TDX / SGX v2",
    cipher: "AES-256-GCM (Per-Page)",
    isolationMode: "AUDITORÍA ZKP (SOLO LECTURA)",
    status: "SEALED",
    memoryAllocatedMb: 2048,
    memoryUsedMb: 1128,
    encryptionThroughputGbps: 31.8,
    syscallLatencyMs: 2.85,
    frequencyFilterHz: 48,
    ephemeralTtlSec: 20,
    zeroizeOnExit: true,
    blockNonOracleEgress: true,
    deterministicPostValidation: true,
    reinaxSyscallsEnabled: false,
    mrEnclaveHash: "6b86b273ff34fce19d6b804eff5a3f5747ada4eaa22f1d49c01e52ddb7875b4b",
    ephemeralKeyFingerprint: "SGX-EPC-07:B380-19E4-04CA",
    lastAttestationUtc: "15:00:52 UTC",
    vectorSpaceId: "ns-rwa-risk-readonly",
  },
  {
    id: "TEE-MARKET-FLOW",
    name: "Agente de Flujos & Anti-MEV",
    role: "Ingesta desacoplada de liquidez LuminaOfSol y neutralización MEV",
    layer: "CAPA 1 · NÚCLEO SAPIENS",
    runtime: "Tokio Runtime + Stealth-Mirror",
    hardware: "AMD SEV-SNP",
    cipher: "AES-256-XTS (MKTME)",
    isolationMode: "ESPEJO COGNITIVO (EPHEMERAL RAM)",
    status: "SEALED",
    memoryAllocatedMb: 3072,
    memoryUsedMb: 1580,
    encryptionThroughputGbps: 41.2,
    syscallLatencyMs: 1.76,
    frequencyFilterHz: 96,
    ephemeralTtlSec: 10,
    zeroizeOnExit: true,
    blockNonOracleEgress: true,
    deterministicPostValidation: true,
    reinaxSyscallsEnabled: true,
    mrEnclaveHash: "d4735e3a265e16eee03f59718b9b5d03019c07d8b6c51f90da3a666eec13ab35",
    ephemeralKeyFingerprint: "SEV-ASID-14:C09E-32FA-8810",
    lastAttestationUtc: "15:03:05 UTC",
    vectorSpaceId: "ns-market-stealth-mirror",
  },
  {
    id: "TEE-VAL-LEGAL",
    name: "Validador Legal, DIAN & ZKP",
    role: "Reglas matemáticas duras, firma XAdES/SHA-384 y Decisión CAN 486",
    layer: "CAPA 2 · VALIDADOR",
    runtime: "Rust Deterministic Verifier + Turso AES-256",
    hardware: "AWS Nitro Enclave",
    cipher: "AES-256-GCM (Per-Page)",
    isolationMode: "AUDITORÍA ZKP (SOLO LECTURA)",
    status: "SEALED",
    memoryAllocatedMb: 2048,
    memoryUsedMb: 890,
    encryptionThroughputGbps: 29.6,
    syscallLatencyMs: 2.38,
    frequencyFilterHz: 32,
    ephemeralTtlSec: 25,
    zeroizeOnExit: true,
    blockNonOracleEgress: true,
    deterministicPostValidation: true,
    reinaxSyscallsEnabled: true,
    mrEnclaveHash: "ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
    ephemeralKeyFingerprint: "NITRO-KMS-03:7F21-AA49-D108",
    lastAttestationUtc: "15:02:51 UTC",
    vectorSpaceId: "ns-legal-can486-dian",
  },
];

const generateInitialTelemetry = (): TelemetryPoint[] => {
  const now = Date.now();
  return Array.from({ length: 16 }, (_, idx) => {
    const t = new Date(now - (15 - idx) * 2000);
    const label = t.toISOString().substring(11, 19);
    return {
      time: label,
      throughputGbps: Number((36.5 + Math.sin(idx * 0.6) * 2.4 + Math.random() * 1.1).toFixed(2)),
      encryptedPagesPct: 100,
      ramUsedMb: Math.round(6450 + Math.cos(idx * 0.5) * 180 + Math.random() * 60),
      syscallLatencyMs: Number((1.75 + Math.sin(idx * 0.4) * 0.25 + Math.random() * 0.15).toFixed(2)),
    };
  });
};

const generateMemoryPages = (selectedEnclaveId: string): MemoryPageSlot[] => {
  return Array.from({ length: 32 }, (_, idx) => {
    const hexAddr = `0x7FFE${(0x1000 + idx * 0x1000).toString(16).toUpperCase()}`;
    const isGuard = idx === 0 || idx === 31 || idx === 15;
    const isZeroized = !isGuard && (idx % 7 === 0);
    const state: MemoryPageSlot["state"] = isGuard
      ? "GUARD"
      : isZeroized
      ? "ZEROIZED"
      : idx % 5 === 0
      ? "ATTESTED"
      : "ENCRYPTED";
    return {
      index: idx,
      address: hexAddr,
      state,
      entropyBits: isGuard ? 0 : isZeroized ? 256 : 255 + (idx % 2),
      ownerEnclaveId: selectedEnclaveId,
    };
  });
};

const randomHex = (length: number): string => {
  const chars = "0123456789abcdef";
  let out = "";
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
};

export const ConfidentialComputingTeeView: React.FC = () => {
  const [enclaves, setEnclaves] = useState<AgentEnclaveConfig[]>(INITIAL_ENCLAVES);
  const [selectedEnclaveId, setSelectedEnclaveId] = useState<string>(INITIAL_ENCLAVES[0].id);
  const [telemetrySeries, setTelemetrySeries] = useState<TelemetryPoint[]>(generateInitialTelemetry);
  const [memoryPages, setMemoryPages] = useState<MemoryPageSlot[]>(() =>
    generateMemoryPages(INITIAL_ENCLAVES[0].id)
  );
  const [selectedPageIdx, setSelectedPageIdx] = useState<number>(4);
  const [circuitBreakerActive, setCircuitBreakerActive] = useState<boolean>(false);
  const [isZeroizingAll, setIsZeroizingAll] = useState<boolean>(false);
  const [isRotatingKeys, setIsRotatingKeys] = useState<boolean>(false);
  const [isAttesting, setIsAttesting] = useState<boolean>(false);
  const [isCheckingIntegrity, setIsCheckingIntegrity] = useState<boolean>(false);
  const [injectionSimStage, setInjectionSimStage] = useState<
    "IDLE" | "DETECTED" | "NEUTRALIZING" | "SECURED"
  >("IDLE");
  const [integrityStatusText, setIntegrityStatusText] = useState<string>("Integridad: SEGURA");
  const [injectionBlockedCount, setInjectionBlockedCount] = useState<number>(0);
  const [lastIntegritySweepUtc, setLastIntegritySweepUtc] = useState<string>("15:12:04 UTC");
  const [integritySweepNonce, setIntegritySweepNonce] = useState<string>("0x9e4b71a8c2");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showCreatePanel, setShowCreatePanel] = useState<boolean>(false);

  // New Enclave Form State
  const [newName, setNewName] = useState<string>("");
  const [newRole, setNewRole] = useState<string>("");
  const [newHardware, setNewHardware] = useState<TeeHardwareType>("RISC-V Keystone PMP");
  const [newCipher, setNewCipher] = useState<CipherSuiteType>("AES-256-XTS (MKTME)");

  const [attestationLogs, setAttestationLogs] = useState<AttestationLog[]>([
    {
      id: "ATT-9041",
      timestamp: "15:02:18 UTC",
      enclaveId: "TEE-AGORA-00",
      hardware: "RISC-V Keystone PMP",
      mrEnclave: "9f86d081884c7d65...b0f00a08",
      nonce: "0x8a41f90e2c",
      result: "VERIFIED_OK",
    },
    {
      id: "ATT-9040",
      timestamp: "15:01:44 UTC",
      enclaveId: "TEE-SAPIENS-GEO",
      hardware: "AMD SEV-SNP",
      mrEnclave: "4e07408562bedb8b...29b49fce",
      nonce: "0x3c19b04d11",
      result: "VERIFIED_OK",
    },
    {
      id: "ATT-9039",
      timestamp: "14:59:10 UTC",
      enclaveId: "TEE-MARKET-FLOW",
      hardware: "AMD SEV-SNP",
      mrEnclave: "d4735e3a265e16ee...ec13ab35",
      nonce: "0x7e22c81a05",
      result: "KEY_ROTATED",
    },
  ]);

  const selectedEnclave = useMemo(
    () => enclaves.find((e) => e.id === selectedEnclaveId) || enclaves[0],
    [enclaves, selectedEnclaveId]
  );

  // Real-time memory encryption & syscall telemetry loop
  useEffect(() => {
    const interval = setInterval(() => {
      if (circuitBreakerActive) return;

      const nowLabel = new Date().toISOString().substring(11, 19);

      setEnclaves((prev) =>
        prev.map((enc) => {
          if (enc.status === "PAUSED") return enc;
          const memDelta = Math.round((Math.random() - 0.48) * 28);
          const nextMem = Math.min(
            Math.round(enc.memoryAllocatedMb * 0.92),
            Math.max(128, enc.memoryUsedMb + memDelta)
          );
          const nextThroughput = Number(
            Math.max(18.5, enc.encryptionThroughputGbps + (Math.random() - 0.5) * 1.8).toFixed(1)
          );
          const nextLatency = Number(
            Math.max(0.95, enc.syscallLatencyMs + (Math.random() - 0.5) * 0.24).toFixed(2)
          );
          return {
            ...enc,
            memoryUsedMb: nextMem,
            encryptionThroughputGbps: nextThroughput,
            syscallLatencyMs: nextLatency,
          };
        })
      );

      setTelemetrySeries((prev) => {
        const last = prev[prev.length - 1];
        const nextThroughput = Number(
          Math.max(26, Math.min(49, last.throughputGbps + (Math.random() - 0.5) * 2.6)).toFixed(2)
        );
        const nextRam = Math.round(
          Math.max(4800, Math.min(9200, last.ramUsedMb + (Math.random() - 0.48) * 110))
        );
        const nextLatency = Number(
          Math.max(1.05, Math.min(3.4, last.syscallLatencyMs + (Math.random() - 0.5) * 0.28)).toFixed(2)
        );

        const nextPoint: TelemetryPoint = {
          time: nowLabel,
          throughputGbps: nextThroughput,
          encryptedPagesPct: 100,
          ramUsedMb: nextRam,
          syscallLatencyMs: nextLatency,
        };
        return [...prev.slice(1), nextPoint];
      });

      // Subtle dynamic refresh on active memory pages
      setMemoryPages((prev) =>
        prev.map((slot) => {
          if (slot.state === "GUARD") return slot;
          if (Math.random() > 0.88) {
            return {
              ...slot,
              state: slot.state === "ZEROIZED" ? "ENCRYPTED" : slot.state === "ATTESTED" ? "ENCRYPTED" : "ATTESTED",
              entropyBits: 255 + Math.round(Math.random()),
            };
          }
          return slot;
        })
      );
    }, 2000);

    return () => clearInterval(interval);
  }, [circuitBreakerActive]);

  // Regenerate page map view when switching enclave
  useEffect(() => {
    setMemoryPages(generateMemoryPages(selectedEnclaveId));
  }, [selectedEnclaveId]);

  const totals = useMemo(() => {
    const sealedCount = enclaves.filter((e) => e.status === "SEALED").length;
    const totalAllocMb = enclaves.reduce((acc, e) => acc + e.memoryAllocatedMb, 0);
    const totalUsedMb = enclaves.reduce((acc, e) => acc + e.memoryUsedMb, 0);
    const avgThroughput =
      enclaves.length > 0
        ? enclaves.reduce((acc, e) => acc + e.encryptionThroughputGbps, 0) / enclaves.length
        : 0;
    const avgLatency =
      enclaves.length > 0
        ? enclaves.reduce((acc, e) => acc + e.syscallLatencyMs, 0) / enclaves.length
        : 0;
    return {
      sealedCount,
      totalCount: enclaves.length,
      totalAllocMb,
      totalUsedMb,
      avgThroughput: Number(avgThroughput.toFixed(1)),
      avgLatency: Number(avgLatency.toFixed(2)),
    };
  }, [enclaves]);

  const updateSelectedEnclave = (patch: Partial<AgentEnclaveConfig>) => {
    setEnclaves((prev) =>
      prev.map((enc) => (enc.id === selectedEnclave.id ? { ...enc, ...patch } : enc))
    );
  };

  const handleZeroizeMemory = (scope: "SINGLE" | "ALL") => {
    setIsZeroizingAll(true);
    playResonanceTone(440, 180);

    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      setEnclaves((prev) =>
        prev.map((enc) => {
          if (scope === "SINGLE" && enc.id !== selectedEnclave.id) return enc;
          return {
            ...enc,
            memoryUsedMb: Math.max(164, Math.round(enc.memoryUsedMb * 0.42)),
          };
        })
      );
      setMemoryPages((prev) =>
        prev.map((p) => (p.state === "GUARD" ? p : { ...p, state: "ZEROIZED", entropyBits: 256 }))
      );
      setAttestationLogs((prev) => [
        {
          id: `ATT-${Math.floor(9050 + Math.random() * 900)}`,
          timestamp: nowUtc,
          enclaveId: scope === "ALL" ? "ALL_ENCLAVES" : selectedEnclave.id,
          hardware: selectedEnclave.hardware,
          mrEnclave: selectedEnclave.mrEnclaveHash.slice(0, 16) + "..." + selectedEnclave.mrEnclaveHash.slice(-8),
          nonce: "0x" + randomHex(10),
          result: "RAM_ZEROIZED",
        },
        ...prev.slice(0, 9),
      ]);
      setIsZeroizingAll(false);
      playResonanceTone(820, 220);
    }, 550);
  };

  const handleRotateEphemeralKeys = () => {
    setIsRotatingKeys(true);
    playResonanceTone(580, 160);

    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      const newFingerprint = `ECDH-P384:${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}`;
      updateSelectedEnclave({
        ephemeralKeyFingerprint: newFingerprint,
        lastAttestationUtc: nowUtc,
      });
      setAttestationLogs((prev) => [
        {
          id: `ATT-${Math.floor(9050 + Math.random() * 900)}`,
          timestamp: nowUtc,
          enclaveId: selectedEnclave.id,
          hardware: selectedEnclave.hardware,
          mrEnclave: selectedEnclave.mrEnclaveHash.slice(0, 16) + "..." + selectedEnclave.mrEnclaveHash.slice(-8),
          nonce: "0x" + randomHex(10),
          result: "KEY_ROTATED",
        },
        ...prev.slice(0, 9),
      ]);
      setIsRotatingKeys(false);
      playResonanceTone(920, 200);
    }, 500);
  };

  const handleRunRemoteAttestation = () => {
    setIsAttesting(true);
    updateSelectedEnclave({ status: "ATTESTING" });
    playResonanceTone(640, 160);

    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      const freshNonce = "0x" + randomHex(10);
      updateSelectedEnclave({
        status: circuitBreakerActive ? "PAUSED" : "SEALED",
        lastAttestationUtc: nowUtc,
      });
      setMemoryPages((prev) =>
        prev.map((p) => (p.state === "GUARD" ? p : { ...p, state: "ATTESTED" }))
      );
      setAttestationLogs((prev) => [
        {
          id: `ATT-${Math.floor(9050 + Math.random() * 900)}`,
          timestamp: nowUtc,
          enclaveId: selectedEnclave.id,
          hardware: selectedEnclave.hardware,
          mrEnclave: selectedEnclave.mrEnclaveHash.slice(0, 16) + "..." + selectedEnclave.mrEnclaveHash.slice(-8),
          nonce: freshNonce,
          result: "VERIFIED_OK",
        },
        ...prev.slice(0, 9),
      ]);
      setIsAttesting(false);
      playResonanceTone(980, 240);
    }, 750);
  };

  const handleRunMemoryIntegrityCheck = () => {
    setIsCheckingIntegrity(true);
    playResonanceTone(540, 150);

    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      const sweepNonce = "0x" + randomHex(10);
      setLastIntegritySweepUtc(nowUtc);
      setIntegritySweepNonce(sweepNonce);
      setAttestationLogs((prev) => [
        {
          id: `INT-${Math.floor(9050 + Math.random() * 900)}`,
          timestamp: nowUtc,
          enclaveId: "ALL_TEE_MESH",
          hardware: selectedEnclave.hardware,
          mrEnclave: "AES256+TLS1.3_MERKLE_OK",
          nonce: sweepNonce,
          result: "INTEGRITY_VERIFIED",
        },
        ...prev.slice(0, 9),
      ]);
      setIsCheckingIntegrity(false);
      playResonanceTone(900, 220);
    }, 650);
  };

  const handleSimulateMemoryInjection = () => {
    if (injectionSimStage === "DETECTED" || injectionSimStage === "NEUTRALIZING") return;

    // Fase 1: Detección de anomalía de acceso en el enclave TEE (entorno de pruebas)
    setInjectionSimStage("DETECTED");
    setIntegrityStatusText("Integridad: ANOMALÍA DETECTADA");
    setSelectedPageIdx(7);
    setMemoryPages((prev) =>
      prev.map((slot) =>
        slot.index === 7 ? { ...slot, state: "ANOMALY_PROBE", entropyBits: 0 } : slot
      )
    );
    playResonanceTone(220, 220);

    // Fase 2: Respuesta determinista de neutralización TEE (PMP/MKTME + Cipher + Zeroize)
    setTimeout(() => {
      setInjectionSimStage("NEUTRALIZING");
      setIntegrityStatusText("Integridad: NEUTRALIZANDO...");
      playResonanceTone(520, 180);
    }, 1250);

    // Fase 3: Amenaza neutralizada -> Estado actualizado a 'Integridad: SEGURA'
    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      const mitigationNonce = "0x" + randomHex(10);
      setInjectionSimStage("SECURED");
      setIntegrityStatusText("Integridad: SEGURA");
      setInjectionBlockedCount((c) => c + 1);
      setLastIntegritySweepUtc(nowUtc);
      setIntegritySweepNonce(mitigationNonce);

      setMemoryPages((prev) =>
        prev.map((slot) =>
          slot.index === 7 ? { ...slot, state: "ZEROIZED", entropyBits: 256 } : slot
        )
      );

      setAttestationLogs((prev) => [
        {
          id: `INJ-${Math.floor(9100 + Math.random() * 899)}`,
          timestamp: nowUtc,
          enclaveId: selectedEnclave.id,
          hardware: selectedEnclave.hardware,
          mrEnclave: "SANDBOX_INJECTION_BLOCKED",
          nonce: mitigationNonce,
          result: "INJECTION_NEUTRALIZED",
        },
        ...prev.slice(0, 9),
      ]);

      playResonanceTone(960, 240);
    }, 2500);
  };

  const handleToggleCircuitBreaker = () => {
    const nextState = !circuitBreakerActive;
    setCircuitBreakerActive(nextState);
    playResonanceTone(nextState ? 260 : 760, 250);
    setEnclaves((prev) =>
      prev.map((enc) => ({
        ...enc,
        status: nextState ? "PAUSED" : "SEALED",
      }))
    );
  };

  const handleExportAttestationReport = () => {
    const report = {
      documentType: "LUMINAX_TEE_CONFIDENTIAL_COMPUTING_REPORT",
      generatedAtUtc: new Date().toISOString(),
      sovereignOwner: "Jhoana Cabana Herrera (Marca Unipersonal) - NIT 1042422227-1",
      governancePolicy: "Zero-Trust / Secreto Industrial Decisión 486 CAN / Circuit Breaker Multisig 3-de-5",
      circuitBreakerEngaged: circuitBreakerActive,
      selectedEnclave,
      recentAttestations: attestationLogs,
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LuminaX_TEE_Attestation_${selectedEnclave.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    playResonanceTone(780, 180);
  };

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedId(key);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleSpeakSummary = () => {
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = `Consola de Computación Confidencial de LuminaX Nexus Core. Actualmente hay ${totals.sealedCount} de ${totals.totalCount} enclaves TEE sellados por hardware, con ${totals.totalUsedMb} megabytes de memoria cifrada en tiempo real y un rendimiento promedio de ${totals.avgThroughput} gigabits por segundo. El enclave seleccionado es ${selectedEnclave.name}, operando bajo ${selectedEnclave.hardware} con cifrado ${selectedEnclave.cipher}.`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-CO";
    utterance.rate = 1.02;
    utterance.onend = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleProvisionNewEnclave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newRole.trim()) return;
    const id = `TEE-CUSTOM-${Math.floor(10 + Math.random() * 89)}`;
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    const created: AgentEnclaveConfig = {
      id,
      name: newName.trim(),
      role: newRole.trim(),
      layer: "CAPA 1 · NÚCLEO SAPIENS",
      runtime: "Tokio + Rust Micro-Kernel",
      hardware: newHardware,
      cipher: newCipher,
      isolationMode: "AISLAMIENTO ESTRICTO (ZERO-COPY)",
      status: circuitBreakerActive ? "PAUSED" : "SEALED",
      memoryAllocatedMb: 2048,
      memoryUsedMb: 384,
      encryptionThroughputGbps: 36.2,
      syscallLatencyMs: 1.68,
      frequencyFilterHz: 64,
      ephemeralTtlSec: 20,
      zeroizeOnExit: true,
      blockNonOracleEgress: true,
      deterministicPostValidation: true,
      reinaxSyscallsEnabled: true,
      mrEnclaveHash: randomHex(64),
      ephemeralKeyFingerprint: `ECDH-P384:${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}-${randomHex(4).toUpperCase()}`,
      lastAttestationUtc: nowUtc,
      vectorSpaceId: `ns-${id.toLowerCase()}`,
    };
    setEnclaves((prev) => [...prev, created]);
    setSelectedEnclaveId(id);
    setNewName("");
    setNewRole("");
    setShowCreatePanel(false);
    playResonanceTone(860, 220);
  };

  const selectedPage = memoryPages[selectedPageIdx] || memoryPages[0];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans">
      <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* TOP EXECUTIVE HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
              <span>LuminaX Confidential Computing</span>
              <span aria-hidden="true">·</span>
              <span>Capa 0 Ágora-Blindaje</span>
              <span aria-hidden="true">·</span>
              <span>Reinax OS RISC-V TEE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Enclaves Seguros (TEE) & Cifrado de Memoria en Tiempo Real
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Configuración de aislamiento por hardware, rotación de claves efímeras y purga RAM (zeroize) para los agentes Sapiens bajo arquitectura Espejo y gobernanza Zero-Trust.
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
              <span>{isSpeaking ? "Detener Audio" : "Resumen Ejecutivo"}</span>
            </button>

            <button
              onClick={() => handleZeroizeMemory("ALL")}
              disabled={isZeroizingAll}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-950/30 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isZeroizingAll ? "animate-spin" : ""}`} />
              <span>{isZeroizingAll ? "Purgando RAM..." : "Purgar RAM Efímera"}</span>
            </button>

            <button
              onClick={handleSimulateMemoryInjection}
              disabled={
                injectionSimStage === "DETECTED" || injectionSimStage === "NEUTRALIZING"
              }
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/45 bg-red-950/30 hover:bg-red-500/20 text-red-200 text-xs font-medium transition cursor-pointer disabled:opacity-60"
            >
              <ShieldAlert
                className={`w-4 h-4 ${
                  injectionSimStage === "DETECTED" ? "animate-ping text-red-400" : "text-red-400"
                }`}
              />
              <span>
                {injectionSimStage === "DETECTED"
                  ? "Anomalía Detectada..."
                  : injectionSimStage === "NEUTRALIZING"
                  ? "Neutralizando TEE..."
                  : "Simular Inyección de Memoria"}
              </span>
            </button>

            <button
              onClick={handleExportAttestationReport}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Atestación</span>
            </button>

            <button
              onClick={handleToggleCircuitBreaker}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-xs font-medium transition cursor-pointer ${
                circuitBreakerActive
                  ? "bg-red-600/25 border-red-500 text-red-200"
                  : "bg-neutral-900 border-red-500/35 text-red-400 hover:bg-red-950/40"
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{circuitBreakerActive ? "Reactivar Enclaves" : "Circuit Breaker 3/5"}</span>
            </button>
          </div>
        </header>

        {/* MEMORY INJECTION SIMULATION LIVE FEEDBACK PANEL */}
        {injectionSimStage !== "IDLE" && (
          <div
            className={`p-5 rounded-xl border transition-all duration-300 space-y-3 ${
              injectionSimStage === "DETECTED"
                ? "bg-red-950/50 border-red-500 shadow-[0_0_24px_rgba(239,68,68,0.25)]"
                : injectionSimStage === "NEUTRALIZING"
                ? "bg-amber-950/40 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.2)]"
                : "bg-emerald-950/30 border-emerald-500/50 shadow-[0_0_20px_rgba(52,211,153,0.15)]"
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                {injectionSimStage === "SECURED" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle
                    className={`w-5 h-5 shrink-0 mt-0.5 ${
                      injectionSimStage === "DETECTED"
                        ? "text-red-400 animate-pulse"
                        : "text-amber-400 animate-spin"
                    }`}
                  />
                )}
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-neutral-300">
                    Entorno de Pruebas TEE · {selectedEnclave.id} ({selectedEnclave.hardware})
                  </div>
                  <h2 className="text-sm font-semibold text-white mt-0.5">
                    {injectionSimStage === "DETECTED" &&
                      "Anomalía de Acceso Detectada: Intento de Inyección de Memoria en Página P07 (0x7FFE8000)"}
                    {injectionSimStage === "NEUTRALIZING" &&
                      "Respuesta Activa TEE: Bloqueo DMA Hardware, Invalidación de Clave & Purga Zeroize"}
                    {injectionSimStage === "SECURED" &&
                      "Amenaza Neutralizada en Tiempo Real — Memoria de Enclave Verificada y Purgada"}
                  </h2>
                </div>
              </div>

              <div
                className={`px-3.5 py-1.5 rounded-lg border font-mono text-xs font-bold shrink-0 ${
                  injectionSimStage === "DETECTED"
                    ? "bg-red-500/20 border-red-400 text-red-200"
                    : injectionSimStage === "NEUTRALIZING"
                    ? "bg-amber-500/20 border-amber-400 text-amber-200"
                    : "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                }`}
              >
                {integrityStatusText}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-black/60 border border-white/10">
                <span className="text-neutral-400">1. Trampa Hardware PMP/MKTME: </span>
                <span className="text-emerald-400">BLOQUEO HOST OK</span>
              </div>
              <div className="p-2.5 rounded-lg bg-black/60 border border-white/10">
                <span className="text-neutral-400">2. Cifrado {selectedEnclave.cipher.split(" ")[0]}: </span>
                <span
                  className={
                    injectionSimStage === "DETECTED" ? "text-amber-300" : "text-emerald-400"
                  }
                >
                  {injectionSimStage === "DETECTED" ? "AISLANDO VECTOR..." : "VECTOR INVALIDADO"}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-black/60 border border-white/10">
                <span className="text-neutral-400">3. Purga Rust zeroize(): </span>
                <span
                  className={
                    injectionSimStage === "SECURED" ? "text-emerald-400" : "text-amber-300"
                  }
                >
                  {injectionSimStage === "SECURED"
                    ? `COMPLETA (${injectionBlockedCount} bloqueadas)`
                    : "EJECUTANDO 0x00..."}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* CIRCUIT BREAKER BANNER WHEN ACTIVE */}
        {circuitBreakerActive && (
          <div className="p-4 rounded-xl bg-red-950/40 border border-red-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm font-semibold text-red-200">
                  Interruptor de Emergencia (Circuit Breaker Multisig 3 de 5) Activado
                </h2>
                <p className="text-xs text-red-300/80 mt-0.5">
                  Todos los enclaves Sapiens se encuentran suspendidos en memoria volátil sellada. Ningún agente puede emitir firmas o lecturas hasta su reactivación soberana.
                </p>
              </div>
            </div>
            <button
              onClick={handleToggleCircuitBreaker}
              className="px-4 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-400 text-xs font-medium text-white shrink-0 cursor-pointer"
            >
              Restaurar Operación Normal
            </button>
          </div>
        )}

        {/* PRIMARY TELEMETRY SUMMARY STRIP */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Enclaves Sellados por Hardware</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {totals.sealedCount} / {totals.totalCount}
            </div>
            <p className="text-xs text-emerald-400 font-mono">
              {circuitBreakerActive ? "Estado: Suspensión Multisig" : "Aislamiento activo sin fugas"}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Memoria Enclave Cifrada (EPC)</span>
              <HardDrive className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {totals.totalUsedMb.toLocaleString()} MB
            </div>
            <p className="text-xs text-neutral-400 font-mono tabular-nums">
              De {totals.totalAllocMb.toLocaleString()} MB asignados · 100% cifrada
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Rendimiento Cifrado RAM</span>
              <Activity className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {totals.avgThroughput} GB/s
            </div>
            <p className="text-xs text-cyan-400 font-mono">
              AES-256-XTS / ChaCha20 Zero-Copy
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Latencia Syscalls Reinax OS</span>
              <Zap className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {totals.avgLatency} ms
            </div>
            <p className="text-xs text-neutral-400 font-mono">
              Bucle asíncrono Tokio + RocksDB
            </p>
          </div>
        </section>

        {/* REAL-TIME MEMORY ENCRYPTION CHARTS & LIVE HARDWARE PAGE INSPECTOR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT: REAL-TIME MEMORY ENCRYPTION & LATENCY CHARTS */}
          <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Telemetría de Cifrado de Memoria en Tiempo Real
                </h2>
                <p className="text-xs text-neutral-400">
                  Flujo continuo de cifrado en bus de memoria (GB/s) y latencia de aislamiento (ms)
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>{circuitBreakerActive ? "PAUSADO" : "STREAM ACTIVO 0.5Hz"}</span>
              </div>
            </div>

            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={telemetrySeries} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="teeThroughputGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis
                    dataKey="time"
                    stroke="#737373"
                    tick={{ fill: "#a3a3a3", fontSize: 10 }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#737373"
                    tick={{ fill: "#a3a3a3", fontSize: 10 }}
                    tickLine={false}
                    domain={[20, 52]}
                  />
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
                    dataKey="throughputGbps"
                    name="Cifrado RAM (GB/s)"
                    stroke="#22d3ee"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#teeThroughputGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="h-36 w-full pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                <span>Latencia de frontera TEE & Syscalls (ms)</span>
                <span className="font-mono text-amber-400 tabular-nums">Objetivo &lt; 3.50 ms</span>
              </div>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={telemetrySeries} margin={{ top: 4, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="time" hide />
                  <YAxis
                    stroke="#737373"
                    tick={{ fill: "#a3a3a3", fontSize: 10 }}
                    domain={[0.5, 4]}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0a0a0a",
                      borderColor: "rgba(245,158,11,0.3)",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#fff",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="syscallLatencyMs"
                    name="Latencia Syscall (ms)"
                    stroke="#fbbf24"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RIGHT: HARDWARE MEMORY PAGE ENCRYPTION MAP (EPC / PMP) */}
          <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 flex flex-col justify-between space-y-5">
            <div className="space-y-1 border-b border-white/10 pb-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-white">
                  Mapa de Páginas de Memoria (EPC / PMP)
                </h2>
                <span className="text-xs font-mono text-cyan-400">{selectedEnclave.id}</span>
              </div>
              <p className="text-xs text-neutral-400">
                Seleccione un bloque físico de 4 KB para inspeccionar su aislamiento y clave efímera
              </p>
            </div>

            <div className="grid grid-cols-8 gap-2">
              {memoryPages.map((slot) => {
                const isSelected = slot.index === selectedPageIdx;
                let stateClass = "bg-cyan-950/60 border-cyan-500/40 text-cyan-300";
                if (slot.state === "ANOMALY_PROBE") {
                  stateClass = "bg-red-600/40 border-red-400 text-red-100 animate-pulse";
                } else if (slot.state === "ATTESTED") {
                  stateClass = "bg-emerald-950/60 border-emerald-500/40 text-emerald-300";
                } else if (slot.state === "ZEROIZED") {
                  stateClass = "bg-amber-950/50 border-amber-500/40 text-amber-300";
                } else if (slot.state === "GUARD") {
                  stateClass = "bg-neutral-900 border-white/15 text-neutral-500";
                }

                return (
                  <button
                    key={slot.index}
                    onClick={() => setSelectedPageIdx(slot.index)}
                    title={`Página ${slot.index} · ${slot.address} · ${slot.state}`}
                    className={`h-10 rounded-md border font-mono text-[10px] flex items-center justify-center transition cursor-pointer ${stateClass} ${
                      isSelected ? "ring-2 ring-white scale-105" : "hover:opacity-90"
                    }`}
                  >
                    {slot.state === "ANOMALY_PROBE"
                      ? "ERR!"
                      : slot.state === "GUARD"
                      ? "GRD"
                      : slot.state === "ZEROIZED"
                      ? "000"
                      : `P${slot.index.toString().padStart(2, "0")}`}
                  </button>
                );
              })}
            </div>

            {/* LEGEND */}
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono text-neutral-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-cyan-500/50 border border-cyan-400" />
                Cifrada
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/50 border border-emerald-400" />
                Atestada
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/50 border border-amber-400" />
                Purgada (0x00)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-neutral-800 border border-white/20" />
                Guarda DMA
              </span>
            </div>

            {/* SELECTED PAGE INSPECTOR */}
            <div className="p-4 rounded-lg bg-black/70 border border-white/10 space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between text-neutral-300">
                <span>Dirección Física Enclave</span>
                <span className="text-cyan-400 font-semibold">{selectedPage.address}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Estado de Protección</span>
                <span className="text-white">{selectedPage.state}</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Entropía de Clave de Página</span>
                <span className="text-emerald-400 tabular-nums">{selectedPage.entropyBits} bits</span>
              </div>
              <div className="flex items-center justify-between text-neutral-300">
                <span>Acceso desde Host / SO Anfitrión</span>
                <span className="text-red-400">BLOQUEADO POR HARDWARE</span>
              </div>
            </div>
          </div>
        </section>

        {/* MEMORY INTEGRITY CHECK: CIFRADO EN REPOSO (AES-256) & EN TRÁNSITO (TLS 1.3) */}
        <section className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
                <span>Memory Integrity Check</span>
                <span aria-hidden="true">·</span>
                <span>{integrityStatusText}</span>
                <span aria-hidden="true">·</span>
                <span>Último barrido: {lastIntegritySweepUtc}</span>
              </div>
              <h2 className="text-lg font-semibold text-white">
                Verificación de Integridad: Cifrado en Reposo (AES-256) y en Tránsito (TLS 1.3)
              </h2>
              <p className="text-xs text-neutral-400">
                Auditoría continua de bloques de memoria volátil/almacenamiento RocksDB y túneles mTLS 1.3 entre enclaves TEE y oráculos autorizados.
              </p>
            </div>

            <button
              onClick={handleRunMemoryIntegrityCheck}
              disabled={isCheckingIntegrity}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer shrink-0 disabled:opacity-50"
            >
              <FileCheck2 className={`w-4 h-4 ${isCheckingIntegrity ? "animate-pulse" : ""}`} />
              <span>
                {isCheckingIntegrity ? "Verificando Integridad..." : "Ejecutar Integrity Check"}
              </span>
            </button>
          </div>

          {/* DUAL OVERVIEW: EN REPOSO (AES-256) VS EN TRÁNSITO (TLS 1.3) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-black/60 border border-white/10 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-cyan-950/70 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Cifrado en Reposo · AES-256
                    </h3>
                    <p className="text-xs text-neutral-400">
                      EPC RAM + RocksDB Ephemeral + Turso LibSQL
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-emerald-400">
                  {circuitBreakerActive ? "SELLADO (PAUSA)" : "100% ÍNTEGRO"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Estándar</div>
                  <div className="text-cyan-300 font-semibold mt-0.5">AES-256-GCM/XTS</div>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Bloques Verificados</div>
                  <div className="text-white font-semibold tabular-nums mt-0.5">
                    {(totals.totalUsedMb * 256).toLocaleString()} / {(totals.totalUsedMb * 256).toLocaleString()}
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Corrupción / Tamper</div>
                  <div className="text-emerald-400 font-semibold tabular-nums mt-0.5">0 fallos</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Árbol Merkle de Memoria (SHA-384)</span>
                  <span className="text-cyan-300">{integritySweepNonce}</span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden">
                  <div className="h-full bg-cyan-400 transition-all duration-500 w-full" />
                </div>
              </div>
            </div>

            <div className="p-5 rounded-xl bg-black/60 border border-white/10 space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-950/70 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                    <Network className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">
                      Cifrado en Tránsito · TLS 1.3
                    </h3>
                    <p className="text-xs text-neutral-400">
                      mTLS Zero-Trust · Forward Secrecy ECDHE-P384 / X25519
                    </p>
                  </div>
                </div>
                <span className="text-xs font-mono font-semibold text-emerald-400">
                  {circuitBreakerActive ? "CANALES CERRADOS" : "ACTIVO · 0-RTT OFF"}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Cipher Suite</div>
                  <div className="text-emerald-300 font-semibold mt-0.5">TLS_AES_256_GCM</div>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Canales mTLS</div>
                  <div className="text-white font-semibold tabular-nums mt-0.5">
                    {totals.sealedCount} / {totals.totalCount} sellados
                  </div>
                </div>
                <div className="p-2.5 rounded-lg bg-neutral-950 border border-white/5">
                  <div className="text-[11px] text-neutral-500">Autenticación</div>
                  <div className="text-cyan-300 font-semibold mt-0.5">DID W3C + Pinning</div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>Integridad de Tránsito (Anti-MITM & Anti-Replay)</span>
                  <span className="text-emerald-400">100.00% verificado</span>
                </div>
                <div className="h-2 w-full rounded-full bg-neutral-900 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 w-full ${
                      circuitBreakerActive ? "bg-amber-500" : "bg-emerald-400"
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* PER-ENCLAVE INTEGRITY MATRIX */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-neutral-400">
                  <th className="py-2.5 pr-4 font-medium">Enclave TEE</th>
                  <th className="py-2.5 pr-4 font-medium">Reposo (AES-256)</th>
                  <th className="py-2.5 pr-4 font-medium">Raíz Merkle / RAM</th>
                  <th className="py-2.5 pr-4 font-medium">Tránsito (TLS 1.3)</th>
                  <th className="py-2.5 pr-4 font-medium">Política Egreso</th>
                  <th className="py-2.5 font-medium text-right">Estado Integridad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {enclaves.map((enc) => {
                  const isPaused = enc.status === "PAUSED";
                  const atRestLabel = enc.cipher.includes("ChaCha20")
                    ? "AES-256 + ChaCha20"
                    : enc.cipher;
                  return (
                    <tr
                      key={enc.id}
                      onClick={() => setSelectedEnclaveId(enc.id)}
                      className={`cursor-pointer transition hover:bg-white/[0.03] ${
                        enc.id === selectedEnclave.id ? "bg-cyan-950/20" : ""
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <div className="text-white font-semibold">{enc.name}</div>
                        <div className="text-[11px] text-neutral-500">{enc.id} · {enc.hardware}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="text-cyan-300">{atRestLabel}</span>
                        <div className="text-[11px] text-neutral-500 tabular-nums">
                          {enc.memoryUsedMb} MB cifrados · zeroize {enc.zeroizeOnExit ? "ON" : "OFF"}
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-neutral-300">
                        <div>{enc.mrEnclaveHash.slice(0, 12)}...{enc.mrEnclaveHash.slice(-6)}</div>
                        <div className="text-[11px] text-neutral-500">{enc.lastAttestationUtc}</div>
                      </td>
                      <td className="py-3 pr-4">
                        <span className={isPaused ? "text-amber-400" : "text-emerald-400"}>
                          {isPaused ? "TLS 1.3 · SUSPENDIDO" : "TLS 1.3 · mTLS ECDHE-P384"}
                        </span>
                        <div className="text-[11px] text-neutral-500">
                          TLS_AES_256_GCM_SHA384 · 0% pérdida
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-neutral-300">
                        {enc.blockNonOracleEgress ? "Solo Oráculos / Strict" : "Egreso Estándar"}
                      </td>
                      <td className="py-3 text-right">
                        <span className={isPaused ? "text-amber-400" : "text-emerald-400 font-semibold"}>
                          {isPaused ? "SELLADO (PAUSA)" : "VERIFICADO 100%"}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* ENCLAVE CONFIGURATOR: AGENT LIST + HARDWARE & ISOLATION PARAMETERS */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT LIST OF SAPIENS ENCLAVES */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Enclaves de Agentes Sapiens
                </h2>
                <p className="text-xs text-neutral-400">
                  Seleccione un agente para configurar su enclave TEE y políticas de aislamiento
                </p>
              </div>
              <button
                onClick={() => setShowCreatePanel((prev) => !prev)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nuevo Enclave</span>
              </button>
            </div>

            {showCreatePanel && (
              <form
                onSubmit={handleProvisionNewEnclave}
                className="p-4 rounded-xl bg-neutral-950 border border-cyan-500/40 space-y-3"
              >
                <div className="text-xs font-semibold text-cyan-300">
                  Aprovisionar Nuevo Enclave Sapiens
                </div>
                <input
                  type="text"
                  required
                  placeholder="Nombre del Agente (ej. Agente Litio Salmueras)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                />
                <input
                  type="text"
                  required
                  placeholder="Función dentro del ecosistema"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <select
                    value={newHardware}
                    onChange={(e) => setNewHardware(e.target.value as TeeHardwareType)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="RISC-V Keystone PMP">RISC-V Keystone PMP</option>
                    <option value="AMD SEV-SNP">AMD SEV-SNP</option>
                    <option value="Intel TDX / SGX v2">Intel TDX / SGX v2</option>
                    <option value="AWS Nitro Enclave">AWS Nitro Enclave</option>
                  </select>
                  <select
                    value={newCipher}
                    onChange={(e) => setNewCipher(e.target.value as CipherSuiteType)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="AES-256-XTS (MKTME)">AES-256-XTS (MKTME)</option>
                    <option value="AES-256-GCM (Per-Page)">AES-256-GCM (Per-Page)</option>
                    <option value="ChaCha20-Poly1305 (RISC-V)">ChaCha20-Poly1305 (RISC-V)</option>
                  </select>
                </div>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCreatePanel(false)}
                    className="px-3 py-1.5 rounded-lg text-xs text-neutral-400 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400 text-xs font-medium text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
                  >
                    Desplegar Enclave
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {enclaves.map((enc) => {
                const isSelected = enc.id === selectedEnclave.id;
                const usagePct = Math.min(
                  100,
                  Math.round((enc.memoryUsedMb / enc.memoryAllocatedMb) * 100)
                );

                return (
                  <button
                    key={enc.id}
                    onClick={() => setSelectedEnclaveId(enc.id)}
                    className={`w-full text-left p-4 rounded-xl border transition cursor-pointer space-y-3 ${
                      isSelected
                        ? "bg-neutral-900 border-cyan-400/70"
                        : "bg-neutral-950 border-white/10 hover:border-white/25"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-xs font-mono text-neutral-400">
                          <span>{enc.id}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-cyan-400">{enc.layer}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-white">{enc.name}</h3>
                        <p className="text-xs text-neutral-400 line-clamp-1">{enc.role}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className={`text-xs font-mono font-medium ${
                            enc.status === "SEALED"
                              ? "text-emerald-400"
                              : enc.status === "ATTESTING"
                              ? "text-cyan-300"
                              : "text-amber-400"
                          }`}
                        >
                          {enc.status === "SEALED"
                            ? "SELLADO"
                            : enc.status === "ATTESTING"
                            ? "ATESTANDO"
                            : "PAUSADO"}
                        </span>
                        <div className="text-[11px] font-mono text-neutral-500 mt-0.5">
                          {enc.hardware}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400 tabular-nums">
                        <span>
                          RAM Cifrada: {enc.memoryUsedMb} / {enc.memoryAllocatedMb} MB ({usagePct}%)
                        </span>
                        <span className="text-cyan-300">{enc.encryptionThroughputGbps} GB/s</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-black overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            enc.status === "PAUSED" ? "bg-amber-500" : "bg-cyan-400"
                          }`}
                          style={{ width: `${usagePct}%` }}
                        />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT CONFIGURATION PANEL FOR SELECTED ENCLAVE */}
          <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
                  <span>{selectedEnclave.id}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedEnclave.runtime}</span>
                </div>
                <h2 className="text-lg font-semibold text-white mt-0.5">
                  Configuración del Enclave: {selectedEnclave.name}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={handleRotateEphemeralKeys}
                  disabled={isRotatingKeys}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 bg-black hover:border-cyan-400/50 text-xs font-medium text-neutral-200 transition cursor-pointer disabled:opacity-50"
                >
                  <Key className={`w-3.5 h-3.5 text-amber-400 ${isRotatingKeys ? "animate-spin" : ""}`} />
                  <span>{isRotatingKeys ? "Rotando..." : "Rotar Clave Efímera"}</span>
                </button>

                <button
                  onClick={handleRunRemoteAttestation}
                  disabled={isAttesting}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-xs font-medium text-emerald-300 transition cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className={`w-3.5 h-3.5 ${isAttesting ? "animate-pulse" : ""}`} />
                  <span>{isAttesting ? "Verificando..." : "Atestación Remota"}</span>
                </button>
              </div>
            </div>

            {/* HARDWARE & CRYPTO SELECTORS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Arquitectura TEE de Hardware</span>
                </label>
                <select
                  value={selectedEnclave.hardware}
                  onChange={(e) =>
                    updateSelectedEnclave({ hardware: e.target.value as TeeHardwareType })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="RISC-V Keystone PMP">RISC-V Keystone PMP (Reinax OS)</option>
                  <option value="AMD SEV-SNP">AMD SEV-SNP (Encrypted VMs)</option>
                  <option value="Intel TDX / SGX v2">Intel TDX / SGX v2 (MKTME)</option>
                  <option value="AWS Nitro Enclave">AWS Nitro Enclave (Isolated vCPU)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Suite de Cifrado de Memoria</span>
                </label>
                <select
                  value={selectedEnclave.cipher}
                  onChange={(e) =>
                    updateSelectedEnclave({ cipher: e.target.value as CipherSuiteType })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="AES-256-XTS (MKTME)">AES-256-XTS (MKTME Hardware)</option>
                  <option value="AES-256-GCM (Per-Page)">AES-256-GCM (Por Página + MAC)</option>
                  <option value="ChaCha20-Poly1305 (RISC-V)">ChaCha20-Poly1305 (RISC-V Vector)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                  <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                  <span>Modo de Aislamiento Cognitivo</span>
                </label>
                <select
                  value={selectedEnclave.isolationMode}
                  onChange={(e) =>
                    updateSelectedEnclave({ isolationMode: e.target.value as IsolationMode })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="AISLAMIENTO ESTRICTO (ZERO-COPY)">
                    Aislamiento Estricto (Zero-Copy)
                  </option>
                  <option value="ESPEJO COGNITIVO (EPHEMERAL RAM)">
                    Espejo Cognitivo (RAM Efímera sin Estado)
                  </option>
                  <option value="AUDITORÍA ZKP (SOLO LECTURA)">
                    Auditoría ZKP (Solo Lectura / Sin Firma)
                  </option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-neutral-300 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Memoria EPC Reservada (MB)</span>
                </label>
                <select
                  value={selectedEnclave.memoryAllocatedMb}
                  onChange={(e) =>
                    updateSelectedEnclave({ memoryAllocatedMb: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value={1024}>1,024 MB (Micro-Kernel)</option>
                  <option value={2048}>2,048 MB (Estándar Agente)</option>
                  <option value={3072}>3,072 MB (Alta Concurrencia)</option>
                  <option value={4096}>4,096 MB (Tensores GeoBio)</option>
                  <option value={8192}>8,192 MB (Simulación Cuántica)</option>
                </select>
              </div>
            </div>

            {/* SLIDERS: FREQUENCY FILTER & EPHEMERAL TTL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-xl bg-black/60 border border-white/10">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-300 flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Filtro de Frecuencia Anti-Inyección</span>
                  </span>
                  <span className="font-mono text-cyan-400 font-semibold tabular-nums">
                    {selectedEnclave.frequencyFilterHz} Hz
                  </span>
                </div>
                <input
                  type="range"
                  min={16}
                  max={240}
                  step={8}
                  value={selectedEnclave.frequencyFilterHz}
                  onChange={(e) =>
                    updateSelectedEnclave({ frequencyFilterHz: Number(e.target.value) })
                  }
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <p className="text-[11px] text-neutral-500">
                  Regula la cadencia máxima de inferencia y anonimiza metadatos entrantes.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-300 flex items-center gap-1.5">
                    <Sliders className="w-3.5 h-3.5 text-amber-400" />
                    <span>TTL de Purga RAM (zeroize)</span>
                  </span>
                  <span className="font-mono text-amber-400 font-semibold tabular-nums">
                    {selectedEnclave.ephemeralTtlSec} seg
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={selectedEnclave.ephemeralTtlSec}
                  onChange={(e) =>
                    updateSelectedEnclave({ ephemeralTtlSec: Number(e.target.value) })
                  }
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <p className="text-[11px] text-neutral-500">
                  Ciclo automático de borrado seguro en Rust sin persistencia de intenciones.
                </p>
              </div>
            </div>

            {/* SECURITY POLICY TOGGLES */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  key: "zeroizeOnExit" as const,
                  label: "Purga Zeroize al Cerrar Contexto",
                  desc: "Sobrescribe buffers RAM con ceros tras cada inferencia.",
                },
                {
                  key: "blockNonOracleEgress" as const,
                  label: "Bloquear Egreso No-Oráculo",
                  desc: "Impide tráfico saliente fuera de canales autorizados.",
                },
                {
                  key: "deterministicPostValidation" as const,
                  label: "Validador Determinista Post-IA",
                  desc: "Exige filtro matemático Capa 2 antes de consolidar estado.",
                },
                {
                  key: "reinaxSyscallsEnabled" as const,
                  label: "Syscalls Optimizadas Reinax OS",
                  desc: "Canal directo Zero-Copy entre Tokio y hardware RISC-V.",
                },
              ].map((item) => {
                const enabled = selectedEnclave[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => updateSelectedEnclave({ [item.key]: !enabled })}
                    className={`p-3.5 rounded-xl border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                      enabled
                        ? "bg-emerald-950/20 border-emerald-500/40"
                        : "bg-black/50 border-white/10"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-medium text-white">{item.label}</div>
                      <div className="text-[11px] text-neutral-400">{item.desc}</div>
                    </div>
                    <span
                      className={`text-[11px] font-mono font-semibold shrink-0 mt-0.5 ${
                        enabled ? "text-emerald-400" : "text-neutral-500"
                      }`}
                    >
                      {enabled ? "ACTIVO" : "INACTIVO"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* CRYPTOGRAPHIC IDENTITY & MEASUREMENT HASHES */}
            <div className="p-4 rounded-xl bg-black/70 border border-white/10 space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-400">Medición MRENCLAVE (SHA-384)</span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-cyan-300 truncate max-w-[260px] sm:max-w-[340px]">
                    {selectedEnclave.mrEnclaveHash}
                  </span>
                  <button
                    onClick={() => handleCopy(selectedEnclave.mrEnclaveHash, "mr")}
                    className="text-neutral-400 hover:text-white cursor-pointer"
                    title="Copiar hash MRENCLAVE"
                  >
                    {copiedId === "mr" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-400">Huella de Clave Efímera RAM</span>
                <div className="flex items-center gap-2">
                  <span className="text-amber-300">{selectedEnclave.ephemeralKeyFingerprint}</span>
                  <button
                    onClick={() => handleCopy(selectedEnclave.ephemeralKeyFingerprint, "key")}
                    className="text-neutral-400 hover:text-white cursor-pointer"
                    title="Copiar huella de clave"
                  >
                    {copiedId === "key" ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-400">Espacio Vectorial Aislado</span>
                <span className="text-neutral-200">{selectedEnclave.vectorSpaceId}</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-400">Última Atestación Verificada</span>
                <span className="text-emerald-400">{selectedEnclave.lastAttestationUtc}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ATTESTATION AUDIT TABLE & SOVEREIGN STACK SUMMARY */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* ATTESTATION LOG TABLE */}
          <div className="lg:col-span-8 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Registro Criptográfico de Atestaciones & Rotación
                </h2>
                <p className="text-xs text-neutral-400">
                  Auditoría verificable sin almacenamiento de claves privadas ni datos personales
                </p>
              </div>
              <button
                onClick={() => handleZeroizeMemory("SINGLE")}
                className="px-3 py-1.5 rounded-lg border border-white/15 bg-black hover:border-amber-400/50 text-xs text-amber-300 transition cursor-pointer"
              >
                Purgar Enclave Actual
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-400">
                    <th className="py-2.5 pr-4 font-medium">Hora UTC</th>
                    <th className="py-2.5 pr-4 font-medium">Enclave</th>
                    <th className="py-2.5 pr-4 font-medium">Hardware TEE</th>
                    <th className="py-2.5 pr-4 font-medium">MRENCLAVE / Nonce</th>
                    <th className="py-2.5 font-medium text-right">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {attestationLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-4 text-neutral-300 tabular-nums">{log.timestamp}</td>
                      <td className="py-2.5 pr-4 text-cyan-300">{log.enclaveId}</td>
                      <td className="py-2.5 pr-4 text-neutral-400">{log.hardware}</td>
                      <td className="py-2.5 pr-4 text-neutral-400">
                        <span>{log.mrEnclave}</span>
                        <span className="text-neutral-600 ml-2">({log.nonce})</span>
                      </td>
                      <td className="py-2.5 text-right">
                        <span
                          className={
                            log.result === "VERIFIED_OK" ||
                            log.result === "INTEGRITY_VERIFIED" ||
                            log.result === "INJECTION_NEUTRALIZED"
                              ? "text-emerald-400"
                              : log.result === "KEY_ROTATED"
                              ? "text-cyan-400"
                              : "text-amber-400"
                          }
                        >
                          {log.result === "VERIFIED_OK"
                            ? "VERIFICADO"
                            : log.result === "INTEGRITY_VERIFIED"
                            ? "INTEGRIDAD OK"
                            : log.result === "INJECTION_NEUTRALIZED"
                            ? "INYECCIÓN BLOQUEADA"
                            : log.result === "KEY_ROTATED"
                            ? "CLAVE ROTADA"
                            : "RAM PURGADA"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ARCHITECTURAL GUARANTEES PANEL */}
          <div className="lg:col-span-4 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <div className="border-b border-white/10 pb-3">
              <h2 className="text-base font-semibold text-white">
                Garantías de Soberanía TEE
              </h2>
              <p className="text-xs text-neutral-400">
                Estándares de ciber-inmunidad y cumplimiento institucional
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1">
                <div className="font-medium text-white flex items-center gap-2">
                  <Binary className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Reinax OS & Controlador RISC-V</span>
                </div>
                <p className="text-neutral-400 leading-relaxed">
                  Micro-kernels inmutables con Tauri Zero-Copy UI, bucle Tokio y almacenamiento efímero RocksDB cifrado en memoria.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1">
                <div className="font-medium text-white flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Segregación Patrimonial & Contextos</span>
                </div>
                <p className="text-neutral-400 leading-relaxed">
                  Cada agente opera en su espacio vectorial aislado (Pinecone/PostgreSQL), protegiendo la Marca Unipersonal (NIT 1042422227-1) bajo Decisión 486 CAN.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1">
                <div className="font-medium text-white flex items-center gap-2">
                  <Server className="w-3.5 h-3.5 text-amber-400" />
                  <span>Autonomía Operativa (CFO Verified)</span>
                </div>
                <p className="text-neutral-400 leading-relaxed">
                  Costo de nodos Rust Actix-web y enclaves TEE ($140.00 USD / mes) cubierto al 100% por el rendimiento auditado de reservas de Litio Estratégico.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
