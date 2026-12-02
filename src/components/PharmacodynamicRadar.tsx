import React, { useState } from 'react';
import { 
  Activity, 
  ExternalLink, 
  Zap, 
  Info
} from 'lucide-react';
import type { Conflict } from '../types/clinical';
import type { PatientScenario } from '../services/patientScenarios';

interface PharmacodynamicRadarProps {
  currentScenario: PatientScenario;
  conflicts: Conflict[];
  onSelectLine: (docId: string, line: number) => void;
}

interface NetworkNode {
  id: string;
  label: string;
  type: 'drug' | 'organ_hazard' | 'enzyme';
  x: number;
  y: number;
  critical?: boolean;
  docId?: string;
  sourceLine?: number;
  mechanism?: string;
}

interface NetworkEdge {
  from: string;
  to: string;
  severity: 'CRITICAL' | 'HIGH' | 'SAFE';
  mechanism: string;
  label: string;
  docId?: string;
  sourceLine?: number;
}

export const PharmacodynamicRadar: React.FC<PharmacodynamicRadarProps> = ({
  currentScenario,
  conflicts,
  onSelectLine,
}) => {
  const [selectedElement, setSelectedElement] = useState<NetworkEdge | NetworkNode | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'critical'>('all');

  // Build nodes for the scenario
  const isCardio = currentScenario.id === 'CASE-1-CARDIOLOGY';

  const nodes: NetworkNode[] = isCardio
    ? [
        {
          id: 'warfarin',
          label: 'Warfarin 5mg',
          type: 'drug',
          x: 180,
          y: 120,
          critical: true,
          docId: 'DOC-2026-10-14-CARDIO',
          sourceLine: 7,
          mechanism: 'Vitamin K epoxide reductase antagonist. Depletes factors II, VII, IX, X and Protein C/S.',
        },
        {
          id: 'ibuprofen',
          label: 'Ibuprofen 800mg',
          type: 'drug',
          x: 460,
          y: 120,
          critical: true,
          docId: 'DOC-2026-11-02-ORTHO',
          sourceLine: 8,
          mechanism: 'Non-selective COX-1 and COX-2 inhibitor. Suppresses platelet TXA2 and gastric PGE2.',
        },
        {
          id: 'metoprolol',
          label: 'Metoprolol 25mg',
          type: 'drug',
          x: 140,
          y: 280,
          docId: 'DOC-2026-10-14-CARDIO',
          sourceLine: 8,
          mechanism: 'Selective beta-1 adrenergic antagonist. Controls ventricular rate in Atrial Fibrillation.',
        },
        {
          id: 'atorvastatin',
          label: 'Atorvastatin 20mg',
          type: 'drug',
          x: 500,
          y: 280,
          docId: 'DOC-2026-10-14-CARDIO',
          sourceLine: 9,
          mechanism: 'HMG-CoA reductase inhibitor. Stabilizes vascular plaques and lowers LDL cholesterol.',
        },
        {
          id: 'gastric_hazard',
          label: 'Gastric Mucosa (Hemorrhage)',
          type: 'organ_hazard',
          x: 320,
          y: 190,
          critical: true,
          mechanism: 'Target organ for fatal ulceration. Loss of protective prostaglandins leads to mucosal erosion.',
        },
        {
          id: 'platelet_hazard',
          label: 'Hemostasis & Platelets',
          type: 'organ_hazard',
          x: 320,
          y: 60,
          critical: true,
          mechanism: 'Unchecked bleeding. Coagulation cascade impaired while platelet plug formation is blocked.',
        },
        {
          id: 'cyp2c9',
          label: 'CYP2C9 Hepatic Clearance',
          type: 'enzyme',
          x: 320,
          y: 320,
          mechanism: 'Metabolic clearance pathway for S-warfarin. Susceptible to competitive drug inhibition.',
        },
      ]
    : [
        {
          id: 'med1',
          label: currentScenario.documents[0]?.medications[0]?.name || 'Medication A',
          type: 'drug',
          x: 200,
          y: 150,
          critical: conflicts.length > 0,
          docId: currentScenario.documents[0]?.documentId,
          sourceLine: 6,
          mechanism: 'Active primary therapy prescribed in encounter 1.',
        },
        {
          id: 'med2',
          label: currentScenario.documents[1]?.medications[0]?.name || 'Medication B',
          type: 'drug',
          x: 440,
          y: 150,
          critical: conflicts.length > 0,
          docId: currentScenario.documents[1]?.documentId,
          sourceLine: 7,
          mechanism: 'Subsequent medication prescribed in encounter 2.',
        },
        {
          id: 'hazard1',
          label: 'Metabolic Clearance Barrier',
          type: 'organ_hazard',
          x: 320,
          y: 220,
          critical: conflicts.length > 0,
          mechanism: 'Pharmacokinetic interaction pathway monitored by clinical audit agent.',
        },
      ];

  const edges: NetworkEdge[] = isCardio
    ? [
        {
          from: 'warfarin',
          to: 'ibuprofen',
          severity: 'CRITICAL',
          label: 'Lethal Bleeding Hazard',
          mechanism: 'Synergistic pharmacodynamic hazard: Dual inhibition of primary platelet aggregation and secondary clotting cascade.',
          docId: 'DOC-2026-10-14-CARDIO',
          sourceLine: 11,
        },
        {
          from: 'ibuprofen',
          to: 'gastric_hazard',
          severity: 'CRITICAL',
          label: 'COX-1 Ulceration',
          mechanism: 'Inhibits protective prostaglandin PGE2 synthesis, exposing gastric mucosa to acid erosion.',
          docId: 'DOC-2026-11-02-ORTHO',
          sourceLine: 8,
        },
        {
          from: 'warfarin',
          to: 'platelet_hazard',
          severity: 'CRITICAL',
          label: 'Factor Depletion',
          mechanism: 'Depletes functional prothrombin (Factor II) and Factor VII, prolonging PT/INR beyond 3.0.',
          docId: 'DOC-2026-10-14-CARDIO',
          sourceLine: 7,
        },
        {
          from: 'warfarin',
          to: 'cyp2c9',
          severity: 'SAFE',
          label: 'Substrate',
          mechanism: 'Normal hepatic clearance pathway. Therapeutic INR 2.0-3.0.',
        },
        {
          from: 'metoprolol',
          to: 'warfarin',
          severity: 'SAFE',
          label: 'Compatible Co-therapy',
          mechanism: 'No significant pharmacokinetic interaction between Metoprolol Tartrate and Warfarin.',
        },
        {
          from: 'atorvastatin',
          to: 'cyp2c9',
          severity: 'SAFE',
          label: 'Minor Clearance',
          mechanism: 'Primarily CYP3A4 substrate; does not clinically alter S-warfarin levels.',
        },
      ]
    : [
        {
          from: 'med1',
          to: 'med2',
          severity: conflicts.length > 0 ? 'CRITICAL' : 'SAFE',
          label: conflicts.length > 0 ? 'Dosage / Allergy Discrepancy' : 'Standard Co-therapy',
          mechanism: 'Cross-encounter medication evaluation monitored by WeCare Sentinel.',
        },
        {
          from: 'med1',
          to: 'hazard1',
          severity: 'SAFE',
          label: 'Primary Route',
          mechanism: 'Standard clinical administration route.',
        },
      ];

  const filteredEdges = filterSeverity === 'critical'
    ? edges.filter(e => e.severity === 'CRITICAL')
    : edges;

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="rounded-2xl border border-cyan-800/60 bg-[#070b17] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-950 border border-cyan-700/80 flex items-center justify-center text-cyan-400">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white tracking-tight flex items-center gap-2">
              Interactive 2D Pharmacodynamic Hazard Radar
              <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800">
                Network Interaction Graph
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Visualizes cross-drug mechanisms, synergistic toxicity tethers, and physiological organ targets.
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilterSeverity('all')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filterSeverity === 'all'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            All Connections
          </button>
          <button
            onClick={() => setFilterSeverity('critical')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filterSeverity === 'critical'
                ? 'bg-rose-500 text-white font-bold'
                : 'bg-slate-900 text-slate-400 hover:text-white'
            }`}
          >
            Critical Hazards Only
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* SVG Interactive Canvas (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800/80 bg-[#060a16] p-4 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center min-h-[440px]">
          {/* Subtle Radar Background Grid */}
          <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40 pointer-events-none" />

          <svg viewBox="0 0 640 400" className="w-full h-[400px] select-none">
            <defs>
              <linearGradient id="laserGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#fb7185" stopOpacity="1" />
                <stop offset="100%" stopColor="#e11d48" stopOpacity="0.9" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="glow" />
                <feComposite in="SourceGraphic" in2="glow" operator="over" />
              </filter>
            </defs>

            {/* Render Edges / Laser Tethers */}
            {filteredEdges.map((edge, idx) => {
              const fromNode = nodes.find(n => n.id === edge.from);
              const toNode = nodes.find(n => n.id === edge.to);
              if (!fromNode || !toNode) return null;

              const isCritical = edge.severity === 'CRITICAL';
              const isSelected = selectedElement === edge;

              return (
                <g 
                  key={idx} 
                  className="cursor-pointer group"
                  onClick={() => setSelectedElement(edge)}
                >
                  {/* Outer Glow Line for Critical */}
                  {isCritical && (
                    <line
                      x1={fromNode.x}
                      y1={fromNode.y}
                      x2={toNode.x}
                      y2={toNode.y}
                      stroke="#f43f5e"
                      strokeWidth={isSelected ? 6 : 4}
                      strokeOpacity="0.3"
                      className="animate-pulse"
                    />
                  )}

                  {/* Main Line */}
                  <line
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={isCritical ? 'url(#laserGrad)' : '#0ea5e9'}
                    strokeWidth={isCritical ? (isSelected ? 3 : 2) : 1.5}
                    strokeDasharray={isCritical ? '6,3' : 'none'}
                    className={isCritical ? 'animate-[dash_1s_linear_infinite]' : ''}
                    filter={isCritical ? 'url(#glow)' : undefined}
                  />

                  {/* Edge Midpoint Badge */}
                  <circle
                    cx={(fromNode.x + toNode.x) / 2}
                    cy={(fromNode.y + toNode.y) / 2}
                    r={isCritical ? 7 : 4}
                    fill={isCritical ? '#f43f5e' : '#0284c7'}
                    className="transition-transform group-hover:scale-125"
                  />
                </g>
              );
            })}

            {/* Render Nodes */}
            {nodes.map(node => {
              const isSelected = selectedElement === node;
              const isHazard = node.type === 'organ_hazard';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  className="cursor-pointer group select-none"
                  onClick={() => setSelectedElement(node)}
                >
                  {/* Outer Pulsing Aura if critical */}
                  {node.critical && (
                    <circle
                      r={26}
                      fill="none"
                      stroke="#f43f5e"
                      strokeWidth="1.5"
                      strokeOpacity="0.4"
                      className="animate-ping"
                    />
                  )}

                  {/* Node Circle */}
                  <circle
                    r={isHazard ? 24 : 20}
                    fill={
                      isHazard
                        ? '#1e1b4b'
                        : node.critical
                        ? '#4c0519'
                        : '#082f49'
                    }
                    stroke={
                      isHazard
                        ? '#818cf8'
                        : node.critical
                        ? '#f43f5e'
                        : '#38bdf8'
                    }
                    strokeWidth={isSelected ? 3 : 2}
                    className="transition-all duration-200 group-hover:scale-110 shadow-lg"
                  />

                  {/* Inner Icon or Dot */}
                  <circle
                    r={4}
                    fill={
                      isHazard
                        ? '#a5b4fc'
                        : node.critical
                        ? '#fb7185'
                        : '#7dd3fc'
                    }
                  />

                  {/* Node Label Below */}
                  <text
                    y={isHazard ? 36 : 32}
                    textAnchor="middle"
                    className="text-[11px] font-bold fill-slate-200 font-sans tracking-tight drop-shadow-md pointer-events-none"
                  >
                    {node.label}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* Quick Helper Legend */}
          <div className="absolute bottom-3 left-4 flex items-center gap-4 text-[10px] text-slate-400 font-mono bg-slate-950/80 px-3 py-1.5 rounded-xl border border-slate-800">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
              Critical Hazard Tether
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
              Active Therapy Node
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-400" />
              Organ Target Hazard
            </span>
          </div>
        </div>

        {/* Selected Mechanism Breakdown Card (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800/80 bg-[#070b17] p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              Pharmacodynamic Detail
            </h4>
            <span className="text-[10px] text-slate-400 font-mono">Live Grounding</span>
          </div>

          {selectedElement ? (
            <div className="space-y-4 animate-in fade-in">
              {'label' in selectedElement && 'from' in selectedElement ? (
                // Edge Detail
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {(selectedElement as NetworkEdge).label}
                    </span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      (selectedElement as NetworkEdge).severity === 'CRITICAL'
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                    }`}>
                      {(selectedElement as NetworkEdge).severity}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {(selectedElement as NetworkEdge).mechanism}
                  </p>

                  {(selectedElement as NetworkEdge).docId && (
                    <button
                      onClick={() => onSelectLine(
                        (selectedElement as NetworkEdge).docId!,
                        (selectedElement as NetworkEdge).sourceLine || 1
                      )}
                      className="w-full py-2 px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Jump to {(selectedElement as NetworkEdge).docId} (Line {(selectedElement as NetworkEdge).sourceLine})</span>
                    </button>
                  )}
                </div>
              ) : (
                // Node Detail
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white">
                      {(selectedElement as NetworkNode).label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {(selectedElement as NetworkNode).type}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                    {(selectedElement as NetworkNode).mechanism}
                  </p>

                  {(selectedElement as NetworkNode).docId && (
                    <button
                      onClick={() => onSelectLine(
                        (selectedElement as NetworkNode).docId!,
                        (selectedElement as NetworkNode).sourceLine || 1
                      )}
                      className="w-full py-2 px-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-300 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>View Citation in Record (Line {(selectedElement as NetworkNode).sourceLine})</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 text-center text-slate-500 text-xs space-y-2">
              <Activity className="w-6 h-6 text-slate-600 mx-auto" />
              <p>Click on any node or pulsating tether on the radar to inspect the pharmacodynamic mechanism and line grounding.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
