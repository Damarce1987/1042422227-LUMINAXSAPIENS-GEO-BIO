import React, { useState } from "react";
import {
  Boxes,
  Truck,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  Search,
  DollarSign,
  Tag,
  MapPin,
  FileCheck,
  Shield,
  Layers,
  Sparkles,
} from "lucide-react";
import { AssetItem, StockMovement, AssetCategory } from "../types";
import { playResonanceTone } from "../utils/audio";

interface InventoryAssetViewProps {
  assets: AssetItem[];
  stockMovements: StockMovement[];
  onAddMovement: (movement: Omit<StockMovement, "id" | "timestamp">) => void;
  onAddNewAsset: (asset: AssetItem) => void;
  onPublishEvent: (topic: string, sourceNode: string, payload: any) => void;
}

export const InventoryAssetView: React.FC<InventoryAssetViewProps> = ({
  assets,
  stockMovements,
  onAddMovement,
  onAddNewAsset,
  onPublishEvent,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedAsset, setSelectedAsset] = useState<AssetItem | null>(assets[0] || null);

  // New Movement Modal State
  const [showMovementModal, setShowMovementModal] = useState<boolean>(false);
  const [movementType, setMovementType] = useState<"INBOUND" | "OUTBOUND" | "TRANSFER">("OUTBOUND");
  const [movementQty, setMovementQty] = useState<number>(10);
  const [movementOrigin, setMovementOrigin] = useState<string>("");
  const [movementTarget, setMovementTarget] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // New Asset Modal State
  const [showAssetModal, setShowAssetModal] = useState<boolean>(false);
  const [newAssetName, setNewAssetName] = useState<string>("");
  const [newAssetSku, setNewAssetSku] = useState<string>("MAT-POLAR-TITANIUM-01");
  const [newAssetCategory, setNewAssetCategory] = useState<AssetCategory>("RARE_EARTH_INGOT");
  const [newAssetQty, setNewAssetQty] = useState<number>(100);
  const [newAssetUnit, setNewAssetUnit] = useState<string>("KG");
  const [newAssetCost, setNewAssetCost] = useState<number>(240);
  const [newAssetLocation, setNewAssetLocation] = useState<string>("Base Antártica Sector Dufek");

  const categories: Array<{ id: string; label: string }> = [
    { id: "ALL", label: "TODOS LOS ACTIVOS" },
    { id: "HEAVY_MINING_MACHINERY", label: "MAQUINARIA PESADA" },
    { id: "SPECTRAL_SENSOR_RIG", label: "TORRES ESPECTRALES" },
    { id: "REFINED_LITHIUM_STOCK", label: "SALMUERAS DE LITIO" },
    { id: "RARE_EARTH_INGOT", label: "TIERRAS RARAS" },
    { id: "POLAR_EXPLORATION_VEHICLE", label: "VEHÍCULOS POLARES" },
  ];

  const filteredAssets = assets.filter((a) => {
    const matchesCategory = selectedCategory === "ALL" || a.category === selectedCategory;
    const matchesSearch =
      a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.location.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalInventoryValuation = assets.reduce((acc, curr) => acc + curr.totalValuationUsd, 0);
  const totalItemsCount = assets.reduce((acc, curr) => acc + curr.quantity, 0);

  const handleRegisterMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    setIsSubmitting(true);
    playResonanceTone(520, 120);

    const syntheticCufe = "cuf-" + Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

    setTimeout(() => {
      onAddMovement({
        assetId: selectedAsset.id,
        assetName: selectedAsset.name,
        movementType,
        quantity: movementQty,
        originLocation: movementOrigin || selectedAsset.location,
        targetLocation: movementTarget || "Centro Logístico de Despacho",
        authorizedBy: "Dra. Elena Vasconcelos (ZKP-Auth)",
        cufeReference: syntheticCufe,
        dianCompliant: true,
      });

      onPublishEvent("inventory.stock.movement", "NEXUS-INVENTORY-CORE", {
        assetId: selectedAsset.id,
        sku: selectedAsset.sku,
        movementType,
        quantity: movementQty,
        cufeReference: syntheticCufe,
        dianValid: true,
      });

      setIsSubmitting(false);
      setShowMovementModal(false);
      setActionSuccess(`Movimiento registrado con éxito. Referencia CUFE: ${syntheticCufe.substring(0, 16)}...`);
      setTimeout(() => setActionSuccess(null), 4000);
    }, 400);
  };

  const handleCreateAsset = (e: React.FormEvent) => {
    e.preventDefault();
    const newAsset: AssetItem = {
      id: `AST-LMN-00${assets.length + 1}`,
      sku: newAssetSku,
      name: newAssetName || "Nuevo Lote de Material Estratégico",
      category: newAssetCategory,
      quantity: newAssetQty,
      unit: newAssetUnit,
      unitCostUsd: newAssetCost,
      totalValuationUsd: newAssetQty * newAssetCost,
      location: newAssetLocation,
      postGisCoords: { lat: -82.5, lng: -52.0, elev: 1400 },
      status: "IN_STOCK",
      serialNumber: `SN-${Date.now().toString(36).toUpperCase()}`,
      custodian: "Dra. Elena Vasconcelos",
      dianTaxId: `NIT-901458920-1-ACT${assets.length + 10}`,
      lastAuditDate: new Date().toISOString().split("T")[0],
      depreciationRatePctYear: 5,
      rfidTag: `RFID-${Math.floor(Math.random() * 9000 + 1000)}-${newAssetSku.substring(0, 6)}`,
    };

    onAddNewAsset(newAsset);
    onPublishEvent("inventory.asset.registered", "NEXUS-ASSET-CORE", {
      assetId: newAsset.id,
      sku: newAsset.sku,
      valuationUsd: newAsset.totalValuationUsd,
    });

    setShowAssetModal(false);
    setActionSuccess(`Activo registrado formalmente con RFID: ${newAsset.rfidTag}`);
    setTimeout(() => setActionSuccess(null), 4000);
  };

  return (
    <div className="flex flex-col gap-6 p-6 max-w-7xl mx-auto w-full font-sans">
      {/* Top Banner & KPI Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded bg-black border border-white/10 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded border border-cyan-400/30 bg-neutral-950 flex items-center justify-center text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]">
            <Boxes className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-light tracking-[0.15em] text-white uppercase italic flex items-center gap-2">
              Gestión Modular de Inventarios & Activos Estratégicos
              <span className="text-[10px] font-mono font-normal px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                POSTGIS + RFID
              </span>
            </h2>
            <p className="text-xs text-neutral-400 tracking-wide">
              Control de maquinaria pesada polar, existencias litíferas, tierras raras y trazabilidad fiscal DIAN
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAssetModal(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-neutral-800 text-white border border-white/10 text-xs font-mono uppercase tracking-wider transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            <span>Registrar Activo</span>
          </button>
          <button
            onClick={() => {
              if (selectedAsset) {
                setMovementOrigin(selectedAsset.location);
                setShowMovementModal(true);
              }
            }}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 text-xs font-mono uppercase tracking-wider shadow-[0_0_10px_rgba(34,211,238,0.2)] transition cursor-pointer"
          >
            <Truck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Despachar / Mover</span>
          </button>
        </div>
      </div>

      {actionSuccess && (
        <div className="p-3 rounded bg-neutral-950 border border-emerald-500/50 text-emerald-300 text-xs font-mono flex items-center gap-2 shadow-[0_0_10px_rgba(52,211,153,0.2)] animate-fadeIn">
          <FileCheck className="w-4 h-4 text-emerald-400" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Valoración Total Activos</span>
            <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <span className="text-xl font-bold text-white font-mono">
            ${(totalInventoryValuation / 1000000).toFixed(2)}M USD
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Auditoría DIAN al día</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Lotes & Unidades en Custodia</span>
            <Boxes className="w-3.5 h-3.5 text-cyan-400" />
          </span>
          <span className="text-xl font-bold text-cyan-300 font-mono">
            {assets.length} Tipos // {totalItemsCount.toLocaleString()} Unid.
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Localización R-Tree PostGIS</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Movimientos Registrados</span>
            <Truck className="w-3.5 h-3.5 text-amber-400" />
          </span>
          <span className="text-xl font-bold text-amber-300 font-mono">
            {stockMovements.length} Transacciones
          </span>
          <span className="text-[10px] text-emerald-400 font-mono">100% CUFE Verificados</span>
        </div>

        <div className="p-4 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-1">
          <span className="text-[10px] font-mono text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Custodia ZKP & RFID</span>
            <Shield className="w-3.5 h-3.5 text-emerald-400" />
          </span>
          <span className="text-xl font-bold text-emerald-400 font-mono">
            ACTIVO BLINDADO
          </span>
          <span className="text-[10px] text-neutral-500 font-mono">Integración Keycloak OIDC</span>
        </div>
      </div>

      {/* Main Grid: Asset Catalog & Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Asset Catalog & Filter (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
            {/* Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-neutral-500 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Buscar por SKU, nombre, sede..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 rounded bg-neutral-950 border border-white/10 text-xs text-white font-mono focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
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
            </div>

            {/* Asset Item List */}
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {filteredAssets.map((asset) => {
                const isSelected = selectedAsset?.id === asset.id;
                return (
                  <div
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className={`p-3.5 rounded border transition cursor-pointer flex flex-col gap-2 ${
                      isSelected
                        ? "bg-neutral-950 border-cyan-400/50 shadow-[0_0_12px_rgba(34,211,238,0.15)]"
                        : "bg-black border-white/5 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-neutral-900 text-cyan-300 border border-white/10">
                          {asset.sku}
                        </span>
                        <h4 className="text-xs font-bold text-white tracking-wide">{asset.name}</h4>
                      </div>

                      <span
                        className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                          asset.status === "OPERATIONAL" || asset.status === "IN_STOCK"
                            ? "bg-neutral-900 text-emerald-400 border-emerald-500/30"
                            : "bg-neutral-900 text-amber-300 border-amber-500/30"
                        }`}
                      >
                        {asset.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-[11px] font-mono text-neutral-400">
                      <div>
                        <span className="text-neutral-500 text-[9px] block">CANTIDAD:</span>
                        <strong className="text-white">
                          {asset.quantity.toLocaleString()} {asset.unit}
                        </strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[9px] block">VALORACIÓN TOTAL:</span>
                        <strong className="text-emerald-400">
                          ${asset.totalValuationUsd.toLocaleString()} USD
                        </strong>
                      </div>
                      <div>
                        <span className="text-neutral-500 text-[9px] block">TAG RFID:</span>
                        <span className="text-cyan-300 text-[10px]">{asset.rfidTag}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-neutral-500 font-mono border-t border-white/5 pt-1.5">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-neutral-400" />
                        <span>{asset.location}</span>
                      </span>
                      <span>DIAN ID: {asset.dianTaxId}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Selected Asset Inspector & Movement Trail (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {selectedAsset ? (
            <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                    Ficha Técnica del Activo
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-cyan-300 bg-neutral-900 px-2 py-0.5 rounded border border-cyan-400/40">
                  {selectedAsset.id}
                </span>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Custodio Responsable:</span>
                  <span className="text-white font-bold">{selectedAsset.custodian}</span>
                  <span className="text-[10px] text-neutral-400">Serial Fabricante: {selectedAsset.serialNumber}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-2.5 rounded bg-neutral-950 border border-white/10">
                    <span className="text-[9px] text-neutral-500 block">COSTO UNITARIO:</span>
                    <span className="text-sm font-bold text-white font-mono">
                      ${selectedAsset.unitCostUsd.toLocaleString()} USD
                    </span>
                  </div>
                  <div className="p-2.5 rounded bg-neutral-950 border border-white/10">
                    <span className="text-[9px] text-neutral-500 block">DEPRECIACIÓN ANUAL:</span>
                    <span className="text-sm font-bold text-amber-300 font-mono">
                      {selectedAsset.depreciationRatePctYear}% / año
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex flex-col gap-1">
                  <span className="text-[10px] text-neutral-500 uppercase tracking-wider">Coordenadas PostGIS (EPSG:4326):</span>
                  <span className="text-cyan-300 text-[11px]">
                    Lat {selectedAsset.postGisCoords.lat.toFixed(4)}, Lon {selectedAsset.postGisCoords.lng.toFixed(4)}, Alt {selectedAsset.postGisCoords.elev}m
                  </span>
                </div>

                <div className="p-3 rounded bg-neutral-950 border border-white/10 flex items-center justify-between">
                  <span className="text-neutral-400 text-xs">Cumplimiento DIAN:</span>
                  <span className="px-2 py-0.5 rounded bg-neutral-900 text-emerald-400 border border-emerald-500/40 text-[10px] font-bold">
                    ANEXO 1.8 ACTIVO FIJO
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-neutral-500 font-mono bg-black rounded border border-white/10">
              Seleccione un activo para inspeccionar detalles.
            </div>
          )}

          {/* Recent Stock Movement Log */}
          <div className="p-5 rounded bg-black border border-white/10 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-bold text-white uppercase font-mono tracking-wider">
                  Historial de Movimientos & Cadena de Custodia
                </h3>
              </div>
              <span className="text-[10px] font-mono text-neutral-400">
                {stockMovements.length} REGISTROS
              </span>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {stockMovements.map((mov) => (
                <div
                  key={mov.id}
                  className="p-2.5 rounded bg-neutral-950 border border-white/5 flex flex-col gap-1 text-xs font-mono"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white text-[11px] flex items-center gap-1.5">
                      {mov.movementType === "INBOUND" ? (
                        <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <ArrowUpRight className="w-3 h-3 text-amber-400" />
                      )}
                      <span>{mov.movementType}: {mov.quantity} unids</span>
                    </span>
                    <span className="text-[9px] text-neutral-500">
                      {new Date(mov.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="text-[10px] text-neutral-400 truncate">
                    <span>De: {mov.originLocation} → {mov.targetLocation}</span>
                  </div>

                  {mov.cufeReference && (
                    <div className="text-[9px] text-cyan-400/80 truncate">
                      CUFE: {mov.cufeReference}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modal: New Stock Movement */}
      {showMovementModal && selectedAsset && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-neutral-950 border border-white/10 rounded p-5 shadow-2xl flex flex-col gap-4 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Truck className="w-4 h-4 text-cyan-400" />
                <span>Despacho / Movimiento de Activo</span>
              </h3>
              <button
                onClick={() => setShowMovementModal(false)}
                className="text-neutral-500 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRegisterMovement} className="space-y-3">
              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Activo Seleccionado:</label>
                <div className="p-2 rounded bg-black border border-white/10 text-white font-bold">
                  {selectedAsset.name} ({selectedAsset.sku})
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Tipo de Movimiento:</label>
                <select
                  value={movementType}
                  onChange={(e) => setMovementType(e.target.value as any)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="OUTBOUND">OUTBOUND (Despacho / Venta)</option>
                  <option value="INBOUND">INBOUND (Recepción / Producción)</option>
                  <option value="TRANSFER">TRANSFER (Traslado entre Sedes)</option>
                </select>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Cantidad ({selectedAsset.unit}):</label>
                <input
                  type="number"
                  min="1"
                  max={selectedAsset.quantity * 2}
                  value={movementQty}
                  onChange={(e) => setMovementQty(parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Ubicación de Origen:</label>
                <input
                  type="text"
                  value={movementOrigin}
                  onChange={(e) => setMovementOrigin(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Ubicación de Destino:</label>
                <input
                  type="text"
                  value={movementTarget}
                  onChange={(e) => setMovementTarget(e.target.value)}
                  placeholder="Ej: Terminal Marítimo de Exportación / Buque Antártico"
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowMovementModal(false)}
                  className="px-3 py-1.5 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer"
                >
                  {isSubmitting ? "Emitiendo CUFE..." : "Firmar & Registrar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Register New Asset */}
      {showAssetModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-neutral-950 border border-white/10 rounded p-5 shadow-2xl flex flex-col gap-4 font-mono text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Boxes className="w-4 h-4 text-cyan-400" />
                <span>Registrar Nuevo Activo en Cadena de Custodia</span>
              </h3>
              <button
                onClick={() => setShowAssetModal(false)}
                className="text-neutral-500 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAsset} className="space-y-3">
              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Nombre del Activo / Lote:</label>
                <input
                  type="text"
                  required
                  value={newAssetName}
                  onChange={(e) => setNewAssetName(e.target.value)}
                  placeholder="Ej: Lote de Titanio Estratificado Antártico Grado 1"
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Código SKU:</label>
                  <input
                    type="text"
                    required
                    value={newAssetSku}
                    onChange={(e) => setNewAssetSku(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Categoría:</label>
                  <select
                    value={newAssetCategory}
                    onChange={(e) => setNewAssetCategory(e.target.value as any)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="HEAVY_MINING_MACHINERY">Maquinaria Pesada</option>
                    <option value="SPECTRAL_SENSOR_RIG">Torre de Sensores</option>
                    <option value="REFINED_LITHIUM_STOCK">Salmuera de Litio</option>
                    <option value="RARE_EARTH_INGOT">Tierras Raras</option>
                    <option value="POLAR_EXPLORATION_VEHICLE">Vehículo Polar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Cantidad:</label>
                  <input
                    type="number"
                    min="1"
                    value={newAssetQty}
                    onChange={(e) => setNewAssetQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Unidad:</label>
                  <input
                    type="text"
                    value={newAssetUnit}
                    onChange={(e) => setNewAssetUnit(e.target.value)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Costo Unitario ($USD):</label>
                  <input
                    type="number"
                    min="1"
                    value={newAssetCost}
                    onChange={(e) => setNewAssetCost(parseFloat(e.target.value) || 1)}
                    className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-neutral-400 block mb-1 uppercase tracking-wider text-[10px]">Ubicación de Almacén / Sede:</label>
                <input
                  type="text"
                  value={newAssetLocation}
                  onChange={(e) => setNewAssetLocation(e.target.value)}
                  className="w-full px-3 py-1.5 rounded bg-black border border-white/10 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAssetModal(false)}
                  className="px-3 py-1.5 rounded bg-neutral-900 text-neutral-400 hover:text-white border border-white/10 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-neutral-900 hover:bg-cyan-950/60 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.2)] cursor-pointer"
                >
                  Registrar en Base PostGIS
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
