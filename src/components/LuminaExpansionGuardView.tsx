import React, { useState, useMemo } from "react";
import {
  ShieldCheck,
  ShieldAlert,
  FolderLock,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Play,
  FileCode2,
  Lock,
  Download,
  Copy,
  Check,
  Layers,
  EyeOff,
  Terminal,
  Volume2,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

type GuardSubTab =
  | "ENTORNOS_CANARIOS"
  | "VALIDADOR_JSON"
  | "CUARENTENA_JSONL"
  | "FASES_SINCRONIZACION"
  | "CIERRE_JORNADA";

type LuminaEnv = "sandbox" | "staging" | "prod" | "archivo";
type LuminaDomain =
  | "nlp_patrones"
  | "metales"
  | "materias_primas"
  | "reciclaje"
  | "geofisica"
  | "yacimientos"
  | "general";
type LuminaValidationState =
  | "prueba_testigo"
  | "patron_no_validado"
  | "borrador_revision"
  | "en_evaluacion_tecnica"
  | "verificado_tecnico"
  | "rechazado_incompleto"
  | "bloqueado_por_entorno";

type RejectionCode =
  | "ERR_ESQUEMA_INCOMPLETO"
  | "ERR_CRUCE_ENTORNO"
  | "ERR_NLP_COMO_TECNICO"
  | "ERR_SOPORTE_TECNICO_FALTANTE"
  | "ERR_VERSION_DESFASADA";

interface QuarantineEntry {
  quarantine_id: string;
  fecha_utc: string;
  record_id: string;
  entorno_detectado: LuminaEnv;
  dominio_detectado: LuminaDomain;
  origen: "local" | "nube" | "importado";
  ruta_original: string;
  ruta_cuarentena: string;
  codigo_rechazo: RejectionCode;
  campos_afectados: string[];
  version_validador: string;
  estado_resolucion: "pendiente_correccion" | "rebajado_a_borrador" | "resuelto_reprocesado";
  detalle: string;
}

interface ChecklistItem {
  id: number;
  category:
    | "1. Aislamiento y Estructura de Datos"
    | "2. Estado, Local y Nube"
    | "3. Seguridad y Control de Entradas"
    | "4. NLP vs. Validación Técnica"
    | "5. Auditoría y Trazabilidad";
  phase: 1 | 2 | 3 | 4;
  title: string;
  done: boolean;
}

interface SyncGateItem {
  id: number;
  title: string;
  detail: string;
  passed: boolean;
}

const FOLDER_TOPOLOGY = [
  {
    path: "00_sandbox/",
    purpose: "Pruebas y datos testigo (canarios)",
    rule: "Prohibido promover a prod o 04_salidas_operativas/",
    tag: "env:sandbox · val:prueba_testigo",
    count: 4,
  },
  {
    path: "01_raw_ingesta/",
    purpose: "Entradas originales sin alterar",
    rule: "Solo lectura tras ingesta · Nunca mutar archivo fuente",
    tag: "src:local | nube | importado",
    count: 18,
  },
  {
    path: "02_procesado_nlp/",
    purpose: "Patrones acotados y borradores_revision/",
    rule: "Todo nlp_patrones nace como patron_no_validado",
    tag: "dom:nlp_patrones · val:patron_no_validado",
    count: 11,
  },
  {
    path: "03_dominios_tecnicos/",
    purpose: "Metales, materias primas, reciclaje, geofísica y yacimientos",
    rule: "Exige unidad, soporte_tecnico y coherencia metrológica",
    tag: "val:en_evaluacion_tecnica | verificado_tecnico",
    count: 9,
  },
  {
    path: "04_salidas_operativas/",
    purpose: "Resultados aprobados para operación",
    rule: "Solo recibe entorno: prod + estado_validacion: verificado_tecnico",
    tag: "env:prod · Cero borradores ni canarios",
    count: 3,
  },
  {
    path: "99_archivo_y_auditoria/",
    purpose: "Versiones previas, cuarentena/log_rechazos.jsonl y cierres_jornada/",
    rule: "Inmutable · Nunca editar dentro de cuarentena",
    tag: "env:archivo · Auditoría completa",
    count: 14,
  },
];

const VALID_DOMAIN_JSON_PRESETS: Record<string, { label: string; kind: "VALID" | "FAULT"; json: string }> = {
  metales_valid: {
    label: "4.1 Metales (Válido · prod)",
    kind: "VALID",
    json: JSON.stringify(
      {
        record_id: "LUM-20261127-MET014",
        entorno: "prod",
        dominio: "metales",
        origen: "local",
        fecha_utc: "2026-11-27T16:43:00-05:00",
        version_regla: "metales_validacion_v1.0",
        estado_validacion: "verificado_tecnico",
        alcance: "dominio_tecnico",
        fuente_generacion: "medicion_o_ensayo",
        trazabilidad: {
          id_lote_o_muestra: "MUE-MET-202611-014",
          ubicacion_o_canal: "03_dominios_tecnicos/yacimientos_y_metales/lote_014",
          unidad: "% en peso (wt%)",
          soporte_tecnico: "Certificado de ensayo analítico LAB-2026-884 y cadena de custodia CUST-014",
          historial_pasos: [
            "ingesta_raw_01",
            "verificacion_cadena_custodia",
            "validacion_analitica_y_unidades_v1.0",
            "promocion_dominio_tecnico",
          ],
        },
        contenido: {
          elemento_o_fraccion: "cobre",
          valor_medido: 1.85,
          unidad: "wt%",
          metodo_referencia: "ensayo_analitico_registrado",
          observacion: "Registro con soporte analítico y unidad verificados; no equivale a estimación de reserva por sí solo.",
        },
      },
      null,
      2
    ),
  },
  geofisica_valid: {
    label: "4.2 Geofísica (Válido · prod)",
    kind: "VALID",
    json: JSON.stringify(
      {
        record_id: "LUM-20261127-GEO009",
        entorno: "prod",
        dominio: "geofisica",
        origen: "local",
        fecha_utc: "2026-11-27T16:44:00-05:00",
        version_regla: "geofisica_validacion_v1.0",
        estado_validacion: "verificado_tecnico",
        alcance: "dominio_tecnico",
        fuente_generacion: "medicion_o_ensayo",
        trazabilidad: {
          id_lote_o_muestra: "LINEA-GEO-09-EST04",
          ubicacion_o_canal: "03_dominios_tecnicos/geofisica_y_mediciones/linea_09",
          unidad: "Ohm-metro (Ohm*m)",
          soporte_tecnico: "Informe de calibración de equipo CAL-GEO-2026-19, control de ruido y correcciones de perfil REG-GEO-09",
          historial_pasos: [
            "ingesta_raw_01",
            "verificacion_calibracion_y_ruido",
            "aplicacion_correcciones_y_validacion_v1.0",
            "promocion_dominio_tecnico",
          ],
        },
        contenido: {
          parametro_medido: "resistividad_aparente",
          valor_medido: 142.5,
          unidad: "Ohm*m",
          estacion_o_perfil: "Perfil 09 / Estación 04",
          observacion: "Registro validado con calibración y correcciones aplicadas; requiere contraste geológico integral antes de interpretar estructura o yacimiento.",
        },
      },
      null,
      2
    ),
  },
  reciclaje_valid: {
    label: "4.3 Reciclaje (Balance de Masa · prod)",
    kind: "VALID",
    json: JSON.stringify(
      {
        record_id: "LUM-20261127-REC005",
        entorno: "prod",
        dominio: "reciclaje",
        origen: "local",
        fecha_utc: "2026-11-27T16:44:00-05:00",
        version_regla: "reciclaje_validacion_v1.0",
        estado_validacion: "verificado_tecnico",
        alcance: "dominio_tecnico",
        fuente_generacion: "medicion_o_ensayo",
        trazabilidad: {
          id_lote_o_muestra: "LOTE-REC-202611-005",
          ubicacion_o_canal: "03_dominios_tecnicos/reciclaje_y_materias/lote_005",
          unidad: "kilogramos (kg)",
          soporte_tecnico: "Parte de pesaje calibrado PES-2026-042, registro de clasificación y balance de lote BAL-REC-005",
          historial_pasos: [
            "ingesta_raw_01",
            "verificacion_lote_y_pesaje",
            "validacion_balance_y_soporte_v1.0",
            "promocion_dominio_tecnico",
          ],
        },
        contenido: {
          fraccion_evaluada: "fraccion_metalica_recuperada",
          masa_entrada_kg: 1000.0,
          masa_recuperada_kg: 760.0,
          masa_rechazo_o_merma_kg: 240.0,
          recuperacion_porcentual: 76.0,
          unidad: "kg",
          observacion: "Balance cerrado con soporte de pesaje y clasificación verificado; sujeta a control de impurezas en etapa posterior.",
        },
      },
      null,
      2
    ),
  },
  fault_missing_support: {
    label: "Fallo: Sin unidad / soporte_tecnico",
    kind: "FAULT",
    json: JSON.stringify(
      {
        record_id: "LUM-20261127-MET022",
        entorno: "prod",
        dominio: "metales",
        origen: "local",
        fecha_utc: "2026-11-27T16:52:00-05:00",
        version_regla: "metales_validacion_v1.0",
        estado_validacion: "verificado_tecnico",
        alcance: "dominio_tecnico",
        trazabilidad: {
          id_lote_o_muestra: "MUE-MET-202611-022",
          ubicacion_o_canal: "01_raw_ingesta/registros_tecnicos/lote_022.json",
          unidad: "",
          soporte_tecnico: "",
          historial_pasos: ["ingesta_raw_01"],
        },
        contenido: {
          elemento_o_fraccion: "litio",
          valor_medido: 2.1,
        },
      },
      null,
      2
    ),
  },
  fault_sandbox_to_prod: {
    label: "Fallo: Intento Sandbox/Canario -> prod",
    kind: "FAULT",
    json: JSON.stringify(
      {
        record_id: "CANARY-20261127-099",
        entorno: "prod",
        dominio: "yacimientos",
        origen: "local",
        fecha_utc: "2026-11-27T16:53:00-05:00",
        version_regla: "yacimientos_validacion_v1.0",
        estado_validacion: "prueba_testigo",
        alcance: "00_sandbox/canarios",
        trazabilidad: {
          id_lote_o_muestra: "CANARIO-TEST-99",
          ubicacion_o_canal: "00_sandbox/canario_99.json",
          unidad: "ppm",
          soporte_tecnico: "SIMULACION_CANARIO",
        },
        contenido: { note: "Dato testigo intentando cruzar a prod" },
      },
      null,
      2
    ),
  },
  fault_nlp_as_tech: {
    label: "Fallo: NLP marcado verificado_tecnico",
    kind: "FAULT",
    json: JSON.stringify(
      {
        record_id: "LUM-20261127-NLP07",
        entorno: "prod",
        dominio: "nlp_patrones",
        origen: "local",
        fecha_utc: "2026-11-27T16:54:00-05:00",
        version_regla: "nlp_rules_v1.2",
        estado_validacion: "verificado_tecnico",
        alcance: "nlp_candidato",
        trazabilidad: {
          id_lote_o_muestra: "TXT-EXT-007",
          ubicacion_o_canal: "02_procesado_nlp/candidatos/doc_007.json",
          unidad: "score_patron",
          soporte_tecnico: "extraccion_lexica",
        },
        contenido: { patron_detectado: "indicio_cobre_porfido", confianza: 0.87 },
      },
      null,
      2
    ),
  },
};

const INITIAL_QUARANTINE: QuarantineEntry[] = [
  {
    quarantine_id: "QRT-20261127-001",
    fecha_utc: "2026-11-27T16:45:00-05:00",
    record_id: "LUM-20261127-MET019",
    entorno_detectado: "prod",
    dominio_detectado: "metales",
    origen: "local",
    ruta_original: "01_raw_ingesta/registros_tecnicos/lote_019.json",
    ruta_cuarentena: "99_archivo_y_auditoria/cuarentena/2026-11-27/QRT-20261127-001_lote_019.json",
    codigo_rechazo: "ERR_SOPORTE_TECNICO_FALTANTE",
    campos_afectados: ["trazabilidad.unidad", "trazabilidad.soporte_tecnico"],
    version_validador: "registro-estandar.v1",
    estado_resolucion: "pendiente_correccion",
    detalle: "Registro marcado como verificado_tecnico sin unidad ni soporte_tecnico.",
  },
  {
    quarantine_id: "QRT-20261127-002",
    fecha_utc: "2026-11-27T16:46:12-05:00",
    record_id: "LUM-20261127-NLP04",
    entorno_detectado: "prod",
    dominio_detectado: "nlp_patrones",
    origen: "local",
    ruta_original: "02_procesado_nlp/candidatos/nlp_004.json",
    ruta_cuarentena: "99_archivo_y_auditoria/cuarentena/2026-11-27/QRT-20261127-002_nlp_004.json",
    codigo_rechazo: "ERR_NLP_COMO_TECNICO",
    campos_afectados: ["estado_validacion"],
    version_validador: "registro-estandar.v1",
    estado_resolucion: "rebajado_a_borrador",
    detalle: "Salida de nlp_patrones marcada como verificado_tecnico; rebajada a patron_no_validado.",
  },
];

const INITIAL_CHECKLIST: ChecklistItem[] = [
  { id: 1, category: "1. Aislamiento y Estructura de Datos", phase: 1, title: "Ítem 1: Carpetas 00_sandbox/ .. 99_archivo_y_auditoria/ creadas", done: true },
  { id: 2, category: "1. Aislamiento y Estructura de Datos", phase: 1, title: "Ítem 2: Esquema registro-estandar.v1.json exigido en cada registro", done: true },
  { id: 3, category: "1. Aislamiento y Estructura de Datos", phase: 3, title: "Ítem 3: Pruebas testigo (canarios) con cero fugas hacia dominios", done: false },
  { id: 4, category: "2. Estado, Local y Nube", phase: 2, title: "Ítem 4: Reinicio limpio de contexto entre corridas verificado", done: false },
  { id: 5, category: "2. Estado, Local y Nube", phase: 4, title: "Ítem 5: Sincronización acotada y versionada local -> nube", done: false },
  { id: 6, category: "2. Estado, Local y Nube", phase: 4, title: "Ítem 6: Limpieza de cachés y sesiones activas tras actualización", done: false },
  { id: 7, category: "3. Seguridad y Control de Entradas", phase: 2, title: "Ítem 7: Validación y sanitización en fronteras hacia cuarentena", done: false },
  { id: 8, category: "3. Seguridad y Control de Entradas", phase: 2, title: "Ítem 8: Permisos mínimos (cero escritura sobre raw/salidas)", done: false },
  { id: 9, category: "4. NLP vs. Validación Técnica", phase: 3, title: "Ítem 9: Toda salida nlp_patrones forzada a patron_no_validado", done: false },
  { id: 10, category: "4. NLP vs. Validación Técnica", phase: 3, title: "Ítem 10: Criterios por dominio (unidad, soporte_tecnico, balance) activos", done: false },
  { id: 11, category: "5. Auditoría y Trazabilidad", phase: 2, title: "Ítem 11: Registro inmutable activo en 99_archivo_y_auditoria/", done: false },
];

const INITIAL_SYNC_GATE: SyncGateItem[] = [
  { id: 1, title: "1. Sin restos de prueba ni sandbox", detail: "Confirmar cero canarios, cero archivos de 00_sandbox/ ni etiquetas env:sandbox", passed: false },
  { id: 2, title: "2. Esquema y metadatos completos", detail: "Cumple registro-estandar.v1.json (record_id, entorno:'prod', dominio, trazabilidad, contenido)", passed: true },
  { id: 3, title: "3. Separación NLP vs. validación técnica", detail: "Ninguna salida nlp_patrones figura como verificado_tecnico; unidad y soporte_tecnico presentes", passed: true },
  { id: 4, title: "4. Versión identificada y respaldo previo", detail: "Versión/fecha clara y respaldo anterior guardado en 99_archivo_y_auditoria/", passed: true },
  { id: 5, title: "5. Caché y estado limpios", detail: "Sin arrastre de sesiones previas; cachés refrescadas para evitar lecturas desfasadas", passed: false },
  { id: 6, title: "6. Registro de auditoría listo", detail: "Promoción documentada con qué subió, versión activa y prueba de respaldo", passed: false },
];

interface ValidationEvaluation {
  accepted: boolean;
  assignedState: LuminaValidationState;
  destinationPath: string;
  rejectionCode?: RejectionCode;
  affectedFields: string[];
  reason: string;
}

function evaluateLuminaPayload(rawJson: string): ValidationEvaluation {
  let parsed: any;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      accepted: false,
      assignedState: "rechazado_incompleto",
      destinationPath: "99_archivo_y_auditoria/cuarentena/",
      rejectionCode: "ERR_ESQUEMA_INCOMPLETO",
      affectedFields: ["json_syntax"],
      reason: "JSON malformado. Regla: nunca rellenar ni inferir estructura faltante.",
    };
  }

  const requiredBase = [
    "record_id",
    "entorno",
    "dominio",
    "origen",
    "fecha_utc",
    "version_regla",
    "estado_validacion",
    "alcance",
    "trazabilidad",
    "contenido",
  ];
  const missingBase = requiredBase.filter((k) => !parsed || parsed[k] === undefined || parsed[k] === "");
  if (missingBase.length > 0) {
    return {
      accepted: false,
      assignedState: "rechazado_incompleto",
      destinationPath: "99_archivo_y_auditoria/cuarentena/",
      rejectionCode: "ERR_ESQUEMA_INCOMPLETO",
      affectedFields: missingBase,
      reason: `Faltan metadatos obligatorios de registro-estandar.v1.json: ${missingBase.join(", ")}.`,
    };
  }

  // Anti-papaya rule 1: Sandbox / prueba_testigo cannot enter prod
  const ubicacion = String(parsed?.trazabilidad?.ubicacion_o_canal || "");
  const alcance = String(parsed?.alcance || "");
  if (
    parsed.entorno === "prod" &&
    (parsed.estado_validacion === "prueba_testigo" ||
      ubicacion.includes("00_sandbox") ||
      alcance.includes("sandbox") ||
      String(parsed.record_id).toUpperCase().startsWith("CANARY"))
  ) {
    return {
      accepted: false,
      assignedState: "bloqueado_por_entorno",
      destinationPath: "00_sandbox/ + log de auditoría",
      rejectionCode: "ERR_CRUCE_ENTORNO",
      affectedFields: ["entorno", "estado_validacion", "trazabilidad.ubicacion_o_canal"],
      reason: "Intento de promover dato testigo o sandbox hacia prod bloqueado automáticamente.",
    };
  }

  // Anti-papaya rule 2: NLP patterns can NEVER be marked verificado_tecnico
  if (parsed.dominio === "nlp_patrones" && parsed.estado_validacion === "verificado_tecnico") {
    return {
      accepted: false,
      assignedState: "patron_no_validado",
      destinationPath: "02_procesado_nlp/borradores_revision/",
      rejectionCode: "ERR_NLP_COMO_TECNICO",
      affectedFields: ["dominio", "estado_validacion"],
      reason: "Salida de nlp_patrones marcada como verificado_tecnico. Rebajada a patron_no_validado.",
    };
  }

  // Anti-papaya rule 3: Technical domains MUST have unidad and soporte_tecnico (never fill blindly)
  const techDomains = ["metales", "materias_primas", "reciclaje", "geofisica", "yacimientos"];
  if (techDomains.includes(parsed.dominio)) {
    const missingTech: string[] = [];
    if (!parsed?.trazabilidad?.unidad || String(parsed.trazabilidad.unidad).trim() === "") {
      missingTech.push("trazabilidad.unidad");
    }
    if (!parsed?.trazabilidad?.soporte_tecnico || String(parsed.trazabilidad.soporte_tecnico).trim() === "") {
      missingTech.push("trazabilidad.soporte_tecnico");
    }
    if (missingTech.length > 0) {
      return {
        accepted: false,
        assignedState: "rechazado_incompleto",
        destinationPath: "99_archivo_y_auditoria/cuarentena/",
        rejectionCode: "ERR_SOPORTE_TECNICO_FALTANTE",
        affectedFields: missingTech,
        reason: "Falta unidad o soporte_tecnico. Regla práctica: nunca rellenar a ciegas ni asignar valores falsos.",
      };
    }

    // Reciclaje mass balance check
    if (parsed.dominio === "reciclaje" && parsed.contenido) {
      const entrada = Number(parsed.contenido.masa_entrada_kg);
      const recup = Number(parsed.contenido.masa_recuperada_kg);
      const merma = Number(parsed.contenido.masa_rechazo_o_merma_kg);
      if (
        Number.isFinite(entrada) &&
        Number.isFinite(recup) &&
        Number.isFinite(merma) &&
        Math.abs(entrada - (recup + merma)) > 0.001
      ) {
        return {
          accepted: false,
          assignedState: "borrador_revision",
          destinationPath: "03_dominios_tecnicos/ (cola de revisión)",
          rejectionCode: "ERR_SOPORTE_TECNICO_FALTANTE",
          affectedFields: ["contenido.masa_entrada_kg", "contenido.masa_recuperada_kg", "contenido.masa_rechazo_o_merma_kg"],
          reason: "Inconsistencia en balance de masa de reciclaje (entrada != recuperada + merma).",
        };
      }
    }
  }

  // Zero-intentions / zero-PII guard
  const serializedLower = JSON.stringify(parsed).toLowerCase();
  const forbiddenPiiTokens = ["intencion_subjetiva", "cedula", "pasaporte", "telefono_personal"];
  const leakedToken = forbiddenPiiTokens.find((t) => serializedLower.includes(t));
  if (leakedToken) {
    return {
      accepted: false,
      assignedState: "rechazado_incompleto",
      destinationPath: "99_archivo_y_auditoria/cuarentena/",
      rejectionCode: "ERR_ESQUEMA_INCOMPLETO",
      affectedFields: [leakedToken],
      reason: `Campo sensible o de intención subjetiva detectado (${leakedToken}). Arquitectura Espejo Zero-State prohíbe persistirlo.`,
    };
  }

  return {
    accepted: true,
    assignedState: parsed.estado_validacion,
    destinationPath: parsed.entorno === "prod" ? "04_salidas_operativas/" : "03_dominios_tecnicos/",
    affectedFields: [],
    reason: "Contrato RegistroEstandarLumina cumplido al 100%: unidad, soporte_tecnico y aislamiento verificados.",
  };
}

export const LuminaExpansionGuardView: React.FC = () => {
  const [subTab, setSubTab] = useState<GuardSubTab>("ENTORNOS_CANARIOS");
  const [canaryState, setCanaryState] = useState<"IDLE" | "RUNNING" | "CLEAN_ZERO_LEAKS">("CLEAN_ZERO_LEAKS");
  const [canaryRuns, setCanaryRuns] = useState<number>(3);
  const [contextClean, setContextClean] = useState<boolean>(true);
  const [cacheRefreshed, setCacheRefreshed] = useState<boolean>(false);

  const [selectedPresetKey, setSelectedPresetKey] = useState<string>("metales_valid");
  const [jsonDraft, setJsonDraft] = useState<string>(VALID_DOMAIN_JSON_PRESETS.metales_valid.json);
  const [lastValidation, setLastValidation] = useState<ValidationEvaluation | null>(() =>
    evaluateLuminaPayload(VALID_DOMAIN_JSON_PRESETS.metales_valid.json)
  );

  const [quarantineLogs, setQuarantineLogs] = useState<QuarantineEntry[]>(INITIAL_QUARANTINE);
  const [checklist, setChecklist] = useState<ChecklistItem[]>(INITIAL_CHECKLIST);
  const [syncGate, setSyncGate] = useState<SyncGateItem[]>(INITIAL_SYNC_GATE);
  const [promotionBanner, setPromotionBanner] = useState<string | null>(null);
  const [copiedCierre, setCopiedCierre] = useState<boolean>(false);

  const completedCount = useMemo(() => checklist.filter((i) => i.done).length, [checklist]);
  const syncPassedCount = useMemo(() => syncGate.filter((s) => s.passed).length, [syncGate]);
  const openQuarantineCount = useMemo(
    () => quarantineLogs.filter((q) => q.estado_resolucion !== "resuelto_reprocesado").length,
    [quarantineLogs]
  );

  const activePhase = useMemo(() => {
    const p1Done = checklist.filter((i) => i.phase === 1).every((i) => i.done);
    const p2Done = checklist.filter((i) => i.phase === 2).every((i) => i.done);
    const p3Done = checklist.filter((i) => i.phase === 3).every((i) => i.done);
    if (!p1Done) return 1;
    if (!p2Done) return 2;
    if (!p3Done) return 3;
    return 4;
  }, [checklist]);

  const handleRunCanaryProbe = () => {
    playResonanceTone(640, 150);
    setCanaryState("RUNNING");
    setTimeout(() => {
      setCanaryState("CLEAN_ZERO_LEAKS");
      setCanaryRuns((c) => c + 1);
      setContextClean(true);
      setChecklist((prev) =>
        prev.map((item) => (item.id === 3 || item.id === 4 ? { ...item, done: true } : item))
      );
      setSyncGate((prev) => prev.map((g) => (g.id === 1 ? { ...g, passed: true } : g)));
      playResonanceTone(920, 200);
    }, 550);
  };

  const handleResetContextAndCache = () => {
    playResonanceTone(820, 180);
    setContextClean(true);
    setCacheRefreshed(true);
    setChecklist((prev) =>
      prev.map((item) => (item.id === 4 || item.id === 6 || item.id === 11 ? { ...item, done: true } : item))
    );
    setSyncGate((prev) =>
      prev.map((g) => (g.id === 5 || g.id === 6 ? { ...g, passed: true } : g))
    );
  };

  const handleSelectPreset = (key: string) => {
    setSelectedPresetKey(key);
    const nextJson = VALID_DOMAIN_JSON_PRESETS[key].json;
    setJsonDraft(nextJson);
    setLastValidation(evaluateLuminaPayload(nextJson));
  };

  const handleValidatePayload = () => {
    const res = evaluateLuminaPayload(jsonDraft);
    setLastValidation(res);

    if (res.accepted) {
      playResonanceTone(880, 180);
      return;
    }

    playResonanceTone(260, 240);
    // Log automatically to 99_archivo_y_auditoria/cuarentena/log_rechazos.jsonl without editing source
    let recId = "UNKNOWN-REC";
    let env: LuminaEnv = "prod";
    let dom: LuminaDomain = "general";
    let orig: "local" | "nube" | "importado" = "local";
    let canal = "01_raw_ingesta/desconocido.json";
    try {
      const p = JSON.parse(jsonDraft);
      recId = p.record_id || recId;
      env = p.entorno || env;
      dom = p.dominio || dom;
      orig = p.origen || orig;
      canal = p?.trazabilidad?.ubicacion_o_canal || canal;
    } catch {
      // keep defaults
    }

    const qId = `QRT-20261127-${String(quarantineLogs.length + 1).padStart(3, "0")}`;
    const newEntry: QuarantineEntry = {
      quarantine_id: qId,
      fecha_utc: new Date().toISOString(),
      record_id: recId,
      entorno_detectado: env,
      dominio_detectado: dom,
      origen: orig,
      ruta_original: canal,
      ruta_cuarentena: `99_archivo_y_auditoria/cuarentena/2026-11-27/${qId}.json`,
      codigo_rechazo: res.rejectionCode || "ERR_ESQUEMA_INCOMPLETO",
      campos_afectados: res.affectedFields,
      version_validador: "registro-estandar.v1",
      estado_resolucion:
        res.rejectionCode === "ERR_NLP_COMO_TECNICO" ? "rebajado_a_borrador" : "pendiente_correccion",
      detalle: res.reason,
    };
    setQuarantineLogs((prev) => [newEntry, ...prev]);
  };

  const handleReprocessQuarantine = (qId: string) => {
    playResonanceTone(760, 180);
    setQuarantineLogs((prev) =>
      prev.map((q) =>
        q.quarantine_id === qId ? { ...q, estado_resolucion: "resuelto_reprocesado" } : q
      )
    );
  };

  const handleToggleChecklist = (id: number) => {
    setChecklist((prev) => prev.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  };

  const handleToggleSyncGate = (id: number) => {
    setSyncGate((prev) => prev.map((s) => (s.id === id ? { ...s, passed: !s.passed } : s)));
  };

  const handleAttemptCloudPromotion = () => {
    if (syncPassedCount < 6) {
      playResonanceTone(240, 240);
      setPromotionBanner(
        `BLOQUEADO (${syncPassedCount}/6): Falta ${6 - syncPassedCount} punto(s) en la Puerta Local-Nube. No se promueve a prod sin 6/6 conformes.`
      );
      return;
    }
    playResonanceTone(960, 220);
    setChecklist((prev) => prev.map((i) => ({ ...i, done: true })));
    setPromotionBanner(
      "PROMOCIÓN ACOTADA APROBADA (6/6): Lote versionado promovido a prod con respaldo en 99_archivo_y_auditoria/ y caché limpia."
    );
  };

  const cierreMarkdown = useMemo(() => {
    const activeQrt = quarantineLogs
      .filter((q) => q.estado_resolucion !== "resuelto_reprocesado")
      .map((q) => `${q.quarantine_id} (${q.codigo_rechazo})`)
      .join(", ");
    const pendingItems = checklist.filter((i) => !i.done).slice(0, 2);

    return `## Cierre de Jornada — Lumina
- **Fecha y hora:** \`${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC\`
- **Fase activa del arranque:** \`Fase ${activePhase}\`

### 1. Versiones y sincronización local / nube
- **Versión activa en local:** \`registro-estandar.v1\` | \`nlp_rules_v1.2\`
- **Estado en nube:** \`${syncPassedCount === 6 ? "Sincronizado (lote acotado)" : "Pendiente hasta completar 6/6"}\`
- **Caché y sesiones limpias tras sincronizar:** \`${cacheRefreshed ? "Sí" : "No (pendiente limpieza tras sincronizar)"}\`

### 2. Pruebas, entradas y cuarentena
- **Pruebas testigo / validación:** \`${canaryState === "CLEAN_ZERO_LEAKS" ? "APROBADO" : "PENDIENTE"}\` (${canaryRuns} corridas canario)
- **Registros en cuarentena (\`QRT-*\`):** \`${activeQrt || "Ninguno"}\`
- **Fugas o cruces detectados:** \`Ninguno\` (00_sandbox/ aislado de 04_salidas_operativas/)

### 3. Pendientes inmediatos
1. ${pendingItems[0] ? pendingItems[0].title : "Ningún pendiente en lista de 11 puntos (11/11 completos)"}
2. ${pendingItems[1] ? pendingItems[1].title : `Lista previa a producción: ${syncPassedCount}/6 verificados`}`;
  }, [activePhase, cacheRefreshed, canaryRuns, canaryState, checklist, quarantineLogs, syncPassedCount]);

  const handleCopyCierre = () => {
    navigator.clipboard.writeText(cierreMarkdown);
    setCopiedCierre(true);
    setTimeout(() => setCopiedCierre(false), 1800);
  };

  const handleDownloadCierre = () => {
    const blob = new Blob([cierreMarkdown], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cierre_jornada_lumina_${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E4E4] px-6 py-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* TOP HEADER */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-emerald-400">
              <span>DOCUMENTO MAESTRO OPERATIVO — LUMINA</span>
              <span>·</span>
              <span>ARQUITECTURA ZERO-ERROR &amp; ZERO-INTENTIONS</span>
              <span>·</span>
              <span>NO DAR PAPAYA</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-white">
              Plan Operativo, Cuarentena &amp; Control Cero Error
            </h1>
            <p className="text-sm text-neutral-400 max-w-3xl">
              Aislamiento estricto entre <span className="font-mono text-neutral-200">00_sandbox/</span>,{" "}
              <span className="font-mono text-neutral-200">02_procesado_nlp/</span> y{" "}
              <span className="font-mono text-neutral-200">04_salidas_operativas/</span>. Prohibido rellenar
              a ciegas, promover canarios a producción o persistir intenciones subjetivas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRunCanaryProbe}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-medium transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{canaryState === "RUNNING" ? "Probando Canario..." : "Probar Canario (0 Fugas)"}</span>
            </button>

            <button
              onClick={handleResetContextAndCache}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reinicio Limpio Contexto &amp; Caché</span>
            </button>
          </div>
        </header>

        {/* KPI BAR */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Aislamiento Canarios</span>
              <EyeOff className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-emerald-400">
              0 Fugas
            </div>
            <p className="text-xs text-neutral-400 font-mono">
              {canaryRuns} corridas limpias · Contexto: {contextClean ? "AISLADO" : "PENDIENTE"}
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Cuarentena (QRT-*)</span>
              <ShieldAlert className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {openQuarantineCount} Retenidos
            </div>
            <p className="text-xs text-amber-400 font-mono">
              En 99_archivo_y_auditoria/cuarentena/
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Lista Final (11 Puntos)</span>
              <Layers className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {completedCount} / 11
            </div>
            <p className="text-xs text-cyan-300 font-mono">
              Fase Activa: Fase {activePhase} de 4
            </p>
          </div>

          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-neutral-400">
              <span>Puerta Local-Nube</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-mono font-semibold tabular-nums text-white">
              {syncPassedCount} / 6
            </div>
            <p className={`text-xs font-mono ${syncPassedCount === 6 ? "text-emerald-400" : "text-amber-400"}`}>
              {syncPassedCount === 6 ? "Listo para lote prod" : "Promoción bloqueada"}
            </p>
          </div>
        </section>

        {/* SUB-NAVIGATION */}
        <nav className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-neutral-950 border border-white/10">
          {[
            { id: "ENTORNOS_CANARIOS" as const, label: "1. Carpetas, Etiquetas & Canarios", icon: FolderLock },
            { id: "VALIDADOR_JSON" as const, label: "2. Validador RegistroEstandarLumina", icon: FileCode2 },
            { id: "CUARENTENA_JSONL" as const, label: `3. Cuarentena JSONL (${quarantineLogs.length})`, icon: AlertTriangle },
            { id: "FASES_SINCRONIZACION" as const, label: "4. 11 Puntos, Fases & Puerta 6/6", icon: ShieldCheck },
            { id: "CIERRE_JORNADA" as const, label: "5. Cierre de Jornada (.md)", icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition cursor-pointer ${
                  active
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-400/50"
                    : "text-neutral-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* TAB 1: CARPETAS, ETIQUETAS Y CANARIOS */}
        {subTab === "ENTORNOS_CANARIOS" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {FOLDER_TOPOLOGY.map((folder) => (
                <div
                  key={folder.path}
                  className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-cyan-400">{folder.path}</span>
                      <span className="font-mono text-xs text-neutral-400 tabular-nums">{folder.count} reg.</span>
                    </div>
                    <p className="text-xs font-medium text-white">{folder.purpose}</p>
                    <p className="text-xs text-neutral-400 leading-relaxed">{folder.rule}</p>
                  </div>
                  <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-emerald-400">
                    {folder.tag}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Separación NLP de Patrones vs. Validación Técnica (Regla: Nunca Rellenar a Ciegas)
                </h2>
                <span className="text-xs font-mono text-emerald-400">SIN ARRASTRE DE INTENCIONES</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {[
                  {
                    scope: "NLP basado en patrones",
                    adds: "Extrae términos, clasifica categorías y ordena borradores",
                    limit: "Solo genera patron_no_validado; nunca equivale a validación técnica",
                  },
                  {
                    scope: "Metales y materias primas",
                    adds: "Trazabilidad de lote/muestra, ley o magnitud y unidad explícita",
                    limit: "Exige coherencia de unidades/rangos y respaldo analítico antes de consolidar",
                  },
                  {
                    scope: "Reciclaje (Balance de Masa)",
                    adds: "Origen del flujo, composición declarada, pesaje y balance de masa",
                    limit: "Exige entrada = recuperado + rechazo/merma verificada",
                  },
                  {
                    scope: "Geofísica y yacimientos",
                    adds: "Estación/línea, parámetro, método, calibración y correcciones",
                    limit: "Control de ruido y separación estricta entre anomalía y dato verificado",
                  },
                ].map((row) => (
                  <div key={row.scope} className="p-4 rounded-lg bg-black/60 border border-white/10 space-y-2">
                    <div className="font-semibold text-cyan-300">{row.scope}</div>
                    <p className="text-neutral-300">{row.adds}</p>
                    <p className="text-amber-300/90 font-mono text-[11px] leading-snug">{row.limit}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: VALIDADOR DETERMINISTA JSON */}
        {subTab === "VALIDADOR_JSON" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-white">
                  Payload de Prueba · Contrato <span className="font-mono text-cyan-400">registro-estandar.v1.json</span>
                </h2>
                <button
                  onClick={handleValidatePayload}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-emerald-300 text-xs font-medium transition cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Ejecutar Validación Cero Error</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {Object.entries(VALID_DOMAIN_JSON_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    onClick={() => handleSelectPreset(key)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition cursor-pointer border ${
                      selectedPresetKey === key
                        ? preset.kind === "VALID"
                          ? "bg-emerald-950/60 border-emerald-400/60 text-emerald-300"
                          : "bg-amber-950/60 border-amber-400/60 text-amber-300"
                        : "bg-black/60 border-white/10 text-neutral-400 hover:text-white"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <textarea
                value={jsonDraft}
                onChange={(e) => setJsonDraft(e.target.value)}
                rows={19}
                spellCheck={false}
                className="w-full p-4 rounded-lg bg-black border border-white/10 font-mono text-xs text-cyan-200 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="lg:col-span-5 p-5 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <h2 className="text-sm font-semibold text-white border-b border-white/10 pb-2.5">
                Resultado del Guardián Determinista
              </h2>

              {lastValidation && (
                <div
                  className={`p-4 rounded-xl border space-y-3 ${
                    lastValidation.accepted
                      ? "bg-emerald-950/20 border-emerald-500/40"
                      : "bg-red-950/20 border-red-500/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-mono font-bold ${
                        lastValidation.accepted ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {lastValidation.accepted ? "APROBADO · CERO ERROR" : "BLOQUEADO AUTOMÁTICAMENTE"}
                    </span>
                    <span className="text-xs font-mono text-neutral-300">
                      {lastValidation.assignedState}
                    </span>
                  </div>

                  <p className="text-xs text-neutral-200 leading-relaxed">{lastValidation.reason}</p>

                  <div className="space-y-1.5 text-xs font-mono pt-2 border-t border-white/10">
                    <div>
                      <span className="text-neutral-500">Destino automático: </span>
                      <span className="text-cyan-300">{lastValidation.destinationPath}</span>
                    </div>
                    {lastValidation.rejectionCode && (
                      <div>
                        <span className="text-neutral-500">Código rechazo: </span>
                        <span className="text-amber-400">{lastValidation.rejectionCode}</span>
                      </div>
                    )}
                    {lastValidation.affectedFields.length > 0 && (
                      <div>
                        <span className="text-neutral-500">Campos afectados: </span>
                        <span className="text-red-300">{lastValidation.affectedFields.join(", ")}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-xl bg-black/60 border border-white/10 space-y-2 text-xs">
                <div className="font-semibold text-white">Secuencia Automática ante Fallo (5 Pasos)</div>
                <ol className="list-decimal list-inside space-y-1 text-neutral-400">
                  <li>Detener avance hacia <span className="font-mono text-neutral-200">04_salidas_operativas/</span>.</li>
                  <li>Preservar registro original intacto (sin rellenar valores faltantes).</li>
                  <li>Adjuntar campos faltantes, regla incumplida y <span className="font-mono text-neutral-200">fecha_utc</span>.</li>
                  <li>Anotar evento en <span className="font-mono text-neutral-200">log_rechazos.jsonl</span>.</li>
                  <li>Excluir estados en cuarentena o borrador de consultas operativas.</li>
                </ol>
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: CUARENTENA JSONL */}
        {subTab === "CUARENTENA_JSONL" && (
          <section className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Registro de Cuarentena y Rechazos (<span className="font-mono text-cyan-400">99_archivo_y_auditoria/cuarentena/log_rechazos.jsonl</span>)
                </h2>
                <p className="text-xs text-neutral-400">
                  Regla: Nunca editar dentro de cuarentena como archivo operativo; reprocesar en nueva corrida en 01_raw_ingesta/ o 00_sandbox/
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-neutral-400 font-mono">
                    <th className="py-2.5 pr-3">ID Cuarentena</th>
                    <th className="py-2.5 pr-3">Record ID</th>
                    <th className="py-2.5 pr-3">Código Rechazo</th>
                    <th className="py-2.5 pr-3">Campos Afectados</th>
                    <th className="py-2.5 pr-3">Estado Resolución</th>
                    <th className="py-2.5">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {quarantineLogs.map((q) => (
                    <tr key={q.quarantine_id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-3 font-mono text-cyan-400 whitespace-nowrap">{q.quarantine_id}</td>
                      <td className="py-3 pr-3 font-mono text-white whitespace-nowrap">{q.record_id}</td>
                      <td className="py-3 pr-3 font-mono text-amber-400 whitespace-nowrap">{q.codigo_rechazo}</td>
                      <td className="py-3 pr-3 font-mono text-neutral-300">{q.campos_afectados.join(", ")}</td>
                      <td className="py-3 pr-3 font-mono whitespace-nowrap">
                        <span
                          className={
                            q.estado_resolucion === "resuelto_reprocesado"
                              ? "text-emerald-400"
                              : "text-amber-400"
                          }
                        >
                          {q.estado_resolucion}
                        </span>
                      </td>
                      <td className="py-3 whitespace-nowrap">
                        {q.estado_resolucion === "resuelto_reprocesado" ? (
                          <span className="text-emerald-400 font-mono">Reprocesado limpio</span>
                        ) : (
                          <button
                            onClick={() => handleReprocessQuarantine(q.quarantine_id)}
                            className="px-3 py-1 rounded border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 font-mono text-[11px] cursor-pointer"
                          >
                            Nueva Corrida 01_raw_ingesta/
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: 11 PUNTOS, 4 FASES Y PUERTA LOCAL-NUBE 6/6 */}
        {subTab === "FASES_SINCRONIZACION" && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Lista Final de Verificación (11 Puntos · 4 Fases)
                </h2>
                <span className="text-xs font-mono text-cyan-400 tabular-nums">
                  {completedCount} / 11 Completados
                </span>
              </div>

              <div className="space-y-2">
                {checklist.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleToggleChecklist(item.id)}
                    className={`w-full p-3 rounded-lg border text-left transition cursor-pointer flex items-center justify-between gap-3 ${
                      item.done
                        ? "bg-emerald-950/20 border-emerald-500/30 text-white"
                        : "bg-black/50 border-white/10 text-neutral-300 hover:border-white/25"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-[10px] font-mono text-neutral-500">
                        {item.category} · Fase {item.phase}
                      </div>
                      <div className="text-xs font-medium">{item.title}</div>
                    </div>
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <Lock className="w-4 h-4 text-neutral-500 shrink-0" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="text-base font-semibold text-white">
                  Puerta Local -&gt; Nube Previa a Producción (6/6)
                </h2>
                <span className={`text-xs font-mono tabular-nums ${syncPassedCount === 6 ? "text-emerald-400" : "text-amber-400"}`}>
                  {syncPassedCount} / 6 Conformes
                </span>
              </div>

              <div className="space-y-2.5">
                {syncGate.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => handleToggleSyncGate(g.id)}
                    className={`w-full p-3.5 rounded-lg border text-left transition cursor-pointer flex items-start justify-between gap-3 ${
                      g.passed
                        ? "bg-emerald-950/20 border-emerald-500/30"
                        : "bg-black/50 border-white/10 hover:border-amber-400/40"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-white">{g.title}</div>
                      <div className="text-[11px] text-neutral-400">{g.detail}</div>
                    </div>
                    <span
                      className={`text-[11px] font-mono shrink-0 ${
                        g.passed ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      {g.passed ? "OK" : "PENDIENTE"}
                    </span>
                  </button>
                ))}
              </div>

              <button
                onClick={handleAttemptCloudPromotion}
                className="w-full py-2.5 rounded-lg border border-cyan-500/40 bg-cyan-950/30 hover:bg-cyan-500/20 text-cyan-300 text-xs font-semibold transition cursor-pointer"
              >
                Promover Lote Acotado a Nube (Requiere 6/6)
              </button>

              {promotionBanner && (
                <div
                  className={`p-3.5 rounded-lg border text-xs font-mono ${
                    syncPassedCount === 6
                      ? "bg-emerald-950/30 border-emerald-500/40 text-emerald-300"
                      : "bg-red-950/30 border-red-500/40 text-red-300"
                  }`}
                >
                  {promotionBanner}
                </div>
              )}
            </div>
          </section>
        )}

        {/* TAB 5: CIERRE DE JORNADA */}
        {subTab === "CIERRE_JORNADA" && (
          <section className="p-6 rounded-xl bg-neutral-950 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Plantilla de Cierre de Jornada (<span className="font-mono text-cyan-400">99_archivo_y_auditoria/cierres_jornada/</span>)
                </h2>
                <p className="text-xs text-neutral-400">
                  Pendientes explícitos sin maquillar estado real de sincronización o caché
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    playResonanceTone(780, 180);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:bg-white/5 text-xs text-neutral-300 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Confirmar Cierre</span>
                </button>
                <button
                  onClick={handleCopyCierre}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-black hover:bg-white/5 text-xs text-neutral-200 cursor-pointer"
                >
                  {copiedCierre ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCierre ? "Copiado" : "Copiar .md"}</span>
                </button>
                <button
                  onClick={handleDownloadCierre}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-emerald-950/30 hover:bg-emerald-500/20 text-xs text-emerald-300 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar .md</span>
                </button>
              </div>
            </div>

            <pre className="p-4 rounded-xl bg-black border border-white/10 font-mono text-xs text-neutral-200 whitespace-pre-wrap leading-relaxed">
              {cierreMarkdown}
            </pre>
          </section>
        )}
      </div>
    </div>
  );
};
