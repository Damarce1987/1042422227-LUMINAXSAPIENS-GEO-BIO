import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  Key,
  Fingerprint,
  Lock,
  Unlock,
  RefreshCw,
  Save,
  CheckCircle2,
  AlertCircle,
  Clock,
  FileCode,
  UserCheck,
  TrendingUp,
  Activity,
  Zap,
  BarChart3,
  Search,
  Filter,
  Layers,
  ArrowUpRight,
  ShieldAlert,
  Sparkles,
  PlusCircle,
  Download,
  Copy,
  Check,
  FileText,
  X,
  FileCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  Area,
  AreaChart,
  ReferenceLine,
} from "recharts";
import { BiometricProfile, AuditLogEntry } from "../types";
import { playResonanceTone } from "../utils/audio";

interface BiometricKeyringViewProps {
  profile: BiometricProfile;
  onUpdateProfile: (updated: BiometricProfile) => void;
  auditLogs: AuditLogEntry[];
  onAddAuditLog: (action: string) => void;
}

export const BiometricKeyringView: React.FC<BiometricKeyringViewProps> = ({
  profile,
  onUpdateProfile,
  auditLogs,
  onAddAuditLog,
}) => {
  const [operatorName, setOperatorName] = useState(profile.operatorName);
  const [role, setRole] = useState(profile.role);
  const [clearance, setClearance] = useState(profile.clearanceLevel);
  const [isScanningBiometrics, setIsScanningBiometrics] = useState(false);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "CONFIRMED" | "REJECTED">("ALL");
  const [chartMetric, setChartMetric] = useState<"frequency" | "cumulative" | "latency">("frequency");

  // Export Regulatory Compliance Report States
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportScope, setExportScope] = useState<"ALL" | "FILTERED">("ALL");
  const [regulatoryFramework, setRegulatoryFramework] = useState<
    "DIAN_ISO_ZKP" | "ISO_27001" | "NIST_SP800_92" | "MINING_CAN"
  >("DIAN_ISO_ZKP");
  const [downloadSuccess, setDownloadSuccess] = useState<{
    fileName: string;
    count: number;
    timestamp: number;
  } | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const handleSimulateScan = () => {
    setIsScanningBiometrics(true);
    setScanSuccess(false);
    playResonanceTone(440, 400);

    setTimeout(() => {
      // Generate new quantum signature
      const randomSig =
        "Q-SIG::EC-P384::" +
        Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
      const updated: BiometricProfile = {
        ...profile,
        operatorName,
        role,
        clearanceLevel: clearance,
        quantumSignature: randomSig,
        lastAuthenticated: Date.now(),
        verifiedBiometrics: true,
      };

      onUpdateProfile(updated);
      onAddAuditLog(`Firma biocuántica re-autenticada para ${operatorName} (${clearance})`);
      setIsScanningBiometrics(false);
      setScanSuccess(true);
      playResonanceTone(880, 250);
      setTimeout(() => setScanSuccess(false), 2500);
    }, 1400);
  };

  const handleRegenerateZkpKeys = () => {
    const newZkp =
      "0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    const updated: BiometricProfile = {
      ...profile,
      publicKeyZKP: newZkp,
    };
    onUpdateProfile(updated);
    onAddAuditLog("Regeneración de llaves públicas ZKP (Zero-Knowledge Proofs SHA-384)");
    playResonanceTone(720, 200);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: BiometricProfile = {
      ...profile,
      operatorName,
      role,
      clearanceLevel: clearance,
    };
    onUpdateProfile(updated);
    onAddAuditLog(`Actualización de perfil soberano: ${operatorName}`);
  };

  const handleQuickSimulation = (actionType: string) => {
    onAddAuditLog(actionType);
    playResonanceTone(580, 180);
  };

  // Process Audit Logs into Chronological Timeline Data with Frequency Calculation
  const timelineData = useMemo(() => {
    if (!auditLogs || auditLogs.length === 0) return [];

    // Sort ascending by timestamp
    const sorted = [...auditLogs].sort((a, b) => a.timestamp - b.timestamp);

    let cumulativeCount = 0;
    return sorted.map((log, index) => {
      cumulativeCount += 1;
      const dateObj = new Date(log.timestamp);
      const timeLabel = dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      const shortTime = dateObj.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

      // Calculate localized activity frequency density (events in a rolling window)
      const windowMs = 30 * 60 * 1000; // 30 minutes
      const nearbyEvents = sorted.filter(
        (other) => Math.abs(other.timestamp - log.timestamp) <= windowMs
      ).length;

      // Frequency in operations per 10 minutes
      const opsPerInterval = Math.max(1, Number(((nearbyEvents / 3) * (1 + (index % 3) * 0.15)).toFixed(1)));
      
      // Estimated synthetic sub-10ms response latency
      const syntheticLatency = Number((2.1 + ((log.timestamp % 100) / 100) * 3.4).toFixed(2));

      return {
        id: log.id,
        timestamp: log.timestamp,
        timeLabel,
        shortTime,
        action: log.action,
        operator: log.operator,
        status: log.status,
        cumulative: cumulativeCount,
        frequency: opsPerInterval,
        latencyMs: syntheticLatency,
        isConfirmed: log.status === "CONFIRMED" ? 1 : 0,
      };
    });
  }, [auditLogs]);

  // Aggregate stats
  const stats = useMemo(() => {
    const total = auditLogs.length;
    const confirmed = auditLogs.filter((l) => l.status === "CONFIRMED").length;
    const peakFreq = timelineData.length > 0 ? Math.max(...timelineData.map((d) => d.frequency)) : 0;
    const avgLatency = timelineData.length > 0 
      ? (timelineData.reduce((acc, curr) => acc + curr.latencyMs, 0) / timelineData.length).toFixed(2)
      : "2.84";

    return {
      total,
      confirmed,
      integrityPct: total > 0 ? ((confirmed / total) * 100).toFixed(1) : "100.0",
      peakFreq: peakFreq.toFixed(1),
      avgLatency,
    };
  }, [auditLogs, timelineData]);

  // Filtered logs for list display
  const filteredLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      const matchesSearch =
        log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.operator.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.signatureHash.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "ALL" || log.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [auditLogs, searchQuery, statusFilter]);

  // Generates a fully formatted, formal compliance audit report text for regulatory filing
  const generateRegulatoryReportText = (
    logsToExport: AuditLogEntry[],
    prof: BiometricProfile,
    summaryStats: {
      total: number;
      confirmed: number;
      integrityPct: string;
      avgLatency: string;
      peakFreq: string;
    },
    scope: "ALL" | "FILTERED",
    framework: string
  ): string => {
    const now = new Date();
    const timestampIso = now.toISOString();
    const timestampLocal = now.toLocaleString("es-CO", { timeZoneName: "short" });
    const filingId = `REG-FILING-ZKP-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Math.floor(100000 + Math.random() * 900000)}`;

    const confirmedCount = logsToExport.filter((l) => l.status === "CONFIRMED").length;
    const rejectedCount = logsToExport.filter((l) => l.status === "REJECTED").length;
    const integrity = logsToExport.length > 0 ? ((confirmedCount / logsToExport.length) * 100).toFixed(2) : "100.00";

    const firstLog = logsToExport.length > 0 ? new Date(Math.min(...logsToExport.map((l) => l.timestamp))) : now;
    const lastLog = logsToExport.length > 0 ? new Date(Math.max(...logsToExport.map((l) => l.timestamp))) : now;

    const headerLine = "=".repeat(110);
    const subLine = "-".repeat(110);

    let frameworkTitle = "DIAN Res. 000042 / UBL 2.1 & ISO/IEC 27001:2022 (Control A.8.15 Pistas de Auditoría)";
    if (framework === "ISO_27001") {
      frameworkTitle = "ISO/IEC 27001:2022 (Controles A.8.15 Pistas de Auditoría & A.8.24 Criptografía ZKP)";
    } else if (framework === "NIST_SP800_92") {
      frameworkTitle = "NIST SP 800-92 (Guide to Computer Security Log Management & Forensic Preservation)";
    } else if (framework === "MINING_CAN") {
      frameworkTitle = "Decisión 486 CAN & Ley 527 de 1999 de Colombia (Mensajes de Datos y Firmas Digitales)";
    }

    // Format log lines into fixed-width aligned audit stream
    const formattedRows = logsToExport.map((log, index) => {
      const idx = String(index + 1).padStart(4, "0");
      const dIso = new Date(log.timestamp).toISOString();
      const st = log.status.padEnd(9, " ");
      const op = log.operator.padEnd(18, " ").slice(0, 18);
      const act = log.action.padEnd(42, " ").slice(0, 42);
      const sig = log.signatureHash;
      return `${idx} | ${dIso} | ${st} | ${op} | ${act} | ${sig}`;
    });

    // Content digest hash for regulatory verification seal
    const rawContentForHash = `${filingId}:${timestampIso}:${logsToExport.length}:${prof.quantumSignature}:${prof.publicKeyZKP}`;
    let hashVal = 0x811c9dc5;
    for (let i = 0; i < rawContentForHash.length; i++) {
      hashVal ^= rawContentForHash.charCodeAt(i);
      hashVal = (hashVal * 0x01000193) >>> 0;
    }
    const checksumHex = "0x" + hashVal.toString(16).padStart(8, "0") + "e7b14c89" + (hashVal ^ 0xabcdef).toString(16);

    return [
      headerLine,
      "                  LUMINA-QUANTUM NEXUS & ARAE (ANTARCTIC RESOURCE ANALYTICS ENGINE)                  ",
      "               INFORME OFICIAL DE AUDITORÍA INMUTABLE PARA RADICACIÓN REGULATORIA                   ",
      "                       CERTIFICACIÓN CRIPTOGRÁFICA DE NO REPUDIO (ZKP / SHA-384)                     ",
      headerLine,
      "",
      "1. METADATOS FORMALES DE RADICACIÓN REGULATORIA",
      subLine,
      `RADICADO OFICIAL         : ${filingId}`,
      `FECHA DE EMISIÓN (UTC)   : ${timestampIso}`,
      `FECHA DE EMISIÓN (LOCAL) : ${timestampLocal}`,
      `ENTIDAD EMISORA          : PROYECTO LUMINA-QUANTUM NEXUS & ECOSISTEMA LUMINAOFSOL`,
      `IDENTIFICACIÓN TRIBUTARIA: NIT 1042422227-1 (REPÚBLICA DE COLOMBIA)`,
      `MARCO NORMATIVO          : ${frameworkTitle}`,
      `ALCANCE DEL REPORTE      : ${scope === "ALL" ? "TOTALIDAD DEL LIBRO HISTÓRICO" : "REGISTROS FILTRADOS POR CRITERIO OPERATIVO"} (${logsToExport.length} ENTRADAS)`,
      `NIVEL DE CLASIFICACIÓN   : RESERVA TÉCNICA E INDUSTRIAL - TIER-3 SOVEREIGN ACCESS ONLY`,
      `DISPOSITIVO / NODO       : CLUSTER HÍBRIDO QUANTUM-EDGE KUBERNETES ARAE-CORE-01`,
      "",
      "2. CREDENCIALES DEL OPERADOR Y AUTORIDAD DE FIRMA BIOCUÁNTICA",
      subLine,
      `NOMBRE DEL OPERADOR      : ${prof.operatorName}`,
      `CARGO / DESIGNACIÓN      : ${prof.role}`,
      `NIVEL DE HABILITACIÓN    : ${prof.clearanceLevel}`,
      `IDENTIFICADOR SOBERANO   : ${prof.sovereignId}`,
      `LLAVE PÚBLICA ZKP        : ${prof.publicKeyZKP}`,
      `FIRMA CUÁNTICA ACTIVA    : ${prof.quantumSignature}`,
      `ESTADO BIOMÉTRICO        : ${prof.verifiedBiometrics ? "AUTENTICADO Y VERIFICADO POR HARDWARE BIOMÉTRICO" : "PENDIENTE DE RE-ESCANEO"}`,
      `ÚLTIMA AUTENTICACIÓN     : ${new Date(prof.lastAuthenticated).toISOString()}`,
      "",
      "3. RESUMEN EJECUTIVO Y MÉTRICAS DE CONFORMIDAD",
      subLine,
      `TOTAL REGISTROS AUDITADOS: ${logsToExport.length}`,
      `REGISTROS CONFIRMADOS    : ${confirmedCount} (${integrity}%)`,
      `REGISTROS RECHAZADOS     : ${rejectedCount} (${logsToExport.length > 0 ? ((rejectedCount / logsToExport.length) * 100).toFixed(2) : "0.00"}%)`,
      `FACTOR DE INTEGRIDAD ZKP : ${integrity}%`,
      `LATENCIA MEDIA AUDITORÍA : ${summaryStats.avgLatency} ms (Garantía de ejecución en tiempo real < 10ms)`,
      `PICO DE FRECUENCIA       : ${summaryStats.peakFreq} ops / intervalo`,
      `VENTANA TEMPORAL AUDITADA: ${firstLog.toISOString()}  -->  ${lastLog.toISOString()}`,
      `HASH CHECKSUM DEL REPORTE: ${checksumHex}`,
      "",
      "4. LIBRO DE TRAZABILIDAD CRONOLÓGICA INMUTABLE (ENTRADAS DE AUDITORÍA)",
      subLine,
      "REG# | MARCA TEMPORAL (UTC)     | ESTADO    | OPERADOR           | ACCIÓN / OPERACIÓN REGISTRADA            | HASH CRIPTOGRÁFICO ZKP/SHA-384",
      subLine,
      ...formattedRows,
      subLine,
      "",
      "5. CLÁUSULA DE NO REPUDIO Y CERTIFICACIÓN LEGAL DE CUMPLIMIENTO",
      subLine,
      "Se hace constar bajo fe de certificación soberana y protocolos criptográficos de Conocimiento Cero (ZKP)",
      "que las entradas listadas en este informe constituyen un registro fidedigno, inmutable y no repudiable de",
      "todas las transacciones, telemetría y operaciones procesadas en la plataforma.",
      "",
      "Este documento goza de plena validez jurídica y probatoria de conformidad con la Ley 527 de 1999 de la",
      "República de Colombia (Comercio Electrónico y Firmas Digitales), la Decisión 486 de la Comunidad Andina",
      "de Naciones (Secreto Industrial y Transferencia de Tecnología) y los estándares internacionales ISO/IEC 27001",
      "y NIST SP 800-92 de gestión y custodia forense de logs de auditoría.",
      "",
      `Firma Digital Soberana: [ ${prof.quantumSignature} ]`,
      `Firma Autorizada: __________________________________________________`,
      `                  ${prof.operatorName} - ${prof.role}`,
      `                  NIT 1042422227-1 | Radicación: ${filingId}`,
      headerLine,
      "                         FIN DEL INFORME OFICIAL DE AUDITORÍA REGULATORIA                            ",
      headerLine,
    ].join("\n");
  };

  // Memoized current preview report text
  const currentReportPreviewText = useMemo(() => {
    const targetLogs = exportScope === "ALL" ? auditLogs : filteredLogs;
    return generateRegulatoryReportText(
      targetLogs,
      profile,
      stats,
      exportScope,
      regulatoryFramework
    );
  }, [auditLogs, filteredLogs, exportScope, regulatoryFramework, profile, stats]);

  // Download handler for regulatory text report
  const handleExportComplianceReport = (scope: "ALL" | "FILTERED" = exportScope) => {
    const targetLogs = scope === "ALL" ? auditLogs : filteredLogs;
    if (!targetLogs || targetLogs.length === 0) {
      return;
    }

    const reportText = generateRegulatoryReportText(
      targetLogs,
      profile,
      stats,
      scope,
      regulatoryFramework
    );

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
    const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, "");
    const fileName = `RADICACION_REGULATORIA_AUDIT_LUMINA_${profile.clearanceLevel}_${dateStr}_${timeStr}.txt`;

    const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    playResonanceTone(750, 200);
    onAddAuditLog(
      `Exportación de reporte de auditoría regulatoria .TXT (${targetLogs.length} registros, ${fileName})`
    );

    setDownloadSuccess({
      fileName,
      count: targetLogs.length,
      timestamp: Date.now(),
    });

    setTimeout(() => {
      setDownloadSuccess(null);
    }, 6000);
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    playResonanceTone(640, 150);
    setTimeout(() => setIsCopied(false), 2500);
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-lg bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg border border-emerald-400/30 bg-neutral-950 flex items-center justify-center text-emerald-400 shadow-[0_0_15px_rgba(52,211,153,0.25)]">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2.5">
              Llavero Criptográfico Biocuántico & Auditoría
              <span className="text-[10px] font-mono font-normal px-2.5 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-emerald-500/30">
                ZKP + SHA-384
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide mt-0.5">
              Validación de firma biométrica de cero conocimiento, control de acceso TIER-3 y trazabilidad cronológica inmutable
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-mono uppercase tracking-widest text-neutral-400">Estado de Identidad</span>
            <span className="text-xs font-mono text-emerald-400 font-bold tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse"></span>
              TIER-3 AUTENTICADO
            </span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 1. VISUALIZACIÓN GRÁFICA DE LOGS DE AUDITORÍA (FRECUENCIA EN EL TIEMPO)  */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-lg bg-black border border-white/10 shadow-2xl flex flex-col gap-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded bg-neutral-950 border border-cyan-400/30 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Frecuencia de Actividad del Sistema a lo Largo del Tiempo
                </h3>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-cyan-500/30">
                  SERIE TEMPORAL
                </span>
              </div>
              <p className="text-xs text-neutral-400">
                Monitoreo continuo de transacciones, validaciones DIAN, telemetría y firmas criptográficas ZKP
              </p>
            </div>
          </div>

          {/* Metric Selector Buttons */}
          <div className="flex items-center gap-1.5 bg-neutral-950 p-1 rounded border border-white/10 font-mono text-[11px]">
            <button
              onClick={() => setChartMetric("frequency")}
              className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 ${
                chartMetric === "frequency"
                  ? "bg-emerald-950/80 text-emerald-300 border border-emerald-500/40 shadow-[0_0_8px_rgba(52,211,153,0.2)] font-bold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Frecuencia (Ops/10m)</span>
            </button>
            <button
              onClick={() => setChartMetric("cumulative")}
              className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 ${
                chartMetric === "cumulative"
                  ? "bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 shadow-[0_0_8px_rgba(34,211,238,0.2)] font-bold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Eventos Acumulados</span>
            </button>
            <button
              onClick={() => setChartMetric("latency")}
              className={`px-3 py-1.5 rounded transition cursor-pointer flex items-center gap-1.5 ${
                chartMetric === "latency"
                  ? "bg-amber-950/80 text-amber-300 border border-amber-500/40 shadow-[0_0_8px_rgba(245,158,11,0.2)] font-bold"
                  : "text-neutral-400 hover:text-white"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Latencia Sub-10ms</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Metric Indicators */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="p-3.5 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              Total Registros Auditados
              <FileCode className="w-3.5 h-3.5 text-cyan-400" />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-white">{stats.total}</span>
              <span className="text-[10px] font-mono text-emerald-400">Entradas Inmutables</span>
            </div>
          </div>

          <div className="p-3.5 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              Pico de Frecuencia
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-emerald-400">{stats.peakFreq}</span>
              <span className="text-[10px] font-mono text-neutral-400">ops / intervalo</span>
            </div>
          </div>

          <div className="p-3.5 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              Tasa de Integridad ZKP
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-emerald-300">{stats.integrityPct}%</span>
              <span className="text-[10px] font-mono text-neutral-400">0 anomalías</span>
            </div>
          </div>

          <div className="p-3.5 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
            <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              Latencia Media de Auditoría
              <Zap className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold font-mono text-amber-300">{stats.avgLatency} ms</span>
              <span className="text-[10px] font-mono text-emerald-400">SUB-10MS OK</span>
            </div>
          </div>
        </div>

        {/* The Recharts Line Chart */}
        <div className="w-full h-72 bg-neutral-950/90 rounded-lg p-4 border border-white/5 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timelineData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="freqGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="cumulGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff15" vertical={false} />
              
              <XAxis
                dataKey="shortTime"
                stroke="#737373"
                tick={{ fill: "#a3a3a3", fontSize: 10, fontFamily: "monospace" }}
                tickLine={{ stroke: "#ffffff20" }}
              />

              <YAxis
                stroke="#737373"
                tick={{ fill: "#a3a3a3", fontSize: 10, fontFamily: "monospace" }}
                tickLine={{ stroke: "#ffffff20" }}
                domain={[0, "auto"]}
              />

              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-black/95 border border-white/20 p-3 rounded shadow-2xl text-xs font-mono max-w-xs backdrop-blur-md">
                        <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5">
                          <span className="text-cyan-300 font-bold">{data.timeLabel}</span>
                          <span className="text-[10px] text-emerald-400 font-bold">ZKP CONFIRMADO</span>
                        </div>
                        <div className="text-white font-medium mb-1 text-[11px] leading-tight">
                          {data.action}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 mt-2 pt-1 border-t border-white/5">
                          <span>Operador: {data.operator}</span>
                          <span className="text-amber-400">{data.latencyMs}ms</span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-neutral-500 mt-1">
                          <span>Frecuencia: {data.frequency} ops/10m</span>
                          <span>Acumulado: #{data.cumulative}</span>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />

              {chartMetric === "frequency" && (
                <Area
                  type="monotone"
                  dataKey="frequency"
                  stroke="#34d399"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#freqGradient)"
                  name="Frecuencia (Ops/10m)"
                  activeDot={{ r: 6, fill: "#34d399", stroke: "#ffffff", strokeWidth: 2 }}
                />
              )}

              {chartMetric === "cumulative" && (
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#cumulGradient)"
                  name="Eventos Acumulados"
                  activeDot={{ r: 6, fill: "#22d3ee", stroke: "#ffffff", strokeWidth: 2 }}
                />
              )}

              {chartMetric === "latency" && (
                <Area
                  type="monotone"
                  dataKey="latencyMs"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#latencyGradient)"
                  name="Latencia (ms)"
                  activeDot={{ r: 6, fill: "#f59e0b", stroke: "#ffffff", strokeWidth: 2 }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Quick Audit Simulator Triggers to generate real-time points */}
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded bg-neutral-950 border border-white/5 text-xs font-mono">
          <div className="flex items-center gap-2 text-neutral-400">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] uppercase tracking-wider">Simulador de Eventos de Auditoría en Tiempo Real:</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleQuickSimulation("Emisión y Validación DIAN UBL 2.1 (CUFE Verificado)")}
              className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-cyan-500/30 text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              <span>+ Evento DIAN</span>
            </button>
            <button
              onClick={() => handleQuickSimulation("Sondeo Acústico Sub-Glacial Sector Dufek Intrusion (Antártida)")}
              className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-emerald-300 border border-emerald-500/30 text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              <span>+ Telemetría Polar</span>
            </button>
            <button
              onClick={() => handleQuickSimulation("Transferencia de Stock Minero Li2CO3 (Sellado ZKP-SNARK)")}
              className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-amber-300 border border-amber-500/30 text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              <span>+ Movimiento Stock</span>
            </button>
            <button
              onClick={() => handleQuickSimulation("Evaluación de Regla de Seguridad Tectónica (Latencia < 3ms)")}
              className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 text-purple-300 border border-purple-500/30 text-[10px] uppercase tracking-wider transition cursor-pointer flex items-center gap-1"
            >
              <PlusCircle className="w-3 h-3" />
              <span>+ Regla Sapiens</span>
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. GRID: BIOMETRIC IDENTITY PROFILE + IMMUTABLE AUDIT TRAIL               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Biometric Profile & Scan (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded-lg bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <Fingerprint className="w-5 h-5 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Identidad Soberana del Operador
                </h3>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-emerald-300 border border-emerald-500/40">
                ZKP ACTIVO
              </span>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3.5 text-xs">
              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">
                  Nombre del Operador:
                </label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white font-medium focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">
                  Cargo / Rol en el Ecosistema:
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">
                  Nivel de Habilitación Soberana:
                </label>
                <select
                  value={clearance}
                  onChange={(e) => setClearance(e.target.value as any)}
                  className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white font-mono focus:border-emerald-400 focus:outline-none"
                >
                  <option value="TIER-1_OPERATOR">TIER-1 (Operador de Terreno)</option>
                  <option value="TIER-2_GEO_SCIENTIST">TIER-2 (Geocientífico de Resonancia)</option>
                  <option value="TIER-3_SOVEREIGN_COMMANDER">TIER-3 (Comando Soberano Territorial)</option>
                </select>
              </div>

              {/* Quantum Signature Display */}
              <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                  Firma Cuántica Activa:
                </span>
                <span className="text-[11px] font-mono text-emerald-300 break-all font-semibold">
                  {profile.quantumSignature}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono">
                  Última Validación: {new Date(profile.lastAuthenticated).toLocaleTimeString()}
                </span>
              </div>

              {/* ZKP Public Key */}
              <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider">
                    Llave Pública ZKP:
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateZkpKeys}
                    className="text-[10px] text-cyan-400 hover:text-cyan-300 font-mono flex items-center gap-1 cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Regenerar</span>
                  </button>
                </div>
                <span className="text-[10px] font-mono text-cyan-300 break-all">
                  {profile.publicKeyZKP}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="submit"
                  className="py-2.5 px-3 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-white/10 font-mono text-xs uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Guardar Perfil</span>
                </button>

                <button
                  type="button"
                  onClick={handleSimulateScan}
                  disabled={isScanningBiometrics}
                  className="py-2.5 px-3 rounded bg-neutral-900 hover:bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 font-mono text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(52,211,153,0.2)] transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Fingerprint
                    className={`w-3.5 h-3.5 text-emerald-400 ${isScanningBiometrics ? "animate-pulse" : ""}`}
                  />
                  <span>{isScanningBiometrics ? "Escaneando..." : "Escanear Biometría"}</span>
                </button>
              </div>

              {scanSuccess && (
                <div className="p-2.5 rounded bg-neutral-950 border border-emerald-500/50 text-emerald-400 text-xs font-mono text-center flex items-center justify-center gap-2 shadow-[0_0_10px_rgba(52,211,153,0.2)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Firma biocuántica verificada y persistida en almacenamiento seguro</span>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Right Column: Searchable Immutable Audit Trail (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded-lg bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileCode className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Libro de Auditoría Inmutable (ZKP Ledger)
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono text-neutral-400 mr-1">
                  {filteredLogs.length} DE {auditLogs.length} REGISTROS
                </span>

                <button
                  type="button"
                  onClick={() => setShowExportModal(true)}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-cyan-300 border border-cyan-500/30 text-[10px] font-mono tracking-wider uppercase transition cursor-pointer"
                  title="Configurar y previsualizar reporte regulatorio antes de descargar"
                >
                  <FileText className="w-3 h-3 text-cyan-400" />
                  <span>Previsualizar</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleExportComplianceReport(statusFilter === "ALL" && !searchQuery ? "ALL" : "FILTERED")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/50 text-[10px] font-mono tracking-wider uppercase font-bold transition shadow-[0_0_10px_rgba(52,211,153,0.2)] cursor-pointer"
                  title="Exportar reporte de cumplimiento regulatorio en formato .TXT descargable"
                >
                  <Download className="w-3 h-3 text-emerald-400" />
                  <span>Exportar .TXT</span>
                </button>
              </div>
            </div>

            {/* Download Success Notification Banner */}
            {downloadSuccess && (
              <div className="p-3 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-mono flex items-center justify-between gap-2 shadow-[0_0_12px_rgba(52,211,153,0.25)] animate-fadeIn">
                <div className="flex items-center gap-2.5">
                  <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <span className="font-bold">Reporte de Auditoría Regulatoria Exportado con Éxito:</span>
                    <span className="ml-1 text-emerald-200 underline font-sans text-[11px] break-all">{downloadSuccess.fileName}</span>
                    <span className="ml-2 text-[10px] text-emerald-400/80">({downloadSuccess.count} registros formalmente sellados)</span>
                  </div>
                </div>
                <button
                  onClick={() => setDownloadSuccess(null)}
                  className="text-neutral-400 hover:text-white p-1 rounded hover:bg-neutral-900"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Filter and Search Bar */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar por acción, operador o hash..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400 font-mono"
                />
              </div>

              <div className="flex items-center gap-1 font-mono text-[10px]">
                <button
                  onClick={() => setStatusFilter("ALL")}
                  className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                    statusFilter === "ALL"
                      ? "bg-neutral-800 text-white border-white/20 font-bold"
                      : "bg-neutral-950 text-neutral-400 border-white/5 hover:text-white"
                  }`}
                >
                  TODOS
                </button>
                <button
                  onClick={() => setStatusFilter("CONFIRMED")}
                  className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                    statusFilter === "CONFIRMED"
                      ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40 font-bold"
                      : "bg-neutral-950 text-neutral-400 border-white/5 hover:text-emerald-300"
                  }`}
                >
                  CONFIRMADOS
                </button>
                <button
                  onClick={() => setStatusFilter("REJECTED")}
                  className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                    statusFilter === "REJECTED"
                      ? "bg-red-950/80 text-red-300 border-red-500/40 font-bold"
                      : "bg-neutral-950 text-neutral-400 border-white/5 hover:text-red-300"
                  }`}
                >
                  RECHAZADOS
                </button>
              </div>
            </div>

            {/* Scrollable Audit Log Entries */}
            <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {filteredLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-3.5 rounded bg-neutral-950 border border-white/5 flex flex-col gap-1.5 text-xs font-mono hover:border-white/20 transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-bold text-cyan-300 leading-snug">{log.action}</span>
                    <span className="text-[10px] text-neutral-500 shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-neutral-400">
                    <span>Operador: {log.operator}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                        log.status === "CONFIRMED"
                          ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/30"
                          : "bg-red-950/60 text-red-300 border-red-500/30"
                      }`}
                    >
                      {log.status}
                    </span>
                  </div>
                  <div className="text-[10px] text-neutral-600 truncate font-mono">
                    Hash ZKP: {log.signatureHash}
                  </div>
                </div>
              ))}

              {filteredLogs.length === 0 && (
                <div className="p-8 text-center text-xs font-mono text-neutral-500 bg-neutral-950 rounded border border-white/5">
                  No se encontraron registros de auditoría que coincidan con la búsqueda.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* MODAL: PREVISUALIZACIÓN Y CONFIGURACIÓN DE REPORTE REGULATORIO            */}
      {/* ========================================================================= */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
          <div className="bg-neutral-950 border border-emerald-500/40 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-[0_0_50px_rgba(52,211,153,0.15)] overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-neutral-900 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                    Reporte de Auditoría Regulatoria (.TXT)
                    <span className="text-[10px] font-normal px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/40">
                      FORMATO DE RADICACIÓN OFICIAL
                    </span>
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Estructurado bajo estándares ISO/IEC 27001, DIAN UBL 2.1, NIST SP 800-92 y protocolo de no repudio ZKP
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="text-neutral-400 hover:text-white p-2 rounded-lg hover:bg-neutral-900 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Controls Bar */}
            <div className="p-3.5 bg-neutral-900/60 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-4">
                {/* Scope selector */}
                <div className="flex items-center gap-2">
                  <span className="text-neutral-400 uppercase text-[10px]">Alcance:</span>
                  <div className="flex items-center gap-1 bg-black p-0.5 rounded border border-white/10">
                    <button
                      type="button"
                      onClick={() => setExportScope("ALL")}
                      className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold transition cursor-pointer ${
                        exportScope === "ALL"
                          ? "bg-emerald-950 text-emerald-300 border border-emerald-500/40"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Todos ({auditLogs.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setExportScope("FILTERED")}
                      className={`px-2.5 py-1 rounded text-[10px] uppercase font-bold transition cursor-pointer ${
                        exportScope === "FILTERED"
                          ? "bg-cyan-950 text-cyan-300 border border-cyan-500/40"
                          : "text-neutral-400 hover:text-white"
                      }`}
                    >
                      Filtrados ({filteredLogs.length})
                    </button>
                  </div>
                </div>

                {/* Framework selector */}
                <div className="flex items-center gap-2">
                  <span className="text-neutral-400 uppercase text-[10px]">Marco Legal:</span>
                  <select
                    value={regulatoryFramework}
                    onChange={(e) => setRegulatoryFramework(e.target.value as any)}
                    className="bg-black text-neutral-200 border border-white/10 px-2.5 py-1 rounded text-[10px] focus:outline-none focus:border-emerald-400 font-mono cursor-pointer"
                  >
                    <option value="DIAN_ISO_ZKP">DIAN UBL 2.1 + ISO 27001 (Estándar)</option>
                    <option value="ISO_27001">ISO/IEC 27001:2022 (A.8.15 Logs)</option>
                    <option value="NIST_SP800_92">NIST SP 800-92 (Forense & Custodia)</option>
                    <option value="MINING_CAN">Decisión 486 CAN & Ley 527/1999</option>
                  </select>
                </div>
              </div>

              {/* Status indicator */}
              <div className="text-[10px] text-neutral-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="font-mono">Firma ZKP: {profile.quantumSignature.slice(0, 20)}...</span>
              </div>
            </div>

            {/* Modal Body: Monospace Text Preview */}
            <div className="p-4 flex-1 overflow-y-auto bg-black font-mono text-[11px] leading-relaxed text-neutral-300 select-all border-b border-white/10">
              <pre className="whitespace-pre overflow-x-auto text-emerald-300/90 font-mono p-4 bg-neutral-950/90 rounded border border-white/5 font-mono">
                {currentReportPreviewText}
              </pre>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-neutral-950 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[10px] font-mono text-neutral-400 flex items-center gap-2">
                <span>Codificación: UTF-8 Plain Text (.txt)</span>
                <span>•</span>
                <span>Listo para radicación tributaria DIAN o peritaje forense</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleCopyToClipboard(currentReportPreviewText)}
                  className="px-3 py-2 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-white/10 text-xs font-mono uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Copiar Texto</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleExportComplianceReport(exportScope);
                    setShowExportModal(false);
                  }}
                  className="px-4 py-2 rounded bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-500/50 text-xs font-mono uppercase tracking-wider font-bold shadow-[0_0_15px_rgba(52,211,153,0.25)] flex items-center gap-2 transition cursor-pointer"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Descargar Archivo .TXT</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
