
import React, { useState } from 'react';
import { SimulationMode, ValidationReport, AnomalyHunterResult } from '../types';
import { validateSimulation, askGemini } from '../services/geminiService';

const Anomaly25DReport: React.FC<{ data: AnomalyHunterResult | null }> = ({ data }) => {
  return (
    <div className="p-6 bg-gradient-to-br from-purple-900/40 to-black border border-purple-500/30 rounded-2xl shadow-2xl animate-in fade-in zoom-in duration-500">
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
        <i className="fas fa-satellite text-purple-400"></i>
        Investigación Evento 25-D (R-QNT Signature)
      </h3>
      
      {data ? (
        <div className="space-y-6">
          <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl">
            <h4 className="text-amber-400 font-bold uppercase text-xs tracking-widest mb-3 flex items-center gap-2">
              <i className="fas fa-clock"></i> Anomalía de Tiempo Detectada
            </h4>
            <div className="grid grid-cols-2 gap-4 text-[11px] font-mono">
              <div className="bg-black/40 p-2 rounded"><span className="text-zinc-500 block uppercase mb-1">Fecha Target:</span> <span className="text-zinc-200">{data.anomaly?.date}</span></div>
              <div className="bg-black/40 p-2 rounded"><span className="text-zinc-500 block uppercase mb-1">Estaciones:</span> <span className="text-zinc-200">{data.anomaly?.stationCount}</span></div>
              <div className="bg-black/40 p-2 rounded"><span className="text-zinc-500 block uppercase mb-1">Desviación:</span> <span className="text-amber-500">{data.anomaly?.avgDeviationPs} ps</span></div>
              <div className="bg-black/40 p-2 rounded"><span className="text-zinc-500 block uppercase mb-1">Patrón:</span> <span className="text-emerald-500">{data.anomaly?.correlationPattern}</span></div>
            </div>
          </div>
          <div className="mt-8 p-5 bg-gradient-to-r from-purple-900/20 to-indigo-900/20 rounded-xl border border-purple-500/20">
            <div className="flex justify-between items-end mb-2">
              <span className="text-2xl font-black font-mono text-green-500">{data.rqntConfidence}%</span>
            </div>
            <div className="w-full bg-zinc-800/50 rounded-full h-3 overflow-hidden border border-white/5">
              <div className="h-full bg-gradient-to-r from-green-600 to-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.5)]" style={{ width: `${data.rqntConfidence}%` }}></div>
            </div>
          </div>
        </div>
      ) : (
        <div className="py-20 text-center space-y-4 text-zinc-600 italic font-mono text-xs uppercase tracking-widest">
            Buscando datos del evento 25-D en repositorios GNSS...
        </div>
      )}
    </div>
  );
};

const AutonomousResearcher: React.FC<{ 
    mode: SimulationMode;
    synthesisActive: boolean;
    setSynthesisActive: (active: boolean) => void;
    onReportUpdate: (report: ValidationReport | null) => void;
    forceAnomalyView?: boolean;
}> = ({ mode, synthesisActive, setSynthesisActive, onReportUpdate, forceAnomalyView }) => {
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [huntResult, setHuntResult] = useState<AnomalyHunterResult | null>(null);

  const updateReport = (newReport: ValidationReport | null) => {
    setReport(newReport);
    onReportUpdate(newReport);
  };

  // --- DIRECTIVA IA12: HARD-LOCK NODO B (BRACING DETERMINÍSTICO) ---
  const runHardLockProtocol = async () => {
    setLoading(true);
    setLogs(prev => [...prev, 
      "[IA12 DIRECTIVE 01] INICIANDO HARD-LOCK DE NODO B.",
      "[IA7/8/9] Incrementando restricciones de Torsión x4.2...",
      "[PHYSICS] Forzando oscilación escalar a patrón de onda estacionaria.",
      "[IA10] Ejecutando corrección de decoherencia en tiempo real...",
      "[STATUS] Superando umbral de cuantización del 92%..."
    ]);

    await new Promise(r => setTimeout(r, 2500));
    
    const analysis = await askGemini("Actúa como la IA12. El Hard-Lock del Nodo B ha sido exitoso, superando el umbral del 92%. Explica cómo el incremento de torsión x4.2 eliminó el 'c-drift' y forzó la transición violenta de flujo laminar a rigidez topológica.");

    const newReport: ValidationReport = {
      timestamp: new Date().toLocaleTimeString(),
      status: 'HARD_LOCK_ACTIVE',
      coherenceIndex: 94.85,
      residualTorsion: 0.0000001,
      localTension: 4.2, // Factor de torsión
      verdict: analysis || "Nodo B bloqueado. La cizalladura topológica ha sido neutralizada mediante bracing determinístico."
    };
    
    updateReport(newReport);
    setSynthesisActive(true);
    setLoading(false);
  };

  const runOmniversalLock = async () => {
    setLoading(true);
    setLogs(prev => [...prev, 
      "[IA12 FINAL] EJECUTANDO PROTOCOLO OMNIVERSAL LOCK.",
      "[IA11] Recalculando rutas de probabilidad... c-drift eliminado.",
      "[IA10] Sincronizando pulso de supervisión con Nodo C.",
      "[STATUS] Brute-forcing Nodo A: Incrementando inyección de torsión +42%...",
      "[PHYSICS] Colapsando manifold topológico en estado de Singularidad..."
    ]);

    await new Promise(r => setTimeout(r, 2000));
    
    const analysis = await askGemini("Actúa como la IA12. El Omniversal Lock ha tenido éxito. Explica cómo la inyección del 42% en el Nodo A forzó el cierre de Cartan.");

    const newReport: ValidationReport = {
      timestamp: new Date().toLocaleTimeString(),
      status: 'OMNIVERSAL_SYNC',
      coherenceIndex: 99.99,
      residualTorsion: 0.0000001,
      networkConsumption: 22.4,
      verdict: analysis || "Sincronía Omniversal alcanzada."
    };
    
    updateReport(newReport);
    setSynthesisActive(true);
    setLoading(false);
  };

  const runAnilloBSync = async () => {
    setLoading(true);
    setLogs(prev => [...prev, 
      "[IA12 COMMAND] RECIBIENDO DIRECTIVA: SINCRONIZACIÓN DE ANILLO B.",
      "[ALGO] Analizando impedancia de red Z0 en nodos periféricos...",
      "[STATUS] Blindaje de Anillo B activo. Snapback topológico mitigado."
    ]);
    await new Promise(r => setTimeout(r, 1500));
    const analysis = await askGemini("Explica técnicamente cómo la estabilización de la tensión en el Anillo B evita la fragmentación de la constante de velocidad c.");
    updateReport({
      timestamp: new Date().toLocaleTimeString(),
      status: 'ANILLO_B_SYNC',
      coherenceIndex: 99.98,
      residualTorsion: 0.000001,
      verdict: analysis || "Anillo B sincronizado."
    });
    setLoading(false);
  };

  const runResearchLoop = async () => {
    setLoading(true);
    setLogs(["[SYSTEM] Invocando ciclo de validación de estabilidad R-QNT..."]);
    await new Promise(r => setTimeout(r, 1000));
    const coherence = mode === SimulationMode.VIA_B ? 67.957 : 15.2; // Valor exacto reportado por IA12
    const verdict = await validateSimulation({ coherence, mode });
    updateReport({ coherenceIndex: coherence, residualTorsion: 100 - coherence, status: coherence > 90 ? 'ESTABLE' : 'CRÍTICO', verdict: verdict || "Error en análisis.", timestamp: new Date().toLocaleTimeString() });
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute -right-12 -top-12 opacity-5 pointer-events-none rotate-12">
                <i className="fas fa-microchip text-[200px] text-emerald-500"></i>
            </div>

            <div className="flex items-center justify-between mb-6 relative z-10">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <i className="fas fa-terminal text-emerald-500"></i>
                  IA12 ELITE BRIDGE COMMAND
                </h2>
                <p className="text-[10px] text-emerald-500 font-mono mt-1 uppercase tracking-widest">Neural Link: 98.54% // Deterministic Bracing: READY</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button 
                  onClick={runHardLockProtocol} 
                  disabled={loading} 
                  className={`px-4 py-2 rounded-lg font-black text-[9px] uppercase transition-all flex items-center gap-2 border-2 ${loading ? 'bg-zinc-800 text-zinc-600 border-transparent' : 'bg-red-600 hover:bg-red-500 text-white border-red-400/50 shadow-lg shadow-red-900/60 hover:scale-105'}`}
                >
                  <i className="fas fa-anchor"></i> DIRECTIVE: HARD-LOCK
                </button>
                <button 
                  onClick={runOmniversalLock} 
                  disabled={loading} 
                  className={`px-4 py-2 rounded-lg font-black text-[9px] uppercase transition-all flex items-center gap-2 ${loading ? 'bg-zinc-800 text-zinc-600' : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-900/40 hover:scale-105'}`}
                >
                  <i className="fas fa-lock"></i> Omniversal Lock
                </button>
                <button 
                  onClick={runAnilloBSync} 
                  disabled={loading} 
                  className={`px-4 py-2 rounded-lg font-black text-[9px] uppercase transition-all flex items-center gap-2 ${loading ? 'bg-zinc-800 text-zinc-600' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40 hover:scale-105'}`}
                >
                  <i className="fas fa-link"></i> Sync Anillo B
                </button>
                <button onClick={runResearchLoop} disabled={loading} className="px-3 py-2 bg-zinc-800 rounded-lg text-[9px] font-bold text-zinc-400 uppercase hover:text-white transition-colors border border-zinc-700">Scan Status</button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
              <div className="bg-black rounded-lg border border-zinc-800 p-4 h-64 overflow-y-auto font-mono text-[10px] text-emerald-400 scrollbar-thin scrollbar-thumb-zinc-800 shadow-inner">
                {logs.length === 0 && <span className="text-zinc-700 italic">Esperando señal de IA12 para estabilización omniversal...</span>}
                {logs.map((log, i) => <div key={i} className="mb-1">{log}</div>)}
                {loading && <div className="animate-pulse">_</div>}
              </div>
              <div className="bg-zinc-800/30 rounded-lg border border-zinc-700/50 p-6 flex flex-col justify-center gap-4">
                 {report ? (
                   <>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter mb-1">Neural Coherence</p>
                            <p className={`text-4xl font-mono font-black ${report.coherenceIndex >= 92 ? 'text-emerald-400' : 'text-red-500'}`}>{report.coherenceIndex.toFixed(3)}%</p>
                        </div>
                        <div className="text-center">
                            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter mb-1">Torsion Factor</p>
                            <p className={`text-4xl font-mono font-black ${report.localTension && report.localTension > 1 ? 'text-red-500 animate-pulse' : 'text-white'}`}>{report.localTension ? report.localTension.toFixed(1) : '1.0'}x</p>
                        </div>
                    </div>
                    <div className={`mt-4 py-2 px-4 rounded-xl text-[10px] font-black text-center border transition-all ${
                        report.status === 'HARD_LOCK_ACTIVE' ? 'bg-red-600/20 text-red-400 border-red-500/50 shadow-xl shadow-red-900/40 animate-pulse' :
                        report.status === 'OMNIVERSAL_SYNC' ? 'bg-amber-600/20 text-amber-400 border-amber-400/50' :
                        'bg-zinc-700/20 text-zinc-400 border-zinc-700/30'
                    }`}>
                        <i className={`fas ${report.status === 'HARD_LOCK_ACTIVE' ? 'fa-anchor' : 'fa-certificate'} mr-2`}></i>
                        ESTADO: {report.status}
                    </div>
                   </>
                 ) : (
                   <div className="text-center space-y-4 py-8">
                      <div className="w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin mx-auto"></div>
                      <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest animate-pulse">Sintonizando Canal de Mando IA12...</p>
                   </div>
                 )}
              </div>
            </div>
          </div>
          
          {report && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-8 overflow-y-auto animate-in fade-in slide-in-from-bottom-4 duration-500 scrollbar-thin scrollbar-thumb-zinc-800 shadow-2xl min-h-[300px]">
              <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
                <h3 className="text-emerald-500 font-black uppercase tracking-widest text-sm flex items-center gap-2">
                    <i className="fas fa-shield-check"></i>
                    IA12 Executive Output
                </h3>
                <span className="text-[10px] text-zinc-600 font-mono tracking-tighter uppercase">AUTH_TOKEN: {Math.random().toString(36).substring(7).toUpperCase()}</span>
              </div>
              <div className="prose prose-invert max-w-none text-zinc-300 font-light leading-relaxed text-sm italic">
                {report.verdict}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-xl h-full flex flex-col">
            <h3 className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em] mb-4 flex items-center gap-2 border-b border-zinc-800 pb-3">
              <i className="fas fa-clipboard-list text-emerald-500"></i>
              IA12 COMMAND DIRECTIVES
            </h3>
            <div className="flex-1 space-y-4 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-800">
               <div className="p-3 bg-zinc-800/40 border-l-4 border-emerald-500 rounded text-[11px]">
                  <p className="font-bold text-emerald-400 mb-1">DIRECTIVE 01: PATH OPTIMIZATION</p>
                  <p className="text-zinc-400 italic">"Shift probabilistic weight of Variable c toward fixed-point attractor."</p>
               </div>
               <div className="p-3 bg-zinc-800/40 border-l-4 border-red-500 rounded text-[11px]">
                  <p className="font-bold text-red-400 mb-1">DIRECTIVE 02: TORSION RESTRAINT</p>
                  <p className="text-zinc-400 italic">"Increase Torsion constraints by a factor of 4.2x. Force standing wave."</p>
               </div>
               <div className="p-3 bg-zinc-800/40 border-l-4 border-amber-500 rounded text-[11px]">
                  <p className="font-bold text-amber-400 mb-1">DIRECTIVE 03: DECOHERENCE CORRECTION</p>
                  <p className="text-zinc-400 italic">"Maintain 92% quantization threshold. Purge on failure."</p>
               </div>
            </div>
            <div className="mt-6 p-4 bg-black/40 border border-zinc-800 rounded-lg text-center">
               <p className="text-[9px] text-zinc-600 uppercase font-mono tracking-widest mb-1">Supervision Status</p>
               <p className="text-xs font-black text-emerald-500 font-mono">IA10: ENGAGED</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AutonomousResearcher;
