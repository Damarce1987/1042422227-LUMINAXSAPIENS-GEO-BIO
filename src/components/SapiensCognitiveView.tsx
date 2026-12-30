import React, { useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  Zap,
  ShieldCheck,
  AlertTriangle,
  Play,
  Volume2,
  VolumeX,
  Search,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Activity,
  Cpu,
  Layers,
  FileText,
  Loader2,
} from "lucide-react";
import { CognitiveAnalysisResult, PostGISCoordinate } from "../types";
import { playPcmAudio, playResonanceTone } from "../utils/audio";

interface SapiensCognitiveViewProps {
  initialContext?: {
    regionName: string;
    coords: PostGISCoordinate;
    tectonicData: any;
    geomagneticData: any;
    mineralHypothesis: string;
  };
}

export const SapiensCognitiveView: React.FC<SapiensCognitiveViewProps> = ({ initialContext }) => {
  // Input form state
  const [regionName, setRegionName] = useState(initialContext?.regionName || "Salar de Atacama & Falla Andina 4B");
  const [coordsLat, setCoordsLat] = useState(initialContext?.coords.lat.toString() || "-23.6521");
  const [coordsLng, setCoordsLng] = useState(initialContext?.coords.lng.toString() || "-68.2140");
  const [freqHz, setFreqHz] = useState(initialContext?.tectonicData?.freq?.toString() || "7.83");
  const [strainMicro, setStrainMicro] = useState(initialContext?.tectonicData?.strain?.toString() || "14.2");
  const [emFreqKHz, setEmFreqKHz] = useState(initialContext?.geomagneticData?.emFreq?.toString() || "42.84");
  const [conductivitySm, setConductivitySm] = useState(initialContext?.geomagneticData?.conductivity?.toString() || "2.15");
  const [mineralHypothesis, setMineralHypothesis] = useState(
    initialContext?.mineralHypothesis || "Salmueras de Litio Grado Batería y Tierras Raras Pesadas"
  );
  const [sovereigntyLevel, setSovereigntyLevel] = useState("Máxima Soberanía Estatal & Desarrollo Sostenible 2030");
  const [thinkingMode, setThinkingMode] = useState<boolean>(true);

  // Analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<CognitiveAnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // TTS state
  const [isSynthesizingVoice, setIsSynthesizingVoice] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Vision state
  const [visionImage, setVisionImage] = useState<string | null>(null);
  const [visionPrompt, setVisionPrompt] = useState("Analiza los estratos y fracturas geológicas en esta muestra satelital.");
  const [isAnalyzingVision, setIsAnalyzingVision] = useState(false);
  const [visionResult, setVisionResult] = useState<string | null>(null);

  // Search Grounding state
  const [groundingQuery, setGroundingQuery] = useState("Actividad sísmica reciente y salmueras de litio en el Triángulo del Litio");
  const [isGrounding, setIsGrounding] = useState(false);
  const [groundingResult, setGroundingResult] = useState<{ text?: string; groundingChunks?: any[] } | null>(null);

  // Trigger Sapiens Deep AI Analysis
  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    playResonanceTone(520, 200);

    try {
      const response = await fetch("/api/sapiens/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          regionName,
          coordinates: { lat: parseFloat(coordsLat), lng: parseFloat(coordsLng), elev: 2400 },
          tectonicData: { freq: parseFloat(freqHz), strain: parseFloat(strainMicro), latency: 3.8 },
          geomagneticData: { emFreq: parseFloat(emFreqKHz), conductivity: parseFloat(conductivitySm) },
          mineralHypothesis,
          sovereigntyLevel,
          thinkingMode,
        }),
      });

      const data = await response.json();
      if (data.error) {
        setAnalysisError(data.error);
      } else if (data.result) {
        setAnalysisResult(data.result);
      }
    } catch (err: any) {
      setAnalysisError(err.message || "Error al conectar con el núcleo Sapiens");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Generate & Play Voice Briefing TTS
  const handlePlayVoiceBriefing = async () => {
    if (!analysisResult) return;
    setIsSynthesizingVoice(true);

    const speechText = `Informe de mando Sapiens. ${analysisResult.executiveSummary} Nivel de riesgo tectónico: ${analysisResult.tectonicRiskLevel}, con puntuación de ${analysisResult.tectonicRiskScore} sobre 100. Resonancia mineral evaluada en ${analysisResult.mineralResonanceScore} por ciento. Recomendación tensorial IEC: ${analysisResult.iecTensorRecommendation}`;

    try {
      const res = await fetch("/api/sapiens/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: speechText, voice: "Kore" }),
      });

      const data = await res.json();
      if (data.audioBase64) {
        setIsPlayingAudio(true);
        await playPcmAudio(data.audioBase64);
        setIsPlayingAudio(false);
      }
    } catch (err) {
      console.error("TTS playback error:", err);
    } finally {
      setIsSynthesizingVoice(false);
      setIsPlayingAudio(false);
    }
  };

  // Handle Vision Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setVisionImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunVisionAnalysis = async () => {
    if (!visionImage) return;
    setIsAnalyzingVision(true);
    setVisionResult(null);

    try {
      const res = await fetch("/api/sapiens/vision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: visionImage,
          prompt: visionPrompt,
        }),
      });
      const data = await res.json();
      setVisionResult(data.analysis || "Análisis completado.");
    } catch (err: any) {
      setVisionResult("Error al procesar la imagen con Gemini: " + err.message);
    } finally {
      setIsAnalyzingVision(false);
    }
  };

  // Handle Google Search Grounding
  const handleRunGrounding = async () => {
    setIsGrounding(true);
    setGroundingResult(null);

    try {
      const res = await fetch("/api/sapiens/grounding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: groundingQuery,
          locationContext: regionName,
        }),
      });
      const data = await res.json();
      setGroundingResult(data);
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsGrounding(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Núcleo de Inteligencia Cognitiva Sapiens
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                ORQUESTADOR TENSORIAL IEC
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Inferencia neural y razonamiento profundo en tensores geoespaciales y resonancia electromagnética
            </p>
          </div>
        </div>

        {/* Thinking Mode Toggle */}
        <div className="flex items-center gap-3 bg-neutral-950 px-3.5 py-1.5 rounded border border-white/10">
          <span className="text-xs font-mono text-neutral-400 uppercase tracking-wider text-[11px]">Modo Razonamiento:</span>
          <button
            id="toggle-thinking-mode-btn"
            onClick={() => setThinkingMode(!thinkingMode)}
            className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
              thinkingMode
                ? "bg-neutral-900 text-cyan-300 border border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                : "bg-black text-neutral-500 border border-white/5"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{thinkingMode ? "High Thinking (Pro)" : "Flash Standard"}</span>
          </button>
        </div>
      </div>

      {/* Main Form & Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Parameter Injector (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Matriz de Parámetros Geoespaciales
                </h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-neutral-900 px-2 py-0.5 rounded border border-cyan-400/40">
                INFERENCIA
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Región / Territorio Soberano:</label>
                <input
                  id="region-input"
                  type="text"
                  value={regionName}
                  onChange={(e) => setRegionName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white font-medium focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Latitud PostGIS:</label>
                  <input
                    id="lat-input"
                    type="text"
                    value={coordsLat}
                    onChange={(e) => setCoordsLat(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Longitud PostGIS:</label>
                  <input
                    id="lng-input"
                    type="text"
                    value={coordsLng}
                    onChange={(e) => setCoordsLng(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Frecuencia Tectónica (Hz):</label>
                  <input
                    id="freq-input"
                    type="text"
                    value={freqHz}
                    onChange={(e) => setFreqHz(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-amber-300 font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Microdeformación (µε):</label>
                  <input
                    id="strain-input"
                    type="text"
                    value={strainMicro}
                    onChange={(e) => setStrainMicro(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-cyan-300 font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Frecuencia EM (kHz):</label>
                  <input
                    id="em-freq-input"
                    type="text"
                    value={emFreqKHz}
                    onChange={(e) => setEmFreqKHz(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-amber-300 font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Conductividad (S/m):</label>
                  <input
                    id="cond-input"
                    type="text"
                    value={conductivitySm}
                    onChange={(e) => setConductivitySm(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-emerald-400 font-mono focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Hipótesis Mineral / Objetivo:</label>
                <textarea
                  id="mineral-hypothesis-input"
                  rows={2}
                  value={mineralHypothesis}
                  onChange={(e) => setMineralHypothesis(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none text-xs"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Nivel de Política Soberana:</label>
                <select
                  id="sovereignty-level-select"
                  value={sovereigntyLevel}
                  onChange={(e) => setSovereigntyLevel(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none text-xs"
                >
                  <option value="Máxima Soberanía Estatal & Desarrollo Sostenible 2030">
                    Máxima Soberanía Estatal & Horizonte 2030
                  </option>
                  <option value="Preservación Hidrogeológica Estricta (Acuíferos Prioritarios)">
                    Preservación Hidrogeológica Estricta
                  </option>
                  <option value="Extracción Cuántica Optimizada con Cero Residuos">
                    Extracción Cuántica Optimizada con Cero Residuos
                  </option>
                </select>
              </div>

              <button
                id="run-sapiens-analysis-btn"
                onClick={handleRunAnalysis}
                disabled={isAnalyzing}
                className="w-full py-2.5 px-4 rounded bg-neutral-900 hover:bg-cyan-950/70 text-cyan-300 border border-cyan-400/50 font-mono text-xs uppercase tracking-widest shadow-[0_0_12px_rgba(34,211,238,0.2)] transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-cyan-400" />
                    <span>Calculando Tensores Cognitivos Sapiens...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-400" />
                    <span>Ejecutar Orquestación Cognitiva Sapiens</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: AI Analysis Report (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {analysisError && (
            <div className="p-4 rounded bg-rose-950/40 border border-rose-500/50 text-rose-200 text-xs font-mono flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}

          {/* Sapiens Analysis Output Box */}
          {analysisResult ? (
            <div className="p-5 rounded bg-black border border-cyan-400/30 shadow-2xl flex flex-col gap-4">
              {/* Header result */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded border border-emerald-500/40 bg-neutral-950 text-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">Dictamen Cognitivo Sapiens</h3>
                    <span className="text-[10px] font-mono text-cyan-400">
                      MODELO: {thinkingMode ? "Gemini 3.1 Pro (High Thinking)" : "Gemini 3.7 Flash"}
                    </span>
                  </div>
                </div>

                {/* Voice Briefing TTS Button */}
                <button
                  id="play-tts-btn"
                  onClick={handlePlayVoiceBriefing}
                  disabled={isSynthesizingVoice || isPlayingAudio}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-neutral-900 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-500/50 font-mono text-xs uppercase tracking-wider shadow-[0_0_8px_rgba(16,185,129,0.2)] transition cursor-pointer disabled:opacity-50"
                >
                  {isSynthesizingVoice ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : isPlayingAudio ? (
                    <Volume2 className="w-3.5 h-3.5 animate-pulse text-emerald-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                  <span>{isPlayingAudio ? "Reproduciendo..." : isSynthesizingVoice ? "Sintetizando..." : "Informe de Voz TTS"}</span>
                </button>
              </div>

              {/* Executive Summary */}
              <div className="p-4 rounded bg-neutral-950 border border-white/5">
                <h4 className="text-[10px] font-mono text-cyan-400 uppercase font-bold tracking-widest mb-1.5">
                  Resumen Ejecutivo Territorial:
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  {analysisResult.executiveSummary}
                </p>
              </div>

              {/* Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono">
                <div className="p-3 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Riesgo Tectónico</span>
                  <div className="text-base font-bold text-amber-300 mt-1">
                    {analysisResult.tectonicRiskScore}/100
                  </div>
                  <span className="text-[10px] text-amber-400 font-mono">
                    {analysisResult.tectonicRiskLevel}
                  </span>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/5">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Afinidad Resonancia EM</span>
                  <div className="text-base font-bold text-emerald-400 mt-1">
                    {analysisResult.mineralResonanceScore}%
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono">
                    Alta Coincidencia
                  </span>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/5 col-span-2 sm:col-span-1">
                  <span className="text-neutral-500 text-[9px] uppercase tracking-wider block">Armónicos Óptimos</span>
                  <div className="text-xs font-bold text-cyan-300 mt-1 truncate">
                    {analysisResult.harmonicFrequencies?.join(", ") || "42.8, 88.6"} kHz
                  </div>
                </div>
              </div>

              {/* Identified Minerals Table */}
              {analysisResult.identifiedMinerals && analysisResult.identifiedMinerals.length > 0 && (
                <div className="p-4 rounded bg-neutral-950 border border-white/5">
                  <h4 className="text-[10px] font-mono text-amber-400 uppercase font-bold tracking-widest mb-2">
                    Minerales & Depósitos Identificados por Resonancia:
                  </h4>
                  <div className="space-y-1.5">
                    {analysisResult.identifiedMinerals.map((m, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2.5 rounded bg-black border border-white/5 text-xs font-mono"
                      >
                        <span className="text-white font-bold">{m.mineral}</span>
                        <div className="flex items-center gap-3 text-neutral-400">
                          <span>Prof: <strong className="text-cyan-300">{m.estimatedDepthMeters}m</strong></span>
                          <span>Pureza: <strong className="text-emerald-400">{m.purityEstimatePercent}%</strong></span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-neutral-900 text-amber-300 border border-amber-500/40">
                            Índice: {m.sovereigntyValueIndex}/100
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* IEC Tensor Recommendation */}
              <div className="p-4 rounded bg-neutral-950 border border-cyan-400/30">
                <h4 className="text-[10px] font-mono text-cyan-300 uppercase font-bold tracking-widest mb-1.5 flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Recomendación de Optimización Tensorial IEC:</span>
                </h4>
                <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                  {analysisResult.iecTensorRecommendation}
                </p>
              </div>

              {/* Sovereign Action Items */}
              {analysisResult.sovereignActions && (
                <div className="p-4 rounded bg-neutral-950 border border-white/5">
                  <h4 className="text-[10px] font-mono text-emerald-400 uppercase font-bold tracking-widest mb-2">
                    Acciones Estratégicas de Gestión Soberana:
                  </h4>
                  <ul className="space-y-1.5 text-xs text-neutral-300 list-disc list-inside">
                    {analysisResult.sovereignActions.map((act, i) => (
                      <li key={i} className="leading-relaxed">{act}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="p-8 rounded bg-black border border-white/10 text-center flex flex-col items-center justify-center gap-3 shadow-xl">
              <div className="w-12 h-12 rounded-full bg-neutral-950 border border-white/10 text-neutral-600 flex items-center justify-center">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">Núcleo Sapiens en Reposo</h3>
              <p className="text-xs text-neutral-500 max-w-md">
                Configure los parámetros a la izquierda y presione "Ejecutar Orquestación Cognitiva Sapiens" para generar un dictamen multidimensional basado en resonancia electromagnética y tensores IEC.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Multimodal Vision & Grounding Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-2">
        {/* Multimodal Geological Vision Analyzer */}
        <div className="p-5 rounded bg-black border border-white/10 flex flex-col gap-3 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <ImageIcon className="w-4 h-4 text-cyan-400" />
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
              Análisis Visual Multimodal (Satélite / Espectrograma)
            </h3>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 border border-white/10 text-xs font-mono uppercase tracking-wider text-neutral-300 cursor-pointer transition">
                <Upload className="w-3.5 h-3.5 text-cyan-400" />
                <span>Cargar Imagen Satelital / Muestra</span>
                <input
                  id="vision-file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {visionImage && (
                <span className="text-[11px] text-emerald-400 font-mono">
                  ✓ Imagen cargada
                </span>
              )}
            </div>

            {visionImage && (
              <div className="w-full h-36 rounded overflow-hidden border border-white/10 relative">
                <img
                  src={visionImage}
                  alt="Muestra geológica"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <input
              type="text"
              value={visionPrompt}
              onChange={(e) => setVisionPrompt(e.target.value)}
              placeholder="Instrucción de análisis geológico..."
              className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-400 font-mono"
            />

            <button
              id="analyze-vision-btn"
              onClick={handleRunVisionAnalysis}
              disabled={!visionImage || isAnalyzingVision}
              className="py-2.5 px-3 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 font-mono text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isAnalyzingVision ? <Loader2 className="w-3.5 h-3.5 animate-spin text-cyan-400" /> : <Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
              <span>Analizar con Gemini Vision</span>
            </button>

            {visionResult && (
              <div className="p-3.5 rounded bg-neutral-950 border border-white/5 text-xs text-neutral-300 leading-relaxed max-h-40 overflow-y-auto font-mono">
                <strong className="text-cyan-400 block mb-1 uppercase tracking-widest text-[10px]">Diagnóstico Visual:</strong>
                {visionResult}
              </div>
            )}
          </div>
        </div>

        {/* Google Search Grounding for Sovereign Geospatial Intelligence */}
        <div className="p-5 rounded bg-black border border-white/10 flex flex-col gap-3 shadow-xl">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Search className="w-4 h-4 text-emerald-400" />
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
              Inteligencia Territorial con Grounding de Google Search
            </h3>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                id="grounding-query-input"
                type="text"
                value={groundingQuery}
                onChange={(e) => setGroundingQuery(e.target.value)}
                placeholder="Consulta sobre recursos soberanos..."
                className="flex-1 px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white text-xs focus:outline-none focus:border-emerald-400 font-mono"
              />
              <button
                id="run-grounding-btn"
                onClick={handleRunGrounding}
                disabled={isGrounding}
                className="px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-emerald-950/60 text-emerald-400 border border-emerald-500/50 font-mono text-xs uppercase tracking-wider transition cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {isGrounding ? <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <Search className="w-3.5 h-3.5 text-emerald-400" />}
                <span>Buscar</span>
              </button>
            </div>

            {groundingResult && (
              <div className="p-3.5 rounded bg-neutral-950 border border-white/5 text-xs text-neutral-300 leading-relaxed max-h-52 overflow-y-auto space-y-2">
                <div>
                  <strong className="text-emerald-400 block mb-1 font-mono uppercase tracking-widest text-[10px]">Respuesta Grounded:</strong>
                  {groundingResult.text}
                </div>

                {groundingResult.groundingChunks && groundingResult.groundingChunks.length > 0 && (
                  <div className="pt-2 border-t border-white/5 text-[11px] text-neutral-400">
                    <span className="font-mono text-cyan-400 block mb-1 uppercase tracking-widest text-[10px]">Fuentes Verificadas:</span>
                    <ul className="list-disc list-inside space-y-0.5">
                      {groundingResult.groundingChunks.map((chunk: any, idx: number) => (
                        <li key={idx} className="truncate font-mono">
                          {chunk.web?.title || chunk.web?.uri || "Fuente oficial"}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
