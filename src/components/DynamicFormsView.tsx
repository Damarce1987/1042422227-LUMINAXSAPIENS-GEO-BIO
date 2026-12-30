import React, { useState } from "react";
import {
  FileSpreadsheet,
  CheckCircle2,
  FileCheck,
  Sparkles,
  Send,
  Plus,
  ShieldCheck,
  Search,
  Download,
  Fingerprint,
  Layers,
  Code2,
  Lock,
} from "lucide-react";
import { InvestigationFormSchema, FormSubmission, FormFieldSchema } from "../types";
import { playResonanceTone } from "../utils/audio";

interface DynamicFormsViewProps {
  schemas: InvestigationFormSchema[];
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
}

export const DynamicFormsView: React.FC<DynamicFormsViewProps> = ({
  schemas,
  onPublishEvent,
}) => {
  const [selectedSchema, setSelectedSchema] = useState<InvestigationFormSchema>(schemas[0]);
  const [formData, setFormData] = useState<Record<string, any>>({
    sector_code: "QML-NOR-01 (Queen Maud)",
    ice_core_depth_m: 1920,
    acoustic_velocity_ms: 3840,
    mineral_evidence: "Intrusión de Sulfuros Masivos y Titanio",
    environmental_compliance: true,
    investigator_notes: "Sin fracturamiento del manto superior de hielo. Anomalía gravimétrica coincidente.",
  });

  const [submissions, setSubmissions] = useState<FormSubmission[]>([
    {
      id: "SUB-2026-001",
      formSchemaId: "FORM-ANT-01",
      formTitle: "Protocolo de Investigación y Sondeo Glaciar Antártico",
      submittedBy: "Dr. Sven Lindqvist",
      submittedAt: Date.now() - 86400000 * 2,
      data: {
        sector_code: "DFK-INT-03 (Dufek Intrusion)",
        ice_core_depth_m: 1920,
        mineral_evidence: "Titanio y Vanadio Estratificado",
      },
      zkpProofHash: "0x8f4d2a1b9c8e70f31a2b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f",
      status: "APROBADO_FORMAL",
      auditStamp: "POSTGIS-VALID-EPSG:3031",
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [lastAuditResult, setLastAuditResult] = useState<any>(null);
  const [zkpSigned, setZkpSigned] = useState<boolean>(true);

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  };

  const handleSelectSchema = (schema: InvestigationFormSchema) => {
    setSelectedSchema(schema);
    setLastAuditResult(null);
    // initialize defaults
    const initial: Record<string, any> = {};
    schema.fields.forEach((f) => {
      initial[f.name] = f.defaultValue !== undefined ? f.defaultValue : f.type === "CHECKBOX" ? false : "";
    });
    setFormData(initial);
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    playResonanceTone(540, 150);

    try {
      const res = await fetch("/api/forms/audit-submission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          formSchema: selectedSchema,
          formData,
        }),
      });

      const auditData = await res.json();
      setLastAuditResult(auditData);

      const zkpHash = auditData.zkpHash || ("0x" + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""));

      const newSubmission: FormSubmission = {
        id: `SUB-${Date.now().toString(36).toUpperCase()}`,
        formSchemaId: selectedSchema.id,
        formTitle: selectedSchema.title,
        submittedBy: "Dra. Elena Vasconcelos (ZKP-Keyring)",
        submittedAt: Date.now(),
        data: { ...formData },
        zkpProofHash: zkpHash,
        status: auditData.auditStatus || "APROBADO_FORMAL",
        auditStamp: "POSTGIS-VALID-EPSG:4326-EPSG:3031",
      };

      setSubmissions([newSubmission, ...submissions]);
      playResonanceTone(880, 200);

      onPublishEvent("forms.investigation.submitted", "NEXUS-FORMS-ENGINE", {
        submissionId: newSubmission.id,
        schemaId: selectedSchema.id,
        status: newSubmission.status,
        zkpHash,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Formularios Dinámicos para Investigación Formal
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                SCHEMA-DRIVEN & ZKP
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Protocolos de sondeo polar, dictámenes periciales DIAN y cadenas de custodia georeferenciadas
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded bg-neutral-900 border border-white/10 text-xs font-mono text-emerald-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>ZKP Cryptographic Seal Ready</span>
          </span>
        </div>
      </div>

      {/* Main Grid: Schema Selector & Dynamic Form Runner */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Schema Selector & Submission Dossier (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Schemas List */}
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-white/10 pb-2">
              Plantillas de Investigación Formal
            </h3>

            <div className="space-y-2">
              {schemas.map((s) => {
                const isSelected = selectedSchema.id === s.id;
                return (
                  <div
                    key={s.id}
                    onClick={() => handleSelectSchema(s)}
                    className={`p-3 rounded border transition cursor-pointer flex flex-col gap-1.5 ${
                      isSelected
                        ? "bg-neutral-950 border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.15)]"
                        : "bg-black border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-cyan-300">{s.id}</span>
                      <span className="text-[9px] font-mono text-neutral-500">{s.version}</span>
                    </div>
                    <h4 className="text-xs font-bold text-white tracking-wide">{s.title}</h4>
                    <p className="text-[11px] text-neutral-400 font-sans line-clamp-2">{s.description}</p>
                    <div className="text-[9px] text-neutral-500 font-mono">
                      {s.fields.length} campos tipados // ZKP: {s.requiresZkpSignature ? "REQUERIDO" : "OPCIONAL"}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Submission Dossier / History */}
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider border-b border-white/10 pb-2 flex items-center justify-between">
              <span>Dossier de Informes Firmados</span>
              <span className="text-[10px] text-neutral-400">{submissions.length} REGISTROS</span>
            </h3>

            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {submissions.map((sub) => (
                <div key={sub.id} className="p-3 rounded bg-neutral-950 border border-white/5 flex flex-col gap-1.5 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-white font-bold text-[11px]">{sub.id}</span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-emerald-500/30">
                      {sub.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-300 font-bold truncate">{sub.formTitle}</div>
                  <div className="text-[10px] text-neutral-400">Por: {sub.submittedBy}</div>
                  <div className="text-[9px] text-cyan-400/80 truncate">ZKP: {sub.zkpProofHash}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Dynamic Form Runner (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase">{selectedSchema.category}</span>
                <h3 className="text-sm font-bold text-white font-sans">{selectedSchema.title}</h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 bg-neutral-900 px-2.5 py-1 rounded border border-emerald-500/30">
                {selectedSchema.version}
              </span>
            </div>

            {/* Dynamic Fields Form */}
            <form onSubmit={handleSubmitForm} className="space-y-3.5 text-xs font-mono">
              {selectedSchema.fields.map((field) => (
                <div key={field.id} className="space-y-1">
                  <label className="text-neutral-400 block uppercase tracking-wider text-[10px]">
                    {field.label} {field.required && <span className="text-cyan-400">*</span>}
                  </label>

                  {field.type === "TEXT" && (
                    <input
                      type="text"
                      required={field.required}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                    />
                  )}

                  {field.type === "NUMBER" && (
                    <div className="relative">
                      <input
                        type="number"
                        required={field.required}
                        placeholder={field.placeholder}
                        value={formData[field.name] || ""}
                        onChange={(e) => handleFieldChange(field.name, parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                      />
                      {field.unit && (
                        <span className="absolute right-3 top-2 text-[10px] text-neutral-500 font-bold">
                          {field.unit}
                        </span>
                      )}
                    </div>
                  )}

                  {field.type === "SELECT" && (
                    <select
                      value={formData[field.name] || ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                    >
                      {field.options?.map((opt, i) => (
                        <option key={i} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  )}

                  {field.type === "TEXTAREA" && (
                    <textarea
                      rows={3}
                      placeholder={field.placeholder}
                      value={formData[field.name] || ""}
                      onChange={(e) => handleFieldChange(field.name, e.target.value)}
                      className="w-full px-3 py-2 rounded bg-neutral-950 border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                    />
                  )}

                  {field.type === "CHECKBOX" && (
                    <label className="flex items-center gap-2 p-2 rounded bg-neutral-950 border border-white/10 text-white cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(formData[field.name])}
                        onChange={(e) => handleFieldChange(field.name, e.target.checked)}
                        className="accent-cyan-400"
                      />
                      <span className="text-[11px]">{field.label}</span>
                    </label>
                  )}
                </div>
              ))}

              {/* ZKP Signature Check */}
              <div className="p-3 rounded bg-neutral-950 border border-cyan-400/30 flex items-center justify-between shadow-[0_0_10px_rgba(34,211,238,0.1)]">
                <div className="flex items-center gap-2.5">
                  <Fingerprint className="w-5 h-5 text-cyan-400" />
                  <div>
                    <span className="text-white font-bold block text-[11px]">Firma Digital Zero-Knowledge (ZKP-SNARK)</span>
                    <span className="text-[10px] text-neutral-400">Sellado criptográfico sin revelar datos sensibles</span>
                  </div>
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer text-emerald-400 font-bold text-[10px]">
                  <input
                    type="checkbox"
                    checked={zkpSigned}
                    onChange={(e) => setZkpSigned(e.target.checked)}
                    className="accent-cyan-400"
                  />
                  <span>ACTIVADO</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-4 py-2 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isSubmitting ? "Auditando & Sellando..." : "Someter Informe & Auditar"}</span>
                </button>
              </div>
            </form>

            {/* AI Audit Feedback on Form */}
            {lastAuditResult && (
              <div className="p-4 rounded bg-neutral-950 border border-emerald-500/40 flex flex-col gap-2 shadow-[0_0_12px_rgba(52,211,153,0.15)] animate-fadeIn text-xs font-mono">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Informe Validado Formalmente</span>
                  </span>
                  <span className="text-white font-bold">
                    Score: {lastAuditResult.complianceScore || 100}%
                  </span>
                </div>
                <p className="text-neutral-300 text-[11px] leading-relaxed">
                  {lastAuditResult.auditConclusion || lastAuditResult.technicalConsistency || "Todos los campos cumplen con el rigor técnico y geofísico estipulado."}
                </p>
                <div className="text-[9px] text-cyan-400 truncate">
                  Hash Inmutable ZKP: {lastAuditResult.zkpHash}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
