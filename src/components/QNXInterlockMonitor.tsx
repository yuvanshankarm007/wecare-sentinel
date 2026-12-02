import { useState, useEffect } from 'react';
import { 
  Cpu, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Radio, 
  Zap, 
  RotateCcw, 
  Activity, 
  Unplug,
  Clock,
  Terminal
} from 'lucide-react';
import type { QNXTelemetry } from '../types/clinical';
import { 
  fetchQNXTelemetry, 
  tripQNXEstop, 
  resetQNXInterlock, 
  severQNXNetwork 
} from '../services/apiClient';

interface QNXInterlockMonitorProps {
  hasCriticalConflict?: boolean;
  criticalConflictTitle?: string;
}

export function QNXInterlockMonitor({ 
  hasCriticalConflict, 
  criticalConflictTitle 
}: QNXInterlockMonitorProps) {
  const [telemetry, setTelemetry] = useState<QNXTelemetry | null>(null);
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [logMessages, setLogMessages] = useState<string[]>([
    '[INIT] QNX SDP 8.0 Neutrino Microkernel target attached.',
    '[SYS] Resource Manager registered at /dev/infusion_pump.',
    '[PULSE] Channel created (chid=1). 50ms timer pulse active.'
  ]);

  const addLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setLogMessages(prev => [`[${time}] ${msg}`, ...prev.slice(0, 8)]);
  };

  // Poll telemetry every 1.5s
  useEffect(() => {
    let isMounted = true;
    const poll = async () => {
      const data = await fetchQNXTelemetry();
      if (isMounted) setTelemetry(data);
    };
    poll();
    const interval = setInterval(poll, 1500);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Automatic trip if critical conflict is active and not already tripped
  useEffect(() => {
    if (hasCriticalConflict && telemetry && telemetry.status === 'DISPENSING') {
      handleTripEstop(`Auto-Interlock: ${criticalConflictTitle || 'Lethal Drug-Drug Bleeding Conflict'}`);
    }
  }, [hasCriticalConflict, criticalConflictTitle]);

  const handleTripEstop = async (reason?: string) => {
    setLoadingAction('estop');
    const msg = reason || 'Manual E-Stop: Clinician Interlock Activated';
    addLog(`>>> MsgSendPulse: PUMP_PULSE_ESTOP (${msg})`);
    const updated = await tripQNXEstop(msg);
    setTelemetry(updated);
    addLog(`[QNX-INTERLOCK] Actuator HARD-STOPPED in ${updated.trip_latency_us} µs. /dev/infusion_pump LOCKED.`);
    setLoadingAction(null);
  };

  const handleReset = async () => {
    setLoadingAction('reset');
    addLog('>>> Authorizing physician override signature...');
    const updated = await resetQNXInterlock('Dr. Sarah Lin, MD (NPI 1487293011)', 'AUTH-OVERRIDE-VERIFIED');
    setTelemetry(updated);
    addLog('[QNX-RESUME] Safety lease restored. Flow rate resumed to 15.0 mL/hr.');
    setLoadingAction(null);
  };

  const handleSeverNetwork = async () => {
    setLoadingAction('sever');
    addLog('>>> SIMULATING HOST NETWORK SEVER / AI CRASH (4 seconds)...');
    const updated = await severQNXNetwork(4.0);
    setTelemetry(updated);
    addLog('[WATCHDOG-TRIP] Pulse timeout (>50ms). Microkernel executed ASIL-D safe stop.');
    setLoadingAction(null);
  };

  if (!telemetry) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 text-center text-slate-400">
        <Cpu className="w-8 h-8 animate-spin mx-auto mb-2 text-cyan-400" />
        Connecting to QNX SDP 8.0 Bedside Interlock...
      </div>
    );
  }

  const isLocked = telemetry.status === 'HARD_LOCKED_CONTRADICTION';
  const isTimeout = telemetry.status === 'FAILSAFE_TIMEOUT';
  const isDispensing = telemetry.status === 'DISPENSING';

  return (
    <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
      {/* Background Accent Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(#0ea5e9_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${
            isLocked 
              ? 'bg-red-950/80 border-red-500/50 text-red-400' 
              : isTimeout 
              ? 'bg-amber-950/80 border-amber-500/50 text-amber-400' 
              : 'bg-cyan-950/80 border-cyan-500/50 text-cyan-400'
          }`}>
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white tracking-wide">
                QNX 8.0 Real-Time Bedside Interlock
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                SDP 8.0 Microkernel
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono flex items-center gap-2 mt-0.5">
              <span>Path: <strong className="text-slate-200">{telemetry.device_path}</strong></span>
              <span>•</span>
              <span>Watchdog: <strong className="text-slate-200">{telemetry.watchdog_interval_ms}ms pulse</strong></span>
              <span>•</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <Radio className="w-3 h-3 animate-ping" /> ASIL-D Interlock
              </span>
            </p>
          </div>
        </div>

        {/* Status Pill Badge */}
        <div className={`px-4 py-2 rounded-xl border flex items-center gap-2.5 font-mono text-xs font-bold shadow-lg ${
          isLocked
            ? 'bg-red-500/10 border-red-500/60 text-red-400 animate-pulse'
            : isTimeout
            ? 'bg-amber-500/10 border-amber-500/60 text-amber-400'
            : 'bg-emerald-500/10 border-emerald-500/60 text-emerald-400'
        }`}>
          {isLocked && <ShieldAlert className="w-4 h-4 text-red-400" />}
          {isTimeout && <AlertTriangle className="w-4 h-4 text-amber-400" />}
          {isDispensing && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
          <span>
            {isLocked && 'HARD-LOCKED: LETHAL CONTRADICTION INTERLOCK'}
            {isTimeout && 'FAILSAFE: WATCHDOG PULSE TIMEOUT (>50ms)'}
            {isDispensing && 'DISPENSING NORMALLY (SAFETY LEASE ACTIVE)'}
          </span>
        </div>
      </div>

      {/* Main Telemetry Gauges */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6 relative z-10">
        {/* Metric 1: Flow Rate */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium mb-1 flex items-center justify-between">
            <span>Infusion Flow Rate</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-mono font-extrabold ${
              telemetry.flow_rate_ml_hr > 0 ? 'text-cyan-400' : 'text-red-400'
            }`}>
              {telemetry.flow_rate_ml_hr.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">mL / hr</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400 truncate">
            Target: {telemetry.target_flow_rate_ml_hr} mL/hr • {telemetry.active_medication.split('(')[0]}
          </div>
        </div>

        {/* Metric 2: Microkernel Scheduling Jitter */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium mb-1 flex items-center justify-between">
            <span>Scheduling Jitter (QNX)</span>
            <Zap className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-mono font-extrabold text-emerald-400">
              {telemetry.kernel_jitter_us > 0 ? telemetry.kernel_jitter_us : '< 4.0'}
            </span>
            <span className="text-xs text-slate-400">µs (microsec)</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            vs Linux Desktop: ~1,500 µs (<strong>300x lower jitter</strong>)
          </div>
        </div>

        {/* Metric 3: Heartbeat & Pulse Timeout */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium mb-1 flex items-center justify-between">
            <span>Pulse Heartbeat</span>
            <Clock className="w-3.5 h-3.5 text-purple-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className={`text-3xl font-mono font-extrabold ${
              telemetry.heartbeat_active ? 'text-purple-400' : 'text-red-400'
            }`}>
              {telemetry.last_heartbeat_ms_ago}
            </span>
            <span className="text-xs text-slate-400">ms ago</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Hardware cutoff deadline: 50.0 ms
          </div>
        </div>

        {/* Metric 4: Cutoff Trip Latency */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4">
          <div className="text-xs text-slate-400 font-medium mb-1 flex items-center justify-between">
            <span>E-Stop Latency</span>
            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-mono font-extrabold text-amber-400">
              {telemetry.trip_latency_us ? `${telemetry.trip_latency_us} µs` : 'Armed'}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            {telemetry.trip_latency_us ? 'Interlock trip confirmed' : 'Sub-millisecond cutoff guarantee'}
          </div>
        </div>
      </div>

      {/* Warning Banner if Tripped */}
      {telemetry.safety_interlock_tripped && (
        <div className="mb-6 p-4 rounded-xl bg-red-950/60 border border-red-500/40 text-red-200 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-bold text-red-300 text-sm mb-0.5">
              Microkernel Interlock Active: Actuator Flow Aborted
            </p>
            <p className="text-red-200 font-mono">
              <strong>Trip Reason:</strong> {telemetry.trip_reason}
            </p>
            <p className="text-red-400 mt-1">
              The QNX microkernel has locked <code className="bg-red-900/50 px-1 py-0.5 rounded">/dev/infusion_pump</code>. Dispensing cannot be resumed without explicit physician sign-off.
            </p>
          </div>
        </div>
      )}

      {/* Action Controls & Terminal Output */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center relative z-10">
        {/* Buttons (7 Cols) */}
        <div className="lg:col-span-7 flex flex-wrap gap-2.5">
          <button
            onClick={() => handleTripEstop('Manual Interlock: High-Risk Anticoagulant Contradiction Detected')}
            disabled={loadingAction !== null || isLocked}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-md ${
              isLocked
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-red-600 hover:bg-red-500 text-white border border-red-400 active:scale-95'
            }`}
          >
            <Zap className="w-4 h-4 text-white" />
            <span>Trip QNX E-Stop (Microsecond Lock)</span>
          </button>

          <button
            onClick={handleSeverNetwork}
            disabled={loadingAction !== null || isTimeout}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shadow-md ${
              isTimeout
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-amber-600/90 hover:bg-amber-500 text-white border border-amber-400 active:scale-95'
            }`}
          >
            <Unplug className="w-4 h-4 text-white" />
            <span>Sever Network (50ms Watchdog Test)</span>
          </button>

          {(isLocked || isTimeout) && (
            <button
              onClick={handleReset}
              disabled={loadingAction !== null}
              className="px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-400 active:scale-95 transition-all shadow-md"
            >
              <RotateCcw className="w-4 h-4 text-white" />
              <span>Doctor Override & Resume</span>
            </button>
          )}
        </div>

        {/* Live Terminal Log (5 Cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-3 font-mono text-[11px] text-slate-300">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 border-b border-slate-800 pb-1.5 mb-2">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>QNX 8.0 Kernel Trace Log</span>
          </div>
          <div className="space-y-1 max-h-24 overflow-y-auto pr-1">
            {logMessages.map((log, i) => (
              <div 
                key={i} 
                className={`truncate ${
                  log.includes('INTERLOCK') || log.includes('HARD-STOPPED') 
                    ? 'text-red-400 font-bold' 
                    : log.includes('WATCHDOG') 
                    ? 'text-amber-400 font-bold' 
                    : log.includes('RESUME') 
                    ? 'text-emerald-400 font-bold' 
                    : 'text-slate-400'
                }`}
              >
                {log}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
