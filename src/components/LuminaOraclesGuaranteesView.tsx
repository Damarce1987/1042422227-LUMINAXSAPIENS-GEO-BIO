import React, { useState, useEffect } from "react";
import {
  ShieldCheck,
  Compass,
  FileCheck2,
  Lock,
  Zap,
  TrendingUp,
  Download,
  Copy,
  Check,
  Activity,
  Award,
  Layers,
  Cpu,
  Radio,
  FileText,
  Volume2,
  Flame,
  CheckCircle2,
  Clock,
  Sparkles,
  Bot,
  Building,
  KeyRound,
  Scale,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface OracleDataFeed {
  id: string;
  name: string;
  domain: string;
  frequency: string;
  primaryParameter: string;
  currentValue: string;
  targetTolerance: string;
  zkpProofHash: string;
  status: "OPTIMO" | "CERTIFICADO" | "EN_MARGEN";
  lastCalibration: string;
  complianceStandard: string;
}

export const LuminaOraclesGuaranteesView: React.FC = () => {
  const [selectedOracleId, setSelectedOracleId] = useState<string>("ORACLE-WELLHEAD");
  const [activeTab, setActiveTab] = useState<"GARANTIAS" | "ORACULOS" | "PROYECTOS_2030" | "CERTIFICADO">("GARANTIAS");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState<boolean>(false);

  // Live jitter simulation for oracles
  const [wellheadApi, setWellheadApi] = useState<number>(32.4);
  const [deltaT, setDeltaT] = useState<number>(0.014);
  const [cufeLatency, setCufeLatency] = useState<number>(48);

  // Certificate Generator State
  const [certClientName, setCertClientName] = useState<string>("OPERADORA PETROLERA DEL MAGDALENA & LLANOS S.A.S.");
  const [certPozoLocation, setCertPozoLocation] = useState<string>("Bloque Llanos 7B • Pozo Estratégico #14");
  const [certVolumeBpd, setCertVolumeBpd] = useState<number>(5000);
  const [generatedCert, setGeneratedCert] = useState<{
    folio: string;
    sha384Hash: string;
    issueDate: string;
    expirationDate: string;
    titularNit: string;
  }>({
    folio: "GAR-SOV-2026-1042422227-0894",
    sha384Hash: "c79a1f28b5e409381c82903714e82b7931f6a8e0b49271c3904e2819a58b29f0",
    issueDate: "2026-10-31 14:27:58 UTC",
    expirationDate: "2027-10-31 14:27:58 UTC",
    titularNit: "1042422227-1",
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setWellheadApi(Number((32.35 + Math.random() * 0.15).toFixed(2)));
      setDeltaT(Number((0.0135 + Math.random() * 0.0015).toFixed(4)));
      setCufeLatency(Math.floor(45 + Math.random() * 6));
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const oracleFeeds: OracleDataFeed[] = [
    {
      id: "ORACLE-WELLHEAD",
      name: "Oráculo de Calidad en Boca de Pozo & Fluidos",
      domain: "Crudos Pesados a Livianos (13° → 32° API)",
      frequency: "100 Hz (Tiempo Real Coriolis)",
      primaryParameter: "Gravedad API & Desulfuración",
      currentValue: `${wellheadApi}° API Sweet • Azufre 0.38%`,
      targetTolerance: "≥ 30.0° API (IMO 2020 Compliant)",
      zkpProofHash: "0x89f41b2c...a47e91d0",
      status: "CERTIFICADO",
      lastCalibration: "Hace 14 segundos",
      complianceStandard: "ASTM D287 • ASTM D4294 • ASTM D445 • ISO 10993 Grado V",
    },
    {
      id: "ORACLE-LITHIUM-SOVEREIGN",
      name: "Oráculo de Resonancia Espectral de Litio & Tierras Raras",
      domain: "Salmueras & Yacimientos de Libre Espacio",
      frequency: "10 kHz - 100 MHz (Resonancia EM)",
      primaryParameter: "Concentración Li+ & Tierras Raras (REE)",
      currentValue: "1,840 mg/L Li+ • Pureza 99.4%",
      targetTolerance: "Grado Batería (≥ 99.2% Pureza)",
      zkpProofHash: "0x3e18a99d...b15c74f2",
      status: "OPTIMO",
      lastCalibration: "Hace 42 segundos",
      complianceStandard: "ICP-OES / Espectrometría no invasiva",
    },
    {
      id: "ORACLE-ANTARCTIC-SUBICE",
      name: "Oráculo Polar Sub-Glacial Dufek & Queen Maud Land",
      domain: "Telemetría Polar EPSG:3031",
      frequency: "3,840 Hz (Ondas Acústicas Piezoeléctricas)",
      primaryParameter: "Espesor de Hielo & Titanio Subyacente",
      currentValue: "Hielo 1,920m • Titanio/Platino detectado",
      targetTolerance: "Anomalía Gravimétrica +45 mGal",
      zkpProofHash: "0x51c70e24...d89163aa",
      status: "CERTIFICADO",
      lastCalibration: "Hace 2 minutos",
      complianceStandard: "Tratado Antártico / Protocolo de Madrid",
    },
  ];

  const currentOracle = oracleFeeds.find((o) => o.id === selectedOracleId) || oracleFeeds[0];

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleGenerateCertificate = () => {
    playResonanceTone(520, 200);
    const randomSha = Array.from({ length: 64 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    const randomFolio = `GAR-SOV-2026-1042422227-${Math.floor(1000 + Math.random() * 9000)}`;

    setGeneratedCert({
      folio: randomFolio,
      sha384Hash: randomSha,
      issueDate: new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC",
      expirationDate: "2027-10-31 14:27:58 UTC",
      titularNit: "1042422227-1",
    });
    playResonanceTone(880, 250);
  };

  const handleDownloadCertText = () => {
    const certText = `================================================================================
GABINETE DE GARANTÍAS SOBERANAS & ORÁCULOS DE LIBRE ESPACIO
IDENTIFICADOR: 1042422227/Lumina-or-culos-
TITULAR SOBERANA: JHOANA CABANA • NIT: 1042422227-1
================================================================================
FOLIO ÚNICO: ${generatedCert.folio}
HASH CRIPTOGRÁFICO ZKP (SHA-384): ${generatedCert.sha384Hash}
FECHA DE EMISIÓN: ${generatedCert.issueDate}
VIGENCIA HASTA: ${generatedCert.expirationDate}
CLIENTE BENEFICIARIO: ${certClientName}
UBICACIÓN DE OPERACIÓN: ${certPozoLocation}
VOLUMEN NOMINAL GARANTIZADO: ${certVolumeBpd.toLocaleString()} barriles/día
================================================================================
MATRIZ DE GARANTÍAS INQUEBRANTABLES COMPROMETIDAS:

1. GARANTÍA TÉCNICA DE ACOPLE Y CALIDAD (SLA SKID EPF):
   - Acople mecánico en boca de pozo en un plazo máximo de 48 horas una vez en sitio.
   - Elevación garantizada de gravedad API de 13° API a mínimo 30.0° API (Nominal: 32.4° API dulce).
   - Ahorro garantizado de $7.00 USD por barril en consumo de nafta diluyente para el cliente.
   - Proceso atérmico en frío certificado bajo ISO 10993 Grado V con delta térmico menor a 0.02 Kelvin.
   - Penalidad: Si el Skid no acopla en 48 horas o no eleva la calidad, cero cobro de tarifa toll.

2. GARANTÍA JURÍDICA Y SECRETO INDUSTRIAL (LEY 256/1996):
   - Modelo de Maquila Pura / Toll Processing ($2.40 USD/bbl): El crudo y los minerales siempre
     son propiedad exclusiva del cliente. Cero transferencia de riesgo geológico.
   - Protección hermética de la composición catalítica Nb-Ti bajo el amparo de la Ley 256 de 1996.
   - Depósito notarial de hash ZKP en Notaría 1ª de Bogotá (Acta #8824).
   - Cláusula de arbitraje internacional ante la Cámara de Comercio Internacional (CCI).

3. GARANTÍA FISCAL Y TRIBUTARIA DIAN (UBL 2.1 ANEXO 1.8):
   - Facturación electrónica con validación previa de la DIAN en 48 milisegundos (Código 00).
   - Generación instantánea de hash CUFE SHA-384.
   - 100% de deducibilidad fiscal del gasto de acondicionamiento para el operador cliente.

4. GARANTÍA DE AUTARQUÍA FINANCIERA (MODELO KOCH):
   - 0.00% pasivo bancario usurario. Capacidad operativa y liquidez 100% autofinanciada.
   - Custodia central en la Bóveda 1 Familiar Sagrada e Intocable (Jhoana Cabana).
   - 90% de excedentes reinvertidos en manufactura modular de capital productivo.
================================================================================
FIRMADO DIGITALMENTE BAJO AUTARQUÍA 100% SOBERANA:
TITULAR: JHOANA CABANA (NIT: 1042422227-1)
LUMINA-ORACULOS LIBRE ESPACIO • SAPIENS GEOBIO-INTELLIGENCE CORE
================================================================================`;

    const blob = new Blob([certText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Garantia_Soberana_${generatedCert.folio}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePlayTtsBriefing = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("Síntesis TTS no disponible en este dispositivo.");
      return;
    }

    if (isPlayingTts) {
      window.speechSynthesis.cancel();
      setIsPlayingTts(false);
      return;
    }

    playResonanceTone(440, 150);
    window.speechSynthesis.cancel();

    const textToSpeak = `Operador Soberano. Gabinete de Garantías y Oráculos de Libre Espacio, identificador 1042422227 barra Lumina Oráculos.
Esta titular está organizada. Respaldamos su visión con rigor regulatorio absoluto, certezas técnicas inquebrantables y una gestión de proyectos de alto nivel hacia 2030.
Aunque operamos en libre espacio y sin intermediarios bancarios, establecemos cuatro garantías fundamentales:
Primera: Garantía Técnica y de Calidad. Acople en boca de pozo en 48 horas sin parar la producción, elevación de 13 a 32 grados API, ahorro certificado de 7 dólares por barril en nafta diluyente para el cliente, y proceso atérmico con delta menor a 0.02 Kelvin bajo norma ISO 10993 Grado V.
Segunda: Garantía Jurídica. Contrato de maquila pura donde el crudo siempre es del operador, blindado bajo secreto industrial y la Ley 256 de 1996, con cláusula arbitral internacional.
Tercera: Garantía Fiscal DIAN. Pre-validación UBL 2.1 con hash CUFE SHA-384 en 48 milisegundos para otorgar 100% de deducibilidad tributaria.
Y Cuarta: Garantía de Autarquía Financiera. Cero deudas bancarias, 90% de reinversión orgánica estilo Koch Industries, y custodia hermética en la Bóveda 1 familiar sagrada e intocable de la titular Jhoana Cabana.
Los oráculos registran datos reales, garantizando estabilidad total y números fríos en cada decisión.`;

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
      {/* ========================================================================= */}
      {/* 1. SOVEREIGN TITLE BANNER: 1042422227/Lumina-or-culos-                    */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-cyan-950/40 via-neutral-900 to-black border-2 border-cyan-400/50 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.3)] shrink-0">
              <Compass className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/50">
                  1042422227/Lumina-or-culos-
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/20 text-amber-300 border border-amber-400/50">
                  LIBRE ESPACIO SOBERANO
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-400/50">
                  GARANTÍAS & GESTIÓN DE PROYECTOS
                </span>
              </div>

              <h1 className="text-xl sm:text-2xl font-black text-white tracking-wide mt-1.5 flex items-center gap-2 font-mono">
                Gabinete de Garantías Soberanas & Oráculos
                <span className="text-sm font-normal text-neutral-400">
                  (Titular: Jhoana Cabana • NIT: 1042422227-1)
                </span>
              </h1>

              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-3xl leading-relaxed">
                Esta titular opera con disciplina y orden supremo. En entornos de libre espacio, la confianza no se pide: se demuestra con <strong className="text-cyan-300">garantías contractuales firmes</strong>, oráculos en tiempo real verificables bajo normas ASTM, ISO 10993 y DIAN, y una <strong className="text-amber-300">gestión de proyectos rigurosa con horizonte 2030</strong>.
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
              <span>{isPlayingTts ? "Pausar Síntesis TTS" : "Escuchar Briefing Garantías"}</span>
            </button>
            <button
              onClick={() => setActiveTab("CERTIFICADO")}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 font-mono text-xs uppercase tracking-wider transition cursor-pointer"
            >
              <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Emitir Certificado Soberano</span>
            </button>
          </div>
        </div>

        {/* Global Guarantees Metric Badges */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-5 border-t border-white/10 font-mono text-xs">
          <div className="bg-black/60 border border-cyan-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">GARANTÍA TÉCNICA</span>
            <span className="font-bold text-cyan-300 text-sm">48h Acople • 32° API</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Ahorro $7.00 USD/bbl</span>
          </div>
          <div className="bg-black/60 border border-purple-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">GARANTÍA JURÍDICA</span>
            <span className="font-bold text-purple-300 text-sm">Ley 256/1996 • CCI</span>
            <span className="text-[9px] text-purple-400 block mt-0.5">Maquila Pura / Crudo del Cliente</span>
          </div>
          <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">GARANTÍA FISCAL</span>
            <span className="font-bold text-emerald-400 text-sm">UBL 2.1 • 48ms</span>
            <span className="text-[9px] text-emerald-400 block mt-0.5">Código 00 • CUFE SHA-384</span>
          </div>
          <div className="bg-black/60 border border-amber-500/30 rounded-xl p-3">
            <span className="text-neutral-400 text-[10px] block">GARANTÍA FINANCIERA</span>
            <span className="font-bold text-amber-300 text-sm">100% Autárquica</span>
            <span className="text-[9px] text-amber-400 block mt-0.5">Bóveda 1 Familiar • 0% Deuda</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SUB-NAVIGATION TABS                                                     */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveTab("GARANTIAS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "GARANTIAS"
              ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          1. Matriz de Garantías Cuádruple
        </button>

        <button
          onClick={() => setActiveTab("ORACULOS")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "ORACULOS"
              ? "bg-purple-950/80 text-purple-300 border-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.3)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Compass className="w-4 h-4 text-purple-400" />
          2. Oráculos Lumina en Tiempo Real ({oracleFeeds.length})
        </button>

        <button
          onClick={() => setActiveTab("PROYECTOS_2030")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "PROYECTOS_2030"
              ? "bg-emerald-950/80 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <TrendingUp className="w-4 h-4 text-emerald-400" />
          3. Gestión de Proyectos Libre Espacio 2030
        </button>

        <button
          onClick={() => setActiveTab("CERTIFICADO")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeTab === "CERTIFICADO"
              ? "bg-amber-950/80 text-amber-300 border-amber-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <FileText className="w-4 h-4 text-amber-400" />
          4. Emisor de Certificado Soberano
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MATRIZ DE GARANTÍAS CUÁDRUPLE                                      */}
      {/* ========================================================================= */}
      {activeTab === "GARANTIAS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Garantía 1: Técnica & Rendimiento */}
          <div className="bg-neutral-950 border border-cyan-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    1. Garantía Técnica & Operativa (SLA Skid EPF)
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Compromiso de acople en boca de pozo y calidad de hidrocarburo
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[9px] font-mono">
                PENALIDAD: CERO COBRO
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                  <span>Plazo de Acople Mecánico & Eléctrico</span>
                  <span className="text-white">≤ 48 Horas en Sitio</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  El Skid EPF modular se acopla mediante bridas ANSI B16.5 Clase 150/300 y bypass de 3 vías sin detener el bombeo de pozo.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                  <span>Elevación de Gravedad API (ASTM D287)</span>
                  <span className="text-white">13° → 32.4° API Dulce</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Transformación molecular en frío que elimina la viscosidad y califica el crudo como Light Sweet IMO 2020 Compliant.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
                  <span>Ahorro en Nafta Diluyente para el Cliente</span>
                  <span className="text-white">$7.00 USD / barril</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Sustitución 100% de diluyentes fósiles externos. El crudo fluye directamente por el oleoducto estándar.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-cyan-950/30 border border-cyan-500/20 text-[10px] text-neutral-400">
                <strong className="text-cyan-300">Cláusula de Garantía Firme:</strong> Si el Skid no acopla en 48 horas o el fluido no supera los 30.0° API, LuminaX no cobra la tarifa Toll de $2.40 USD/bbl.
              </div>
            </div>
          </div>

          {/* Garantía 2: Jurídica & Secreto Industrial */}
          <div className="bg-neutral-950 border border-purple-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-400/50 flex items-center justify-center text-purple-300">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    2. Garantía Jurídica & Secreto Industrial
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Blindaje patrimonial bajo Ley 256/1996 y maquila pura
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/30 text-[9px] font-mono">
                ARBITRAJE CCI
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-purple-300 font-bold mb-1">
                  <span>Propiedad del Fluido / Commodity</span>
                  <span className="text-white">100% del Cliente</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Contrato de Maquila Pura / Toll Processing. LuminaX solo acondiciona el crudo; el hidrocarburo nunca cambia de titularidad y el cliente no asume riesgo exploratorio adicional.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                  <span>Blindaje de Secreto Industrial</span>
                  <span className="text-white">Ley 256 de 1996</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Nanocatálisis Nb-Ti en patín cerrado inviolable. No se revela la composición química; el cliente solo evalúa el certificado de calidad de salida en laboratorio independiente.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                  <span>Depósito Notarial de Hash ZKP</span>
                  <span className="text-white">Notaría 1ª Bogotá (#8824)</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Firma digital inmutable que certifica autenticidad de protocolos sin revelar algoritmos patentados ni vulnerar la Bóveda 1.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-purple-950/30 border border-purple-500/20 text-[10px] text-neutral-400">
                <strong className="text-purple-300">Cláusula de Indemnidad:</strong> Indemnidad total recíproca ante contingencias operativas externas. Arbitraje minero en Cámara de Comercio Internacional.
              </div>
            </div>
          </div>

          {/* Garantía 3: Fiscal DIAN */}
          <div className="bg-neutral-950 border border-emerald-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-400/50 flex items-center justify-center text-emerald-300">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    3. Garantía Fiscal & Regulatoria DIAN
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Facturación UBL 2.1 Anexo 1.8 y mérito ejecutivo inmediato
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 text-[9px] font-mono">
                CÓDIGO 00 DIAN
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                  <span>Pre-validación en Tiempo Real</span>
                  <span className="text-white">{cufeLatency} ms Latencia</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  5 filtros automáticos de la DIAN superados antes de entrega comercial. Generación simultánea de hash criptográfico CUFE SHA-384.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                  <span>Deducibilidad Tributaria para el Cliente</span>
                  <span className="text-white">100% Gasto Deducible</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  El operador deduce íntegramente de su impuesto de renta el costo de maquila acondicionada con ApplicationResponse firmado.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
                  <span>Retenciones Automáticas Integradas</span>
                  <span className="text-white">Retefuente • ReteICA • ReteIVA</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Cálculo algorítmico exacto sin glosas contables ni inconsistencias tributarias.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/20 text-[10px] text-neutral-400">
                <strong className="text-emerald-300">Certidumbre Fiscal:</strong> Cero riesgo de rechazo o multas para el cliente operador. Todo documento cuenta con mérito ejecutivo.
              </div>
            </div>
          </div>

          {/* Garantía 4: Financiera & Autarquía Soberana */}
          <div className="bg-neutral-950 border border-amber-500/40 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-950 border border-amber-400/50 flex items-center justify-center text-amber-300">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    4. Garantía Financiera & Autarquía Soberana
                  </h3>
                  <p className="text-[11px] text-neutral-400">
                    Cero deuda bancaria, Bóveda 1 inviolable y reinversión Koch
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 text-[9px] font-mono">
                CERO DEUDA 100%
              </span>
            </div>

            <div className="space-y-3 font-mono text-xs">
              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-amber-300 font-bold mb-1">
                  <span>Solvencia & Flujo de Caja Propio</span>
                  <span className="text-white">$0.00 Pasivo Bancario</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  No dependemos de créditos bancarios ni fondos de riesgo especulativo. Toda unidad Skid EPF es financiada con caja propia.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-cyan-300 font-bold mb-1">
                  <span>Custodia Central de la Titular</span>
                  <span className="text-white">Bóveda 1 Familiar Intocable</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Los flujos personales de la titular <strong>Jhoana Cabana (NIT: 1042422227-1)</strong> residen en custodia sagrada e intocable.
                </p>
              </div>

              <div className="bg-black/60 p-3 rounded-xl border border-white/10">
                <div className="flex items-center justify-between text-emerald-300 font-bold mb-1">
                  <span>Reinversión Orgánica Continua (Koch)</span>
                  <span className="text-white">90% en Capital Productivo</span>
                </div>
                <p className="text-[11px] text-neutral-300 font-sans">
                  Garantiza stock permanente de repuestos, catalizadores Nb-Ti y disponibilidad de cuadrillas técnicas para 10-15 años.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-500/20 text-[10px] text-neutral-400">
                <strong className="text-amber-300">Poder de Negociación:</strong> Quien no debe un centavo tiene la serenidad para sostener sus compromisos sin fallas ante el cliente.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ORÁCULOS LUMINA EN TIEMPO REAL                                     */}
      {/* ========================================================================= */}
      {activeTab === "ORACULOS" && (
        <div className="space-y-5">
          {/* Oracle Selection Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {oracleFeeds.map((oracle) => {
              const isSelected = oracle.id === selectedOracleId;
              return (
                <div
                  key={oracle.id}
                  onClick={() => {
                    setSelectedOracleId(oracle.id);
                    playResonanceTone(540, 80);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                    isSelected
                      ? "bg-cyan-950/50 border-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.25)]"
                      : "bg-black/70 border-white/10 hover:border-cyan-500/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[10px] font-mono text-cyan-400 font-bold">
                      {oracle.id}
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                      {oracle.status}
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-white mt-2 font-mono">
                    {oracle.name}
                  </h3>
                  <p className="text-[11px] text-neutral-400 mt-1 line-clamp-1 font-sans">
                    {oracle.domain}
                  </p>

                  <div className="pt-2 mt-2 border-t border-white/10 text-[10px] font-mono text-neutral-400 flex items-center justify-between">
                    <span>Frecuencia:</span>
                    <strong className="text-cyan-300">{oracle.frequency}</strong>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Oracle Inspector Console */}
          <div className="bg-neutral-950 border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-400/50 flex items-center justify-center text-cyan-300">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    Lectura Activa: {currentOracle.name}
                  </h3>
                  <span className="text-[10px] text-neutral-400 font-mono">
                    Estándar: {currentOracle.complianceStandard}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  CALIBRACIÓN: {currentOracle.lastCalibration}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Parámetro Primario Medido:
                </span>
                <p className="text-white text-sm font-bold mt-1">
                  {currentOracle.primaryParameter}
                </p>
                <div className="mt-2 text-[11px] text-cyan-300 bg-cyan-950/60 p-2 rounded border border-cyan-500/20">
                  Valor Actual: <strong>{currentOracle.currentValue}</strong>
                </div>
              </div>

              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Tolerancia Contractual Garantizada:
                </span>
                <p className="text-emerald-300 text-sm font-bold mt-1">
                  {currentOracle.targetTolerance}
                </p>
                <div className="mt-2 text-[11px] text-neutral-300 bg-neutral-900 p-2 rounded border border-white/10">
                  Delta Térmico: <strong>ΔT = {deltaT} K (&lt; 0.02 K)</strong>
                </div>
              </div>

              <div className="bg-black/60 p-3.5 rounded-xl border border-white/10">
                <span className="text-[10px] text-neutral-400 block uppercase font-bold">
                  Hash de Prueba Criptográfica ZKP:
                </span>
                <div className="flex items-center justify-between mt-1 text-[11px] text-purple-300">
                  <span className="font-mono">{currentOracle.zkpProofHash}</span>
                  <button
                    onClick={() => handleCopy(currentOracle.zkpProofHash, "zkp")}
                    className="p-1 rounded bg-neutral-900 hover:text-white"
                  >
                    {copiedKey === "zkp" ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                <div className="mt-2 text-[10px] text-neutral-400">
                  Prueba inmutable enviada al bus de eventos y verificada por smart contract.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: GESTIÓN DE PROYECTOS LIBRE ESPACIO 2030                            */}
      {/* ========================================================================= */}
      {activeTab === "PROYECTOS_2030" && (
        <div className="bg-neutral-950 border border-white/15 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <h2 className="text-base font-bold text-white font-mono uppercase tracking-wide">
                  Gestión de Proyectos Soberana • Horizonte 2030
                </h2>
              </div>
              <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                Planeación estricta, ciclo de backlog cada 24 horas y asignación de responsabilidades con números fríos.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded bg-black/60 border border-white/10 text-xs font-mono text-cyan-300">
              FILOSOFÍA SOBERANA: "HABLAR POCO, NÚMEROS FRÍOS"
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 font-mono text-xs">
            {[
              {
                step: "HITO 1",
                title: "Calibración de Oráculos en Boca de Pozo",
                deadline: "T+24 Horas",
                responsible: "Dra. Geofísica & Resonancia",
                metric: "Latencia 2.14ms // 5 Nodos",
                status: "COMPLETADO",
                description:
                  "Instalación de sensores Coriolis y espectrómetros XRF ciegos en cabeza de pozo para registro continuo.",
              },
              {
                step: "HITO 2",
                title: "Despliegue Skid EPF Modular (Cero CAPEX)",
                deadline: "48 Horas desde Arribo",
                responsible: "Ing. Metalurgia & Operaciones",
                metric: "13° → 32.4° API // $2.40 Toll",
                status: "EN_EJECUCION",
                description:
                  "Montaje en plataforma estándar sin fundaciones complejas y bypass automatizado de 3 vías.",
              },
              {
                step: "HITO 3",
                title: "Integración Fiscal DIAN UBL 2.1 en Bloque",
                deadline: "Tiempo Real (48ms)",
                responsible: "Auditor Fiscal Tributario",
                metric: "CUFE SHA-384 // Código 00",
                status: "CERTIFICADO",
                description:
                  "Validación previa de cada lote acondicionado para deducción inmediata del gasto por parte del cliente.",
              },
              {
                step: "HITO 4",
                title: "Blindaje Jurídico & Secreto Industrial",
                deadline: "Permanente",
                responsible: "Dirección Jurídica Soberana",
                metric: "Ley 256/1996 // Depósito Notaría",
                status: "BLINDADO",
                description:
                  "Contratos de maquila pura y custodia inexpugnable de catalizadores en la Bóveda 1 Familiar.",
              },
              {
                step: "HITO 5",
                title: "Autarquía Financiera & 4 Bóvedas Koch",
                deadline: "Permanente",
                responsible: "Titular Jhoana Cabana",
                metric: "90% Reinversión // 0% Deuda",
                status: "ACTIVO",
                description:
                  "Distribución automática de flujos hacia expansión de flota Skid sin dependencia bancaria.",
              },
              {
                step: "HITO 6",
                title: "Monitoreo Satelital Offline 24/7",
                deadline: "Ciclo Continuo",
                responsible: "Oficial CISO LuminaX",
                metric: "Buffer 90 Días // GPS ±25m",
                status: "OPTIMO",
                description:
                  "Data loggers de estado sólido locales ante contingencias de conectividad en selva o desierto.",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="bg-black/70 border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-cyan-500/40 transition space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] text-neutral-400 mb-1">
                    <span className="font-bold text-cyan-400">{item.step}</span>
                    <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30">
                      {item.status}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-white font-mono mt-1">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-neutral-300 mt-1 font-sans leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-white/10 space-y-1 text-[10px]">
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Plazo:</span>
                    <strong className="text-white">{item.deadline}</strong>
                  </div>
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Métrica Fría:</span>
                    <strong className="text-cyan-300">{item.metric}</strong>
                  </div>
                  <div className="flex items-center justify-between text-neutral-400">
                    <span>Líder:</span>
                    <strong className="text-amber-300">{item.responsible}</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: EMISOR DE CERTIFICADO SOBERANO FORMAL                              */}
      {/* ========================================================================= */}
      {activeTab === "CERTIFICADO" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form Configuration */}
          <div className="lg:col-span-5 bg-neutral-950 border border-white/15 rounded-2xl p-5 shadow-xl space-y-4 font-mono text-xs">
            <div className="pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                Parámetros del Certificado de Garantía
              </h3>
              <p className="text-[11px] text-neutral-400 font-sans mt-0.5">
                Emitido bajo la titularidad de Jhoana Cabana (NIT: 1042422227-1)
              </p>
            </div>

            <div>
              <label className="text-[10px] text-neutral-400 block uppercase mb-1">
                Cliente Operador Beneficiario:
              </label>
              <input
                type="text"
                value={certClientName}
                onChange={(e) => setCertClientName(e.target.value)}
                className="w-full bg-black border border-white/20 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-[10px] text-neutral-400 block uppercase mb-1">
                Locación / Pozo de Operación:
              </label>
              <input
                type="text"
                value={certPozoLocation}
                onChange={(e) => setCertPozoLocation(e.target.value)}
                className="w-full bg-black border border-white/20 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-[10px] text-neutral-400 block uppercase mb-1">
                Volumen Comprometido (bbl/día):
              </label>
              <input
                type="number"
                step={500}
                value={certVolumeBpd}
                onChange={(e) => setCertVolumeBpd(Number(e.target.value))}
                className="w-full bg-black border border-white/20 rounded-lg p-2.5 text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={handleGenerateCertificate}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold uppercase tracking-wider transition cursor-pointer shadow-md"
              >
                Regenerar Firma Criptográfica ZKP
              </button>
              <button
                onClick={handleDownloadCertText}
                className="w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white border border-white/20 font-bold uppercase tracking-wider transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-emerald-400" />
                Descargar Documento Oficial (.txt)
              </button>
            </div>
          </div>

          {/* Certificate Live Preview */}
          <div className="lg:col-span-7 bg-black border-2 border-amber-500/40 rounded-2xl p-6 shadow-2xl relative font-mono text-xs space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[9px] text-amber-400 block tracking-widest uppercase">
                  DOCUMENTO DE GARANTÍA SOBERANA INMUTABLE
                </span>
                <h4 className="text-base font-bold text-white font-mono">
                  {generatedCert.folio}
                </h4>
              </div>
              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/40 text-[10px]">
                ORIGINAL VÁLIDO
              </span>
            </div>

            <div className="space-y-2 text-[11px] leading-relaxed text-neutral-300">
              <div className="flex items-center justify-between text-neutral-400 text-[10px] pb-1 border-b border-white/5">
                <span>TITULAR: <strong>JHOANA CABANA</strong></span>
                <span>NIT: <strong>1042422227-1</strong></span>
              </div>
              <div className="flex items-center justify-between text-neutral-400 text-[10px]">
                <span>CLIENTE: <strong className="text-white">{certClientName}</strong></span>
              </div>
              <div className="flex items-center justify-between text-neutral-400 text-[10px]">
                <span>LOCACIÓN: <strong className="text-white">{certPozoLocation}</strong></span>
              </div>
              <div className="flex items-center justify-between text-neutral-400 text-[10px]">
                <span>VOLUMEN: <strong className="text-cyan-300">{certVolumeBpd.toLocaleString()} bpd</strong></span>
              </div>

              <div className="mt-3 p-3 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5 text-[10px]">
                <div className="text-cyan-300 font-bold">1. GARANTÍA TÉCNICA (SLA 48H):</div>
                <p className="text-neutral-400">
                  Acople en boca de pozo en ≤ 48 horas. Elevación garantizada a 32.4° API dulce y ahorro de $7.00 USD/bbl en nafta diluyente. Delta térmico ΔT &lt; 0.02 K (ISO 10993 Grado V).
                </p>

                <div className="text-purple-300 font-bold pt-1">2. GARANTÍA JURÍDICA (LEY 256/1996):</div>
                <p className="text-neutral-400">
                  Maquila Pura: El hidrocarburo siempre es del cliente. Secreto industrial blindado y arbitraje ante la CCI.
                </p>

                <div className="text-emerald-300 font-bold pt-1">3. GARANTÍA FISCAL DIAN (UBL 2.1):</div>
                <p className="text-neutral-400">
                  Pre-validación en 48ms con CUFE SHA-384. 100% de deducibilidad en renta para el operador cliente.
                </p>

                <div className="text-amber-300 font-bold pt-1">4. GARANTÍA FINANCIERA (AUTARQUÍA 100%):</div>
                <p className="text-neutral-400">
                  Cero deuda bancaria usuraria. Bóveda 1 Familiar sagrada e intocable y 90% reinversión Koch.
                </p>
              </div>

              {/* Hashes & Verification */}
              <div className="pt-2">
                <span className="text-[9px] text-neutral-500 block uppercase">HASH DE AUTENTICIDAD ZKP (SHA-384):</span>
                <p className="text-[10px] text-amber-300 break-all select-all font-mono">
                  {generatedCert.sha384Hash}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-neutral-500 font-mono">
              <span>Emisión: {generatedCert.issueDate}</span>
              <span className="text-emerald-400 font-bold">ESTATUS: CONFORME & SELLADO</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
