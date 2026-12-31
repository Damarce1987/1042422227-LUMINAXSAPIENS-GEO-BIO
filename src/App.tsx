import React, { useState, useEffect } from "react";
import { HeaderNav, NavTab } from "./components/HeaderNav";
import { GeoSpatialTectonicView } from "./components/GeoSpatialTectonicView";
import { EMResonanceView } from "./components/EMResonanceView";
import { SapiensCognitiveView } from "./components/SapiensCognitiveView";
import { DistributedEventBusView } from "./components/DistributedEventBusView";
import { BiometricKeyringView } from "./components/BiometricKeyringView";
import { RoadmapMilestonesView } from "./components/RoadmapMilestonesView";
import { SapiensCopilotDrawer } from "./components/SapiensCopilotDrawer";
import { InventoryAssetView } from "./components/InventoryAssetView";
import { DianComplianceView } from "./components/DianComplianceView";
import { AntarcticaOracleView } from "./components/AntarcticaOracleView";
import { RulesEngineView } from "./components/RulesEngineView";
import { DynamicFormsView } from "./components/DynamicFormsView";
import { LuminaXManualGremio } from "./components/LuminaXManualGremio";
import { LuminaQuantumNexusView } from "./components/LuminaQuantumNexusView";
import { SapiensProjectManagementView } from "./components/SapiensProjectManagementView";
import { RwaInstitutionalAgentsView } from "./components/RwaInstitutionalAgentsView";
import { LuminaOraclesGuaranteesView } from "./components/LuminaOraclesGuaranteesView";
import { VidaQuantumLabsView } from "./components/VidaQuantumLabsView";
import { RefineryWellheadRawMaterialsView } from "./components/RefineryWellheadRawMaterialsView";
import { ConfidentialComputingTeeView } from "./components/ConfidentialComputingTeeView";
import { GovernanceOperationsOsView } from "./components/GovernanceOperationsOsView";
import { LuminaOfSolLegacyView } from "./components/LuminaOfSolLegacyView";
import { NexusRwaInfrastructureView } from "./components/NexusRwaInfrastructureView";
import { LuminaExpansionGuardView } from "./components/LuminaExpansionGuardView";
import { LuminaSovereignIntelligenceView } from "./components/LuminaSovereignIntelligenceView";
import { QuantumPolicyComplianceView } from "./components/QuantumPolicyComplianceView";

import {
  INITIAL_SENSOR_NODES,
  INITIAL_FAULTS,
  INITIAL_MINERAL_DEPOSITS,
  INITIAL_BIOMETRIC_PROFILE,
} from "./data/sovereignData";

import {
  INITIAL_ASSETS,
  INITIAL_STOCK_MOVEMENTS,
  INITIAL_DIAN_INVOICES,
  INITIAL_ANTARCTIC_SECTORS,
  INITIAL_BUSINESS_RULES,
  INVESTIGATION_FORM_SCHEMAS,
  ENTERPRISE_ROADMAP_MILESTONES,
  INITIAL_AUDIT_LOGS,
} from "./data/enterpriseData";

import {
  SensorNode,
  TectonicFault,
  MineralDeposit,
  EventBusPacket,
  BiometricProfile,
  AuditLogEntry,
  RoadmapMilestone,
  PostGISCoordinate,
  AssetItem,
  StockMovement,
  DianInvoice,
  AntarcticSector,
  BusinessRule,
  InvestigationFormSchema,
} from "./types";

export default function App() {
  const [currentTab, setCurrentTab] = useState<NavTab>("quantum_nexus");
  const [sensorNodes, setSensorNodes] = useState<SensorNode[]>(INITIAL_SENSOR_NODES);
  const [faults, setFaults] = useState<TectonicFault[]>(INITIAL_FAULTS);
  const [mineralDeposits, setMineralDeposits] = useState<MineralDeposit[]>(INITIAL_MINERAL_DEPOSITS);
  const [milestones, setMilestones] = useState<RoadmapMilestone[]>(ENTERPRISE_ROADMAP_MILESTONES);
  const [isCopilotOpen, setIsCopilotOpen] = useState<boolean>(false);

  useEffect(() => {
    const handleNavEvent = (e: any) => {
      if (e.detail) {
        setCurrentTab(e.detail as NavTab);
      }
    };
    window.addEventListener("navigate-tab", handleNavEvent);
    return () => window.removeEventListener("navigate-tab", handleNavEvent);
  }, []);

  // Enterprise State Management
  const [assets, setAssets] = useState<AssetItem[]>(INITIAL_ASSETS);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>(INITIAL_STOCK_MOVEMENTS);
  const [dianInvoices, setDianInvoices] = useState<DianInvoice[]>(INITIAL_DIAN_INVOICES);
  const [antarcticSectors, setAntarcticSectors] = useState<AntarcticSector[]>(INITIAL_ANTARCTIC_SECTORS);
  const [businessRules, setBusinessRules] = useState<BusinessRule[]>(INITIAL_BUSINESS_RULES);
  const [formSchemas, setFormSchemas] = useState<InvestigationFormSchema[]>(INVESTIGATION_FORM_SCHEMAS);

  // Hexagonal Event Bus Packets state
  const [events, setEvents] = useState<EventBusPacket[]>([
    {
      id: "evt-001",
      topic: "dian.compliance.cufe_issued",
      sourceNode: "NEXUS-DIAN-CORE",
      timestamp: Date.now() - 15000,
      latencyMs: 2.14,
      payload: { docNumber: "SETP-990001842", cufeHash: "e58fa29810a...", amountUsd: 1776000 },
    },
    {
      id: "evt-002",
      topic: "antarctica.oracle.subglacial_reading",
      sourceNode: "ORACLE-ANTARCTICA-SAPIENS",
      timestamp: Date.now() - 9000,
      latencyMs: 3.42,
      payload: { sector: "QML-NOR-01", iceThicknessM: 1920, mineral: "Titanio/Platino" },
    },
    {
      id: "evt-003",
      topic: "inventory.stock.transfer",
      sourceNode: "NEXUS-ASSET-CORE",
      timestamp: Date.now() - 3500,
      latencyMs: 1.88,
      payload: { sku: "MAT-LITH-99", qty: 250, custodian: "Dra. Elena Vasconcelos" },
    },
  ]);

  // Biometric Profile with localStorage persistence
  const [biometricProfile, setBiometricProfile] = useState<BiometricProfile>(() => {
    try {
      const saved = localStorage.getItem("luminax_biometric_profile");
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_BIOMETRIC_PROFILE;
  });

  // Audit Logs with localStorage persistence
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem("luminax_audit_logs");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return INITIAL_AUDIT_LOGS;
  });

  // Context passed when transferring from Map/Resonance into Sapiens AI View
  const [activeCognitiveContext, setActiveCognitiveContext] = useState<{
    regionName: string;
    coords: PostGISCoordinate;
    tectonicData: any;
    geomagneticData: any;
    mineralHypothesis: string;
  }>({
    regionName: "Antártida // Dufek Intrusion & Salar de Atacama",
    coords: { lat: -82.5, lng: -52.0, elev: 1400 },
    tectonicData: { freq: 4.8, magnitude: 1.2, strain: 8.5, latency: 4.1 },
    geomagneticData: { emFreq: 64.2, conductivity: 1.45 },
    mineralHypothesis: "Titanio, Vanadio y Tierras Raras Sub-Glaciares",
  });

  // Save biometric profile to localStorage
  const handleUpdateProfile = (updated: BiometricProfile) => {
    setBiometricProfile(updated);
    try {
      localStorage.setItem("luminax_biometric_profile", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Add audit log entry
  const handleAddAuditLog = (action: string) => {
    const newLog: AuditLogEntry = {
      id: `log-${Date.now().toString(36)}`,
      timestamp: Date.now(),
      action,
      operator: biometricProfile.operatorName,
      signatureHash:
        "0x" +
        Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""),
      status: "CONFIRMED",
    };

    const updated = [newLog, ...auditLogs];
    setAuditLogs(updated);
    try {
      localStorage.setItem("luminax_audit_logs", JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Publish event to bus & backend
  const handlePublishEvent = async (topic: string, sourceNode: string, payload: any) => {
    const latencyMs = Number((Math.random() * 3.2 + 1.2).toFixed(2));
    const newEvent: EventBusPacket = {
      id: `evt-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
      topic,
      sourceNode,
      timestamp: Date.now(),
      latencyMs,
      payload,
    };

    setEvents((prev) => [newEvent, ...prev]);

    // Send to backend endpoint
    try {
      await fetch("/api/eventbus/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, sourceNode, payload }),
      });
    } catch {
      // Local state preserved
    }
  };

  // Inventory actions
  const handleAddStockMovement = (movement: Omit<StockMovement, "id" | "timestamp">) => {
    const newMov: StockMovement = {
      ...movement,
      id: `MOV-2026-${Date.now().toString(36).toUpperCase()}`,
      timestamp: Date.now(),
    };
    setStockMovements((prev) => [newMov, ...prev]);

    // Update asset quantity
    setAssets((prev) =>
      prev.map((a) => {
        if (a.id === movement.assetId) {
          const delta = movement.movementType === "INBOUND" ? movement.quantity : -movement.quantity;
          const newQty = Math.max(0, a.quantity + delta);
          return {
            ...a,
            quantity: newQty,
            totalValuationUsd: newQty * a.unitCostUsd,
          };
        }
        return a;
      })
    );
  };

  const handleAddNewAsset = (asset: AssetItem) => {
    setAssets((prev) => [asset, ...prev]);
  };

  // DIAN Actions
  const handleAddNewInvoice = (invoice: DianInvoice) => {
    setDianInvoices((prev) => [invoice, ...prev]);
  };

  // Rules Actions
  const handleToggleRule = (ruleId: string) => {
    setBusinessRules((prev) =>
      prev.map((r) => (r.id === ruleId ? { ...r, isActive: !r.isActive } : r))
    );
  };

  const handleAddNewRule = (rule: BusinessRule) => {
    setBusinessRules((prev) => [rule, ...prev]);
  };

  // Update milestone progress
  const handleUpdateMilestoneProgress = (id: number, newProgress: number) => {
    setMilestones((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              progressPct: newProgress,
              status: newProgress === 100 ? "COMPLETED" : newProgress > 0 ? "IN_PROGRESS" : "PLANNED",
            }
          : m
      )
    );
  };

  // Transfer from map/oracle to Sapiens cognitive view
  const handleTriggerAnalysisFromMap = (context: {
    regionName: string;
    coords: PostGISCoordinate;
    tectonicData: any;
    geomagneticData: any;
    mineralHypothesis: string;
  }) => {
    setActiveCognitiveContext(context);
    setCurrentTab("sapiens");
  };

  // Transfer from EM Resonance to Sapiens cognitive view
  const handleAnalyzeFromResonance = (
    mineralName: string,
    frequencyKHz: number,
    conductivity: number
  ) => {
    setActiveCognitiveContext({
      regionName: `Zona de Resonancia: ${mineralName}`,
      coords: { lat: -23.6521, lng: -68.214, elev: 2350 },
      tectonicData: { freq: 7.83, magnitude: 1.8, strain: 14.2, latency: 3.8 },
      geomagneticData: { emFreq: frequencyKHz, conductivity },
      mineralHypothesis: `${mineralName} (Frecuencia ${frequencyKHz} kHz, Conductividad ${conductivity} S/m)`,
    });
    setCurrentTab("sapiens");
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E4E4E4] flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Global Navigation Header */}
      <HeaderNav
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        biometricProfile={biometricProfile}
        onOpenCopilot={() => setIsCopilotOpen(true)}
        onlineNodeCount={sensorNodes.filter((n) => n.status === "ONLINE").length}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-8">
        {currentTab === "inventory" && (
          <InventoryAssetView
            assets={assets}
            stockMovements={stockMovements}
            onAddMovement={handleAddStockMovement}
            onAddNewAsset={handleAddNewAsset}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "dian" && (
          <DianComplianceView
            invoices={dianInvoices}
            onAddNewInvoice={handleAddNewInvoice}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "antarctica" && (
          <AntarcticaOracleView
            sectors={antarcticSectors}
            onPublishEvent={handlePublishEvent}
            onTransferToSapiens={handleTriggerAnalysisFromMap}
          />
        )}

        {currentTab === "rules" && (
          <RulesEngineView
            rules={businessRules}
            onToggleRule={handleToggleRule}
            onAddNewRule={handleAddNewRule}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "forms" && (
          <DynamicFormsView
            schemas={formSchemas}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "geospatial" && (
          <GeoSpatialTectonicView
            sensorNodes={sensorNodes}
            faults={faults}
            mineralDeposits={mineralDeposits}
            onTriggerAnalysis={handleTriggerAnalysisFromMap}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "resonance" && (
          <EMResonanceView onAnalyzeWithSapiens={handleAnalyzeFromResonance} />
        )}

        {currentTab === "sapiens" && (
          <SapiensCognitiveView initialContext={activeCognitiveContext} />
        )}

        {currentTab === "eventbus" && (
          <DistributedEventBusView
            events={events}
            onPublishEvent={handlePublishEvent}
          />
        )}

        {currentTab === "biometrics" && (
          <BiometricKeyringView
            profile={biometricProfile}
            onUpdateProfile={handleUpdateProfile}
            auditLogs={auditLogs}
            onAddAuditLog={handleAddAuditLog}
          />
        )}

        {currentTab === "roadmap" && (
          <RoadmapMilestonesView
            milestones={milestones}
            onUpdateMilestoneProgress={handleUpdateMilestoneProgress}
          />
        )}

        {currentTab === "manual_gremio" && (
          <LuminaXManualGremio />
        )}

        {currentTab === "quantum_nexus" && (
          <LuminaQuantumNexusView
            onOpenQuantumCompliance={() => setCurrentTab("quantum_compliance")}
          />
        )}

        {currentTab === "sapiens_projects" && (
          <SapiensProjectManagementView />
        )}

        {currentTab === "rwa_agents" && (
          <RwaInstitutionalAgentsView />
        )}

        {currentTab === "lumina_oracles" && (
          <LuminaOraclesGuaranteesView />
        )}

        {currentTab === "vida_quantum_labs" && (
          <VidaQuantumLabsView
            onOpenQuantumCompliance={() => setCurrentTab("quantum_compliance")}
          />
        )}

        {currentTab === "refinery_wellhead" && (
          <RefineryWellheadRawMaterialsView />
        )}

        {currentTab === "confidential_computing" && (
          <ConfidentialComputingTeeView />
        )}

        {currentTab === "governance_os" && (
          <GovernanceOperationsOsView />
        )}

        {currentTab === "lumina_legacy" && (
          <LuminaOfSolLegacyView />
        )}

        {currentTab === "nexus_rwa_infra" && (
          <NexusRwaInfrastructureView />
        )}

        {currentTab === "expansion_guard" && (
          <LuminaExpansionGuardView />
        )}

        {currentTab === "sovereign_ict" && (
          <LuminaSovereignIntelligenceView />
        )}

        {currentTab === "quantum_compliance" && (
          <QuantumPolicyComplianceView
            onNavigateTab={(tab) => setCurrentTab(tab)}
          />
        )}
      </main>

      {/* Sophisticated Dark Global Footer */}
      <footer className="h-10 bg-black border-t border-white/10 flex flex-wrap items-center justify-between px-6 text-[9px] uppercase tracking-[0.2em] text-neutral-500 font-mono">
        <div>Luminax Nexus Core Enterprise // Malla de Microservicios // Keycloak OIDC // DIAN UBL 2.1</div>
        <div className="flex items-center gap-6">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]"></span>
            PostgreSQL+PostGIS: ONLINE
          </span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_6px_#22d3ee]"></span>
            DIAN VPFE SHA-384: CONECTADO
          </span>
        </div>
      </footer>

      {/* Floating AI Copilot Drawer */}
      <SapiensCopilotDrawer
        isOpen={isCopilotOpen}
        onClose={() => setIsCopilotOpen(false)}
        systemContext={{
          activeTab: currentTab,
          biometricOperator: biometricProfile.operatorName,
          totalNodes: sensorNodes.length,
          lastTectonicLatency: "2.14ms",
        }}
      />
    </div>
  );
}
