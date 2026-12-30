import React, { useState, useEffect, useRef } from "react";
import {
  Globe2,
  Activity,
  Layers,
  Zap,
  MapPin,
  Crosshair,
  AlertTriangle,
  Play,
  Volume2,
  Sparkles,
  RefreshCw,
  Compass,
  Cpu,
  Clock,
  Radio,
} from "lucide-react";
import { SensorNode, TectonicFault, MineralDeposit, PostGISCoordinate, HistoricalSeismicTrigger } from "../types";
import { HISTORICAL_SEISMIC_TRIGGERS } from "../data/enterpriseData";
import { SeismicTimelineScrubber } from "./SeismicTimelineScrubber";
import { playResonanceTone } from "../utils/audio";

interface GeoSpatialTectonicViewProps {
  sensorNodes: SensorNode[];
  faults: TectonicFault[];
  mineralDeposits: MineralDeposit[];
  onTriggerAnalysis: (context: {
    regionName: string;
    coords: PostGISCoordinate;
    tectonicData: any;
    geomagneticData: any;
    mineralHypothesis: string;
  }) => void;
  onPublishEvent: (topic: string, node: string, payload: any) => void;
}

export const GeoSpatialTectonicView: React.FC<GeoSpatialTectonicViewProps> = ({
  sensorNodes,
  faults,
  mineralDeposits,
  onTriggerAnalysis,
  onPublishEvent,
}) => {
  // Timeline State
  const [timelineEvents] = useState<HistoricalSeismicTrigger[]>(HISTORICAL_SEISMIC_TRIGGERS);
  const [activeEventIndex, setActiveEventIndex] = useState<number>(HISTORICAL_SEISMIC_TRIGGERS.length - 1);
  const isLive = activeEventIndex === timelineEvents.length - 1;
  const activeHistoricalEvent = timelineEvents[activeEventIndex];

  // Dynamic Fault States based on Timeline
  const displayedFaults = faults.map((f) => {
    const snap = activeHistoricalEvent?.faultSnapshots?.find((s) => s.faultId === f.id);
    if (snap) {
      return {
        ...f,
        currentStressKPa: snap.stressKPa,
        riskStatus: snap.riskStatus,
        slipRateMmYear: snap.slipRateMmYear,
      };
    }
    return f;
  });

  // Layer toggles
  const [showFaults, setShowFaults] = useState(true);
  const [showMinerals, setShowMinerals] = useState(true);
  const [showSensors, setShowSensors] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [showGrid, setShowGrid] = useState(true);

  // Active selected item
  const [selectedNode, setSelectedNode] = useState<SensorNode | null>(sensorNodes[0] || null);
  const [selectedDeposit, setSelectedDeposit] = useState<MineralDeposit | null>(mineralDeposits[0] || null);

  // Live map cursor crosshair
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number; elev: number }>({
    lat: -23.652,
    lng: -68.214,
    elev: 2420,
  });

  // Seismic pulse simulation
  const [isSimulatingPulse, setIsSimulatingPulse] = useState(false);
  const [seismicStress, setSeismicStress] = useState(14.8); // µε
  const [peakMagnitude, setPeakMagnitude] = useState(2.1);
  const [liveLatency, setLiveLatency] = useState(3.85);

  // Update telemetry and reticle when timeline event changes
  useEffect(() => {
    if (activeHistoricalEvent) {
      setCursorCoords(activeHistoricalEvent.coords);
      setPeakMagnitude(activeHistoricalEvent.magnitude);
      setSeismicStress(Number((activeHistoricalEvent.stressKPa / 45).toFixed(1)));
    }
  }, [activeEventIndex, activeHistoricalEvent]);

  // Canvas refs for high-speed sub-10ms seismic oscilloscope
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveHistoryRef = useRef<number[]>(new Array(120).fill(0));

  // 60FPS real-time canvas oscilloscope
  useEffect(() => {
    let animationFrameId: number;
    let phase = 0;

    const renderWave = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;
          ctx.clearRect(0, 0, width, height);

          // Background grid
          ctx.strokeStyle = "rgba(30, 41, 59, 0.6)";
          ctx.lineWidth = 1;
          for (let x = 0; x < width; x += 30) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = 0; y < height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }

          // Generate new data point with realistic P-wave / S-wave superposition
          phase += 0.15;
          const noise = (Math.random() - 0.5) * 4;
          const pWave = Math.sin(phase * 1.8) * 12;
          const sWave = Math.sin(phase * 0.6) * 18;
          const pulseBoost = isSimulatingPulse ? Math.sin(phase * 4.2) * 35 : 0;
          const currentVal = pWave + sWave + noise + pulseBoost;

          waveHistoryRef.current.push(currentVal);
          if (waveHistoryRef.current.length > width / 3) {
            waveHistoryRef.current.shift();
          }

          // Draw baseline
          ctx.strokeStyle = "rgba(14, 165, 233, 0.25)";
          ctx.beginPath();
          ctx.moveTo(0, height / 2);
          ctx.lineTo(width, height / 2);
          ctx.stroke();

          // Draw P-Wave & S-Wave Seismic trace
          ctx.strokeStyle = isSimulatingPulse ? "#f43f5e" : "#06b6d4";
          ctx.lineWidth = 2;
          ctx.beginPath();

          const step = width / waveHistoryRef.current.length;
          waveHistoryRef.current.forEach((val, i) => {
            const x = i * step;
            const y = height / 2 + val;
            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
          });
          ctx.stroke();

          // Glow shadow
          ctx.shadowBlur = isSimulatingPulse ? 12 : 6;
          ctx.shadowColor = isSimulatingPulse ? "rgba(244, 63, 94, 0.6)" : "rgba(6, 182, 212, 0.4)";
        }
      }
      animationFrameId = requestAnimationFrame(renderWave);
    };

    renderWave();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isSimulatingPulse]);

  // Live micro-telemetry jitter
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveLatency(Number((2.8 + Math.random() * 3.1).toFixed(2)));
      setSeismicStress(Number((12.0 + Math.random() * 5.2).toFixed(1)));
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const handleSimulateSeismicEvent = () => {
    setIsSimulatingPulse(true);
    const mag = Number((2.8 + Math.random() * 1.5).toFixed(1));
    setPeakMagnitude(mag);
    playResonanceTone(440, 800);

    onPublishEvent("tectonic.seismic.p-wave", selectedNode?.id || "NODE-ANDES-07", {
      magnitude: mag,
      depthKm: 16.4,
      frequencyHz: 12.8,
      accelerationG: 0.048,
      zone: selectedDeposit?.name || "Falla Atacama Occidental",
      crustalStrainMicro: 34.8,
    });

    setTimeout(() => {
      setIsSimulatingPulse(false);
    }, 3000);
  };

  // Convert GPS coordinates to local SVG viewport percentage
  // Region bounds approximately Lat [-24.5 to -23.0], Lng [-68.8 to -67.4]
  const projectCoords = (lng: number, lat: number) => {
    const minLng = -68.8;
    const maxLng = -67.4;
    const minLat = -24.4;
    const maxLat = -23.0;

    const x = ((lng - minLng) / (maxLng - minLng)) * 100;
    const y = ((maxLat - lat) / (maxLat - minLat)) * 100;
    return { x: Math.max(5, Math.min(95, x)), y: Math.max(5, Math.min(95, y)) };
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) / rect.width;
    const clickY = (e.clientY - rect.top) / rect.height;

    const minLng = -68.8;
    const maxLng = -67.4;
    const minLat = -24.4;
    const maxLat = -23.0;

    const lng = Number((minLng + clickX * (maxLng - minLng)).toFixed(4));
    const lat = Number((maxLat - clickY * (maxLat - minLat)).toFixed(4));
    const elev = Math.floor(2100 + Math.random() * 1800);

    setCursorCoords({ lat, lng, elev });
    playResonanceTone(260, 150);
  };

  const handleExecuteSapiensAnalysis = () => {
    const target = selectedDeposit || mineralDeposits[0];
    onTriggerAnalysis({
      regionName: target.name,
      coords: target.coords,
      tectonicData: {
        freq: selectedNode?.lastReading.freqHz || 7.83,
        magnitude: selectedNode?.lastReading.magnitude || 1.8,
        strain: seismicStress,
        latency: liveLatency,
      },
      geomagneticData: {
        emFreq: target.resonanceFreqKHz,
        conductivity: target.conductivitySm,
        magAnomaly: "+92.4",
      },
      mineralHypothesis: `${target.name} (${target.primaryElement}) - Pureza ${target.purityGrade}`,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Top Banner & Layer Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Globe2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Cartografía Tectónica PostGIS & Resonancia Territorial
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                SRID 4326
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Monitoreo sub-10ms de deformación cortical, fallas sismogénicas y depósitos minerales estratégicos
            </p>
          </div>
        </div>

        {/* Layer Toggles */}
        <div className="flex items-center gap-2 flex-wrap font-mono text-[11px]">
          <button
            id="toggle-faults-btn"
            onClick={() => setShowFaults(!showFaults)}
            className={`px-3 py-1.5 rounded uppercase tracking-wider border transition cursor-pointer flex items-center gap-2 ${
              showFaults
                ? "bg-rose-950/40 border-rose-500/50 text-rose-300 shadow-[0_0_8px_rgba(244,63,94,0.2)]"
                : "bg-neutral-900 border-white/5 text-neutral-500"
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${showFaults ? "bg-rose-400 shadow-[0_0_6px_#f43f5e]" : "bg-neutral-600"}`} />
            <span>Fallas Tectónicas</span>
          </button>

          <button
            id="toggle-minerals-btn"
            onClick={() => setShowMinerals(!showMinerals)}
            className={`px-3 py-1.5 rounded uppercase tracking-wider border transition cursor-pointer flex items-center gap-2 ${
              showMinerals
                ? "bg-amber-950/40 border-amber-500/50 text-amber-300 shadow-[0_0_8px_rgba(245,158,11,0.2)]"
                : "bg-neutral-900 border-white/5 text-neutral-500"
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${showMinerals ? "bg-amber-400 shadow-[0_0_6px_#fbbf24]" : "bg-neutral-600"}`} />
            <span>Yacimientos Soberanos</span>
          </button>

          <button
            id="toggle-sensors-btn"
            onClick={() => setShowSensors(!showSensors)}
            className={`px-3 py-1.5 rounded uppercase tracking-wider border transition cursor-pointer flex items-center gap-2 ${
              showSensors
                ? "bg-cyan-950/40 border-cyan-500/50 text-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                : "bg-neutral-900 border-white/5 text-neutral-500"
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${showSensors ? "bg-cyan-400 shadow-[0_0_6px_#22d3ee]" : "bg-neutral-600"}`} />
            <span>Sensores IoT</span>
          </button>

          <button
            id="toggle-heatmap-btn"
            onClick={() => setShowHeatmap(!showHeatmap)}
            className={`px-3 py-1.5 rounded uppercase tracking-wider border transition cursor-pointer flex items-center gap-2 ${
              showHeatmap
                ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.2)]"
                : "bg-neutral-900 border-white/5 text-neutral-500"
            }`}
          >
            <div className={`w-2 h-2 rounded-full ${showHeatmap ? "bg-emerald-400 shadow-[0_0_6px_#34d399]" : "bg-neutral-600"}`} />
            <span>Flujo Geomagnético</span>
          </button>
        </div>
      </div>

      {/* Seismic Historical Timeline & Fault Warning Evolution Scrubber */}
      <SeismicTimelineScrubber
        events={timelineEvents}
        activeEventIndex={activeEventIndex}
        isLive={isLive}
        onSelectEventIndex={(idx) => setActiveEventIndex(idx)}
        onReturnToLive={() => setActiveEventIndex(timelineEvents.length - 1)}
        currentFaults={displayedFaults}
      />

      {/* Main Grid: Map & Sub-10ms Seismic Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Interactive PostGIS SVG Map (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="relative rounded bg-black border border-white/10 overflow-hidden shadow-2xl">
            {/* Map Header HUD */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-3 bg-black/85 backdrop-blur-md px-3.5 py-1.5 rounded border border-white/10 text-xs font-mono text-neutral-300 shadow">
              <Compass className="w-3.5 h-3.5 text-cyan-400 animate-spin-slow" />
              <span>LAT: <span className="text-white font-bold">{cursorCoords.lat}°</span></span>
              <span>LON: <span className="text-white font-bold">{cursorCoords.lng}°</span></span>
              <span>ELEV: <span className="text-amber-400 font-bold">{cursorCoords.elev}m</span></span>
              {!isLive && (
                <span className="px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-500/40 font-bold text-[10px] animate-pulse">
                  REPLAY [{activeHistoricalEvent.timeOffsetLabel}]
                </span>
              )}
            </div>

            {/* Simulated Live Satellite / PostGIS Grid Layer */}
            <div className="w-full h-[460px] relative bg-[#040404] select-none bg-radial-grid">
              <svg
                id="postgis-territory-map"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
                onClick={handleMapClick}
                className="w-full h-full cursor-crosshair"
              >
                <defs>
                  {/* Grid Pattern */}
                  <pattern id="grid-pattern" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="0.25" />
                  </pattern>

                  {/* Geomagnetic Heatmap Gradient */}
                  <radialGradient id="geomag-hotspot-1" cx="35%" cy="45%" r="35%">
                    <stop offset="0%" stopColor="rgba(34, 211, 238, 0.35)" />
                    <stop offset="50%" stopColor="rgba(16, 185, 129, 0.15)" />
                    <stop offset="100%" stopColor="rgba(5, 5, 5, 0)" />
                  </radialGradient>
                  <radialGradient id="geomag-hotspot-2" cx="70%" cy="30%" r="30%">
                    <stop offset="0%" stopColor="rgba(245, 158, 11, 0.3)" />
                    <stop offset="70%" stopColor="rgba(239, 68, 68, 0.12)" />
                    <stop offset="100%" stopColor="rgba(5, 5, 5, 0)" />
                  </radialGradient>
                </defs>

                {/* Base Grid */}
                {showGrid && <rect width="100" height="100" fill="url(#grid-pattern)" />}

                {/* Geomagnetic Heat Flux Layer */}
                {showHeatmap && (
                  <>
                    <rect width="100" height="100" fill="url(#geomag-hotspot-1)" />
                    <rect width="100" height="100" fill="url(#geomag-hotspot-2)" />
                  </>
                )}

                {/* Tectonic Fault Lines */}
                {showFaults &&
                  displayedFaults.map((fault) => {
                    const pathData = fault.points
                      .map((pt, idx) => {
                        const proj = projectCoords(pt[0], pt[1]);
                        return `${idx === 0 ? "M" : "L"} ${proj.x} ${proj.y}`;
                      })
                      .join(" ");

                    const isCritical = fault.riskStatus === "CRITICAL_MONITORING";
                    const isElevated = fault.riskStatus === "ELEVATED";

                    const strokeColor = isSimulatingPulse || isCritical
                      ? "#f43f5e"
                      : isElevated
                      ? "#f59e0b"
                      : "#10b981";

                    const strokeWidth = isCritical ? "2.4" : isElevated ? "1.8" : "1.2";
                    const dashArray = isCritical ? "3, 1" : isElevated ? "4, 2" : "none";

                    return (
                      <g key={fault.id} className="cursor-pointer">
                        {/* Glow outline for high stress */}
                        {(isCritical || isElevated) && (
                          <path
                            d={pathData}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={isCritical ? "5" : "3.5"}
                            strokeOpacity={isCritical ? "0.35" : "0.2"}
                            className="transition-all duration-300"
                          />
                        )}
                        <path
                          d={pathData}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={strokeWidth}
                          strokeDasharray={dashArray}
                          className="transition-all duration-300"
                        />
                        {/* Fault label */}
                        {fault.points[0] && (
                          <text
                            x={projectCoords(fault.points[0][0], fault.points[0][1]).x + 2}
                            y={projectCoords(fault.points[0][0], fault.points[0][1]).y - 1.5}
                            fill={isCritical ? "#fda4af" : isElevated ? "#fde68a" : "#6ee7b7"}
                            fontSize="2.4"
                            fontFamily="monospace"
                            fontWeight={isCritical ? "bold" : "normal"}
                          >
                            {fault.name} [{fault.currentStressKPa} kPa] ({fault.riskStatus})
                          </text>
                        )}
                      </g>
                    );
                  })}

                {/* Historical Seismic Trigger Epicenter Marker */}
                {activeHistoricalEvent && !isLive && (() => {
                  const epic = projectCoords(activeHistoricalEvent.coords.lng, activeHistoricalEvent.coords.lat);
                  const isCrit = activeHistoricalEvent.warningLevel === "CRITICAL";
                  return (
                    <g pointerEvents="none" className="transition-all duration-500">
                      <circle
                        cx={epic.x}
                        cy={epic.y}
                        r={activeHistoricalEvent.magnitude * 2.8}
                        fill="none"
                        stroke={isCrit ? "#f43f5e" : "#fbbf24"}
                        strokeWidth="0.8"
                        strokeDasharray="2, 2"
                        className="animate-ping"
                      />
                      <circle
                        cx={epic.x}
                        cy={epic.y}
                        r="2.2"
                        fill={isCrit ? "#f43f5e" : "#fbbf24"}
                        stroke="#ffffff"
                        strokeWidth="0.5"
                      />
                      <rect
                        x={epic.x + 3}
                        y={epic.y - 4}
                        width="34"
                        height="6"
                        fill="rgba(0,0,0,0.85)"
                        stroke={isCrit ? "#f43f5e" : "#fbbf24"}
                        strokeWidth="0.3"
                        rx="1"
                      />
                      <text
                        x={epic.x + 4.5}
                        y={epic.y}
                        fill="#ffffff"
                        fontSize="2.2"
                        fontFamily="monospace"
                        fontWeight="bold"
                      >
                        EPICENTRO M{activeHistoricalEvent.magnitude} [{activeHistoricalEvent.timeOffsetLabel.split(" ")[0]}]
                      </text>
                    </g>
                  );
                })()}

                {/* Mineral Deposit Polygons */}
                {showMinerals &&
                  mineralDeposits.map((dep) => {
                    const proj = projectCoords(dep.coords.lng, dep.coords.lat);
                    const isSelected = selectedDeposit?.id === dep.id;

                    return (
                      <g
                        key={dep.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedDeposit(dep);
                          setCursorCoords(dep.coords);
                          playResonanceTone(dep.resonanceFreqKHz * 10, 250);
                        }}
                        className="cursor-pointer transition-transform hover:scale-110"
                      >
                        {/* Deposit Zone Halo */}
                        <circle
                          cx={proj.x}
                          cy={proj.y}
                          r={isSelected ? "5.5" : "4"}
                          fill="rgba(245, 158, 11, 0.15)"
                          stroke={isSelected ? "#fbbf24" : "#d97706"}
                          strokeWidth={isSelected ? "0.8" : "0.4"}
                          strokeDasharray="1, 1"
                        />
                        {/* Center core */}
                        <circle
                          cx={proj.x}
                          cy={proj.y}
                          r="1.6"
                          fill={dep.primaryElement.includes("Litio") ? "#38bdf8" : "#fbbf24"}
                        />
                        <text
                          x={proj.x + 2.5}
                          y={proj.y + 1}
                          fill="#fef08a"
                          fontSize="2.2"
                          fontFamily="sans-serif"
                          fontWeight="bold"
                        >
                          {dep.primaryElement.split(" ")[0]}
                        </text>
                      </g>
                    );
                  })}

                {/* IoT Sensor Nodes */}
                {showSensors &&
                  sensorNodes.map((node) => {
                    const proj = projectCoords(node.coords.lng, node.coords.lat);
                    const isSelected = selectedNode?.id === node.id;

                    return (
                      <g
                        key={node.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNode(node);
                          setCursorCoords(node.coords);
                          playResonanceTone(520, 150);
                        }}
                        className="cursor-pointer"
                      >
                        {/* Pulse animation ring */}
                        <circle
                          cx={proj.x}
                          cy={proj.y}
                          r="3"
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="0.3"
                          opacity="0.7"
                        />
                        <circle
                          cx={proj.x}
                          cy={proj.y}
                          r="1.2"
                          fill={isSelected ? "#34d399" : "#10b981"}
                          stroke="#000000"
                          strokeWidth="0.4"
                        />
                        <text
                          x={proj.x - 4}
                          y={proj.y - 2}
                          fill="#6ee7b7"
                          fontSize="1.9"
                          fontFamily="monospace"
                        >
                          {node.id.replace("NODE-", "")}
                        </text>
                      </g>
                    );
                  })}

                {/* Active Target Reticle */}
                {(() => {
                  const reticle = projectCoords(cursorCoords.lng, cursorCoords.lat);
                  return (
                    <g pointerEvents="none">
                      <circle
                        cx={reticle.x}
                        cy={reticle.y}
                        r="4"
                        fill="none"
                        stroke="#22d3ee"
                        strokeWidth="0.5"
                      />
                      <line
                        x1={reticle.x - 6}
                        y1={reticle.y}
                        x2={reticle.x + 6}
                        y2={reticle.y}
                        stroke="#22d3ee"
                        strokeWidth="0.3"
                      />
                      <line
                        x1={reticle.x}
                        y1={reticle.y - 6}
                        x2={reticle.x}
                        y2={reticle.y + 6}
                        stroke="#22d3ee"
                        strokeWidth="0.3"
                      />
                    </g>
                  );
                })()}
              </svg>

              {/* Bottom Quick Action overlay */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 bg-black/85 backdrop-blur-md p-3 rounded border border-white/10">
                <div className="flex items-center gap-2 font-mono text-xs">
                  <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping shadow-[0_0_8px_#22d3ee]" />
                  <span className="text-neutral-400">
                    OBJETIVO: <strong className="text-white">{selectedDeposit?.name || "Zona Atacama"}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="simulate-seismic-pulse-btn"
                    onClick={handleSimulateSeismicEvent}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-500/40 text-[11px] font-mono uppercase tracking-wider transition cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5 text-rose-400" />
                    <span>Inyectar Pulso Tectónico</span>
                  </button>

                  <button
                    id="trigger-sapiens-map-btn"
                    onClick={handleExecuteSapiensAnalysis}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/50 text-cyan-300 border border-cyan-400/50 text-[11px] font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Evaluar con Sapiens IA</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sub-10ms Real-Time Seismic Wave Oscilloscope */}
          <div className="p-5 rounded bg-black border border-white/10 flex flex-col gap-3 shadow-xl">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
                <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-white">
                  Osciloscopio Tectónico Sub-10ms (Ondas P & S Superpuestas)
                </h3>
              </div>

              <div className="flex items-center gap-4 font-mono text-xs">
                <span className="text-neutral-400">
                  MUESTREO: <strong className="text-emerald-400">1000 HZ</strong>
                </span>
                <span className="text-neutral-400">
                  LATENCIA: <strong className="text-cyan-300">{liveLatency} MS</strong>
                </span>
                <span className="text-neutral-400">
                  ESFUERZO: <strong className="text-amber-400">{seismicStress} µε</strong>
                </span>
              </div>
            </div>

            <div className="w-full h-28 bg-[#020202] rounded border border-white/10 overflow-hidden relative">
              <canvas
                ref={canvasRef}
                width={700}
                height={112}
                className="w-full h-full block"
              />
              <div className="absolute top-2 right-2 text-[9px] font-mono text-neutral-500 bg-black/80 px-2 py-0.5 rounded border border-white/10 uppercase tracking-widest">
                P-WAVE / S-WAVE DSP
              </div>
            </div>
          </div>
        </div>

        {/* Right Details HUD (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Selected Deposit Detail Card */}
          {selectedDeposit && (
            <div className="p-5 rounded bg-black border border-amber-500/30 shadow-xl flex flex-col gap-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded border border-amber-500/40 bg-neutral-950 flex items-center justify-center text-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.2)]">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono uppercase text-amber-400 font-bold tracking-widest">
                      YACIMIENTO SOBERANO
                    </span>
                    <h4 className="text-sm font-bold text-white truncate max-w-[200px]">
                      {selectedDeposit.name}
                    </h4>
                  </div>
                </div>
                <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-neutral-900 border border-amber-500/50 text-amber-300">
                  {selectedDeposit.sovereigntyValueScore}/100
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Elemento</span>
                  <span className="font-bold text-cyan-300 text-xs">{selectedDeposit.primaryElement}</span>
                </div>
                <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Frecuencia EM</span>
                  <span className="font-bold text-amber-300 text-xs">{selectedDeposit.resonanceFreqKHz} kHz</span>
                </div>
                <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Profundidad</span>
                  <span className="font-bold text-white text-xs">{selectedDeposit.depthMeters} m</span>
                </div>
                <div className="p-2.5 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Conductividad</span>
                  <span className="font-bold text-emerald-400 text-xs">{selectedDeposit.conductivitySm} S/m</span>
                </div>
              </div>

              <div className="p-3 rounded bg-neutral-950 border border-white/5 text-xs">
                <span className="text-neutral-400 text-[10px] uppercase tracking-wider block">Estimación de Reservas:</span>
                <span className="text-white font-mono font-bold text-sm">
                  {selectedDeposit.estimatedReservesTons.toLocaleString()} Toneladas Métricas
                </span>
                <span className="text-[10px] font-mono text-neutral-400 block mt-1">
                  Pureza: <strong className="text-emerald-400">{selectedDeposit.purityGrade}</strong>
                </span>
              </div>
            </div>
          )}

          {/* Active Sensor Node Card */}
          {selectedNode && (
            <div className="p-5 rounded bg-black border border-white/10 flex flex-col gap-3 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <h4 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    {selectedNode.name}
                  </h4>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-neutral-900 text-emerald-400 border border-emerald-500/40">
                  {selectedNode.status}
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-neutral-400">Transductor:</span>
                  <span className="text-cyan-300">{selectedNode.type}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-neutral-400">Frecuencia Dominante:</span>
                  <span className="text-amber-300">{selectedNode.lastReading.freqHz} Hz</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-neutral-400">Aceleración Pico:</span>
                  <span className="text-white">{selectedNode.lastReading.accelerationG} G</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-neutral-400">Campo Magnético:</span>
                  <span className="text-emerald-400">{selectedNode.lastReading.magneticFieldNt} nT</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-neutral-400">Alimentación:</span>
                  <span className="text-emerald-400 font-bold">{selectedNode.batteryPct}% (Solar-Termal)</span>
                </div>
              </div>
            </div>
          )}

          {/* Sapiens Action Hub Button */}
          <div className="p-5 rounded bg-black border border-cyan-400/30 shadow-[0_0_15px_rgba(34,211,238,0.1)] flex flex-col gap-3">
            <h4 className="text-xs font-bold text-cyan-300 uppercase tracking-widest font-mono flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>Orquestador Cognitivo Sapiens</span>
            </h4>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Ejecuta la inferencia tensorial IEC sobre la falla activa y el yacimiento seleccionado con soporte de razonamiento profundo.
            </p>
            <button
              id="sidebar-execute-sapiens-btn"
              onClick={handleExecuteSapiensAnalysis}
              className="mt-1 w-full py-2.5 px-3 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-widest transition flex items-center justify-center gap-2 cursor-pointer shadow-[0_0_10px_rgba(34,211,238,0.15)]"
            >
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>Iniciar Análisis Multidimensional</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
