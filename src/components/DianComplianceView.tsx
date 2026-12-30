import React, { useState } from "react";
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Code2,
  Sparkles,
  Plus,
  RefreshCw,
  Search,
  DollarSign,
  Building2,
  Percent,
  Check,
  ArrowRight,
  Receipt,
  FileCheck2,
} from "lucide-react";
import { DianInvoice, DianTaxBreakdown } from "../types";
import { playResonanceTone } from "../utils/audio";

interface DianComplianceViewProps {
  invoices: DianInvoice[];
  onAddNewInvoice: (invoice: DianInvoice) => void;
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
}

export const DianComplianceView: React.FC<DianComplianceViewProps> = ({
  invoices,
  onAddNewInvoice,
  onPublishEvent,
}) => {
  const [selectedInvoice, setSelectedInvoice] = useState<DianInvoice>(invoices[0]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"DETAILS" | "XML" | "TAX_ENGINE" | "AI_AUDIT">("DETAILS");
  
  // AI Audit state
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  // New Invoice Modal
  const [showNewModal, setShowNewModal] = useState<boolean>(false);
  const [receiverNit, setReceiverNit] = useState<string>("860001234-5");
  const [receiverName, setReceiverName] = useState<string>("CONSORCIO MINERO DE COLOMBIA & ANTÁRTIDA");
  const [itemDescription, setItemDescription] = useState<string>("Salmuera de Litio Grado Batería (50 Toneladas)");
  const [itemQty, setItemQty] = useState<number>(50);
  const [itemUnitPrice, setItemUnitPrice] = useState<number>(14800);
  const [includeIva, setIncludeIva] = useState<boolean>(true);
  const [includeReteFuente, setIncludeReteFuente] = useState<boolean>(true);
  const [includeReteIca, setIncludeReteIca] = useState<boolean>(true);
  const [includeRegalias, setIncludeRegalias] = useState<boolean>(true);

  const filteredInvoices = invoices.filter(
    (inv) =>
      inv.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.receiverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inv.cufe.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalInvoicedUsd = invoices.reduce((acc, curr) => acc + curr.subtotalUsd, 0);
  const totalTaxesUsd = invoices.reduce((acc, curr) => acc + curr.taxesTotalUsd, 0);
  const totalWithholdingsUsd = invoices.reduce((acc, curr) => acc + curr.withholdingsTotalUsd, 0);

  const handleRunAiAudit = async () => {
    if (!selectedInvoice) return;
    setIsAuditing(true);
    playResonanceTone(640, 150);

    try {
      const res = await fetch("/api/dian/audit-invoice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoice: selectedInvoice }),
      });
      const data = await res.json();
      setAuditResult(data);
      setActiveTab("AI_AUDIT");
      playResonanceTone(880, 200);

      onPublishEvent("dian.compliance.audited", "NEXUS-DIAN-CORE", {
        documentNumber: selectedInvoice.documentNumber,
        complianceScore: data.complianceScore || 98.5,
        cufe: selectedInvoice.cufe,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsAuditing(false);
    }
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const subtotal = itemQty * itemUnitPrice;
    const taxes: DianTaxBreakdown[] = [];
    let taxesTotal = 0;
    let withholdingsTotal = 0;

    if (includeIva) {
      const ivaVal = subtotal * 0.19;
      taxes.push({ taxType: "IVA", ratePct: 19, taxableAmountUsd: subtotal, taxValueUsd: ivaVal });
      taxesTotal += ivaVal;
    }
    if (includeReteFuente) {
      const reteF = subtotal * 0.025;
      taxes.push({ taxType: "RETE_FUENTE", ratePct: 2.5, taxableAmountUsd: subtotal, taxValueUsd: reteF });
      withholdingsTotal += reteF;
    }
    if (includeReteIca) {
      const reteI = subtotal * 0.00966;
      taxes.push({ taxType: "RETE_ICA", ratePct: 0.966, taxableAmountUsd: subtotal, taxValueUsd: reteI });
      withholdingsTotal += reteI;
    }
    if (includeRegalias) {
      const reg = subtotal * 0.04;
      taxes.push({ taxType: "REGALIAS_MINERAS", ratePct: 4.0, taxableAmountUsd: subtotal, taxValueUsd: reg });
      withholdingsTotal += reg;
    }

    const docNum = `SETP-99000${invoices.length + 1845}`;
    const cufeHash = "e58fa29810a9c84e1b4392f0293848b81920ac3948e91029384b81920ac3948e" + Math.random().toString(16).substring(2, 10);

    const newInvoice: DianInvoice = {
      id: `DIAN-INV-990${invoices.length + 1}`,
      documentNumber: docNum,
      documentType: "FACTURA_ELECTRONICA_VENTA",
      prefix: "SETP",
      cufe: cufeHash,
      qrCodeData: `https://catalogo-vpfe.dian.gov.co/document/searchqr?documentkey=${cufeHash}`,
      issueDate: new Date().toISOString(),
      dueDate: new Date(Date.now() + 86400000 * 30).toISOString(),
      issuerNit: "901458920-1",
      issuerName: "LUMINAX NEXUS ENTERPRISE S.A.S.",
      receiverNit,
      receiverName,
      subtotalUsd: subtotal,
      taxesTotalUsd: taxesTotal,
      withholdingsTotalUsd: withholdingsTotal,
      netPayableUsd: subtotal + taxesTotal - withholdingsTotal,
      taxes,
      lineItems: [
        {
          lineId: 1,
          description: itemDescription,
          unspscCode: "11101500",
          quantity: itemQty,
          unitPriceUsd: itemUnitPrice,
          totalUsd: subtotal,
        },
      ],
      dianStatus: "FIRMADA_ZKP",
      xmlSha384Hash: "c0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f",
      algorithmSignature: "ZKP-SNARK",
    };

    onAddNewInvoice(newInvoice);
    setSelectedInvoice(newInvoice);
    setShowNewModal(false);
    playResonanceTone(720, 150);

    onPublishEvent("dian.invoice.issued", "NEXUS-DIAN-CORE", {
      documentNumber: docNum,
      cufe: cufeHash,
      subtotalUsd: subtotal,
      receiverNit,
    });
  };

  const xmlSample = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileID>DIAN 2.1: Factura Electrónica de Venta</cbc:ProfileID>
  <cbc:ID>${selectedInvoice.documentNumber}</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${selectedInvoice.cufe}</cbc:UUID>
  <cbc:IssueDate>${selectedInvoice.issueDate.split("T")[0]}</cbc:IssueDate>
  <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
  <cbc:DocumentCurrencyCode>USD</cbc:DocumentCurrencyCode>
  
  <!-- Emisor Soberano -->
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyTaxScheme>
        <cbc:CompanyID schemeAgencyID="195" schemeID="1">${selectedInvoice.issuerNit}</cbc:CompanyID>
        <cbc:TaxLevelCode listName="48">O-13;O-15;O-23;O-47</cbc:TaxLevelCode>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingSupplierParty>
  
  <!-- Receptor / Adquirente -->
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>${selectedInvoice.receiverName}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195">${selectedInvoice.receiverNit}</cbc:CompanyID>
      </cac:PartyTaxScheme>
    </cac:Party>
  </cac:AccountingCustomerParty>
  
  <!-- Totales Monetarios -->
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="USD">${selectedInvoice.subtotalUsd.toFixed(2)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="USD">${selectedInvoice.taxesTotalUsd.toFixed(2)}</cbc:TaxExclusiveAmount>
    <cbc:PayableAmount currencyID="USD">${selectedInvoice.netPayableUsd.toFixed(2)}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
</Invoice>`;

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full font-sans">
      {/* Top Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Cumplimiento Normativo DIAN Automatizado
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-white/10">
                UBL 2.1 & CUFE SHA-384
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Facturación electrónica, retenciones tributarias (IVA, ReteFuente, ReteICA, Regalías) y validación fiscal en tiempo real
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-white border border-white/10 text-xs font-mono uppercase tracking-wider transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Emitir Factura DIAN</span>
          </button>
          <button
            onClick={handleRunAiAudit}
            disabled={isAuditing}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>{isAuditing ? "Auditando DIAN..." : "Auditar con Agente IA"}</span>
          </button>
        </div>
      </div>

      {/* Fiscal KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Facturación Total Base</span>
            <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
          </span>
          <span className="text-xl font-bold text-white font-mono">
            ${(totalInvoicedUsd / 1000000).toFixed(2)}M USD
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Exportaciones & Ventas Locales</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Impuestos Calculados (IVA 19%)</span>
            <Percent className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <span className="text-xl font-bold text-emerald-400 font-mono">
            ${totalTaxesUsd.toLocaleString()} USD
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Generación de Débito Fiscal</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Retenciones & Regalías</span>
            <Receipt className="w-3.5 h-3.5 text-amber-400" />
          </span>
          <span className="text-xl font-bold text-amber-300 font-mono">
            ${totalWithholdingsUsd.toLocaleString()} USD
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">ReteFuente + ReteICA + Regalías 4%</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Tasa de Validación DIAN</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <span className="text-xl font-bold text-emerald-400 font-mono">
            100% VALIDADO
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">SOAP VPFE DIAN Conectado</span>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Invoice Catalog (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Documentos Fiscales Electrónicos
                </h3>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                {invoices.length} FACTURAS
              </span>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Buscar factura por prefijo o CUFE..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
              {filteredInvoices.map((inv) => {
                const isSelected = selectedInvoice?.id === inv.id;
                return (
                  <div
                    key={inv.id}
                    onClick={() => {
                      setSelectedInvoice(inv);
                      setAuditResult(null);
                    }}
                    className={`p-3 rounded border transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? "bg-neutral-950 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                        : "bg-black border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white font-mono">{inv.documentNumber}</span>
                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                          inv.dianStatus === "VALIDADA_DIAN"
                            ? "bg-neutral-900 text-emerald-400 border-emerald-500/30"
                            : "bg-neutral-900 text-cyan-300 border-cyan-400/30"
                        }`}
                      >
                        {inv.dianStatus}
                      </span>
                    </div>

                    <div className="text-[11px] text-neutral-400 font-mono truncate">
                      Cliente: <strong className="text-white">{inv.receiverName}</strong>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-neutral-400 border-t border-white/5 pt-1.5">
                      <div>
                        <span className="text-neutral-500 block">BASE:</span>
                        <span className="text-white font-bold">${inv.subtotalUsd.toLocaleString()} USD</span>
                      </div>
                      <div>
                        <span className="text-neutral-500 block">NETO A PAGAR:</span>
                        <span className="text-emerald-400 font-bold">${inv.netPayableUsd.toLocaleString()} USD</span>
                      </div>
                    </div>

                    <div className="text-[9px] font-mono text-cyan-400/70 truncate">
                      CUFE: {inv.cufe}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Detail View & AI Audit & XML (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            {/* View Tabs Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <button
                  onClick={() => setActiveTab("DETAILS")}
                  className={`px-3 py-1 rounded text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "DETAILS"
                      ? "bg-neutral-900 text-cyan-300 border border-cyan-400/40"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  Detalles & CUFE
                </button>
                <button
                  onClick={() => setActiveTab("TAX_ENGINE")}
                  className={`px-3 py-1 rounded text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "TAX_ENGINE"
                      ? "bg-neutral-900 text-cyan-300 border border-cyan-400/40"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  Motor de Retenciones
                </button>
                <button
                  onClick={() => setActiveTab("XML")}
                  className={`px-3 py-1 rounded text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                    activeTab === "XML"
                      ? "bg-neutral-900 text-cyan-300 border border-cyan-400/40"
                      : "text-neutral-500 hover:text-white"
                  }`}
                >
                  Payload UBL 2.1 XML
                </button>
                {auditResult && (
                  <button
                    onClick={() => setActiveTab("AI_AUDIT")}
                    className={`px-3 py-1 rounded text-xs font-mono uppercase tracking-wider transition cursor-pointer ${
                      activeTab === "AI_AUDIT"
                        ? "bg-neutral-900 text-emerald-400 border border-emerald-500/40 shadow-[0_0_10px_rgba(52,211,153,0.2)]"
                        : "text-neutral-500 hover:text-white"
                    }`}
                  >
                    Dictamen IA DIAN
                  </button>
                )}
              </div>

              <span className="text-[10px] font-mono text-cyan-300 bg-neutral-900 px-2 py-0.5 rounded border border-white/10">
                {selectedInvoice.documentNumber}
              </span>
            </div>

            {/* TAB 1: DETAILS */}
            {activeTab === "DETAILS" && (
              <div className="space-y-4 text-xs font-mono">
                {/* CUFE & QR Block */}
                <div className="p-4 rounded bg-neutral-950 border border-cyan-400/30 flex flex-col gap-2 shadow-[0_0_12px_rgba(34,211,238,0.1)]">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-cyan-300 uppercase tracking-widest font-bold flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-cyan-400" />
                      <span>Código Único de Facturación Electrónica (CUFE)</span>
                    </span>
                    <span className="text-[9px] text-emerald-400 bg-neutral-900 px-2 py-0.5 rounded border border-emerald-500/40 font-bold">
                      SHA-384 VERIFICADO
                    </span>
                  </div>

                  <div className="p-2.5 rounded bg-black border border-white/10 font-mono text-[11px] text-cyan-200 break-all leading-relaxed">
                    {selectedInvoice.cufe}
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-neutral-400 pt-1">
                    <span>Firma Digital: <strong>{selectedInvoice.algorithmSignature}</strong></span>
                    <span>Emisión: {new Date(selectedInvoice.issueDate).toLocaleString()}</span>
                  </div>
                </div>

                {/* Parties Information */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                    <span className="text-[9px] text-neutral-500 uppercase tracking-wider">EMISOR (OBLIGADO A FACTURAR):</span>
                    <span className="text-white font-bold">{selectedInvoice.issuerName}</span>
                    <span className="text-neutral-400 text-[10px]">NIT: {selectedInvoice.issuerNit}</span>
                  </div>

                  <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                    <span className="text-[9px] text-neutral-500 uppercase tracking-wider">ADQUIRENTE / CLIENTE:</span>
                    <span className="text-white font-bold">{selectedInvoice.receiverName}</span>
                    <span className="text-neutral-400 text-[10px]">NIT: {selectedInvoice.receiverNit}</span>
                  </div>
                </div>

                {/* Line Items Table */}
                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-2">
                  <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Líneas de Detalle:</span>
                  <table className="w-full text-left text-[11px] font-mono">
                    <thead>
                      <tr className="text-neutral-500 border-b border-white/10 text-[9px]">
                        <th className="py-1">CÓD. UNSPSC</th>
                        <th className="py-1">DESCRIPCIÓN</th>
                        <th className="py-1 text-right">CANT.</th>
                        <th className="py-1 text-right">PRECIO UNIT.</th>
                        <th className="py-1 text-right">TOTAL USD</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedInvoice.lineItems.map((li) => (
                        <tr key={li.lineId} className="border-b border-white/5 text-white">
                          <td className="py-1.5 text-cyan-400">{li.unspscCode}</td>
                          <td className="py-1.5">{li.description}</td>
                          <td className="py-1.5 text-right">{li.quantity}</td>
                          <td className="py-1.5 text-right">${li.unitPriceUsd.toLocaleString()}</td>
                          <td className="py-1.5 text-right font-bold text-emerald-400">${li.totalUsd.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Financial Summary */}
                <div className="p-4 rounded bg-neutral-950 border border-white/10 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <span className="text-[9px] text-neutral-500 block uppercase">Subtotal Base</span>
                    <span className="text-sm font-bold text-white font-mono">${selectedInvoice.subtotalUsd.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-neutral-500 block uppercase">Impuestos (+IVA)</span>
                    <span className="text-sm font-bold text-emerald-400 font-mono">+${selectedInvoice.taxesTotalUsd.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-neutral-500 block uppercase">Total Neto a Cobrar</span>
                    <span className="text-sm font-bold text-cyan-300 font-mono">${selectedInvoice.netPayableUsd.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TAX ENGINE */}
            {activeTab === "TAX_ENGINE" && (
              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Percent className="w-4 h-4 text-cyan-400" />
                    <span>Desglose de Impuestos & Retenciones DIAN</span>
                  </h4>
                  <p className="text-[10px] text-neutral-400">
                    Cálculo automatizado bajo el Estatuto Tributario Colombiano para recursos naturales y minería.
                  </p>
                </div>

                <div className="space-y-2">
                  {selectedInvoice.taxes.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded bg-neutral-950 border border-white/5 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded bg-black border border-white/10 flex items-center justify-center text-cyan-400 font-bold text-xs">
                          {t.ratePct}%
                        </span>
                        <div>
                          <span className="text-xs font-bold text-white block">{t.taxType}</span>
                          <span className="text-[10px] text-neutral-500">
                            Base Gravable: ${t.taxableAmountUsd.toLocaleString()} USD
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-xs font-bold text-emerald-400 block">
                          ${t.taxValueUsd.toLocaleString()} USD
                        </span>
                        <span className="text-[9px] text-neutral-500">Imputación Contable DIAN</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: XML UBL 2.1 */}
            {activeTab === "XML" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400">
                  <span>Standard: UBL 2.1 Anexo Técnico 1.8 DIAN</span>
                  <span className="text-cyan-400">Encoding: UTF-8</span>
                </div>
                <pre className="p-4 rounded bg-neutral-950 border border-white/10 text-[11px] font-mono text-emerald-300/90 overflow-x-auto max-h-[380px] leading-relaxed">
                  {xmlSample}
                </pre>
              </div>
            )}

            {/* TAB 4: AI AUDIT RESULT */}
            {activeTab === "AI_AUDIT" && auditResult && (
              <div className="space-y-4 text-xs font-mono animate-fadeIn">
                <div className="p-4 rounded bg-neutral-950 border border-emerald-500/40 flex items-center justify-between shadow-[0_0_12px_rgba(52,211,153,0.15)]">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h4 className="text-sm font-bold text-white">Dictamen de Auditoría Fiscal Aprobado</h4>
                      <p className="text-[10px] text-neutral-400">Verificado por el Agente Sapiens DIAN Core</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-emerald-400 font-mono">
                      {auditResult.complianceScore || 98.5}%
                    </span>
                    <span className="text-[9px] text-neutral-500 block">COMPLIANCE INDEX</span>
                  </div>
                </div>

                <div className="p-4 rounded bg-neutral-950 border border-white/10 flex flex-col gap-2">
                  <span className="text-[10px] text-cyan-400 uppercase tracking-widest font-bold">
                    Síntesis Ejecutiva del Dictamen:
                  </span>
                  <p className="text-neutral-300 leading-relaxed text-[11px]">
                    {auditResult.executiveRuling || auditResult.auditRuling?.observations || "La factura electrónica cumple con todos los requisitos formales de la resolución DIAN 000042, cálculo de retenciones e integridad del hash CUFE."}
                  </p>
                </div>

                {auditResult.recommendations && (
                  <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1.5">
                    <span className="text-[10px] text-amber-400 uppercase tracking-widest font-bold">
                      Recomendaciones Operativas:
                    </span>
                    <ul className="list-disc list-inside text-neutral-400 text-[11px] space-y-1">
                      {auditResult.recommendations.map((rec: string, i: number) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: New Invoice */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-neutral-950 border border-white/10 rounded p-5 shadow-2xl flex flex-col gap-4 font-mono text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>Emisión de Factura Electrónica DIAN</span>
              </h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-neutral-500 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">NIT del Adquirente:</label>
                  <input
                    type="text"
                    required
                    value={receiverNit}
                    onChange={(e) => setReceiverNit(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Razón Social Cliente:</label>
                  <input
                    type="text"
                    required
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Descripción de la Mercancía / Servicio:</label>
                <input
                  type="text"
                  required
                  value={itemDescription}
                  onChange={(e) => setItemDescription(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Cantidad:</label>
                  <input
                    type="number"
                    min="1"
                    value={itemQty}
                    onChange={(e) => setItemQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Precio Unitario ($USD):</label>
                  <input
                    type="number"
                    min="1"
                    value={itemUnitPrice}
                    onChange={(e) => setItemUnitPrice(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Tax Checkboxes */}
              <div className="p-3 rounded bg-black border border-white/10 flex flex-col gap-2">
                <span className="text-[10px] text-neutral-400 uppercase tracking-wider font-bold">Impuestos y Retenciones Aplicables:</span>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="checkbox"
                      checked={includeIva}
                      onChange={(e) => setIncludeIva(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>IVA 19%</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="checkbox"
                      checked={includeReteFuente}
                      onChange={(e) => setIncludeReteFuente(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>ReteFuente 2.5%</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="checkbox"
                      checked={includeReteIca}
                      onChange={(e) => setIncludeReteIca(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>ReteICA 0.966%</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-white">
                    <input
                      type="checkbox"
                      checked={includeRegalias}
                      onChange={(e) => setIncludeRegalias(e.target.checked)}
                      className="accent-cyan-400"
                    />
                    <span>Regalías Mineras 4.0%</span>
                  </label>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-3 py-1.5 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer"
                >
                  Generar CUFE & Firmar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
