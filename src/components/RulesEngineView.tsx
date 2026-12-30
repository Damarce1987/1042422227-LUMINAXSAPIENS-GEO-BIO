import React, { useState } from "react";
import {
  BrainCircuit,
  Sliders,
  Play,
  Plus,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Clock,
  Code2,
  Trash2,
  FileCheck,
} from "lucide-react";
import { BusinessRule, RuleTriggerEvent } from "../types";
import { playResonanceTone } from "../utils/audio";

interface RulesEngineViewProps {
  rules: BusinessRule[];
  onToggleRule: (ruleId: string) => void;
  onAddNewRule: (rule: BusinessRule) => void;
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
}

export const RulesEngineView: React.FC<RulesEngineViewProps> = ({
  rules,
  onToggleRule,
  onAddNewRule,
  onPublishEvent,
}) => {
  const [selectedRule, setSelectedRule] = useState<BusinessRule>(rules[0]);
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [simulationResult, setSimulationResult] = useState<any>(null);

  // New Rule Modal State
  const [showModal, setShowModal] = useState<boolean>(false);
  const [newRuleName, setNewRuleName] = useState<string>("");
  const [newRuleDescription, setNewRuleDescription] = useState<string>("");
  const [newRuleCategory, setNewRuleCategory] = useState<"FINANCIAL_DIAN" | "ANTARCTIC_MINING" | "LOGISTICS_ASSETS" | "TECTONIC_SAFETY">("FINANCIAL_DIAN");
  const [newRuleTrigger, setNewRuleTrigger] = useState<RuleTriggerEvent>("DIAN_CUFE_GENERATED");
  const [newRuleFormula, setNewRuleFormula] = useState<string>("transaction.amountUsd > 100000 && zkp.signatureValid");
  const [newRuleAction, setNewRuleAction] = useState<string>("Notificar a Mesa de Control Sapiens & Registrar en Kafka");
  const [newRulePriority, setNewRulePriority] = useState<"CRITICAL" | "HIGH" | "MEDIUM" | "LOW">("HIGH");

  const categories = [
    { id: "ALL", label: "TODAS LAS REGLAS" },
    { id: "FINANCIAL_DIAN", label: "CUMPLIMIENTO DIAN" },
    { id: "ANTARCTIC_MINING", label: "MINERÍA ANTÁRTIDA" },
    { id: "LOGISTICS_ASSETS", label: "ACTIVOS & INVENTARIOS" },
    { id: "TECTONIC_SAFETY", label: "SEGURIDAD TECTÓNICA" },
  ];

  const filteredRules = rules.filter((r) => selectedCategory === "ALL" || r.category === selectedCategory);

  const handleSimulateRule = async () => {
    if (!selectedRule) return;
    setIsSimulating(true);
    playResonanceTone(580, 150);

    try {
      const res = await fetch("/api/rules/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rule: selectedRule,
          contextVariables: {
            subtotalUsd: 1776000,
            iceThicknessMeters: 1680,
            assetQuantity: 120,
          },
        }),
      });

      const data = await res.json();
      setSimulationResult(data);
      playResonanceTone(780, 150);

      onPublishEvent("rules.engine.evaluated", "SAPIENS-RULES-CORE", {
        ruleId: selectedRule.id,
        isTriggered: data.isTriggered,
        latencyMs: data.evaluationLatencyMs,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSimulating(false);
    }
  };

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    const newRule: BusinessRule = {
      id: `RUL-CUSTOM-${rules.length + 10}`,
      name: newRuleName || "Regla de Seguridad Sapiens Personalizada",
      description: newRuleDescription || "Regla de evaluación continua en tiempo real.",
      category: newRuleCategory,
      triggerEvent: newRuleTrigger,
      conditionFormula: newRuleFormula,
      actions: [newRuleAction],
      isActive: true,
      priority: newRulePriority,
      executionCount: 0,
    };

    onAddNewRule(newRule);
    setSelectedRule(newRule);
    setShowModal(false);
    playResonanceTone(700, 150);

    onPublishEvent("rules.engine.ruleCreated", "SAPIENS-RULES-CORE", {
      ruleId: newRule.id,
      category: newRule.category,
      trigger: newRule.triggerEvent,
    });
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <BrainCircuit className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Motor de Reglas Luminax Sapiens Core
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                INFERENCIA CONTINUA
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Orquestación declarativa de políticas fiscales, salvaguardas ambientales polares y disparadores de inventario
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-white border border-white/10 text-xs font-mono uppercase tracking-wider transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Crear Regla</span>
          </button>
          <button
            onClick={handleSimulateRule}
            disabled={isSimulating}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isSimulating ? "Evaluando..." : "Ejecutar Simulación"}</span>
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Reglas Activas</span>
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
          </span>
          <span className="text-xl font-bold text-white font-mono">
            {rules.filter((r) => r.isActive).length} / {rules.length} ONLINE
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Evaluación reactiva de eventos</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Latencia de Decisión</span>
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
          </span>
          <span className="text-xl font-bold text-cyan-300 font-mono">1.12 ms</span>
          <span className="text-[10px] text-emerald-400 font-mono">Sub-5ms garantizado</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Disparos Totales</span>
            <Clock className="w-3.5 h-3.5 text-amber-400" />
          </span>
          <span className="text-xl font-bold text-amber-300 font-mono">
            {rules.reduce((acc, r) => acc + r.executionCount, 0)} Ejecuciones
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">0 Fallas críticas</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Guardrail de Seguridad</span>
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <span className="text-xl font-bold text-emerald-400 font-mono">VERIFICADO</span>
          <span className="text-[10px] text-neutral-500 font-mono">Aislamiento de estado ZKP</span>
        </div>
      </div>

      {/* Main Grid: Rules List & Rule Editor/Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Rules Catalog (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Directivas & Políticas de Inferencia
                </h3>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                {rules.length} REGLAS
              </span>
            </div>

            {/* Category Filter Chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCategory(c.id)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition cursor-pointer whitespace-nowrap ${
                    selectedCategory === c.id
                      ? "bg-neutral-900 text-cyan-300 border border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.2)]"
                      : "text-neutral-500 hover:text-white border border-transparent"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Rules List */}
            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredRules.map((rule) => {
                const isSelected = selectedRule?.id === rule.id;
                return (
                  <div
                    key={rule.id}
                    onClick={() => {
                      setSelectedRule(rule);
                      setSimulationResult(null);
                    }}
                    className={`p-3.5 rounded border transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? "bg-neutral-950 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                        : "bg-black border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                          {rule.id}
                        </span>
                        <h4 className="text-xs font-bold text-white tracking-wide">{rule.name}</h4>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleRule(rule.id);
                        }}
                        className={`text-[9px] font-mono px-2 py-0.5 rounded border cursor-pointer ${
                          rule.isActive
                            ? "bg-neutral-900 text-emerald-400 border-emerald-500/40"
                            : "bg-neutral-900 text-neutral-500 border-neutral-700"
                        }`}
                      >
                        {rule.isActive ? "ACTIVA" : "INACTIVA"}
                      </button>
                    </div>

                    <p className="text-[11px] text-neutral-400 font-sans line-clamp-2">
                      {rule.description}
                    </p>

                    <div className="flex items-center justify-between text-[10px] font-mono text-neutral-500 border-t border-white/5 pt-1.5">
                      <span>Trigger: <strong className="text-white">{rule.triggerEvent}</strong></span>
                      <span>Ejecuciones: <strong className="text-cyan-300">{rule.executionCount}</strong></span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Selected Rule Details & Live Simulation (6 cols) */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {selectedRule && (
            <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    Lógica Declarativa de la Regla
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-cyan-300 bg-neutral-900 px-2 py-0.5 rounded border border-cyan-400/40">
                  {selectedRule.priority}
                </span>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                  <span className="text-[9px] text-neutral-500 uppercase tracking-wider">Nombre de la Regla:</span>
                  <span className="text-white font-bold">{selectedRule.name}</span>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1.5">
                  <span className="text-[9px] text-cyan-400 uppercase tracking-wider font-bold">
                    Fórmula de Condición (IF):
                  </span>
                  <pre className="p-2.5 rounded bg-black border border-white/10 text-[11px] text-emerald-300 overflow-x-auto">
                    {selectedRule.conditionFormula}
                  </pre>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1.5">
                  <span className="text-[9px] text-amber-400 uppercase tracking-wider font-bold">
                    Acciones Automatizadas (THEN):
                  </span>
                  <ul className="list-disc list-inside text-neutral-300 space-y-1 text-[11px]">
                    {selectedRule.actions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Simulation Result Output */}
              {simulationResult && (
                <div className="p-4 rounded bg-neutral-950 border border-cyan-400/40 flex flex-col gap-2.5 shadow-[0_0_12px_rgba(34,211,238,0.15)] animate-fadeIn text-xs font-mono">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-white font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Resultado de Simulación Sapiens</span>
                    </span>
                    <span className="text-emerald-400 font-bold">
                      {simulationResult.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400">
                    <div>Condición Cumplida: <strong className="text-white">{simulationResult.isTriggered ? "SÍ (TRUE)" : "NO (FALSE)"}</strong></div>
                    <div>Latencia de Inferencia: <strong className="text-cyan-300">{simulationResult.evaluationLatencyMs} ms</strong></div>
                  </div>

                  <div className="p-2 rounded bg-black border border-white/10 text-[10px] text-neutral-300">
                    Acción Ejecutada: <strong className="text-emerald-400">{simulationResult.executedActions?.[0] || "Ninguna acción requerida"}</strong>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal: New Rule */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-neutral-950 border border-white/10 rounded p-5 shadow-2xl flex flex-col gap-4 font-mono text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-cyan-400" />
                <span>Definir Nueva Regla de Inferencia</span>
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-neutral-500 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateRule} className="space-y-3">
              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Nombre de la Regla:</label>
                <input
                  type="text"
                  required
                  value={newRuleName}
                  onChange={(e) => setNewRuleName(e.target.value)}
                  placeholder="Ej: Validación Fiscal de Exportación Antártica"
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Categoría:</label>
                  <select
                    value={newRuleCategory}
                    onChange={(e) => setNewRuleCategory(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="FINANCIAL_DIAN">Cumplimiento DIAN</option>
                    <option value="ANTARCTIC_MINING">Minería Antártida</option>
                    <option value="LOGISTICS_ASSETS">Activos & Inventarios</option>
                    <option value="TECTONIC_SAFETY">Seguridad Tectónica</option>
                  </select>
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Evento Disparador (Trigger):</label>
                  <select
                    value={newRuleTrigger}
                    onChange={(e) => setNewRuleTrigger(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="DIAN_CUFE_GENERATED">DIAN CUFE Generated</option>
                    <option value="INVENTORY_LOW_STOCK">Inventory Low Stock</option>
                    <option value="ANTARCTICA_TECTONIC_ANOMALY">Antarctica Tectonic Anomaly</option>
                    <option value="SOVEREIGN_POLICY_VIOLATION">Sovereign Policy Violation</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Fórmula Condicional (IF):</label>
                <input
                  type="text"
                  required
                  value={newRuleFormula}
                  onChange={(e) => setNewRuleFormula(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Acción Ejecutable (THEN):</label>
                <input
                  type="text"
                  required
                  value={newRuleAction}
                  onChange={(e) => setNewRuleAction(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer"
                >
                  Guardar Regla en Motor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
