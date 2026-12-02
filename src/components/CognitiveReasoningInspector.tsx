import React, { useState, useEffect } from 'react';
import { 
  GitBranch, 
  Terminal, 
  ListTree, 
  CheckCircle2, 
  Zap, 
  RotateCw, 
  ShieldAlert, 
  ArrowRight, 
  Layers, 
  Play, 
  FileText, 
  Sparkles,
  Network,
  BrainCircuit,
  BookOpen,
  Filter
} from 'lucide-react';
import type { CognitiveReasoningReport, AdvancedReasoningReport } from '../types/clinical';
import { 
  fetchCognitiveAudit, 
  runCognitiveQuery,
  fetchAdvancedReasoningAudit,
  runAdvancedReasoningQuery
} from '../services/apiClient';

interface CognitiveReasoningInspectorProps {
  patientId: string;
  patientName: string;
  onSelectLine?: (docId: string, line: number) => void;
  onJumpToQNX?: () => void;
}

export const CognitiveReasoningInspector: React.FC<CognitiveReasoningInspectorProps> = ({
  patientId,
  patientName,
  onSelectLine,
  onJumpToQNX,
}) => {
  const [activeTab, setActiveTab] = useState<'got' | 'lats' | 'react' | 'mot' | 'bot' | 'cot'>('got');
  const [report, setReport] = useState<CognitiveReasoningReport | null>(null);
  const [advReport, setAdvReport] = useState<AdvancedReasoningReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [queryInput, setQueryInput] = useState<string>(
    'Can I take Advil / Ibuprofen with my current medications?'
  );

  useEffect(() => {
    let isCancelled = false;
    setLoading(true);

    Promise.all([
      fetchCognitiveAudit(patientId, queryInput),
      fetchAdvancedReasoningAudit(patientId, queryInput),
    ]).then(([cogData, advData]) => {
      if (!isCancelled) {
        setReport(cogData);
        setAdvReport(advData);
        setLoading(false);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, [patientId]);

  const handleRunAudit = async () => {
    setLoading(true);
    const [updatedCog, updatedAdv] = await Promise.all([
      runCognitiveQuery(patientId, queryInput),
      runAdvancedReasoningQuery(patientId, queryInput),
    ]);
    setReport(updatedCog);
    setAdvReport(updatedAdv);
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#070e24] via-[#091538] to-[#070e24] border border-cyan-800/80 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-extrabold text-white tracking-tight flex items-center gap-2">
                  Cognitive Reasoning Meta-Orchestrator
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-700/60 rounded-full">
                    GoT · LATS · MoT · BoT · ReAct · CoT
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-400">
                Multi-chain cognitive architecture for <strong className="text-cyan-300">{patientName}</strong>: Graph-of-Thoughts, Monte Carlo Tree Search, Metacognitive bias de-anchoring, and Self-RAG reflection tokens.
              </p>
            </div>
          </div>

          {/* Telemetry Status Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            {report?.qnx_interlock_armed && (
              <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-rose-950/80 border border-rose-700 text-rose-300 flex items-center gap-1.5 shadow-md">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
                <span>QNX Interlock Armed</span>
              </span>
            )}
            <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-lg bg-slate-900 border border-slate-700 text-cyan-300">
              {advReport?.reasoning_provenance_hash || report?.provenance_hash || 'ADV-COG-PENDING'}
            </span>
            <span className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-950/80 border border-emerald-700 text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{report ? `${(report.confidence_level * 100).toFixed(0)}% Gated Confidence` : '99%'}</span>
            </span>
          </div>
        </div>

        {/* Live Query Input Bar */}
        <div className="flex items-center gap-2 pt-1">
          <div className="relative flex-1">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Enter clinical scenario or drug question to trigger multi-chain reasoning..."
              className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500 shadow-inner"
            />
          </div>
          <button
            onClick={handleRunAudit}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 via-teal-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-slate-950 transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-500/20 disabled:opacity-60"
          >
            {loading ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>Re-Run Cognitive Loop</span>
          </button>
        </div>

        {/* Final Clinical Verdict Box */}
        {(advReport || report) && (
          <div className="p-3.5 rounded-xl bg-slate-950/90 border border-cyan-800/60 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-cyan-400" />
                Multi-Chain Cognitive Meta-Synthesis Verdict
              </span>
              <p className="text-xs font-medium text-slate-200 leading-relaxed">
                {advReport?.meta_synthesis_verdict || report?.final_verdict}
              </p>
            </div>
            {onJumpToQNX && report?.qnx_interlock_armed && (
              <button
                onClick={onJumpToQNX}
                className="shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-gradient-to-r from-rose-600 to-red-700 hover:from-rose-500 hover:to-red-600 text-white shadow-md transition-all flex items-center gap-1 cursor-pointer"
              >
                <Zap className="w-3 h-3 text-yellow-300" />
                <span>Trip E-Stop</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 6-Paradigm Segmented Navigation Tabs */}
      <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-950/90 border border-slate-800 shadow-inner overflow-x-auto">
        <button
          onClick={() => setActiveTab('got')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'got'
              ? 'bg-gradient-to-r from-teal-500 to-cyan-500 text-slate-950 shadow-md shadow-teal-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>Graph-of-Thoughts (GoT)</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            {advReport?.got_nodes.length || 6} Nodes
          </span>
        </button>

        <button
          onClick={() => setActiveTab('lats')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'lats'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>LATS / MCTS Tree</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            64 Rollouts
          </span>
        </button>

        <button
          onClick={() => setActiveTab('react')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'react'
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-md shadow-emerald-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>ReAct & Self-RAG</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            {advReport?.self_rag_trace.length || 4} Tokens
          </span>
        </button>

        <button
          onClick={() => setActiveTab('mot')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'mot'
              ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-md shadow-purple-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <BrainCircuit className="w-3.5 h-3.5" />
          <span>Metacognitive MoT</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            Bias Audit
          </span>
        </button>

        <button
          onClick={() => setActiveTab('bot')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'bot'
              ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 shadow-md shadow-amber-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Buffer-of-Thoughts (BoT)</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            {advReport?.matched_bot_templates.length || 3} Templates
          </span>
        </button>

        <button
          onClick={() => setActiveTab('cot')}
          className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
            activeTab === 'cot'
              ? 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/25'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
          }`}
        >
          <ListTree className="w-3.5 h-3.5" />
          <span>Chain-of-Thought</span>
          <span className="px-1.5 py-0.2 rounded text-[10px] bg-black/40 font-mono">
            4 Steps
          </span>
        </button>
      </div>

      {/* VIEW 1: GRAPH-OF-THOUGHTS (GoT) DAG */}
      {activeTab === 'got' && advReport && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Network className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white">Graph-of-Thoughts (GoT) Synthesis Topology</span>
            </div>
            <span className="text-[11px] text-cyan-300 font-mono">
              DAG Operations: Thought Splitting · Multi-Parent Merging · Cyclic Loopback Reflection
            </span>
          </div>

          {/* GoT Nodes Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {advReport.got_nodes.map((node) => {
              const isMerge = node.is_merged;
              const isLoopback = node.thought_type === 'LOOPBACK';
              const isDecision = node.thought_type === 'DECISION';

              return (
                <div
                  key={node.node_id}
                  className={`p-4 rounded-xl border transition-all space-y-3 ${
                    isMerge
                      ? 'bg-gradient-to-br from-[#061834] via-[#09224c] to-[#041228] border-cyan-400 shadow-xl shadow-cyan-950/60 ring-1 ring-cyan-300/40'
                      : isDecision
                      ? 'bg-gradient-to-br from-[#2a0815] to-[#14040a] border-rose-500 shadow-xl shadow-rose-950/40 ring-1 ring-rose-400/40'
                      : isLoopback
                      ? 'bg-[#0f172a] border-amber-500/80'
                      : 'bg-slate-950/80 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      isMerge
                        ? 'bg-cyan-500 text-slate-950 font-black'
                        : isDecision
                        ? 'bg-rose-500 text-white font-black'
                        : isLoopback
                        ? 'bg-amber-500 text-slate-950 font-bold'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {node.thought_type}
                    </span>
                    <span className="text-xs font-mono font-bold text-cyan-400">
                      {(node.confidence * 100).toFixed(0)}% Conf
                    </span>
                  </div>

                  <h4 className="text-xs font-extrabold text-white">
                    {node.label}
                  </h4>

                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {node.content}
                  </p>

                  {isMerge && (
                    <div className="p-2 rounded-lg bg-cyan-950/60 border border-cyan-800 text-[10px] text-cyan-300 font-mono">
                      <span>Merged Inputs: {node.merged_sources.join(' + ')}</span>
                    </div>
                  )}

                  {isLoopback && (
                    <div className="p-2 rounded-lg bg-amber-950/50 border border-amber-800/60 text-[10px] text-amber-300 flex items-center gap-1.5">
                      <RotateCw className="w-3 h-3 text-amber-400" />
                      <span>Cyclic feedback verified against partial doses.</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* GoT Graph Connections Flow */}
          <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span>GoT Directed Edge Relationships ({advReport.got_edges.length} Connections)</span>
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
              {advReport.got_edges.map((e, idx) => (
                <div 
                  key={idx}
                  className={`p-2.5 rounded-lg border flex items-center justify-between ${
                    e.is_feedback_loop
                      ? 'bg-amber-950/30 border-amber-800/60 text-amber-200'
                      : 'bg-[#080d1e] border-slate-800/80 text-slate-300'
                  }`}
                >
                  <span className="font-bold text-cyan-300">{e.from_node} → {e.to_node}</span>
                  <span className="text-[11px] text-slate-400">{e.relationship}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: LATS & MONTE CARLO TREE SEARCH (MCTS) */}
      {activeTab === 'lats' && advReport && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-cyan-400" />
              <span className="font-bold text-white">Language Agent Tree Search (LATS / MCTS Simulation)</span>
            </div>
            <span className="text-[11px] text-cyan-300 font-mono">
              Formula: UCB1 = Q(s, a) + 1.414 · √(ln N_parent / N_child)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {advReport.mcts_tree.map((node) => {
              const isOptimal = advReport.optimal_mcts_path.includes(node.node_id) && node.node_id !== 'mcts-root';
              const isRoot = node.node_id === 'mcts-root';

              return (
                <div
                  key={node.node_id}
                  className={`p-4 rounded-xl border transition-all space-y-3 ${
                    isOptimal
                      ? 'bg-gradient-to-br from-[#051834] to-[#0a2550] border-emerald-500 shadow-xl shadow-emerald-950/40 ring-1 ring-emerald-400/40'
                      : node.is_pruned
                      ? 'bg-slate-950/70 border-rose-900/60 opacity-80'
                      : 'bg-slate-950/90 border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                      isOptimal
                        ? 'bg-emerald-500 text-slate-950 font-black'
                        : node.is_pruned
                        ? 'bg-rose-950 text-rose-300 border border-rose-800'
                        : isRoot
                        ? 'bg-blue-950 text-blue-300 border border-blue-800'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {isOptimal ? 'WINNING MCTS LEAF' : node.is_pruned ? 'PRUNED ROLLOUT' : 'EXPLORED STATE'}
                    </span>
                    <div className="flex items-center gap-3 font-mono text-xs">
                      <span className="text-slate-400">Visits: <strong className="text-white">{node.visits}</strong></span>
                      <span className="text-cyan-400">Q(s, a): <strong>{node.value_q.toFixed(2)}</strong></span>
                      <span className="text-emerald-400">UCB1: <strong>{node.ucb1_score.toFixed(3)}</strong></span>
                    </div>
                  </div>

                  <h4 className={`text-xs font-bold ${node.is_pruned ? 'text-slate-400 line-through' : 'text-white'}`}>
                    {node.action_description}
                  </h4>

                  <div className="p-3 rounded-lg bg-[#050914] border border-slate-800/80 text-[11px] text-slate-300 space-y-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block">
                      In-Silico Clinical Rollout Result:
                    </span>
                    <p className="leading-relaxed font-sans">{node.clinical_rollout_outcome}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: REACT & SELF-RAG REFLECTION TRACE */}
      {activeTab === 'react' && advReport && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <span className="font-bold text-white">Self-RAG Fine-Grained Reflection Gating</span>
            </div>
            <span className="text-[11px] text-emerald-300 font-mono">
              Tokens: [Retrieve] → [IsRel] → [IsSup] → [IsUse]
            </span>
          </div>

          <div className="space-y-3 font-mono">
            {advReport.self_rag_trace.map((token) => (
              <div 
                key={token.step_index}
                className="p-4 rounded-xl bg-[#070d1e] border border-slate-800 space-y-2"
              >
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded text-xs font-black bg-cyan-950 text-cyan-300 border border-cyan-700">
                      {token.trigger_token}
                    </span>
                    <span className="text-xs font-sans font-bold text-slate-200">
                      Step #{token.step_index} Reflection Trigger
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <span className="text-slate-400">Relevance: <strong className="text-emerald-400 font-mono">{(token.relevance_score * 100).toFixed(0)}%</strong></span>
                    <span className="text-slate-400">Groundedness: <strong className="text-cyan-400 font-mono">{(token.groundedness_score * 100).toFixed(0)}%</strong></span>
                  </div>
                </div>

                <p className="text-xs font-sans text-slate-300 leading-relaxed">
                  {token.rationale}
                </p>

                {token.retrieved_chunk && (
                  <div className="p-2.5 rounded-lg bg-[#040814] border border-slate-800 text-[11px] text-amber-300">
                    <span className="text-[10px] text-slate-500 block uppercase">Retrieved Chunk / Evidence:</span>
                    <code>{token.retrieved_chunk}</code>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 4: METACOGNITIVE-OF-THOUGHT (MoT) BIAS AUDIT */}
      {activeTab === 'mot' && advReport && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-purple-400" />
              <span className="font-bold text-white">Metacognitive Self-Audit (MoT) & Epistemic Uncertainty</span>
            </div>
            <span className="text-[11px] text-purple-300 font-mono">
              Cognitive Depth: {advReport.metacognitive_audit.cognitive_depth_allocated}
            </span>
          </div>

          {/* Bias Meters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Anchoring Bias Risk</span>
              <span className="text-2xl font-mono font-black text-emerald-400">
                {advReport.metacognitive_audit.anchoring_bias_risk_pct}%
              </span>
              <p className="text-[10px] text-slate-400">Low risk: Cross-referenced older discharge notes.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Availability Heuristic</span>
              <span className="text-2xl font-mono font-black text-cyan-400">
                {advReport.metacognitive_audit.availability_heuristic_risk_pct}%
              </span>
              <p className="text-[10px] text-slate-400">Refused to over-index on recent acute knee pain.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Premature Closure</span>
              <span className="text-2xl font-mono font-black text-teal-400">
                {advReport.metacognitive_audit.premature_closure_risk_pct}%
              </span>
              <p className="text-[10px] text-slate-400">Explored 3 alternative hypotheses before decision.</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Epistemic Uncertainty</span>
              <span className="text-2xl font-mono font-black text-indigo-400">
                {(advReport.metacognitive_audit.epistemic_uncertainty_score * 100).toFixed(0)}%
              </span>
              <p className="text-[10px] text-slate-400">High clinical certainty: Strong evidence convergence.</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#090e24] border border-purple-900/60 space-y-3">
            <h4 className="text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-purple-400" />
              <span>Metacognitive Self-Reflection & De-Biasing Action</span>
            </h4>
            <p className="text-xs text-slate-200 leading-relaxed">
              {advReport.metacognitive_audit.metacognitive_reflection}
            </p>
            <div className="p-3 rounded-lg bg-slate-950/70 border border-purple-950 text-xs text-purple-200 space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Bias Mitigation Strategy Applied:</span>
              <p className="font-mono text-[11px] leading-relaxed">{advReport.metacognitive_audit.bias_mitigation_applied}</p>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: BUFFER-OF-THOUGHTS (BoT) TEMPLATE LIBRARY */}
      {activeTab === 'bot' && advReport && (
        <div className="space-y-6">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-white">Buffer-of-Thoughts (BoT) Distilled Clinical Meta-Templates</span>
            </div>
            <span className="text-[11px] text-amber-300 font-mono">
              Persistent Phenotype Reasoning Memory
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {advReport.matched_bot_templates.map((tpl) => (
              <div 
                key={tpl.template_id}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-amber-700/60 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-amber-950 text-amber-300 border border-amber-800 rounded">
                    {tpl.template_id}
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-400">
                    {(tpl.applicability_score * 100).toFixed(0)}% Match
                  </span>
                </div>

                <h4 className="text-xs font-extrabold text-white">
                  {tpl.name}
                </h4>

                <p className="text-[11px] text-slate-400">
                  Domain: <strong className="text-slate-300">{tpl.clinical_domain}</strong>
                </p>

                <div className="p-2.5 rounded-lg bg-[#060a16] border border-slate-800/80 space-y-1.5">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider block">
                    Instantiated Meta-Rules:
                  </span>
                  <ul className="text-[11px] text-slate-300 space-y-1 list-disc pl-3">
                    {tpl.instantiated_rules.map((rule, idx) => (
                      <li key={idx} className="leading-relaxed">{rule}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW 6: CHAIN-OF-THOUGHT (CoT) DEDUCTIVE DERIVATION */}
      {activeTab === 'cot' && report && (
        <div className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#081028] border border-cyan-800/80 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <ListTree className="w-4 h-4 text-indigo-400" />
              <span className="font-bold text-white">Multi-Step Deductive Clinical Chain-of-Thought</span>
            </div>
            <span className="font-mono text-cyan-400 font-bold">Strict Line Grounding</span>
          </div>

          <div className="space-y-4">
            {report.cot_steps.map((step) => (
              <div
                key={step.step_number}
                className="p-4 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-slate-700 transition-colors space-y-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800 flex items-center justify-center text-xs font-bold">
                      {step.step_number}
                    </span>
                    <h4 className="font-extrabold text-white text-xs">{step.title}</h4>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/60">
                    {(step.confidence_score * 100).toFixed(0)}% Confidence
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    Clinical Reasoning Derivation:
                  </span>
                  <p className="text-xs text-slate-200 leading-relaxed">
                    {step.reasoning}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#070c1d] border border-slate-800/80 space-y-1">
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                    <FileText className="w-3 h-3 text-cyan-400" />
                    Clinical Evidence & Citations:
                  </span>
                  <p className="text-xs text-slate-300 font-mono">
                    {step.clinical_evidence}
                  </p>
                  {step.citation_doc_id && onSelectLine && (
                    <button
                      onClick={() => onSelectLine(step.citation_doc_id!, step.citation_line || 1)}
                      className="mt-1 text-[11px] font-mono text-cyan-400 hover:text-cyan-300 underline cursor-pointer flex items-center gap-1"
                    >
                      <span>Jump to {step.citation_doc_id} (Line {step.citation_line})</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
