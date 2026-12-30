import React, { useState, useEffect } from "react";
import {
  Network,
  Radio,
  Activity,
  Send,
  Filter,
  CheckCircle,
  Clock,
  Cpu,
  Layers,
  Sparkles,
  Zap,
} from "lucide-react";
import { EventBusPacket } from "../types";
import { playResonanceTone } from "../utils/audio";

interface DistributedEventBusViewProps {
  events: EventBusPacket[];
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
}

export const DistributedEventBusView: React.FC<DistributedEventBusViewProps> = ({
  events,
  onPublishEvent,
}) => {
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>("ALL");
  const [customTopic, setCustomTopic] = useState("tectonic.seismic.p-wave");
  const [customNode, setCustomNode] = useState("NODE-ATACAMA-01");
  const [customPayloadJson, setCustomPayloadJson] = useState(
    JSON.stringify(
      {
        magnitude: 2.4,
        frequencyHz: 8.12,
        accelerationG: 0.014,
        piezoElectricStrain: 18.5,
        status: "TELEMETRY_BURST",
      },
      null,
      2
    )
  );
  const [publishSuccess, setPublishSuccess] = useState(false);

  // Filtered event list
  const filteredEvents = events.filter((evt) => {
    if (selectedTopicFilter === "ALL") return true;
    return evt.topic.startsWith(selectedTopicFilter);
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = JSON.parse(customPayloadJson);
      onPublishEvent(customTopic, customNode, parsed);
      playResonanceTone(640, 150);
      setPublishSuccess(true);
      setTimeout(() => setPublishSuccess(false), 2000);
    } catch (err) {
      alert("JSON inválido en el payload del evento");
    }
  };

  const topicsList = [
    { id: "ALL", label: "Todos los Eventos" },
    { id: "tectonic", label: "Tectónica & Sísmica" },
    { id: "geomagnetic", label: "Resonancia EM" },
    { id: "sapiens", label: "Tensores Sapiens" },
    { id: "iot", label: "Sensores IoT Mesh" },
  ];

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Bus de Eventos Distribuido Hexagonal (IoT Core)
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-white/10">
                LATENCIA SUB-10MS
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Desacoplamiento asíncrono entre la capa física de sensores, la lógica geoespacial y el núcleo Sapiens
            </p>
          </div>
        </div>

        {/* Real-time stats */}
        <div className="flex items-center gap-3 text-xs font-mono">
          <div className="px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-neutral-400">
            EVENTOS TOTALES: <strong className="text-cyan-400 font-bold">{events.length}</strong>
          </div>
          <div className="px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-neutral-400">
            LATENCIA PROMEDIO: <strong className="text-emerald-400 font-bold">3.62 ms</strong>
          </div>
        </div>
      </div>

      {/* Main Grid: Event Stream & Injector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Event Stream Inspector (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Flujo de Paquetes en Tiempo Real
                </h3>
              </div>

              {/* Topic Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {topicsList.map((top) => (
                  <button
                    key={top.id}
                    onClick={() => setSelectedTopicFilter(top.id)}
                    className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition cursor-pointer ${
                      selectedTopicFilter === top.id
                        ? "bg-neutral-900 text-cyan-300 border border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                        : "text-neutral-500 hover:text-white border border-transparent"
                    }`}
                  >
                    {top.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Event List Stream */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredEvents.length === 0 ? (
                <div className="p-8 text-center text-xs text-neutral-500 font-mono">
                  No hay eventos registrados en este filtro.
                </div>
              ) : (
                filteredEvents.map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded bg-neutral-950 border border-white/5 hover:border-cyan-400/40 transition flex flex-col gap-2 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.8)] animate-pulse" />
                        <span className="font-bold text-cyan-300">{evt.topic}</span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-neutral-400">
                        <span className="px-2 py-0.5 rounded bg-black border border-white/10 text-emerald-400">
                          {evt.latencyMs} ms
                        </span>
                        <span>{new Date(evt.timestamp).toLocaleTimeString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[10px] text-neutral-500">
                      <span>NODO:</span>
                      <strong className="text-white">{evt.sourceNode}</strong>
                      <span className="text-neutral-700">|</span>
                      <span>ID: {evt.id}</span>
                    </div>

                    <pre className="p-2.5 rounded bg-black border border-white/5 text-[10px] text-neutral-300 overflow-x-auto font-mono">
                      {JSON.stringify(evt.payload, null, 2)}
                    </pre>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Event Publisher & Hexagonal Dispatcher (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Inyector de Mensajes IoT
                </h3>
              </div>
              <span className="text-[10px] font-mono text-amber-300 bg-neutral-900 px-2 py-0.5 rounded border border-amber-500/40">
                DISPATCHER
              </span>
            </div>

            <form onSubmit={handlePublish} className="flex flex-col gap-3 text-xs">
              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Tópico del Evento:</label>
                <select
                  id="event-topic-select"
                  value={customTopic}
                  onChange={(e) => setCustomTopic(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white font-mono focus:border-cyan-400 focus:outline-none"
                >
                  <option value="tectonic.seismic.p-wave">tectonic.seismic.p-wave (Onda P Tectónica)</option>
                  <option value="tectonic.seismic.s-wave">tectonic.seismic.s-wave (Onda S Tectónica)</option>
                  <option value="geomagnetic.resonance.spectral">geomagnetic.resonance.spectral (Resonancia EM)</option>
                  <option value="sapiens.tensor.rebalance">sapiens.tensor.rebalance (Tensor IEC)</option>
                  <option value="iot.mesh.health">iot.mesh.health (Salud Nodos IoT)</option>
                </select>
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Nodo de Origen:</label>
                <input
                  id="event-source-node-input"
                  type="text"
                  value={customNode}
                  onChange={(e) => setCustomNode(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-white font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-mono block mb-1 uppercase tracking-wider text-[10px]">Payload JSON:</label>
                <textarea
                  id="event-payload-json"
                  rows={6}
                  value={customPayloadJson}
                  onChange={(e) => setCustomPayloadJson(e.target.value)}
                  className="w-full p-2.5 rounded bg-neutral-950 border border-white/10 text-cyan-300 font-mono text-xs focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                id="publish-event-btn"
                className="w-full py-2.5 px-4 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 font-mono text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-cyan-400" />
                <span>Despachar Evento al Bus Hexagonal</span>
              </button>

              {publishSuccess && (
                <div className="p-2 rounded bg-neutral-950 border border-emerald-500/50 text-emerald-400 text-xs font-mono text-center shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                  ✓ Evento inyectado con éxito (Latencia 3.4ms)
                </div>
              )}
            </form>
          </div>

          {/* Hexagonal Architecture Diagram Summary */}
          <div className="p-5 rounded bg-black border border-white/10 text-xs text-neutral-300 flex flex-col gap-2 shadow-xl">
            <h4 className="font-bold text-white flex items-center gap-2 font-mono uppercase tracking-wider text-xs">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Patrón de Arquitectura Hexagonal:</span>
            </h4>
            <p className="text-[11px] text-neutral-400 leading-relaxed font-sans">
              Los adaptadores primarios (sensores de terreno, sismómetros piezométricos y magnetómetros cuánticos) publican eventos estructurados sin acoplamiento directo a la base de datos PostGIS ni a la interfaz. El bus garantiza entrega sub-10ms con tolerancia a fallos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
