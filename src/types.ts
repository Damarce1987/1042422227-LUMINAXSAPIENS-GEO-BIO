export interface PostGISCoordinate {
  lat: number;
  lng: number;
  elev: number;
}

// -----------------------------------------------------------
// 1. INVENTORY & ASSET MANAGEMENT TYPES
// -----------------------------------------------------------
export type AssetCategory =
  | "HEAVY_MINING_MACHINERY"
  | "SPECTRAL_SENSOR_RIG"
  | "REFINED_LITHIUM_STOCK"
  | "RARE_EARTH_INGOT"
  | "POLAR_EXPLORATION_VEHICLE"
  | "TELEMETRY_TRANSCEIVER";

export interface AssetItem {
  id: string;
  sku: string;
  name: string;
  category: AssetCategory;
  quantity: number;
  unit: string;
  unitCostUsd: number;
  totalValuationUsd: number;
  location: string;
  postGisCoords: PostGISCoordinate;
  status: "OPERATIONAL" | "IN_STOCK" | "DEPLETED" | "MAINTENANCE_REQUIRED" | "IN_TRANSIT";
  serialNumber: string;
  custodian: string;
  dianTaxId: string;
  lastAuditDate: string;
  depreciationRatePctYear: number;
  rfidTag: string;
}

export interface StockMovement {
  id: string;
  assetId: string;
  assetName: string;
  movementType: "INBOUND" | "OUTBOUND" | "TRANSFER" | "CONSUMPTION" | "ADJUSTMENT";
  quantity: number;
  originLocation: string;
  targetLocation: string;
  authorizedBy: string;
  timestamp: number;
  cufeReference?: string;
  dianCompliant: boolean;
}

// -----------------------------------------------------------
// 2. DIAN REGULATORY COMPLIANCE TYPES
// -----------------------------------------------------------
export type DianDocumentType =
  | "FACTURA_ELECTRONICA_VENTA"
  | "DOCUMENTO_SOPORTE_NO_OBLIGADOS"
  | "NOTA_CREDITO_ELECTRONICA"
  | "NOTA_DEBITO_ELECTRONICA"
  | "NOMINA_INDIVIDUAL_ELECTRONICA";

export interface DianTaxBreakdown {
  taxType: "IVA" | "RETE_FUENTE" | "RETE_ICA" | "RETE_IVA" | "IMPUESTO_CARBONO" | "REGALIAS_MINERAS";
  ratePct: number;
  taxableAmountUsd: number;
  taxValueUsd: number;
}

export interface DianInvoice {
  id: string;
  documentNumber: string;
  documentType: DianDocumentType;
  prefix: string;
  cufe: string; // Código Único de Facturación Electrónica
  qrCodeData: string;
  issueDate: string;
  dueDate: string;
  issuerNit: string;
  issuerName: string;
  receiverNit: string;
  receiverName: string;
  subtotalUsd: number;
  taxesTotalUsd: number;
  withholdingsTotalUsd: number;
  netPayableUsd: number;
  taxes: DianTaxBreakdown[];
  lineItems: Array<{
    lineId: number;
    description: string;
    unspscCode: string;
    quantity: number;
    unitPriceUsd: number;
    totalUsd: number;
  }>;
  dianStatus: "VALIDADA_DIAN" | "EN_PROCESO_SOAP" | "RECHAZADA_CON_OBSERVACIONES" | "FIRMADA_ZKP";
  xmlSha384Hash: string;
  algorithmSignature: "RSA-SHA256" | "ECDSA-SECP256K1" | "ZKP-SNARK";
}

export interface DianAuditReport {
  overallComplianceScore: number;
  validatedInvoicesCount: number;
  totalTaxesCalculatedUsd: number;
  withholdingAccuracyPct: number;
  anomaliesDetected: Array<{
    severity: "ALTA" | "MEDIA" | "INFORMATIVA";
    invoiceNumber: string;
    description: string;
    recommendedAction: string;
  }>;
  aiExecutiveSummary: string;
}

// -----------------------------------------------------------
// 3. ANTARCTICA GEO-SPATIAL MINING ORACLE TYPES
// -----------------------------------------------------------
export interface AntarcticSector {
  id: string;
  code: string;
  name: string;
  iceThicknessMeters: number;
  subglacialElevationMeters: number;
  bedrockTemperatureCelsius: number;
  magneticAnomalyNt: number;
  gravitationalAnomalyMgal: number;
  primaryMineralTarget: string;
  estimatedReservesMegatons: number;
  sovereigntyJurisdiction: string;
  environmentalTreatyRisk: "BAJO_PROTOCOL_MADRID" | "RESTRINGIDO_ZONA_ESPECIAL" | "AUDITORIA_PERMANENTE";
  coords: PostGISCoordinate;
  acousticEchoScore: number;
  polygon: [number, number][];
}

export interface SubIceSensorReading {
  sensorId: string;
  sectorId: string;
  iceDepthSampledM: number;
  acousticWaveVelocityMs: number;
  densityGcm3: number;
  dielectricPermittivity: number;
  thermalGradientCm: number;
  timestamp: number;
}

// -----------------------------------------------------------
// 4. LUMINAX SAPIENS RULES ENGINE TYPES
// -----------------------------------------------------------
export type RuleTriggerEvent =
  | "INVENTORY_LOW_STOCK"
  | "DIAN_CUFE_GENERATED"
  | "ANTARCTICA_TECTONIC_ANOMALY"
  | "TRANSACTION_THRESHOLD_EXCEEDED"
  | "SUB_ICE_ACOUSTIC_SPIKE"
  | "SOVEREIGN_POLICY_VIOLATION";

export interface BusinessRule {
  id: string;
  name: string;
  description: string;
  category: "FINANCIAL_DIAN" | "ANTARCTIC_MINING" | "LOGISTICS_ASSETS" | "TECTONIC_SAFETY";
  triggerEvent: RuleTriggerEvent;
  conditionFormula: string;
  actions: string[];
  isActive: boolean;
  priority: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  lastExecuted?: number;
  executionCount: number;
}

export interface RuleExecutionLog {
  id: string;
  ruleId: string;
  ruleName: string;
  timestamp: number;
  status: "TRIGGERED_SUCCESS" | "CONDITION_NOT_MET" | "BLOCKED_BY_GUARDRAIL";
  inputVariables: Record<string, any>;
  outputActionTaken: string;
  evaluationLatencyMs: number;
}

// -----------------------------------------------------------
// 5. DYNAMIC INVESTIGATION FORMS TYPES
// -----------------------------------------------------------
export type FormFieldType =
  | "TEXT"
  | "NUMBER"
  | "SELECT"
  | "COORDINATE_POSTGIS"
  | "DATE"
  | "RADIO"
  | "CHECKBOX"
  | "TEXTAREA"
  | "FILE_HASH"
  | "SIGNATURE_ZKP";

export interface FormFieldSchema {
  id: string;
  name: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  placeholder?: string;
  options?: string[];
  defaultValue?: any;
  validationRegex?: string;
  unit?: string;
  helpText?: string;
}

export interface InvestigationFormSchema {
  id: string;
  title: string;
  category: "GEO_EXPLORATION" | "DIAN_FISCAL_AUDIT" | "ANTARCTIC_ICE_CORING" | "ASSET_CHAIN_OF_CUSTODY";
  version: string;
  description: string;
  fields: FormFieldSchema[];
  requiresZkpSignature: boolean;
  postGisValidation: boolean;
}

export interface FormSubmission {
  id: string;
  formSchemaId: string;
  formTitle: string;
  submittedBy: string;
  submittedAt: number;
  data: Record<string, any>;
  zkpProofHash: string;
  status: "APROBADO_FORMAL" | "PENDIENTE_REVISION" | "OBSERVADO";
  auditStamp: string;
}

// -----------------------------------------------------------
// 6. CORE SYSTEM & GEOSPATIAL EXISTING TYPES
// -----------------------------------------------------------
export interface SensorNode {
  id: string;
  name: string;
  zone: string;
  type: "SEISMOMETER_3AXIS" | "MAGNETOMETER_FLUX" | "PIEZO_ACOUSTIC" | "SPECTROMETER_EM";
  coords: PostGISCoordinate;
  status: "ONLINE" | "CALIBRATING" | "ANOMALY_DETECTED";
  batteryPct: number;
  latencyMs: number;
  sampleRateHz: number;
  lastReading: {
    freqHz: number;
    magnitude: number;
    accelerationG: number;
    magneticFieldNt: number;
    temperatureC: number;
  };
}

export interface TectonicFault {
  id: string;
  name: string;
  slipRateMmYear: number;
  depthKm: number;
  currentStressKPa: number;
  riskStatus: "LOW" | "ELEVATED" | "CRITICAL_MONITORING";
  points: [number, number][]; // [lng, lat]
}

export interface MineralDeposit {
  id: string;
  name: string;
  primaryElement: string;
  estimatedReservesTons: number;
  resonanceFreqKHz: number;
  depthMeters: number;
  conductivitySm: number;
  purityGrade: string;
  sovereigntyValueScore: number;
  coords: PostGISCoordinate;
  polygon: [number, number][];
}

export interface FaultWarningSnapshot {
  faultId: string;
  faultName: string;
  stressKPa: number;
  riskStatus: "LOW" | "ELEVATED" | "CRITICAL_MONITORING";
  slipRateMmYear: number;
  temperatureC: number;
}

export interface HistoricalSeismicTrigger {
  id: string;
  timestamp: number;
  timeOffsetLabel: string;
  title: string;
  faultId: string;
  faultName: string;
  magnitude: number;
  depthKm: number;
  stressKPa: number;
  warningLevel: "NORMAL" | "ADVISORY" | "ELEVATED" | "CRITICAL";
  accelerationG: number;
  pWaveVelocityKms: number;
  sWaveVelocityKms: number;
  coords: PostGISCoordinate;
  krigingVariance: number;
  probabilisticDensityGcm3: number;
  inferredResourceImpact: string;
  triggerMechanism: string;
  description: string;
  zkpProofHash: string;
  faultSnapshots: FaultWarningSnapshot[];
}

export interface CognitiveAnalysisResult {
  executiveSummary: string;
  tectonicRiskScore: number;
  tectonicRiskLevel: "ESTABLE" | "ALERTA_MODERADA" | "CRÍTICO_ANOMALÍA";
  mineralResonanceScore: number;
  identifiedMinerals: Array<{
    mineral: string;
    purityEstimatePercent: number;
    estimatedDepthMeters: number;
    sovereigntyValueIndex: number;
  }>;
  harmonicFrequencies: number[];
  iecTensorRecommendation: string;
  sovereignActions: string[];
}

export interface EventBusPacket {
  id: string;
  topic: string;
  sourceNode: string;
  timestamp: number;
  latencyMs: number;
  payload: Record<string, any>;
}

export interface BiometricProfile {
  sovereignId: string;
  operatorName: string;
  role: string;
  clearanceLevel: "TIER-1_OPERATOR" | "TIER-2_GEO_SCIENTIST" | "TIER-3_SOVEREIGN_COMMANDER";
  publicKeyZKP: string;
  quantumSignature: string;
  lastAuthenticated: number;
  verifiedBiometrics: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  action: string;
  operator: string;
  signatureHash: string;
  status: "CONFIRMED" | "REJECTED";
}

export interface RoadmapMilestone {
  id: number;
  phase: string;
  title: string;
  targetYear: string;
  status: "COMPLETED" | "IN_PROGRESS" | "PLANNED";
  progressPct: number;
  description: string;
  keyDeliverable: string;
  complianceScore: number;
}

// -----------------------------------------------------------
// 7. PROYECTO LUMINA-QUANTUM NEXUS (HACIA 2030)
// -----------------------------------------------------------
export type QuantumGateType =
  | "H"
  | "X"
  | "Y"
  | "Z"
  | "S"
  | "T"
  | "CNOT"
  | "RX"
  | "RY"
  | "RZ"
  | "MEASURE";

export interface ComplexNumber {
  re: number;
  im: number;
}

export interface QubitState {
  id: number;
  label: string;
  alpha: ComplexNumber;
  beta: ComplexNumber;
  prob0: number; // |alpha|^2
  prob1: number; // |beta|^2
  theta: number; // 0..PI
  phi: number; // 0..2*PI
  phaseDeg: number;
  coherencePct: number;
}

export interface CircuitGateStep {
  id: string;
  stepIndex: number;
  targetQubit: number;
  controlQubit?: number;
  gate: QuantumGateType;
  angleRad?: number;
}

export interface IndustrialSimulationPreset {
  id: string;
  name: string;
  industry: "OIL_REFINING" | "MINING_LITHIUM" | "SEISMIC_GEOTECTONIC" | "PIPELINE_TRANSPORT";
  description: string;
  targetObjective: string;
  qubitsRequired: number;
  classicalCostHours: number;
  quantumAdvantageSpeedup: string;
  defaultGates: CircuitGateStep[];
  hamiltonianEquation: string;
}

export interface FrequencyFilterConfig {
  highPassHz: number;
  lowPassHz: number;
  qFactor: number;
  samplingRateKhz: number;
  notch50Hz: boolean;
  notch60Hz: boolean;
  activeSignal: "SEISMIC_FAULT" | "CAVITATION_PULSE" | "LITHIUM_RF" | "POLARITON_HARMONIC";
  isAudibleLive: boolean;
  snrDb: number;
  attenuationDb: number;
}

export interface SelfPrivacyState {
  isMirrorActive: boolean;
  ephemeralBufferTtlMs: number;
  zkpMaskId: string;
  qdrantThoughtEchoesPurged: number;
  zeroIntentPersistenceVerified: boolean;
  lastPurgeTimestamp: number;
  ramWipeCycleSeconds: number;
  auditTrailHash: string;
}

export interface SemanticTranslation {
  id: string;
  title: string;
  inputType: "SQL" | "RUST_ACTIX" | "BOOLEAN_LOGIC" | "PLC_LADDER" | "OPTIMIZATION_OBJECTIVE";
  classicalCode: string;
  quantumTarget: "OPENQASM_3" | "ISING_SPIN_GLASS" | "QAOA_HAMILTONIAN" | "TENSOR_NETWORK";
  quantumTranspiledCode: string;
  logicalMappingExplanation: string;
  unitaryFidelityPct: number;
  reversiblePreservation: boolean;
}

// -----------------------------------------------------------
// 8. SAPIENS SOBERANO PROJECT MANAGEMENT & BENCHMARK TYPES
// -----------------------------------------------------------
export type SapiensProjectPillar =
  | "P1_BACKLOG"
  | "P2_MINUTAS"
  | "P3_JERARQUIA"
  | "P4_TELEMETRIA"
  | "P5_CUELLOS_BOTELLA"
  | "P6_PREDICTIVE_TRENDS"
  | "P7_ESTRUCTURA_COSTOS"
  | "P8_VALIDACION_FISCAL"
  | "P9_RESILIENCIA_OFFLINE"
  | "P10_SEGURIDAD_ZERO_TRUST"
  | "P11_CONTRATOS_INTELIGENTES_RIESGOS";

export interface ProjectTrendDataPoint {
  month: string;
  isProjected: boolean;
  historicalRevenueKUsd?: number;
  projectedRevenueKUsd?: number;
  projectedRevenueLowerKUsd?: number;
  projectedRevenueUpperKUsd?: number;
  clientNaftaSavingsKUsd: number;
  autarkicReinvestmentKUsd: number;
  apiGravity: number;
  diluentCostPerBbl: number;
  processedBpd: number;
  tectonicLatencyMs: number;
  activeSkidCount: number;
  notes?: string;
}

export interface QuarterlyKpiComparison {
  kpiKey: string;
  label: string;
  unit: string;
  baselineQ3: number;
  currentActualQ4: number;
  projectedTargetQ1: number;
  variancePct: number;
  status: "SUPERADO" | "EN_TRAYECTORIA" | "CRITICO";
  description: string;
}

export interface SapiensBacklogTask {
  id: string;
  title: string;
  description: string;
  category: "SKID_EPF" | "GEOBIO_INTEL" | "FINANCIAL_AUTARKY" | "REGULATORY_DIAN" | "BOTTLENECK_MITIGATION";
  valueMultiplier: number; // e.g. 8.4x
  priorityScore: number; // 0-100 algorítmico
  cycleHours: number; // 24h
  roiProjectedUsd: number;
  status: "EN_CURSO" | "VALIDADO_N4" | "EN_REVISION" | "PLANIFICADO";
  criticalPillar: SapiensProjectPillar;
  assignedLead: string;
  deadline: string;
  coldNumberMetric: string;
}

export interface ActionableKPI {
  metric: string;
  target: string;
  current: string;
  responsible: string;
  deadline: string;
  status: "CONFORME" | "EN_MARGEN" | "ALERTA";
}

export interface SapiensMeetingMinute {
  id: string;
  title: string;
  date: string;
  timestamp: string; // e.g. "22:25:25" or "22:27:15"
  philosophyTag: string; // "Hablar poco, números fríos"
  attendees: string[];
  summary: string;
  coldNumbersProof: string;
  actionableKPIs: ActionableKPI[];
  audioTranscript: string;
}

export interface DecisionLevelRecord {
  level: 1 | 2 | 3 | 4;
  title: string;
  subtitle: string;
  standardRef: string;
  internalValidator: string;
  externalValidator: string;
  validationStatus: "VERIFICADO_ASTM" | "CONFORME_ISO" | "BLINDADO_LEY256" | "AUTARQUIA_100_SOBERANA";
  metrics: { [key: string]: string };
  auditNote: string;
}

export interface TelemetryAlertItem {
  id: string;
  kpiName: string;
  currentValue: string;
  thresholdLimit: string;
  severity: "CRITICA" | "NORMAL" | "OPTIMO";
  timestamp: string;
  mitigationAction: string;
}

export interface BottleneckConstraint {
  id: string;
  nodeName: string;
  stage: string;
  traditionalCostPenaltyUsd: string;
  skidEpfMitigation: string;
  timeToDeployHours: number;
  savingsPerBarrelUsd: number;
  benchmarkRule: string;
}


