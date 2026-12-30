import React, { useState } from "react";
import {
  DollarSign,
  PieChart,
  ShieldCheck,
  TrendingUp,
  Cpu,
  Layers,
  ArrowRight,
  Sparkles,
  Calculator,
  Lock,
  CheckCircle2,
  AlertCircle,
  Download,
  Copy,
  Check,
  Building,
  Scale,
  RefreshCw,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface CostStructureAutarkyViewProps {
  onNotify?: (msg: string) => void;
}

export const CostStructureAutarkyView: React.FC<CostStructureAutarkyViewProps> = () => {
  // Volume slider in Barrels Per Day (BPD)
  const [bpd, setBpd] = useState<number>(5000);
  const [operatingDaysPerYear, setOperatingDaysPerYear] = useState<number>(365);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Unit Economics per Barrel (USD/bbl)
  const skidAmortizationPerBbl = 0.45; // 10-15 yr lifespan assumed by LuminaX
  const fieldPersonnelPerBbl = 0.38; // Technical specialized field crew
  const maintenancePerBbl = 0.20; // Preventive & predictive maintenance
  const catalyticInsumosPerBbl = 0.32; // Nb-Ti nanometallic catalyst & acoustic cavitators
  const certificationsPerBbl = 0.15; // ASTM D287, D4294, D445 & ISO 10993 Grado V laboratory audit

  // Total OPEX + Amortization per bbl
  const totalCostPerBbl =
    skidAmortizationPerBbl +
    fieldPersonnelPerBbl +
    maintenancePerBbl +
    catalyticInsumosPerBbl +
    certificationsPerBbl; // $1.50 USD/bbl

  // Revenues per bbl
  const tollFeePerBbl = 2.40; // Fixed toll processing fee
  const spreadValuePerBbl = 14.50; // Plusvalía crude 13° API -> 32° API
  const royaltyPct = 0.025; // 2.5% royalty on spread
  const royaltyPerBbl = spreadValuePerBbl * royaltyPct; // $0.3625 USD/bbl
  const totalGrossRevenuePerBbl = tollFeePerBbl + royaltyPerBbl; // ~$2.7625 USD/bbl

  // Net Operating Margin
  const netMarginPerBbl = totalGrossRevenuePerBbl - totalCostPerBbl; // ~$1.2625 USD/bbl (52.6% net margin)
  const netMarginPct = (netMarginPerBbl / totalGrossRevenuePerBbl) * 100;

  // Annual Totals
  const annualBarrels = bpd * operatingDaysPerYear;
  const annualGrossRevenueUsd = annualBarrels * totalGrossRevenuePerBbl;
  const annualTotalCostUsd = annualBarrels * totalCostPerBbl;
  const annualNetSurplusUsd = annualBarrels * netMarginPerBbl;

  // 90% Koch Reinvestment Split into 4 Sovereign Vaults
  const reinvestment90PctUsd = annualNetSurplusUsd * 0.90;
  const directDividends10PctUsd = annualNetSurplusUsd * 0.10;

  // 4 Vaults Allocation of the 90%
  const vault1Pct = 0.25; // Bóveda 1: Familiar Sagrada e Intocable (Blindaje NDA & Ley 256/1996)
  const vault2Pct = 0.35; // Bóveda 2: Flota de Skids EPF (Autofinanciamiento CAPEX)
  const vault3Pct = 0.25; // Bóveda 3: I+D Cuántica & Nanocatálisis Atérmica
  const vault4Pct = 0.15; // Bóveda 4: Reserva Estratégica en Commodities Físicos y Oro

  const vault1Usd = reinvestment90PctUsd * vault1Pct;
  const vault2Usd = reinvestment90PctUsd * vault2Pct;
  const vault3Usd = reinvestment90PctUsd * vault3Pct;
  const vault4Usd = reinvestment90PctUsd * vault4Pct;

  // Traditional Leveraged Competitor Comparison (Debt model: WACC 18%, 70% debt)
  const traditionalDebtCostPerBbl = 1.15; // Bank interest & amort. of loans
  const traditionalOverheadPerBbl = 0.85; // Corporate bureaucracy
  const traditionalTotalCostPerBbl = totalCostPerBbl + traditionalDebtCostPerBbl + traditionalOverheadPerBbl; // $3.50 USD/bbl
  const traditionalNetMarginPerBbl = Math.max(0, totalGrossRevenuePerBbl - traditionalTotalCostPerBbl);

  const handleCopySummary = () => {
    const summary = `ESTRUCTURA DE COSTOS Y AUTARQUÍA FINANCIERA (MODELO KOCH) - LUMINA-X NEXUS
Volumen Operado: ${bpd.toLocaleString()} BPD (${annualBarrels.toLocaleString()} bbl/año)
Ingreso Bruto por Barril: $${totalGrossRevenuePerBbl.toFixed(2)} USD/bbl ($2.40 Toll + $${royaltyPerBbl.toFixed(2)} Regalía 2.5%)
Costo Total por Barril: $${totalCostPerBbl.toFixed(2)} USD/bbl (Amortización $0.45 + Personal $0.38 + Mtto $0.20 + Catálisis $0.32 + Certificaciones $0.15)
Margen Neto Operativo: $${netMarginPerBbl.toFixed(2)} USD/bbl (${netMarginPct.toFixed(1)}% margen neto)
Superávit Neto Anual: $${Math.round(annualNetSurplusUsd).toLocaleString()} USD
Reinversión Disciplinada (90% Koch): $${Math.round(reinvestment90PctUsd).toLocaleString()} USD
- Bóveda 1 Familiar (NDA/Ley 256): $${Math.round(vault1Usd).toLocaleString()} USD
- Bóveda 2 Flota Skids EPF: $${Math.round(vault2Usd).toLocaleString()} USD
- Bóveda 3 I+D Cuántica: $${Math.round(vault3Usd).toLocaleString()} USD
- Bóveda 4 Reserva Estratégica: $${Math.round(vault4Usd).toLocaleString()} USD
Pasivo Bancario: $0.00 USD (CERO DEUDA BANCARIA USURARIA)`;

    navigator.clipboard.writeText(summary);
    setCopiedSection("summary");
    playResonanceTone(720, 100);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-cyan-950/60 via-black to-emerald-950/40 border border-cyan-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded bg-cyan-950 border border-cyan-400/40 text-[10px] font-mono text-cyan-300 font-bold uppercase tracking-wider">
                FILOSOFÍA SOBERANA • MODELO KOCH INDUSTRIES
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                CERO DEUDA BANCARIA USURARIA
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-wide font-mono flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              Estructura de Costos Interna & Multiplicación de Valor
            </h2>
            <p className="text-xs text-neutral-300 max-w-2xl mt-1 leading-relaxed">
              Desglose transparente de la economía unitaria por barril. La amortización y el OPEX
              son asumidos por LuminaX mediante flujo de caja autárquico, garantizando más del 52%
              de margen neto y una tasa de reinversión del 90% en 4 Bóvedas Soberanas.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopySummary}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-white/10 text-xs font-mono transition cursor-pointer"
            >
              {copiedSection === "summary" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Copiado al Portapapeles
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-cyan-400" />
                  Exportar Resumen Frío
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Simulator Control & Key KPIs */}
      <div className="bg-black/80 border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <label className="text-xs font-mono text-neutral-400 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-cyan-400" />
              <span>Escala Operativa del Yacimiento:</span>
              <strong className="text-white text-sm">{bpd.toLocaleString()} BPD</strong>
              <span className="text-neutral-500 text-[11px]">
                ({(bpd * 365).toLocaleString()} barriles/año)
              </span>
            </label>
            <div className="text-[11px] text-neutral-500 font-mono">
              Ajuste el volumen procesado para auditar la generación de excedentes y asignación a bóvedas.
            </div>
          </div>

          <div className="w-full sm:w-80 space-y-1.5">
            <div className="flex justify-between text-[11px] font-mono text-neutral-400">
              <span>1,000 BPD</span>
              <span>15,000 BPD</span>
              <span>30,000 BPD</span>
            </div>
            <input
              type="range"
              min={1000}
              max={30000}
              step={1000}
              value={bpd}
              onChange={(e) => {
                setBpd(Number(e.target.value));
                playResonanceTone(500, 40);
              }}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* 4 Top Cold Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
          <div className="bg-neutral-950/80 border border-cyan-500/30 rounded-xl p-4">
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Ingreso Bruto / bbl</span>
              <span className="text-cyan-400 font-bold">TOLL + REGALÍA</span>
            </div>
            <div className="text-2xl font-bold text-white my-1">
              ${totalGrossRevenuePerBbl.toFixed(2)} <span className="text-xs text-neutral-400 font-normal">USD</span>
            </div>
            <div className="text-[11px] text-neutral-400">
              $2.40 Toll fijo + $0.36 regalía (2.5% de spread $14.50)
            </div>
          </div>

          <div className="bg-neutral-950/80 border border-amber-500/30 rounded-xl p-4">
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Costo Total / bbl</span>
              <span className="text-amber-400 font-bold">AMORT + OPEX</span>
            </div>
            <div className="text-2xl font-bold text-amber-300 my-1">
              ${totalCostPerBbl.toFixed(2)} <span className="text-xs text-neutral-400 font-normal">USD</span>
            </div>
            <div className="text-[11px] text-neutral-400">
              $0.45 amortización + $1.05 OPEX directo de campo
            </div>
          </div>

          <div className="bg-neutral-950/80 border border-emerald-500/40 rounded-xl p-4">
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Margen Neto Soberano</span>
              <span className="text-emerald-400 font-bold">52.6% MARGEN</span>
            </div>
            <div className="text-2xl font-bold text-emerald-400 my-1">
              +${netMarginPerBbl.toFixed(2)} <span className="text-xs text-neutral-400 font-normal">USD/bbl</span>
            </div>
            <div className="text-[11px] text-emerald-300/80">
              Flujo libre real sin intereses de deuda bancaria
            </div>
          </div>

          <div className="bg-neutral-950/80 border border-purple-500/30 rounded-xl p-4">
            <div className="text-[10px] text-neutral-400 uppercase tracking-wider flex items-center justify-between">
              <span>Superávit Neto Anual</span>
              <span className="text-purple-400 font-bold">365 DÍAS</span>
            </div>
            <div className="text-2xl font-bold text-purple-300 my-1">
              ${(annualNetSurplusUsd / 1000000).toFixed(2)}M <span className="text-xs text-neutral-400 font-normal">USD</span>
            </div>
            <div className="text-[11px] text-neutral-400">
              ${Math.round(annualNetSurplusUsd).toLocaleString()} USD generados
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Cost Breakdown & Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Unit Cost Breakdown (7 cols) */}
        <div className="lg:col-span-7 bg-black/70 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Desglose Unitario de Amortización y OPEX Directo
              </h3>
            </div>
            <span className="text-xs font-mono text-cyan-300">Total: $1.50 USD/bbl</span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {/* Component 1: Amortization */}
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
                  1. Amortización Unidades Skid EPF (10 a 15 Años)
                </span>
                <span className="text-cyan-300 font-bold">${skidAmortizationPerBbl.toFixed(2)} USD/bbl (30.0%)</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed pl-4">
                LuminaX asume el 100% de la inversión de capital del Skid EPF (cero CAPEX para el cliente).
                La depreciación del equipo se prorratea sobre 12 a 15 años de operación continua en pozo,
                garantizando que la unidad se amortice completamente en menos de 22 meses de producción.
              </p>
            </div>

            {/* Component 2: Field Personnel */}
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
                  2. Cuadrilla Técnica Especializada & Operación de Campo
                </span>
                <span className="text-emerald-300 font-bold">${fieldPersonnelPerBbl.toFixed(2)} USD/bbl (25.3%)</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed pl-4">
                Personal técnico en sitio las 24 horas: ingenieros de fluidos, operadores de planta de
                cavitación y especialistas en resonancia electromagnética. Salarios altamente competitivos,
                viáticos, dotación y esquemas de incentivos por cero accidentes y máxima disponibilidad.
              </p>
            </div>

            {/* Component 3: Maintenance */}
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
                  3. Mantenimiento Predictivo & Repuestos Críticos
                </span>
                <span className="text-amber-300 font-bold">${maintenancePerBbl.toFixed(2)} USD/bbl (13.3%)</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed pl-4">
                Reemplazo preventivo de sellos mecánicos, elastómeros de alta resistencia para crudos pesados,
                revisión de bridas ANSI B16.5, calibración de transductores piezoeléctricos y stock de repuestos
                críticos en el campamento base para acople y sustitución inmediata.
              </p>
            </div>

            {/* Component 4: Catalytic Insumos */}
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-purple-400"></span>
                  4. Nanocatálisis Nb-Ti & Resonadores Atérmicos
                </span>
                <span className="text-purple-300 font-bold">${catalyticInsumosPerBbl.toFixed(2)} USD/bbl (21.3%)</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed pl-4">
                Partículas de niobio-titanio (Nb-Ti) sintetizadas bajo nanotecnología soberana y fluido portador
                recirculable. Acondicionan la matriz hidrocarburífera en frío (ΔT &lt; 0.02 K) sin consumo
                masivo de reactivos ni desgaste térmico.
              </p>
            </div>

            {/* Component 5: Certifications */}
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-neutral-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
                  5. Certificaciones ASTM de Laboratorio & Bioseguridad ISO
                </span>
                <span className="text-rose-300 font-bold">${certificationsPerBbl.toFixed(2)} USD/bbl (10.0%)</span>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed pl-4">
                Auditorías cruzadas con laboratorios certificados ONAC / ASTM (D287 para densidad y gravedad API,
                D4294 para azufre por fluorescencia de rayos X, D445 para viscosidad cinemática) y ensayos de
                biocompatibilidad ISO 10993 Grado V para salvaguarda de acuíferos circundantes.
              </p>
            </div>
          </div>
        </div>

        {/* Right: 90% Koch Reinvestment into the 4 Sovereign Vaults (5 cols) */}
        <div className="lg:col-span-5 bg-black/70 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                Matriz de Reinversión del 90% (Principio Koch)
              </h3>
            </div>
            <span className="text-xs font-mono text-emerald-400">AUTARQUÍA 100%</span>
          </div>

          <div className="bg-neutral-950 border border-emerald-500/20 rounded-xl p-3.5 space-y-2 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Superávit Neto Anual a Asignar:</span>
              <strong className="text-white">${Math.round(annualNetSurplusUsd).toLocaleString()} USD</strong>
            </div>
            <div className="flex items-center justify-between border-t border-white/5 pt-2">
              <span className="text-emerald-400 font-bold">90% Reinversión Soberana:</span>
              <strong className="text-emerald-300">${Math.round(reinvestment90PctUsd).toLocaleString()} USD</strong>
            </div>
            <div className="flex items-center justify-between text-[11px] text-neutral-500">
              <span>10% Dividendos Directos:</span>
              <span>${Math.round(directDividends10PctUsd).toLocaleString()} USD</span>
            </div>
          </div>

          {/* The 4 Sovereign Vaults */}
          <div className="space-y-3 font-mono text-xs">
            <div className="bg-neutral-950/80 border border-purple-500/30 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-purple-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-purple-400" />
                  Bóveda 1: Familiar Sagrada (NDA Ley 256)
                </span>
                <span>${(vault1Usd / 1000).toFixed(0)}k USD (25%)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Fondo intocable de protección patrimonial y secreto industrial. Inmune a contingencias externas.
              </p>
            </div>

            <div className="bg-neutral-950/80 border border-cyan-500/30 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-cyan-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-cyan-400" />
                  Bóveda 2: Expansión de Flota Skids EPF
                </span>
                <span>${(vault2Usd / 1000).toFixed(0)}k USD (35%)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Financiamiento 100% de nuevas unidades modulares en patín para desplegar en 48 horas en nuevos pozos.
              </p>
            </div>

            <div className="bg-neutral-950/80 border border-emerald-500/30 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-emerald-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                  Bóveda 3: I+D Cuántica & Nanocatálisis
                </span>
                <span>${(vault3Usd / 1000).toFixed(0)}k USD (25%)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Evolución de algoritmos tensoriales, simulador de Qubits y síntesis molecular avanzada.
              </p>
            </div>

            <div className="bg-neutral-950/80 border border-amber-500/30 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-amber-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-amber-400" />
                  Bóveda 4: Reserva en Oro & Commodities
                </span>
                <span>${(vault4Usd / 1000).toFixed(0)}k USD (15%)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Reserva física en metales y energía no expuesta al sistema financiero fiduciario.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison: Sovereign Autarky vs. Traditional Leveraged Model */}
      <div className="bg-neutral-950 border border-white/10 rounded-2xl p-5 space-y-4 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Análisis Comparativo de Resiliencia: LuminaX vs. Operador Tradicional
            </h3>
          </div>
          <span className="text-[11px] text-neutral-400">BENCHMARK DE COMMODITIES</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Column A: LuminaX Sovereign Model */}
          <div className="bg-emerald-950/30 border border-emerald-500/40 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-emerald-500/30 pb-2">
              <span className="font-bold text-emerald-300 text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Modelo LuminaX (Autarquía Soberana)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-900/60 text-[10px] text-emerald-200 font-bold">
                CERO DEUDA
              </span>
            </div>

            <ul className="space-y-2 text-neutral-300 text-[11px]">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Deuda Bancaria:</strong> $0.00 USD (0% apalancamiento usurario).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Costo Financiero por Barril:</strong> $0.00 USD/bbl. Todo el flujo queda en la empresa.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Reinversión:</strong> 90% disciplinado (estilo Koch Industries) acumulando músculo financiero.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Poder de Negociación:</strong> Máximo. No hay bancos exigiendo covenants ni ventas forzosas.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">✓</span>
                <span><strong>Margen Neto Real:</strong> $1.26 USD/bbl (52.6% del ingreso bruto).</span>
              </li>
            </ul>
          </div>

          {/* Column B: Traditional Leveraged Competitor */}
          <div className="bg-rose-950/20 border border-rose-500/30 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-rose-500/30 pb-2">
              <span className="font-bold text-rose-300 text-sm flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-400" />
                Operador Tradicional (Apalancamiento Bancario)
              </span>
              <span className="px-2 py-0.5 rounded bg-rose-900/60 text-[10px] text-rose-200 font-bold">
                ALTO RIESGO
              </span>
            </div>

            <ul className="space-y-2 text-neutral-300 text-[11px]">
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span><strong>Deuda Bancaria:</strong> 60% a 80% de apalancamiento con tasas WACC del 16% al 22%.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span><strong>Costo Financiero por Barril:</strong> -$1.15 USD/bbl devorado por intereses y comisiones bancarias.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span><strong>Burocracia Corporativa:</strong> -$0.85 USD/bbl en gastos generales y sedes suntuosas.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span><strong>Poder de Negociación:</strong> Nulo ante caídas de precio; forzado a vender con descuento.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">✗</span>
                <span><strong>Margen Neto Real:</strong> Menor a $0.20 USD/bbl o pérdidas netas operativas.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
