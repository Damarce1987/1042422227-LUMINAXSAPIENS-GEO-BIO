import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  X,
  Send,
  Volume2,
  VolumeX,
  Sparkles,
  RefreshCw,
  User,
  Zap,
  Loader2,
} from "lucide-react";
import { playPcmAudio, playResonanceTone } from "../utils/audio";

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface SapiensCopilotDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  systemContext: any;
}

export const SapiensCopilotDrawer: React.FC<SapiensCopilotDrawerProps> = ({
  isOpen,
  onClose,
  systemContext,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Saludos, Operador Soberano. Soy **SAPIENS GeoBio-Intelligence Core**. El sistema de monitoreo tectónico opera con latencia sub-10ms y el módulo de resonancia electromagnética está enlazado a la matriz de PostGIS. ¿En qué sector territorial o análisis tensorial desea profundizar hoy?",
      timestamp: Date.now(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [playingMsgIndex, setPlayingMsgIndex] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  if (!isOpen) return null;

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputMessage;
    if (!textToSend.trim() || isSending) return;

    const userMsg: Message = {
      role: "user",
      content: textToSend,
      timestamp: Date.now(),
    };

    const newThread = [...messages, userMsg];
    setMessages(newThread);
    setInputMessage("");
    setIsSending(true);
    playResonanceTone(580, 100);

    try {
      const response = await fetch("/api/sapiens/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newThread,
          contextData: systemContext,
        }),
      });

      const data = await response.json();
      const replyContent = data.reply || "Reporte generado por Sapiens Core.";

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: replyContent,
          timestamp: Date.now(),
        },
      ]);
      playResonanceTone(720, 150);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Error al comunicarse con el núcleo Sapiens: " + err.message,
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handlePlayVoice = async (text: string, index: number) => {
    setPlayingMsgIndex(index);
    try {
      const res = await fetch("/api/sapiens/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, voice: "Kore" }),
      });
      const data = await res.json();
      if (data.audioBase64) {
        await playPcmAudio(data.audioBase64);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPlayingMsgIndex(null);
    }
  };

  const quickPrompts = [
    "Quantum Nexus: Simular Qubits para craqueo molecular y horizonte 2030",
    "Estrategia de mesa: ¿Cómo plantear el ahorro en nafta y crudo pesado?",
    "Filtro de frecuencia: Calibrar armónicos de resonancia para Litio Grado Batería",
    "Privacidad del Yo: ¿Cómo opera la arquitectura de Ecos de Pensamiento sin persistencia?",
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-black/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col">
      {/* Drawer Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-neutral-950">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded border border-cyan-400/30 bg-black flex items-center justify-center text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-light tracking-wider text-white uppercase italic flex items-center gap-2 font-sans">
              Copiloto Sapiens GeoBio
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-white/10">
                EN VIVO
              </span>
            </h3>
            <p className="text-[10px] text-neutral-400 font-mono">
              Inferencia Multiturno // Gemini 3.7 Flash
            </p>
          </div>
        </div>

        <button
          id="close-copilot-drawer-btn"
          onClick={onClose}
          className="p-1.5 rounded text-neutral-400 hover:text-white hover:bg-neutral-900 border border-transparent hover:border-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Prompts */}
      <div className="p-3 border-b border-white/10 bg-neutral-950 flex items-center gap-2 overflow-x-auto scrollbar-none">
        {quickPrompts.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            className="px-2.5 py-1 rounded bg-black border border-white/10 text-[10px] font-mono text-neutral-300 hover:text-cyan-300 hover:border-cyan-400/50 whitespace-nowrap transition cursor-pointer"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => {
          const isAssistant = msg.role === "assistant";
          return (
            <div
              key={i}
              className={`flex gap-3 text-xs leading-relaxed ${
                isAssistant ? "items-start" : "items-start flex-row-reverse"
              }`}
            >
              <div
                className={`w-7 h-7 rounded flex items-center justify-center shrink-0 ${
                  isAssistant
                    ? "bg-neutral-950 text-cyan-400 border border-cyan-400/30"
                    : "bg-neutral-900 text-neutral-300 border border-white/10"
                }`}
              >
                {isAssistant ? <Bot className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
              </div>

              <div
                className={`p-3.5 rounded max-w-[85%] ${
                  isAssistant
                    ? "bg-neutral-950 border border-white/10 text-neutral-200"
                    : "bg-neutral-900 border border-cyan-400/40 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                }`}
              >
                <div className="whitespace-pre-wrap text-[11px] font-sans leading-relaxed">{msg.content}</div>

                {isAssistant && (
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5 text-[10px] text-neutral-500 font-mono">
                    <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    <button
                      onClick={() => handlePlayVoice(msg.content, i)}
                      disabled={playingMsgIndex !== null}
                      className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {playingMsgIndex === i ? (
                        <Volume2 className="w-3 h-3 animate-pulse text-emerald-400" />
                      ) : (
                        <Volume2 className="w-3 h-3" />
                      )}
                      <span>{playingMsgIndex === i ? "Vocalizando..." : "Escuchar TTS"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-cyan-400 font-mono p-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Sapiens procesando respuesta...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3.5 border-t border-white/10 bg-neutral-950">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          <input
            id="copilot-input-field"
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Pregunte a Sapiens sobre fallas, litio, armónicos..."
            className="flex-1 px-3 py-2 rounded bg-black border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-cyan-400"
          />
          <button
            type="submit"
            id="send-copilot-msg-btn"
            disabled={!inputMessage.trim() || isSending}
            className="p-2 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/40 font-bold transition cursor-pointer disabled:opacity-50 shadow-[0_0_10px_rgba(34,211,238,0.2)]"
          >
            <Send className="w-4 h-4 text-cyan-400" />
          </button>
        </form>
      </div>
    </div>
  );
};
