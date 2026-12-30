import React, { useState } from "react";
import {
  CalendarRange,
  CheckCircle2,
  Clock,
  Cpu,
  Sparkles,
  Layers,
  ShieldCheck,
  TrendingUp,
  Sliders,
  Award,
} from "lucide-react";
import { RoadmapMilestone } from "../types";
import { playResonanceTone } from "../utils/audio";

interface RoadmapMilestonesViewProps {
  milestones: RoadmapMilestone[];
  onUpdateMilestoneProgress: (id: number, newProgress: number) => void;
}

export const RoadmapMilestonesView: React.FC<RoadmapMilestonesViewProps> = ({
  milestones,
  onUpdateMilestoneProgress,
}) => {
  // IEC Tensor calibration parameters
  const [sovereignFactor, setSovereignFactor] = useState(0.95);
  const [energyYieldWeight, setEnergyYieldWeight] = useState(0.88);
  const [ecosystemProtection, setEcosystemProtection] = useState(0.99);
  const [latencyBudgetMs, setLatencyBudgetMs] = useState(4.5);

  // Dynamic calculated IEC Tensor Rank & Readiness Index
  const compositeTensorScore = Number(
    ((sovereignFactor * 0.35 + energyYieldWeight * 0.25 + ecosystemProtection * 0.4) * 100).toFixed(1)
  );

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <CalendarRange className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Tablero de Hitos Críticos & Horizonte Soberano 2030
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                TENSORES IEC
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Evolución estratégica de la infraestructura cuántica e industrial para la gestión de recursos territoriales
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-3 py-1.5 rounded bg-neutral-950 border border-cyan-400/30 text-cyan-300 font-bold tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.15)]">
            CALIDAD TENSORIAL: {compositeTensorScore}%
          </span>
        </div>
      </div>

      {/* Main Grid: Milestones + IEC Tensor Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: 5-Phase Timeline (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Fases de Maduración Tecnológica 2026 - 2030
                </h3>
              </div>
            </div>

            <div className="space-y-4">
              {milestones.map((m) => {
                const isComplete = m.status === "COMPLETED";
                const isInProgress = m.status === "IN_PROGRESS";

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded border transition flex flex-col gap-3 ${
                      isComplete
                        ? "bg-neutral-950 border-emerald-500/30"
                        : isInProgress
                        ? "bg-neutral-950 border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.1)]"
                        : "bg-black border-white/5 opacity-70"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                          {m.phase} ({m.targetYear})
                        </span>
                        <h4 className="text-xs font-bold text-white tracking-wide">{m.title}</h4>
                      </div>

                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                          isComplete
                            ? "bg-neutral-900 text-emerald-300 border border-emerald-500/40"
                            : isInProgress
                            ? "bg-neutral-900 text-cyan-300 border border-cyan-400/40"
                            : "bg-neutral-900 text-neutral-400 border border-white/10"
                        }`}
                      >
                        {m.status}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                      {m.description}
                    </p>

                    <div className="p-2.5 rounded bg-black border border-white/10 text-[11px] font-mono text-neutral-400 flex items-center justify-between">
                      <span>Entregable Clave: <strong className="text-neutral-200">{m.keyDeliverable}</strong></span>
                      <span className="text-emerald-400 font-bold">Auditoría: {m.complianceScore}%</span>
                    </div>

                    {/* Interactive Progress Slider */}
                    <div className="flex items-center gap-3 pt-1">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={m.progressPct}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          onUpdateMilestoneProgress(m.id, val);
                        }}
                        className="flex-1 h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-cyan-400"
                      />
                      <span className="text-xs font-mono font-bold text-cyan-300 w-10 text-right">
                        {m.progressPct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: IEC Tensor Matrix Calibrator (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Calibrador de Tensores de Decisión IEC
                </h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-300 bg-neutral-900 px-2 py-0.5 rounded border border-cyan-400/40">
                SAPIENS-IEC
              </span>
            </div>

            <div className="space-y-4 text-xs font-mono">
              <div>
                <div className="flex justify-between text-neutral-300 mb-1.5">
                  <span className="uppercase tracking-wider text-[10px] text-neutral-400">Factor de Soberanía Territorial:</span>
                  <span className="font-bold text-cyan-300">{sovereignFactor}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.0"
                  step="0.01"
                  value={sovereignFactor}
                  onChange={(e) => {
                    setSovereignFactor(parseFloat(e.target.value));
                    playResonanceTone(320, 80);
                  }}
                  className="w-full h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-neutral-300 mb-1.5">
                  <span className="uppercase tracking-wider text-[10px] text-neutral-400">Ponderación Rendimiento Energético:</span>
                  <span className="font-bold text-amber-300">{energyYieldWeight}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.0"
                  step="0.01"
                  value={energyYieldWeight}
                  onChange={(e) => {
                    setEnergyYieldWeight(parseFloat(e.target.value));
                    playResonanceTone(420, 80);
                  }}
                  className="w-full h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-amber-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-neutral-300 mb-1.5">
                  <span className="uppercase tracking-wider text-[10px] text-neutral-400">Preservación Ecosistémica (Acuíferos):</span>
                  <span className="font-bold text-emerald-300">{ecosystemProtection}</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="1.0"
                  step="0.01"
                  value={ecosystemProtection}
                  onChange={(e) => {
                    setEcosystemProtection(parseFloat(e.target.value));
                    playResonanceTone(520, 80);
                  }}
                  className="w-full h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-neutral-300 mb-1.5">
                  <span className="uppercase tracking-wider text-[10px] text-neutral-400">Presupuesto de Latencia Tectónica:</span>
                  <span className="font-bold text-neutral-200">{latencyBudgetMs} ms</span>
                </div>
                <input
                  type="range"
                  min="1.0"
                  max="10.0"
                  step="0.1"
                  value={latencyBudgetMs}
                  onChange={(e) => {
                    setLatencyBudgetMs(parseFloat(e.target.value));
                  }}
                  className="w-full h-1 bg-neutral-800 rounded appearance-none cursor-pointer accent-white"
                />
              </div>

              {/* Composite Summary Card */}
              <div className="p-4 rounded bg-neutral-950 border border-cyan-400/20 flex flex-col gap-2 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 text-xs uppercase tracking-wider">Índice Tensorial Compuesto:</span>
                  <span className="text-base font-bold text-white font-mono">
                    {compositeTensorScore} / 100
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 font-sans leading-relaxed">
                  Los tensores IEC garantizan que la extracción de salmueras litíferas y tierras raras se detenga automáticamente si el modelo predictivo detecta un riesgo de falla tectónica superior al umbral soberano.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
