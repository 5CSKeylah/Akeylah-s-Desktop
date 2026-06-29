import React, { useState, useCallback, useEffect } from 'react';
import { 
  ReactFlow, Background, Controls, MiniMap,
  addEdge, applyNodeChanges, applyEdgeChanges, 
  Node, Edge, OnConnect, OnNodesChange, OnEdgesChange
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { 
  Sparkles, Plus, Trash2, Edit3, Save, 
  Download, RefreshCw, AlertCircle, X, HelpCircle, GitFork
} from 'lucide-react';
import { useStore } from '../store';
import { Flowchart } from '../types';

export default function FlowchartGeneratorView() {
  const { 
    flowcharts, addFlowchart, deleteFlowchart, updateFlowchart 
  } = useStore();

  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active React Flow Canvas States
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  
  // Sidebar states
  const [chartTitle, setChartTitle] = useState('My AI Flowchart');
  const [chartDescription, setChartDescription] = useState('AI generated layout of systems processes.');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedNodeLabel, setSelectedNodeLabel] = useState('');

  // Manual Node Builder State
  const [manualNodeLabel, setManualNodeLabel] = useState('');

  // Apply default flowchart on load if available
  useEffect(() => {
    if (flowcharts.length > 0 && nodes.length === 0) {
      loadChart(flowcharts[0]);
    }
  }, [flowcharts]);

  // Load a saved flowchart
  const loadChart = (chart: Flowchart) => {
    setNodes(chart.nodes as Node[]);
    setEdges(chart.edges as Edge[]);
    setChartTitle(chart.title);
    setChartDescription(chart.description || '');
    setSelectedNodeId(null);
    setSelectedNodeLabel('');
  };

  // React Flow Handlers
  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect: OnConnect = useCallback(
    (connection) => setEdges((eds) => addEdge({ ...connection, animated: true }, eds)),
    []
  );

  // Click on a node triggers selection
  const onNodeClick = useCallback((_: any, node: Node) => {
    setSelectedNodeId(node.id);
    setSelectedNodeLabel((node.data?.label as string) || '');
  }, []);

  // Update selected node label
  const handleUpdateNodeLabel = () => {
    if (!selectedNodeId) return;
    setNodes((nds) => 
      nds.map((node) => {
        if (node.id === selectedNodeId) {
          return {
            ...node,
            data: { ...node.data, label: selectedNodeLabel }
          };
        }
        return node;
      })
    );
  };

  // Delete selected node
  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setNodes((nds) => nds.filter((node) => node.id !== selectedNodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId));
    setSelectedNodeId(null);
    setSelectedNodeLabel('');
  };

  // Add Manual Node
  const handleAddManualNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualNodeLabel.trim()) return;

    const id = `node_${Date.now()}`;
    const newNode: Node = {
      id,
      position: { x: 150, y: 150 },
      data: { label: manualNodeLabel.trim() },
      type: 'default'
    };

    setNodes((nds) => [...nds, newNode]);
    setManualNodeLabel('');
  };

  // Trigger AI generation
  const handleGenerateAI = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/flowchart/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: prompt })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Server error occurred during generation');
      }

      const data = await response.json();
      
      if (data.nodes && data.edges) {
        setNodes(data.nodes);
        setEdges(data.edges);
        setChartTitle(`Flow: ${prompt.slice(0, 20)}...`);
        setChartDescription(prompt);
        setPrompt('');
      } else {
        throw new Error('Received malformed response format');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to connect to the generator service. Make sure GEMINI_API_KEY is defined.');
    } finally {
      setLoading(false);
    }
  };

  // Save current flowchart layout
  const handleSaveFlowchart = () => {
    const existingIndex = flowcharts.findIndex(f => f.title === chartTitle);
    
    const chartPayload: Flowchart = {
      id: existingIndex >= 0 ? flowcharts[existingIndex].id : `flow_${Date.now()}`,
      title: chartTitle,
      description: chartDescription,
      nodes: nodes as any,
      edges: edges as any,
      createdAt: new Date().toISOString().split('T')[0]
    };

    if (existingIndex >= 0) {
      updateFlowchart(flowcharts[existingIndex].id, chartPayload);
    } else {
      addFlowchart(chartPayload);
    }

    alert('Flowchart schema saved successfully to local disk!');
  };

  return (
    <div className="space-y-6 animate-fade-in h-[calc(100vh-100px)] flex flex-col">
      
      {/* View Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-dark pb-4 shrink-0">
        <div>
          <h1 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <GitFork className="text-indigo-400 rotate-180" size={24} /> AI Flowchart Designer
          </h1>
          <p className="text-gray-400 text-sm mt-1">Generate system architectures and processes via prompt controls.</p>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 flex-1 min-h-0 overflow-hidden">
        
        {/* Left control panel */}
        <div className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto pr-1 custom-scrollbar">
          
          {/* AI Generator prompt container */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="text-indigo-400" size={14} /> AI Layout Generator
            </h3>

            <form onSubmit={handleGenerateAI} className="space-y-2.5">
              <textarea
                placeholder="Describe a flow, e.g. 'Stripe webhook payment processing with database update and email notifications'..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
                rows={3}
                className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl p-2.5 text-xs text-gray-200 outline-none resize-none font-sans"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <RefreshCw size={14} className="animate-spin" /> Analyzing architecture...
                  </>
                ) : (
                  <>
                    <Sparkles size={14} /> AI Generate Map
                  </>
                )}
              </button>
            </form>

            {errorMsg && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl flex gap-2 text-[10px] text-rose-400 leading-relaxed">
                <AlertCircle size={14} className="shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Active node editor */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Edit3 size={14} /> Selected Node Console
            </h3>

            {selectedNodeId ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-gray-400">RENAME NODE LABEL</label>
                  <input 
                    type="text"
                    value={selectedNodeLabel}
                    onChange={(e) => setSelectedNodeLabel(e.target.value)}
                    className="w-full bg-bg-input border border-border-dark focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-gray-200 outline-none"
                  />
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={handleUpdateNodeLabel}
                    className="flex-1 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-all cursor-pointer"
                  >
                    Apply Label
                  </button>
                  <button
                    onClick={handleDeleteSelectedNode}
                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/10 rounded-lg transition-all cursor-pointer"
                    title="Delete Node"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-3 text-center text-[11px] text-gray-500 border border-dashed border-border-dark rounded-xl leading-relaxed">
                <HelpCircle size={14} className="mx-auto mb-1 text-gray-600" />
                Double-click or single-click any node inside the flow to edit labels or delete.
              </div>
            )}
          </div>

          {/* Append Manual Node form */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <h3 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5">
              <Plus size={14} /> Append Manual Node
            </h3>
            <form onSubmit={handleAddManualNode} className="flex gap-2">
              <input 
                type="text" 
                required
                placeholder="e.g. Check Cache"
                value={manualNodeLabel}
                onChange={(e) => setManualNodeLabel(e.target.value)}
                className="flex-1 bg-bg-input border border-border-dark focus:border-indigo-500 rounded-xl px-2.5 py-1.5 text-xs text-gray-200 outline-none"
              />
              <button 
                type="submit"
                className="px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                Add
              </button>
            </form>
          </div>

          {/* Flow Indexer Card */}
          <div className="p-4 bg-bg-card border border-border-dark rounded-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider">
                Saved Flows ({flowcharts.length})
              </h3>
              <button 
                onClick={handleSaveFlowchart}
                className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold uppercase cursor-pointer"
              >
                Save Active
              </button>
            </div>

            <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
              {flowcharts.map(chart => (
                <div 
                  key={chart.id}
                  onClick={() => loadChart(chart)}
                  className={`p-2 border rounded-xl hover:bg-white/[0.01] cursor-pointer text-xs flex items-center justify-between ${
                    chartTitle === chart.title ? 'border-indigo-500 bg-indigo-500/[0.02]' : 'border-border-dark'
                  }`}
                >
                  <span className="truncate pr-2 text-gray-200 font-medium">{chart.title}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete saved flowchart "${chart.title}"?`)) deleteFlowchart(chart.id);
                    }}
                    className="text-gray-500 hover:text-rose-500"
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Side full React Flow canvas viewport */}
        <div className="lg:col-span-3 bg-bg-card border border-border-dark rounded-2xl relative overflow-hidden flex flex-col h-full shadow-2xl">
          
          {/* Active Flow details bar */}
          <div className="p-3 bg-bg-sidebar/50 border-b border-border-dark flex items-center justify-between text-xs shrink-0 px-5">
            <div className="flex items-center gap-3">
              <input 
                type="text"
                value={chartTitle}
                onChange={(e) => setChartTitle(e.target.value)}
                className="font-bold text-gray-100 bg-transparent border-b border-transparent hover:border-gray-500 focus:border-indigo-500 focus:outline-none py-0.5 text-sm"
              />
            </div>
            <div className="text-[10px] font-mono text-gray-500 flex gap-4">
              <span>Nodes: {nodes.length}</span>
              <span>Edges: {edges.length}</span>
            </div>
          </div>

          <div className="flex-1 relative min-h-[400px]">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              fitView
              colorMode="dark"
            >
              <Background gap={16} size={1} color="#334155" />
              <Controls />
              <MiniMap nodeStrokeWidth={3} zoomable pannable />
            </ReactFlow>
          </div>

          {/* Quick instructions indicator footer */}
          <div className="p-3 bg-bg-sidebar/30 border-t border-border-dark text-[10px] font-mono text-gray-500 flex items-center justify-between px-5 shrink-0">
            <span>💡 To connect: Drag from any node circular handle to another.</span>
            <span>Right-click or click to pan & zoom.</span>
          </div>

        </div>

      </div>

    </div>
  );
}
