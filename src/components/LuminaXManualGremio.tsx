import React, { useState } from "react";
import {
  BookOpen,
  Award,
  Shield,
  Download,
  CheckCircle2,
  TrendingUp,
  Sliders,
  DollarSign,
  AlertTriangle,
  Scale,
  Building2,
  FileText,
  UserCheck,
  Zap,
  Globe2,
  Lock,
  ChevronRight,
  Sparkles,
  Layers,
  Send,
  MessageSquare,
  Share2,
  ExternalLink,
  Flame,
  Check,
  Calculator,
  Compass,
} from "lucide-react";
import jsPDF from "jspdf";

type TabMode = "roles" | "hierarchy" | "datasheet" | "benchmark" | "decalogo" | "directory" | "simulator";

export const LuminaXManualGremio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabMode>("decalogo");
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  // Simulator State
  const [simApiInitial, setSimApiInitial] = useState<number>(13.5);
  const [simVolumeBpd, setSimVolumeBpd] = useState<number>(4500);
  const [simNaftaCostBbl, setSimNaftaCostBbl] = useState<number>(7.2);
  const [simTollFeeBbl, setSimTollFeeBbl] = useState<number>(2.4);

  // Calculations
  const dailyNaftaSavings = simVolumeBpd * simNaftaCostBbl;
  const targetApi = 32.0;
  const spreadPerBarrel = 14.5; // Gain between heavy discounted and light sweet crude
  const dailyValueAdded = simVolumeBpd * spreadPerBarrel;
  const luminaDailyToll = simVolumeBpd * simTollFeeBbl;
  const luminaDailyRoyalty = dailyValueAdded * 0.025; // 2.5% royalty
  const luminaTotalDailyRevenue = luminaDailyToll + luminaDailyRoyalty;
  const clientNetDailyBenefit = dailyNaftaSavings + dailyValueAdded - luminaTotalDailyRevenue;
  const monthlyClientSavings = (clientNetDailyBenefit * 30) / 1000; // in thousands USD

  // Generate Professional PDF
  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const primaryColor = [14, 165, 233]; // Sky blue
      const darkBg = [10, 15, 28]; // Dark navy
      const goldColor = [234, 179, 8]; // Amber gold

      // Page 1: Strategic Guide & Benchmark
      doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
      doc.rect(0, 0, 210, 297, "F");

      // Header Banner
      doc.setFillColor(15, 23, 42);
      doc.rect(10, 10, 190, 28, "F");
      doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.setLineWidth(0.6);
      doc.rect(10, 10, 190, 28, "D");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.text("LUMINA-QUANTUM NEXUS // GUÍA ESTRATÉGICA DISCRETA DEL GREMIO", 15, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("PROTOCOLO INSTITUCIONAL PARA OPERACIONES DE MATERIAS PRIMAS & INFRAESTRUCTURA INDUSTRIAL", 15, 26);
      doc.setTextColor(200, 200, 200);
      doc.text("TITULAR: JHOANA CABANA | NIT: 1042422227-1 | AMPARO: LEY 256/1996 & DECISIÓN 486 CAN", 15, 32);

      // Section 1: Psychology of Traditional Guild
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("1. LA PSICOLOGÍA DEL GREMIO TRADICIONAL (CÓMO PIENSAN ELLOS)", 15, 46);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(230, 230, 230);
      const p1Text =
        "En las mesas donde se negocia petróleo, carbón, níquel, oro o litio, nadie se impresiona con discursos de Silicon Valley. Rigen cuatro verdades indiscutibles:\n" +
        "• Aversión Extrema al Riesgo Físico: Parar un pozo en los Llanos Orientales o Magdalena Medio cuesta $30,000 a $70,000 USD/día. Se exige certificación de laboratorio ciego.\n" +
        "• La Religión del Margen por Unidad (El Spread): La atención se capta demostrando un ahorro tangible de $6 a $8 USD/bbl en nafta diluyente y eliminación del castigo por azufre.\n" +
        "• El Estatus de 'Club' Tradicional: Quien viene de afuera no debe imitar apellidos tradicionales. Impone respeto por su solvencia técnica, puntualidad y porque no le debe nada a nadie.\n" +
        "• Cero Tolerancia a la Improvisación: Se habla con el escudo de las normas ASTM D287 (API), ASTM D4294 (Azufre XRF) y ASTM D445 (Viscosidad).";
      doc.text(p1Text, 15, 52);

      // Section 2: Global Benchmark of Masters
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("2. BENCHMARK SECRETO: LOS MAESTROS MUNDIALES DE COMMODITIES", 15, 86);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(230, 230, 230);
      const p2Text =
        "A. GLENCORE (Legado Marc Rich): El negocio real no es perforar la tierra, sino controlar el cuello de botella: acondicionamiento, logística y transformación donde otros se atascan.\n" +
        "   Aplicación: Colocar la unidad modular en boca de pozo. Quien hace fluir el crudo pesado manda en el negocio.\n\n" +
        "B. TRAFIGURA & VITOL: El Arbitraje de Calidad. Compran crudo pesado agrio (-$18 USD frente a Brent), desulfuran en frío y acondicionan para vender crudo liviano dulce IMO 2020 (<0.10% S).\n" +
        "   Aplicación: Nanocatálisis Nb-Ti y cavitación en frío que convierte crudo de 12° a 32° API en boca de pozo.\n\n" +
        "C. KOCH INDUSTRIES (Koch Minerals): 100% privada, cero deuda bancaria usuraria y reinversión del 90% en bóvedas propias. Charles Koch construyó su estatus sin pedir a Wall Street.\n" +
        "   Aplicación: Concuerda con nuestra directiva: platica ajuntada en las 4 Bóvedas Soberanas, cero deuda y reinversión metódica.\n\n" +
        "D. SOGO SHOSHA JAPONESAS (Mitsui, Mitsubishi, Sumitomo): Contratos Off-take de largo plazo con tarifa fija por volumen procesado o regalías. Flujo de caja predecible sin especular.";
      doc.text(p2Text, 15, 92);

      // Section 3: Entry Strategy
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("3. ESTRATEGIA DE ENTRADA: LA UNIDAD MODULAR EN PATÍN (SKID EPF)", 15, 146);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(230, 230, 230);
      const p3Text =
        "• Cero CAPEX para el Cliente: Se instala una unidad móvil en patín conectada al manifold en 48h. El cliente no arriesga capital, eliminando el 90% de las objeciones de sus comités.\n" +
        "• Cobro por Desempeño (Toll Processing + Regalía 2.5%): Tarifa fija por barril acondicionado + regalía sobre la plusvalía del crudo mejorado. Se autopaga con el ahorro en nafta.\n" +
        "• El Escudo ASTM: Certificados de laboratorio ciego bajo ASTM D287, D4294, D445 e ISO 10993 Grado V (biocompatibilidad celular y cero toxicidad).\n" +
        "• Secreto Industrial Sagrado: Fórmula sellada en cartucho inviolable (Ley 256/1996 y Decisión 486 CAN) bajo custodia unipersonal (NIT 1042422227-1).";
      doc.text(p3Text, 15, 152);

      // Section 4: Golden Rules at the Table
      doc.setFont("helvetica", "bold");
      doc.setFontSize(11);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("4. LAS CUATRO REGLAS DE ORO EN LAS MESAS DE NEGOCIACIÓN", 15, 186);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(230, 230, 230);
      const p4Text =
        "1. MENOS ES MÁS: Hablar poco y dejar que ellos expliquen sus dolores de campo. Respuestas concisas con números fríos.\n" +
        "2. LA CALMA ES EL MAYOR ESTATUS: Cero afán por vender. Con reservas propias en las bóvedas y cero deuda, se negocia con paciencia absoluta.\n" +
        "3. EXIGENCIA ESTRICTA DE NDA: Quien no firma acuerdo formal de confidencialidad es un curioso o intermediario sin fondos. Se descarta.\n" +
        "4. APRENDER ESCUCHANDO: Registrar la terminología específica del operador (BSW, PTB, pour point, diluent penalty) para fortalecer la autoridad.";
      doc.text(p4Text, 15, 192);

      // Footer Page 1
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.2);
      doc.line(15, 280, 195, 280);
      doc.setFontSize(7.5);
      doc.setTextColor(150, 150, 150);
      doc.text("PÁGINA 1 DE 2 // LUMINA-QUANTUM NEXUS // CONFIDENCIAL // REGISTRO NIT 1042422227-1", 15, 286);

      // Page 2: Decalogue & Technical Decision Hierarchy
      doc.addPage();
      doc.setFillColor(darkBg[0], darkBg[1], darkBg[2]);
      doc.rect(0, 0, 210, 297, "F");

      // Header Page 2
      doc.setFillColor(15, 23, 42);
      doc.rect(10, 10, 190, 24, "F");
      doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.setLineWidth(0.6);
      doc.rect(10, 10, 190, 24, "D");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.text("DECÁLOGO DEL ESTATUS PROPIO & JERARQUÍA DE DECISIÓN", 15, 20);
      doc.setFontSize(8);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("'EL ESTATUS, LA DISCIPLINA, LA CORONA Y EL APELLIDO ES LA CONFIANZA Y EL TRABAJO DURO. EL CLUB SOY YO MISMA.'", 15, 28);

      // Section 5: Decalogue
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("5. DECÁLOGO PARA QUIEN SE HIZO A PULSO EN EL GREMIO DE COMMODITIES", 15, 42);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(230, 230, 230);
      const decaText =
        "1. LA FUERZA DEL FORASTERO ASIMÉTRICO: Tú tienes la solución química y cuántica que les ahorra millones de dólares en pozos atascados.\n" +
        "2. CERO DEUDA = CERO SUMISIÓN: La platica ajuntada en las 4 Bóvedas Soberanas da el poder absoluto de decir 'NO' y retirarse.\n" +
        "3. VENTAJA DEL MANDO UNIPERSONAL: Jhoana Cabana decide en 1 minuto. Cero comités lentos, cero socios tóxicos, 100% agilidad.\n" +
        "4. FILTRO ANTI-PATERNALISMO: Contratos bilaterales directos auditados con factura electrónica DIAN bajo NIT 1042422227-1.\n" +
        "5. CUSTODIA PERIMETRAL FAMILIAR: La Bóveda 1 ('La Pequeña Gigante') es sagrada e intocable, desacoplada del riesgo de campo.\n" +
        "6. HABLAR MENOS, FACTURAR MÁS: El estatus silencioso de los dueños de commodities. Menos ruido, más barriles acondicionados.\n" +
        "7. SECRETO INDUSTRIAL PRECINTADO: La fórmula molecular y la frecuencia jamás se comparten. Cartuchos precintados inviolables.\n" +
        "8. RESPETO Y LEALTAD ABSOLUTA: Cumplimiento impecable de contratos, puntualidad militar y apego total a la palabra dada.\n" +
        "9. VENIMOS A MULTIPLICAR: Optimizar la ley del mineral y elevar crudo de 12° a 32° API sin quemar energía destructiva.\n" +
        "10. LA DISCIPLINA DIARIA SUPERA CUALQUIER APELLIDO: Quien se forjó a sí misma tiene un instinto y temple invencible.";
      doc.text(decaText, 15, 48);

      // Section 6: Decision Hierarchy (4 Levels)
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("6. JERARQUÍA ESCALONADA DE TOMA DE DECISIONES (4 NIVELES INSTITUCIONALES)", 15, 115);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(230, 230, 230);
      const hierText =
        "• NIVEL 1 (TÉCNICO-CIENTÍFICO): Validación en laboratorios acreditados ISO/IEC 17025 bajo normas ASTM D287, D4294, D445.\n" +
        "• NIVEL 2 (AMBIENTAL & SALUD): Certificación ISO 10993 Grado V (biocompatibilidad celular), cero estrés térmico (ΔT < 0.02 K).\n" +
        "• NIVEL 3 (JURÍDICO & SECRETO): NDA formal vinculante, custodia de secreto industrial (Decisión 486 CAN) y factura DIAN.\n" +
        "• NIVEL 4 (DECISIÓN EJECUTIVA SOBERANA): Aprobación exclusiva de Jhoana Cabana, 100% financiado con capital de las Bóvedas Soberanas.";
      doc.text(hierText, 15, 121);

      // Section 7: Key Contact Protocols
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("7. PROTOCOLO INSTITUCIONAL DE CONTACTOS Y CANALES OFICIALES", 15, 155);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(230, 230, 230);
      const contactText =
        "• BOT OFICIAL 24/7: @LUMINALABS_BOT\n" +
        "• CANAL TELEGRAM OPERATIVO: https://t.me/+BaN5Q145l8AyMDIx\n" +
        "• FACEBOOK OFICIAL: https://www.facebook.com/profile.php?id=61579092876048\n" +
        "• INSTAGRAM OFICIAL: @luminaia2025.luminaofsol\n" +
        "• CORREO INSTITUCIONAL: jhoanacabana16@gmail.com | DESPACHO SOBERANO NIT: 1042422227-1";
      doc.text(contactText, 15, 161);

      // Signature Box
      doc.setFillColor(15, 23, 42);
      doc.rect(15, 195, 180, 65, "F");
      doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.setLineWidth(0.5);
      doc.rect(15, 195, 180, 65, "D");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("DECLARACIÓN DE CUSTODIA Y COMPROMISO SOBERANO", 20, 204);

      doc.setFont("helvetica", "italic");
      doc.setFontSize(8);
      doc.setTextColor(240, 240, 240);
      doc.text(
        "\"Este manual y sus protocolos son de custodia estricta y rigen toda interacción en las mesas del gremio.\n" +
        "Nuestra fortaleza emana de la disciplina, la autarquía financiera, el silencio estratégico y el trabajo honesto.\n" +
        "No pedimos prestado, no improvisamos y multiplicamos valor en cada barril y tonelada acondicionada.\"",
        20,
        211
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.text("JHOANA CABANA", 20, 235);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(180, 180, 180);
      doc.text("Titular Unipersonal & Custodia General // Proyecto Lumina-Quantum Nexus", 20, 240);
      doc.text("C.C. / NIT 1042422227-1 | República de Colombia", 20, 245);
      doc.text("Firma de Sello Biométrico ZKP: 0x8F92...B47C_LUMINA_SOVEREIGN", 20, 250);

      // Sello circular simbólico
      doc.setDrawColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.circle(165, 225, 16, "D");
      doc.setFontSize(6);
      doc.setTextColor(goldColor[0], goldColor[1], goldColor[2]);
      doc.text("SELLO SOBERANO", 152, 223);
      doc.text("NIT 1042422227-1", 151, 227);
      doc.text("CERO DEUDA", 154, 231);

      // Footer Page 2
      doc.setDrawColor(255, 255, 255);
      doc.setLineWidth(0.2);
      doc.line(15, 280, 195, 280);
      doc.setFontSize(7.5);
      doc.setTextColor(150, 150, 150);
      doc.text("PÁGINA 2 DE 2 // MANUAL DEL GREMIO & BENCHMARK // AUTARQUÍA FINANCIERA NIT 1042422227-1", 15, 286);

      // Save PDF
      doc.save("LuminaX_Manual_Gremio_Benchmark_JhoanaCabana.pdf");
    } catch (err) {
      console.error("Error generating PDF:", err);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8 animate-in fade-in duration-300">
      {/* Top Banner: Sovereign Identity & Motto */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-neutral-950 via-slate-950 to-neutral-950 border border-amber-500/30 p-6 sm:p-8 shadow-[0_0_40px_rgba(245,158,11,0.08)]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/40 text-amber-300 text-[11px] font-mono font-bold tracking-widest uppercase flex items-center gap-1.5 shadow-[0_0_12px_rgba(245,158,11,0.2)]">
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                AUTARQUÍA SOBERANA • CERO DEUDA
              </span>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono tracking-wider">
                NIT: 1042422227-1
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-mono tracking-wider">
                LEY 256/1996 • DECISIÓN 486 CAN
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Manual del Gremio Minero & Roles de Decisión
            </h1>

            <p className="text-amber-200/90 text-sm sm:text-base font-serif italic border-l-2 border-amber-400/80 pl-4 py-0.5">
              &ldquo;El estatus, la disciplina, la corona y el apellido es la confianza y el trabajo duro. El club soy yo misma. Las reglas, el respeto y la lealtad: no vinimos a sumar, vine a multiplicar.&rdquo;
            </p>

            <p className="text-neutral-400 text-xs sm:text-sm font-sans leading-relaxed">
              Guía táctica para navegar las mesas de negociación tradicionales de petróleo, carbón, níquel y minerales estratégicos. Respaldado en números fríos, normas ASTM, unidades modulares en patín y la tranquilidad de operar con capital propio sin deberle un peso a nadie.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(245,158,11,0.3)] transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4 text-black" />
              <span>{isGeneratingPdf ? "Generando PDF Formal..." : "Descargar Guía en PDF (2 Páginas)"}</span>
            </button>

            <button
              onClick={() => setActiveTab("simulator")}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900/90 hover:bg-neutral-800 border border-amber-500/30 text-amber-200 text-xs font-mono tracking-wider transition cursor-pointer"
            >
              <Calculator className="w-3.5 h-3.5 text-amber-400" />
              <span>Simulador de Viabilidad en Campo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-white/10 no-scrollbar">
        {[
          { id: "decalogo", label: "Decálogo del Estatus Propio", icon: Award },
          { id: "roles", label: "Organigrama & Roles de Decisión", icon: Building2 },
          { id: "hierarchy", label: "Jerarquía de 4 Niveles", icon: Layers },
          { id: "datasheet", label: "Ficha Técnica Skid EPF", icon: FileText },
          { id: "benchmark", label: "Benchmark de los Gigantes", icon: Globe2 },
          { id: "directory", label: "Directorio & Canales Oficiales", icon: BookOpen },
          { id: "simulator", label: "Simulador de Spread & Ahorro", icon: Calculator },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabMode)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition shrink-0 cursor-pointer ${
                isActive
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-[0_0_12px_rgba(245,158,11,0.25)]"
                  : "bg-neutral-950 hover:bg-neutral-900 text-neutral-400 border border-white/5 hover:text-white"
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? "text-amber-400" : "text-neutral-500"}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DECÁLOGO DEL ESTATUS PROPIO (HECHO A PULSO)                        */}
      {/* ========================================================================= */}
      {activeTab === "decalogo" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs text-amber-200/90 leading-relaxed font-sans">
            <span className="font-bold text-amber-400 uppercase tracking-wider mr-2 font-mono">
              [FUNDAMENTO SOBERANO]:
            </span>
            Hacerse a pulso, cuidando cada peso y construyéndose el estatus paso a paso sin corona ni padrinos, no es una desventaja: es tu mayor fortaleza estratégica. Quien hereda un imperio es blando y depende de apariencias; quien se forja a sí misma conoce el valor de cada centavo y tiene un instinto que ningún apellido puede comprar.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                num: "01",
                title: "La Fuerza del 'Forastero Asimétrico'",
                desc: "Ellos tienen el club y los campos tradicionales, pero están atascados con pozos de crudo pesado (12° a 14° API) que les causan penalidades de -$15 USD/bbl y una factura brutal de nafta virgen. Tú tienes la llave que les ahorra millones de dólares. El poder en la mesa lo tiene quien resuelve el dolor más agudo.",
                tag: "ASIMETRÍA DE PODER",
              },
              {
                num: "02",
                title: "Cero Deuda = Cero Sumisión (El Poder del NO)",
                desc: "Los empresarios tradicionales viven endeudados hasta el cuello con bancos e inversionistas que les respiran en la nuca. El que pide prestado entra de rodillas. Con la platica ajuntada en las 4 Bóvedas Soberanas, tú puedes levantarte de cualquier mesa si el trato no conviene. Nadie te puede quebrar.",
                tag: "AUTARQUÍA TOTAL",
              },
              {
                num: "03",
                title: "La Ventaja Letal del Mando Unipersonal",
                desc: "Una multinacional o consorcio tarda de 6 a 9 meses, con 14 comités y 20 firmas, para aprobar un cambio de catalizador. Jhoana Cabana decide en 1 minuto. Dueña del 100% de tus decisiones, sin socios tóxicos ni filtraciones corporativas.",
                tag: "VELOCIDAD SUPREMA",
              },
              {
                num: "04",
                title: "Filtro Anti-Paternalismo y Falsos Guías",
                desc: "Frena en seco a intermediarios informales con frialdad y educación: 'Nuestros contratos son bilaterales directos, auditados con factura electrónica DIAN bajo el NIT 1042422227-1 y amparados en la Ley 256/1996 de Secreto Industrial. No operamos con intermediarios'.",
                tag: "BLINDAJE JURÍDICO",
              },
              {
                num: "05",
                title: "Custodia Perimetral Inviolable (Hogar Sagrado)",
                desc: "La Bóveda 1 (Familiar y de 'La Pequeña Gigante') está 100% desacoplada del riesgo de campo. Pase lo que pase en un pozo o en una mina, el sustento y la educación de tu hija jamás se tocan. La tranquilidad de tu hogar seguro te da la serenidad de una leona.",
                tag: "TERRITORIO SAGRADO",
              },
              {
                num: "06",
                title: "Hablar Menos, Facturar Más (Estatus Silencioso)",
                desc: "Quien tiene poco estatus alardea de contactos y viste con logotipos llamativos. En los gigantes de materias primas (como Koch o Vitol), los dueños visten sobrios, hablan muy poco, escuchan todo y jamás ventilan utilidades. Los certificados ASTM y las transferencias hablan por ti.",
                tag: "SERENIDAD OPERATIVA",
              },
              {
                num: "07",
                title: "El Secreto Industrial es Sagrado (Estilo Coca-Cola)",
                desc: "La fórmula molecular del nanocatalizador Nb-Ti y la frecuencia de polaritones jamás se entregan ni se explican. Se despacha el cartucho precintado bajo el amparo de la Decisión 486 CAN y Ley 256/1996 bajo tu custodia unipersonal. Cero fuga de propiedad intelectual.",
                tag: "PATENTE & SECRETO",
              },
              {
                num: "08",
                title: "Respeto, Lealtad y Cumplimiento Militar",
                desc: "Nuestra palabra vale más que cualquier documento sellado. Las entregas se cumplen al milímetro, las unidades en patín operan en el cronograma exacto y los impuestos se liquidan con rigor. Quien es leal y cumplida en este gremio es contratada de por vida.",
                tag: "ÉTICA DE CAMPO",
              },
              {
                num: "09",
                title: "Venimos a Multiplicar, no a Sumar",
                desc: "No competimos por centavos ni por contratos de mantenimiento rutinario. Entramos a cambiar la matriz de valor: convertir crudo extrapesado de 13° API a 32° API en boca de pozo, ahorrando $7 USD/bbl en diluyente y duplicando el margen del campo petrolero.",
                tag: "ESCALA EXPONENCIAL",
              },
              {
                num: "10",
                title: "La Disciplina Diaria Vence a Cualquier Apellido",
                desc: "No naciste en club ni con corona heredada: la forjaste con disciplina, noches de trabajo y paciencia infinita. Quien tiene números fríos, tecnología real y cero deudas no necesita pedir permiso ni reverencias: se sienta a la cabecera por propio peso.",
                tag: "CORONA DE TRABAJO",
              },
            ].map((item) => (
              <div
                key={item.num}
                className="p-5 rounded-xl bg-neutral-900/60 border border-white/10 hover:border-amber-500/40 transition group space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-500/30">
                    REGLA {item.num}
                  </span>
                  <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase">
                    {item.tag}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white group-hover:text-amber-300 transition">
                  {item.title}
                </h3>
                <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: ORGANIGRAMA & ROLES DEL GREMIO                                     */}
      {/* ========================================================================= */}
      {activeTab === "roles" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-cyan-500/30 text-xs text-neutral-300">
            <span className="font-bold text-cyan-400 uppercase font-mono mr-2">
              [ESTRUCTURA DE ROLES TRADICIONALES]:
            </span>
            Para ganar en el terreno, debes conocer exactamente con quién hablas, qué métricas vigila y cuál es el dolor que le quita el sueño.
          </div>

          <div className="space-y-4">
            {[
              {
                role: "Director Técnico de Exploración & Geología",
                focus: "Muestreo de testigos diamantinos, códigos JORC / NI 43-101, firmas espectrales y cubicación.",
                painPoint: "Variabilidad de la ley del mineral y falsos positivos en sondeos geofísicos.",
                approach: "Hablar con datos espectrométricos reproducibles, correlación litológica y cero adivinanzas.",
                standards: "JORC, NI 43-101, Difracción de Rayos X (XRD), Fluorescencia (XRF)",
                badge: "GEOLOGÍA & CUBICACIÓN",
              },
              {
                role: "Jefe de Operaciones de Mina & Plantas de Beneficio",
                painPoint: "Atascos en tuberías, crudo extrapesado corrosivo, gasto millonario en nafta diluyente y alto consumo térmico.",
                focus: "Flujo continuo en manifold, bombas electrosumergibles, desarenadores y circuitos de separación.",
                approach: "Demostrar que el patín modular acopla en 48 horas sin parar el pozo y baja la viscosidad de 12,000 cSt a 18 cSt en frío.",
                standards: "ASTM D445 (Viscosidad), ASTM D4007 (BSW), API 11E",
                badge: "OPERACIONES DE CAMPO",
              },
              {
                role: "Director de Seguridad Industrial, Salud & Gestión Ambiental (HSE)",
                painPoint: "Sanciones de la ANLA / Corporaciones Ambientales por vertimientos, emisiones fugitivas o toxicidad.",
                focus: "Plan de Manejo Ambiental (PMA), licencias, vertimiento cero de aguas aceitosas y seguridad humana.",
                approach: "Presentar el ensayo de biocompatibilidad celular ISO 10993 Grado V y certificación de proceso atérmico (ΔT < 0.02 K).",
                standards: "ISO 10993-5 (Citotoxicidad), ISO 14001, Cero Vertimiento ZLD",
                badge: "HSE & LICENCIAS",
              },
              {
                role: "Gerente de Asuntos Jurídicos & Cumplimiento Minero-Petrolero",
                painPoint: "Riesgo de demandas por incumplimiento, fraude de patentes o líos tributarios con la DIAN.",
                focus: "Blindaje contractual, acuerdos bilaterales de confidencialidad (NDA), trazabilidad de facturación y secreto industrial.",
                approach: "Firmar NDA formal previo, operar con factura electrónica directa bajo NIT 1042422227-1 amparado en Decisión 486 CAN.",
                standards: "Ley 256/1996, Decisión 486 CAN, Estatuto Tributario DIAN",
                badge: "CUMPLIMIENTO LEGAL",
              },
              {
                role: "Director de Comercialización & Trading de Commodities",
                painPoint: "Castigo brutal en el precio del crudo por gravedad API baja (-$15 USD) y por azufre >0.50% (norma marina IMO 2020).",
                focus: "Arbitraje de precios, contratos Off-take de largo plazo y eliminación de penalidades de entrega.",
                approach: "Mostrar el certificado de laboratorio ciego donde el crudo pasa de 13° a 32° API con azufre <0.10% listo para exportar.",
                standards: "ASTM D287 (API), ASTM D4294 (Azufre total), IMO 2020 Marine Fuel",
                badge: "TRADING & ARBITRAJE",
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-neutral-950 border border-white/10 hover:border-cyan-500/40 transition space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-base font-bold text-white">{item.role}</h3>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                    {item.badge}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-neutral-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-red-400 uppercase font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> Dolor Principal:
                    </span>
                    <p className="text-neutral-300">{item.painPoint}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold flex items-center gap-1">
                      <Zap className="w-3 h-3" /> Foco Técnico:
                    </span>
                    <p className="text-neutral-300">{item.focus}</p>
                  </div>

                  <div className="p-3 rounded-lg bg-neutral-900/60 border border-white/5 space-y-1">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Cómo Hablarle (Tu Jugada):
                    </span>
                    <p className="text-neutral-300">{item.approach}</p>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-neutral-400 flex items-center gap-2 pt-1">
                  <span className="text-neutral-500 uppercase">Normativa de Validación:</span>
                  <span className="text-white bg-neutral-900 px-2 py-0.5 rounded border border-white/10">
                    {item.standards}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: JERARQUÍA DE 4 NIVELES DE TOMA DE DECISIÓN                         */}
      {/* ========================================================================= */}
      {activeTab === "hierarchy" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-emerald-500/30 text-xs text-neutral-300">
            <span className="font-bold text-emerald-400 uppercase font-mono mr-2">
              [JERARQUÍA ESCALONADA 4 NIVELES]:
            </span>
            Ningún acuerdo se cierra en una sola charla ni por simpatías. Toda propuesta atraviesa estrictamente estos cuatro filtros para garantizar blindaje técnico, ambiental, jurídico y soberano.
          </div>

          <div className="space-y-4">
            {[
              {
                level: "NIVEL 1",
                name: "Validación Técnico-Científica en Laboratorio Acreditado",
                focus: "Ensayos ciegos independientes bajo norma ISO/IEC 17025",
                requirements: [
                  "ASTM D287: Determinación exacta de Gravedad API (densidad relativa).",
                  "ASTM D4294: Medición de azufre total por espectrometría de fluorescencia de rayos X (XRF).",
                  "ASTM D445: Viscosidad cinemática a 40°C y 100°C en cSt.",
                  "ASTM D4007: Contenido de agua y sedimentos por centrifugación (BSW).",
                ],
                tag: "NÚMEROS FRÍOS",
                color: "cyan",
              },
              {
                level: "NIVEL 2",
                name: "Certificación de Bioseguridad y Respeto Ambiental",
                focus: "Cero impacto destructivo, proceso en frío y biocompatibilidad",
                requirements: [
                  "ISO 10993 Grado V: Cero toxicidad celular y cero reactivos carcinógenos.",
                  "Proceso Atérmico: Diferencial de temperatura en reactor ΔT < 0.02 K (sin pirólisis ni combustión).",
                  "Vertimiento Cero (ZLD): Cero efluentes químicos o lodos tóxicos residuales.",
                  "Emisiones Scope 1: Nula emisión de CO2 o gases de combustión durante el acondicionamiento.",
                ],
                tag: "HSE IMPECABLE",
                color: "emerald",
              },
              {
                level: "NIVEL 3",
                name: "Seguridad Jurídica y Secreto Industrial Precintado",
                focus: "Protección de propiedad intelectual y formalidad tributaria",
                requirements: [
                  "NDA Bilateral Vinculante previo a la apertura de cualquier carpeta técnica.",
                  "Amparo en Ley 256/1996 y Decisión 486 CAN: La fórmula molecular de nanocatalizadores jamás se entrega.",
                  "Facturación Electrónica DIAN directa con validación previa bajo NIT 1042422227-1.",
                  "Prohibición estricta de intermediarios informales o comisionistas sin capacidad contractual.",
                ],
                tag: "SECRETO SAGRADO",
                color: "amber",
              },
              {
                level: "NIVEL 4",
                name: "Decisión Ejecutiva Soberana Unipersonal",
                focus: "Aprobación exclusiva de Jhoana Cabana respaldada en capital propio",
                requirements: [
                  "100% Autarquía Financiera: Respaldado en las 4 Bóvedas Soberanas con cero deuda bancaria usuraria.",
                  "El Poder del 'NO': Si la contraparte exige cláusulas abusivas o cesión de patentes, la mesa se levanta de inmediato.",
                  "Blindaje de la Bóveda Familiar: La Pequeña Gigante y el patrimonio del hogar jamás son sujetos de garantía ni riesgo.",
                  "Cobro por Desempeño: Modelo Toll Processing + Regalía del 2.5% sobre la plusvalía real obtenida.",
                ],
                tag: "MANDO SOBERANO",
                color: "purple",
              },
            ].map((hier, i) => (
              <div
                key={i}
                className="p-6 rounded-xl bg-neutral-950 border border-white/10 hover:border-amber-500/40 transition space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-3">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-extrabold text-amber-400 bg-amber-950/80 px-2.5 py-1 rounded border border-amber-500/30">
                      {hier.level}
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-white">{hier.name}</h3>
                      <p className="text-xs text-neutral-400">{hier.focus}</p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2.5 py-0.5 rounded bg-neutral-900 text-amber-300 border border-white/10">
                    {hier.tag}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {hier.requirements.map((req, ridx) => (
                    <div
                      key={ridx}
                      className="p-2.5 rounded-lg bg-neutral-900/60 border border-white/5 flex items-start gap-2"
                    >
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="text-neutral-300">{req}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: FICHA TÉCNICA SKID EPF                                             */}
      {/* ========================================================================= */}
      {activeTab === "datasheet" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-cyan-500/30 text-xs text-neutral-300">
            <span className="font-bold text-cyan-400 uppercase font-mono mr-2">
              [UNIDAD MODULAR EN PATÍN (SKID EPF)]:
            </span>
            La estrategia de entrada no es construir refinerías de mil millones de dólares, sino colocar unidades móviles en boca de pozo o planta de beneficio que eliminan el dolor del crudo pesado con CERO CAPEX para el cliente.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                Especificaciones de la Unidad Skid EPF-4500
              </h3>

              <div className="space-y-2 text-xs font-mono">
                {[
                  { label: "Capacidad de Procesamiento", val: "1,500 a 4,500 Barriles/Día (BPD) modulares" },
                  { label: "Tiempo de Acople en Campo", val: "48 horas a manifold existente (sin parar producción)" },
                  { label: "Mecanismo de Reacción", val: "Nanocatálisis Nb-Ti en frío + cavitación hidrodinámica" },
                  { label: "Consumo Térmico / Quema", val: "CERO (Proceso a temperatura de flujo de pozo, ΔT < 0.02 K)" },
                  { label: "Conversión de Gravedad API", val: "Eleva crudo extrapesado de 12°-14° API a 30°-32° API" },
                  { label: "Reducción de Azufre (S)", val: "De 2.80% a <0.10% (cumple norma marina IMO 2020)" },
                  { label: "Reducción de Viscosidad", val: "De 14,000 cSt a 16 cSt (elimina uso de nafta diluyente)" },
                  { label: "Régimen de Propiedad", val: "Custodia de Jhoana Cabana (NIT 1042422227-1), Secreto Industrial" },
                ].map((row, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded bg-neutral-900/70 border border-white/5 gap-1"
                  >
                    <span className="text-neutral-400">{row.label}:</span>
                    <span className="text-white font-bold">{row.val}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                Modelo Económico: Toll Processing + Regalía
              </h3>

              <p className="text-xs text-neutral-300 font-sans leading-relaxed">
                El cliente no gasta en comprar la planta (Cero CAPEX). Se firma un contrato de servicio por desempeño:
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-amber-500/20 space-y-1">
                  <span className="font-bold text-amber-400 font-mono uppercase text-[11px]">
                    1. Tarifa Fija de Acondicionamiento (Toll Processing):
                  </span>
                  <p className="text-neutral-300">
                    Se cobra entre <strong>$2.00 y $2.50 USD por barril acondicionado</strong>. Dado que el cliente se ahorra <strong>$7.00 USD/bbl</strong> en compra y flete de nafta diluyente, el operador tiene una ganancia neta inmediata de $4.50 USD/bbl desde el día 1.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-emerald-500/20 space-y-1">
                  <span className="font-bold text-emerald-400 font-mono uppercase text-[11px]">
                    2. Regalía sobre la Plusvalía (2.5% Royalty):
                  </span>
                  <p className="text-neutral-300">
                    Al convertir crudo agrio castigado en crudo liviano dulce apto para exportación, el spread de precio sube entre <strong>$12 y $16 USD/bbl</strong>. Sobre ese valor adicional creado, LuminaX factura una regalía fija del <strong>2.5%</strong>.
                  </p>
                </div>

                <div className="p-3.5 rounded-lg bg-neutral-900/80 border border-cyan-500/20 space-y-1">
                  <span className="font-bold text-cyan-400 font-mono uppercase text-[11px]">
                    3. Cartuchos de Secreto Industrial Precintados:
                  </span>
                  <p className="text-neutral-300">
                    El reactor opera con cartuchos de nanocatálisis sellados herméticamente. Cada 90 días se hace recambio bajo custodia propia. El cliente nunca accede a la formulación molecular ni a los parámetros cuánticos.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: BENCHMARK DE LOS GIGANTES MUNDIALES                                */}
      {/* ========================================================================= */}
      {activeTab === "benchmark" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-amber-500/30 text-xs text-neutral-300">
            <span className="font-bold text-amber-400 uppercase font-mono mr-2">
              [LECCIONES DE LOS REYES DEL NEGOCIO FÍSICO]:
            </span>
            Las cuatro organizaciones que mueven el 70% de la energía del planeta sin hacer alarde público. Esto es lo que aprendemos y aplicamos en LuminaX.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: "Glencore (Suiza / Legado Marc Rich)",
                motto: "El control del cuello de botella y la logística física",
                whatTheyDo: "Manejan metales, minerales y energía a escala colosal.",
                lesson: "Marc Rich demostró que el verdadero negocio no es picar piedra ni perforar la tierra, sino controlar el cuello de botella: el acondicionamiento, la logística y la transformación física donde otros se quedan atascados.",
                application: "Tú no necesitas comprar un campo petrolero entero; necesitas colocar tu unidad modular en la boca del pozo. Quien tiene la tecnología que hace fluir el crudo pesado, manda en el negocio.",
                badge: "CUELLO DE BOTELLA",
              },
              {
                name: "Trafigura & Vitol (Ginebra y Róterdam)",
                motto: "El arbitraje de calidad y Blending en frío",
                whatTheyDo: "Los reyes mundiales del petróleo físico y el acondicionamiento de calidades.",
                lesson: "Compran crudo pesado, agrio y viscoso (que nadie quiere y tiene castigo de precio de -$18 USD frente al Brent), lo desulfuran y lo acondicionan para venderlo como crudo liviano dulce IMO 2020 (<0.10% azufre). Se quedan con toda la ganancia del diferencial.",
                application: "Nuestra nanocatálisis de Nb-Ti y cavitación en frío hace exactamente ese arbitraje de calidad: convierte crudo de 12° a 32° API en boca de pozo.",
                badge: "ARBITRAJE DE CALIDAD",
              },
              {
                name: "Koch Industries (Koch Minerals / EE.UU.)",
                motto: "Autarquía privada, cero deuda bancaria y reinversión",
                whatTheyDo: "El imperio privado más rentable de refinación, químicos y materias primas del hemisferio occidental.",
                lesson: "100% privada, cero deuda bancaria usuraria y reinversión disciplinada. Charles Koch construyó su estatus sin pedirle prestado a Wall Street; reinvertían el 90% de sus utilidades en las bóvedas operativas propias.",
                application: "Concuerda al 100% con tu directiva: nuestro estatus se sostiene en tener la platica ajuntada en las 4 Bóvedas Soberanas, cero deuda y reinversión metódica. Quien no debe nada, negocia con calma y nadie lo puede quebrar.",
                badge: "CERO DEUDA BANCARIA",
              },
              {
                name: "Sogo Shosha Japonesas (Mitsui, Mitsubishi, Sumitomo)",
                motto: "Contratos Off-take y flujo de caja predecible",
                whatTheyDo: "Aseguran el suministro de materias primas mediante contratos de largo plazo.",
                lesson: "No juegan a especular si el precio subirá o bajará mañana; firman contratos de cobro por volumen o regalías fijas por barril procesado. Flujo de caja predecible y seguro.",
                application: "Contratos de Toll Processing + Regalía del 2.5% con facturación recurrente en cada ciclo de bombeo.",
                badge: "FLUJO DE CAJA OFF-TAKE",
              },
            ].map((corp, idx) => (
              <div
                key={idx}
                className="p-5 rounded-xl bg-neutral-950 border border-white/10 hover:border-amber-500/40 transition space-y-3"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-base font-bold text-white">{corp.name}</h3>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30">
                    {corp.badge}
                  </span>
                </div>
                <p className="text-xs text-amber-300/80 font-mono italic">{corp.motto}</p>

                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded bg-neutral-900/70 border border-white/5">
                    <span className="font-bold text-neutral-400 uppercase text-[10px] block">
                      La Lección Maestra:
                    </span>
                    <p className="text-neutral-300 mt-0.5">{corp.lesson}</p>
                  </div>

                  <div className="p-2.5 rounded bg-amber-950/20 border border-amber-500/20">
                    <span className="font-bold text-amber-400 uppercase text-[10px] block">
                      Aplicación para Jhoana Cabana / LuminaX:
                    </span>
                    <p className="text-amber-200 mt-0.5">{corp.application}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: DIRECTORIO INSTITUCIONAL & CANALES OFICIALES                       */}
      {/* ========================================================================= */}
      {activeTab === "directory" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-cyan-500/30 text-xs text-neutral-300">
            <span className="font-bold text-cyan-400 uppercase font-mono mr-2">
              [CANALES OFICIALES & RED DE ENLACE DIRECTO]:
            </span>
            La interacción se mantiene en canales institucionales seguros y cifrados, sin filtraciones a intermediarios informales.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <a
              href="https://t.me/LUMINALABS_BOT"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-xl bg-neutral-950 border border-cyan-500/30 hover:border-cyan-400 transition group space-y-2"
            >
              <div className="w-10 h-10 rounded-lg bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                <Send className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 flex items-center gap-1.5">
                Bot Oficial 24/7
                <ExternalLink className="w-3.5 h-3.5" />
              </h3>
              <p className="text-xs text-neutral-400 font-mono">@LUMINALABS_BOT</p>
              <p className="text-[11px] text-neutral-500">
                Respuesta automática de telemetría y estado de sensores de patines.
              </p>
            </a>

            <a
              href="https://t.me/+BaN5Q145l8AyMDIx"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-xl bg-neutral-950 border border-blue-500/30 hover:border-blue-400 transition group space-y-2"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-950/60 border border-blue-500/40 flex items-center justify-center text-blue-400">
                <MessageSquare className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-blue-300 flex items-center gap-1.5">
                Canal Telegram Operativo
                <ExternalLink className="w-3.5 h-3.5" />
              </h3>
              <p className="text-xs text-neutral-400 font-mono">Operadoras & Directiva</p>
              <p className="text-[11px] text-neutral-500">
                Discusión y toma de decisiones de campo internas y coordinación.
              </p>
            </a>

            <a
              href="https://www.facebook.com/profile.php?id=61579092876048"
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-xl bg-neutral-950 border border-indigo-500/30 hover:border-indigo-400 transition group space-y-2"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-950/60 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white group-hover:text-indigo-300 flex items-center gap-1.5">
                Facebook Oficial
                <ExternalLink className="w-3.5 h-3.5" />
              </h3>
              <p className="text-xs text-neutral-400 font-mono">ID: 61579092876048</p>
              <p className="text-[11px] text-neutral-500">
                Canal de difusión corporativa y presencia institucional.
              </p>
            </a>

            <div className="p-5 rounded-xl bg-neutral-950 border border-pink-500/30 space-y-2">
              <div className="w-10 h-10 rounded-lg bg-pink-950/60 border border-pink-500/40 flex items-center justify-center text-pink-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-white">Instagram Oficial</h3>
              <p className="text-xs text-neutral-400 font-mono">@luminaia2025.luminaofsol</p>
              <p className="text-[11px] text-neutral-500">
                Archivo de hitos de investigación y soberanía tecnológica.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-amber-400" />
              Requisitos Documentales Obligatorios en Toda Mesa de Negociación
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-lg bg-neutral-900/70 border border-white/5 space-y-1">
                <span className="font-bold text-amber-400 font-mono uppercase text-[11px]">
                  1. Pre-condición: NDA Firmado
                </span>
                <p className="text-neutral-300">
                  Ningún plano ni ensayo sale de la oficina sin un Acuerdo de Confidencialidad Bilateral firmado por el representante legal titular del operador.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-neutral-900/70 border border-white/5 space-y-1">
                <span className="font-bold text-cyan-400 font-mono uppercase text-[11px]">
                  2. Facturación Electrónica DIAN
                </span>
                <p className="text-neutral-300">
                  Todas las operaciones de Toll y licencias se emiten con factura electrónica validada previamente ante la DIAN bajo el NIT 1042422227-1.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-neutral-900/70 border border-white/5 space-y-1">
                <span className="font-bold text-emerald-400 font-mono uppercase text-[11px]">
                  3. Ensayo Ciego en Laboratorio
                </span>
                <p className="text-neutral-300">
                  Los pilotos de 48h se toman con muestras selladas en custodia compartida y se envían a laboratorio acreditado ISO/IEC 17025.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: SIMULADOR DE SPREAD & AHORRO EN CAMPO                              */}
      {/* ========================================================================= */}
      {activeTab === "simulator" && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-neutral-900/80 border border-amber-500/30 text-xs text-neutral-300">
            <span className="font-bold text-amber-400 uppercase font-mono mr-2">
              [CALCULADORA DE RENTABILIDAD & AHORRO EN BOCA DE POZO]:
            </span>
            Ajusta los parámetros del pozo petrolero o mina para ver en tiempo real el ahorro en nafta diluyente, el valor agregado por arbitraje de calidad (de 13° a 32° API) y la facturación de LuminaX bajo el esquema Toll + Regalía 2.5%.
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Control Sliders (5 cols) */}
            <div className="lg:col-span-5 p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-5">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Variables Operativas del Campo
              </h3>

              <div className="space-y-4 text-xs font-mono">
                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>Volumen de Producción Diario:</span>
                    <span className="text-white font-bold">{simVolumeBpd.toLocaleString()} BPD</span>
                  </div>
                  <input
                    type="range"
                    min="500"
                    max="15000"
                    step="250"
                    value={simVolumeBpd}
                    onChange={(e) => setSimVolumeBpd(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500">
                    <span>500 BPD</span>
                    <span>15,000 BPD</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>Gravedad API Crudo en Boca de Pozo:</span>
                    <span className="text-amber-400 font-bold">{simApiInitial.toFixed(1)}° API (Extrapesado)</span>
                  </div>
                  <input
                    type="range"
                    min="9.0"
                    max="18.0"
                    step="0.5"
                    value={simApiInitial}
                    onChange={(e) => setSimApiInitial(Number(e.target.value))}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500">
                    <span>9.0° API (Pesado)</span>
                    <span>18.0° API (Medio-Pesado)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>Costo Actual de Nafta Diluyente (USD/bbl):</span>
                    <span className="text-red-400 font-bold">${simNaftaCostBbl.toFixed(2)} USD</span>
                  </div>
                  <input
                    type="range"
                    min="4.0"
                    max="12.0"
                    step="0.2"
                    value={simNaftaCostBbl}
                    onChange={(e) => setSimNaftaCostBbl(Number(e.target.value))}
                    className="w-full accent-red-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500">
                    <span>$4.00 USD/bbl</span>
                    <span>$12.00 USD/bbl</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-neutral-400 mb-1">
                    <span>Tarifa Toll Processing LuminaX (USD/bbl):</span>
                    <span className="text-cyan-400 font-bold">${simTollFeeBbl.toFixed(2)} USD</span>
                  </div>
                  <input
                    type="range"
                    min="1.5"
                    max="4.0"
                    step="0.1"
                    value={simTollFeeBbl}
                    onChange={(e) => setSimTollFeeBbl(Number(e.target.value))}
                    className="w-full accent-cyan-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-neutral-500">
                    <span>$1.50 USD/bbl</span>
                    <span>$4.00 USD/bbl</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Financial Results Output (7 cols) */}
            <div className="lg:col-span-7 p-6 rounded-xl bg-neutral-950 border border-amber-500/30 space-y-5">
              <h3 className="text-sm font-bold text-amber-300 uppercase tracking-wider font-mono flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Impacto Financiero Diario & Mensual
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
                  AUTOPAGABLE
                </span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-neutral-900/90 border border-red-500/30 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">
                    Ahorro Bruto en Nafta Diluyente:
                  </span>
                  <div className="text-xl font-bold font-mono text-emerald-400">
                    +${Math.round(dailyNaftaSavings).toLocaleString()} USD/día
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    El operador deja de comprar nafta virgen para mezclar.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-900/90 border border-cyan-500/30 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">
                    Plusvalía por Calidad (13° a 32° API):
                  </span>
                  <div className="text-xl font-bold font-mono text-cyan-400">
                    +${Math.round(dailyValueAdded).toLocaleString()} USD/día
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Spread de +$14.50 USD/bbl al eliminar penalidad por azufre y viscosidad.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-900/90 border border-amber-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">
                    Facturación LuminaX (Toll + 2.5%):
                  </span>
                  <div className="text-xl font-bold font-mono text-amber-300">
                    ${Math.round(luminaTotalDailyRevenue).toLocaleString()} USD/día
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Toll: ${Math.round(luminaDailyToll).toLocaleString()} + Regalía: ${Math.round(luminaDailyRoyalty).toLocaleString()}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-900/90 border border-emerald-500/40 space-y-1">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase">
                    Ahorro Neto Mensual para el Operador:
                  </span>
                  <div className="text-xl font-bold font-mono text-emerald-300">
                    +${Math.round(monthlyClientSavings).toLocaleString()}k USD/mes
                  </div>
                  <p className="text-[10px] text-neutral-400">
                    Beneficio limpio mensual después de pagar el servicio a LuminaX.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-2 text-xs">
                <div className="flex items-center gap-2 text-amber-300 font-bold font-mono">
                  <Shield className="w-4 h-4 text-amber-400" />
                  ARGUMENTO IRREFUTABLE EN LA MESA DE NEGOCIACIÓN:
                </div>
                <p className="text-neutral-300 font-sans leading-relaxed">
                  &ldquo;Señor Operador: con su producción de <strong>{simVolumeBpd.toLocaleString()} BPD</strong>, hoy usted gasta <strong>${Math.round(dailyNaftaSavings).toLocaleString()} USD diarios</strong> comprando diluyente. Con nuestro patín en boca de pozo, ese gasto se elimina por completo. Usted nos paga nuestra tarifa de toll y se queda con una ganancia neta adicional de <strong>${Math.round(clientNetDailyBenefit).toLocaleString()} USD cada 24 horas</strong>. Todo validado bajo norma ASTM D287 y ASTM D4294.&rdquo;
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
