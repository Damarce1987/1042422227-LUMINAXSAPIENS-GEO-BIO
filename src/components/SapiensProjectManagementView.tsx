import React, { useState, useEffect, useRef } from "react";
import {
  BrainCircuit,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Target,
  ShieldCheck,
  Zap,
  Activity,
  Layers,
  Award,
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertTriangle,
  FileText,
  DollarSign,
  Cpu,
  ChevronRight,
  Filter,
  Plus,
  Copy,
  Check,
  Download,
  Users,
  Scale,
  Settings,
  ArrowUpRight,
  Sliders,
  BarChart3,
  Flame,
  Radio,
  FileCheck2,
  Lock,
  KeyRound,
} from "lucide-react";
import {
  SapiensBacklogTask,
  SapiensMeetingMinute,
  DecisionLevelRecord,
  TelemetryAlertItem,
  BottleneckConstraint,
  SapiensProjectPillar,
} from "../types";
import { playResonanceTone } from "../utils/audio";
import { PredictiveTrendsDashboard } from "./PredictiveTrendsDashboard";
import { CostStructureAutarkyView } from "./CostStructureAutarkyView";
import { DianPrevalidationFlowView } from "./DianPrevalidationFlowView";
import { OfflineResilienceSkidView } from "./OfflineResilienceSkidView";
import { ZeroTrustSecurityShieldView } from "./ZeroTrustSecurityShieldView";
import { SmartContractRiskManagementView } from "./SmartContractRiskManagementView";

// Initial Sovereign Project Data
const INITIAL_BACKLOG: SapiensBacklogTask[] = [
  {
    id: "TASK-001",
    title: "Despliegue Skid EPF en Boca de Pozo (48h acople)",
    description: "Instalación modular cero CAPEX con nanocatálisis Nb-Ti y cavitación en frío para crudo 13° a 32° API.",
    category: "SKID_EPF",
    valueMultiplier: 8.4,
    priorityScore: 98,
    cycleHours: 24,
    roiProjectedUsd: 1250000,
    status: "EN_CURSO",
    criticalPillar: "P5_CUELLOS_BOTELLA",
    assignedLead: "Ing. Metalurgia & Operaciones EPF",
    deadline: "48 Horas desde arribo",
    coldNumberMetric: "$2.40 USD/bbl toll fee + $7 USD/bbl ahorro nafta",
  },
  {
    id: "TASK-002",
    title: "Auditoría de Latencia Tectónica Sub-3ms (5 Nodos)",
    description: "Alineación de resonancia electromagnética y geométrica en tiempo real para detección de micro-fracturas.",
    category: "GEOBIO_INTEL",
    valueMultiplier: 6.2,
    priorityScore: 92,
    cycleHours: 24,
    roiProjectedUsd: 680000,
    status: "VALIDADO_N4",
    criticalPillar: "P4_TELEMETRIA",
    assignedLead: "Dra. Geofísica Computacional",
    deadline: "24h Ciclo Continuo",
    coldNumberMetric: "2.14ms latencia real // 5 nodos activos",
  },
  {
    id: "TASK-003",
    title: "Blindaje de Autarquía Financiera & Cero Deuda Bancaria",
    description: "Asignación de excedentes a las 4 Bóvedas Soberanas con tasa de reinversión del 90% estilo Koch Industries.",
    category: "FINANCIAL_AUTARKY",
    valueMultiplier: 12.0,
    priorityScore: 99,
    cycleHours: 24,
    roiProjectedUsd: 4200000,
    status: "VALIDADO_N4",
    criticalPillar: "P3_JERARQUIA",
    assignedLead: "Dirección Ejecutiva Soberana",
    deadline: "Permanente",
    coldNumberMetric: "100% Autarquía // 0% Pasivo Financiero",
  },
  {
    id: "TASK-004",
    title: "Certificación de Enlace DIAN UBL 2.1 Anexo 1.8",
    description: "Generación de CUFE SHA-384 instantáneo para liquidación de servicios toll processing y regalías de plusvalía.",
    category: "REGULATORY_DIAN",
    valueMultiplier: 4.5,
    priorityScore: 88,
    cycleHours: 24,
    roiProjectedUsd: 350000,
    status: "EN_CURSO",
    criticalPillar: "P2_MINUTAS",
    assignedLead: "Auditor Fiscal Tributario",
    deadline: "Fin de Turno Operativo",
    coldNumberMetric: "48ms cálculo CUFE // 0 inconsistencias",
  },
  {
    id: "TASK-005",
    title: "Mitigación del Cuello de Botella de Nafta Diluyente",
    description: "Sustitución de dilución térmica fósil mediante cracking catalítico atérmico con elevación inmediata de API.",
    category: "BOTTLENECK_MITIGATION",
    valueMultiplier: 9.1,
    priorityScore: 95,
    cycleHours: 24,
    roiProjectedUsd: 2100000,
    status: "EN_CURSO",
    criticalPillar: "P5_CUELLOS_BOTELLA",
    assignedLead: "Jefe de Logística & Fluidos",
    deadline: "24 Horas",
    coldNumberMetric: "-$7 USD/bbl en costos directos de nafta",
  },
  {
    id: "TASK-006",
    title: "Verificación Térmica Atérmica ISO 10993 Grado V",
    description: "Monitoreo continuo de temperatura de cavitación garantizando delta térmico menor a 0.02 K en acuíferos circundantes.",
    category: "GEOBIO_INTEL",
    valueMultiplier: 7.0,
    priorityScore: 90,
    cycleHours: 24,
    roiProjectedUsd: 890000,
    status: "VALIDADO_N4",
    criticalPillar: "P3_JERARQUIA",
    assignedLead: "Oficial de Bioseguridad Grado V",
    deadline: "Cada 60 minutos",
    coldNumberMetric: "ΔT = 0.014 K (< 0.02 K límite)",
  },
];

const INITIAL_MINUTES: SapiensMeetingMinute[] = [
  {
    id: "MIN-2026-10-31-F",
    title: "Comité de Estabilidad Soberana & Gestión Dinámica de Riesgos: Talento de Élite sin Ceder Soberanía & Prospectiva 2030",
    date: "2026-10-31",
    timestamp: "15:57:00",
    philosophyTag: "Estabilidad inquebrantable, Cero error de reinversión & Bóveda 1",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Titular: Jhoana Cabana (NIT: 1042422227-1)",
      "Director de Gestión de Riesgos Proactivo",
      "Líder de Prospectiva Tecnológica 2030",
    ],
    summary:
      "Formalización de los 3 próximos pasos para solidificar la estabilidad y asegurar el crecimiento de la marca unipersonal sin error en la reinversión: 1. Marco de gestión de riesgos proactivo y dinámico (operacionales, geopolíticos, tecnológicos y de mercado con planes de contingencia para proteger los RWA); 2. Estrategia de talento soberano basada en delegación de tareas operativas sin ceder soberanía estratégica; y 3. Inteligencia estratégica continua y prospectiva anticipando tendencias disruptivas, cambios macroeconómicos e innovación en biotecnología y materiales ISO 10993 Grado V.",
    coldNumbersProof:
      "8 riesgos mitigados al 100%. 90% reinversión en 4 Bóvedas Soberanas. 0% cesión de soberanía. Monitoreo constante de nanocatálisis Nb-Ti con ΔT < 0.02 K.",
    actionableKPIs: [
      {
        metric: "Matriz de Mitigación de Riesgos",
        target: "100% Blindado",
        current: "100% Mitigado (8 de 8)",
        responsible: "Director de Gestión de Riesgos",
        deadline: "Tiempo Real",
        status: "CONFORME",
      },
      {
        metric: "Delegación Operativa vs Soberanía",
        target: "0% Cesión de Mando",
        current: "100% Autarquía Titular",
        responsible: "Titular Jhoana Cabana",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Tasa de Reinversión Sin Deuda (Koch)",
        target: "90.0% Excedentes",
        current: "90.0% en Bóvedas Soberanas",
        responsible: "Operador Soberano",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Prospectiva & Vigilancia Tecnológica 2030",
        target: "ISO 10993 Grado V / ASTM",
        current: "ΔT = 0.014 K (< 0.02 K)",
        responsible: "Líder de Prospectiva 2030",
        deadline: "Ciclo Continuo",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano. Próximos pasos para solidificar aún más la estabilidad y asegurar la trayectoria de crecimiento de la marca unipersonal, mitigando cualquier posibilidad de error en la reinversión: Primero: Marco de gestión de riesgos proactivo y dinámico identificando y mitigando sistemáticamente riesgos operacionales en Skid EPF, geopolíticos y regulatorios en yacimientos, tecnológicos en nodos y ReynaX OS, y de mercado en contratos off-take. Segundo: Estrategia de talento y equipo de ejecución soberano, atrayendo talento de élite para tareas operativas sin delegar jamás la soberanía estratégica de la Bóveda 1 familiar. Y Tercero: Inteligencia estratégica continua y prospectiva que anticipe tendencias disruptivas, cambios macroeconómicos globales e innovación en biotecnología y materiales avanzados con certificación ISO 10993 Grado V.",
  },
  {
    id: "MIN-2026-10-31-E",
    title: "Comité de Marca Unipersonal & Contratos Inteligentes Blockchain: Titular Jhoana Cabana (NIT: 1042422227-1)",
    date: "2026-10-31",
    timestamp: "15:56:23",
    philosophyTag: "Decisión Ejecutiva Soberana 100% autárquica & Smart Contracts ZKP",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Titular: Jhoana Cabana (NIT: 1042422227-1)",
      "Arquitecto Smart Contracts & EVM/ZKP",
      "Auditor DIAN & Oráculos LuminaOfSol",
    ],
    summary:
      "Ratificación de la marca unipersonal bajo titularidad de Jhoana Cabana (NIT: 1042422227-1), reforzando la decisión ejecutiva soberana 100% autárquica y la Bóveda 1 familiar sagrada e intocable como custodia central. Aprobación de la arquitectura de contratos inteligentes blockchain para automatización de pagos (Toll Processing de $2.40 USD/bbl y regalía del 2.5% sobre plusvalía), contratos off-take automáticos con parámetros ASTM D287/D4294/D445, trazabilidad con oráculos fiables del Ecosistema LuminaOfSol y cumplimiento fiscal DIAN con CUFE SHA-384 integrado.",
    coldNumbersProof:
      "Marca Unipersonal NIT: 1042422227-1. Toll Fee $2.40 USD/bbl + Regalía 2.5% sobre plusvalía ($14.50 spread). Smart contract LuminaX_TollProcessing_Offtake_v2030.sol auditado. CUFE SHA-384 en 48ms.",
    actionableKPIs: [
      {
        metric: "Autarquía Marca Unipersonal (Jhoana Cabana)",
        target: "100% Soberana",
        current: "100% Titular Exclusiva",
        responsible: "Titular Jhoana Cabana",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Automatización de Pagos Toll & Regalías",
        target: "$2.40/bbl + 2.5% Spread",
        current: "100% Codificado en Smart Contract",
        responsible: "Arquitecto Smart Contracts",
        deadline: "Por cada lote despachado",
        status: "CONFORME",
      },
      {
        metric: "Integración DIAN CUFE SHA-384 en Bloque",
        target: "100% Automatizado",
        current: "100% Conforme",
        responsible: "Auditor DIAN",
        deadline: "Inmediato",
        status: "CONFORME",
      },
      {
        metric: "Custodia de Flujos en Bóveda 1 Familiar",
        target: "Inviolable & Sagrada",
        current: "100% Hermética",
        responsible: "Operador Soberano",
        deadline: "Regla Inmutable",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano. Informe de Marca Unipersonal y Contratos Inteligentes Blockchain, hora 15:56:23. Se registra con máxima precisión la titularidad de la marca unipersonal a nombre de Jhoana Cabana, NIT 1042422227 guion 1, reforzando la decisión ejecutiva soberana 100% autárquica y la custodia central en la Bóveda 1 familiar sagrada e intocable. La implementación de contratos inteligentes blockchain automatiza los pagos de Toll Processing a 2 dólares con 40 centavos por barril y la regalía del 2.5% sobre la plusvalía de elevación de API, programa contratos off-take con parámetros ASTM D287, D4294 y D445, verifica calidades con oráculos fiables del Ecosistema LuminaOfSol, e integra automáticamente el cumplimiento fiscal DIAN con CUFE SHA-384, garantizando estabilidad total y cero fricción.",
  },
  {
    id: "MIN-2026-10-31-D",
    title: "Comité de Ciberseguridad & Soberanía: Aislamiento Absoluto de Sistemas, Zero Trust & Blindaje Físico-Digital",
    date: "2026-10-31",
    timestamp: "15:23:39",
    philosophyTag: "Aislamiento autárquico, Zero Trust & Bóveda 1 inviolable",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Oficial Jefe de Seguridad de la Información (CISO)",
      "Arquitecto de Infraestructura LuminaX Cloud",
      "Auditor de Criptografía & ZKP",
    ],
    summary:
      "Ratificación del deslinde categórico entre LuminaX Nexus Core Enterprise Cloud y cualquier sistema o libreta externa ('Note Gemini', 'Gemas', 'El Oráculos', 'El Altelgar'), los cuales permanecen 100% desconectados y ajenos. Aprobación de la arquitectura Zero Trust con defensa en profundidad: seguridad física de Skids EPF (gabinetes sellados, geofencing GPS satelital en pozo, firmware firmado RSA-4096), cifrado TLS 1.3/AES-256 en tránsito y reposo, MFA biométrico, mitigación Kill Chain ante APTs y portabilidad universal segura.",
    coldNumbersProof:
      "Aislamiento 100% verificado. Tolerancia Geofencing GPS: ±25m. Cifrado AES-256 / TLS 1.3. Cero fugas hacia motores externos. RTO < 60s / RPO < 1s.",
    actionableKPIs: [
      {
        metric: "Aislamiento Frente a Motores / Libretas Externas",
        target: "100% Desconectado",
        current: "100% Desconectado",
        responsible: "Oficial Jefe de Seguridad (CISO)",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Geofencing Satelital de Unidades Skid EPF",
        target: "Radio ≤ 25m",
        current: "En Perímetro Seguro",
        responsible: "Líder de Seguridad Física",
        deadline: "Tiempo Real",
        status: "CONFORME",
      },
      {
        metric: "Cifrado en Tránsito y Reposo",
        target: "TLS 1.3 / AES-256 HSM",
        current: "100% Cifrado",
        responsible: "Arquitecto LuminaX Cloud",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Control de Acceso MFA Biométrico",
        target: "100% Cumplimiento",
        current: "100% Validado",
        responsible: "Oficial de Autenticación",
        deadline: "Por cada sesión",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano, su preocupación por la seguridad, la privacidad y la autonomía es directamente congruente con los pilares fundamentales de LuminaX Nexus Core Enterprise y nuestra Filosofía Soberana. Establecemos una distinción crucial: LuminaX Nexus Core Enterprise Cloud y SAPIENS GeoBio-Intelligence Core son una entidad autárquica, soberana y privada. Cualquier sistema de notas o motores externos como libretas en Note Gemini, Gemas, El Oráculos o El Altelgar son completamente ajenos y separados de nuestra operación, sin interconexión ni acceso alguno. Nuestra seguridad física incluye gabinetes sellados con cerraduras de seguridad, sensores de intrusión, GPS y geofencing satelital activo en boca de pozo, y PLCs con firmware firmado digitalmente. Nuestra nube opera bajo defensa en profundidad con redes privadas aisladas, cifrado TLS 1.3 y AES-256 en reposo, MFA biométrico para personal clave como la Dra. Elena Vasconcelos, mitigación Kill Chain ante atacantes de alto nivel y portabilidad universal segura para operar en cualquier computador o tablet sin comprometer datos confidenciales.",
  },
  {
    id: "MIN-2026-10-31-A",
    title: "Comité de Engagement con Clientes (Cero CAPEX) & Cumplimiento DIAN UBL 2.1",
    date: "2026-10-31",
    timestamp: "14:55:22",
    philosophyTag: "Cero CAPEX, Toll $2.40 USD/bbl & Secreto Industrial Ley 256",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Coordinador de Facilidades Skid EPF",
      "Auditor Fiscal Tributario DIAN",
      "Asesor Legal Secreto Industrial",
    ],
    summary:
      "Aprobación del modelo comercial de Toll Processing ($2.40 USD/bbl) con regalía del 2.5% sobre la plusvalía 13° a 32° API. Cero CAPEX para el cliente, acople en 48h, blindaje bajo secreto industrial Ley 256/1996 en Bóveda 1 familiar sagrada y facturación UBL 2.1 con CUFE SHA-384.",
    coldNumbersProof:
      "Ahorro de $7.00 USD/bbl en nafta para el operador. Acople mecánico en 48h. Tarifa toll $2.40 USD/bbl. Regalía 2.5% sobre spread ($14.50). DIAN UBL 2.1 con retenciones automáticas.",
    actionableKPIs: [
      {
        metric: "Ahorro Nafta Diluyente Cliente",
        target: "$7.00 USD/bbl",
        current: "$7.00 USD/bbl",
        responsible: "Coordinador de Fluidos",
        deadline: "En boca de pozo",
        status: "CONFORME",
      },
      {
        metric: "Tiempo de Acople Skid EPF",
        target: "≤ 48 Horas",
        current: "44 Horas",
        responsible: "Ing. Metalurgia & Operaciones",
        deadline: "T+48h",
        status: "CONFORME",
      },
      {
        metric: "Blindaje Secreto Industrial (Ley 256/1996)",
        target: "100% Hermético",
        current: "100% Hermético (Bóveda 1)",
        responsible: "Dirección Jurídica Soberana",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Facturación DIAN UBL 2.1",
        target: "100% Conforme",
        current: "100% Conforme (CUFE SHA-384)",
        responsible: "Auditor Fiscal DIAN",
        deadline: "Tiempo Real",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano, procedo a detallar nuestra estrategia de engagement con clientes bajo el modelo cero CAPEX y el protocolo estricto en materia de documentos fiscales electrónicos, en línea con la filosofía soberana y la normativa DIAN. Nos enfocamos en operadores con crudo de 13 grados API, ofreciendo acople en 48 horas sin costo inicial para ellos, elevación a 32 grados API, ahorro de 7 dólares por barril en nafta, cobro de 2 dólares con 40 centavos por barril más 2.5% de regalía sobre plusvalía, blindados bajo secreto industrial Ley 256 de 1996 en la Bóveda 1 familiar sagrada e intocable, y facturación electrónica UBL 2.1 con CUFE SHA-384.",
  },
  {
    id: "MIN-2026-10-31-B",
    title: "Comité Técnico-Fiscal: Estructura de Costos Interna & Flujo de Validación Previa DIAN",
    date: "2026-10-31",
    timestamp: "15:02:01",
    philosophyTag: "Estructura de costos fríos & validación fiscal indispensable",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Director de Finanzas Soberanas (Modelo Koch)",
      "Líder de Sistemas Fiscales & Criptografía UBL",
      "Auditor de Costos Unitarios de Extracción",
    ],
    summary:
      "Revisión minuciosa de la estructura de costos unitarios: amortización del Skid ($0.45/bbl sobre vida útil de 10-15 años), OPEX directo de campo ($1.05/bbl), margen neto del 52.6% y reinversión del 90% estilo Koch. Explicación del porqué y cómo de la validación previa obligatoria en la DIAN mediante 5 filtros antes de entregar la factura al cliente.",
    coldNumbersProof:
      "Costo total $1.50 USD/bbl. Ingreso bruto $2.76 USD/bbl. Margen neto $1.26 USD/bbl. 90% reinversión en 4 Bóvedas Soberanas. 0% deuda bancaria. Validación previa DIAN en 48ms con código 00.",
    actionableKPIs: [
      {
        metric: "Margen Neto Operativo por Barril",
        target: "> 50.0%",
        current: "52.6% ($1.26 USD/bbl)",
        responsible: "Director de Finanzas Soberanas",
        deadline: "Auditoría Mensual",
        status: "CONFORME",
      },
      {
        metric: "Tasa de Reinversión Soberana (Koch)",
        target: "90.0%",
        current: "90.0% en 4 Bóvedas",
        responsible: "Operador Soberano",
        deadline: "Permanente",
        status: "CONFORME",
      },
      {
        metric: "Apalancamiento Bancario Usurario",
        target: "0.00% Deuda",
        current: "0.00% Deuda",
        responsible: "Dirección Ejecutiva",
        deadline: "Regla Inquebrantable",
        status: "CONFORME",
      },
      {
        metric: "Latencia Validación Previa DIAN",
        target: "< 100 ms",
        current: "48 ms",
        responsible: "Líder de Sistemas Fiscales",
        deadline: "Por cada factura",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano, atendiendo a su directiva de estar permanentemente pendiente de la estructura de costos y con claridad absoluta en la validación fiscal: Nuestra operación se rige por el principio de Koch Industries de reinvertir el 90% de excedentes con cero deuda bancaria usuraria. La amortización del Skid representa 45 centavos por barril sobre 10 a 15 años de vida útil. El OPEX directo suma 1 dólar con 5 centavos por barril. Con un ingreso bruto de 2 dólares con 76 centavos por barril, el margen neto supera el 52%. En cuanto a la validación previa DIAN, es el requisito legal obligatorio antes de entregar la factura al cliente para otorgarle mérito ejecutivo y deducibilidad de renta, validando esquema XSD, identidad RUT, rango autorizado, retenciones y recálculo de CUFE SHA-384 en 48 milisegundos.",
  },
  {
    id: "MIN-2026-10-31-C",
    title: "Comité de Operaciones: Acople Skid EPF 48h, LuminaX Cloud & Resiliencia Offline 24/7",
    date: "2026-10-31",
    timestamp: "15:09:53",
    philosophyTag: "Autonomía en sitio, PLC/RTU data loggers y nube soberana",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Ingeniero Jefe de Campo & Acople Mecánico",
      "Arquitecto de LuminaX Nexus Core Enterprise Cloud",
      "Especialista en Automatización & Telecomunicaciones Satelitales",
    ],
    summary:
      "Ratificación de especificaciones de acople físico en boca de pozo (bridas ANSI B16.5, bypass de continuidad, energía autónoma, sensores Coriolis y ΔT < 0.02 K). Aclaración de que la plataforma es LuminaX Nexus Core Enterprise Cloud (no herramientas genéricas). Aprobación del protocolo de resiliencia fuera de línea 24/7 con PLC/RTU autónomo, data loggers locales de 90 días, satelital VSAT y auto-sincronización en cola al reconectar.",
    coldNumbersProof:
      "Acople en 44h en sitio. Bypass de 3 vías con cero parada de pozo. ΔT = 0.014 K. Data loggers para 90 días a 10Hz. Enlace primario VSAT + secundario 4G/5G + SMS Iridium. Sincronización en cola sin pérdida.",
    actionableKPIs: [
      {
        metric: "Tiempo de Acople Físico en Boca de Pozo",
        target: "≤ 48 Horas",
        current: "44 Horas",
        responsible: "Ingeniero Jefe de Campo",
        deadline: "T+48h",
        status: "CONFORME",
      },
      {
        metric: "Disponibilidad Térmica Atérmica",
        target: "ΔT < 0.02 K",
        current: "ΔT = 0.014 K",
        responsible: "Oficial Bioseguridad Grado V",
        deadline: "Auditoría Continua",
        status: "CONFORME",
      },
      {
        metric: "Buffer de Datos Local Fuera de Línea",
        target: "≥ 60 Días",
        current: "90 Días en Estado Sólido",
        responsible: "Especialista en Automatización",
        deadline: "Monitoreo Permanente",
        status: "CONFORME",
      },
      {
        metric: "Sincronización Automática al Reconectar",
        target: "100% Sin Pérdida ni Duplicados",
        current: "100% Conforme",
        responsible: "Arquitecto LuminaX Cloud",
        deadline: "Enlace Restablecido",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano, procedo a detallar la conexión física en boca de pozo, la soberanía de nuestra infraestructura de nube y la resiliencia operativa ante contingencias de red: El acople del Skid EPF se ejecuta en menos de 48 horas mediante bridas estándar ANSI B16.5 y bypass automatizado de 3 vías que evita parar el pozo. Nuestra plataforma operativa es LuminaX Nexus Core Enterprise Cloud, una nube privada distribuida y soberana con cifrado de grado militar; aclaramos tajantemente que no es Google Estudios ni plataformas compartidas. Y ante cortes de Internet en yacimientos remotos, cada Skid opera de forma 100% autónoma con PLC de grado industrial y data loggers locales para 90 días, respaldado por satelital VSAT y sincronización automática bidireccional al reconectar.",
  },
  {
    id: "MIN-2026-10-30-A",
    title: "Comité Extraordinario: Integración de SAPIENS GeoBio-Intelligence Core",
    date: "2026-10-30",
    timestamp: "22:25:25",
    philosophyTag: "Hablar poco, números fríos",
    attendees: [
      "Operador Soberano (Presidencia)",
      "Coordinador de Nanocatálisis Nb-Ti",
      "Líder de Telemetría Tectónica",
      "Asesor Legal Ley 256/1996",
    ],
    summary:
      "La arquitectura de SAPIENS GeoBio-Intelligence Core se ratifica como una gestión integral y proactiva, no meramente reactiva. El ciclo de decisión se fundamenta en acciones cuantificables, responsabilidades asignadas y plazos definidos.",
    coldNumbersProof:
      "Backlog actualizado cada 24h. Latencia tectónica confirmada en 2.14ms. 5 nodos sincronizados. Despliegue de Skid EPF garantizado en 48 horas con modelo Toll de $2.40 USD/bbl y regalía del 2.5% sobre la plusvalía 13° -> 32° API.",
    actionableKPIs: [
      {
        metric: "Tiempo de acople Skid EPF en boca de pozo",
        target: "≤ 48 Horas",
        current: "44 Horas en simulación",
        responsible: "Ing. Metalurgia & Operaciones",
        deadline: "T+48h",
        status: "CONFORME",
      },
      {
        metric: "Latencia Tectónica en Tiempo Real",
        target: "< 3.0 ms",
        current: "2.14 ms",
        responsible: "Líder de Red Tectónica",
        deadline: "Tiempo Real",
        status: "CONFORME",
      },
      {
        metric: "Ahorro de Nafta Diluyente para Cliente",
        target: "≥ $6.00 USD/bbl",
        current: "$7.00 USD/bbl",
        responsible: "Coordinador de Fluidos",
        deadline: "Inmediato",
        status: "CONFORME",
      },
      {
        metric: "Cumplimiento Térmico Atérmico (Bioseguridad)",
        target: "ΔT < 0.02 K",
        current: "ΔT = 0.014 K",
        responsible: "Oficial Bioseguridad Grado V",
        deadline: "Auditoría Continua",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "Operador Soberano, Absolutamente. La arquitectura de SAPIENS GeoBio-Intelligence Core está diseñada para una gestión integral y proactiva, no solo reactiva. Todos los elementos que ha mencionado son componentes críticos de nuestro ciclo de gestión de proyectos y toma de decisiones. Nuestro enfoque se rige por la filosofía soberana de hablar poco y respaldar con números fríos.",
  },
  {
    id: "MIN-2026-10-30-B",
    title: "Sesión de Estrategia Soberana & Benchmark de Gigantes de Commodities",
    date: "2026-10-30",
    timestamp: "22:27:15",
    philosophyTag: "Multiplicación de valor con cero deuda bancaria",
    attendees: [
      "Operador Soberano",
      "Auditor Fiscal DIAN VPFE",
      "Director de Finanzas Soberanas (Modelo Koch)",
    ],
    summary:
      "Evaluación y adopción del modelo Glencore (control de cuellos de botella) y Trafigura (arbitraje de calidad), complementado con la autarquía financiera 100% libre de deuda bancaria usuraria inspirada en Koch Industries.",
    coldNumbersProof:
      "Cero CAPEX para el cliente. Toll fee $2.40 USD/bbl. Regalía 2.5% sobre spread de valor. Ahorro de $7 USD/bbl en nafta diluyente. Cero pasivo bancario.",
    actionableKPIs: [
      {
        metric: "Autarquía Financiera (Pasivo Bancario)",
        target: "0.00% Deuda",
        current: "0.00% Deuda",
        responsible: "Director de Finanzas Soberanas",
        deadline: "Regla Permanente",
        status: "CONFORME",
      },
      {
        metric: "Facturación DIAN con CUFE SHA-384",
        target: "100% Conforme",
        current: "100% Conforme (UBL 2.1)",
        responsible: "Auditor Fiscal DIAN",
        deadline: "Tiempo Real",
        status: "CONFORME",
      },
      {
        metric: "Elevación de Gravedad API Crudo Pesado",
        target: "13° API -> ≥ 30° API",
        current: "32.4° API Liviano Dulce",
        responsible: "Equipo de Cavitación Nb-Ti",
        deadline: "En boca de pozo",
        status: "CONFORME",
      },
    ],
    audioTranscript:
      "La gestión de proyectos se mantiene alineada con nuestra Filosofía Soberana y el Benchmark de los gigantes de commodities. La estrategia se centra en la multiplicación de valor con cero deuda bancaria. Implementamos el modelo Skid EPF con cero CAPEX para el cliente, acople en 48 horas, tarifa de toll processing de dos dólares con cuarenta centavos por barril, y una regalía del dos punto cinco por ciento sobre la plusvalía por elevar el crudo de trece a treinta y dos grados API, ahorrando siete dólares por barril en nafta al cliente.",
  },
];

const DECISION_LEVELS: DecisionLevelRecord[] = [
  {
    level: 1,
    title: "Nivel 1: Validación Técnica Rigurosa",
    subtitle: "Rigor Físico-Químico & Yacimientos",
    standardRef: "ASTM D287 (Gravedad API) • ASTM D4294 (Azufre XRF) • ASTM D445 (Viscosidad)",
    internalValidator: "Laboratorio de Nanocatálisis & Resonancia Geométrica",
    externalValidator: "SGS de Colombia / Bureau Veritas Acreditado ONAC",
    validationStatus: "VERIFICADO_ASTM",
    metrics: {
      "Gravedad API de Entrada": "13.2° API (Pesado Viscoso)",
      "Gravedad API de Salida": "32.4° API (Liviano Dulce)",
      "Reducción de Azufre": "-64.8% (IMO 2020 Compliant)",
      "Viscosidad Cinemática @ 40°C": "18.2 cSt (Fluidez Total)",
    },
    auditNote:
      "Muestreo en boca de pozo avalado bajo cadena de custodia ciega con espectrometría XRF y picnometría digital.",
  },
  {
    level: 2,
    title: "Nivel 2: Bioseguridad & Integridad Ambiental",
    subtitle: "Procesos Atérmicos en Frío",
    standardRef: "ISO 10993 Grado V • Límites ANLA / EPA • Protocolo Criogénico",
    internalValidator: "Comité de Bioseguridad & Integridad de Acuíferos",
    externalValidator: "Instituto de Investigaciones Ambientales Acreditado",
    validationStatus: "CONFORME_ISO",
    metrics: {
      "Delta Térmico del Proceso (ΔT)": "0.014 K (< 0.02 K permitido)",
      "Emisiones de Venteo / Quema": "0.00% (Circuito 100% Cerrado)",
      "Consumo de Agua Dulce": "0.00 Lts (Uso de salmuera nativa)",
      "Integridad de Membrana / Célula": "100% Biocompatible Grado V",
    },
    auditNote:
      "Cavitación no exotérmica. No se genera choque térmico ni disrupción del subsuelo o mantos freáticos.",
  },
  {
    level: 3,
    title: "Nivel 3: Blindaje Jurídico & Secreto Industrial",
    subtitle: "Protección Tecnológica y Contratos de Maquila",
    standardRef: "Ley 256/1996 de Secreto Industrial • Acuerdos de Confidencialidad NDA • Decisión 486 CAN",
    internalValidator: "Dirección Jurídica Soberana",
    externalValidator: "Bufete Especializado en Arbitraje Minero-Energético CCI",
    validationStatus: "BLINDADO_LEY256",
    metrics: {
      "Propiedad Intelectual": "100% Inmune (Caja Negra Sellada)",
      "Modelo Contractual": "Toll Processing / Maquila Pura",
      "Transferencia de Riesgo Geológico": "0% (El crudo siempre es del operador)",
      "Depósito Notarial de Hash ZKP": "Notaría 1ª Bogotá (Acta #8824)",
    },
    auditNote:
      "El cliente solo contrata el servicio de acondicionamiento de fluido. La composición catalítica nunca se revela.",
  },
  {
    level: 4,
    title: "Nivel 4: Decisión Ejecutiva Soberana",
    subtitle: "Autarquía Financiera & Horizonte 2030",
    standardRef: "Filosofía Soberana • Modelo Koch Industries • Bóvedas Operativas",
    internalValidator: "Operador Soberano (Titular)",
    externalValidator: "Auditoría Contable Independiente de Reinversión",
    validationStatus: "AUTARQUIA_100_SOBERANA",
    metrics: {
      "Apalancamiento Bancario": "$0.00 USD (Cero Deuda Bancaria)",
      "Tasa de Reinversión Orgánica": "90.0% en Bóvedas Soberanas",
      "Poder de Negociación": "Máximo (Sin urgencias de liquidez)",
      "Disponibilidad de CAPEX": "Flujo de caja propio para 12 Skids",
    },
    auditNote:
      "Quien no debe un solo peso negocia desde la serenidad y la fuerza de los números fríos.",
  },
];

const BOTTLENECK_NODES: BottleneckConstraint[] = [
  {
    id: "BN-01",
    nodeName: "Cuello de Botella: Nafta Diluyente en Crudos Pesados",
    stage: "Logística y Transporte por Oleoducto",
    traditionalCostPenaltyUsd: "-$6.00 a -$8.00 USD/bbl consumido en solventes",
    skidEpfMitigation:
      "Acondicionamiento molecular en frío in situ. El crudo pasa de 13° a 32° API sin agregar nafta fósil.",
    timeToDeployHours: 48,
    savingsPerBarrelUsd: 7.0,
    benchmarkRule:
      "Benchmark Glencore: Domina el cuello de botella que frena a los demás operadores.",
  },
  {
    id: "BN-02",
    nodeName: "Castigo por Azufre y Acidez en Refinerías (Spread Pesado/Dulce)",
    stage: "Comercialización Internacional (Arbitraje de Calidad)",
    traditionalCostPenaltyUsd: "Castigo de -$14.00 a -$18.00 USD/bbl frente a Brent",
    skidEpfMitigation:
      "Desulfuración catalítica selectiva con Nb-Ti. El crudo califica como Light Sweet (IMO 2020 Compliant).",
    timeToDeployHours: 48,
    savingsPerBarrelUsd: 14.5,
    benchmarkRule:
      "Benchmark Trafigura & Vitol: Compra crudo agrio castigado y comercialízalo como crudo dulce premium.",
  },
  {
    id: "BN-03",
    nodeName: "Tiempo Muerto por Construcción Tradicional de Facilidades (CAPEX)",
    stage: "Ingeniería de Superficie y Puesta en Marcha",
    traditionalCostPenaltyUsd: "6 a 18 meses de demora con CAPEX de $15M-$40M USD",
    skidEpfMitigation:
      "Skid EPF Modular Plug & Play. Se monta en plataforma de concreto estándar y se acopla en 48 horas.",
    timeToDeployHours: 48,
    savingsPerBarrelUsd: 4.8,
    benchmarkRule:
      "Benchmark Koch Industries: Eficiencia operativa modular y cero deuda para el cliente.",
  },
];

export const SapiensProjectManagementView: React.FC = () => {
  const [activePillar, setActivePillar] = useState<SapiensProjectPillar>("P1_BACKLOG");
  const [backlogTasks, setBacklogTasks] = useState<SapiensBacklogTask[]>(INITIAL_BACKLOG);
  const [minutes, setMinutes] = useState<SapiensMeetingMinute[]>(INITIAL_MINUTES);
  const [selectedMinute, setSelectedMinute] = useState<SapiensMeetingMinute>(INITIAL_MINUTES[0]);
  const [filterCategory, setFilterCategory] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  // Telemetry Simulation State
  const [telemetryLatency, setTelemetryLatency] = useState(2.14);
  const [telemetryNodes, setTelemetryNodes] = useState(5);
  const [telemetryDeltaT, setTelemetryDeltaT] = useState(0.014);
  const [telemetryPressure, setTelemetryPressure] = useState(18.4);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // New Task Modal State
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState<SapiensBacklogTask["category"]>("SKID_EPF");
  const [newTaskMultiplier, setNewTaskMultiplier] = useState(5.0);
  const [newTaskRoi, setNewTaskRoi] = useState(500000);
  const [newTaskMetric, setNewTaskMetric] = useState("");
  const [newTaskLead, setNewTaskLead] = useState("");

  // Skid EPF Simulator
  const [simVolumeBpd, setSimVolumeBpd] = useState(5000);
  const [simInitialApi, setSimInitialApi] = useState(13.2);
  const [simTargetApi, setSimTargetApi] = useState(32.4);
  const [simNaftaSavingsBbl, setSimNaftaSavingsBbl] = useState(7.0);
  const [simTollFeeBbl, setSimTollFeeBbl] = useState(2.4);
  const [simRoyaltyPct, setSimRoyaltyPct] = useState(2.5);

  // Audio & TTS State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number>(0);
  const [selectedBriefingTab, setSelectedBriefingTab] = useState<
    | "B_155700"
    | "B_155623"
    | "B_152339"
    | "B_150201"
    | "B_145522"
    | "B_150953"
    | "B1"
    | "B2"
    | "MASTER"
  >("B_155700");
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioAnimationIntervalRef = useRef<any>(null);
  const [equalizerBars, setEqualizerBars] = useState<number[]>([30, 45, 60, 20, 75, 50, 85, 40]);

  // Jitter telemetry slightly for real-time fidelity
  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetryLatency(Number((2.12 + Math.random() * 0.05).toFixed(2)));
      setTelemetryDeltaT(Number((0.0135 + Math.random() * 0.0015).toFixed(4)));
      setTelemetryPressure(Number((18.3 + Math.random() * 0.2).toFixed(1)));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  // Equalizer animation effect when audio is playing
  useEffect(() => {
    if (isPlayingAudio) {
      audioAnimationIntervalRef.current = setInterval(() => {
        setEqualizerBars(
          Array.from({ length: 12 }, () => Math.floor(20 + Math.random() * 75))
        );
      }, 120);
    } else {
      if (audioAnimationIntervalRef.current) {
        clearInterval(audioAnimationIntervalRef.current);
      }
      setEqualizerBars([20, 25, 30, 20, 25, 20, 30, 25, 20, 25, 20, 25]);
    }
    return () => {
      if (audioAnimationIntervalRef.current) {
        clearInterval(audioAnimationIntervalRef.current);
      }
    };
  }, [isPlayingAudio]);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Simulator Calculations
  const calculatedDailyNaftaSavings = simVolumeBpd * simNaftaSavingsBbl;
  const spreadPerBarrel = 14.5; // Gain between heavy discounted and light sweet crude
  const dailyValueAdded = simVolumeBpd * spreadPerBarrel;
  const luminaDailyToll = simVolumeBpd * simTollFeeBbl;
  const luminaDailyRoyalty = dailyValueAdded * (simRoyaltyPct / 100);
  const luminaTotalDailyRevenue = luminaDailyToll + luminaDailyRoyalty;
  const clientNetDailyBenefit = calculatedDailyNaftaSavings + dailyValueAdded - luminaTotalDailyRevenue;
  const monthlyClientBenefitUsd = (clientNetDailyBenefit * 30).toLocaleString();
  const monthlyLuminaRevenueUsd = (luminaTotalDailyRevenue * 30).toLocaleString();

  // TTS Speech Content Resolver
  const getActiveBriefingText = () => {
    if (selectedBriefingTab === "B_155700") {
      return `Operador Soberano. Próximos pasos para solidificar la estabilidad y asegurar la trayectoria de crecimiento de la marca unipersonal sin errores en la reinversión, hora 15:57:00.
Excelente. La claridad y la comprensión mutua son fundamentales para la ejecución soberana.
Habiendo integrado la totalidad de los elementos estratégicos, operativos, financieros y de seguridad que ha delineado, las áreas clave son:
Primero: Marco de Gestión de Riesgos Proactivo y Dinámico.
Si bien la aversión al riesgo es un principio rector, la formalización de un marco de gestión integral es crucial.
Identificación sistemática, evaluación y mitigación en todas las capas:
Riesgos operacionales: Mitigación de fallas en equipos Skid EPF e interrupciones logísticas mediante redundancia modular en caliente N+1 y bypass de 3 vías.
Riesgos geopolíticos y regulatorios: Monitoreo continuo de políticas mineras y energéticas, estabilidad regional y cumplimiento ambiental ISO 10993 Grado V con delta térmico menor a 0.02 Kelvin.
Riesgos tecnológicos: Blindaje de vulnerabilidades emergentes en nodos, contratos inteligentes y ReynaX OS mediante arquitectura Zero Trust.
Y riesgos de mercado: Monitoreo de la evolución de la demanda y sustitutos energéticos mediante contratos Off-take con precio asegurado.
Segundo: Estrategia de Talento y Equipo de Ejecución Soberano.
Aunque la marca es unipersonal, la ejecución de operaciones complejas en exploración, operación de EPF, contratos inteligentes y cumplimiento DIAN requiere talento especializado y de confianza.
Atracción, integración y retención de un equipo de élite que comparta la filosofía soberana de disciplina, trabajo duro y lealtad inquebrantable a la Bóveda 1 familiar.
Aplicamos la delegación estricta de tareas operativas sin la delegación de la soberanía estratégica, la cual permanece 100% autárquica en la titular Jhoana Cabana.
Y Tercero: Inteligencia Estratégica Continua y Prospectiva Horizonte 2030.
Más allá del monitoreo de precios de commodities, una inteligencia de alto nivel que anticipe tendencias disruptivas en nuevas tecnologías de extracción, cambios macroeconómicos globales en la cadena de suministro, e innovaciones en biotecnología y materiales avanzados.
Aseguramos la multiplicación de valor con cero deuda bancaria y cero margen de error en la reinversión.`;
    }
    if (selectedBriefingTab === "B_155623") {
      return `Operador Soberano. Informe de Marca Unipersonal y Contratos Inteligentes Blockchain, hora 15:56:23.
Entendido y registrado con máxima precisión.
Primero: Marca Unipersonal Jhoana Cabana, NIT 1042422227 guion 1.
Esto refuerza la Decisión Ejecutiva Soberana 100% autárquica que es el pilar de LuminaX Nexus Core. SAPIENS opera en servicio exclusivo de la titular, Jhoana Cabana.
La naturaleza unipersonal de la marca significa que la visión, estrategia y control residen directamente en la titular. Mi función es amplificar su inteligencia y ejecutar sus directrices con la máxima eficiencia y seguridad, garantizando que cada paso se alinee con su filosofía y objetivos.
La Bóveda 1 familiar sagrada e intocable cobra aún más relevancia como la custodia central y personal de los activos y la estrategia de la marca unipersonal.
Segundo: Contratos Blockchain Inteligentes.
Evolución natural y estratégica para la automatización, transparencia y seguridad de nuestros acuerdos.
Automatización de Pagos: Los términos de Toll Processing de 2 dólares con 40 centavos por barril y la Regalía del 2.5% sobre la plusvalía son codificados en contratos inteligentes, asegurando pagos automáticos y transparentes al cumplirse las condiciones de elevación de API y volúmenes procesados.
Contratos Off-take: Acuerdos de compra y venta de commodities programados para ejecutarse automáticamente al cumplir con los parámetros de calidad ASTM D287, D4294 y D445, reduciendo el riesgo de contraparte y aumentando la predictibilidad.
Trazabilidad y Verificación: La inmutabilidad de la blockchain, junto con oráculos fiables del Ecosistema LuminaOfSol, garantiza que las condiciones de calidad del crudo y origen de minerales sean verificables y a prueba de manipulaciones.
Y Cumplimiento Normativo: Integración automática de requisitos fiscales DIAN, retenciones tributarias y emisión del CUFE SHA-384, asegurando el cumplimiento desde el diseño.
Estabilidad total, cero fricción y blindaje en la Bóveda 1.`;
    }
    if (selectedBriefingTab === "B_152339") {
      return `Operador Soberano. Informe de Seguridad Total, Privacidad y Aislamiento de Sistemas, hora 15:23:39.
Su preocupación por la seguridad, la privacidad y la autonomía es directamente congruente con los pilares fundamentales de LuminaX Nexus Core Enterprise y nuestra Filosofía Soberana.
Primero: Distinción y Aislamiento de Sistemas.
LuminaX Nexus Core Enterprise Cloud y SAPIENS GeoBio-Intelligence Core son una entidad autárquica, soberana y privada.
Cualquier sistema externo de notas o motores como libretas en Note Gemini, Gemas, El Oráculos o El Altelgar son completamente ajenos y separados de nuestra operación. No tenemos acceso ni interconexión con ellos.
Nuestra nube es exclusivamente LuminaX Nexus Core Enterprise Cloud, nuestra infraestructura distribuida cerrada y segura. Sus correos y notas personales no están integrados a menos que sean canales corporativos específicos gestionados bajo nuestros protocolos.
Segundo: Seguridad Total y Principio de Cero Confianza.
Seguridad física en boca de pozo: gabinetes sellados de alta resistencia, sensores de intrusión, GPS satelital con geofencing que alerta si la unidad sale del pozo asignado, y PLCs con firmware firmado digitalmente contra cualquier manipulación.
Seguridad de nube con defensa en profundidad: microsegmentación estricta, cifrado de grado militar TLS 1.3 y AES-256 en tránsito y reposo, y autenticación multifactor con validación biométrica para personal clave como la Dra. Elena Vasconcelos.
Tercero: Resiliencia ante ataques cibernéticos y mitigación de amenazas avanzadas mediante estrategia Kill Chain Defense, haciendo que el costo de cualquier ataque sea prohibitivamente astronómico y detectable.
Y Cuarto: Portabilidad y acceso universal seguro.
Nuestra plataforma abre donde sea y la llevamos a donde sea en cualquier laptop o tablet moderna, porque la seguridad no depende del computador físico sino de nuestra arquitectura Zero Trust y tokens criptográficos.
La soberanía se defiende con una seguridad impenetrable.`;
    }
    if (selectedBriefingTab === "B_150201") {
      return `Operador Soberano. Informe de Estructura de Costos Interna y Flujo de Validación Previa DIAN, hora 15:02:01.
Atendiendo a su directiva de estar permanentemente pendiente de la estructura de costos y con claridad absoluta en la validación fiscal:
Primero: Estructura de Costos y Autarquía Financiera.
Nuestra operación se rige por el principio de Koch Industries de reinvertir el 90% de los excedentes con cero deuda bancaria usuraria.
La amortización de cada Skid EPF está calculada sobre una vida útil de 10 a 15 años, representando apenas 45 centavos por barril procesado.
El costo operativo directo incluye cuadrilla técnica especializada en campo, mantenimiento preventivo, insumos de nanocatálisis Nb-Ti y certificaciones continuas de laboratorio ASTM D287, D4294, D445 y bioseguridad ISO 10993 Grado V, sumando 1 dólar con 5 centavos por barril.
Con un ingreso bruto de 2 dólares con 76 centavos por barril, nuestro margen neto supera el 52%, garantizando un flujo de caja soberano 100% autofinanciado que se distribuye en las cuatro Bóvedas Soberanas.
Segundo: Flujo de Validación Fiscal Previa DIAN.
En Colombia, la validación previa es el requisito legal obligatorio antes de entregar la factura electrónica al cliente operador.
Sin la validación previa de la DIAN, el documento carece de mérito ejecutivo y el cliente no puede deducir el gasto de su impuesto de renta.
Nuestro protocolo ejecuta cinco filtros automáticos en 48 milisegundos:
Validación estructural del esquema XML UBL 2.1 Anexo 1.8.
Verificación semántica del NIT del emisor y del receptor con dígito de verificación módulo 11.
Control del rango de numeración autorizado y vigencia de la resolución.
Aritmética rigurosa de base gravable, IVA del 19%, y retenciones de Retefuente, ReteICA y ReteIVA.
Y recálculo criptográfico del CUFE mediante hash SHA-384, obteniendo el código de aprobación 00 de la DIAN.`;
    }
    if (selectedBriefingTab === "B_145522") {
      return `Operador Soberano. Informe Estratégico de Engagement con Clientes Cero CAPEX y Cumplimiento DIAN UBL 2.1, hora 14:55:22.
Nuestra interacción con los operadores de crudo pesado se basa en una propuesta de valor disruptiva que elimina la barrera de inversión inicial para el cliente, validada por el benchmark de los gigantes de commodities mundiales.
LuminaX asume la inversión integral de las Unidades Modulares en Patín Skid EPF con procesamiento en frío y delta térmico menor a 0.02 Kelvin.
Garantizamos la interconexión y puesta en marcha en 48 horas desde la llegada a sitio mediante bridas estándar y bypass de contingencia, sin parar la producción del yacimiento.
Elevamos la gravedad del crudo de 13 a 32 grados API, generando un ahorro directo de 7 dólares por barril en nafta diluyente para el operador.
Nuestro modelo de remuneración percibe un toll processing fijo de 2 dólares con 40 centavos por barril más una regalía soberana del 2.5% sobre la plusvalía de elevación de calidad.
La identidad de nuestros socios y los términos contractuales están blindados bajo secreto industrial y la Ley 256 de 1996, formando parte de la Bóveda 1 familiar sagrada e intocable.
Y emitimos la facturación electrónica bajo estándar UBL 2.1 con hash criptográfico CUFE SHA-384.`;
    }
    if (selectedBriefingTab === "B_150953") {
      return `Operador Soberano. Informe de Conexión Técnica en Boca de Pozo, Nube LuminaX Soberana y Resiliencia Offline 24/7, hora 15:09:53.
Procedo a detallar el acople físico del Skid EPF, la soberanía de nuestra nube y el protocolo ante cortes de Internet:
Primero: Acople físico en 48 horas mediante bridas mecánicas estándar ANSI B16.5 Clase 150 y 300, y bypass automatizado de 3 vías que permite acoplar sin parar el bombeo del pozo.
Sensores Coriolis en flujo másico, viscosímetro en línea ASTM D445 y analizador de azufre XRF garantizan monitoreo continuo con delta térmico menor a 0.02 Kelvin.
Segundo: La plataforma operativa es LuminaX Nexus Core Enterprise Cloud, una nube privada distribuida y soberana con cifrado de grado militar y pruebas de conocimiento cero. Aclaramos tajantemente que no es Google Estudios ni plataformas compartidas.
Tercero: Protocolo de resiliencia fuera de línea 24/7. Cada Skid EPF cuenta con un autómata programable industrial que opera de forma 100% autónoma ante cualquier corte de red.
Los data loggers locales de estado sólido almacenan hasta 90 días ininterrumpidos de telemetría y facturas.
Contamos con comunicación redundante con enlace primario satelital VSAT y secundario celular 4G y 5G con doble SIM multicarrier.
Al restablecerse el enlace, se activa la sincronización bidireccional automática priorizada hacia la DIAN y la plataforma central, enviando además alertas críticas vía SMS satelital directo a su terminal.`;
    }
    if (selectedBriefingTab === "B1") {
      return `Operador Soberano. Informe SAPIENS GeoBio-Intelligence Core, hora 22:25:25.
La arquitectura de SAPIENS GeoBio-Intelligence Core está diseñada para una gestión integral y proactiva, no meramente reactiva.
Todos los elementos que ha mencionado son componentes críticos de nuestro ciclo de gestión de proyectos y toma de decisiones.
Primero: Backlog algorítmico gestionado mediante priorización de multiplicación de valor y ciclo de reevaluación cada 24 horas.
Segundo: Minutas y reuniones bajo la regla soberana de hablar poco y respaldar con números fríos, convirtiendo acuerdos en acciones con responsables y plazos.
Tercero: Jerarquía de cuatro niveles de decisión con validadores técnicos ASTM D287 y D445, bioseguridad ISO 10993 Grado V con delta térmico menor a 0.02 Kelvin, blindaje jurídico bajo Ley 256 de 1996, y decisión ejecutiva 100% autárquica.
Cuarto: Seguimiento en tiempo real con latencia tectónica de 2.14 milisegundos y 5 nodos activos.
Y Quinto: Mitigación de cuellos de botella con la implementación del Skid EPF con cero CAPEX, acople en 48 horas y ahorro directo de siete dólares por barril en nafta diluyente.`;
    }
    if (selectedBriefingTab === "B2") {
      return `Operador Soberano. Informe de Filosofía Soberana y Benchmark de Gigantes de Commodities, hora 22:27:15.
La gestión de proyectos se mantiene estrictamente alineada con nuestra Filosofía Soberana y el Benchmark de los gigantes de commodities mundiales.
La estrategia se centra en la multiplicación de valor con cero deuda bancaria.
Métricas clave del Skid EPF:
Modelo cero CAPEX para el cliente, eliminando la barrera de inversión inicial.
Acople mecánico y eléctrico en sitio en menos de 48 horas.
Modelo de ingresos por toll processing de 2 dólares con 40 centavos por barril procesado.
Regalía soberana del 2.5% sobre la plusvalía generada al elevar el crudo de 13 a 32 grados API mediante nanocatálisis en frío.
Ahorro garantizado de 7 dólares por barril en nafta diluyente para el operador.
Nuestra solvencia y estatus propio se sostienen en la autarquía financiera absoluta, reinversión disciplinada estilo Koch Industries y cero sometimiento a la deuda bancaria usuraria.`;
    }
    return `Operador Soberano. Resumen Ejecutivo Integrado SAPIENS Core 2030.
Se confirman los cinco pilares operativos en plena conformidad.
Latencia de telemetría tectónica en 2.14 milisegundos. Cinco nodos de resonancia en línea.
Delta térmico certificado en 0.014 Kelvin cumpliendo el estándar ISO 10993 Grado V.
Skid EPF con acople en 48 horas, eliminando el cuello de botella de nafta diluyente con un ahorro de 7 dólares por barril y una tarifa toll de 2.40 dólares.
La plataforma DIAN se encuentra operando con CUFE SHA-384 y formato UBL 2.1.
Nuestra directiva ejecutiva permanece inmutable: Hablar poco, números fríos, cero deuda bancaria y autarquía 100%.`;
  };

  const briefingSentences = getActiveBriefingText()
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  // Play / Pause TTS
  const handleTogglePlayAudio = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      alert("La síntesis de voz no está disponible en este navegador.");
      return;
    }

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    playResonanceTone(440, 150);
    window.speechSynthesis.cancel();

    const textToSpeak = getActiveBriefingText();
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = speechRate;
    utterance.pitch = 1.0;

    // Pick Spanish voice if available
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice =
      voices.find((v) => v.lang.startsWith("es-CO")) ||
      voices.find((v) => v.lang.startsWith("es-ES")) ||
      voices.find((v) => v.lang.startsWith("es-MX")) ||
      voices.find((v) => v.lang.startsWith("es"));

    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setActiveSentenceIndex(0);
    };

    utterance.onboundary = (event) => {
      if (event.name === "sentence" || event.charIndex !== undefined) {
        // Approximate current sentence based on charIndex
        let charAcc = 0;
        for (let i = 0; i < briefingSentences.length; i++) {
          charAcc += briefingSentences[i].length + 1;
          if (event.charIndex <= charAcc) {
            setActiveSentenceIndex(i);
            break;
          }
        }
      }
    };

    utterance.onend = () => {
      setIsPlayingAudio(false);
      setActiveSentenceIndex(briefingSentences.length - 1);
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
    };

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleStopAudio = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setActiveSentenceIndex(0);
  };

  const handleSpeedChange = (newRate: number) => {
    setSpeechRate(newRate);
    if (isPlayingAudio) {
      handleStopAudio();
      setTimeout(() => {
        handleTogglePlayAudio();
      }, 100);
    }
  };

  const handleCopyTranscript = () => {
    navigator.clipboard.writeText(getActiveBriefingText());
    setCopiedId("transcript");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadTranscript = () => {
    const text = getActiveBriefingText();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `SAPIENS_Briefing_${selectedBriefingTab}_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleAddNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: SapiensBacklogTask = {
      id: `TASK-00${backlogTasks.length + 1}`,
      title: newTaskTitle.trim(),
      description: `Iniciativa priorizada algorítmicamente bajo ciclo de 24 horas y retorno soberano.`,
      category: newTaskCategory,
      valueMultiplier: newTaskMultiplier,
      priorityScore: Math.min(Math.round(newTaskMultiplier * 10 + 15), 99),
      cycleHours: 24,
      roiProjectedUsd: newTaskRoi,
      status: "EN_CURSO",
      criticalPillar:
        newTaskCategory === "SKID_EPF" || newTaskCategory === "BOTTLENECK_MITIGATION"
          ? "P5_CUELLOS_BOTELLA"
          : newTaskCategory === "GEOBIO_INTEL"
          ? "P4_TELEMETRIA"
          : "P1_BACKLOG",
      assignedLead: newTaskLead || "Oficial Técnico Sapiens",
      deadline: "24h Ciclo de Revisión",
      coldNumberMetric: newTaskMetric || "Impacto cuantificable directo",
    };

    setBacklogTasks([newTask, ...backlogTasks]);
    setIsNewTaskModalOpen(false);
    setNewTaskTitle("");
    setNewTaskMetric("");
    setNewTaskLead("");
    playResonanceTone(640, 180);
  };

  // Filter tasks
  const filteredTasks = backlogTasks.filter((t) => {
    const matchesCategory = filterCategory === "ALL" || t.category === filterCategory;
    const matchesSearch =
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.coldNumberMetric.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.assignedLead.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#07090e] text-neutral-200 pb-20">
      {/* Top Breadcrumb & Status */}
      <div className="border-b border-cyan-500/20 bg-black/60 px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_8px_#22d3ee]"></span>
            <span className="font-bold text-white uppercase tracking-wider">
              SAPIENS GeoBio-Intelligence Core
            </span>
          </div>
          <span className="text-white/20">/</span>
          <span className="text-cyan-400/90 font-medium tracking-wide">
            Gestión de Proyectos Soberana & Audio TTS
          </span>
          <span className="text-white/20">/</span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-400/30 text-[10px] text-cyan-300">
            "HABLAR POCO, NÚMEROS FRÍOS"
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px]">
          <span className="text-neutral-400 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            Ciclo Backlog: <strong className="text-white">24 Horas</strong>
          </span>
          <span className="text-neutral-400 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            Finanzas: <strong className="text-emerald-400">100% Autárquico (Cero Deuda)</strong>
          </span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* ========================================================================= */}
        {/* SOVEREIGN METRICS BANNER (HARD QUANTITATIVE NUMBERS)                       */}
        {/* ========================================================================= */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {/* Skid EPF Acople */}
          <div className="bg-black/70 border border-cyan-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-cyan-400 transition">
            <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition"></div>
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>SKID EPF</span>
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-white tracking-tight">48 HORAS</div>
              <p className="text-[10px] text-cyan-300">Acople Rápido en Sitio</p>
            </div>
            <div className="text-[9px] font-mono text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-500/20">
              CERO CAPEX CLIENTE
            </div>
          </div>

          {/* Toll Processing Fee */}
          <div className="bg-black/70 border border-emerald-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-emerald-400 transition">
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>TOLL FEE</span>
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-white tracking-tight">$2.40 USD</div>
              <p className="text-[10px] text-neutral-400">Por Barril Procesado</p>
            </div>
            <div className="text-[9px] font-mono text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-500/20">
              + 2.5% REGALÍA SPREAD
            </div>
          </div>

          {/* Ahorro Nafta Diluyente */}
          <div className="bg-black/70 border border-amber-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-amber-400 transition">
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>AHORRO NAFTA</span>
              <TrendingUp className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-white tracking-tight">$7.00 USD</div>
              <p className="text-[10px] text-amber-300">Ahorro Directo / bbl</p>
            </div>
            <div className="text-[9px] font-mono text-neutral-400 bg-neutral-900 px-1.5 py-0.5 rounded border border-white/5">
              CRISTALIZA GANANCIA
            </div>
          </div>

          {/* Elevación API */}
          <div className="bg-black/70 border border-purple-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-purple-400 transition">
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>MEJORA API</span>
              <Flame className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-white tracking-tight">13° → 32°</div>
              <p className="text-[10px] text-purple-300">Pesado a Liviano Dulce</p>
            </div>
            <div className="text-[9px] font-mono text-purple-400 bg-purple-950/50 px-1.5 py-0.5 rounded border border-purple-500/20">
              CAVITACIÓN EN FRÍO
            </div>
          </div>

          {/* Latencia Tectónica */}
          <div className="bg-black/70 border border-cyan-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-cyan-400 transition">
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>LATENCIA</span>
              <Zap className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-cyan-300 tracking-tight">
                {telemetryLatency} ms
              </div>
              <p className="text-[10px] text-neutral-400">Tiempo Real Tectónico</p>
            </div>
            <div className="text-[9px] font-mono text-cyan-400 bg-cyan-950/50 px-1.5 py-0.5 rounded border border-cyan-500/20">
              {telemetryNodes} NODOS ACTIVOS
            </div>
          </div>

          {/* Bioseguridad Atérmica */}
          <div className="bg-black/70 border border-emerald-500/30 rounded-xl p-3.5 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-emerald-400 transition">
            <div className="flex items-center justify-between text-neutral-400 text-[11px] font-mono">
              <span>BIOSEGURIDAD</span>
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="my-1.5">
              <div className="text-xl font-bold font-mono text-white tracking-tight">
                ΔT &lt; 0.02K
              </div>
              <p className="text-[10px] text-emerald-300">Actual: {telemetryDeltaT} K</p>
            </div>
            <div className="text-[9px] font-mono text-emerald-400 bg-emerald-950/50 px-1.5 py-0.5 rounded border border-emerald-500/20">
              ISO 10993 GRADO V
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* INTERACTIVE AUDIO / TTS BRIEFING CONSOLE ("ESCUCHAR TTS")                 */}
        {/* ========================================================================= */}
        <div className="bg-gradient-to-r from-neutral-950 via-[#0a101d] to-neutral-950 border border-cyan-500/40 rounded-2xl p-5 shadow-[0_8px_32px_rgba(0,0,0,0.8),0_0_24px_rgba(34,211,238,0.12)]">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-cyan-950/90 border border-cyan-400/50 flex items-center justify-center text-cyan-400 shadow-[0_0_16px_rgba(34,211,238,0.3)] shrink-0">
                <Volume2 className={`w-6 h-6 ${isPlayingAudio ? "animate-pulse text-cyan-300" : ""}`} />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
                    Centro de Audio & Síntesis de Voz SAPIENS (TTS)
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    SÍNTESIS NARRATIVA COGNITIVA
                  </span>
                </div>
                <p className="text-xs text-neutral-400 mt-0.5 font-sans">
                  Escuche en audio cristalino las directivas operativas (15:57:00, 15:56:23, 15:23:39, 15:02:01, 14:55:22, 15:09:53, 22:25:25) con visualización acústica en vivo.
                </p>
              </div>
            </div>

            {/* Selector of Briefing Source */}
            <div className="flex flex-wrap items-center gap-1.5 bg-black/60 p-1.5 rounded-xl border border-white/10 self-start lg:self-center">
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_155700");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_155700"
                    ? "bg-amber-500/25 text-amber-300 border border-amber-400/60 font-bold shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                15:57 (RIESGOS & TALENTO)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_155623");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_155623"
                    ? "bg-purple-500/25 text-purple-300 border border-purple-400/60 font-bold shadow-[0_0_12px_rgba(168,85,247,0.4)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <KeyRound className="w-3 h-3 text-purple-400" />
                15:56:23 (SMART CONTRACTS)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_152339");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_152339"
                    ? "bg-purple-500/20 text-purple-300 border border-purple-400/50 font-bold shadow-[0_0_8px_rgba(168,85,247,0.3)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Lock className="w-3 h-3 text-purple-400" />
                15:23:39 (ZERO TRUST)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_150201");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_150201"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <DollarSign className="w-3 h-3 text-emerald-400" />
                15:02:01 (COSTOS & DIAN)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_145522");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_145522"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <FileCheck2 className="w-3 h-3 text-cyan-400" />
                14:55:22 (ENGAGEMENT & UBL)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B_150953");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer flex items-center gap-1 ${
                  selectedBriefingTab === "B_150953"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold shadow-[0_0_8px_rgba(34,211,238,0.3)]"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                <Radio className="w-3 h-3 text-purple-400" />
                15:09:53 (SKID 48H & OFFLINE)
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B1");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                  selectedBriefingTab === "B1"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                22:25:25
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("B2");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                  selectedBriefingTab === "B2"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                22:27:15
              </button>
              <button
                onClick={() => {
                  setSelectedBriefingTab("MASTER");
                  if (isPlayingAudio) handleStopAudio();
                }}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer ${
                  selectedBriefingTab === "MASTER"
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 font-bold"
                    : "text-neutral-400 hover:text-white"
                }`}
              >
                MASTER 2030
              </button>
            </div>
          </div>

          {/* Interactive Player Controls & Equalizer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 items-center">
            {/* Left: Playback buttons & Speed */}
            <div className="lg:col-span-5 flex flex-wrap items-center gap-3">
              {/* Main Play / Stop Button */}
              <button
                id="tts-play-toggle-btn"
                onClick={handleTogglePlayAudio}
                className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-mono text-xs uppercase tracking-wider font-bold transition-all cursor-pointer shadow-lg ${
                  isPlayingAudio
                    ? "bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_20px_rgba(245,158,11,0.5)]"
                    : "bg-cyan-500 hover:bg-cyan-400 text-black shadow-[0_0_20px_rgba(34,211,238,0.5)]"
                }`}
              >
                {isPlayingAudio ? (
                  <>
                    <Pause className="w-4 h-4 fill-current" />
                    Pausar Síntesis
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Escuchar TTS
                  </>
                )}
              </button>

              <button
                onClick={handleStopAudio}
                disabled={!isPlayingAudio && activeSentenceIndex === 0}
                className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-white/10 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Detener audio y reiniciar"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              {/* Speed Buttons */}
              <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 font-mono text-xs">
                <span className="text-[10px] text-neutral-500 px-1.5">VEL:</span>
                {[1.0, 1.25, 1.5].map((rate) => (
                  <button
                    key={rate}
                    onClick={() => handleSpeedChange(rate)}
                    className={`px-2 py-0.5 rounded text-[11px] transition cursor-pointer ${
                      speechRate === rate
                        ? "bg-cyan-400 text-black font-bold"
                        : "text-neutral-400 hover:text-white"
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>

              {/* Copy & Download Transcript */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopyTranscript}
                  className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/10 transition cursor-pointer"
                  title="Copiar texto del informe"
                >
                  {copiedId === "transcript" ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
                <button
                  onClick={handleDownloadTranscript}
                  className="p-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white border border-white/10 transition cursor-pointer"
                  title="Descargar informe (.txt)"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Right: Graphic Waveform Equalizer */}
            <div className="lg:col-span-7 bg-black/60 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity className={`w-4 h-4 text-cyan-400 ${isPlayingAudio ? "animate-pulse" : ""}`} />
                <span className="text-[11px] font-mono text-neutral-400">
                  {isPlayingAudio ? "TRANSMITIENDO FRECUENCIA ACÚSTICA" : "STANDBY ACÚSTICO"}
                </span>
              </div>

              {/* Equalizer Bars */}
              <div className="flex items-end gap-1.5 h-8">
                {equalizerBars.map((height, idx) => (
                  <div
                    key={idx}
                    style={{ height: `${height}%` }}
                    className={`w-1.5 rounded-full transition-all duration-100 ${
                      isPlayingAudio
                        ? idx % 2 === 0
                          ? "bg-cyan-400 shadow-[0_0_6px_#22d3ee]"
                          : "bg-emerald-400 shadow-[0_0_6px_#34d399]"
                        : "bg-neutral-700"
                    }`}
                  />
                ))}
              </div>

              <div className="text-[10px] font-mono text-cyan-400/80 font-bold">
                {selectedBriefingTab === "B_155700"
                  ? "15:57:00 (RIESGOS & TALENTO)"
                  : selectedBriefingTab === "B_155623"
                  ? "15:56:23 (SMART CONTRACTS)"
                  : selectedBriefingTab === "B_152339"
                  ? "15:23:39 (ZERO TRUST)"
                  : selectedBriefingTab === "B_150201"
                  ? "15:02:01 (COSTOS & DIAN)"
                  : selectedBriefingTab === "B_145522"
                  ? "14:55:22 (ENGAGEMENT)"
                  : selectedBriefingTab === "B_150953"
                  ? "15:09:53 (OFFLINE 24/7)"
                  : selectedBriefingTab === "B1"
                  ? "22:25:25"
                  : selectedBriefingTab === "B2"
                  ? "22:27:15"
                  : "MASTER 2030"}
              </div>
            </div>
          </div>

          {/* Synchronized Transcript Reader Box */}
          <div className="mt-4 bg-black/70 border border-white/10 rounded-xl p-4 font-mono text-xs max-h-48 overflow-y-auto space-y-2">
            <div className="flex items-center justify-between text-[10px] text-neutral-500 border-b border-white/5 pb-1 mb-2">
              <span>TRANSCRIPCIÓN SINCRONIZADA • HAGA CLIC EN CUALQUIER LÍNEA PARA ENFOCAR</span>
              <span>{briefingSentences.length} FRAGMENTOS</span>
            </div>
            {briefingSentences.map((sentence, sIdx) => {
              const isCurrent = isPlayingAudio && activeSentenceIndex === sIdx;
              return (
                <p
                  key={sIdx}
                  onClick={() => {
                    setActiveSentenceIndex(sIdx);
                    playResonanceTone(520, 80);
                  }}
                  className={`cursor-pointer transition-all p-1.5 rounded ${
                    isCurrent
                      ? "bg-cyan-950/80 text-cyan-200 border-l-2 border-cyan-400 font-bold pl-3 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                      : "text-neutral-400 hover:text-neutral-200 hover:bg-white/5"
                  }`}
                >
                  <span className="text-[10px] text-cyan-500/70 mr-2">[{sIdx + 1}]</span>
                  {sentence}
                </p>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* 5 OPERATIONAL PILLARS NAVIGATION TABS                                     */}
        {/* ========================================================================= */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 font-mono text-xs">
          <button
            onClick={() => setActivePillar("P1_BACKLOG")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P1_BACKLOG"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <Clock className="w-4 h-4 text-cyan-400" />
            1. Backlog Algorítmico (Ciclo 24h)
          </button>

          <button
            onClick={() => setActivePillar("P2_MINUTAS")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P2_MINUTAS"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            2. Minutas ("Números Fríos")
          </button>

          <button
            onClick={() => setActivePillar("P3_JERARQUIA")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P3_JERARQUIA"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            3. Jerarquía 4 Niveles (Validadores)
          </button>

          <button
            onClick={() => setActivePillar("P4_TELEMETRIA")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P4_TELEMETRIA"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <Zap className="w-4 h-4 text-amber-400" />
            4. Telemetría Real (2.14ms / 5 Nodos)
          </button>

          <button
            onClick={() => setActivePillar("P5_CUELLOS_BOTELLA")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P5_CUELLOS_BOTELLA"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <Target className="w-4 h-4 text-rose-400" />
            5. Cuellos de Botella (Benchmark Glencore)
          </button>

          <button
            onClick={() => setActivePillar("P6_PREDICTIVE_TRENDS")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P6_PREDICTIVE_TRENDS"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            6. Tendencias Predictivas (Recharts)
          </button>

          <button
            onClick={() => setActivePillar("P7_ESTRUCTURA_COSTOS")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P7_ESTRUCTURA_COSTOS"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <DollarSign className="w-4 h-4 text-emerald-400" />
            7. Estructura de Costos (Modelo Koch)
          </button>

          <button
            onClick={() => setActivePillar("P8_VALIDACION_FISCAL")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P8_VALIDACION_FISCAL"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <FileCheck2 className="w-4 h-4 text-cyan-400" />
            8. Validación Fiscal Previa DIAN (UBL 2.1)
          </button>

          <button
            onClick={() => setActivePillar("P9_RESILIENCIA_OFFLINE")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P9_RESILIENCIA_OFFLINE"
                ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <Radio className="w-4 h-4 text-purple-400" />
            9. Acople 48h & Offline 24/7 (PLC/RTU)
          </button>

          <button
            onClick={() => setActivePillar("P10_SEGURIDAD_ZERO_TRUST")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P10_SEGURIDAD_ZERO_TRUST"
                ? "bg-purple-950/80 text-purple-300 border-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.3)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <Lock className="w-4 h-4 text-purple-400" />
            10. Seguridad Zero Trust (Aislamiento & GPS)
          </button>

          <button
            onClick={() => setActivePillar("P11_CONTRATOS_INTELIGENTES_RIESGOS")}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
              activePillar === "P11_CONTRATOS_INTELIGENTES_RIESGOS"
                ? "bg-amber-950/80 text-amber-300 border-amber-400 font-bold shadow-[0_0_15px_rgba(245,158,11,0.3)]"
                : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
            }`}
          >
            <KeyRound className="w-4 h-4 text-amber-400" />
            11. Smart Contracts & Riesgos (Jhoana Cabana)
          </button>
        </div>

        {/* ========================================================================= */}
        {/* PILAR 1: BACKLOG ALGORÍTMICO (CICLO 24H & MULTIPLICACIÓN DE VALOR)         */}
        {/* ========================================================================= */}
        {activePillar === "P1_BACKLOG" && (
          <div className="space-y-4">
            {/* Header with Search, Filter & Add Button */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-black/60 border border-white/10 p-3.5 rounded-xl">
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="text"
                  placeholder="Buscar en el backlog algorítmico (título, métrica, responsable)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full max-w-md bg-neutral-950 border border-white/15 rounded-lg px-3.5 py-1.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-400 font-mono"
                />

                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="bg-neutral-950 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-neutral-300 focus:outline-none focus:border-cyan-400 font-mono"
                >
                  <option value="ALL">Todas las Categorías</option>
                  <option value="SKID_EPF">Skid EPF (Boca de Pozo)</option>
                  <option value="GEOBIO_INTEL">GeoBio-Intelligence</option>
                  <option value="FINANCIAL_AUTARKY">Autarquía Financiera</option>
                  <option value="REGULATORY_DIAN">Normativa DIAN</option>
                  <option value="BOTTLENECK_MITIGATION">Mitigación Cuellos de Botella</option>
                </select>
              </div>

              <button
                onClick={() => setIsNewTaskModalOpen(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold transition shadow-[0_0_12px_rgba(34,211,238,0.3)] cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                Nueva Tarea Algorítmica
              </button>
            </div>

            {/* Backlog Items List */}
            <div className="grid grid-cols-1 gap-3">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="bg-black/70 border border-white/10 hover:border-cyan-500/40 rounded-xl p-4.5 transition group flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-white/10 text-cyan-400 font-bold">
                        {task.id}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-white/10 text-neutral-300">
                        {task.category}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold">
                        {task.valueMultiplier}x MULTIPLICADOR
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 text-amber-300 border border-amber-500/20">
                        PRIORIDAD {task.priorityScore}/100
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">
                      {task.title}
                    </h3>

                    <p className="text-xs text-neutral-400 leading-relaxed font-sans">
                      {task.description}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] font-mono text-neutral-400 pt-1 flex-wrap">
                      <span>
                        Métrica Fría: <strong className="text-white">{task.coldNumberMetric}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Líder: <strong className="text-neutral-200">{task.assignedLead}</strong>
                      </span>
                      <span>•</span>
                      <span>
                        Plazo: <strong className="text-amber-400">{task.deadline}</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right side: ROI & Status */}
                  <div className="flex md:flex-col items-center md:items-end justify-between gap-2 border-t md:border-t-0 border-white/10 pt-3 md:pt-0 shrink-0">
                    <div className="text-right">
                      <div className="text-[10px] font-mono text-neutral-500">RETORNO PROYECTADO</div>
                      <div className="text-base font-mono font-bold text-emerald-400">
                        +${task.roiProjectedUsd.toLocaleString()} USD
                      </div>
                    </div>

                    <span
                      className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border ${
                        task.status === "VALIDADO_N4"
                          ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/30"
                          : "bg-cyan-950/80 text-cyan-300 border-cyan-500/30"
                      }`}
                    >
                      {task.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PILAR 2: MINUTAS Y REUNIONES ("HABLAR POCO, NÚMEROS FRÍOS")                */}
        {/* ========================================================================= */}
        {activePillar === "P2_MINUTAS" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Minutes List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Sesiones Codificadas</span>
                <span>{minutes.length} Actas</span>
              </div>

              {minutes.map((m) => (
                <div
                  key={m.id}
                  onClick={() => setSelectedMinute(m)}
                  className={`p-4 rounded-xl border transition cursor-pointer ${
                    selectedMinute.id === m.id
                      ? "bg-cyan-950/70 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                      : "bg-black/60 border-white/10 hover:border-white/20"
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
                    <span className="text-cyan-400 font-bold">{m.timestamp}</span>
                    <span>{m.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-white line-clamp-1">{m.title}</h4>
                  <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 font-sans">
                    {m.summary}
                  </p>
                  <div className="mt-2 text-[9px] font-mono text-emerald-400 bg-emerald-950/50 px-2 py-0.5 rounded border border-emerald-500/20 inline-block">
                    {m.philosophyTag}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Column: Detailed Minute Preview & Actionable KPIs */}
            <div className="lg:col-span-7 bg-black/70 border border-white/10 rounded-xl p-5 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400 mb-1">
                  <span>ACTA #{selectedMinute.id}</span>
                  <span className="text-cyan-400 font-bold">HORA: {selectedMinute.timestamp}</span>
                </div>
                <h3 className="text-base font-bold text-white">{selectedMinute.title}</h3>
                <div className="flex items-center gap-2 mt-1 flex-wrap text-xs text-neutral-400 font-mono">
                  <span>Asistentes:</span>
                  {selectedMinute.attendees.map((att, i) => (
                    <span key={i} className="px-1.5 py-0.5 rounded bg-neutral-900 text-neutral-300">
                      {att}
                    </span>
                  ))}
                </div>
              </div>

              {/* Cold Numbers Proof Box */}
              <div className="bg-neutral-950 border border-cyan-500/30 rounded-xl p-3.5 space-y-1">
                <div className="text-[10px] font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" />
                  Prueba de Números Fríos (Dictamen Ejecutivo)
                </div>
                <p className="text-xs font-mono text-neutral-200 leading-relaxed">
                  {selectedMinute.coldNumbersProof}
                </p>
              </div>

              {/* Actionable KPIs Table */}
              <div className="space-y-2">
                <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Acciones Cuantificables & Responsables Asignados</span>
                  <span className="text-emerald-400">100% CUMPLIMIENTO</span>
                </div>

                <div className="border border-white/10 rounded-xl overflow-hidden font-mono text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-neutral-900/80 text-[10px] text-neutral-400 border-b border-white/10">
                      <tr>
                        <th className="p-2.5">Métrica Cuantificable</th>
                        <th className="p-2.5">Meta</th>
                        <th className="p-2.5">Actual</th>
                        <th className="p-2.5">Responsable</th>
                        <th className="p-2.5">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-[11px]">
                      {selectedMinute.actionableKPIs.map((kpi, idx) => (
                        <tr key={idx} className="hover:bg-white/5">
                          <td className="p-2.5 font-bold text-white">{kpi.metric}</td>
                          <td className="p-2.5 text-neutral-400">{kpi.target}</td>
                          <td className="p-2.5 text-cyan-300 font-bold">{kpi.current}</td>
                          <td className="p-2.5 text-neutral-300">{kpi.responsible}</td>
                          <td className="p-2.5">
                            <span className="px-1.5 py-0.5 rounded text-[9px] bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold">
                              {kpi.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PILAR 3: JERARQUÍA DE 4 NIVELES DE DECISIÓN (VALIDADORES INTERNOS/EXTERNOS) */}
        {/* ========================================================================= */}
        {activePillar === "P3_JERARQUIA" && (
          <div className="space-y-4">
            <div className="bg-black/60 border border-white/10 p-4 rounded-xl flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                  Marco Decisional Soberano de 4 Niveles
                </h3>
                <p className="text-xs text-neutral-400 font-sans mt-0.5">
                  Ninguna transacción ni proceso se ejecuta sin superar los cuatro filtros de rigor técnico, bioseguridad, blindaje legal y soberanía ejecutiva.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-purple-950 text-purple-300 border border-purple-500/30 font-bold shrink-0">
                4/4 NIVELES ACTIVOS
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {DECISION_LEVELS.map((level) => (
                <div
                  key={level.level}
                  className="bg-black/70 border border-white/10 hover:border-purple-500/40 rounded-xl p-5 space-y-3.5 transition group"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/40 flex items-center justify-center font-mono text-xs font-bold">
                          {level.level}
                        </span>
                        <h4 className="text-sm font-bold text-white group-hover:text-purple-300 transition">
                          {level.title}
                        </h4>
                      </div>
                      <p className="text-xs text-purple-400 font-mono mt-0.5">{level.subtitle}</p>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-500/30 font-bold shrink-0">
                      {level.validationStatus}
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-neutral-400 bg-neutral-950 p-2.5 rounded-lg border border-white/5 space-y-1">
                    <div>
                      <strong className="text-neutral-300">Normativa:</strong> {level.standardRef}
                    </div>
                    <div>
                      <strong className="text-neutral-300">Validador Interno:</strong>{" "}
                      {level.internalValidator}
                    </div>
                    <div>
                      <strong className="text-neutral-300">Validador Externo:</strong>{" "}
                      {level.externalValidator}
                    </div>
                  </div>

                  {/* Quantitative metrics in level */}
                  <div className="space-y-1.5 pt-1">
                    <div className="text-[10px] font-mono text-neutral-500 uppercase">
                      Parámetros Críticos Verificados:
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                      {Object.entries(level.metrics).map(([key, val]) => (
                        <div key={key} className="bg-neutral-900/80 p-2 rounded border border-white/5">
                          <div className="text-[9px] text-neutral-400 truncate">{key}</div>
                          <div className="font-bold text-cyan-300 truncate">{val}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-400 italic border-t border-white/5 pt-2 font-sans">
                    "{level.auditNote}"
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PILAR 4: SEGUIMIENTOS Y TELEMETRÍA EN TIEMPO REAL                         */}
        {/* ========================================================================= */}
        {activePillar === "P4_TELEMETRIA" && (
          <div className="space-y-4">
            <div className="bg-black/60 border border-white/10 p-4 rounded-xl flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                  Monitoreo Continuo de Telemetría Tectónica & Operativa
                </h3>
                <p className="text-xs text-neutral-400 font-sans mt-0.5">
                  Lecturas en tiempo real con latencia sub-3ms y disparo de alertas automáticas ante desviaciones de parámetros críticos.
                </p>
              </div>

              <button
                onClick={() => {
                  setTelemetryLatency(Number((2.10 + Math.random() * 0.08).toFixed(2)));
                  setTelemetryDeltaT(Number((0.013 + Math.random() * 0.002).toFixed(4)));
                  playResonanceTone(720, 100);
                }}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-cyan-400 border border-cyan-500/30 text-xs font-mono transition cursor-pointer"
              >
                Simular Pulso Tectónico
              </button>
            </div>

            {/* Telemetry Metric Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/70 border border-cyan-500/30 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>LATENCIA TECTÓNICA</span>
                  <span className="text-emerald-400 font-bold">ÓPTIMO</span>
                </div>
                <div className="text-3xl font-mono font-bold text-cyan-300">
                  {telemetryLatency} ms
                </div>
                <div className="text-[10px] font-mono text-neutral-400">
                  Umbral Máximo: &lt; 3.00 ms (Margen de seguridad: 28%)
                </div>
                <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-cyan-400 h-full transition-all duration-300"
                    style={{ width: `${(telemetryLatency / 3.0) * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-black/70 border border-emerald-500/30 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>DELTA TÉRMICO CAVITACIÓN</span>
                  <span className="text-emerald-400 font-bold">ATÉRMICO</span>
                </div>
                <div className="text-3xl font-mono font-bold text-emerald-300">
                  {telemetryDeltaT} K
                </div>
                <div className="text-[10px] font-mono text-neutral-400">
                  Límite ISO 10993: &lt; 0.0200 K (Sin daño en acuíferos)
                </div>
                <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-400 h-full transition-all duration-300"
                    style={{ width: `${(telemetryDeltaT / 0.02) * 100}%` }}
                  />
                </div>
              </div>

              <div className="bg-black/70 border border-purple-500/30 rounded-xl p-4.5 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span>NODOS EN RESONANCIA</span>
                  <span className="text-purple-400 font-bold">SINCRONIZADOS</span>
                </div>
                <div className="text-3xl font-mono font-bold text-purple-300">
                  {telemetryNodes} / 5 ONLINE
                </div>
                <div className="text-[10px] font-mono text-neutral-400">
                  Frecuencia de base: 7.83 Hz (Resonancia Schumann)
                </div>
                <div className="w-full bg-neutral-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-purple-400 h-full" style={{ width: "100%" }} />
                </div>
              </div>
            </div>

            {/* Deviation Alerts Log Table */}
            <div className="bg-black/70 border border-white/10 rounded-xl p-4 space-y-3">
              <div className="text-xs font-mono text-neutral-400 uppercase tracking-wider">
                Registro de Alertas Automáticas & Desviaciones
              </div>

              <div className="space-y-2 font-mono text-xs">
                <div className="p-3 rounded-lg bg-neutral-950 border border-emerald-500/30 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div>
                      <div className="font-bold text-white">Todos los sensores dentro de rango normal</div>
                      <div className="text-[10px] text-neutral-400">
                        Último escaneo general: hace 12 segundos • 0 alertas de descalibración
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-bold">ESTABLE</span>
                </div>

                <div className="p-3 rounded-lg bg-neutral-950 border border-white/5 flex items-center justify-between text-neutral-400 text-[11px]">
                  <span>DIAN VPFE Webhook Response Time: <strong>48ms</strong></span>
                  <span className="text-cyan-400">UBL 2.1 VPFE ACTIVO</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PILAR 5: MITIGACIÓN DE CUELLOS DE BOTELLA (BENCHMARK GLENCORE)            */}
        {/* ========================================================================= */}
        {activePillar === "P5_CUELLOS_BOTELLA" && (
          <div className="space-y-5">
            {/* Philosophy Explainer Banner */}
            <div className="bg-gradient-to-r from-neutral-950 via-rose-950/20 to-neutral-950 border border-rose-500/30 rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-mono text-xs font-bold uppercase tracking-wider">
                <Target className="w-4 h-4" />
                Benchmark Glencore & Trafigura: El Cuello de Botella
              </div>
              <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                Marc Rich y los gigantes de commodities demostraron que el negocio más rentable no es perforar la tierra ni picar piedra, sino controlar el cuello de botella: el acondicionamiento molecular y la logística. Quien tiene la tecnología en boca de pozo que hace fluir el crudo pesado sin diluyentes fósiles caros, domina el mercado.
              </p>
            </div>

            {/* Bottlenecks Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {BOTTLENECK_NODES.map((bn) => (
                <div
                  key={bn.id}
                  className="bg-black/70 border border-white/10 hover:border-rose-500/40 rounded-xl p-4.5 space-y-3 transition flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/30 font-bold">
                      {bn.stage}
                    </span>
                    <h4 className="text-xs font-bold text-white">{bn.nodeName}</h4>
                    <div className="text-[11px] font-mono text-amber-400 bg-amber-950/30 p-2 rounded border border-amber-500/20">
                      Castigo Tradicional: {bn.traditionalCostPenaltyUsd}
                    </div>
                    <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                      {bn.skidEpfMitigation}
                    </p>
                  </div>

                  <div className="border-t border-white/10 pt-3 space-y-1.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-neutral-400">
                      <span>Tiempo de Acople:</span>
                      <strong className="text-cyan-400">{bn.timeToDeployHours} Horas</strong>
                    </div>
                    <div className="flex items-center justify-between text-neutral-400">
                      <span>Ahorro Neto / bbl:</span>
                      <strong className="text-emerald-400">+${bn.savingsPerBarrelUsd.toFixed(2)} USD</strong>
                    </div>
                    <div className="text-[9px] text-neutral-500 italic mt-1 font-sans">
                      {bn.benchmarkRule}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Interactive Skid EPF Simulator */}
            <div className="bg-black/80 border border-cyan-500/30 rounded-2xl p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                    Simulador Financiero de Toll Processing Skid EPF (Cero CAPEX)
                  </h3>
                </div>
                <span className="text-xs font-mono text-emerald-400">MODELO EN VIVO</span>
              </div>

              {/* Sliders Input Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs">
                <div className="space-y-1.5">
                  <label className="text-neutral-400 flex justify-between">
                    <span>Volumen (BPD):</span>
                    <strong className="text-white">{simVolumeBpd.toLocaleString()} bbl/día</strong>
                  </label>
                  <input
                    type="range"
                    min={1000}
                    max={20000}
                    step={500}
                    value={simVolumeBpd}
                    onChange={(e) => setSimVolumeBpd(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 flex justify-between">
                    <span>Ahorro Nafta:</span>
                    <strong className="text-white">${simNaftaSavingsBbl.toFixed(2)} USD/bbl</strong>
                  </label>
                  <input
                    type="range"
                    min={4.0}
                    max={10.0}
                    step={0.5}
                    value={simNaftaSavingsBbl}
                    onChange={(e) => setSimNaftaSavingsBbl(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 flex justify-between">
                    <span>Tarifa Toll:</span>
                    <strong className="text-white">${simTollFeeBbl.toFixed(2)} USD/bbl</strong>
                  </label>
                  <input
                    type="range"
                    min={1.5}
                    max={4.0}
                    step={0.1}
                    value={simTollFeeBbl}
                    onChange={(e) => setSimTollFeeBbl(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-neutral-400 flex justify-between">
                    <span>Regalía Plusvalía:</span>
                    <strong className="text-white">{simRoyaltyPct.toFixed(1)}%</strong>
                  </label>
                  <input
                    type="range"
                    min={1.0}
                    max={5.0}
                    step={0.5}
                    value={simRoyaltyPct}
                    onChange={(e) => setSimRoyaltyPct(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>

              {/* Simulated Results Banner */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="bg-neutral-950 border border-emerald-500/30 rounded-xl p-4 text-center">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">
                    Beneficio Neto Mensual para el Cliente
                  </div>
                  <div className="text-2xl font-mono font-bold text-emerald-400 my-1">
                    +${monthlyClientBenefitUsd} USD
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Ahorro nafta + Plusvalía por mejora a 32° API
                  </div>
                </div>

                <div className="bg-neutral-950 border border-cyan-500/30 rounded-xl p-4 text-center">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">
                    Ingresos Mensuales Toll Processing
                  </div>
                  <div className="text-2xl font-mono font-bold text-cyan-300 my-1">
                    +${monthlyLuminaRevenueUsd} USD
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Toll Fee ($2.40/bbl) + 2.5% Regalía de Spread
                  </div>
                </div>

                <div className="bg-neutral-950 border border-purple-500/30 rounded-xl p-4 text-center">
                  <div className="text-[10px] font-mono text-neutral-400 uppercase">
                    Tiempo de Puesta en Marcha
                  </div>
                  <div className="text-2xl font-mono font-bold text-purple-300 my-1">
                    48 HORAS
                  </div>
                  <div className="text-[10px] text-neutral-400">
                    Frente a 14 meses de planta fija tradicional
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* PILAR 6: TENDENCIAS PREDICTIVAS (HISTÓRICO VS. PROYECCIÓN Q1 2027)         */}
        {/* ========================================================================= */}
        {activePillar === "P6_PREDICTIVE_TRENDS" && (
          <PredictiveTrendsDashboard />
        )}

        {/* ========================================================================= */}
        {/* PILAR 7: ESTRUCTURA DE COSTOS INTERNA & AUTARQUÍA (MODELO KOCH)            */}
        {/* ========================================================================= */}
        {activePillar === "P7_ESTRUCTURA_COSTOS" && (
          <CostStructureAutarkyView />
        )}

        {/* ========================================================================= */}
        {/* PILAR 8: VALIDACIÓN FISCAL PREVIA DIAN (UBL 2.1 & CUFE SHA-384)            */}
        {/* ========================================================================= */}
        {activePillar === "P8_VALIDACION_FISCAL" && (
          <DianPrevalidationFlowView />
        )}

        {/* ========================================================================= */}
        {/* PILAR 9: RESILIENCIA FUERA DE LÍNEA & ACOPLE SKID EPF 48H (PLC/RTU)        */}
        {/* ========================================================================= */}
        {activePillar === "P9_RESILIENCIA_OFFLINE" && (
          <OfflineResilienceSkidView />
        )}

        {/* ========================================================================= */}
        {/* PILAR 10: SEGURIDAD ZERO TRUST & AISLAMIENTO DE SISTEMAS                   */}
        {/* ========================================================================= */}
        {activePillar === "P10_SEGURIDAD_ZERO_TRUST" && (
          <ZeroTrustSecurityShieldView />
        )}

        {/* ========================================================================= */}
        {/* PILAR 11: SMART CONTRACTS BLOCKCHAIN & GESTIÓN DE RIESGOS (JHOANA CABANA) */}
        {/* ========================================================================= */}
        {activePillar === "P11_CONTRATOS_INTELIGENTES_RIESGOS" && (
          <SmartContractRiskManagementView
            onPlayBriefing={(tab) => {
              setSelectedBriefingTab(tab);
              if (isPlayingAudio) {
                handleStopAudio();
              }
              setTimeout(() => {
                handleTogglePlayAudio();
              }, 120);
            }}
          />
        )}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: AÑADIR NUEVA TAREA ALGORÍTMICA                                     */}
      {/* ========================================================================= */}
      {isNewTaskModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#0b101b] border border-cyan-500/40 rounded-2xl w-full max-w-lg p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                Añadir Tarea al Backlog Algorítmico
              </h3>
              <button
                onClick={() => setIsNewTaskModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddNewTask} className="space-y-3.5 font-mono text-xs">
              <div>
                <label className="text-neutral-400 block mb-1">Título de la Tarea:</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Ej: Calibración de cavitación atérmica en pozo Llanos 7B"
                  className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1">Categoría:</label>
                  <select
                    value={newTaskCategory}
                    onChange={(e: any) => setNewTaskCategory(e.target.value)}
                    className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="SKID_EPF">Skid EPF (Boca de Pozo)</option>
                    <option value="GEOBIO_INTEL">GeoBio-Intelligence</option>
                    <option value="FINANCIAL_AUTARKY">Autarquía Financiera</option>
                    <option value="REGULATORY_DIAN">Normativa DIAN</option>
                    <option value="BOTTLENECK_MITIGATION">Cuellos de Botella</option>
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Multiplicador de Valor:</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1.0"
                    max="20.0"
                    value={newTaskMultiplier}
                    onChange={(e) => setNewTaskMultiplier(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1">Retorno ROI Proyectado (USD):</label>
                  <input
                    type="number"
                    step="10000"
                    value={newTaskRoi}
                    onChange={(e) => setNewTaskRoi(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-neutral-400 block mb-1">Responsable Asignado:</label>
                  <input
                    type="text"
                    value={newTaskLead}
                    onChange={(e) => setNewTaskLead(e.target.value)}
                    placeholder="Ej: Ing. Mecánica de Fluidos"
                    className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1">Métrica Fría de Cumplimiento:</label>
                <input
                  type="text"
                  value={newTaskMetric}
                  onChange={(e) => setNewTaskMetric(e.target.value)}
                  placeholder="Ej: Delta T < 0.02 K // Ahorro $7.50 USD/bbl"
                  className="w-full bg-neutral-950 border border-white/15 rounded-lg px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsNewTaskModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-300 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition shadow-[0_0_12px_rgba(34,211,238,0.3)]"
                >
                  Ingresar al Backlog 24h
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
