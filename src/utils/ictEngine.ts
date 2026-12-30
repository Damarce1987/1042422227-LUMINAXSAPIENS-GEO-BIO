export type IctVariableKey =
  | "geo"
  | "gpf"
  | "hyd"
  | "tec"
  | "reg"
  | "env"
  | "mkt"
  | "inf";

export type IctVariables = Record<IctVariableKey, number>;
export type IctWeights = Record<IctVariableKey, number>;

export type RedLayerKey =
  | "parqueNacional"
  | "humedalProtegido"
  | "reservaEcologicaAspa"
  | "areaProhibidaLegal";

export type YellowLayerKey =
  | "territorioIndigena"
  | "proteccionHidrica"
  | "corredorBiologico"
  | "patrimonioArqueologico";

export type GreenResourceKey =
  | "litio"
  | "ree"
  | "cobre"
  | "niquel"
  | "grafito"
  | "agua";

export interface RedLayerFlags {
  parqueNacional: boolean;
  humedalProtegido: boolean;
  reservaEcologicaAspa: boolean;
  areaProhibidaLegal: boolean;
}

export interface YellowLayerFlags {
  territorioIndigena: boolean;
  proteccionHidrica: boolean;
  corredorBiologico: boolean;
  patrimonioArqueologico: boolean;
}

export interface IctVariableMeta {
  key: IctVariableKey;
  code: string;
  label: string;
  domain: string;
}

export const ICT_VARIABLE_META: IctVariableMeta[] = [
  { key: "geo", code: "GEO", label: "Geología", domain: "Litología y favorabilidad estructural" },
  { key: "gpf", code: "GPF", label: "Geofísica", domain: "Anomalías magnéticas, gravimétricas y EM" },
  { key: "hyd", code: "HYD", label: "Hidrología", domain: "Balance hídrico y acuíferos" },
  { key: "tec", code: "TEC", label: "Tectónica", domain: "Estabilidad cortical y riesgo sísmico" },
  { key: "reg", code: "REG", label: "Regulación", domain: "Seguridad jurídica y títulos vigentes" },
  { key: "env", code: "ENV", label: "Ambiental", domain: "Sensibilidad ecosistémica y licenciamiento" },
  { key: "mkt", code: "MKT", label: "Mercado", domain: "Demanda estratégica y liquidez" },
  { key: "inf", code: "INF", label: "Infraestructura", domain: "Energía, vías y acceso logístico" },
];

export const CANONICAL_ICT_WEIGHTS: IctWeights = {
  geo: 0.2,
  gpf: 0.15,
  hyd: 0.15,
  tec: 0.1,
  reg: 0.15,
  env: 0.1,
  mkt: 0.1,
  inf: 0.05,
};

export const RED_LAYER_RULES: Record<RedLayerKey, { label: string; detail: string }> = {
  parqueNacional: {
    label: "Parque Nacional",
    detail: "Exclusión legal absoluta por sistema de áreas protegidas",
  },
  humedalProtegido: {
    label: "Humedal Protegido / Ramsar",
    detail: "Ecosistema hídrico crítico no intervenible",
  },
  reservaEcologicaAspa: {
    label: "Reserva Ecológica / ASPA-ASMA",
    detail: "Protección ambiental estricta (incluye Protocolo de Madrid)",
  },
  areaProhibidaLegal: {
    label: "Área Prohibida / Superposición",
    detail: "Restricción normativa vigente o conflicto titular",
  },
};

export const YELLOW_LAYER_RULES: Record<
  YellowLayerKey,
  { label: string; penaltyPts: number; detail: string }
> = {
  territorioIndigena: {
    label: "Territorio indígena / Consulta previa",
    penaltyPts: 10,
    detail: "Requiere consentimiento previo, libre e informado",
  },
  proteccionHidrica: {
    label: "Protección hídrica",
    penaltyPts: 8,
    detail: "Zona de amortiguamiento de cuencas y recarga",
  },
  corredorBiologico: {
    label: "Corredor biológico",
    penaltyPts: 7,
    detail: "Mitigación y conectividad ecosistémica obligatoria",
  },
  patrimonioArqueologico: {
    label: "Patrimonio arqueológico",
    penaltyPts: 6,
    detail: "Evaluación y plan de manejo patrimonial previo",
  },
};

export const GREEN_RESOURCE_LABELS: Record<GreenResourceKey, string> = {
  litio: "Litio (LCE)",
  ree: "Tierras Raras (REE)",
  cobre: "Cobre",
  niquel: "Níquel",
  grafito: "Grafito",
  agua: "Agua Estratégica",
};

export type IctDecisionTier =
  | "BLOCKED"
  | "PRIORITY"
  | "WATCH_HIGH"
  | "WATCH"
  | "DISCARD";

export interface IctTermBreakdown {
  key: IctVariableKey;
  code: string;
  label: string;
  value: number;
  weight: number;
  normalizedWeight: number;
  geometricFactor: number;
  linearContribution: number;
}

export interface IctEvaluationResult {
  weightsSum: number;
  weightsValid: boolean;
  zeroPillars: IctVariableKey[];
  termBreakdown: IctTermBreakdown[];
  geometricRaw: number;
  linearRaw: number;
  convergenceDelta: number;
  redBlocked: boolean;
  redActiveReasons: string[];
  yellowPenaltyFromFlags: number;
  yellowCustomPenalty: number;
  yellowPenaltyTotal: number;
  yellowMultiplier: number;
  yellowActiveReasons: string[];
  greenActiveResources: string[];
  greenValidated: boolean;
  finalScoreGeometric: number;
  finalScoreLinear: number;
  effectiveState: string;
  tier: IctDecisionTier;
  exclusionSummary: string;
  formulaExpression: string;
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

export function evaluateIct(
  variables: IctVariables,
  weights: IctWeights,
  redFlags: RedLayerFlags,
  yellowFlags: YellowLayerFlags,
  yellowCustomPenalty: number,
  greenResources: GreenResourceKey[]
): IctEvaluationResult {
  const weightsSumRaw = ICT_VARIABLE_META.reduce(
    (sum, meta) => sum + Math.max(0, Number.isFinite(weights[meta.key]) ? weights[meta.key] : 0),
    0
  );
  const weightsSum = Number(weightsSumRaw.toFixed(4));
  const weightsValid = Math.abs(weightsSumRaw - 1) <= 0.001;
  const safeWeightTotal = weightsSumRaw > 0 ? weightsSumRaw : 1;

  const zeroPillars: IctVariableKey[] = [];
  let linearAcc = 0;
  let logSum = 0;
  let hasZeroWeightedPillar = false;

  const termBreakdown: IctTermBreakdown[] = ICT_VARIABLE_META.map((meta) => {
    const val = clampScore(variables[meta.key]);
    const wRaw = Math.max(0, Number.isFinite(weights[meta.key]) ? weights[meta.key] : 0);
    const wNorm = wRaw / safeWeightTotal;

    if (val <= 0 && wNorm > 0) {
      zeroPillars.push(meta.key);
      hasZeroWeightedPillar = true;
    }

    const geometricFactor = val > 0 ? Math.pow(val, wNorm) : 0;
    const linearContribution = val * wNorm;
    linearAcc += linearContribution;

    if (val > 0 && wNorm > 0) {
      logSum += wNorm * Math.log(val);
    }

    return {
      key: meta.key,
      code: meta.code,
      label: meta.label,
      value: val,
      weight: wRaw,
      normalizedWeight: wNorm,
      geometricFactor: Number(geometricFactor.toFixed(4)),
      linearContribution: Number(linearContribution.toFixed(2)),
    };
  });

  // Exact weighted geometric mean: prod(x_i ^ w_i) computed stably via exp(sum(w_i * ln(x_i)))
  const geometricRaw = hasZeroWeightedPillar ? 0 : Number(Math.exp(logSum).toFixed(2));
  const linearRaw = Number(linearAcc.toFixed(2));
  const convergenceDelta = Number((linearRaw - geometricRaw).toFixed(2));

  // Red layer validation (absolute exclusion)
  const redActiveReasons = (Object.keys(RED_LAYER_RULES) as RedLayerKey[])
    .filter((k) => redFlags[k])
    .map((k) => RED_LAYER_RULES[k].label);
  const redBlocked = redActiveReasons.length > 0;

  // Yellow layer validation (relative restriction attenuation)
  const yellowActiveKeys = (Object.keys(YELLOW_LAYER_RULES) as YellowLayerKey[]).filter(
    (k) => yellowFlags[k]
  );
  const yellowActiveReasons = yellowActiveKeys.map(
    (k) => `${YELLOW_LAYER_RULES[k].label} (-${YELLOW_LAYER_RULES[k].penaltyPts}%)`
  );
  const yellowPenaltyFromFlags = yellowActiveKeys.reduce(
    (sum, k) => sum + YELLOW_LAYER_RULES[k].penaltyPts,
    0
  );
  const clampedCustomPenalty = Math.max(0, Math.min(35, Math.round(yellowCustomPenalty || 0)));
  const yellowPenaltyTotal = Math.min(70, yellowPenaltyFromFlags + clampedCustomPenalty);
  const yellowMultiplier = Number((1 - yellowPenaltyTotal / 100).toFixed(4));

  // Green layer validation (territorial potential does NOT override Red block)
  const greenActiveResources = greenResources.map((k) => GREEN_RESOURCE_LABELS[k]);
  const greenValidated = !redBlocked && !hasZeroWeightedPillar && greenActiveResources.length > 0;

  const finalScoreGeometric = redBlocked
    ? 0
    : Number((geometricRaw * yellowMultiplier).toFixed(2));
  const finalScoreLinear = redBlocked
    ? 0
    : Number(Math.max(0, linearRaw - yellowPenaltyTotal).toFixed(2));

  let tier: IctDecisionTier;
  let effectiveState: string;
  let exclusionSummary: string;

  if (redBlocked) {
    tier = "BLOCKED";
    effectiveState = "BLOQUEADO · NO PERFORAR";
    exclusionSummary = `Exclusión absoluta por Capa Roja: ${redActiveReasons.join(", ")}. El potencial verde no anula este bloqueo.`;
  } else if (hasZeroWeightedPillar) {
    tier = "DISCARD";
    effectiveState = "DESCARTAR · COLAPSO GEOMÉTRICO";
    exclusionSummary = `Pilar(es) crítico(s) en 0 (${zeroPillars.map((p) => p.toUpperCase()).join(", ")}). La fórmula geométrica impide enmascarar un fallo total.`;
  } else if (finalScoreGeometric >= 80) {
    tier = "PRIORITY";
    effectiveState = "PRIORIDAD 1 · ACTIVO ESTRATÉGICO";
    exclusionSummary =
      yellowPenaltyTotal > 0
        ? `Aprobado con mitigación de Capa Amarilla (factor ×${yellowMultiplier.toFixed(2)}).`
        : "Convergencia alta sin restricciones bloqueantes.";
  } else if (finalScoreGeometric >= 60) {
    tier = "WATCH_HIGH";
    effectiveState = "PRIORIZAR EXPLORACIÓN";
    exclusionSummary =
      yellowPenaltyTotal > 0
        ? `Viable sujeto a plan de manejo de Capa Amarilla (-${yellowPenaltyTotal}%).`
        : "Convergencia favorable; validar con geoquímica y permisos.";
  } else if (finalScoreGeometric >= 40) {
    tier = "WATCH";
    effectiveState = "MONITOREAR";
    exclusionSummary = "Convergencia moderada o dispersión entre pilares. No priorizar aún.";
  } else {
    tier = "DISCARD";
    effectiveState = "DESCARTAR";
    exclusionSummary = "Convergencia insuficiente tras ponderación geométrica y restricciones.";
  }

  const formulaExpression = `ICT = (${termBreakdown
    .map((t) => `${Math.round(t.value)}^${t.normalizedWeight.toFixed(2)}`)
    .join(" · ")}) × ${yellowMultiplier.toFixed(2)}`;

  return {
    weightsSum,
    weightsValid,
    zeroPillars,
    termBreakdown,
    geometricRaw,
    linearRaw,
    convergenceDelta,
    redBlocked,
    redActiveReasons,
    yellowPenaltyFromFlags,
    yellowCustomPenalty: clampedCustomPenalty,
    yellowPenaltyTotal,
    yellowMultiplier,
    yellowActiveReasons,
    greenActiveResources,
    greenValidated,
    finalScoreGeometric,
    finalScoreLinear,
    effectiveState,
    tier,
    exclusionSummary,
    formulaExpression,
  };
}

export async function computeSha256Hex(payload: unknown): Promise<string> {
  const encoded = new TextEncoder().encode(JSON.stringify(payload));
  if (typeof window !== "undefined" && window.crypto?.subtle) {
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback deterministic checksum only if Web Crypto is unavailable
  let acc = 0;
  const text = JSON.stringify(payload);
  for (let i = 0; i < text.length; i++) {
    acc = (acc * 31 + text.charCodeAt(i)) >>> 0;
  }
  return acc.toString(16).padStart(8, "0");
}
