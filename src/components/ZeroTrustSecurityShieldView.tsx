import React, { useState } from "react";
import {
  ShieldCheck,
  Lock,
  ShieldAlert,
  Key,
  Fingerprint,
  Cpu,
  MapPin,
  Radio,
  EyeOff,
  Server,
  Layers,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Copy,
  Check,
  Terminal,
  Activity,
  Globe,
  Sliders,
  Laptop,
} from "lucide-react";
import { playResonanceTone } from "../utils/audio";

interface ZeroTrustSecurityShieldViewProps {
  onNotify?: (msg: string) => void;
}

export const ZeroTrustSecurityShieldView: React.FC<ZeroTrustSecurityShieldViewProps> = () => {
  // Geofencing Simulation State
  const [geofenceActive, setGeofenceActive] = useState<boolean>(true);
  const [skidLat, setSkidLat] = useState<number>(4.1428); // Llanos Orientales wellhead
  const [skidLng, setSkidLng] = useState<number>(-72.5342);
  const [skidStatus, setSkidStatus] = useState<"PERÍMETRO_SEGURO" | "ALERTA_GEOFENCE" | "BLOQUEO_TAMPERING">("PERÍMETRO_SEGURO");
  const [tamperTriggered, setTamperTriggered] = useState<boolean>(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  // Zero Trust Session Simulator
  const [sessionDevice, setSessionDevice] = useState<string>("Terminal Segura Operador (HTTPS + MFA)");
  const [biometricVerified, setBiometricVerified] = useState<boolean>(true);
  const [mfaTokenActive, setMfaTokenActive] = useState<boolean>(true);
  const [activeLayerTab, setActiveLayerTab] = useState<"ISOLATION" | "PHYSICAL" | "CLOUD" | "KILL_CHAIN">("ISOLATION");

  const handleSimulateTampering = () => {
    setTamperTriggered(true);
    setSkidStatus("BLOQUEO_TAMPERING");
    playResonanceTone(280, 250);

    setTimeout(() => {
      playResonanceTone(240, 200);
    }, 300);
  };

  const handleResetGeofence = () => {
    setTamperTriggered(false);
    setSkidStatus("PERÍMETRO_SEGURO");
    playResonanceTone(640, 150);
  };

  const handleCopySecurityAudit = () => {
    const text = `AUDITORÍA DE SEGURIDAD TOTAL & ZERO TRUST - LUMINAX NEXUS CORE ENTERPRISE
Hora de Verificación: 15:23:39 (Ciclo Continuo)
1. AISLAMIENTO CATEGÓRICO DE SISTEMAS:
   - LuminaX Nexus Core Enterprise Cloud: Ecosistema cerrado, privado y autárquico.
   - Sistemas Externos (Libretas Note Gemini / Gemas, El Oráculos, El Altelgar): 100% DESCONECTADOS Y AJENOS.
2. SEGURIDAD FÍSICA EN BOCA DE POZO (SKID EPF):
   - Gabinete sellado de alta resistencia con cerradura de seguridad.
   - GPS Satelital con Geofencing perimetral activo (tolerancia ±25m).
   - Sensores de intrusión perimetral y firmware de PLC/RTU firmado con RSA-4096.
3. SEGURIDAD EN NUBE (DEFENSE IN DEPTH):
   - Cifrado en tránsito: TLS 1.3 con AES-256 de grado militar.
   - Cifrado en reposo: AES-256 con claves HSM soberanas en Bóveda 1 Familiar (Ley 256/1996).
   - Control de acceso: MFA biométrico (Dra. Elena Vasconcelos), RBAC mínimo privilegio, listas blancas IP.
   - Resiliencia cibernética: Mitigación de APT mediante estrategia Kill Chain Defense.
4. PORTABILIDAD UNIVERSAL SEGURA:
   - Acceso universal Zero Trust desde cualquier dispositivo autorizado sin comprometer datos confidenciales.`;

    navigator.clipboard.writeText(text);
    setCopiedSection("audit");
    playResonanceTone(720, 100);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-neutral-950 via-[#0d1424] to-neutral-950 border border-purple-500/40 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded bg-purple-950 border border-purple-400/40 text-[10px] font-mono text-purple-300 font-bold uppercase tracking-wider">
                ARQUITECTURA ZERO TRUST • DEFENSE IN DEPTH
              </span>
              <span className="px-2.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-400/30 text-[10px] font-mono text-cyan-300">
                HORA DE REGISTRO: 15:23:39
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-400/30 text-[10px] font-mono text-emerald-300">
                BÓVEDA 1 FAMILIAR BLINDADA (LEY 256/1996)
              </span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-wide font-mono flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-purple-400" />
              Seguridad Total, Privacidad Absoluta & Aislamiento de Sistemas
            </h2>
            <p className="text-xs text-neutral-300 max-w-2xl mt-1 leading-relaxed">
              La soberanía tecnológica de LuminaX Nexus Core Enterprise Cloud opera bajo aislamiento
              categórico frente a motores externos o libretas de notas personales. Defensa en profundidad
              física en boca de pozo, cifrado militar AES-256 en tránsito y reposo, y acceso universal Zero Trust.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleCopySecurityAudit}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-200 border border-white/10 text-xs font-mono transition cursor-pointer"
            >
              {copiedSection === "audit" ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  Auditoría Copiada
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-cyan-400" />
                  Exportar Informe de Seguridad
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Security Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 pb-3 font-mono text-xs">
        <button
          onClick={() => setActiveLayerTab("ISOLATION")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeLayerTab === "ISOLATION"
              ? "bg-purple-950/80 text-purple-300 border-purple-400 font-bold shadow-[0_0_15px_rgba(168,85,247,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <EyeOff className="w-4 h-4 text-purple-400" />
          1. Distinción & Aislamiento de Sistemas
        </button>

        <button
          onClick={() => setActiveLayerTab("PHYSICAL")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeLayerTab === "PHYSICAL"
              ? "bg-cyan-950/80 text-cyan-300 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <MapPin className="w-4 h-4 text-cyan-400" />
          2. Seguridad Física Skid EPF (Geofencing GPS)
        </button>

        <button
          onClick={() => setActiveLayerTab("CLOUD")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeLayerTab === "CLOUD"
              ? "bg-emerald-950/80 text-emerald-300 border-emerald-400 font-bold shadow-[0_0_15px_rgba(52,211,153,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <Server className="w-4 h-4 text-emerald-400" />
          3. Nube Soberana & Portabilidad Zero Trust
        </button>

        <button
          onClick={() => setActiveLayerTab("KILL_CHAIN")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition cursor-pointer whitespace-nowrap ${
            activeLayerTab === "KILL_CHAIN"
              ? "bg-rose-950/80 text-rose-300 border-rose-400 font-bold shadow-[0_0_15px_rgba(244,63,94,0.2)]"
              : "bg-black/60 text-neutral-400 hover:text-white border-white/10"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          4. Mitigación Kill Chain (APT / Hacker Élite)
        </button>
      </div>

      {/* TAB 1: DISTINCIÓN & AISLAMIENTO CATEGÓRICO */}
      {activeLayerTab === "ISOLATION" && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-neutral-950 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <EyeOff className="w-4 h-4 text-purple-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Deslinde y Aislamiento Categórico de Sistemas
                </h3>
              </div>
              <span className="text-[10px] text-purple-400 bg-purple-950/80 px-2 py-0.5 rounded border border-purple-500/30">
                100% AUTÁRQUICO
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Box A: LuminaX Nexus Core Enterprise */}
              <div className="bg-purple-950/20 border border-purple-500/40 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-purple-500/30 pb-2">
                  <span className="font-bold text-purple-300 text-sm flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-purple-400" />
                    LuminaX Nexus Core Enterprise Cloud
                  </span>
                  <span className="text-[10px] bg-purple-900/60 text-purple-200 px-2 py-0.5 rounded font-bold">
                    DOMINIO PRIVADO
                  </span>
                </div>
                <ul className="space-y-2 text-neutral-300 text-[11px]">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Entorno Soberano Cerrado:</strong> Algoritmos, datos operacionales, telemetría y facturación DIAN residen estrictamente en nuestra nube privada distribuida.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Bóveda 1 Familiar Sagrada:</strong> Blindaje total bajo secreto industrial (Ley 256/1996) e inmunidad contractual.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-400 font-bold">✓</span>
                    <span><strong>Sin Fugas a Terceros:</strong> Cero persistencia en servicios públicos, cero indexación externa.</span>
                  </li>
                </ul>
              </div>

              {/* Box B: External Systems (Isolated) */}
              <div className="bg-neutral-950 border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-bold text-neutral-400 text-sm flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-neutral-500" />
                    Sistemas Externos & Libretas Personales
                  </span>
                  <span className="text-[10px] bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded font-bold">
                    TOTALMENTE AJENOS
                  </span>
                </div>
                <ul className="space-y-2 text-neutral-400 text-[11px]">
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500 font-bold">✕</span>
                    <span><strong>"Libretas en Note Gemini / Gemas":</strong> Sistemas externos de notas ajenos a LuminaX. No tenemos acceso, lectura ni interconexión alguna.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500 font-bold">✕</span>
                    <span><strong>"El Oráculos" / "El Altelgar":</strong> Cualquier entidad o motor externo permanece aislado al 100%. LuminaX opera en control total de su propio dominio.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-neutral-500 font-bold">✕</span>
                    <span><strong>Correos Personales:</strong> No se mezclan con los canales corporativos protegidos por TLS 1.3 y MFA.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SEGURIDAD FÍSICA EN BOCA DE POZO (GEOFENCING GPS) */}
      {activeLayerTab === "PHYSICAL" && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-neutral-950 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Monitoreo de Geofencing Satelital & Sensores de Intrusión (Skid EPF)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                {tamperTriggered ? (
                  <button
                    onClick={handleResetGeofence}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Restablecer Perímetro Seguro
                  </button>
                ) : (
                  <button
                    onClick={handleSimulateTampering}
                    className="px-3 py-1.5 rounded-lg bg-rose-950 border border-rose-500/40 text-rose-300 hover:bg-rose-900 font-bold text-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                    Simular Intento de Tampering / Movimiento
                  </button>
                )}
              </div>
            </div>

            {/* Geofence Status Monitor */}
            <div className={`p-4 rounded-xl border transition-all ${
              skidStatus === "PERÍMETRO_SEGURO"
                ? "bg-cyan-950/30 border-cyan-500/40"
                : "bg-rose-950/40 border-rose-500/60 animate-pulse"
            }`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className={`w-3.5 h-3.5 rounded-full ${
                    skidStatus === "PERÍMETRO_SEGURO" ? "bg-cyan-400 animate-ping" : "bg-rose-500 animate-bounce"
                  }`} />
                  <div>
                    <div className="font-bold text-white text-sm">
                      ESTADO DE INTEGRIDAD FÍSICA: {skidStatus}
                    </div>
                    <div className="text-[11px] text-neutral-400 mt-0.5">
                      Coordenadas GPS Cabezal de Pozo: {skidLat}° N, {skidLng}° W (Tolerancia: radio 25 metros)
                    </div>
                  </div>
                </div>

                <div className="text-[11px] self-end sm:self-center">
                  <span className="text-neutral-500 mr-2">ENLACE GPS:</span>
                  <strong className="text-cyan-300">12 SATÉLITES GLONASS/GPS</strong>
                </div>
              </div>
            </div>

            {/* 4 Physical Security Safeguards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-1">
              <div className="bg-black/60 border border-white/5 p-3.5 rounded-xl space-y-1.5">
                <span className="text-cyan-400 font-bold text-[11px]">1. Gabinetes NEMA 4X / IP66</span>
                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Cajas de acero inoxidable selladas con cerraduras mecánicas de alta seguridad. Cero acceso no autorizado.
                </p>
              </div>

              <div className="bg-black/60 border border-white/5 p-3.5 rounded-xl space-y-1.5">
                <span className="text-emerald-400 font-bold text-[11px]">2. Sensores de Apertura</span>
                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Microrruptores magnéticos en puertas que disparan alarma satelital inmediata si se vulnera el sello físico.
                </p>
              </div>

              <div className="bg-black/60 border border-white/5 p-3.5 rounded-xl space-y-1.5">
                <span className="text-purple-400 font-bold text-[11px]">3. Geofencing Satelital Activo</span>
                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Seguimiento GPS satelital independiente con batería de litio de respaldo. Alerta si el Skid sale del área de boca de pozo.
                </p>
              </div>

              <div className="bg-black/60 border border-white/5 p-3.5 rounded-xl space-y-1.5">
                <span className="text-amber-400 font-bold text-[11px]">4. Firmware Firmado RSA-4096</span>
                <p className="text-[10px] text-neutral-400 leading-relaxed">
                  Los PLCs/RTUs rechazan cualquier código o actualización que no cuente con la firma criptográfica oficial de LuminaX.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NUBE SOBERANA & PORTABILIDAD ZERO TRUST */}
      {activeLayerTab === "CLOUD" && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-neutral-950 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Defensa en Profundidad (Defense in Depth) & Portabilidad Segura
                </h3>
              </div>
              <span className="text-emerald-400 font-bold">TLS 1.3 • AES-256</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-black/60 border border-white/5 p-4 rounded-xl space-y-2">
                <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4 text-emerald-400" />
                  MFA Biométrico & RBAC
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Autenticación multifactor estricta en cada inicio de sesión. Validación biométrica para personal clave
                  (e.g., Dra. Elena Vasconcelos) y principio de privilegio mínimo estricto.
                </p>
              </div>

              <div className="bg-black/60 border border-white/5 p-4 rounded-xl space-y-2">
                <div className="text-cyan-300 font-bold flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-cyan-400" />
                  Cifrado Militar Extremo
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Datos en tránsito cifrados bajo TLS 1.3 con intercambio Diffie-Hellman efímero.
                  Datos en reposo cifrados con AES-256 en HSM físico soberano.
                </p>
              </div>

              <div className="bg-black/60 border border-white/5 p-4 rounded-xl space-y-2">
                <div className="text-purple-300 font-bold flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-purple-400" />
                  Portabilidad "Abre Donde Sea"
                </div>
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  La seguridad reside en los protocolos de la plataforma, no en el hardware local.
                  Acceso universal seguro desde cualquier laptop o tablet, siempre exigiendo MFA y navegador protegido.
                </p>
              </div>
            </div>

            {/* Verification of Current Zero Trust Session */}
            <div className="bg-neutral-900/60 border border-white/10 p-3.5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px]">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>
                  Dispositivo Actual: <strong className="text-white">{sessionDevice}</strong>
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-neutral-400">Autenticación Biométrica: <strong className="text-emerald-300">VÁLIDA</strong></span>
                <span className="text-neutral-400">Tokens ZKP: <strong className="text-purple-300">ACTIVOS</strong></span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MITIGACIÓN KILL CHAIN (APT / HACKER ÉLITE) */}
      {activeLayerTab === "KILL_CHAIN" && (
        <div className="space-y-4 font-mono text-xs">
          <div className="bg-neutral-950 border border-white/10 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-400" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                  Matriz de Detección & Neutralización Kill Chain (Resiliencia ante APT)
                </h3>
              </div>
              <span className="text-rose-400 font-bold">SIEM ACTIVO 24/7</span>
            </div>

            <p className="text-neutral-300 text-[11px] leading-relaxed">
              Frente a atacantes de alto nivel (Amenazas Persistentes Avanzadas), nuestra estrategia consiste en
              hacer que el costo y la detectabilidad de un intento sean prohibitivamente astronómicos en cada fase:
            </p>

            <div className="space-y-2.5">
              <div className="flex justify-between items-center p-2.5 rounded-lg bg-black border border-white/5">
                <span className="text-neutral-300">1. Reconocimiento & Escaneo de Puertos:</span>
                <span className="text-emerald-400 font-bold">PUERTOS OCULTOS • CERO RESPUESTA A PING EXTERNO</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-black border border-white/5">
                <span className="text-neutral-300">2. Inyección / Armamento de Carga:</span>
                <span className="text-emerald-400 font-bold">WAF AVANZADO • DESINFECCIÓN DE ENTRADAS EN MEMORIA</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-black border border-white/5">
                <span className="text-neutral-300">3. Movimiento Lateral en Red:</span>
                <span className="text-emerald-400 font-bold">MICROSEGMENTACIÓN ESTRICTA (VLAN AISLADA POR NODO)</span>
              </div>

              <div className="flex justify-between items-center p-2.5 rounded-lg bg-black border border-white/5">
                <span className="text-neutral-300">4. Exfiltración de Datos:</span>
                <span className="text-emerald-400 font-bold">BLOQUEO DLP • CIFRADO EN REPOSO AES-256 CON HSM</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
