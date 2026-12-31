import React, { useEffect, useMemo, useState } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  Scale,
  FileCheck2,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Download,
  ScanSearch,
  Cpu,
  KeyRound,
  BookOpen,
} from "lucide-react";
import { computeSha256Hex } from "../utils/ictEngine";
import { playResonanceTone } from "../utils/audio";

type ComplianceTab =
  | "GATE_4X4"
  | "QUANTUM_VS_PQC"
  | "POLICIES_LICENSES"
  | "DEPS_AUDIT"
  | "PREFLIGHT_SCAN";

interface GateCheckItem {
  id: string;
  gateNumber: 1 | 2 | 3 | 4;
  title: string;
  detail: string;
  owner: string;
  checked: boolean;
}

interface DependencyRecord {
  name: string;
  version: string;
  section: "dependencies" | "devDependencies";
  license: "MIT" | "Apache-2.0" | "BSD-2-Clause" | "ISC";
  commercialOk: boolean;
  note: string;
}

interface ScanFinding {
  severity: "BLOQUEANTE" | "ADVERTENCIA";
  category: string;
  match: string;
  recommendation: string;
}

const VERIFIED_PACKAGE_DEPENDENCIES: DependencyRecord[] = [
  { name: "@google/genai", version: "2.20.0", section: "dependencies", license: "Apache-2.0", commercialOk: true, note: "Conservar aviso de licencia y NOTICE si se redistribuye" },
  { name: "@tailwindcss/vite", version: "4.3.3", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "@vitejs/plugin-react", version: "5.2.0", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "dotenv", version: "17.4.2", section: "dependencies", license: "BSD-2-Clause", commercialOk: true, note: "Permisiva; conservar aviso BSD" },
  { name: "express", version: "4.22.2", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "jspdf", version: "4.2.1", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; auditar fuentes embebidas si aplica" },
  { name: "lucide-react", version: "0.546.0", section: "dependencies", license: "ISC", commercialOk: true, note: "Permisiva equivalente a MIT" },
  { name: "motion", version: "12.43.0", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "react", version: "19.2.8", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "react-dom", version: "19.2.8", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "recharts", version: "3.10.1", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "vite", version: "6.4.3", section: "dependencies", license: "MIT", commercialOk: true, note: "Permisiva; conservar aviso de copyright" },
  { name: "@types/express", version: "4.17.25", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo compilación (tipos)" },
  { name: "@types/node", version: "22.20.1", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo compilación (tipos)" },
  { name: "autoprefixer", version: "10.5.4", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo compilación CSS" },
  { name: "esbuild", version: "0.25.12", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo empaquetado" },
  { name: "tailwindcss", version: "4.3.3", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo compilación CSS" },
  { name: "tsx", version: "4.23.13", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo ejecución dev/tooling" },
  { name: "typescript", version: "5.8.3", section: "devDependencies", license: "Apache-2.0", commercialOk: true, note: "Solo compilación TS" },
  { name: "vite", version: "6.4.3", section: "devDependencies", license: "MIT", commercialOk: true, note: "Solo build/dev (declarado en ambas secciones)" },
];

const INITIAL_GATES: GateCheckItem[] = [
  {
    id: "gate-1-honesty",
    gateNumber: 1,
    title: "Lenguaje honesto sobre lo que ejecuta el código hoy",
    detail: "Presentaciones, propuestas y pantallas declaran que la app es código clásico (TypeScript/React/Express) sin QPUs ni PQC real. Los términos de demostración están etiquetados.",
    owner: "Producto / Dirección",
    checked: true,
  },
  {
    id: "gate-2-licenses",
    gateNumber: 2,
    title: "Auditoría de licencias de dependencias (package.json)",
    detail: "20 entradas directas revisadas (MIT, Apache-2.0, BSD-2-Clause, ISC), cero copyleft directo detectado. Pendiente validar transitivas con revisión legal antes de venta comercial.",
    owner: "Ingeniería / Legal",
    checked: false,
  },
  {
    id: "gate-3-legal-nda",
    gateNumber: 3,
    title: "Revisión legal de jurisdicción, datos, IP y NDA",
    detail: "Acuerdos de confidencialidad (NDA), titularidad de código propio/terceros, reglas locales de cifrado y permisos sectoriales (ambiental, minero, tributario, financiero) firmados por escrito.",
    owner: "Asesoría Legal",
    checked: false,
  },
  {
    id: "gate-4-zero-exposure",
    gateNumber: 4,
    title: "Cero datos sensibles ni coordenadas reales en pruebas",
    detail: "Ninguna coordenada real WGS84, muestra de laboratorio, contrato, correo personal ni llave API está expuesta en demos, repositorios o entornos de prueba.",
    owner: "Seguridad / Operaciones",
    checked: false,
  },
];

const PQC_STANDARDS = [
  {
    code: "FIPS 203",
    algorithm: "ML-KEM (CRYSTALS-Kyber)",
    purpose: "Intercambio / encapsulamiento de llaves",
    published: "Agosto 2024 · NIST",
    status: "Estándar abierto civil",
    pros: "Llaves y textos cifrados compactos; rendimiento adecuado para TLS y sesiones web.",
    cons: "Requiere actualizar librerías TLS y probar compatibilidad con clientes heredados (modo híbrido).",
  },
  {
    code: "FIPS 204",
    algorithm: "ML-DSA (CRYSTALS-Dilithium)",
    purpose: "Firmas digitales de propósito general",
    published: "Agosto 2024 · NIST",
    status: "Estándar abierto civil",
    pros: "Equilibrio sólido entre velocidad y tamaño para certificados, APIs y firma de software.",
    cons: "Firmas notablemente más grandes que ECDSA/Ed25519; revisar límites de cabeceras y almacenamiento.",
  },
  {
    code: "FIPS 205",
    algorithm: "SLH-DSA (SPHINCS+)",
    purpose: "Firmas digitales de respaldo basadas en hashes",
    published: "Agosto 2024 · NIST",
    status: "Estándar abierto civil",
    pros: "Seguridad conservadora que no depende de retículas (buen plan B ante avances criptoanalíticos).",
    cons: "Firmas mucho más pesadas y generación más lenta; ideal para firmware o raíces de confianza.",
  },
];

const EXPORT_AND_PERMIT_RULES = [
  {
    domain: "Hardware y diseño cuántico (BIS / EAR)",
    appliesToday: "NO APLICA HOY",
    tone: "neutral" as const,
    trigger: "Solo si escalan a computadoras cuánticas, criogenia de helio a gran escala, Cryo-ECAD o cavidades resonadoras ultraestables.",
    requirement: "Licencia de exportación, reexportación y control de acceso por personas de ciertos países (deemed exports).",
  },
  {
    domain: "QPUs en la nube (IBM, AWS Braket, Azure, Google)",
    appliesToday: "NO APLICA HOY",
    tone: "neutral" as const,
    trigger: "Solo al contratar ejecución real en procesadores cuánticos en nube.",
    requirement: "Cumplir términos de uso, residencia de datos y restricciones geográficas antes de subir información sensible.",
  },
  {
    domain: "Criptografía post-cuántica (FIPS 203 / 204 / 205)",
    appliesToday: "PLANIFICACIÓN",
    tone: "amber" as const,
    trigger: "Cuando el producto maneje datos de largo horizonte o comunicaciones críticas externas.",
    requirement: "Estándares abiertos civiles; revisar reglas locales de cifrado del país destino y adoptar cripto-agilidad.",
  },
  {
    domain: "Licencias de software e IP",
    appliesToday: "OBLIGATORIO",
    tone: "red" as const,
    trigger: "Antes de compartir demos, repositorios o comercializar con terceros.",
    requirement: "Cumplir avisos MIT/Apache-2.0/BSD/ISC, separar código propio vs. terceros y firmar NDA/cesión IP.",
  },
  {
    domain: "Datos personales y secreto industrial",
    appliesToday: "OBLIGATORIO",
    tone: "red" as const,
    trigger: "Cualquier exposición de coordenadas, muestras de laboratorio, contratos o datos de usuarios.",
    requirement: "Cifrado, control de acceso mínimo y cero datos reales en entornos sandbox o de prueba.",
  },
  {
    domain: "Permisos sectoriales y tributarios",
    appliesToday: "OBLIGATORIO",
    tone: "red" as const,
    trigger: "Comercializar, tokenizar o ejecutar exploración sobre activos reales.",
    requirement: "Aprobación jurídica, ambiental, minera/tributaria y financiera en cada jurisdicción aplicable.",
  },
];

const STORAGE_KEY = "lumina_quantum_exit_gate_v1";

function runPreflightScanner(raw: string): ScanFinding[] {
  const findings: ScanFinding[] = [];
  if (!raw.trim()) return findings;

  // Real WGS84 decimal coordinate pairs (e.g. 4.7110, -74.0721)
  const coordRegex = /(?<![\d.])(-?(?:[1-8]?\d(?:\.\d{3,})|90(?:\.0{3,})))\s*[,;]\s*(-?(?:1[0-7]\d(?:\.\d{3,})|\d{1,2}(?:\.\d{3,})|180(?:\.0{3,})))(?![\d.])/g;
  const coords = raw.match(coordRegex);
  if (coords && coords.length > 0) {
    findings.push({
      severity: "BLOQUEANTE",
      category: "Coordenada geográfica real posible",
      match: coords.slice(0, 3).join(" | "),
      recommendation: "Reemplazar por identificadores anónimos de cuadrícula (ej. SECTOR-A) o coordenadas sintéticas de prueba.",
    });
  }

  // API keys / secrets / private keys
  const secretRegex = /(AIza[0-9A-Za-z\-_]{20,}|sk-[0-9A-Za-z\-_]{16,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----)/g;
  const secrets = raw.match(secretRegex);
  if (secrets && secrets.length > 0) {
    findings.push({
      severity: "BLOQUEANTE",
      category: "Posible llave privada o credencial API",
      match: secrets[0].slice(0, 14) + "… [oculto]",
      recommendation: "Retirar de inmediato, rotar la credencial y mover secretos exclusivamente a variables de entorno del servidor.",
    });
  }

  // Email addresses
  const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  const emails = raw.match(emailRegex);
  if (emails && emails.length > 0) {
    findings.push({
      severity: "ADVERTENCIA",
      category: "Correo electrónico detectado",
      match: emails.slice(0, 3).join(", "),
      recommendation: "Confirmar autorización de uso/NDA o reemplazar por alias de ejemplo (ejemplo@dominio.invalid).",
    });
  }

  // Overclaiming quantum statements
  const claimRegex = /(supremac[ií]a cu[aá]ntica|qubit(?:s)? reales?|procesador cu[aá]ntico activo|100%\s*indescifrable|quantum[- ]proof certificado|post[- ]cu[aá]ntico activo)/gi;
  const claims = raw.match(claimRegex);
  if (claims && claims.length > 0) {
    findings.push({
      severity: "BLOQUEANTE",
      category: "Lenguaje cuántico potencialmente engañoso",
      match: [...new Set(claims)].join(" | "),
      recommendation: "Aclarar que hoy opera en lógica clásica (TypeScript/React/Express) y que la PQC (FIPS 203/204/205) es hoja de ruta.",
    });
  }

  // Mixing sandbox and prod
  const hasSandbox = /\b(sandbox|prueba_testigo|test[-_]?fixture|demo)\b/i.test(raw);
  const hasProd = /\b(prod|producci[oó]n|mainnet|contrato[-_ ]real)\b/i.test(raw);
  if (hasSandbox && hasProd) {
    findings.push({
      severity: "BLOQUEANTE",
      category: "Mezcla de entorno de pruebas y producción",
      match: "sandbox/demo + prod/mainnet",
      recommendation: "Separar archivos y etiquetas antes de salir externo; ningún dato de prueba debe figurar como productivo.",
    });
  }

  return findings;
}

interface QuantumPolicyComplianceViewProps {
  onNavigateTab?: (tab: "quantum_nexus" | "vida_quantum_labs" | "expansion_guard") => void;
}

export const QuantumPolicyComplianceView: React.FC<QuantumPolicyComplianceViewProps> = ({
  onNavigateTab,
}) => {
  const [activeTab, setActiveTab] = useState<ComplianceTab>("GATE_4X4");
  const [gates, setGates] = useState<GateCheckItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, boolean>;
        return INITIAL_GATES.map((g) => ({
          ...g,
          checked: typeof parsed[g.id] === "boolean" ? parsed[g.id] : g.checked,
        }));
      }
    } catch {
      // Fallback to defaults if storage unavailable
    }
    return INITIAL_GATES;
  });

  const [licenseFilter, setLicenseFilter] = useState<"ALL" | "dependencies" | "devDependencies">("ALL");
  const [spdxFilter, setSpdxFilter] = useState<string>("ALL");
  const [scanInput, setScanInput] = useState<string>(
    "Ejemplo de texto externo: demo técnica en TypeScript/React (sin datos reales ni coordenadas WGS84)."
  );
  const [sealHash, setSealHash] = useState<string | null>(null);
  const [sealTimestamp, setSealTimestamp] = useState<string | null>(null);
  const [isSealing, setIsSealing] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stateMap: Record<string, boolean> = {};
      gates.forEach((g) => {
        stateMap[g.id] = g.checked;
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateMap));
    } catch {
      // Ignore storage quota issues
    }
  }, [gates]);

  const completedGates = gates.filter((g) => g.checked).length;
  const externalExitAllowed = completedGates === gates.length;

  const filteredDeps = useMemo(() => {
    return VERIFIED_PACKAGE_DEPENDENCIES.filter((d) => {
      if (licenseFilter !== "ALL" && d.section !== licenseFilter) return false;
      if (spdxFilter !== "ALL" && d.license !== spdxFilter) return false;
      return true;
    });
  }, [licenseFilter, spdxFilter]);

  const licenseSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    VERIFIED_PACKAGE_DEPENDENCIES.forEach((d) => {
      counts[d.license] = (counts[d.license] || 0) + 1;
    });
    return counts;
  }, []);

  const scanFindings = useMemo(() => runPreflightScanner(scanInput), [scanInput]);
  const hasBlockingFinding = scanFindings.some((f) => f.severity === "BLOQUEANTE");

  const toggleGate = (id: string) => {
    setGates((prev) =>
      prev.map((g) => (g.id === id ? { ...g, checked: !g.checked } : g))
    );
    playResonanceTone(640, 100);
  };

  const handleSealSnapshot = async () => {
    setIsSealing(true);
    try {
      const timestamp = new Date().toISOString();
      const payload = {
        module: "quantum_policy_compliance_gate",
        timestamp,
        completedGates,
        totalGates: gates.length,
        externalExitAllowed,
        gates: gates.map((g) => ({ id: g.id, checked: g.checked })),
        directDependenciesChecked: VERIFIED_PACKAGE_DEPENDENCIES.length,
        copyleftDirectFound: 0,
        scannerBlockingFindings: scanFindings.filter((f) => f.severity === "BLOQUEANTE").length,
      };
      const digest = await computeSha256Hex(JSON.stringify(payload));
      setSealHash(digest);
      setSealTimestamp(timestamp);
      playResonanceTone(externalExitAllowed ? 840 : 320, 180);
    } finally {
      setIsSealing(false);
    }
  };

  const handleExportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      disclaimer:
        "Auditoria local de transparencia tecnica, licencias directas de package.json y compuerta de salida. No sustituye asesoria legal ni auditoria transitiva en CI.",
      externalExitStatus: externalExitAllowed ? "APROBADA_4_DE_4" : `BLOQUEADA_${completedGates}_DE_4`,
      sha256Seal: sealHash,
      gates,
      licenseSummary,
      directDependencies: VERIFIED_PACKAGE_DEPENDENCIES,
      pqcReferenceStandards: PQC_STANDARDS.map((s) => `${s.code} (${s.algorithm})`),
      exportAndPermitRules: EXPORT_AND_PERMIT_RULES,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `acta_politicas_licencias_pqc_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E4E4] px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* TOP HEADER & EXIT GATE */}
        <header className="border-b border-white/10 pb-6 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-300">
                <span>COMPUERTA LEGAL Y TÉCNICA</span>
                <span>·</span>
                <span>CUÁNTICA vs. CRIPTOGRAFÍA POST-CUÁNTICA (PQC)</span>
              </div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
                Políticas, Permisos, Licencias &amp; Puerta de Salida Externa
              </h1>
              <p className="text-sm text-neutral-400 max-w-3xl">
                Control obligatorio antes de presentar la plataforma externamente, compartir repositorios o comprometer recursos.
                Hoy esta aplicación opera en <span className="text-white font-medium">código clásico (TypeScript / React / Express)</span>: no ejecuta QPUs ni criptografía post-cuántica real.
              </p>
            </div>

            <div
              className={`p-4 rounded-xl border min-w-[260px] shrink-0 ${
                externalExitAllowed
                  ? "bg-emerald-950/25 border-emerald-500/45"
                  : "bg-red-950/25 border-red-500/45"
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-mono font-semibold">
                {externalExitAllowed ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                )}
                <span className={externalExitAllowed ? "text-emerald-300" : "text-red-300"}>
                  SALIDA EXTERNA: {externalExitAllowed ? "HABILITADA" : "BLOQUEADA"}
                </span>
              </div>
              <div className="mt-1.5 text-2xl font-mono font-semibold tabular-nums text-white">
                {completedGates} / {gates.length}{" "}
                <span className="text-xs font-normal text-neutral-400">cierres firmados</span>
              </div>
              <div className="mt-1 text-[11px] text-neutral-400">
                {externalExitAllowed
                  ? "Puedes emitir el acta SHA-256 y proceder con revisión legal final."
                  : `Faltan ${gates.length - completedGates} requisito(s) por cerrar antes de salir.`}
              </div>
            </div>
          </div>

          {/* Sub-navigation */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-neutral-950 border border-white/10">
              {[
                { id: "GATE_4X4" as const, label: "1. Compuerta 4/4", icon: ShieldCheck },
                { id: "QUANTUM_VS_PQC" as const, label: "2. Cuántica vs. PQC", icon: Cpu },
                { id: "POLICIES_LICENSES" as const, label: "3. BIS/EAR & Permisos", icon: Scale },
                { id: "DEPS_AUDIT" as const, label: "4. Licencias (package.json)", icon: FileCheck2 },
                { id: "PREFLIGHT_SCAN" as const, label: "5. Escáner Pre-Salida", icon: ScanSearch },
              ].map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-cyan-950/70 text-cyan-200 border border-cyan-400/50"
                        : "text-neutral-400 hover:text-white border border-transparent"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSealSnapshot}
                disabled={isSealing}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer disabled:opacity-50"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>{isSealing ? "Sellando..." : "Sellar estado SHA-256"}</span>
              </button>
              <button
                onClick={handleExportReport}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/15 bg-neutral-950 hover:border-cyan-400/40 text-neutral-200 text-xs font-medium transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-cyan-400" />
                <span>Exportar acta JSON</span>
              </button>
            </div>
          </div>

          {sealHash && (
            <div className="p-3 rounded-lg bg-neutral-950 border border-emerald-500/30 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
              <span className="text-emerald-300">
                Sello local SHA-256 ({sealTimestamp?.slice(0, 19).replace("T", " ")} UTC):
              </span>
              <span className="text-neutral-200 break-all">{sealHash}</span>
            </div>
          )}
        </header>

        {/* TAB 1: MANDATORY 4/4 EXIT GATE */}
        {activeTab === "GATE_4X4" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gates.map((gate) => (
                <button
                  key={gate.id}
                  onClick={() => toggleGate(gate.id)}
                  className={`p-5 rounded-xl border text-left transition cursor-pointer space-y-3 ${
                    gate.checked
                      ? "bg-emerald-950/15 border-emerald-500/40"
                      : "bg-neutral-950 border-white/10 hover:border-amber-400/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs font-mono text-neutral-400">
                        CIERRE {gate.gateNumber} · Responsable: {gate.owner}
                      </div>
                      <h2 className="text-sm font-semibold text-white">{gate.title}</h2>
                    </div>
                    <span
                      className={`text-xs font-mono shrink-0 font-semibold ${
                        gate.checked ? "text-emerald-400" : "text-amber-300"
                      }`}
                    >
                      {gate.checked ? "CERRADO" : "PENDIENTE"}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 leading-relaxed">{gate.detail}</p>
                </button>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-white">
                  Revisión cruzada de vistas con etiquetas conceptuales
                </h3>
                <p className="text-xs text-neutral-400">
                  Verifica que las pantallas conceptuales muestren el aviso de simulación clásica y que la puerta de entornos no mezcle datos de prueba.
                </p>
              </div>
              {onNavigateTab && (
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    onClick={() => onNavigateTab("quantum_nexus")}
                    className="px-3 py-1.5 rounded-lg border border-white/15 bg-black hover:border-cyan-400/50 text-xs text-neutral-200 transition cursor-pointer"
                  >
                    Abrir Quantum Nexus
                  </button>
                  <button
                    onClick={() => onNavigateTab("vida_quantum_labs")}
                    className="px-3 py-1.5 rounded-lg border border-white/15 bg-black hover:border-cyan-400/50 text-xs text-neutral-200 transition cursor-pointer"
                  >
                    Abrir VIDA Labs
                  </button>
                  <button
                    onClick={() => onNavigateTab("expansion_guard")}
                    className="px-3 py-1.5 rounded-lg border border-white/15 bg-black hover:border-cyan-400/50 text-xs text-neutral-200 transition cursor-pointer"
                  >
                    Abrir Cero Error
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 2: QUANTUM VS PQC + PROS/CONS */}
        {activeTab === "QUANTUM_VS_PQC" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-3">
                <div className="text-xs font-mono text-neutral-400">ESTADO REAL HOY</div>
                <h2 className="text-base font-semibold text-white">Software Clásico</h2>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  TypeScript, React, Express y hashing estándar Web Crypto (SHA-256). No requiere licencias de hardware cuántico y supera ampliamente a las QPUs actuales en GIS, auditoría y finanzas.
                </p>
                <div className="text-xs font-mono text-emerald-400 pt-2 border-t border-white/10">
                  Acción: Usar lenguaje honesto en interfaz y pitch.
                </div>
              </div>

              <div className="p-5 rounded-xl bg-neutral-950 border border-cyan-500/25 space-y-3">
                <div className="text-xs font-mono text-cyan-400">DEFENSA DE DATOS (PQC)</div>
                <h2 className="text-base font-semibold text-white">Criptografía Post-Cuántica</h2>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Algoritmos matemáticos ejecutados en procesadores clásicos para resistir ataques futuros. Los estándares NIST FIPS 203, 204 y 205 (agosto 2024) son abiertos para adopción civil global.
                </p>
                <div className="text-xs font-mono text-cyan-300 pt-2 border-t border-white/10">
                  Acción: Planificar cripto-agilidad antes de migrar TLS/llaves.
                </div>
              </div>

              <div className="p-5 rounded-xl bg-neutral-950 border border-amber-500/25 space-y-3">
                <div className="text-xs font-mono text-amber-300">HARDWARE / QPUs</div>
                <h2 className="text-base font-semibold text-white">Computación Cuántica</h2>
                <p className="text-xs text-neutral-300 leading-relaxed">
                  Procesadores especializados para optimización combinatoria compleja y simulación molecular. Alto costo, ruido y tasas de error; no reemplaza bases PostGIS ni geoquímica real.
                </p>
                <div className="text-xs font-mono text-amber-300 pt-2 border-t border-white/10">
                  Acción: Solo evaluar bajo contrato nube con revisión BIS/EAR.
                </div>
              </div>
            </div>

            {/* Pros & Cons Comparison Table */}
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <h3 className="text-base font-semibold text-white">Pros y Contras Reales</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400 font-mono">
                      <th className="py-2.5 pr-4">Enfoque</th>
                      <th className="py-2.5 pr-4">Pros verificados</th>
                      <th className="py-2.5">Contras y riesgos reales</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 align-top">
                    <tr>
                      <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">Computación cuántica (QPUs)</td>
                      <td className="py-3 pr-4 text-neutral-300">Potencial futuro en optimización combinatoria, materiales y simulación molecular específica.</td>
                      <td className="py-3 text-neutral-400">Costo elevado, ruido/decoherencia, no apta para flujos diarios ni reemplaza datos geoespaciales reales.</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">Criptografía post-cuántica (PQC)</td>
                      <td className="py-3 pr-4 text-neutral-300">Protege firmas e intercambio de llaves frente a ataques cuánticos futuros; estándares abiertos NIST.</td>
                      <td className="py-3 text-neutral-400">Firmas más pesadas (en especial SLH-DSA) y necesidad de migración gradual probada para no romper clientes.</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-4 font-medium text-white whitespace-nowrap">Computación clásica actual</td>
                      <td className="py-3 pr-4 text-neutral-300">Menor costo, alta confiabilidad, ecosistema maduro, trazabilidad auditable y disponibilidad inmediata.</td>
                      <td className="py-3 text-neutral-400">No resuelve por sí sola la transición PQC de largo plazo ni acelera problemas moleculares intratables.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* NIST Standards */}
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-white">
                Estándares NIST de Criptografía Post-Cuántica (Agosto 2024)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PQC_STANDARDS.map((std) => (
                  <div key={std.code} className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-cyan-300 font-semibold">{std.code}</span>
                      <span className="text-neutral-500">{std.published}</span>
                    </div>
                    <div className="text-sm font-semibold text-white">{std.algorithm}</div>
                    <div className="text-xs text-neutral-300">{std.purpose}</div>
                    <div className="pt-2 border-t border-white/10 space-y-1 text-xs">
                      <div className="text-emerald-400">Pro: <span className="text-neutral-300">{std.pros}</span></div>
                      <div className="text-amber-300">Contra: <span className="text-neutral-400">{std.cons}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: EXPORT CONTROLS, PERMITS & LICENSES */}
        {activeTab === "POLICIES_LICENSES" && (
          <section className="space-y-5">
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base font-semibold text-white">
                  Matriz de Políticas, Permisos, Exportación y Compuerta Sectorial
                </h2>
              </div>
              <p className="text-xs text-neutral-400 max-w-4xl">
                Esta guía ordena qué controles aplican hoy a tu software clásico y cuáles se activarían solo si escalan a hardware cuántico, QPUs en la nube o comercialización sobre activos reales. No constituye asesoría jurídica vinculante.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400 font-mono">
                      <th className="py-2.5 pr-4">Área / Norma</th>
                      <th className="py-2.5 pr-4">Estado hoy</th>
                      <th className="py-2.5 pr-4">Cuándo aplica</th>
                      <th className="py-2.5">Requisito concreto</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 align-top">
                    {EXPORT_AND_PERMIT_RULES.map((rule) => (
                      <tr key={rule.domain}>
                        <td className="py-3 pr-4 font-medium text-white">{rule.domain}</td>
                        <td
                          className={`py-3 pr-4 font-mono whitespace-nowrap font-semibold ${
                            rule.tone === "red"
                              ? "text-red-400"
                              : rule.tone === "amber"
                              ? "text-amber-300"
                              : "text-neutral-400"
                          }`}
                        >
                          {rule.appliesToday}
                        </td>
                        <td className="py-3 pr-4 text-neutral-300">{rule.trigger}</td>
                        <td className="py-3 text-neutral-400">{rule.requirement}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/35 text-xs text-amber-100 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Punto clave para avanzar:</strong> si el proyecto busca comercializar, explorar o tokenizar activos reales, la compuerta obligatoria no es una licencia cuántica, sino la aprobación <strong>jurídica, ambiental, minera/tributaria y financiera</strong> en cada jurisdicción junto con NDA y protección de datos.
              </p>
            </div>
          </section>
        )}

        {/* TAB 4: REAL PACKAGE.JSON LICENSE AUDIT */}
        {activeTab === "DEPS_AUDIT" && (
          <section className="space-y-5">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-4 rounded-xl bg-neutral-950 border border-white/10">
                <div className="text-[11px] font-mono text-neutral-400">Entradas revisadas</div>
                <div className="text-2xl font-mono font-semibold text-white tabular-nums mt-1">
                  {VERIFIED_PACKAGE_DEPENDENCIES.length}
                </div>
              </div>
              {Object.entries(licenseSummary).map(([lic, count]) => (
                <div key={lic} className="p-4 rounded-xl bg-neutral-950 border border-white/10">
                  <div className="text-[11px] font-mono text-cyan-400">{lic}</div>
                  <div className="text-2xl font-mono font-semibold text-white tabular-nums mt-1">
                    {count}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Auditoría real de dependencias directas (package.json)
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Versiones y licencias SPDX leídas directamente de <span className="font-mono text-neutral-200">node_modules/*/package.json</span>. Cero licencias copyleft (GPL/AGPL/SSPL) directas.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={licenseFilter}
                    onChange={(e) => setLicenseFilter(e.target.value as typeof licenseFilter)}
                    className="px-3 py-1.5 rounded-lg bg-black border border-white/15 text-neutral-200 font-mono"
                  >
                    <option value="ALL">Todas las secciones</option>
                    <option value="dependencies">dependencies</option>
                    <option value="devDependencies">devDependencies</option>
                  </select>
                  <select
                    value={spdxFilter}
                    onChange={(e) => setSpdxFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-lg bg-black border border-white/15 text-neutral-200 font-mono"
                  >
                    <option value="ALL">Todas las licencias</option>
                    <option value="MIT">MIT</option>
                    <option value="Apache-2.0">Apache-2.0</option>
                    <option value="BSD-2-Clause">BSD-2-Clause</option>
                    <option value="ISC">ISC</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-neutral-400 font-mono">
                      <th className="py-2 pr-4">Paquete</th>
                      <th className="py-2 pr-4">Versión</th>
                      <th className="py-2 pr-4">Sección</th>
                      <th className="py-2 pr-4">Licencia SPDX</th>
                      <th className="py-2">Nota de cumplimiento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 font-mono">
                    {filteredDeps.map((dep, idx) => (
                      <tr key={`${dep.section}-${dep.name}-${idx}`}>
                        <td className="py-2.5 pr-4 text-white">{dep.name}</td>
                        <td className="py-2.5 pr-4 text-neutral-300 tabular-nums">{dep.version}</td>
                        <td className="py-2.5 pr-4 text-neutral-400">{dep.section}</td>
                        <td className="py-2.5 pr-4 text-emerald-400">{dep.license}</td>
                        <td className="py-2.5 font-sans text-neutral-400">{dep.note}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-white/10 text-xs text-neutral-400">
                Nota de alcance: esta tabla verifica dependencias directas. Antes de distribución comercial cerrada, ejecuta una revisión de dependencias transitivas en CI y conserva los textos de licencia requeridos (especialmente <span className="font-mono text-neutral-200">Apache-2.0</span> y <span className="font-mono text-neutral-200">MIT</span>).
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: DETERMINISTIC PRE-EXIT EXPOSURE SCANNER */}
        {activeTab === "PREFLIGHT_SCAN" && (
          <section className="space-y-5">
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    Escáner Pre-Salida: Cero Datos Sensibles y Lenguaje Honesto
                  </h2>
                  <p className="text-xs text-neutral-400">
                    Pega un borrador de presentación, JSON de prueba o correo externo. El análisis corre localmente en tu navegador (no envía nada a servidores externos).
                  </p>
                </div>
                <span
                  className={`text-xs font-mono font-semibold shrink-0 ${
                    hasBlockingFinding
                      ? "text-red-400"
                      : scanFindings.length > 0
                      ? "text-amber-300"
                      : "text-emerald-400"
                  }`}
                >
                  {hasBlockingFinding
                    ? "BLOQUEADO · CORREGIR ANTES DE SALIR"
                    : scanFindings.length > 0
                    ? "REVISAR ADVERTENCIAS"
                    : "APTO · SIN HALLAZGOS"}
                </span>
              </div>

              <textarea
                rows={6}
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Pega aquí texto, JSON o ficha técnica antes de compartirla externamente..."
                className="w-full p-3.5 rounded-lg bg-black border border-white/15 text-xs font-mono text-neutral-200 placeholder-neutral-500 focus:outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  onClick={() =>
                    setScanInput(
                      "Demo sandbox en prod: muestra de prueba en 4.7110, -74.0721 con qubits reales y correo contacto@empresa.com"
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-amber-500/35 bg-amber-950/20 text-amber-200 hover:bg-amber-500/15 transition cursor-pointer"
                >
                  Probar caso con fallos
                </button>
                <button
                  onClick={() =>
                    setScanInput(
                      "Demostración técnica ejecutada en código clásico TypeScript/React sobre sectores sintéticos (SECTOR-A). Criptografía post-cuántica FIPS 203/204/205 planificada para hoja de ruta."
                    )
                  }
                  className="px-3 py-1.5 rounded-lg border border-emerald-500/35 bg-emerald-950/20 text-emerald-200 hover:bg-emerald-500/15 transition cursor-pointer"
                >
                  Probar texto limpio
                </button>
              </div>

              <div className="space-y-2.5 pt-2">
                {scanFindings.length === 0 ? (
                  <div className="p-4 rounded-lg bg-emerald-950/20 border border-emerald-500/30 text-xs text-emerald-200 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>No se detectaron coordenadas reales, credenciales, correos ni afirmaciones cuánticas engañosas.</span>
                  </div>
                ) : (
                  scanFindings.map((f, idx) => (
                    <div
                      key={`${f.category}-${idx}`}
                      className={`p-4 rounded-lg border text-xs space-y-1 ${
                        f.severity === "BLOQUEANTE"
                          ? "bg-red-950/25 border-red-500/40 text-red-100"
                          : "bg-amber-950/20 border-amber-500/35 text-amber-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono">
                        <span className="font-semibold flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5" />
                          {f.severity}: {f.category}
                        </span>
                        <span className="text-[11px] opacity-80">{f.match}</span>
                      </div>
                      <p className="text-neutral-300">{f.recommendation}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
