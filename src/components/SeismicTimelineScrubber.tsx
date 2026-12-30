import React, { useState, useEffect, useRef } from "react";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  FastForward,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Activity,
  Zap,
  Layers,
  Sparkles,
  ShieldCheck,
  Compass,
  Radio,
} from "lucide-react";
import { HistoricalSeismicTrigger, TectonicFault } from "../types";
import { playResonanceTone } from "../utils/audio";

interface SeismicTimelineScrubberProps {
  events: HistoricalSeismicTrigger[];
  activeEventIndex: number;
  isLive: boolean;
  onSelectEventIndex: (index: number) => void;
  onReturnToLive: () => void;
  currentFaults: TectonicFault[];
}

export const SeismicTimelineScrubber: React.FC<SeismicTimelineScrubberProps> = ({
  events,
  activeEventIndex,
  isLive,
  onSelectEventIndex,
  onReturnToLive,
  currentFaults,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 2 | 4>(1);
  const [hoveredEventIndex, setHoveredEventIndex] = useState<number | null>(null);

  const activeEvent = events[activeEventIndex] || events[events.length - 1];

  // Auto-play timeline progression
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        onSelectEventIndex((activeEventIndex + 1) % events.length);
        playResonanceTone(350 + (activeEventIndex % events.length) * 35, 120);
      }, 3000 / playbackSpeed);
    }
    return () => clearInterval(interval);
  }, [isPlaying, activeEventIndex, events.length, playbackSpeed, onSelectEventIndex]);

  const handlePrev = () => {
    const prev = activeEventIndex > 0 ? activeEventIndex - 1 : events.length - 1;
    onSelectEventIndex(prev);
    playResonanceTone(320, 100);
  };

  const handleNext = () => {
    const next = (activeEventIndex + 1) % events.length;
    onSelectEventIndex(next);
    playResonanceTone(440, 100);
  };

  const getWarningBadge = (level: HistoricalSeismicTrigger["warningLevel"]) => {
    switch (level) {
      case "CRITICAL":
        return {
          bg: "bg-rose-950/70 text-rose-300 border-rose-500/60 shadow-[0_0_12px_rgba(244,63,94,0.35)]",
          dot: "bg-rose-400 shadow-[0_0_8px_#f43f5e]",
          label: "ALERTA CRÍTICA (P-WAVE DISRUPT)",
        };
      case "ELEVATED":
        return {
          bg: "bg-amber-950/70 text-amber-300 border-amber-500/60 shadow-[0_0_12px_rgba(245,158,11,0.25)]",
          dot: "bg-amber-400 shadow-[0_0_8px_#fbbf24]",
          label: "ALERTA ELEVADA (SOBREESFUERZO)",
        };
      case "ADVISORY":
        return {
          bg: "bg-yellow-950/60 text-yellow-300 border-yellow-500/40",
          dot: "bg-yellow-400",
          label: "AVISO PREVENTIVO",
        };
      default:
        return {
          bg: "bg-emerald-950/60 text-emerald-300 border-emerald-500/40",
          dot: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
          label: "RÉGIMEN BASAL ESTABLE",
        };
    }
  };

  const badge = getWarningBadge(activeEvent.warningLevel);

  return (
    <div className="flex flex-col gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
      {/* Top Header & Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded border border-cyan-400/40 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">
                Línea Temporal de Disparos Sísmicos & Evolución de Fallas
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-400/30">
                ARAE Geostat v4.2
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              Deslice la barra para reconstruir la deformación cortical y la respuesta geoestadística de fallas
            </p>
          </div>
        </div>

        {/* Live vs Historic Mode Status Badge & Toggle */}
        <div className="flex items-center gap-2">
          {isLive ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shadow-[0_0_8px_#34d399]" />
              <span className="font-bold tracking-wider">MODO TIEMPO REAL (LIVE STREAM)</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded bg-amber-950/60 border border-amber-500/50 text-amber-300 text-xs font-mono">
                <Radio className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span className="font-bold tracking-wider">REPRODUCIENDO HISTORIAL [{activeEvent.timeOffsetLabel}]</span>
              </div>
              <button
                id="timeline-snap-live-btn"
                onClick={onReturnToLive}
                className="px-3 py-1.5 rounded bg-neutral-900 hover:bg-emerald-950/60 text-emerald-300 border border-emerald-500/40 text-xs font-mono uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
              >
                <RotateCcw className="w-3 h-3 text-emerald-400" />
                <span>Volver a LIVE</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main Scrubber Control Track */}
      <div className="flex flex-col gap-3 bg-neutral-950 p-4 rounded border border-white/5">
        {/* Playback & Step Controls Bar */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-1.5">
            <button
              id="timeline-prev-btn"
              onClick={handlePrev}
              title="Disparo sísmico anterior"
              className="p-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              id="timeline-play-pause-btn"
              onClick={() => {
                setIsPlaying(!isPlaying);
                playResonanceTone(isPlaying ? 280 : 500, 150);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                isPlaying
                  ? "bg-amber-950/60 border-amber-500/60 text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.25)]"
                  : "bg-neutral-900 hover:bg-cyan-950/50 border-cyan-400/40 text-cyan-300"
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>Reproducir</span>
                </>
              )}
            </button>

            <button
              id="timeline-next-btn"
              onClick={handleNext}
              title="Disparo sísmico siguiente"
              className="p-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-white/10 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Speed Selector */}
            <div className="flex items-center gap-1 ml-2 bg-neutral-900 px-2 py-1 rounded border border-white/10 text-[11px] font-mono">
              <span className="text-neutral-500 mr-1">VEL:</span>
              {[1, 2, 4].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd as 1 | 2 | 4)}
                  className={`px-1.5 py-0.5 rounded cursor-pointer transition ${
                    playbackSpeed === spd
                      ? "bg-cyan-950 text-cyan-300 font-bold border border-cyan-500/40"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>
          </div>

          {/* Current Active Timestamp Display */}
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="text-neutral-400">
              DISPARO: <strong className="text-white">{activeEventIndex + 1} de {events.length}</strong>
            </span>
            <span className="text-neutral-400">
              ÉPOCA: <strong className="text-cyan-300">{activeEvent.timeOffsetLabel}</strong>
            </span>
            <span className="text-neutral-400">
              FECHA: <strong className="text-neutral-200">{new Date(activeEvent.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</strong>
            </span>
          </div>
        </div>

        {/* Timeline Slider Track with Event Markers */}
        <div className="relative pt-6 pb-2 px-3 select-none">
          {/* Background Track Line */}
          <div className="w-full h-2 bg-neutral-900 rounded-full relative overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-amber-500 to-rose-500 transition-all duration-300 rounded-full"
              style={{
                width: `${(activeEventIndex / (events.length - 1)) * 100}%`,
              }}
            />
          </div>

          {/* Native Range Slider Layer for smooth drag scrubbing */}
          <input
            type="range"
            min={0}
            max={events.length - 1}
            step={1}
            value={activeEventIndex}
            onChange={(e) => {
              const val = Number(e.target.value);
              onSelectEventIndex(val);
              playResonanceTone(320 + val * 30, 80);
            }}
            className="absolute top-6 left-3 right-3 w-[calc(100%-24px)] h-2 opacity-0 cursor-pointer z-20"
          />

          {/* Interactive Discrete Event Markers */}
          <div className="absolute top-4 left-3 right-3 flex justify-between pointer-events-none">
            {events.map((evt, idx) => {
              const isCurrent = idx === activeEventIndex;
              const isPast = idx <= activeEventIndex;
              const isHovered = hoveredEventIndex === idx;

              let markerColor = "bg-emerald-400 border-emerald-600";
              if (evt.warningLevel === "CRITICAL") markerColor = "bg-rose-500 border-rose-300 shadow-[0_0_8px_#f43f5e]";
              else if (evt.warningLevel === "ELEVATED") markerColor = "bg-amber-500 border-amber-300 shadow-[0_0_8px_#fbbf24]";
              else if (evt.warningLevel === "ADVISORY") markerColor = "bg-yellow-400 border-yellow-200";

              return (
                <div
                  key={evt.id}
                  className="relative flex flex-col items-center pointer-events-auto cursor-pointer"
                  onMouseEnter={() => setHoveredEventIndex(idx)}
                  onMouseLeave={() => setHoveredEventIndex(null)}
                  onClick={() => {
                    onSelectEventIndex(idx);
                    playResonanceTone(300 + idx * 35, 100);
                  }}
                >
                  {/* Pin Circle */}
                  <div
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                      isCurrent
                        ? `${markerColor} scale-125 ring-4 ring-cyan-500/30`
                        : isPast
                        ? `${markerColor} opacity-90`
                        : "bg-neutral-800 border-neutral-600 opacity-60"
                    }`}
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-black" />
                  </div>

                  {/* Label below marker */}
                  <span
                    className={`text-[9px] font-mono mt-2 transition-colors whitespace-nowrap ${
                      isCurrent ? "text-cyan-300 font-bold" : "text-neutral-500"
                    }`}
                  >
                    {evt.timeOffsetLabel.split(" ")[0]}
                  </span>

                  {/* Tooltip on Hover */}
                  {isHovered && (
                    <div className="absolute -top-16 z-30 bg-black/95 p-2 rounded border border-white/20 shadow-2xl backdrop-blur-md text-[10px] font-mono w-48 pointer-events-none -translate-x-1/2 left-1/2">
                      <div className="text-white font-bold truncate">{evt.title}</div>
                      <div className="flex justify-between text-neutral-400 mt-1">
                        <span>Mag: <strong className="text-rose-400">{evt.magnitude}M</strong></span>
                        <span>Esfuerzo: <strong className="text-amber-300">{evt.stressKPa} kPa</strong></span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Dynamic Snapshot Details & Warning Evolution Panel */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: Active Historical Trigger Context (7 cols) */}
        <div className="md:col-span-7 p-4 rounded bg-neutral-950 border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                {activeEvent.title}
              </h4>
            </div>
            <div className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border flex items-center gap-1.5 ${badge.bg}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
              <span>{badge.label}</span>
            </div>
          </div>

          <p className="text-xs text-neutral-300 leading-relaxed font-sans">
            {activeEvent.description}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono pt-1">
            <div className="p-2 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Magnitud</span>
              <span className="text-sm font-bold text-rose-400">{activeEvent.magnitude} M</span>
            </div>
            <div className="p-2 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Profundidad</span>
              <span className="text-sm font-bold text-cyan-300">{activeEvent.depthKm} km</span>
            </div>
            <div className="p-2 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Esfuerzo Cortante</span>
              <span className="text-sm font-bold text-amber-300">{activeEvent.stressKPa} kPa</span>
            </div>
            <div className="p-2 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Aceleración</span>
              <span className="text-sm font-bold text-emerald-400">{activeEvent.accelerationG} G</span>
            </div>
          </div>

          {/* Geological & ARAE Resource Impact */}
          <div className="p-3 rounded bg-black border border-cyan-400/20 text-xs">
            <div className="flex items-center gap-2 font-mono text-[10px] text-cyan-400 uppercase tracking-widest font-bold mb-1">
              <Sparkles className="w-3 h-3" />
              <span>Impacto en Modelado de Recursos ARAE:</span>
            </div>
            <p className="text-neutral-300 text-xs font-mono">
              {activeEvent.inferredResourceImpact}
            </p>
          </div>

          {/* Cryptographic ZKP Verification Stamp */}
          <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 pt-1 border-t border-white/5">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>ZKP SNARK STAMP:</span>
            </div>
            <span className="text-neutral-400 truncate max-w-[280px]">
              {activeEvent.zkpProofHash}
            </span>
          </div>
        </div>

        {/* Right: Geostatistical Kriging Variance & Fault Warnings Evolution (5 cols) */}
        <div className="md:col-span-5 p-4 rounded bg-neutral-950 border border-white/10 flex flex-col gap-3">
          <div className="flex items-center justify-between border-b border-white/5 pb-2">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-400" />
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                Geoestadística Kriging & Fallas
              </h4>
            </div>
            <span className="text-[10px] font-mono text-neutral-400">
              PyKrige + PostGIS
            </span>
          </div>

          {/* Kriging Spatial Metrics */}
          <div className="grid grid-cols-2 gap-2 text-xs font-mono">
            <div className="p-2.5 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Varianza Kriging (σ²)</span>
              <span className="text-sm font-bold text-cyan-300">
                {activeEvent.krigingVariance.toFixed(3)}
              </span>
              <span className="text-[9px] text-neutral-500 block mt-0.5">Incertidumbre espacial</span>
            </div>
            <div className="p-2.5 rounded bg-black border border-white/5">
              <span className="text-[9px] uppercase text-neutral-500 block">Densidad de Roca</span>
              <span className="text-sm font-bold text-amber-400">
                {activeEvent.probabilisticDensityGcm3} g/cm³
              </span>
              <span className="text-[9px] text-neutral-500 block mt-0.5">Modelo Probabilístico</span>
            </div>
          </div>

          {/* Fault Status Snapshot at this specific timestamp */}
          <div className="space-y-1.5 text-xs font-mono">
            <span className="text-[10px] uppercase text-neutral-400 block tracking-wider font-bold">
              Estado de Fallas en esta Época:
            </span>
            {activeEvent.faultSnapshots.map((fSnap) => {
              const isCritical = fSnap.riskStatus === "CRITICAL_MONITORING";
              const isElevated = fSnap.riskStatus === "ELEVATED";

              return (
                <div
                  key={fSnap.faultId}
                  className="p-2 rounded bg-black border border-white/5 flex items-center justify-between"
                >
                  <div>
                    <span className="font-bold text-white block truncate max-w-[180px]">
                      {fSnap.faultName}
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      Esfuerzo: <strong className="text-amber-300">{fSnap.stressKPa} kPa</strong> | Slip: {fSnap.slipRateMmYear} mm/y
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                      isCritical
                        ? "bg-rose-950 text-rose-300 border-rose-500"
                        : isElevated
                        ? "bg-amber-950 text-amber-300 border-amber-500"
                        : "bg-emerald-950 text-emerald-300 border-emerald-500"
                    }`}
                  >
                    {fSnap.riskStatus}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
