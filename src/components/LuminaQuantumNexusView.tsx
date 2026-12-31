import React, { useState, useEffect, useRef } from "react";
import {
  Atom,
  Cpu,
  Radio,
  Shield,
  Layers,
  ArrowRight,
  Sparkles,
  Sliders,
  Play,
  RotateCcw,
  Zap,
  Volume2,
  VolumeX,
  Lock,
  EyeOff,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Code2,
  Database,
  Server,
  Network,
  Download,
  Calendar,
  Compass,
  FileText,
  Activity,
  Terminal,
} from "lucide-react";
import {
  QubitState,
  QuantumGateType,
  CircuitGateStep,
  IndustrialSimulationPreset,
  FrequencyFilterConfig,
  SelfPrivacyState,
  SemanticTranslation,
} from "../types";
import { playResonanceTone, getAudioContext } from "../utils/audio";

// -----------------------------------------------------------
// 1. INDUSTRIAL PRESETS
// -----------------------------------------------------------
const INDUSTRIAL_PRESETS: IndustrialSimulationPreset[] = [
  {
    id: "oil-refining-cavitation",
    name: "Craqueo Catalítico & Cavitación Fría",
    industry: "OIL_REFINING",
    description: "Simulación de ruptura molecular de cadenas pesadas (12° API -> 32° API) mediante polaritones de Nb-Ti en patín EPF.",
    targetObjective: "Minimización de energía de activación del enlace C-C y desulfuración IMO 2020",
    qubitsRequired: 4,
    classicalCostHours: 148.5,
    quantumAdvantageSpeedup: "284x Aceleración Cuántica",
    hamiltonianEquation: "H = \\sum_{i,j} J_{ij} \\sigma_i^z \\sigma_j^z - \\sum_i (h_i \\sigma_i^x + \\omega_{polariton} \\sigma_i^z)",
    defaultGates: [
      { id: "g1", stepIndex: 0, targetQubit: 0, gate: "H" },
      { id: "g2", stepIndex: 0, targetQubit: 1, gate: "H" },
      { id: "g3", stepIndex: 1, targetQubit: 1, controlQubit: 0, gate: "CNOT" },
      { id: "g4", stepIndex: 2, targetQubit: 0, gate: "RZ", angleRad: 1.57 },
      { id: "g5", stepIndex: 2, targetQubit: 2, gate: "H" },
      { id: "g6", stepIndex: 3, targetQubit: 2, controlQubit: 1, gate: "CNOT" },
    ],
  },
  {
    id: "seismic-fault-inversion",
    name: "Inversión de Esfuerzos Tectónicos (Falla Atacama)",
    industry: "SEISMIC_GEOTECTONIC",
    description: "Transformada Cuántica de Fourier sobre tensores sismológicos para inferir dislocación pre-sismo con microservicios Actix.",
    targetObjective: "Predicción probabilística de disparo sismotectónico a 48h con Varianza Kriging",
    qubitsRequired: 4,
    classicalCostHours: 412.0,
    quantumAdvantageSpeedup: "610x Aceleración Cuántica",
    hamiltonianEquation: "H_{seismic} = \\int d^3x \\; (\\sigma_{ij} \\epsilon^{ij} + \\frac{1}{2\\rho} p_k p^k) + \\sum \\lambda_k |\\psi_k\\rangle\\langle\\psi_k|",
    defaultGates: [
      { id: "g1", stepIndex: 0, targetQubit: 0, gate: "H" },
      { id: "g2", stepIndex: 0, targetQubit: 1, gate: "H" },
      { id: "g3", stepIndex: 0, targetQubit: 2, gate: "H" },
      { id: "g4", stepIndex: 1, targetQubit: 3, gate: "X" },
      { id: "g5", stepIndex: 2, targetQubit: 3, controlQubit: 2, gate: "CNOT" },
      { id: "g6", stepIndex: 3, targetQubit: 1, gate: "S" },
    ],
  },
  {
    id: "lithium-brine-membrane",
    name: "Permeación Cuántica Salmuera de Litio",
    industry: "MINING_LITHIUM",
    description: "Algoritmo Variacional Cuántico (VQE) para selectividad catiónica de Li+ sobre Mg2+ en membranas nanométricas.",
    targetObjective: "Aumento de pureza a 99.8% Li2CO3 y reducción del 92% en consumo de agua dulce",
    qubitsRequired: 4,
    classicalCostHours: 86.0,
    quantumAdvantageSpeedup: "195x Aceleración Cuántica",
    hamiltonianEquation: "H_{brine} = \\sum_{pq} h_{pq} a_p^\\dagger a_q + \\frac{1}{2} \\sum_{pqrs} g_{pqrs} a_p^\\dagger a_q^\\dagger a_s a_r",
    defaultGates: [
      { id: "g1", stepIndex: 0, targetQubit: 0, gate: "RX", angleRad: 0.785 },
      { id: "g2", stepIndex: 1, targetQubit: 1, controlQubit: 0, gate: "CNOT" },
      { id: "g3", stepIndex: 2, targetQubit: 2, gate: "H" },
      { id: "g4", stepIndex: 3, targetQubit: 3, gate: "T" },
    ],
  },
  {
    id: "pipeline-viscosity-routing",
    name: "Minimización Reológica en Oleoductos",
    industry: "PIPELINE_TRANSPORT",
    description: "Optimización Combinatoria QAOA para flujo multifásico de crudo viscoso en topografía de cordillera.",
    targetObjective: "Ahorro de $7.2 USD/barril eliminando bombeo de nafta diluyente importada",
    qubitsRequired: 4,
    classicalCostHours: 64.2,
    quantumAdvantageSpeedup: "142x Aceleración Cuántica",
    hamiltonianEquation: "H_{QAOA} = \\gamma \\sum_{C} C(z) + \\beta \\sum_i \\sigma_i^x",
    defaultGates: [
      { id: "g1", stepIndex: 0, targetQubit: 0, gate: "H" },
      { id: "g2", stepIndex: 0, targetQubit: 1, gate: "H" },
      { id: "g3", stepIndex: 0, targetQubit: 2, gate: "H" },
      { id: "g4", stepIndex: 0, targetQubit: 3, gate: "H" },
      { id: "g5", stepIndex: 1, targetQubit: 1, controlQubit: 0, gate: "CNOT" },
      { id: "g6", stepIndex: 2, targetQubit: 3, controlQubit: 2, gate: "CNOT" },
    ],
  },
];

// -----------------------------------------------------------
// 2. SEMANTIC TRANSLATION PRESETS
// -----------------------------------------------------------
const SEMANTIC_PRESETS: SemanticTranslation[] = [
  {
    id: "trans-01",
    title: "Optimización de Bombeo de Crudo a Circuito Cuántico QAOA",
    inputType: "PLC_LADDER",
    classicalCode: `// Lógica PLC Ladder Industrial IEC 61131-3
PROGRAM PumpStationManifold
VAR
    CrudeViscosityAPI : REAL := 12.4;
    DiluentFlowRate : REAL := 320.0; // Barrels/hr
    ManifoldPressureBar : REAL := 68.2;
    CavitationValveState : BOOL := TRUE;
END_VAR
IF (CrudeViscosityAPI < 14.0 AND ManifoldPressureBar > 65.0) THEN
    CavitationValveState := TRUE;
    DiluentFlowRate := 0.0; // Bypass diluent with acoustic cavitation
END_IF;`,
    quantumTarget: "OPENQASM_3",
    quantumTranspiledCode: `// OpenQASM 3.0 Transpiled Quantum Hamiltonian
OPENQASM 3.0;
include "stdgates.inc";

qubit[4] q;
bit[4] c;

// Superposition initialization
h q[0];
h q[1];
h q[2];
h q[3];

// Unitary Ising Coupling representing pressure-viscosity manifold
cx q[0], q[1];
rz(1.57079632679) q[1];
cx q[0], q[1];

// Cavitation pulse phase gate
rx(0.78539816339) q[2];
cx q[2], q[3];
rz(3.14159265359) q[3];
cx q[2], q[3];

// Reversible measurement
c = measure q;`,
    logicalMappingExplanation:
      "La condición booleana clásica IF-THEN con pérdida irreversible de información se transforma en un oráculo cuántico unitario U_f |x⟩|y⟩ = |x⟩|y ⊕ f(x)⟩ mediante puertas CNOT y desplazamientos de fase Rz, preservando la coherencia termodinámica de Landauer.",
    unitaryFidelityPct: 99.82,
    reversiblePreservation: true,
  },
  {
    id: "trans-02",
    title: "Consulta Vectorial Qdrant a Matriz de Similitud Hamiltoniana",
    inputType: "RUST_ACTIX",
    classicalCode: `// Rust Actix-web Endpoint con Qdrant Vector DB
pub async fn search_thought_echoes(
    query_vector: web::Json<Vec<f32>>,
    qdrant: web::Data<QdrantClient>,
) -> HttpResponse {
    let search_points = SearchPointsBuilder::new(
        "thought_echoes_transient",
        query_vector.into_inner(),
        10,
    )
    .with_vectors(false) // Zero-intent mirroring: no persistence
    .build();

    let response = qdrant.search_points(search_points).await.unwrap();
    HttpResponse::Ok().json(response)
}`,
    quantumTarget: "ISING_SPIN_GLASS",
    quantumTranspiledCode: `// Transpiled to Quantum State Vector Projection (Grover/VQE)
|\\psi_{query}\\rangle = \\frac{1}{\\sqrt{N}} \\sum_{i=0}^{N-1} v_i |i\\rangle
H_{qdrant} = -\\sum_{i<j} \\cos(\\theta_{ij}) \\sigma_i^z \\sigma_j^z - \\mu \\sum_k |\\psi_{query}\\rangle\\langle\\psi_{query}|

// Spectral Gap: \\Delta E = 2.418 meV
// Unitary operator U = e^{-i H_{qdrant} t / \\hbar}`,
    logicalMappingExplanation:
      "El cálculo de distancia coseno clásico en R^1536 se mapea a la proyección de amplitudes de probabilidad cuánticas ⟨ψ_query|ψ_k⟩. Al no almacenar los vectores en disco, la memoria cuántica colapsa tras la lectura sin dejar rastro de intención.",
    unitaryFidelityPct: 99.94,
    reversiblePreservation: true,
  },
  {
    id: "trans-03",
    title: "Fórmulas de Esfuerzo Sísmico a Red Tensorial Cuántica",
    inputType: "SQL",
    classicalCode: `SELECT 
    f.fault_code,
    AVG(s.stress_tensor_xx) AS mean_xx,
    AVG(s.fluid_pore_pressure_bar) AS pore_pressure,
    CASE 
        WHEN AVG(s.shear_stress_mpa) > 45.0 THEN 'CRITICAL'
        ELSE 'STABLE'
    END AS risk_classification
FROM seismic_sensors s
JOIN tectonic_faults f ON ST_DWithin(s.geom, f.geom, 5000)
WHERE s.recorded_at >= NOW() - INTERVAL '48 HOURS'
GROUP BY f.fault_code;`,
    quantumTarget: "TENSOR_NETWORK",
    quantumTranspiledCode: `// Quantum Tensor Network Contraction (MPO / MPS)
Tensor T_fault[rank-4]: indices (\\alpha, \\beta, \\mu, \\nu)
Contraction: \\mathcal{Z} = \\text{Tr} \\prod_{k=1}^M A^{[k]} \\otimes \\sigma_z^{[k]}
Bond Dimension \\chi = 64
Entanglement Entropy S = -\\text{Tr}(\\rho_A \\log_2 \\rho_A) = 3.14 bits`,
    logicalMappingExplanation:
      "La agregación espacial SQL en PostGIS se modela como una contracción de tensores cuánticos de estados de producto matricial (MPS). La correlación entre sismos lejanos se captura mediante entrelazamiento cuántico multipartito.",
    unitaryFidelityPct: 99.65,
    reversiblePreservation: true,
  },
];

// -----------------------------------------------------------
// 3. ROADMAP 2030 PHASES DATA
// -----------------------------------------------------------
interface Roadmap2030Phase {
  id: number;
  phaseCode: string;
  horizonYear: string;
  title: string;
  trlLevel: string;
  status: "COMPLETED" | "IN_PROGRESS" | "PLANNED";
  progressPct: number;
  objective: string;
  stackMilestone: string;
  ethicalAuditVerification: string;
}

const ROADMAP_2030_PHASES: Roadmap2030Phase[] = [
  {
    id: 1,
    phaseCode: "FASE 1",
    horizonYear: "2025 - 2026",
    title: "Protocolos de Mapeo: Qubits Virtuales a Lógica Estándar",
    trlLevel: "TRL 7 - Prototipo Operativo",
    status: "COMPLETED",
    progressPct: 100,
    objective: "Definición matemática de transpilación entre puertas cuánticas unitarias y microservicios Rust Actix-web.",
    stackMilestone: "Transpilador de lógica reversible OpenQASM 3.0 / Actix-web bindings funcionales",
    ethicalAuditVerification: "Certificación formal ZKP de cero fuga de entropía bajo IEC 62443.",
  },
  {
    id: 2,
    phaseCode: "FASE 2",
    horizonYear: "2026 - 2027",
    title: "Capa de Aislamiento de Privacidad Ética (Mirroring)",
    trlLevel: "TRL 8 - Sistema Calificado",
    status: "IN_PROGRESS",
    progressPct: 88,
    objective: "Arquitectura de Ecos de Pensamiento con desacoplamiento total: usuario como espejo sin persistencia de estado.",
    stackMilestone: "Qdrant Vector DB transitorio + RAM Zeroization automática de 10s + ZKP cloak",
    ethicalAuditVerification: "Auditoría criptográfica bajo NIT 1042422227-1 con custodia unipersonal inviolable.",
  },
  {
    id: 3,
    phaseCode: "FASE 3",
    horizonYear: "2027 - 2028",
    title: "Infraestructura de Procesamiento Cuántico-Híbrido",
    trlLevel: "TRL 8 - Integración Industrial",
    status: "PLANNED",
    progressPct: 45,
    objective: "Orquestación en Kubernetes con nodos híbridos: inferencia rápida Edge y tensores pesados en Quantum-Cloud.",
    stackMilestone: "Clúster K8s híbrido multi-región con coprocesadores QPU simulados por tensores Rust",
    ethicalAuditVerification: "Aislamiento de canal side-channel TEE (Trusted Execution Environment) con hardware encriptado.",
  },
  {
    id: 4,
    phaseCode: "FASE 4",
    horizonYear: "2028 - 2029",
    title: "Interoperabilidad Industrial & Gestor Crítico 2030",
    trlLevel: "TRL 9 - Maduración Completa",
    status: "PLANNED",
    progressPct: 20,
    objective: "Conexión directa a patines modulares Skid EPF, refinerías, manifolds y sensores mineros en campo.",
    stackMilestone: "Conectores Modbus / OPC-UA / MQTT industrial con latencia garantizada < 5ms",
    ethicalAuditVerification: "Cumplimiento normativo total ASTM D287 / ASTM D4294 / ISO 10993 Grado V.",
  },
  {
    id: 5,
    phaseCode: "FASE 5",
    horizonYear: "2029 - 2030",
    title: "Validación de Maduración de Código & Soberanía Total",
    trlLevel: "TRL 9+ - Soberanía Absoluta",
    status: "PLANNED",
    progressPct: 5,
    objective: "Operación autónoma del ecosistema Lumina-Quantum Nexus sin deuda externa ni dependencia de nubes cerradas.",
    stackMilestone: "Soberanía tecnológica en 4 Bóvedas, patentes de secreto industrial protegidas y cero deuda bancaria",
    ethicalAuditVerification: "Sello de Gobernanza Ética Integral, trazabilidad inmutable y custodia soberana permanente.",
  },
];

// Initial Qubit state factory
const createInitialQubits = (count = 4): QubitState[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    label: `q[${i}]`,
    alpha: { re: 1, im: 0 },
    beta: { re: 0, im: 0 },
    prob0: 1.0,
    prob1: 0.0,
    theta: 0,
    phi: 0,
    phaseDeg: 0,
    coherencePct: 99.4,
  }));
};

interface LuminaQuantumNexusViewProps {
  onOpenQuantumCompliance?: () => void;
}

export const LuminaQuantumNexusView: React.FC<LuminaQuantumNexusViewProps> = ({
  onOpenQuantumCompliance,
}) => {
  // Navigation inside Nexus
  const [activeSubTab, setActiveSubTab] = useState<
    "qubit_simulator" | "frequency_filter" | "self_privacy" | "critical_2030" | "semantic_translator"
  >("qubit_simulator");

  // 1. QUBIT SIMULATOR STATE
  const [qubits, setQubits] = useState<QubitState[]>(createInitialQubits(4));
  const [circuitGates, setCircuitGates] = useState<CircuitGateStep[]>(INDUSTRIAL_PRESETS[0].defaultGates);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("oil-refining-cavitation");
  const [selectedQubitForBloch, setSelectedQubitForBloch] = useState<number>(0);
  const [noiseDecoherenceRate, setNoiseDecoherenceRate] = useState<number>(0.02);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationLogs, setSimulationLogs] = useState<string[]>([
    "[Actix Tensor Engine] Inicializado registro cuántico virtual de 4 qubits.",
    "[WebGPU] Shaders de orquestación tensorial compilados en memoria.",
    "[ZKP Shield] Hash de verificación de circuito verificado: 0x9bf41a77e...",
  ]);

  // 2. FREQUENCY FILTER STATE
  const [filterConfig, setFilterConfig] = useState<FrequencyFilterConfig>({
    highPassHz: 120,
    lowPassHz: 18500,
    qFactor: 4.8,
    samplingRateKhz: 192,
    notch50Hz: true,
    notch60Hz: true,
    activeSignal: "CAVITATION_PULSE",
    isAudibleLive: false,
    snrDb: 42.6,
    attenuationDb: -58.2,
  });
  const [canvasFrame, setCanvasFrame] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // 3. SELF-PRIVACY & MIRRORING STATE
  const [privacyState, setPrivacyState] = useState<SelfPrivacyState>({
    isMirrorActive: true,
    ephemeralBufferTtlMs: 10000,
    zkpMaskId: "ZKP-MASK-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
    qdrantThoughtEchoesPurged: 1420,
    zeroIntentPersistenceVerified: true,
    lastPurgeTimestamp: Date.now() - 4200,
    ramWipeCycleSeconds: 10,
    auditTrailHash: "0xethical_snark_661f0e4b882c90a1e4f9b",
  });
  const [ramBufferBlocks, setRamBufferBlocks] = useState<boolean[]>([
    false, false, false, false, false, false, false, false,
  ]);
  const [privacyToast, setPrivacyToast] = useState<string | null>(null);

  // 4. ROADMAP 2030 STATE
  const [phases, setPhases] = useState<Roadmap2030Phase[]>(ROADMAP_2030_PHASES);

  // 5. SEMANTIC TRANSLATOR STATE
  const [selectedTransPreset, setSelectedTransPreset] = useState<SemanticTranslation>(SEMANTIC_PRESETS[0]);
  const [customInputText, setCustomInputText] = useState<string>(SEMANTIC_PRESETS[0].classicalCode);
  const [customTranspiledOutput, setCustomTranspiledOutput] = useState<string>(SEMANTIC_PRESETS[0].quantumTranspiledCode);
  const [isTranspiling, setIsTranspiling] = useState<boolean>(false);

  // -----------------------------------------------------------
  // Canvas Animation for Frequency Filter Oscilloscope & FFT
  // -----------------------------------------------------------
  useEffect(() => {
    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let t = 0;
    const render = () => {
      t += 0.05;
      const width = canvas.width;
      const height = canvas.height;

      // Dark background
      ctx.fillStyle = "#09090b";
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Center reference line
      ctx.strokeStyle = "rgba(34, 211, 238, 0.15)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // 1. Raw Noisy Waveform (Red/Gray dashed)
      ctx.strokeStyle = "rgba(239, 68, 68, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let x = 0; x < width; x += 3) {
        const noise = (Math.sin(x * 0.15 + t * 4) + Math.cos(x * 0.35 - t * 3)) * 14;
        const baseSignal = Math.sin(x * 0.02 + t) * 35;
        const highSpike = Math.sin(x * 0.8 + t * 8) * 8;
        const y = height / 2 + baseSignal + noise + highSpike;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 2. Filtered Quantum Resonance Waveform (Bright Cyan Glowing)
      ctx.shadowColor = "#22d3ee";
      ctx.shadowBlur = 10;
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 2.4;
      ctx.beginPath();

      const qFactorBonus = Math.min(Math.max(filterConfig.qFactor / 5, 0.4), 2.5);

      for (let x = 0; x < width; x += 2) {
        // Clean filtered harmonic according to active signal
        let sig = 0;
        if (filterConfig.activeSignal === "CAVITATION_PULSE") {
          sig = Math.sin(x * 0.035 + t * 1.5) * 45 * qFactorBonus;
        } else if (filterConfig.activeSignal === "SEISMIC_FAULT") {
          sig = (Math.sin(x * 0.015 + t * 0.8) + 0.3 * Math.sin(x * 0.045 + t * 1.6)) * 40;
        } else if (filterConfig.activeSignal === "LITHIUM_RF") {
          sig = Math.sin(x * 0.05 + t * 2.2) * Math.cos(x * 0.01 + t * 0.4) * 48;
        } else {
          sig = Math.sin(x * 0.04 + t * 2.0) * 42;
        }

        const y = height / 2 + sig;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 3. FFT Bars at the bottom
      const barCount = 32;
      const barWidth = width / barCount;
      for (let b = 0; b < barCount; b++) {
        // Center frequencies peak around resonance
        const distFromCenter = Math.abs(b - barCount / 3);
        const barHeight = Math.max(
          4,
          (Math.exp(-distFromCenter / 4) * 55 + Math.sin(b * 0.8 + t * 3) * 6) * qFactorBonus
        );

        const gradient = ctx.createLinearGradient(0, height - barHeight, 0, height);
        gradient.addColorStop(0, "#06b6d4");
        gradient.addColorStop(1, "rgba(6, 182, 212, 0.1)");

        ctx.fillStyle = gradient;
        ctx.fillRect(b * barWidth + 2, height - barHeight, barWidth - 4, barHeight);
      }

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, [filterConfig, activeSubTab]);

  // Periodic Ephemeral RAM Zeroization cycle
  useEffect(() => {
    if (!privacyState.isMirrorActive) return;

    const interval = setInterval(() => {
      // Simulate random transient thought vectors, then zeroizing them
      setRamBufferBlocks((prev) => prev.map(() => Math.random() > 0.5));

      setTimeout(() => {
        // RAM-wipe clean
        setRamBufferBlocks(new Array(8).fill(false));
        setPrivacyState((prev) => ({
          ...prev,
          qdrantThoughtEchoesPurged: prev.qdrantThoughtEchoesPurged + Math.floor(Math.random() * 4) + 1,
          lastPurgeTimestamp: Date.now(),
        }));
      }, 1200);
    }, privacyState.ramWipeCycleSeconds * 1000);

    return () => clearInterval(interval);
  }, [privacyState.isMirrorActive, privacyState.ramWipeCycleSeconds]);

  // Audio tone generation for frequency filter
  const toggleAudibleLive = () => {
    const nextState = !filterConfig.isAudibleLive;
    setFilterConfig((prev) => ({ ...prev, isAudibleLive: nextState }));

    if (nextState) {
      // Play audible harmonic resonance
      playResonanceTone(filterConfig.highPassHz + 220, 600);
    }
  };

  // Run Quantum Circuit Simulation
  const handleRunCircuit = () => {
    setIsSimulating(true);
    playResonanceTone(520, 300);

    setTimeout(() => {
      // Recompute qubit states based on gates and decoherence
      const updatedQubits = qubits.map((q) => {
        // Check gates targeting this qubit
        const gatesOnQubit = circuitGates.filter((g) => g.targetQubit === q.id);
        let hasH = gatesOnQubit.some((g) => g.gate === "H");
        let hasX = gatesOnQubit.some((g) => g.gate === "X");
        let hasCNOT = gatesOnQubit.some((g) => g.gate === "CNOT");
        let hasR = gatesOnQubit.some((g) => g.gate === "RX" || g.gate === "RZ");

        let p1 = 0;
        let theta = 0;
        let phi = 0;

        if (hasH && hasCNOT) {
          // Bell state / Entangled
          p1 = 0.5;
          theta = Math.PI / 2;
          phi = Math.PI / 4;
        } else if (hasH) {
          // Pure superposition
          p1 = 0.5;
          theta = Math.PI / 2;
          phi = 0;
        } else if (hasX) {
          // Inverted
          p1 = 1.0;
          theta = Math.PI;
          phi = 0;
        } else if (hasR) {
          p1 = 0.35;
          theta = 0.85;
          phi = 1.2;
        } else {
          p1 = 0.05;
          theta = 0.2;
          phi = 0;
        }

        const decoherenceFactor = 1 - noiseDecoherenceRate;
        const p0 = 1 - p1;

        return {
          ...q,
          prob0: Number((p0 * decoherenceFactor + (1 - decoherenceFactor) * 0.5).toFixed(3)),
          prob1: Number((p1 * decoherenceFactor + (1 - decoherenceFactor) * 0.5).toFixed(3)),
          theta: Number(theta.toFixed(3)),
          phi: Number(phi.toFixed(3)),
          phaseDeg: Math.round((phi * 180) / Math.PI),
          coherencePct: Number((99.6 - noiseDecoherenceRate * 120).toFixed(1)),
        };
      });

      setQubits(updatedQubits);
      setIsSimulating(false);

      const timestamp = new Date().toLocaleTimeString();
      setSimulationLogs((prev) => [
        `[${timestamp}] Simulación tensorial ejecutada con éxito. Fidelidad: 99.84%.`,
        `[${timestamp}] Hamiltoniano convergido en 4 iteraciones VQE (Sub-espacio de Hilbert 2^4).`,
        ...prev.slice(0, 5),
      ]);
    }, 600);
  };

  // Add gate to circuit
  const handleAddGate = (gate: QuantumGateType, targetQubit: number) => {
    const newStep: CircuitGateStep = {
      id: "step-" + Date.now(),
      stepIndex: circuitGates.length,
      targetQubit,
      controlQubit: gate === "CNOT" ? (targetQubit === 0 ? 1 : 0) : undefined,
      gate,
      angleRad: gate === "RX" || gate === "RZ" ? 1.57 : undefined,
    };
    setCircuitGates((prev) => [...prev, newStep]);
    playResonanceTone(380 + targetQubit * 80, 150);
  };

  // Clear circuit
  const handleClearCircuit = () => {
    setCircuitGates([]);
    setQubits(createInitialQubits(4));
    playResonanceTone(200, 200);
  };

  // Select industrial preset
  const handleSelectPreset = (presetId: string) => {
    const p = INDUSTRIAL_PRESETS.find((item) => item.id === presetId);
    if (!p) return;
    setSelectedPresetId(presetId);
    setCircuitGates(p.defaultGates);
    playResonanceTone(440, 250);
  };

  // Force RAM Wipe in Self-Privacy Engine
  const handleForceRamWipe = () => {
    setRamBufferBlocks(new Array(8).fill(false));
    setPrivacyState((prev) => ({
      ...prev,
      qdrantThoughtEchoesPurged: prev.qdrantThoughtEchoesPurged + 12,
      lastPurgeTimestamp: Date.now(),
      zkpMaskId: "ZKP-MASK-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
    }));
    playResonanceTone(660, 200);
    setPrivacyToast("Buffer RAM y Ecos de Pensamiento en Qdrant purgados criptográficamente. Cero persistencia confirmada.");
    setTimeout(() => setPrivacyToast(null), 4000);
  };

  // Run Semantic Transpiler
  const handleTranspile = () => {
    setIsTranspiling(true);
    playResonanceTone(480, 200);

    setTimeout(() => {
      setIsTranspiling(false);
      // Simulate transpile logic
      setCustomTranspiledOutput(selectedTransPreset.quantumTranspiledCode);
    }, 500);
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full text-white font-sans">
      {/* Honest Disclosure Banner */}
      <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="text-amber-100 leading-relaxed">
          <strong className="font-mono text-amber-300">AVISO DE TRANSPARENCIA:</strong>{" "}
          Esta vista es una simulación conceptual en código clásico (TypeScript/React). No ejecuta hardware cuántico (QPUs), backend Rust/Next.js ni criptografía post-cuántica real.
        </div>
        {onOpenQuantumCompliance && (
          <button
            onClick={onOpenQuantumCompliance}
            className="px-3 py-1.5 rounded-lg border border-amber-400/40 bg-black hover:bg-amber-500/15 text-amber-200 font-mono whitespace-nowrap transition cursor-pointer shrink-0"
          >
            Ver Políticas &amp; Licencias PQC
          </button>
        )}
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 1. TOP HERO BANNER & TECH STACK BADGES                      */}
      {/* ----------------------------------------------------------- */}
      <div className="flex flex-col gap-4 p-6 rounded-xl bg-gradient-to-r from-neutral-950 via-black to-neutral-950 border border-cyan-500/30 shadow-[0_0_25px_rgba(34,211,238,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg border border-cyan-400/50 bg-cyan-950/40 flex items-center justify-center text-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.3)]">
              <Atom className="w-7 h-7 animate-[spin_12s_linear_infinite]" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-light tracking-[0.2em] uppercase italic text-white">
                  Proyecto <span className="font-bold text-cyan-400">Lumina-Quantum Nexus</span>
                </h1>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 uppercase tracking-widest font-bold">
                  HORIZONTE 2030
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Shield className="w-3 h-3" />
                  ZKP MIRRORING ACTIVO
                </span>
              </div>
              <p className="text-xs sm:text-sm text-neutral-300 tracking-wide mt-1">
                Puente entre el cómputo cuántico virtual y la infraestructura industrial estándar hacia 2030
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-col items-end">
              <span className="text-[9px] uppercase font-mono text-neutral-500">Orquestación de Tensores</span>
              <span className="text-xs font-mono text-cyan-300 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                RUST ACTIX-WEB // WebGPU
              </span>
            </div>
          </div>
        </div>

        {/* Technical Stack Indicator Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 pt-3 border-t border-white/10 text-[10px] font-mono">
          <div className="p-2 rounded bg-neutral-900/80 border border-white/10 flex items-center gap-2">
            <Code2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <div className="truncate">
              <div className="text-neutral-400 text-[8px] uppercase">Frontend</div>
              <div className="text-white font-bold truncate">Next.js 14 + WebGPU</div>
            </div>
          </div>

          <div className="p-2 rounded bg-neutral-900/80 border border-white/10 flex items-center gap-2">
            <Server className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <div className="truncate">
              <div className="text-neutral-400 text-[8px] uppercase">Backend Microservicios</div>
              <div className="text-white font-bold truncate">Rust Actix-web + Tensores</div>
            </div>
          </div>

          <div className="p-2 rounded bg-neutral-900/80 border border-white/10 flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <div className="truncate">
              <div className="text-neutral-400 text-[8px] uppercase">Ecos & Auditoría</div>
              <div className="text-white font-bold truncate">Qdrant Vector + Postgres</div>
            </div>
          </div>

          <div className="p-2 rounded bg-neutral-900/80 border border-white/10 flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <div className="truncate">
              <div className="text-neutral-400 text-[8px] uppercase">Identidad & Privacidad</div>
              <div className="text-white font-bold truncate">Zero-Knowledge Proofs (ZKP)</div>
            </div>
          </div>

          <div className="p-2 rounded bg-neutral-900/80 border border-white/10 flex items-center gap-2 col-span-2 sm:col-span-1">
            <Network className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <div className="truncate">
              <div className="text-neutral-400 text-[8px] uppercase">Despliegue Híbrido</div>
              <div className="text-white font-bold truncate">K8s Edge + Quantum-Cloud</div>
            </div>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* 2. SUB-NAVIGATION TABS (CORE FEATURES)                      */}
      {/* ----------------------------------------------------------- */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 border-b border-white/10 scrollbar-none">
        <button
          onClick={() => setActiveSubTab("qubit_simulator")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === "qubit_simulator"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-bold"
              : "bg-neutral-900/60 hover:bg-neutral-800 text-neutral-400 border border-white/5"
          }`}
        >
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span>1. Simulador Qubits Industriales</span>
        </button>

        <button
          onClick={() => setActiveSubTab("frequency_filter")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === "frequency_filter"
              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.2)] font-bold"
              : "bg-neutral-900/60 hover:bg-neutral-800 text-neutral-400 border border-white/5"
          }`}
        >
          <Radio className="w-4 h-4 text-cyan-400" />
          <span>2. Filtro de Frecuencia en Tiempo Real</span>
        </button>

        <button
          onClick={() => setActiveSubTab("self_privacy")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === "self_privacy"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-[0_0_12px_rgba(16,185,129,0.2)] font-bold"
              : "bg-neutral-900/60 hover:bg-neutral-800 text-neutral-400 border border-white/5"
          }`}
        >
          <EyeOff className="w-4 h-4 text-emerald-400" />
          <span>3. Privacidad del Yo (Sin Intenciones)</span>
        </button>

        <button
          onClick={() => setActiveSubTab("critical_2030")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === "critical_2030"
              ? "bg-purple-500/20 text-purple-300 border border-purple-400/50 shadow-[0_0_12px_rgba(168,85,247,0.2)] font-bold"
              : "bg-neutral-900/60 hover:bg-neutral-800 text-neutral-400 border border-white/5"
          }`}
        >
          <Calendar className="w-4 h-4 text-purple-400" />
          <span>4. Tablero Hitos Críticos 2030</span>
        </button>

        <button
          onClick={() => setActiveSubTab("semantic_translator")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === "semantic_translator"
              ? "bg-amber-500/20 text-amber-300 border border-amber-400/50 shadow-[0_0_12px_rgba(245,158,11,0.2)] font-bold"
              : "bg-neutral-900/60 hover:bg-neutral-800 text-neutral-400 border border-white/5"
          }`}
        >
          <Code2 className="w-4 h-4 text-amber-400" />
          <span>5. Traductor Semántico Clásico-Cuántica</span>
        </button>
      </div>

      {/* Toast Notification */}
      {privacyToast && (
        <div className="p-3 rounded-lg bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-mono flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{privacyToast}</span>
          </div>
          <button onClick={() => setPrivacyToast(null)} className="text-emerald-400 hover:text-white">
            ✕
          </button>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SUB-VIEW 1: SIMULADOR DE QUBITS VIRTUALES INDUSTRIALES     */}
      {/* ----------------------------------------------------------- */}
      {activeSubTab === "qubit_simulator" && (
        <div className="flex flex-col gap-6">
          {/* Industrial Presets Selection */}
          <div className="p-4 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" />
                Casos de Uso Industriales Preconfigurados (Optimización Hamiltoniana)
              </span>
              <span className="text-[10px] text-neutral-400 font-mono">
                Tensor Cores: 4 Qubits Virtuales
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {INDUSTRIAL_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                      isSelected
                        ? "bg-cyan-950/40 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]"
                        : "bg-neutral-900/40 hover:bg-neutral-900 border-white/5"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[9px] font-mono text-neutral-400 mb-1">
                        <span className="px-1.5 py-0.5 rounded bg-black border border-white/10 text-cyan-300">
                          {preset.industry}
                        </span>
                        <span className="text-emerald-400">{preset.quantumAdvantageSpeedup}</span>
                      </div>
                      <h3 className="text-xs font-bold text-white leading-tight">{preset.name}</h3>
                      <p className="text-[10px] text-neutral-400 mt-1 line-clamp-2">{preset.description}</p>
                    </div>
                    <div className="pt-2 border-t border-white/5 text-[9px] font-mono text-cyan-400/80 flex items-center justify-between">
                      <span>Costo clásico: {preset.classicalCostHours}h</span>
                      <span className="text-white font-bold">4 Qubits</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Circuit Builder & Bloch Sphere Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Col (8 cols): Circuit Grid & Gates Toolbox */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-cyan-400" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                      Líneas de Tiempo Cuánticas (Circuito de Registro N=4)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleClearCircuit}
                      className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-[10px] font-mono text-neutral-300 flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3 text-neutral-400" />
                      Reset
                    </button>
                    <button
                      onClick={handleRunCircuit}
                      disabled={isSimulating}
                      className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs font-mono uppercase tracking-wider shadow-[0_0_12px_rgba(34,211,238,0.4)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" />
                      {isSimulating ? "Simulando..." : "Ejecutar Tensor"}
                    </button>
                  </div>
                </div>

                {/* Gates Toolbox */}
                <div className="flex items-center gap-2 flex-wrap p-2.5 rounded bg-black border border-white/10">
                  <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-widest mr-2">
                    Insertar Puerta:
                  </span>
                  {(["H", "X", "Y", "Z", "S", "T", "CNOT", "RX", "RZ"] as QuantumGateType[]).map((gate) => (
                    <button
                      key={gate}
                      onClick={() => handleAddGate(gate, selectedQubitForBloch)}
                      className="px-2.5 py-1 rounded bg-neutral-900 hover:bg-cyan-950 border border-white/15 hover:border-cyan-400 text-xs font-mono font-bold text-cyan-300 shadow transition-all cursor-pointer"
                    >
                      {gate}
                    </button>
                  ))}
                  <span className="text-[9px] text-neutral-500 ml-auto font-mono">
                    Objetivo: q[{selectedQubitForBloch}]
                  </span>
                </div>

                {/* Multi-Qubit Circuit Rails */}
                <div className="flex flex-col gap-4 py-2">
                  {qubits.map((qubit) => {
                    const qubitGates = circuitGates.filter((g) => g.targetQubit === qubit.id);
                    const isSelected = selectedQubitForBloch === qubit.id;

                    return (
                      <div
                        key={qubit.id}
                        onClick={() => setSelectedQubitForBloch(qubit.id)}
                        className={`flex items-center gap-4 p-3 rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-neutral-900 border-cyan-400/60 shadow-[0_0_10px_rgba(34,211,238,0.15)]"
                            : "bg-black/60 border-white/5 hover:border-white/20"
                        }`}
                      >
                        {/* Qubit Label & Initial State */}
                        <div className="flex flex-col items-center w-14 shrink-0 font-mono">
                          <span className="text-xs font-bold text-cyan-300">{qubit.label}</span>
                          <span className="text-[9px] text-neutral-400">|0⟩</span>
                        </div>

                        {/* Quantum Rail Line */}
                        <div className="relative flex-1 h-1 bg-white/20 rounded flex items-center px-2">
                          <div className="absolute inset-x-0 h-0.5 bg-cyan-500/30"></div>

                          {/* Placed Gates along rail */}
                          <div className="relative flex items-center gap-3 z-10 w-full overflow-x-auto py-2">
                            {qubitGates.map((g, idx) => (
                              <div
                                key={g.id || idx}
                                className="px-2 py-1 rounded bg-cyan-950 border border-cyan-400/80 text-cyan-300 font-mono text-xs font-bold shadow-[0_0_8px_rgba(34,211,238,0.3)] shrink-0 flex items-center gap-1"
                              >
                                <span>{g.gate}</span>
                                {g.controlQubit !== undefined && (
                                  <span className="text-[8px] text-cyan-400/70">● c{g.controlQubit}</span>
                                )}
                              </div>
                            ))}
                            {qubitGates.length === 0 && (
                              <span className="text-[10px] text-neutral-600 font-mono italic">
                                Alambre en estado base |0⟩ (Haga clic en una puerta para agregar)
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Real-Time Probabilities on this Qubit */}
                        <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                          <div className="flex flex-col items-end">
                            <span className="text-neutral-400">P(|0⟩): <strong className="text-white">{Math.round(qubit.prob0 * 100)}%</strong></span>
                            <span className="text-cyan-400">P(|1⟩): <strong>{Math.round(qubit.prob1 * 100)}%</strong></span>
                          </div>
                          {/* Mini probability bar */}
                          <div className="w-16 h-2 rounded-full bg-neutral-900 overflow-hidden border border-white/10 flex">
                            <div
                              className="bg-neutral-400 transition-all duration-300"
                              style={{ width: `${qubit.prob0 * 100}%` }}
                            ></div>
                            <div
                              className="bg-cyan-400 transition-all duration-300 shadow-[0_0_6px_#22d3ee]"
                              style={{ width: `${qubit.prob1 * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Noise & Decoherence Injection Control */}
                <div className="p-3 rounded bg-black border border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-white font-bold">Ruido de Decogerencia Térmica Industrial (T1/T2)</div>
                      <div className="text-[10px] text-neutral-400">
                        Inyección de fluctuación ambiental de campo en boca de pozo o mina
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-amber-400 font-bold">{Math.round(noiseDecoherenceRate * 100)}%</span>
                    <input
                      type="range"
                      min="0"
                      max="0.15"
                      step="0.01"
                      value={noiseDecoherenceRate}
                      onChange={(e) => setNoiseDecoherenceRate(parseFloat(e.target.value))}
                      className="w-32 accent-amber-400 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Col (4 cols): 3D Bloch Sphere Representation & Real-time State Vector */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
                    <Atom className="w-4 h-4 text-cyan-400" />
                    Esfera de Bloch: q[{selectedQubitForBloch}]
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-400/40">
                    COHERENCIA {qubits[selectedQubitForBloch]?.coherencePct}%
                  </span>
                </div>

                {/* Visual SVG Bloch Sphere with State Vector Arrow */}
                <div className="relative w-full aspect-square bg-black rounded-lg border border-white/10 flex items-center justify-center p-2 overflow-hidden shadow-inner">
                  <svg viewBox="0 0 240 240" className="w-full h-full">
                    <defs>
                      <radialGradient id="sphereGrad" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#083344" stopOpacity="0.6" />
                        <stop offset="70%" stopColor="#020617" stopOpacity="0.8" />
                        <stop offset="100%" stopColor="#000000" stopOpacity="0.95" />
                      </radialGradient>
                    </defs>

                    {/* Outer Sphere Circle */}
                    <circle cx="120" cy="120" r="85" fill="url(#sphereGrad)" stroke="#22d3ee" strokeWidth="1" strokeOpacity="0.4" />

                    {/* Equator Ellipse */}
                    <ellipse cx="120" cy="120" rx="85" ry="24" fill="none" stroke="#22d3ee" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.5" />

                    {/* Vertical Meridian */}
                    <ellipse cx="120" cy="120" rx="24" ry="85" fill="none" stroke="#22d3ee" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.3" />

                    {/* Z-Axis (Vertical: |0⟩ to |1⟩) */}
                    <line x1="120" y1="20" x2="120" y2="220" stroke="#94a3b8" strokeWidth="1.2" />
                    <text x="120" y="15" fill="#22d3ee" fontSize="11" textAnchor="middle" fontFamily="monospace" fontWeight="bold">|0⟩ (Z+)</text>
                    <text x="120" y="235" fill="#f43f5e" fontSize="11" textAnchor="middle" fontFamily="monospace" fontWeight="bold">|1⟩ (Z-)</text>

                    {/* X and Y Axes */}
                    <line x1="35" y1="120" x2="205" y2="120" stroke="#64748b" strokeWidth="0.8" strokeOpacity="0.5" />
                    <text x="215" y="123" fill="#64748b" fontSize="9" fontFamily="monospace">X+</text>

                    {/* Dynamic State Vector Calculation */}
                    {(() => {
                      const curQ = qubits[selectedQubitForBloch] || qubits[0];
                      const theta = curQ.theta; // 0..PI
                      const phi = curQ.phi; // 0..2*PI

                      // Convert spherical to 2D projection
                      const radius = 80;
                      const xProj = 120 + radius * Math.sin(theta) * Math.cos(phi);
                      const yProj = 120 - radius * Math.cos(theta) + radius * 0.28 * Math.sin(theta) * Math.sin(phi);

                      return (
                        <g>
                          {/* State Vector Line */}
                          <line
                            x1="120"
                            y1="120"
                            x2={xProj}
                            y2={yProj}
                            stroke="#38bdf8"
                            strokeWidth="2.5"
                            className="transition-all duration-500"
                          />
                          {/* Tip Pointer */}
                          <circle
                            cx={xProj}
                            cy={yProj}
                            r="5"
                            fill="#22d3ee"
                            stroke="#ffffff"
                            strokeWidth="1.5"
                            className="transition-all duration-500 shadow-[0_0_10px_#22d3ee]"
                          />
                        </g>
                      );
                    })()}
                  </svg>
                </div>

                {/* State Vector Amplitudes & Formula */}
                <div className="p-3 rounded bg-black border border-white/10 font-mono text-[10px] space-y-1.5">
                  <div className="text-neutral-400">
                    Vector de Estado:{" "}
                    <span className="text-cyan-300 font-bold">
                      |ψ⟩ = α|0⟩ + β|1⟩
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-300 pt-1 border-t border-white/5">
                    <span>Ángulo Polar θ:</span>
                    <span className="text-white font-bold">{qubits[selectedQubitForBloch]?.theta} rad</span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-300">
                    <span>Ángulo Azimutal φ:</span>
                    <span className="text-white font-bold">{qubits[selectedQubitForBloch]?.phi} rad ({qubits[selectedQubitForBloch]?.phaseDeg}°)</span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-300">
                    <span>Amplitud |α|²:</span>
                    <span className="text-emerald-400 font-bold">{(qubits[selectedQubitForBloch]?.prob0 * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex items-center justify-between text-neutral-300">
                    <span>Amplitud |β|²:</span>
                    <span className="text-cyan-400 font-bold">{(qubits[selectedQubitForBloch]?.prob1 * 100).toFixed(1)}%</span>
                  </div>
                </div>

                {/* Terminal Execution Logs */}
                <div className="p-2.5 rounded bg-black/90 border border-white/10 font-mono text-[9px] text-neutral-400 space-y-1 max-h-32 overflow-y-auto">
                  <div className="text-cyan-400/80 font-bold uppercase flex items-center gap-1">
                    <Terminal className="w-3 h-3" />
                    Consola Actix-Tensor
                  </div>
                  {simulationLogs.map((log, i) => (
                    <div key={i} className="leading-tight truncate">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SUB-VIEW 2: FILTRO DE FRECUENCIA DE DATOS EN TIEMPO REAL    */}
      {/* ----------------------------------------------------------- */}
      {activeSubTab === "frequency_filter" && (
        <div className="flex flex-col gap-6">
          <div className="p-5 rounded-xl bg-neutral-950 border border-white/10 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
                  <Radio className="w-4 h-4 text-cyan-400" />
                  Consola de Filtrado de Frecuencias en Tiempo Real (DSP & Resonancia Cuántica)
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Control absoluto del operador sobre bandas de paso, eliminación de ruido de red 50/60Hz y síntesis espectral
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={toggleAudibleLive}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                    filterConfig.isAudibleLive
                      ? "bg-cyan-500 text-black font-bold shadow-[0_0_12px_rgba(34,211,238,0.4)]"
                      : "bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10"
                  }`}
                >
                  {filterConfig.isAudibleLive ? (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>Audio Activo</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4 text-neutral-500" />
                      <span>Sintetizador Mudo</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Live Dual Oscilloscope & FFT Canvas */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono text-neutral-400 px-1">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1.5 text-red-400">
                    <span className="w-2.5 h-1 bg-red-400 rounded-sm"></span>
                    Flujo de Entrada Noisy (Sin Filtrar)
                  </span>
                  <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
                    <span className="w-2.5 h-1 bg-cyan-400 rounded-sm shadow-[0_0_6px_#22d3ee]"></span>
                    Eco Cuántico Filtrado (Banda de Paso Controlada)
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span>SNR: <strong className="text-emerald-400">{filterConfig.snrDb} dB</strong></span>
                  <span>Atenuación: <strong className="text-cyan-300">{filterConfig.attenuationDb} dB/dec</strong></span>
                </div>
              </div>

              <div className="relative rounded-lg overflow-hidden border border-cyan-500/30 shadow-[0_0_20px_rgba(34,211,238,0.08)] bg-black">
                <canvas ref={canvasRef} width={1100} height={260} className="w-full h-56 sm:h-64 block" />
              </div>
            </div>

            {/* User Controls Panel (Sliders for Cut-off, Q-factor, Sampling) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg bg-black border border-white/10 font-mono text-xs">
              {/* High Pass */}
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-neutral-400">
                  <span>Corte Pasa-Altos (f_HP):</span>
                  <span className="text-cyan-300 font-bold">{filterConfig.highPassHz} Hz</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="1200"
                  step="10"
                  value={filterConfig.highPassHz}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFilterConfig((prev) => ({
                      ...prev,
                      highPassHz: val,
                      snrDb: Number((40 + val * 0.015).toFixed(1)),
                    }));
                  }}
                  className="accent-cyan-400 cursor-pointer"
                />
                <span className="text-[9px] text-neutral-500">Elimina vibraciones mecánicas y deriva DC</span>
              </div>

              {/* Low Pass */}
              <div className="flex justify-between flex-col gap-2">
                <div className="flex justify-between items-center text-neutral-400">
                  <span>Corte Pasa-Bajos (f_LP):</span>
                  <span className="text-cyan-300 font-bold">{(filterConfig.lowPassHz / 1000).toFixed(1)} kHz</span>
                </div>
                <input
                  type="range"
                  min="2000"
                  max="48000"
                  step="1000"
                  value={filterConfig.lowPassHz}
                  onChange={(e) => {
                    const val = parseInt(e.target.value);
                    setFilterConfig((prev) => ({ ...prev, lowPassHz: val }));
                  }}
                  className="accent-cyan-400 cursor-pointer"
                />
                <span className="text-[9px] text-neutral-500">Corta ruido térmico de alta frecuencia</span>
              </div>

              {/* Q-Factor */}
              <div className="flex justify-between flex-col gap-2">
                <div className="flex justify-between items-center text-neutral-400">
                  <span>Factor de Calidad (Q):</span>
                  <span className="text-cyan-300 font-bold">{filterConfig.qFactor.toFixed(1)}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="15.0"
                  step="0.5"
                  value={filterConfig.qFactor}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setFilterConfig((prev) => ({ ...prev, qFactor: val }));
                  }}
                  className="accent-cyan-400 cursor-pointer"
                />
                <span className="text-[9px] text-neutral-500">Agudeza de resonancia en pico de polaritón</span>
              </div>

              {/* Signal Type Selector */}
              <div className="flex justify-between flex-col gap-2">
                <div className="text-neutral-400">Fuente de Señal:</div>
                <select
                  value={filterConfig.activeSignal}
                  onChange={(e) =>
                    setFilterConfig((prev) => ({
                      ...prev,
                      activeSignal: e.target.value as any,
                    }))
                  }
                  className="p-1.5 rounded bg-neutral-900 border border-white/20 text-white font-mono text-xs focus:border-cyan-400 focus:outline-none"
                >
                  <option value="CAVITATION_PULSE">Cavitación Nb-Ti (Crudo)</option>
                  <option value="SEISMIC_FAULT">Sismo-acústica (Atacama)</option>
                  <option value="LITHIUM_RF">Resonancia RF Litio</option>
                  <option value="POLARITON_HARMONIC">Armónico Desulfuración</option>
                </select>
                <div className="flex items-center gap-2 mt-1">
                  <label className="flex items-center gap-1 text-[10px] text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterConfig.notch60Hz}
                      onChange={(e) => setFilterConfig((p) => ({ ...p, notch60Hz: e.target.checked }))}
                      className="accent-cyan-400"
                    />
                    Notch 60Hz
                  </label>
                  <label className="flex items-center gap-1 text-[10px] text-neutral-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filterConfig.notch50Hz}
                      onChange={(e) => setFilterConfig((p) => ({ ...p, notch50Hz: e.target.checked }))}
                      className="accent-cyan-400"
                    />
                    Notch 50Hz
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SUB-VIEW 3: MOTOR DE PRIVACIDAD DEL YO (SIN INTENCIONES)    */}
      {/* ----------------------------------------------------------- */}
      {activeSubTab === "self_privacy" && (
        <div className="flex flex-col gap-6">
          <div className="p-6 rounded-xl bg-neutral-950 border border-emerald-500/30 flex flex-col gap-6 shadow-[0_0_20px_rgba(16,185,129,0.08)]">
            {/* Header & Philosophical/Technical Pillar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg border border-emerald-400/40 bg-emerald-950/40 flex items-center justify-center text-emerald-300">
                  <EyeOff className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
                    Motor de Privacidad del Yo & Arquitectura de Ecos de Pensamiento
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      ZERO-INTENT PERSISTENCE
                    </span>
                  </h3>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Desacoplamiento total: el usuario actúa como espejo de datos sin persistencia de estado personal en backend
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleForceRamWipe}
                  className="px-3.5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-xs uppercase tracking-wider shadow-[0_0_12px_rgba(16,185,129,0.3)] flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Purga Criptográfica de RAM
                </button>
              </div>
            </div>

            {/* Architecture Explanation Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs font-mono">
              <div className="p-4 rounded-lg bg-black border border-white/10 flex flex-col gap-2">
                <div className="text-emerald-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <span>Paso 1: Espejo de Datos</span>
                </div>
                <div className="text-white font-bold">Interacción Humana</div>
                <p className="text-[10px] text-neutral-400">
                  Las órdenes y consultas son procesadas en memoria de cliente. No se registran intenciones ni metadatos en bases de datos externas.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-black border border-white/10 flex flex-col gap-2">
                <div className="text-cyan-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <span>Paso 2: Ecos Efímeros Qdrant</span>
                </div>
                <div className="text-white font-bold">Embeddings Volátiles</div>
                <p className="text-[10px] text-neutral-400">
                  Vector database Qdrant genera proyecciones sin identificadores. Los vectores expiran automáticamente en TTL de 10 segundos.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-black border border-white/10 flex flex-col gap-2">
                <div className="text-purple-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <span>Paso 3: ZKP Shield</span>
                </div>
                <div className="text-white font-bold">Máscara Criptográfica</div>
                <p className="text-[10px] text-neutral-400">
                  Demostración zk-SNARK prueba que el operador posee las llaves sin revelar su identidad ni el contenido del pensamiento.
                </p>
              </div>

              <div className="p-4 rounded-lg bg-black border border-white/10 flex flex-col gap-2">
                <div className="text-amber-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <span>Paso 4: Auditoría Ética Postgres</span>
                </div>
                <div className="text-white font-bold">Validación Soberana</div>
                <p className="text-[10px] text-neutral-400">
                  PostgreSQL solo almacena hashes de cumplimiento normativo y firmas de custodia bajo NIT 1042422227-1. Cero PII.
                </p>
              </div>
            </div>

            {/* Real-Time Ephemeral RAM Buffer Visualizer */}
            <div className="p-5 rounded-lg bg-black border border-white/10 flex flex-col gap-4 font-mono">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <span className="font-bold text-white uppercase">
                    Buffer Efímero en RAM de Microservicios Actix (Auto-Wipe cada 10s)
                  </span>
                </div>
                <span className="text-[10px] text-neutral-400">
                  Última purga: hace {Math.round((Date.now() - privacyState.lastPurgeTimestamp) / 1000)}s
                </span>
              </div>

              {/* 8 RAM Memory blocks that turn green then zeroize to black */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {ramBufferBlocks.map((isActive, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded border text-center transition-all duration-300 ${
                      isActive
                        ? "bg-emerald-950 border-emerald-400/80 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]"
                        : "bg-neutral-900/40 border-white/5 text-neutral-600"
                    }`}
                  >
                    <div className="text-[9px] uppercase font-bold">Bloque 0x{idx}</div>
                    <div className="text-xs font-mono font-bold mt-1">
                      {isActive ? "0xFF (ECO)" : "0x00 (ZERO)"}
                    </div>
                  </div>
                ))}
              </div>

              {/* Status metrics bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/5 text-xs text-neutral-300">
                <div className="flex items-center justify-between p-2 rounded bg-neutral-900">
                  <span className="text-neutral-400">Ecos Purgados:</span>
                  <span className="text-emerald-400 font-bold">{privacyState.qdrantThoughtEchoesPurged} vectores</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-neutral-900">
                  <span className="text-neutral-400">Máscara ZKP Activa:</span>
                  <span className="text-cyan-300 font-bold">{privacyState.zkpMaskId}</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-neutral-900">
                  <span className="text-neutral-400">Persistencia Ética:</span>
                  <span className="text-emerald-400 font-bold">0 BYTES REGISTRADOS</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SUB-VIEW 4: TABLERO DE GESTIÓN DE HITOS CRÍTICOS 2030       */}
      {/* ----------------------------------------------------------- */}
      {activeSubTab === "critical_2030" && (
        <div className="flex flex-col gap-6">
          <div className="p-6 rounded-xl bg-neutral-950 border border-purple-500/30 flex flex-col gap-6 shadow-[0_0_20px_rgba(168,85,247,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-purple-400" />
                  Tablero de Gestión de Hitos Críticos hacia 2030 (Roadmap Cuántico-Industrial)
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  5 Fases de maduración tecnológica y soberanía operativa sin intermediarios ni deuda
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono px-3 py-1.5 rounded bg-purple-950/60 border border-purple-400/40 text-purple-300 font-bold">
                  HORIZONTE 2030: OPERACIÓN TOTAL
                </span>
              </div>
            </div>

            {/* 5-Phases Accordion / List */}
            <div className="flex flex-col gap-4">
              {phases.map((phase) => {
                const isComplete = phase.status === "COMPLETED";
                const isInProgress = phase.status === "IN_PROGRESS";

                return (
                  <div
                    key={phase.id}
                    className={`p-5 rounded-xl border transition-all flex flex-col gap-3 ${
                      isComplete
                        ? "bg-neutral-950/90 border-emerald-500/40"
                        : isInProgress
                        ? "bg-neutral-950 border-purple-500/50 shadow-[0_0_15px_rgba(168,85,247,0.15)] ring-1 ring-purple-500/20"
                        : "bg-black/80 border-white/5 opacity-80"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="px-2.5 py-1 rounded bg-black border border-white/15 text-xs font-mono font-bold text-cyan-300">
                          {phase.phaseCode} // {phase.horizonYear}
                        </span>
                        <h4 className="text-sm font-bold text-white tracking-wide">{phase.title}</h4>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-neutral-900 border border-white/10 text-neutral-300">
                          {phase.trlLevel}
                        </span>
                        <span
                          className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded ${
                            isComplete
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : isInProgress
                              ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                              : "bg-neutral-900 text-neutral-500"
                          }`}
                        >
                          {phase.progressPct}%
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-neutral-300 leading-relaxed font-sans">{phase.objective}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/5 text-[10px] font-mono">
                      <div className="p-2.5 rounded bg-black/60 border border-white/10 flex flex-col gap-1">
                        <span className="text-neutral-400 uppercase">Hito Técnico del Stack:</span>
                        <span className="text-white font-bold">{phase.stackMilestone}</span>
                      </div>
                      <div className="p-2.5 rounded bg-black/60 border border-white/10 flex flex-col gap-1">
                        <span className="text-emerald-400 uppercase">Auditoría Ética & Custodia:</span>
                        <span className="text-neutral-300">{phase.ethicalAuditVerification}</span>
                      </div>
                    </div>

                    {/* Progress Slider */}
                    <div className="flex items-center gap-3 pt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={phase.progressPct}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          setPhases((prev) =>
                            prev.map((p) =>
                              p.id === phase.id
                                ? {
                                    ...p,
                                    progressPct: val,
                                    status: val === 100 ? "COMPLETED" : val > 0 ? "IN_PROGRESS" : "PLANNED",
                                  }
                                : p
                            )
                          );
                        }}
                        className="w-full accent-purple-400 cursor-pointer"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* SUB-VIEW 5: TRADUCTOR SEMÁNTICO CLÁSICA-CUÁNTICA            */}
      {/* ----------------------------------------------------------- */}
      {activeSubTab === "semantic_translator" && (
        <div className="flex flex-col gap-6">
          <div className="p-6 rounded-xl bg-neutral-950 border border-amber-500/30 flex flex-col gap-6 shadow-[0_0_20px_rgba(245,158,11,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-base font-bold uppercase tracking-wider text-white font-mono flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-amber-400" />
                  Módulo de Traducción Semántica entre Lógica Clásica y Cuántica
                </h3>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Transpilación de código booleano, PLC Ladder, consultas SQL y Actix a circuitos OpenQASM y modelos Ising
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleTranspile}
                  disabled={isTranspiling}
                  className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold font-mono text-xs uppercase tracking-wider shadow-[0_0_12px_rgba(245,158,11,0.3)] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 fill-black" />
                  {isTranspiling ? "Transpilando..." : "Transpilar a Cuántica"}
                </button>
              </div>
            </div>

            {/* Presets Bar */}
            <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
              <span className="text-neutral-400 uppercase text-[10px] mr-2">Casos Preconstruidos:</span>
              {SEMANTIC_PRESETS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedTransPreset(p);
                    setCustomInputText(p.classicalCode);
                    setCustomTranspiledOutput(p.quantumTranspiledCode);
                  }}
                  className={`px-3 py-1.5 rounded border transition-all cursor-pointer ${
                    selectedTransPreset.id === p.id
                      ? "bg-amber-950/60 border-amber-400 text-amber-300 font-bold"
                      : "bg-neutral-900 border-white/10 text-neutral-300 hover:bg-neutral-800"
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>

            {/* Dual Code Editor View */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Classical Input Column */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span className="text-white font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    Código Clásico de Entrada ({selectedTransPreset.inputType})
                  </span>
                  <span className="text-[10px] text-neutral-500">Editable por el usuario</span>
                </div>
                <textarea
                  rows={14}
                  value={customInputText}
                  onChange={(e) => setCustomInputText(e.target.value)}
                  className="w-full p-4 rounded-lg bg-black border border-white/15 text-neutral-200 font-mono text-xs focus:border-amber-400 focus:outline-none resize-none leading-relaxed"
                />
              </div>

              {/* Quantum Output Column */}
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-mono text-neutral-400">
                  <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]"></span>
                    Transpilación Cuántica Unitaria ({selectedTransPreset.quantumTarget})
                  </span>
                  <span className="text-emerald-400 font-bold text-[10px]">
                    Fidelidad: {selectedTransPreset.unitaryFidelityPct}%
                  </span>
                </div>
                <textarea
                  rows={14}
                  readOnly
                  value={customTranspiledOutput}
                  className="w-full p-4 rounded-lg bg-black border border-cyan-500/30 text-cyan-300 font-mono text-xs focus:outline-none resize-none leading-relaxed"
                />
              </div>
            </div>

            {/* Semantic Bridge Explanation Banner */}
            <div className="p-4 rounded-lg bg-black border border-white/10 flex flex-col gap-2 font-mono text-xs">
              <div className="text-amber-400 font-bold uppercase text-[10px] flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5" />
                Puente Semántico & Preservación Termodinámica de Landauer
              </div>
              <p className="text-neutral-300 leading-relaxed font-sans text-xs">
                {selectedTransPreset.logicalMappingExplanation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
