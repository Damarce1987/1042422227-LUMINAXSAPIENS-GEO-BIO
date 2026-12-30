import React, { useState, useMemo, useEffect } from "react";
import {
  ShieldCheck,
  Database,
  Layers,
  FileCheck2,
  RefreshCw,
  Download,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  Plus,
  Copy,
  Check,
  Users,
  Globe2,
  Lock,
  Activity,
  Scale,
  BookOpen,
  ShieldAlert,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { playResonanceTone } from "../utils/audio";

type RwaInfraTab =
  | "CLASIFICACION_SAPIENS"
  | "CHAINLINK_CONCILIACION"
  | "BRECHAS_GOBERNANZA"
  | "STACK_ROADMAP"
  | "SIG_LMX_AUDITORIA";

type SegregationLayer = "SANDBOX" | "STAGING" | "PRODUCCION";

type GovernanceRole = "TITULAR_SOBERANO" | "COLABORADORA_1_TECNICA" | "COLABORADORA_2_CONTABLE";

interface GeoBioRecord {
  id: string;
  assetName: string;
  sourceFile: string;
  postgisCoords: string;
  classification: "ACTIVO_REAL" | "SINTETICO";
  layer: SegregationLayer;
  sha256Hash: string;
  fieldActaSigned: boolean;
  emptyHashFlag: boolean;
  valuationUsd: number;
  verifiedBy: string;
  updatedAtUtc: string;
}

interface ChainlinkPorFeed {
  id: string;
  tokenSymbol: string;
  feedAddress: string;
  physicalReserveUsd: number;
  onChainSupplyUsd: number;
  collateralRatioPct: number;
  heartbeatSec: number;
  lastUpdateUtc: string;
  status: "VERIFIED_POR" | "STAGING_HOLD";
}

interface HybridReconRecord {
  id: string;
  reference: string;
  fiatChannel: string;
  fiatAmountUsd: number;
  cryptoRail: string;
  cryptoAmountUsd: number;
  varianceUsd: number;
  complianceStatus: "CONCILIADO_PRODUCCION" | "PENDIENTE_COLAB_2";
  layer: "PRODUCCION";
}

interface RegulatoryGapItem {
  id: string;
  title: string;
  domain: string;
  ownerRole: "Colaboradora 1 · Técnica" | "Colaboradora 2 · Contable-Legal";
  severity: "ALTA" | "MEDIA" | "BAJA";
  status: "ABIERTA" | "RESUELTA";
  auditHash: string;
}

interface RbacAuditEntry {
  id: string;
  timestampUtc: string;
  actor: string;
  scopeLayer: SegregationLayer;
  action: string;
  hash: string;
}

const INITIAL_GEOBIO_RECORDS: GeoBioRecord[] = [
  {
    id: "SAP-01",
    assetName: "Reserva Litio Salmueras LCE 99.4% — Bloque Norte",
    sourceFile: "sapiens_litio_lote_2026_v3.xlsx",
    postgisCoords: "EPSG:4326 (10.421°N, -74.812°W)",
    classification: "ACTIVO_REAL",
    layer: "PRODUCCION",
    sha256Hash: "8c7d14a9f02e31b5d44091a8e27c6601f9b3d4a21c09e8f1b2d4c5a6e7f89012",
    fieldActaSigned: true,
    emptyHashFlag: false,
    valuationUsd: 2590000,
    verifiedBy: "Colaboradora 1 + Web3Auth MFA",
    updatedAtUtc: "20:31:10 UTC",
  },
  {
    id: "SAP-02",
    assetName: "Crudo Acondicionado 32.4° API — Skid EPF Magdalena",
    sourceFile: "acta_campo_epf_magdalena.xlsx",
    postgisCoords: "EPSG:4326 (7.062°N, -73.854°W)",
    classification: "ACTIVO_REAL",
    layer: "PRODUCCION",
    sha256Hash: "3a19e84c7b20d114f99a31e02b44c78d1029384756abcdef0123456789abcdef",
    fieldActaSigned: true,
    emptyHashFlag: false,
    valuationUsd: 3315000,
    verifiedBy: "Colaboradora 1 + Sapiens Core",
    updatedAtUtc: "20:34:48 UTC",
  },
  {
    id: "SAP-03",
    assetName: "Muestreo Esmeraldas NI 43-101 — Lote Coscuez",
    sourceFile: "campo_esmeraldas_borrador.xlsx",
    postgisCoords: "EPSG:4326 (5.654°N, -74.189°W)",
    classification: "ACTIVO_REAL",
    layer: "STAGING",
    sha256Hash: "",
    fieldActaSigned: false,
    emptyHashFlag: true,
    valuationUsd: 1850000,
    verifiedBy: "Pendiente Depuración SHA-256",
    updatedAtUtc: "20:38:05 UTC",
  },
  {
    id: "SAP-04",
    assetName: "Simulación Estrés Tectónico Antártida (Datos Sintéticos)",
    sourceFile: "stress_test_synthetic_q4.xlsx",
    postgisCoords: "EPSG:3031 (-71.402°S, 12.115°E)",
    classification: "SINTETICO",
    layer: "SANDBOX",
    sha256Hash: "sim:0000000000000000000000000000000000000000000000000000000000000000",
    fieldActaSigned: false,
    emptyHashFlag: false,
    valuationUsd: 0,
    verifiedBy: "Aislado por Clasificador Sandbox",
    updatedAtUtc: "20:40:12 UTC",
  },
];

const INITIAL_POR_FEEDS: ChainlinkPorFeed[] = [
  {
    id: "POR-XAU",
    tokenSymbol: "xAU-Lumina",
    feedAddress: "0x71A2...94F1 (Chainlink PoR)",
    physicalReserveUsd: 3180000,
    onChainSupplyUsd: 3180000,
    collateralRatioPct: 100.0,
    heartbeatSec: 60,
    lastUpdateUtc: "20:41:02 UTC",
    status: "VERIFIED_POR",
  },
  {
    id: "POR-OIL",
    tokenSymbol: "$OIL-EPF",
    feedAddress: "0x44C8...12B0 (Chainlink PoR)",
    physicalReserveUsd: 3315000,
    onChainSupplyUsd: 3315000,
    collateralRatioPct: 100.0,
    heartbeatSec: 60,
    lastUpdateUtc: "20:41:18 UTC",
    status: "VERIFIED_POR",
  },
  {
    id: "POR-LCE",
    tokenSymbol: "$LCE-RWA",
    feedAddress: "0x90E1...7A33 (Chainlink PoR)",
    physicalReserveUsd: 2590000,
    onChainSupplyUsd: 2590000,
    collateralRatioPct: 100.0,
    heartbeatSec: 120,
    lastUpdateUtc: "20:40:50 UTC",
    status: "VERIFIED_POR",
  },
  {
    id: "POR-EMR",
    tokenSymbol: "$EMR-NI43",
    feedAddress: "0x18B3...5E99 (Staging Hold)",
    physicalReserveUsd: 1850000,
    onChainSupplyUsd: 0,
    collateralRatioPct: 0,
    heartbeatSec: 0,
    lastUpdateUtc: "En Staging (Hash Vacío)",
    status: "STAGING_HOLD",
  },
];

const INITIAL_RECON_RECORDS: HybridReconRecord[] = [
  {
    id: "FIN-901",
    reference: "Liquidación Crudo EPF · Factura DIAN SETP-990001842",
    fiatChannel: "Banco Corresponsal USD / COP",
    fiatAmountUsd: 1776000,
    cryptoRail: "USDC L2 Settlement",
    cryptoAmountUsd: 1776000,
    varianceUsd: 0,
    complianceStatus: "CONCILIADO_PRODUCCION",
    layer: "PRODUCCION",
  },
  {
    id: "FIN-902",
    reference: "Contrato Off-Take Litio LCE 99.4% — Tramo Q4",
    fiatChannel: "Fideicomiso Bóveda 1",
    fiatAmountUsd: 1295000,
    cryptoRail: "$LCE-RWA / ETH L2",
    cryptoAmountUsd: 1295000,
    varianceUsd: 0,
    complianceStatus: "CONCILIADO_PRODUCCION",
    layer: "PRODUCCION",
  },
  {
    id: "FIN-903",
    reference: "Regalía Plusvalía Toll Processing (2.5%)",
    fiatChannel: "Cuenta Corporativa NIT 1042422227-1",
    fiatAmountUsd: 412500,
    cryptoRail: "USDC Treasury Vault",
    cryptoAmountUsd: 412500,
    varianceUsd: 0,
    complianceStatus: "PENDIENTE_COLAB_2",
    layer: "PRODUCCION",
  },
];

const INITIAL_GAPS: RegulatoryGapItem[] = [
  {
    id: "GAP-01",
    title: "Marcación y cierre de hash vacío en borrador campo_esmeraldas_borrador.xlsx",
    domain: "Integridad Geo-Biológica (Staging)",
    ownerRole: "Colaboradora 1 · Técnica",
    severity: "ALTA",
    status: "ABIERTA",
    auditHash: "pending-field-acta-sha256",
  },
  {
    id: "GAP-02",
    title: "Firma contable de conciliación híbrida Regalía Plusvalía 2.5% (FIN-903)",
    domain: "Conciliación Cripto-Fiat (Producción)",
    ownerRole: "Colaboradora 2 · Contable-Legal",
    severity: "MEDIA",
    status: "ABIERTA",
    auditHash: "pending-colab2-fiat-sign",
  },
  {
    id: "GAP-03",
    title: "Validación MFA Biométrico Web3Auth para rotación de claves Multi-Cloud",
    domain: "Seguridad & Gobernanza RBAC",
    ownerRole: "Colaboradora 2 · Contable-Legal",
    severity: "BAJA",
    status: "RESUELTA",
    auditHash: "0x91e4b8c20a771f33",
  },
];

const RWA_ROADMAP_STEPS = [
  {
    step: 1,
    title: "Repositorio Sapiens & Limpieza .xlsx",
    desc: "Estandarización de registros geo-biológicos en PostgreSQL/PostGIS y depuración de hojas .xlsx.",
    progress: 100,
    status: "COMPLETADO",
  },
  {
    step: 2,
    title: "Protocolo de Depuración & Actas Físicas",
    desc: "Marcación automática de hashes vacíos y validación física obligatoria antes de salir de Staging.",
    progress: 92,
    status: "ACTIVO",
  },
  {
    step: 3,
    title: "Gobernanza RBAC (Colaboradoras 1 y 2)",
    desc: "Segregación estricta de roles entre validación técnica y auditoría contable inmutable.",
    progress: 100,
    status: "COMPLETADO",
  },
  {
    step: 4,
    title: "Pipeline de Conciliación Segregada",
    desc: "Motor Cripto-Fiat aislado de Sandbox y Staging para evitar contaminación contable.",
    progress: 88,
    status: "ACTIVO",
  },
  {
    step: 5,
    title: "Cumplimiento Normativo Institucional",
    desc: "Despliegue final en Kubernetes multi-cloud con GitHub Actions CI/CD y Chainlink PoR.",
    progress: 84,
    status: "DESPLIEGUE",
  },
];

interface LmxSeriesSpec {
  code: string;
  series: string;
  category: string;
  operationalObject: string;
  legalNature: string;
  owner: string;
  auditCycle: string;
  isolationBoundary: string;
}

interface ControlledDocRecord {
  docCode: string;
  title: string;
  version: string;
  retention: string;
  status: "Vigente" | "Aprobado" | "En revisión";
  updatedAt: string;
  isOpenNonConformity?: boolean;
}

interface BottleneckSolverItem {
  id: string;
  title: string;
  affectedSeries: string;
  rootCause: string;
  deterministicRule: string;
  zeroCrossSolution: string;
  status: "ACTIVO" | "MITIGADO";
}

const SIG_LMX_SERIES: LmxSeriesSpec[] = [
  {
    code: "LMX-A",
    series: "Licencias Lumina",
    category: "Acceso Contractual",
    operationalObject: "Uso autorizado de GeoMining Nexus, Matrix Core, Dashboards y Oráculos.",
    legalNature: "Licencia de software / suscripción (No valor)",
    owner: "Consejo Soberano",
    auditCycle: "Semestral",
    isolationBoundary: "No-Valor · Sin mezcla con flujos financieros LMX-B",
  },
  {
    code: "LMX-B",
    series: "Regalías Lumina",
    category: "Participación Contractual",
    operationalObject: "Distribución contractual de regalías, licencias y servicios (COP/USD/SWIFT/Solana).",
    legalNature: "Contrato de participación / cuentas",
    owner: "Dirección Financiera",
    auditCycle: "Trimestral",
    isolationBoundary: "Esquema Contable Producción · Aislado de Staging .xlsx",
  },
  {
    code: "LMX-C",
    series: "Recursos Auditados",
    category: "Activo Documental",
    operationalObject: "Representación documental de oro, cobre, litio, petróleo, esmeraldas y NbTi.",
    legalNature: "Certificado técnico NI 43-101 / CRIRSCO",
    owner: "Dirección GeoMining",
    auditCycle: "Anual",
    isolationBoundary: "Solo Técnico Geo-Bio · Sin datos personales PII",
  },
  {
    code: "LMX-D",
    series: "Propiedad Intelectual",
    category: "Activo Intelectual",
    operationalObject: "Metodologías, algoritmos, taxonomías, software y Gemelos Cognitivos.",
    legalNature: "Registro DNDA / Marca SIC",
    owner: "Jhoana Cabana",
    auditCycle: "Semestral",
    isolationBoundary: "Custodia SPV Soberana · Solo lectura para operación",
  },
  {
    code: "LMX-E",
    series: "Certificaciones",
    category: "Constancia Oficial",
    operationalObject: "Sello Lumina Certified: recurso auditado, informe validado y compliance.",
    legalNature: "Constancia de conformidad técnica",
    owner: "Dirección Compliance",
    auditCycle: "Anual",
    isolationBoundary: "Consume solo hashes verificados de LMX-C y LMX-H",
  },
  {
    code: "LMX-F",
    series: "Comunidad",
    category: "Impacto Territorial",
    operationalObject: "Programas sociales, educación y sostenibilidad en territorios mineros.",
    legalNature: "Acuerdo de beneficio comunitario",
    owner: "Comité Social",
    auditCycle: "Trimestral",
    isolationBoundary: "Territorial Agregado · Anonimización territorial",
  },
  {
    code: "LMX-G",
    series: "Inteligencia Geopolítica",
    category: "Analítica Estratégica",
    operationalObject: "Indicadores de riesgo país, corredores de transporte y estabilidad.",
    legalNature: "Reporte analítico de inteligencia",
    owner: "NeutroShield / Nexus",
    auditCycle: "Trimestral",
    isolationBoundary: "Telemetría Analítica · Desacoplada de cuentas SWIFT",
  },
  {
    code: "LMX-H",
    series: "Evidencias",
    category: "Trazabilidad Inmutable",
    operationalObject: "Registro verificable de hashes SHA-256, auditorías y validaciones.",
    legalNature: "Pista de auditoría técnica",
    owner: "Sentinel / Bus Eventos",
    auditCycle: "Mensual",
    isolationBoundary: "Solo Metadatos SHA-256 · Cero payload sensible (Zero-State)",
  },
];

const INITIAL_CONTROLLED_DOCS: ControlledDocRecord[] = [
  {
    docCode: "LMX-MAN-NEXUS-001-V2.0",
    title: "Manual Operativo Oficial LuminaOfSol Matrix Core",
    version: "V2.0",
    retention: "Permanente",
    status: "Vigente",
    updatedAt: "2026-11-14",
  },
  {
    docCode: "LMX-POL-IA-001-V1.0",
    title: "Política de IA Ética & Gemelos Cognitivos (PTM)",
    version: "V1.0",
    retention: "Permanente",
    status: "Aprobado",
    updatedAt: "2026-11-12",
  },
  {
    docCode: "LMX-POL-IP-001-V1.0",
    title: "Política de Propiedad Intelectual (SIC / DNDA)",
    version: "V1.0",
    retention: "Permanente",
    status: "Vigente",
    updatedAt: "2026-11-01",
  },
  {
    docCode: "LMX-AUD-GEO-001-V1.5",
    title: "Manual Técnico NI 43-101 / CRIRSCO & JORC",
    version: "V1.5",
    retention: "10 años",
    status: "Vigente",
    updatedAt: "2026-10-31",
  },
  {
    docCode: "LMX-POL-DAT-001-V1.0",
    title: "Política de Datos, Habeas Data & Zero-State",
    version: "V1.0",
    retention: "Permanente",
    status: "En revisión",
    updatedAt: "2026-11-10",
    isOpenNonConformity: true,
  },
];

const INITIAL_BOTTLENECKS: BottleneckSolverItem[] = [
  {
    id: "CB-01",
    title: "Retención de lotes .xlsx por hashes vacíos en capa Staging",
    affectedSeries: "LMX-C · LMX-H",
    rootCause: "Archivos de campo sin acta física firmada bloquean el pipeline hacia Producción.",
    deterministicRule: "IF (!sha256Hash || !fieldActaSigned) => LOCK_IN_STAGING (Bloqueo estricto pre-PoR)",
    zeroCrossSolution: "Validación previa en Sandbox + cola asíncrona por hash en Redis sin tocar libros de LMX-B.",
    status: "ACTIVO",
  },
  {
    id: "CB-02",
    title: "Dependencia secuencial entre Colaboradora 1 (Técnica) y Colaboradora 2 (Contable)",
    affectedSeries: "LMX-B · LMX-C",
    rootCause: "Espera síncrona entre revisión NI 43-101 y conciliación COP/USD/SWIFT/Solana.",
    deterministicRule: "ROLE(Colab_1) ∩ ROLE(Colab_2) = ∅ · Solo comunicación vía evento SHA-256",
    zeroCrossSolution: "Bus de eventos LMX-H emite puntero criptográfico verificado sin exponer datos crudos entre esquemas.",
    status: "ACTIVO",
  },
  {
    id: "CB-03",
    title: "No Conformidad abierta en LMX-POL-DAT-001-V1.0 (Habeas Data & Zero-State)",
    affectedSeries: "LMX-E · LMX-H",
    rootCause: "Política de retención Zero-State en estado 'En revisión' frena certificación UE AI Act.",
    deterministicRule: "PII_STORAGE === FORBIDDEN && ZERO_STATE_DOC === 'Vigente' BEFORE EU_AI_ACT_SEAL",
    zeroCrossSolution: "Cierre formal con purga Zero-State en memoria y sellado mensual en LMX-H (sin persistir PII).",
    status: "ACTIVO",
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

export const NexusRwaInfrastructureView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<RwaInfraTab>("CLASIFICACION_SAPIENS");
  const [layerFilter, setLayerFilter] = useState<SegregationLayer | "TODOS">("TODOS");
  const [activeRole, setActiveRole] = useState<GovernanceRole>("TITULAR_SOBERANO");

  const [geoBioRecords, setGeoBioRecords] = useState<GeoBioRecord[]>(INITIAL_GEOBIO_RECORDS);
  const [porFeeds, setPorFeeds] = useState<ChainlinkPorFeed[]>(INITIAL_POR_FEEDS);
  const [reconRecords, setReconRecords] = useState<HybridReconRecord[]>(INITIAL_RECON_RECORDS);
  const [gaps, setGaps] = useState<RegulatoryGapItem[]>(INITIAL_GAPS);
  const [auditLogs, setAuditLogs] = useState<RbacAuditEntry[]>([
    {
      id: "AUD-301",
      timestampUtc: "20:40:12 UTC",
      actor: "Motor Clasificador NestJS",
      scopeLayer: "SANDBOX",
      action: "Aislamiento de lote sintético stress_test_synthetic_q4.xlsx",
      hash: "0x77a1c90b2e118d44",
    },
    {
      id: "AUD-300",
      timestampUtc: "20:38:05 UTC",
      actor: "Colaboradora 1 · Técnica",
      scopeLayer: "STAGING",
      action: "Marcación de hash vacío en campo_esmeraldas_borrador.xlsx",
      hash: "0x12f0b44e98c3310a",
    },
    {
      id: "AUD-299",
      timestampUtc: "20:34:48 UTC",
      actor: "Colaboradora 2 · Contable-Legal",
      scopeLayer: "PRODUCCION",
      action: "Conciliación Cripto-Fiat FIN-901 verificada con Chainlink PoR",
      hash: "0x91e4b8c20a771f33",
    },
  ]);

  const [isSyncingPor, setIsSyncingPor] = useState<boolean>(false);
  const [isDepurating, setIsDepurating] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedRoadmapStep, setSelectedRoadmapStep] = useState<number>(2);
  const [redisCacheLatencyMs, setRedisCacheLatencyMs] = useState<number>(0.84);

  // Form state for .xlsx / GeoBio ingestion & classification test
  const [showIngestForm, setShowIngestForm] = useState<boolean>(false);
  const [newAssetName, setNewAssetName] = useState<string>("");
  const [newSourceFile, setNewSourceFile] = useState<string>("");
  const [newCoords, setNewCoords] = useState<string>("EPSG:4326 (6.244°N, -75.581°W)");
  const [newIsSynthetic, setNewIsSynthetic] = useState<boolean>(false);
  const [newHasActa, setNewHasActa] = useState<boolean>(true);
  const [newValuation, setNewValuation] = useState<string>("750000");

  // SIG-LMX V2.0 Audit & Bottleneck Solver state
  const [controlledDocs, setControlledDocs] = useState<ControlledDocRecord[]>(INITIAL_CONTROLLED_DOCS);
  const [bottlenecks, setBottlenecks] = useState<BottleneckSolverItem[]>(INITIAL_BOTTLENECKS);
  const [seriesScopeFilter, setSeriesScopeFilter] = useState<"TODAS" | "CONTRACTUAL_FIN" | "TECNICA_EVIDENCIA">("TODAS");

  useEffect(() => {
    const timer = setInterval(() => {
      setRedisCacheLatencyMs(Number((0.72 + Math.random() * 0.28).toFixed(2)));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const summary = useMemo(() => {
    const sandboxCount = geoBioRecords.filter((r) => r.layer === "SANDBOX").length;
    const stagingCount = geoBioRecords.filter((r) => r.layer === "STAGING").length;
    const prodCount = geoBioRecords.filter((r) => r.layer === "PRODUCCION").length;
    const emptyHashes = geoBioRecords.filter((r) => r.emptyHashFlag).length;
    const totalPorUsd = porFeeds.reduce((acc, f) => acc + f.onChainSupplyUsd, 0);
    const verifiedPorCount = porFeeds.filter((f) => f.status === "VERIFIED_POR").length;
    const openGaps = gaps.filter((g) => g.status === "ABIERTA").length;
    return {
      sandboxCount,
      stagingCount,
      prodCount,
      emptyHashes,
      totalPorUsd,
      verifiedPorCount,
      totalPorFeeds: porFeeds.length,
      openGaps,
      totalGaps: gaps.length,
    };
  }, [geoBioRecords, porFeeds, gaps]);

  const filteredRecords = useMemo(() => {
    if (layerFilter === "TODOS") return geoBioRecords;
    return geoBioRecords.filter((r) => r.layer === layerFilter);
  }, [geoBioRecords, layerFilter]);

  const appendAudit = (actor: string, scopeLayer: SegregationLayer, action: string) => {
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    setAuditLogs((prev) => [
      {
        id: `AUD-${Math.floor(305 + Math.random() * 90)}`,
        timestampUtc: nowUtc,
        actor,
        scopeLayer,
        action,
        hash: `0x${randomHex(16)}`,
      },
      ...prev.slice(0, 7),
    ]);
  };

  const handleValidateAndPromoteRecord = (id: string) => {
    if (activeRole === "COLABORADORA_2_CONTABLE") {
      playResonanceTone(260, 220);
      return;
    }
    playResonanceTone(820, 200);
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    const freshHash = randomHex(64);
    setGeoBioRecords((prev) =>
      prev.map((rec) =>
        rec.id === id
          ? {
              ...rec,
              sha256Hash: freshHash,
              fieldActaSigned: true,
              emptyHashFlag: false,
              layer: rec.classification === "ACTIVO_REAL" ? "PRODUCCION" : "SANDBOX",
              verifiedBy:
                activeRole === "COLABORADORA_1_TECNICA"
                  ? "Colaboradora 1 · Técnica + Web3Auth MFA"
                  : "Titular Soberana + Web3Auth MFA",
              updatedAtUtc: nowUtc,
            }
          : rec
      )
    );
    if (id === "SAP-03") {
      setPorFeeds((prev) =>
        prev.map((f) =>
          f.id === "POR-EMR"
            ? {
                ...f,
                onChainSupplyUsd: f.physicalReserveUsd,
                collateralRatioPct: 100.0,
                heartbeatSec: 60,
                lastUpdateUtc: nowUtc,
                status: "VERIFIED_POR",
              }
            : f
        )
      );
      setGaps((prev) =>
        prev.map((g) =>
          g.id === "GAP-01"
            ? { ...g, status: "RESUELTA", auditHash: `0x${freshHash.slice(0, 16)}` }
            : g
        )
      );
    }
    appendAudit(
      activeRole === "COLABORADORA_1_TECNICA" ? "Colaboradora 1 · Técnica" : "Titular Soberana",
      "PRODUCCION",
      `Validación física + SHA-256 completada para ${id}`
    );
  };

  const handleRunDepurationSweep = () => {
    setIsDepurating(true);
    playResonanceTone(540, 160);
    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      setGeoBioRecords((prev) =>
        prev.map((rec) => {
          if (rec.classification === "SINTETICO") {
            return { ...rec, layer: "SANDBOX", updatedAtUtc: nowUtc };
          }
          if (!rec.sha256Hash || !rec.fieldActaSigned) {
            return { ...rec, emptyHashFlag: true, layer: "STAGING", updatedAtUtc: nowUtc };
          }
          return rec;
        })
      );
      appendAudit(
        "Motor Depuración Sapiens",
        "STAGING",
        "Barrido de archivos .xlsx: datos sintéticos aislados en Sandbox y hashes vacíos retenidos en Staging"
      );
      setIsDepurating(false);
      playResonanceTone(880, 200);
    }, 550);
  };

  const handleSyncChainlinkPor = () => {
    setIsSyncingPor(true);
    playResonanceTone(600, 160);
    setTimeout(() => {
      const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
      setPorFeeds((prev) =>
        prev.map((f) =>
          f.status === "VERIFIED_POR" ? { ...f, lastUpdateUtc: nowUtc } : f
        )
      );
      appendAudit(
        "Oráculo Chainlink PoR",
        "PRODUCCION",
        "Proof of Reserve sincronizado (100.0% colateralización en Producción)"
      );
      setIsSyncingPor(false);
      playResonanceTone(940, 200);
    }, 550);
  };

  const handleCloseSigNonConformity = () => {
    playResonanceTone(880, 220);
    const todayIso = new Date().toISOString().slice(0, 10);
    setControlledDocs((prev) =>
      prev.map((doc) =>
        doc.docCode === "LMX-POL-DAT-001-V1.0"
          ? {
              ...doc,
              status: "Vigente",
              updatedAt: todayIso,
              isOpenNonConformity: false,
            }
          : doc
      )
    );
    setBottlenecks((prev) =>
      prev.map((b) => (b.id === "CB-03" ? { ...b, status: "MITIGADO" } : b))
    );
    appendAudit(
      "Consejo Soberano · SIG-LMX",
      "PRODUCCION",
      "No Conformidad LMX-POL-DAT-001-V1.0 cerrada (Zero-State Vigente) · Sellado LMX-H"
    );
  };

  const handleMitigateBottleneck = (id: string) => {
    playResonanceTone(760, 180);
    if (id === "CB-03") {
      handleCloseSigNonConformity();
      return;
    }
    setBottlenecks((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "MITIGADO" } : b))
    );
    appendAudit(
      "Motor Reglas Deterministas",
      "STAGING",
      `Cuello de botella ${id} mitigado sin cruce de datos entre series LMX`
    );
  };

  const handleIngestXlsxRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAssetName.trim() || !newSourceFile.trim()) return;
    const nowUtc = new Date().toISOString().substring(11, 19) + " UTC";
    const classification: GeoBioRecord["classification"] = newIsSynthetic
      ? "SINTETICO"
      : "ACTIVO_REAL";
    const layer: SegregationLayer = newIsSynthetic
      ? "SANDBOX"
      : newHasActa
      ? "PRODUCCION"
      : "STAGING";

    const created: GeoBioRecord = {
      id: `SAP-${Math.floor(10 + Math.random() * 89)}`,
      assetName: newAssetName.trim(),
      sourceFile: newSourceFile.trim(),
      postgisCoords: newCoords.trim(),
      classification,
      layer,
      sha256Hash: newIsSynthetic
        ? `sim:${"0".repeat(60)}`
        : newHasActa
        ? randomHex(64)
        : "",
      fieldActaSigned: !newIsSynthetic && newHasActa,
      emptyHashFlag: !newIsSynthetic && !newHasActa,
      valuationUsd: newIsSynthetic ? 0 : Math.max(0, Number(newValuation) || 0),
      verifiedBy:
        layer === "SANDBOX"
          ? "Aislado por Clasificador Sandbox"
          : layer === "STAGING"
          ? "Retenido en Staging (Hash Vacío)"
          : "Clasificado Activo Real SHA-256",
      updatedAtUtc: nowUtc,
    };

    setGeoBioRecords((prev) => [created, ...prev]);
    appendAudit(
      "Clasificador Automático NestJS",
      layer,
      `Ingesta ${created.sourceFile} enrutada a capa ${layer}`
    );
    setNewAssetName("");
    setNewSourceFile("");
    setShowIngestForm(false);
    playResonanceTone(820, 180);
  };

  const handleReconcileCryptoFiat = (id: string) => {
    if (activeRole === "COLABORADORA_1_TECNICA") {
      playResonanceTone(260, 220);
      return;
    }
    playResonanceTone(860, 200);
    setReconRecords((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, complianceStatus: "CONCILIADO_PRODUCCION" } : r
      )
    );
    setGaps((prev) =>
      prev.map((g) =>
        g.id === "GAP-02"
          ? { ...g, status: "RESUELTA", auditHash: `0x${randomHex(16)}` }
          : g
      )
    );
    appendAudit(
      activeRole === "COLABORADORA_2_CONTABLE"
        ? "Colaboradora 2 · Contable-Legal"
        : "Titular Soberana",
      "PRODUCCION",
      `Conciliación híbrida Cripto-Fiat ${id} sellada sin cruce técnico`
    );
  };

  const handleResolveGap = (id: string) => {
    playResonanceTone(800, 180);
    setGaps((prev) =>
      prev.map((g) =>
        g.id === id
          ? { ...g, status: "RESUELTA", auditHash: `0x${randomHex(16)}` }
          : g
      )
    );
    appendAudit("Tablero Ejecutivo RBAC", "PRODUCCION", `Brecha regulatoria ${id} resuelta`);
  };

  const handleExportAuditJson = () => {
    const payload = {
      project: "Luminax Nexus RWA Infrastructure",
      exportedAtUtc: new Date().toISOString(),
      segregationArchitecture: {
        sandboxRecords: summary.sandboxCount,
        stagingRecords: summary.stagingCount,
        productionRecords: summary.prodCount,
      },
      geoBioRecords,
      chainlinkProofOfReserve: porFeeds,
      hybridReconciliation: reconRecords,
      regulatoryGaps: gaps,
      rbacAuditTrail: auditLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LuminaX_Nexus_RWA_Infra_${new Date().toISOString().slice(0, 10)}.json`;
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
    const text = `Infraestructura Luminax Nexus RWA. Arquitectura segregada en tres niveles: ${summary.sandboxCount} registro sintético aislado en Sandbox, ${summary.stagingCount} expediente en evaluación técnica Staging con ${summary.emptyHashes} hash vacío detectado, y ${summary.prodCount} activos reales verificados con SHA-256 en Producción. Oráculos Chainlink Proof of Reserve activos respaldando ${(summary.totalPorUsd / 1000000).toFixed(2)} millones de dólares.`;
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
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
              <span>Luminax Nexus RWA Infrastructure</span>
              <span aria-hidden="true">·</span>
              <span>NestJS EDA + PostgreSQL PostGIS + Redis</span>
              <span aria-hidden="true">·</span>
              <span>Chainlink PoR + Web3Auth MFA</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
              Tokenización RWA, Segregación 3 Capas & Gobernanza RBAC
            </h1>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Arquitectura de alta precisión que separa datos sintéticos de activos reales, valida integridad geo-biológica SHA-256 y ejecuta conciliación Cripto-Fiat respaldada por oráculos Chainlink.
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
              <span>{isSpeaking ? "Detener Audio" : "Resumen RWA"}</span>
            </button>

            <button
              onClick={handleRunDepurationSweep}
              disabled={isDepurating}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-amber-500/40 bg-amber-950/30 hover:bg-amber-500/20 text-amber-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isDepurating ? "animate-spin" : ""}`} />
              <span>{isDepurating ? "Depurando .xlsx..." : "Depurar Hashes .xlsx"}</span>
            </button>

            <button
              onClick={handleSyncChainlinkPor}
              disabled={isSyncingPor}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
            >
              <Activity className={`w-4 h-4 ${isSyncingPor ? "animate-pulse" : ""}`} />
              <span>{isSyncingPor ? "Consultando PoR..." : "Sync Chainlink PoR"}</span>
            </button>

            <button
              onClick={handleExportAuditJson}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Auditoría</span>
            </button>
          </div>
        </header>

        {/* RBAC ROLE CONTEXT SWITCHER + 3-TIER DATA SEGREGATION BAR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* 3-TIER SEGREGATION VISUALIZATION */}
          <div className="lg:col-span-8 p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white">
                Arquitectura de Datos Segregada en Tres Niveles
              </span>
              <span className="font-mono text-cyan-400 tabular-nums">
                Caché Redis: {redisCacheLatencyMs} ms
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={() => {
                  setActiveTab("CLASIFICACION_SAPIENS");
                  setLayerFilter("SANDBOX");
                }}
                className="p-3.5 rounded-lg bg-black/60 border border-white/10 hover:border-neutral-400 text-left cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-neutral-400">
                  <span>1. SIMULACIÓN</span>
                  <span className="text-white font-semibold tabular-nums">{summary.sandboxCount}</span>
                </div>
                <div className="text-xs font-semibold text-neutral-200">Capa Sandbox</div>
                <div className="text-[11px] text-neutral-500">Datos sintéticos aislados</div>
              </button>

              <button
                onClick={() => {
                  setActiveTab("CLASIFICACION_SAPIENS");
                  setLayerFilter("STAGING");
                }}
                className="p-3.5 rounded-lg bg-black/60 border border-amber-500/30 hover:border-amber-400 text-left cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-amber-400">
                  <span>2. EVALUACIÓN TÉCNICA</span>
                  <span className="text-white font-semibold tabular-nums">{summary.stagingCount}</span>
                </div>
                <div className="text-xs font-semibold text-white">Capa Staging</div>
                <div className="text-[11px] text-neutral-400">
                  Actas físicas & SHA-256 ({summary.emptyHashes} vacío)
                </div>
              </button>

              <button
                onClick={() => {
                  setActiveTab("CLASIFICACION_SAPIENS");
                  setLayerFilter("PRODUCCION");
                }}
                className="p-3.5 rounded-lg bg-black/60 border border-emerald-500/35 hover:border-emerald-400 text-left cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between text-[11px] font-mono text-emerald-400">
                  <span>3. REGISTRO PATRIMONIAL</span>
                  <span className="text-white font-semibold tabular-nums">{summary.prodCount}</span>
                </div>
                <div className="text-xs font-semibold text-white">Producción / On-Chain</div>
                <div className="text-[11px] text-neutral-400">Activos reales & Chainlink PoR</div>
              </button>
            </div>
          </div>

          {/* ACTIVE RBAC ROLE SELECTOR */}
          <div className="lg:col-span-4 p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-cyan-400" />
                <span>Rol Activo (Web3Auth + MFA)</span>
              </span>
              <span className="font-mono text-emerald-400">RBAC</span>
            </div>
            <select
              value={activeRole}
              onChange={(e) => setActiveRole(e.target.value as GovernanceRole)}
              className="w-full px-3 py-2 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="TITULAR_SOBERANO">Titular Soberana (Acceso Integral)</option>
              <option value="COLABORADORA_1_TECNICA">
                Colaboradora 1 · Técnica Sapiens (Solo Staging/GeoBio)
              </option>
              <option value="COLABORADORA_2_CONTABLE">
                Colaboradora 2 · Contable-Legal (Solo Cripto-Fiat)
              </option>
            </select>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              {activeRole === "COLABORADORA_1_TECNICA"
                ? "Permisos limitados a depuración .xlsx y SHA-256; sin acceso a conciliación contable Cripto-Fiat."
                : activeRole === "COLABORADORA_2_CONTABLE"
                ? "Permisos limitados a conciliación Cripto-Fiat y cumplimiento; sin edición de hashes geo-biológicos."
                : "Supervisión ejecutiva completa sobre las 3 capas segregadas y auditoría inmutable."}
            </p>
          </div>
        </section>

        {/* PRIMARY KPI SUMMARY STRIP */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Clasificación Real vs. Sintético</span>
              <Layers className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {summary.prodCount} Reales · {summary.sandboxCount} Sint.
            </div>
            <p className="text-xs text-emerald-400 font-mono">
              0 datos sintéticos en Producción
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Integridad Sapiens SHA-256</span>
              <FileCheck2 className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {summary.emptyHashes === 0 ? "100% Sellado" : `${summary.emptyHashes} Hash Vacío`}
            </div>
            <p className="text-xs text-neutral-400 font-mono">
              {summary.emptyHashes > 0 ? "Retenido en Capa Staging" : "Todas las actas validadas"}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Chainlink Proof of Reserve</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              ${(summary.totalPorUsd / 1000000).toFixed(2)}M USD
            </div>
            <p className="text-xs text-emerald-400 font-mono tabular-nums">
              {summary.verifiedPorCount}/{summary.totalPorFeeds} feeds verificados (100% respaldo)
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Brechas Regulatorias</span>
              <AlertTriangle className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {summary.openGaps} / {summary.totalGaps}
            </div>
            <p className="text-xs text-cyan-300 font-mono">
              {summary.openGaps === 0 ? "Cumplimiento total" : "Abiertas en seguimiento"}
            </p>
          </div>
        </section>

        {/* SUB-NAVIGATION */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-neutral-950 border border-white/10">
          {[
            { id: "CLASIFICACION_SAPIENS" as const, label: "1. Clasificación & Trazabilidad SHA-256", icon: Database },
            { id: "CHAINLINK_CONCILIACION" as const, label: "2. Chainlink PoR & Cripto-Fiat", icon: ShieldCheck },
            { id: "BRECHAS_GOBERNANZA" as const, label: "3. Brechas Regulatorias & RBAC", icon: Users },
            { id: "STACK_ROADMAP" as const, label: "4. Stack Multi-Cloud & Roadmap", icon: Globe2 },
            { id: "SIG_LMX_AUDITORIA" as const, label: "5. Auditoría SIG-LMX V2.0", icon: Scale },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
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
        {/* TAB 1: CLASIFICACIÓN AUTOMATIZADA + SAPIENS SHA-256 (.XLSX DEPURATION)    */}
        {/* ========================================================================= */}
        {activeTab === "CLASIFICACION_SAPIENS" && (
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-1.5">
                {(["TODOS", "SANDBOX", "STAGING", "PRODUCCION"] as const).map((layer) => (
                  <button
                    key={layer}
                    onClick={() => setLayerFilter(layer)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                      layerFilter === layer
                        ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50"
                        : "bg-neutral-950 text-neutral-400 border border-white/10 hover:text-white"
                    }`}
                  >
                    {layer}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowIngestForm((prev) => !prev)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Ingresar / Clasificar Registro .xlsx</span>
              </button>
            </div>

            {showIngestForm && (
              <form
                onSubmit={handleIngestXlsxRecord}
                className="p-5 rounded-xl bg-neutral-950 border border-cyan-500/40 space-y-4"
              >
                <div className="text-xs font-semibold text-cyan-300">
                  Motor de Clasificación Automática (Sintético → Sandbox · Sin Acta → Staging · Real + Acta → Producción)
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Nombre del activo o lote Sapiens"
                    value={newAssetName}
                    onChange={(e) => setNewAssetName(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Archivo origen (ej. lote_litio_nov.xlsx)"
                    value={newSourceFile}
                    onChange={(e) => setNewSourceFile(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
                  />
                  <input
                    type="text"
                    value={newCoords}
                    onChange={(e) => setNewCoords(e.target.value)}
                    className="px-3 py-2 rounded-lg bg-black border border-white/15 text-xs font-mono text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                      <input
                        type="checkbox"
                        checked={newIsSynthetic}
                        onChange={(e) => setNewIsSynthetic(e.target.checked)}
                        className="accent-cyan-400"
                      />
                      <span>Dato Sintético / Simulación</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                      <input
                        type="checkbox"
                        disabled={newIsSynthetic}
                        checked={newHasActa}
                        onChange={(e) => setNewHasActa(e.target.checked)}
                        className="accent-emerald-400"
                      />
                      <span>Acta Física de Campo Firmada</span>
                    </label>
                    <input
                      type="number"
                      min={0}
                      disabled={newIsSynthetic}
                      value={newValuation}
                      onChange={(e) => setNewValuation(e.target.value)}
                      placeholder="USD"
                      className="w-32 px-2.5 py-1.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-white"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowIngestForm(false)}
                      className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-cyan-500/20 border border-cyan-400 text-xs font-medium text-cyan-200 hover:bg-cyan-500/30 cursor-pointer"
                    >
                      Clasificar y Registrar
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-cyan-400">
                        {rec.id} · CAPA {rec.layer}
                      </span>
                      <span
                        className={
                          rec.classification === "SINTETICO"
                            ? "text-neutral-400"
                            : rec.emptyHashFlag
                            ? "text-amber-400 font-semibold"
                            : "text-emerald-400 font-semibold"
                        }
                      >
                        {rec.classification === "SINTETICO"
                          ? "SINTÉTICO (AISLADO)"
                          : rec.emptyHashFlag
                          ? "HASH VACÍO (STAGING)"
                          : "ACTIVO REAL VERIFICADO"}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-white">{rec.assetName}</h3>
                    <div className="text-xs font-mono text-neutral-400">
                      Archivo: {rec.sourceFile} · {rec.postgisCoords}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-lg bg-black/70 border border-white/10 space-y-2 text-xs font-mono">
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">Acta Física de Campo</span>
                      <span className={rec.fieldActaSigned ? "text-emerald-400" : "text-amber-400"}>
                        {rec.fieldActaSigned ? "FIRMADA Y VERIFICADA" : "NO FIRMADA / SIMULACIÓN"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-neutral-400">Integridad SHA-256</span>
                      {rec.sha256Hash ? (
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-cyan-300 truncate max-w-[200px]">
                            {rec.sha256Hash}
                          </span>
                          <button
                            onClick={() => handleCopy(rec.sha256Hash, rec.id)}
                            className="text-neutral-400 hover:text-white cursor-pointer"
                            title="Copiar hash SHA-256"
                          >
                            {copiedId === rec.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <span className="text-red-400 font-semibold">[ HASH VACÍO DETECTADO ]</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-neutral-400">Responsable / Custodia</span>
                      <span className="text-neutral-200">{rec.verifiedBy}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-mono text-neutral-500">
                      Actualizado: {rec.updatedAtUtc}
                    </span>

                    {rec.emptyHashFlag && rec.classification === "ACTIVO_REAL" ? (
                      <button
                        onClick={() => handleValidateAndPromoteRecord(rec.id)}
                        disabled={activeRole === "COLABORADORA_2_CONTABLE"}
                        className="px-3.5 py-2 rounded-lg bg-amber-950/40 hover:bg-amber-500/20 border border-amber-500/40 text-xs font-medium text-amber-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        {activeRole === "COLABORADORA_2_CONTABLE"
                          ? "Bloqueado (Rol Contable)"
                          : "Validar Acta Física & Emitir SHA-256"}
                      </button>
                    ) : (
                      <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          {rec.layer === "SANDBOX" ? "Aislado de Producción" : "Apto On-Chain"}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: CHAINLINK PROOF OF RESERVE & CONCILIACIÓN HÍBRIDA (CRIPTO-FIAT)    */}
        {/* ========================================================================= */}
        {activeTab === "CHAINLINK_CONCILIACION" && (
          <section className="space-y-6">
            {/* CHAINLINK PROOF OF RESERVE CHART + FEEDS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3">
                  <h2 className="text-base font-semibold text-white">
                    Oráculos Chainlink · Proof of Reserve (USD)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Comparativa en tiempo real entre reserva física auditada y suministro acuñado
                  </p>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={porFeeds} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="tokenSymbol" stroke="#737373" tick={{ fill: "#a3a3a3", fontSize: 11 }} />
                      <YAxis
                        stroke="#737373"
                        tick={{ fill: "#a3a3a3", fontSize: 10 }}
                        tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`}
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
                      <Legend wrapperStyle={{ fontSize: "11px" }} />
                      <Bar dataKey="physicalReserveUsd" name="Reserva Física Auditada" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="onChainSupplyUsd" name="Tokenizado On-Chain" fill="#34d399" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="border-b border-white/10 pb-3 flex items-center justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-white">Estado Feeds Chainlink PoR</h2>
                    <p className="text-xs text-neutral-400">
                      Solo activos promovidos a Producción habilitan acuñación On-Chain
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  {porFeeds.map((feed) => (
                    <div
                      key={feed.id}
                      className="p-3.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between gap-3 text-xs font-mono"
                    >
                      <div>
                        <div className="text-white font-semibold">{feed.tokenSymbol}</div>
                        <div className="text-[11px] text-neutral-400">{feed.feedAddress}</div>
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          Último latido: {feed.lastUpdateUtc}
                        </div>
                      </div>
                      <div className="text-right">
                        <div
                          className={
                            feed.status === "VERIFIED_POR"
                              ? "text-emerald-400 font-semibold"
                              : "text-amber-400 font-semibold"
                          }
                        >
                          {feed.status === "VERIFIED_POR" ? "PoR 100% OK" : "RETENIDO STAGING"}
                        </div>
                        <div className="text-[11px] text-neutral-300 tabular-nums mt-0.5">
                          ${feed.onChainSupplyUsd.toLocaleString()} / ${feed.physicalReserveUsd.toLocaleString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* HYBRID CRYPTO-FIAT RECONCILIATION TABLE */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Engine de Conciliación Financiera Híbrida (Cripto-Fiat)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Capa de Registro Patrimonial (Producción) aislada de simulaciones Sandbox y borradores Staging
                  </p>
                </div>
                {activeRole === "COLABORADORA_1_TECNICA" && (
                  <span className="text-xs font-mono text-amber-400 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Solo lectura técnica (Firma restringida a Colaboradora 2)</span>
                  </span>
                )}
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400">
                      <th className="py-2.5 pr-4 font-medium">Referencia Operativa</th>
                      <th className="py-2.5 pr-4 font-medium">Canal Fiat</th>
                      <th className="py-2.5 pr-4 font-medium">Monto Fiat</th>
                      <th className="py-2.5 pr-4 font-medium">Riel Cripto</th>
                      <th className="py-2.5 pr-4 font-medium">Monto Cripto</th>
                      <th className="py-2.5 pr-4 font-medium">Diferencia</th>
                      <th className="py-2.5 font-medium text-right">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {reconRecords.map((row) => {
                      const isDone = row.complianceStatus === "CONCILIADO_PRODUCCION";
                      return (
                        <tr key={row.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-4 font-sans">
                            <div className="text-white font-medium">{row.reference}</div>
                            <div className="text-[11px] font-mono text-neutral-500">{row.id}</div>
                          </td>
                          <td className="py-3 pr-4 text-neutral-300 font-sans">{row.fiatChannel}</td>
                          <td className="py-3 pr-4 text-cyan-300 tabular-nums">
                            ${row.fiatAmountUsd.toLocaleString()}
                          </td>
                          <td className="py-3 pr-4 text-neutral-300">{row.cryptoRail}</td>
                          <td className="py-3 pr-4 text-emerald-300 tabular-nums">
                            ${row.cryptoAmountUsd.toLocaleString()}
                          </td>
                          <td className="py-3 pr-4 text-emerald-400 tabular-nums">
                            ${row.varianceUsd.toFixed(2)}
                          </td>
                          <td className="py-3 text-right">
                            {isDone ? (
                              <span className="text-emerald-400 font-semibold">CONCILIADO</span>
                            ) : (
                              <button
                                onClick={() => handleReconcileCryptoFiat(row.id)}
                                disabled={activeRole === "COLABORADORA_1_TECNICA"}
                                className="px-3 py-1.5 rounded-lg bg-amber-950/40 hover:bg-amber-500/20 border border-amber-500/40 text-amber-300 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                Conciliar (Colab. 2)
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
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: BRECHAS REGULATORIAS & AUDITORÍA INMUTABLE RBAC                    */}
        {/* ========================================================================= */}
        {activeTab === "BRECHAS_GOBERNANZA" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* EXECUTIVE REGULATORY GAP TRACKER */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Tablero Ejecutivo de Brechas Regulatorias & Estados
                </h2>
                <p className="text-xs text-neutral-400">
                  Seguimiento normativo con asignación segregada entre Colaboradora 1 y Colaboradora 2
                </p>
              </div>

              <div className="space-y-3">
                {gaps.map((gap) => (
                  <div
                    key={gap.id}
                    className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="text-cyan-400">
                        {gap.id} · {gap.domain}
                      </span>
                      <span
                        className={
                          gap.status === "RESUELTA"
                            ? "text-emerald-400 font-semibold"
                            : gap.severity === "ALTA"
                            ? "text-red-400 font-semibold"
                            : "text-amber-400 font-semibold"
                        }
                      >
                        {gap.status === "RESUELTA" ? "RESUELTA" : `ABIERTA · ${gap.severity}`}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-white">{gap.title}</div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <span className="text-neutral-400 font-mono">
                        Responsable: {gap.ownerRole}
                      </span>
                      {gap.status === "ABIERTA" ? (
                        <button
                          onClick={() => handleResolveGap(gap.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-950/40 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-medium cursor-pointer self-start sm:self-auto"
                        >
                          Cerrar Brecha & Auditar
                        </button>
                      ) : (
                        <span className="font-mono text-emerald-400">Hash: {gap.auditHash}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* IMMUTABLE RBAC AUDIT TRAIL */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Auditoría Inmutable por Roles (RBAC)
                </h2>
                <p className="text-xs text-neutral-400">
                  Registro trazable de separación de funciones sin cruces de información
                </p>
              </div>

              <div className="space-y-2.5">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-cyan-400">{log.actor}</span>
                      <span className="text-neutral-500 tabular-nums">{log.timestampUtc}</span>
                    </div>
                    <div className="text-neutral-200">{log.action}</div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-neutral-500">
                      <span>Capa: {log.scopeLayer}</span>
                      <span>{log.hash}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: STACK MULTI-CLOUD & ROADMAP (5 FASES)                              */}
        {/* ========================================================================= */}
        {activeTab === "STACK_ROADMAP" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {[
                {
                  layer: "Frontend & Animación",
                  tech: "Next.js 14 · Tailwind · Framer Motion",
                  detail: "Consola ejecutiva reactiva de alta precisión para seguimiento RWA.",
                },
                {
                  layer: "Backend EDA",
                  tech: "Node.js · NestJS Microservicios",
                  detail: "Orquestación orientada a eventos para separación de capas Sandbox/Staging/Prod.",
                },
                {
                  layer: "Base de Datos & Caché",
                  tech: "PostgreSQL (PostGIS) · Redis",
                  detail: "Trazabilidad geoespacial EPSG:4326 y lectura de baja latencia.",
                },
                {
                  layer: "Identidad & Acceso",
                  tech: "Web3Auth DID · MFA Biométrico",
                  detail: "Control de acceso basado en roles para Colaboradoras 1 y 2.",
                },
                {
                  layer: "Despliegue Multi-Cloud",
                  tech: "Kubernetes · GitHub Actions CI/CD",
                  detail: "Pipelines automatizados de validación y despliegue sin tiempo de caída.",
                },
              ].map((card) => (
                <div
                  key={card.layer}
                  className="p-4 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5"
                >
                  <div className="text-xs font-semibold text-white">{card.layer}</div>
                  <div className="text-[11px] font-mono text-cyan-300">{card.tech}</div>
                  <p className="text-[11px] text-neutral-400 leading-relaxed">{card.detail}</p>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Roadmap de Implementación Luminax Nexus RWA (5 Fases)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Del saneamiento de archivos .xlsx al cumplimiento normativo institucional
                  </p>
                </div>
                <span className="text-xs font-mono text-cyan-400">
                  Hito Seleccionado: {selectedRoadmapStep} / 5
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {RWA_ROADMAP_STEPS.map((item) => {
                  const selected = selectedRoadmapStep === item.step;
                  return (
                    <button
                      key={item.step}
                      onClick={() => setSelectedRoadmapStep(item.step)}
                      className={`p-4 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between space-y-3 ${
                        selected
                          ? "bg-cyan-950/30 border-cyan-400/60"
                          : "bg-black/60 border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-cyan-400 font-semibold">FASE {item.step}</span>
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

        {/* ========================================================================= */}
        {/* TAB 5: AUDITORÍA SIG-LMX V2.0 · REGLAS DETERMINISTAS & ZERO DATA-CROSSING */}
        {/* ========================================================================= */}
        {activeTab === "SIG_LMX_AUDITORIA" && (() => {
          const openNonConformities = controlledDocs.filter((d) => d.status === "En revisión").length;
          const closedPct = openNonConformities === 0 ? 100 : 50;
          const filteredSeries = SIG_LMX_SERIES.filter((s) => {
            if (seriesScopeFilter === "TODAS") return true;
            if (seriesScopeFilter === "CONTRACTUAL_FIN") {
              return ["LMX-A", "LMX-B", "LMX-D", "LMX-F"].includes(s.code);
            }
            return ["LMX-C", "LMX-E", "LMX-G", "LMX-H"].includes(s.code);
          });

          return (
            <section className="space-y-6">
              {/* Sovereign Seal & Open Non-Conformity Header */}
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-cyan-400">
                    <span>MANUAL OPERATIVO SIG-LMX V2.0</span>
                    <span>·</span>
                    <span>LUMINAOFSOL MATRIX CORE &amp; GEMELO COGNITIVO (PTM)</span>
                  </div>
                  <h2 className="text-base font-semibold text-white">
                    Presidencia / Consejo Soberano: Jhoana Cabana Herrera (C.C. 1042422227)
                  </h2>
                  <p className="text-xs text-neutral-400 font-mono">
                    Marco: Colombia (CONPES 4144 / SIC / DNDA / ANM) -&gt; Delaware -&gt; UE AI Act · Cripto Sello: 0xSEAL_IND_99F41C90B2A81882194 · Custodia SPV
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="px-4 py-2 rounded-lg bg-black/60 border border-white/10 text-xs font-mono">
                    <span className="text-neutral-400">No Conformidades Abiertas: </span>
                    <span className={openNonConformities === 0 ? "text-emerald-400 font-semibold" : "text-amber-400 font-semibold"}>
                      {openNonConformities} ({closedPct}% cerradas)
                    </span>
                  </div>
                  {openNonConformities > 0 && (
                    <button
                      onClick={handleCloseSigNonConformity}
                      className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar Zero-State &amp; Cerrar NC</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Pros & Contras Audit Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl bg-neutral-950 border border-emerald-500/25 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <h3 className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Pros Arquitectónicos Auditados (SIG-LMX V2.0)</span>
                    </h3>
                    <span className="text-[11px] font-mono text-neutral-400">4 Fortalezas</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-neutral-300 leading-relaxed">
                    <li>
                      <strong className="text-white">Desacoplamiento Legal LMX-A vs LMX-B:</strong> LMX-A define acceso software &ldquo;No valor&rdquo; separado de regalías LMX-B (COP/USD/SWIFT/Solana), blindando frente a reclasificación regulatoria.
                    </li>
                    <li>
                      <strong className="text-white">Estándar Técnico Auditado (LMX-C):</strong> Certificación NI 43-101 / CRIRSCO / JORC para oro, cobre, litio, petróleo, esmeraldas y NbTi con retención técnica a 10 años.
                    </li>
                    <li>
                      <strong className="text-white">Trazabilidad Inmutable Sin PII (LMX-H):</strong> Bus de eventos Sentinel registra únicamente hashes SHA-256 mensuales sin persistir secretos comerciales ni datos subjetivos.
                    </li>
                    <li>
                      <strong className="text-white">Custodia Unipersonal SPV &amp; IP (LMX-D):</strong> Metodologías, algoritmos y Gemelos Cognitivos protegidos bajo DNDA / Marca SIC bajo titularidad verificada.
                    </li>
                  </ul>
                </div>

                <div className="p-5 rounded-xl bg-neutral-950 border border-amber-500/25 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                    <h3 className="text-sm font-semibold text-amber-400 flex items-center gap-2">
                      <ShieldAlert className="w-4 h-4" />
                      <span>Contras &amp; Riesgos Detectados en Auditoría</span>
                    </h3>
                    <span className="text-[11px] font-mono text-neutral-400">4 Riesgos Controlados</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-neutral-300 leading-relaxed">
                    <li>
                      <strong className="text-white">Brecha Abierta Zero-State:</strong> `LMX-POL-DAT-001-V1.0` en estado &ldquo;En revisión&rdquo; genera 1 No Conformidad que frena cumplimiento pleno UE AI Act hasta su cierre.
                    </li>
                    <li>
                      <strong className="text-white">Asimetría de Cadencias de Auditoría:</strong> LMX-H audita mensual, LMX-B/F/G trimestral y LMX-C/E anual; sin bus asíncrono produce cuellos de botella de firma.
                    </li>
                    <li>
                      <strong className="text-white">Fricción Multi-Jurisdiccional:</strong> Conciliar CONPES 4144 / SIC / DNDA / ANM con Delaware y UE AI Act exige validación determinista previa a cualquier despliegue.
                    </li>
                    <li>
                      <strong className="text-white">Riesgo de Cruce Técnico-Financiero:</strong> Permitir que hojas `.xlsx` sin hash (Staging) alimenten contratos de regalías (LMX-B) contaminaría conciliaciones reales.
                    </li>
                  </ul>
                </div>
              </div>

              {/* Deterministic Rules & Bottleneck Solver (Zero Data-Crossing) */}
              <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Reglas Deterministas &amp; Solucionador de Cuellos de Botella (Sin Cruce de Datos)
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Cada regla aplica compuertas booleanas duras entre series LMX-A..H garantizando particionamiento estricto
                    </p>
                  </div>
                  <div className="text-xs font-mono text-emerald-400">
                    Reglas Activas: 5/5 ENFORCED · Mitigados:{" "}
                    {bottlenecks.filter((b) => b.status === "MITIGADO").length}/{bottlenecks.length}
                  </div>
                </div>

                {/* 5 Hard Deterministic Rules */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {[
                    {
                      id: "R-01",
                      title: "Aislamiento Valor",
                      expr: "LMX-A (No Valor) ⊥ LMX-B (SWIFT/Solana)",
                      status: "ACTIVA",
                    },
                    {
                      id: "R-02",
                      title: "Gate SHA-256",
                      expr: "Staging .xlsx -> LMX-C requiere Hash + Acta",
                      status: "ACTIVA",
                    },
                    {
                      id: "R-03",
                      title: "Zero-State PII",
                      expr: "LMX-H almacena 0 PII · Solo SHA-256",
                      status: openNonConformities === 0 ? "SELLADA" : "EN REVISIÓN",
                    },
                    {
                      id: "R-04",
                      title: "RBAC Disjunto",
                      expr: "Colab_1 (LMX-C) ∩ Colab_2 (LMX-B) = ∅",
                      status: "ACTIVA",
                    },
                    {
                      id: "R-05",
                      title: "Retención Dual",
                      expr: "Técnico 10a (LMX-AUD) ≠ Gobierno Permanente",
                      status: "ACTIVA",
                    },
                  ].map((rule) => (
                    <div
                      key={rule.id}
                      className="p-3.5 rounded-lg bg-black/60 border border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="text-cyan-400 font-semibold">{rule.id}</span>
                        <span className={rule.status === "EN REVISIÓN" ? "text-amber-400" : "text-emerald-400"}>
                          {rule.status}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-white">{rule.title}</div>
                      <div className="text-[11px] font-mono text-neutral-400 leading-snug">
                        {rule.expr}
                      </div>
                    </div>
                  ))}
                </div>

                {/* 3 Bottleneck Solvers */}
                <div className="space-y-3">
                  {bottlenecks.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl bg-black/50 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 max-w-4xl">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                          <span className="text-cyan-400 font-semibold">{item.id}</span>
                          <span className="text-neutral-500">·</span>
                          <span className="text-neutral-300">{item.affectedSeries}</span>
                          <span className="text-neutral-500">·</span>
                          <span
                            className={
                              item.status === "MITIGADO" ? "text-emerald-400" : "text-amber-400"
                            }
                          >
                            {item.status}
                          </span>
                        </div>
                        <div className="text-sm font-semibold text-white">{item.title}</div>
                        <p className="text-xs text-neutral-400">
                          <span className="text-neutral-300 font-medium">Causa:</span> {item.rootCause}
                        </p>
                        <p className="text-xs font-mono text-cyan-300/90">
                          Regla: {item.deterministicRule}
                        </p>
                        <p className="text-xs text-emerald-300/90">
                          <span className="font-medium">Solución sin cruce de datos:</span> {item.zeroCrossSolution}
                        </p>
                      </div>

                      <div className="shrink-0">
                        {item.status === "MITIGADO" ? (
                          <div className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 px-3 py-2 rounded-lg border border-emerald-500/30 bg-emerald-950/20">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>FLUJO DESBLOQUEADO</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleMitigateBottleneck(item.id)}
                            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Ejecutar Mitigación</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Catálogo Legal Series LMX-A..H */}
              <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Catálogo Legal Series LMX-A..H (Particionamiento Sin Cruce de Datos)
                    </h3>
                    <p className="text-xs text-neutral-400">
                      Naturaleza Contractual/Documental bajo CONPES 4144 / SIC / DNDA / ANM · Delaware · UE AI Act
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: "TODAS", label: "Todas (8)" },
                        { id: "CONTRACTUAL_FIN", label: "Contractual / IP / Social" },
                        { id: "TECNICA_EVIDENCIA", label: "Técnica / Evidencia SHA-256" },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setSeriesScopeFilter(f.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                          seriesScopeFilter === f.id
                            ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50"
                            : "bg-black/60 text-neutral-400 border border-white/10 hover:text-white"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-neutral-400 font-mono">
                        <th className="py-2.5 pr-3">Código</th>
                        <th className="py-2.5 pr-3">Serie</th>
                        <th className="py-2.5 pr-3">Objeto Operativo</th>
                        <th className="py-2.5 pr-3">Naturaleza Legal</th>
                        <th className="py-2.5 pr-3">Responsable</th>
                        <th className="py-2.5 pr-3">Auditoría</th>
                        <th className="py-2.5">Frontera Anti-Cruce</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredSeries.map((row) => (
                        <tr key={row.code} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-3 font-mono font-semibold text-cyan-400 whitespace-nowrap">
                            {row.code}
                          </td>
                          <td className="py-3 pr-3 font-medium text-white whitespace-nowrap">
                            {row.series}
                            <div className="text-[11px] text-neutral-500 font-normal">{row.category}</div>
                          </td>
                          <td className="py-3 pr-3 text-neutral-300 min-w-[220px]">
                            {row.operationalObject}
                          </td>
                          <td className="py-3 pr-3 text-neutral-300 whitespace-nowrap">{row.legalNature}</td>
                          <td className="py-3 pr-3 text-neutral-300 whitespace-nowrap">{row.owner}</td>
                          <td className="py-3 pr-3 font-mono text-neutral-400 whitespace-nowrap">
                            {row.auditCycle}
                          </td>
                          <td className="py-3 text-emerald-400/90 font-mono text-[11px] min-w-[200px]">
                            {row.isolationBoundary}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Documentos Controlados SIG-LMX */}
              <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-base font-semibold text-white">
                      Registro de Documentos Controlados SIG-LMX V2.0
                    </h3>
                  </div>
                  <span className="text-xs font-mono text-neutral-400">
                    {controlledDocs.length} Documentos Maestros
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-neutral-400 font-mono">
                        <th className="py-2.5 pr-3">Código Documental</th>
                        <th className="py-2.5 pr-3">Título del Documento Controlado</th>
                        <th className="py-2.5 pr-3">Versión</th>
                        <th className="py-2.5 pr-3">Retención</th>
                        <th className="py-2.5 pr-3">Estado</th>
                        <th className="py-2.5">Actualización</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {controlledDocs.map((doc) => (
                        <tr key={doc.docCode} className="hover:bg-white/[0.02]">
                          <td className="py-3 pr-3 font-mono text-cyan-400 whitespace-nowrap">
                            {doc.docCode}
                          </td>
                          <td className="py-3 pr-3 text-white font-medium">{doc.title}</td>
                          <td className="py-3 pr-3 font-mono text-neutral-300">{doc.version}</td>
                          <td className="py-3 pr-3 text-neutral-400">{doc.retention}</td>
                          <td className="py-3 pr-3 font-mono whitespace-nowrap">
                            <span
                              className={
                                doc.status === "En revisión"
                                  ? "text-amber-400 font-semibold"
                                  : "text-emerald-400"
                              }
                            >
                              {doc.status}
                            </span>
                          </td>
                          <td className="py-3 font-mono text-neutral-400 whitespace-nowrap">
                            {doc.updatedAt}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          );
        })()}
      </div>
    </div>
  );
};
