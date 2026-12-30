import React, { useState, useEffect, useRef } from "react";
import {
  Radio,
  Sliders,
  Volume2,
  VolumeX,
  Sparkles,
  Zap,
  Activity,
  Layers,
  Database,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface EMResonanceViewProps {
  onAnalyzeWithSapiens: (mineralName: string, frequencyKHz: number, conductivity: number) => void;
}

interface MineralProfile {
  id: string;
  name: string;
  formula: string;
  category: "LITIO" | "TIERRAS_RARAS" | "COBRE_POLIMETALICO" | "ACUIFERO" | "ESTRATEGICO";
  resonancePeakKHz: number;
  conductivitySm: number;
  dielectricConstant: number;
  skinDepthMeters: number;
  strategicImportance: string;
  purityScore: number;
}

const SPECTRAL_DATABASE: MineralProfile[] = [
  {
    id: "spec-li-01",
    name: "Salmuera de Litio Enriquecida (Li2CO3 / LiOH)",
    formula: "Li2CO3 / [Li+ · Cl-]",
    category: "LITIO",
    resonancePeakKHz: 42.84,
    conductivitySm: 2.15,
    dielectricConstant: 81.4,
    skinDepthMeters: 45.2,
    strategicImportance: "Material crítico para almacenamiento electroquímico y celdas de estado sólido hacia 2030.",
    purityScore: 99.4,
  },
  {
    id: "spec-ree-02",
    name: "Tierras Raras Pesadas (Neodimio, Disprosio, Terbio)",
    formula: "Nd2Fe14B / Dy2O3",
    category: "TIERRAS_RARAS",
    resonancePeakKHz: 88.62,
    conductivitySm: 0.84,
    dielectricConstant: 14.2,
    skinDepthMeters: 120.5,
    strategicImportance: "Esencial para imanes permanentes de turbinas eólicas y motores de propulsión cuántica.",
    purityScore: 96.8,
  },
  {
    id: "spec-cu-03",
    name: "Pórfido Cuprífero Soberano & Molibdenita",
    formula: "CuFeS2 / MoS2",
    category: "COBRE_POLIMETALICO",
    resonancePeakKHz: 19.45,
    conductivitySm: 3.42,
    dielectricConstant: 24.8,
    skinDepthMeters: 28.6,
    strategicImportance: "Conductor macro-eléctrico fundamental para la red de transporte continental.",
    purityScore: 94.1,
  },
  {
    id: "spec-aqu-04",
    name: "Acuífero Fósil Profundo Confinado",
    formula: "H2O (Baja Salinidad)",
    category: "ACUIFERO",
    resonancePeakKHz: 6.22,
    conductivitySm: 0.12,
    dielectricConstant: 88.0,
    skinDepthMeters: 380.0,
    strategicImportance: "Soberanía hídrica y preservación ecosistémica de cuencas altiplánicas.",
    purityScore: 99.9,
  },
  {
    id: "spec-co-05",
    name: "Cobalto & Níquel de Alta Densidad",
    formula: "Co3O4 / NiS",
    category: "ESTRATEGICO",
    resonancePeakKHz: 33.15,
    conductivitySm: 1.65,
    dielectricConstant: 18.6,
    skinDepthMeters: 62.4,
    strategicImportance: "Estabilizador catódico para ciclos térmicos extremos.",
    purityScore: 92.5,
  },
];

export const EMResonanceView: React.FC<EMResonanceViewProps> = ({ onAnalyzeWithSapiens }) => {
  // Tuner state
  const [currentFrequencyKHz, setCurrentFrequencyKHz] = useState<number>(42.84);
  const [selectedMineral, setSelectedMineral] = useState<MineralProfile>(SPECTRAL_DATABASE[0]);
  const [depthScanMeters, setDepthScanMeters] = useState<number>(450);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false);
  const [isScanning, setIsScanning] = useState<boolean>(false);

  // Canvas ref for harmonic FFT spectrum visualizer
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Match confidence calculation between current tuner frequency and selected mineral peak
  const diff = Math.abs(currentFrequencyKHz - selectedMineral.resonancePeakKHz);
  const matchConfidence = Math.max(0, Math.min(100, Math.round(100 - diff * 2.8)));

  // Harmonic FFT Canvas Renderer
  useEffect(() => {
    let animId: number;
    let time = 0;

    const renderSpectrum = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Grid lines
          ctx.strokeStyle = "rgba(30, 41, 59, 0.4)";
          ctx.lineWidth = 1;
          for (let x = 0; x < w; x += 40) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
          }
          for (let y = 0; y < h; y += 25) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(w, y);
            ctx.stroke();
          }

          time += 0.04;

          // Draw FFT Resonance Envelope
          ctx.beginPath();
          ctx.lineWidth = 2.5;
          ctx.strokeStyle = matchConfidence > 80 ? "#10b981" : matchConfidence > 50 ? "#06b6d4" : "#f59e0b";

          const bars = 80;
          const barWidth = w / bars;

          for (let i = 0; i < bars; i++) {
            const freqPoint = (i / bars) * 120; // 0 to 120 kHz
            const distFromTuner = Math.abs(freqPoint - currentFrequencyKHz);
            const distFromPeak = Math.abs(freqPoint - selectedMineral.resonancePeakKHz);

            // Resonance bell curve
            const peakHeight = Math.exp(-Math.pow(distFromPeak / 6.0, 2)) * 80;
            const tunerHeight = Math.exp(-Math.pow(distFromTuner / 4.0, 2)) * 50;
            const noise = (Math.sin(i * 0.4 + time * 3) + Math.cos(i * 0.8 - time * 2)) * 6;

            const totalHeight = Math.min(h - 15, Math.max(10, peakHeight + tunerHeight + noise + 15));
            const x = i * barWidth;
            const y = h - totalHeight;

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }

            // Fill under curve
            ctx.fillStyle = matchConfidence > 80
              ? "rgba(16, 185, 129, 0.15)"
              : "rgba(6, 182, 212, 0.1)";
            ctx.fillRect(x, y, barWidth - 1, h - y);
          }
          ctx.stroke();

          // Draw Peak Marker
          const peakX = (selectedMineral.resonancePeakKHz / 120) * w;
          ctx.strokeStyle = "#f59e0b";
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(peakX, 0);
          ctx.lineTo(peakX, h);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = "#f59e0b";
          ctx.font = "10px monospace";
          ctx.fillText(`PEAK: ${selectedMineral.resonancePeakKHz} kHz`, peakX + 4, 16);
        }
      }
      animId = requestAnimationFrame(renderSpectrum);
    };

    renderSpectrum();
    return () => cancelAnimationFrame(animId);
  }, [currentFrequencyKHz, selectedMineral, matchConfidence]);

  const handleFrequencyChange = (val: number) => {
    setCurrentFrequencyKHz(val);
    if (isAudioEnabled) {
      playResonanceTone(val * 10, 180);
    }
  };

  const handleAutoTunePeak = (mineral: MineralProfile) => {
    setSelectedMineral(mineral);
    setCurrentFrequencyKHz(mineral.resonancePeakKHz);
    playResonanceTone(mineral.resonancePeakKHz * 10, 300);
  };

  const handleExecuteScan = () => {
    setIsScanning(true);
    playResonanceTone(currentFrequencyKHz * 10, 600);
    setTimeout(() => {
      setIsScanning(false);
    }, 1800);
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Espectrometría de Resonancia Electromagnética & Carga Mineral
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-white/10">
                0.1 Hz - 100 MHz
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Detección espectral no invasiva para la soberanía de litio, tierras raras y reservas hidrogeológicas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="toggle-audio-resonance-btn"
            onClick={() => {
              setIsAudioEnabled(!isAudioEnabled);
              if (!isAudioEnabled) playResonanceTone(440, 200);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider border transition cursor-pointer ${
              isAudioEnabled
                ? "bg-neutral-900 text-cyan-300 border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                : "bg-neutral-950 text-neutral-400 border-white/5 hover:text-white"
            }`}
          >
            {isAudioEnabled ? <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>Monitor Acústico EM</span>
          </button>

          <button
            id="scan-sweep-btn"
            onClick={handleExecuteScan}
            disabled={isScanning}
            className="flex items-center gap-2 px-4 py-1.5 rounded bg-neutral-900 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-500/50 font-mono text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(16,185,129,0.2)] transition cursor-pointer disabled:opacity-50"
          >
            <Activity className={`w-3.5 h-3.5 ${isScanning ? "animate-spin" : ""}`} />
            <span>{isScanning ? "Barriendo..." : "Escanear Estratos"}</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Spectral Visualizer + Mineral Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Tuner & FFT Spectrum (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* FFT Canvas Card */}
          <div className="p-5 rounded bg-black border border-white/10 shadow-2xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">
                  Analizador Espectral FFT & Armónicos Dieléctricos
                </h3>
              </div>

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="text-neutral-500 text-[10px] uppercase tracking-wider">COINCIDENCIA:</span>
                <span
                  className={`font-bold px-2 py-0.5 rounded text-xs ${
                    matchConfidence > 80
                      ? "bg-neutral-900 text-emerald-400 border border-emerald-500/40 shadow-[0_0_6px_rgba(16,185,129,0.3)]"
                      : matchConfidence > 50
                      ? "bg-neutral-900 text-cyan-300 border border-cyan-400/40"
                      : "bg-neutral-900 text-amber-300 border border-amber-500/40"
                  }`}
                >
                  {matchConfidence}%
                </span>
              </div>
            </div>

            {/* Canvas */}
            <div className="w-full h-52 bg-[#020202] rounded border border-white/10 overflow-hidden relative">
              <canvas
                ref={canvasRef}
                width={650}
                height={208}
                className="w-full h-full block"
              />
            </div>

            {/* Frequency Sweep Slider & Micro-Tuner */}
            <div className="p-4 rounded bg-neutral-950 border border-white/5 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-400 flex items-center gap-2 uppercase tracking-wider text-[11px]">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  Sintonizador de Resonancia:
                </span>
                <span className="text-cyan-300 font-bold text-sm">
                  {currentFrequencyKHz.toFixed(2)} kHz
                </span>
              </div>

              <input
                id="frequency-sweep-slider"
                type="range"
                min="1.0"
                max="110.0"
                step="0.05"
                value={currentFrequencyKHz}
                onChange={(e) => handleFrequencyChange(parseFloat(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded appearance-none cursor-pointer accent-cyan-400"
              />

              <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 uppercase tracking-widest">
                <span>0.1 kHz (Acuíferos)</span>
                <span>40-50 kHz (Litio)</span>
                <span>80-100 kHz (Tierras Raras)</span>
              </div>
            </div>

            {/* Depth Strata Slice Scanner */}
            <div className="p-4 rounded bg-neutral-950 border border-white/5 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-400 flex items-center gap-2 uppercase tracking-wider text-[11px]">
                  <Layers className="w-3.5 h-3.5 text-amber-400" />
                  Profundidad de Penetración de Piel (Skin Depth):
                </span>
                <span className="text-amber-400 font-bold">{depthScanMeters} m</span>
              </div>

              <input
                id="depth-scan-slider"
                type="range"
                min="50"
                max="2500"
                step="25"
                value={depthScanMeters}
                onChange={(e) => setDepthScanMeters(parseInt(e.target.value))}
                className="w-full h-2 bg-neutral-800 rounded appearance-none cursor-pointer accent-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Mineral Database & Match Card (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Selected Mineral Match Card */}
          <div className="p-5 rounded bg-black border border-cyan-400/30 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold text-white uppercase font-mono tracking-widest">
                  Perfil de Firma Espectral
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-cyan-400/40">
                {selectedMineral.category}
              </span>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{selectedMineral.name}</h3>
              <p className="text-xs font-mono text-cyan-400 mt-0.5">{selectedMineral.formula}</p>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed bg-neutral-950 p-3 rounded border border-white/5">
              {selectedMineral.strategicImportance}
            </p>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Pico Resonancia</span>
                <span className="font-bold text-amber-300">{selectedMineral.resonancePeakKHz} kHz</span>
              </div>
              <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Conductividad</span>
                <span className="font-bold text-emerald-400">{selectedMineral.conductivitySm} S/m</span>
              </div>
              <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Cte. Dieléctrica (εr)</span>
                <span className="font-bold text-cyan-300">{selectedMineral.dielectricConstant}</span>
              </div>
              <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Prof. Piel Teórica</span>
                <span className="font-bold text-white">{selectedMineral.skinDepthMeters} m</span>
              </div>
            </div>

            <button
              id="send-to-sapiens-btn"
              onClick={() =>
                onAnalyzeWithSapiens(
                  selectedMineral.name,
                  selectedMineral.resonancePeakKHz,
                  selectedMineral.conductivitySm
                )
              }
              className="mt-1 w-full py-2.5 px-3 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-wider transition flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.15)]"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Optimizar Recursos con Sapiens IA</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>

          {/* Mineral Preset Selector */}
          <div className="p-5 rounded bg-black border border-white/10 flex flex-col gap-3 shadow-xl">
            <h4 className="text-xs font-bold text-white uppercase font-mono tracking-widest flex items-center gap-2">
              <TrendingUp className="w-3.5 h-3.5 text-cyan-400" />
              <span>Firmas Mineralógicas Soberanas</span>
            </h4>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {SPECTRAL_DATABASE.map((min) => {
                const isSelected = selectedMineral.id === min.id;
                return (
                  <button
                    key={min.id}
                    onClick={() => handleAutoTunePeak(min)}
                    className={`w-full p-2.5 rounded border text-left text-xs transition cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? "bg-neutral-900 border-cyan-400/50 text-white shadow-[0_0_8px_rgba(34,211,238,0.15)]"
                        : "bg-neutral-950 border-white/5 text-neutral-400 hover:border-white/20 hover:text-white"
                    }`}
                  >
                    <div>
                      <div className="font-bold truncate max-w-[200px] text-white">{min.name}</div>
                      <div className="text-[10px] font-mono text-neutral-500 mt-0.5">{min.resonancePeakKHz} kHz | {min.conductivitySm} S/m</div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-400 bg-neutral-900 px-2 py-0.5 rounded border border-amber-500/40">
                      {min.resonancePeakKHz} kHz
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
