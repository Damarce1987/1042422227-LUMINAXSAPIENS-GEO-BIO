import React, { useState, useEffect } from "react";
import {
  Wifi,
  WifiOff,
  Radio,
  Server,
  Cpu,
  Layers,
  Database,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Activity,
  HardDrive,
  RefreshCw,
  Send,
  Sliders,
  Sparkles,
  ArrowRight,
  Globe,
  Terminal,
  Clock,
  Zap,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface OfflineResilienceSkidViewProps {
  onNotify?: (msg: string) => void;
}

export const OfflineResilienceSkidView: React.FC<OfflineResilienceSkidViewProps> = () => {
  // Connection Simulation State
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [offlineHours, setOfflineHours] = useState<number>(0);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [bufferedInvoicesCount, setBufferedInvoicesCount] = useState<number>(0);
  const [bufferedTelemetryRecords, setBufferedTelemetryRecords] = useState<number>(0);
  const [satelliteBackupActive, setSatelliteBackupActive] = useState<boolean>(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  // Live Technical Metrics of the Skid EPF
  const [skidCouplingHours, setSkidCouplingHours] = useState<number>(44); // < 48 hours target
  const [flangeStandard, setFlangeStandard] = useState<string>("ANSI/ASME B16.5 Clase 300");
  const [deltaT, setDeltaT] = useState<number>(0.014); // < 0.02 K limit
  const [flowBpd, setFlowBpd] = useState<number>(5120);
  const [apiOutput, setApiOutput] = useState<number>(32.4);

  // Simulate buffer accumulation when offline
  useEffect(() => {
    let interval: any = null;
    if (!isOnline) {
      interval = setInterval(() => {
        setOfflineHours((prev) => prev + 1);
        setBufferedInvoicesCount((prev) => prev + 1);
        setBufferedTelemetryRecords((prev) => prev + 3600); // 3600 readings per hour
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [isOnline]);

  const handleToggleOnline = () => {
    if (isOnline) {
      // Go Offline
      setIsOnline(false);
      setSatelliteBackupActive(true);
      playResonanceTone(320, 150);
    } else {
      // Reconnect & Auto-sync
      handleReconnectAndSync();
    }
  };

  const handleReconnectAndSync = () => {
    setIsSyncing(true);
    playResonanceTone(580, 100);

    setTimeout(() => {
      setIsOnline(true);
      setSatelliteBackupActive(false);
      setIsSyncing(false);
      setSyncSuccessMsg(
        `Sincronización exitosa: ${bufferedInvoicesCount} facturas DIAN reportadas con CUFE confirmado y ${bufferedTelemetryRecords.toLocaleString()} registros de telemetría transmitidos.`
      );
      setBufferedInvoicesCount(0);
      setBufferedTelemetryRecords(0);
      setOfflineHours(0);
      playResonanceTone(880, 200);

      setTimeout(() => {
        setSyncSuccessMsg(null);
      }, 5000);
    }, 1800);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-950/60 via-black to-cyan-950/40 border border-purple-500/30 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded bg-purple-950 border border-purple-400/40 text-[10px] font-mono text-purple-300 font-bold uppercase tracking-wider">
                LUMINAX NEXUS CORE ENTERPRISE CLOUD
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-400/30 text-[10px] font-mono text-cyan-300">
                RESILIENCIA OFFLINE 24/7 (PLC/RTU)
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-wide font-mono flex items-center gap-2">
              <Radio className="w-5 h-5 text-cyan-400" />
              Acople Skid EPF 48h, Plataforma Soberana & Resiliencia Fuera de Línea
            </h2>
            <p className="text-xs text-neutral-300 max-w-2xl mt-1 leading-relaxed">
              Infraestructura física y digital con autonomía operativa total. LuminaX Nexus Core es una
              nube privada distribuida (no es ninguna herramienta genérica pública). Los autómatas PLC/RTU
              en cada Skid operan con almacenamiento local de 90 días ante caídas de enlace y sincronización
              automática prioritaria al reconectar.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-mono text-xs font-bold transition shadow-lg cursor-pointer ${
                isOnline
                  ? "bg-rose-950/80 hover:bg-rose-900 text-rose-300 border border-rose-500/40"
                  : "bg-emerald-500 hover:bg-emerald-400 text-black shadow-[0_0_15px_rgba(52,211,153,0.4)]"
              }`}
            >
              {isOnline ? (
                <>
                  <WifiOff className="w-4 h-4 text-rose-400" />
                  Simular Falla de Internet (Modo Autónomo)
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4" />
                  Restablecer Enlace & Sincronizar en Cola
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Sync Success Notification */}
      {syncSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-400/50 text-emerald-200 font-mono text-xs flex items-center gap-3 animate-fade-in shadow-[0_0_20px_rgba(52,211,153,0.2)]">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Network & Autonomy Status Card */}
      <div className="bg-black/80 border border-white/10 rounded-2xl p-5 space-y-4 font-mono text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-4 h-4 rounded-full ${
                isOnline
                  ? "bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]"
                  : "bg-amber-400 animate-ping shadow-[0_0_10px_#f59e0b]"
              }`}
            />
            <div>
              <div className="text-white font-bold text-sm">
                ESTADO DE RED: {isOnline ? "CONECTADO A LUMINAX ENTERPRISE CLOUD" : "MODO AUTÓNOMO FUERA DE LÍNEA"}
              </div>
              <div className="text-[11px] text-neutral-400 mt-0.5">
                {isOnline
                  ? "Enlace dual activo: Primario Satelital VSAT (Banda Ka) + Secundario Celular 4G/5G"
                  : `Operando bajo PLC/RTU local autónomo. Acumuladas ${offlineHours} horas fuera de línea sin interrupción física.`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <div className="bg-neutral-950 px-3 py-1.5 rounded-lg border border-white/10">
              <span className="text-neutral-500 mr-2">BUFFER FACTURAS:</span>
              <strong className={bufferedInvoicesCount > 0 ? "text-amber-400" : "text-emerald-400"}>
                {bufferedInvoicesCount} EN COLA LOCAL
              </strong>
            </div>

            <div className="bg-neutral-950 px-3 py-1.5 rounded-lg border border-white/10">
              <span className="text-neutral-500 mr-2">LOGS TELEMETRÍA:</span>
              <strong className="text-cyan-400">
                {bufferedTelemetryRecords.toLocaleString()} LECTURAS
              </strong>
            </div>
          </div>
        </div>

        {/* 3 Architecture Layers Explanation */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
          {/* Layer 1: Terminal */}
          <div className="bg-neutral-950/80 border border-cyan-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-cyan-300 font-bold">
              <span className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                1. Su Computadora / Terminal
              </span>
              <span className="text-[10px] bg-cyan-950 px-2 py-0.5 rounded border border-cyan-400/30">
                SUPERVISIÓN
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Punto de acceso seguro HTTPS con autenticación biométrica y MFA. Aquí usted supervisa la
              operación global, autoriza decisiones soberanas de Nivel 4 y visualiza las minutas y estados contables.
            </p>
          </div>

          {/* Layer 2: LuminaX Enterprise Cloud */}
          <div className="bg-neutral-950/80 border border-purple-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-purple-300 font-bold">
              <span className="flex items-center gap-2">
                <Server className="w-4 h-4 text-purple-400" />
                2. Mi Nébula / LuminaX Core
              </span>
              <span className="text-[10px] bg-purple-950 px-2 py-0.5 rounded border border-purple-400/30">
                NUBE PRIVADA
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Capa de nube privada distribuida y orquestación cuántico-híbrida (no es Google Estudios).
              Aloja la base vectorial Qdrant para ecos de pensamiento, PostgreSQL para auditoría ética y el
              motor de validación fiscal UBL 2.1.
            </p>
          </div>

          {/* Layer 3: Field Operating Agents */}
          <div className="bg-neutral-950/80 border border-emerald-500/30 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-emerald-300 font-bold">
              <span className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                3. Agentes Operativos en Campo
              </span>
              <span className="text-[10px] bg-emerald-950 px-2 py-0.5 rounded border border-emerald-400/30">
                PLC/RTU FÍSICO
              </span>
            </div>
            <p className="text-[11px] text-neutral-400 leading-relaxed">
              Autómatas programables industriales (Schneider / Allen-Bradley) montados en cada Skid EPF y la
              cuadrilla técnica de campo. Ejecutan la nanocatálisis, regulan la cavitación y garantizan que el
              acondicionamiento continúe 24/7 sin detenerse.
            </p>
          </div>
        </div>
      </div>

      {/* Skid EPF Physical Coupling 48h & In-Line Sensors Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 font-mono text-xs">
        {/* Left: 48h Coupling Technical Specs (6 cols) */}
        <div className="lg:col-span-6 bg-black/70 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Especificaciones de Acople Físico en Boca de Pozo (≤ 48 Horas)
              </h3>
            </div>
            <span className="text-cyan-400 font-bold">PLUG & PLAY</span>
          </div>

          <div className="space-y-3">
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Interconexión Hidráulica:</span>
                <span className="text-cyan-300">{flangeStandard}</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Acople mediante bridas universales sin necesidad de soldadura en caliente ni modificación de la
                línea de flujo del pozo.
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Bypass de Continuidad Operativa:</span>
                <span className="text-emerald-400 font-bold">VÁLVULA DE 3 VÍAS AUTOMATIZADA</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Permite conectar, aislar o desconectar el Skid EPF en caliente sin parar el bombeo del yacimiento,
                eliminando cualquier costo de pozo cerrado ($30k a $70k USD/día).
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Autonomía Energética Híbrida:</span>
                <span className="text-purple-300">TRIFÁSICA 480V + GENERADOR DE GAS DE POZO</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Se alimenta de la red del campo o aprovecha el gas asociado de venteo para generar su propia
                electricidad, con banco de respaldo solar fotovoltaico y baterías LiFePO4 de 48V.
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Tiempo de Puesta en Marcha Medido:</span>
                <span className="text-emerald-400 font-bold">{skidCouplingHours} HORAS EN SITIO</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Desde la llegada del patín en camión low-boy hasta el primer barril acondicionado a 32° API.
              </p>
            </div>
          </div>
        </div>

        {/* Right: In-Line Sensors & 24/7 Resilience Protocol (6 cols) */}
        <div className="lg:col-span-6 bg-black/70 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Sensores en Línea & Protocolo de Falla de Internet
              </h3>
            </div>
            <span className="text-emerald-400 font-bold">ISO 10993 GRADO V</span>
          </div>

          <div className="space-y-3">
            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Monitoreo Térmico Atérmico (Bioseguridad):</span>
                <span className="text-emerald-400 font-bold">ΔT = {deltaT.toFixed(3)} K (&lt; 0.02 K)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Termopares RTD PT100 Clase A verifican que la cavitación no genere calor destructivo ni afecte mantos
                acuíferos circundantes.
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Sensores de Calidad ASTM en Flujo:</span>
                <span className="text-cyan-300">CORIOLIS + VISCO + XRF AZUFRE</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Medición continua de densidad (ASTM D287), viscosidad cinemática (ASTM D445) y contenido de azufre
                (ASTM D4294) con trazabilidad inmutable.
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Capacidad del Data Logger Local:</span>
                <span className="text-purple-300 font-bold">HASTA 90 DÍAS CONTINUOS (ESTADO SÓLIDO)</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Memoria flash industrial con sistema de archivos tolerante a cortes intempestivos de energía (fail-safe).
                No se pierde un solo segundo de telemetría.
              </p>
            </div>

            <div className="bg-neutral-950 border border-white/5 p-3 rounded-xl space-y-1.5">
              <div className="flex justify-between text-neutral-300">
                <span className="font-bold">Alerta Satelital de Emergencia (SMS):</span>
                <span className="text-amber-300 font-bold">CANAL IRIDIUM DEDICADO</span>
              </div>
              <p className="text-[11px] text-neutral-400">
                En caso de detección de sobrepresión o anomalía física fuera de norma durante un corte de Internet,
                el PLC despacha un mensaje satelital directo a su terminal en menos de 10 segundos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
