"use client";

import { useState, useCallback, useEffect } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  Panel,
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  Node,
  Edge,
  Connection,
  type NodeChange,
  type EdgeChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import DecisionNode from "./DecisionNode";

const nodeTypes = { decision: DecisionNode };
const FLOW_KEY = "ai-decision-flow-save";

const initialDefaultNodes: Node[] = [
  {
    id: "node-1",
    type: "decision",
    position: { x: 250, y: 50 },
    data: { prompt: "Is this an urgent support ticket?" },
  },
];

export default function FlowCanvas() {
  const [nodes, setNodes] = useState<Node[]>(initialDefaultNodes);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [logs, setLogs] = useState<string[]>(["System initialized."]);

  const addLog = useCallback((message: string) => {
    setLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] ${message}`,
      ...prev,
    ]);
  }, []);

  // Safe, isolated initial load effect deferred to avoid cascading renders
  useEffect(() => {
    const timer = setTimeout(() => {
      const saved = localStorage.getItem(FLOW_KEY);
      if (saved) {
        try {
          const flow = JSON.parse(saved);
          if (flow.nodes?.length > 0) setNodes(flow.nodes);
          if (flow.edges?.length > 0) setEdges(flow.edges);
          setLogs((prev) => [
            `[${new Date().toLocaleTimeString()}] Workflow restored from local storage.`,
            ...prev,
          ]);
        } catch (err) {
          console.error("Failed to restore workflow", err);
        }
      }
    }, 0); // 0ms delay pushes this safely to the next event loop tick

    return () => clearTimeout(timer);
  }, []);

  const handlePromptChange = useCallback((id: string, newPrompt: string) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, prompt: newPrompt } }
          : node,
      ),
    );
  }, []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) =>
      setNodes((nds) => applyNodeChanges(changes, nds)),
    [],
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) =>
      setEdges((eds) => applyEdgeChanges(changes, eds)),
    [],
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const label = params.sourceHandle;
      const strokeColor = label === "YES" ? "#22c55e" : "#ef4444";
      const newEdge = {
        ...params,
        label,
        animated: true,
        style: { stroke: strokeColor, strokeWidth: 2 },
      };
      setEdges((eds) => addEdge(newEdge, eds));
      addLog(`Connected ${params.source} (${label}) to ${params.target}`);
    },
    [addLog],
  );

  const addNode = () => {
    const newNodeId = `node-${nodes.length + 1}`;
    const newNode: Node = {
      id: newNodeId,
      type: "decision",
      position: { x: 100 + nodes.length * 40, y: 150 + nodes.length * 40 },
      data: { prompt: "Enter new decision prompt..." },
    };
    setNodes((nds) => [...nds, newNode]);
    addLog(`Added new node: ${newNodeId}`);
  };

  const handleSave = useCallback(() => {
    const flow = { nodes, edges };
    localStorage.setItem(FLOW_KEY, JSON.stringify(flow));
    addLog("Workflow saved to local storage.");
  }, [nodes, edges, addLog]);

  const handleExport = useCallback(() => {
    const flow = { nodes, edges };
    const blob = new Blob([JSON.stringify(flow, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ai-workflow.json";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addLog("Workflow exported as JSON.");
  }, [nodes, edges, addLog]);

  const executeWorkflow = async () => {
    if (nodes.length === 0) return;
    setIsRunning(true);
    addLog(`Triggering execution for ${nodes.length} nodes...`);

    try {
      const formattedNodes = nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          onPromptChange: undefined,
        },
      }));

      await fetch("/api/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nodes: formattedNodes,
          edges,
          startNodeId: nodes[0].id,
        }),
      });

      addLog("Execution dispatched to Inngest successfully.");
      alert(
        "Workflow execution started! Check your Inngest UI for the logic trace.",
      );
    } catch (err) {
      console.error(err);
      addLog("ERROR: Failed to dispatch execution.");
    } finally {
      setIsRunning(false);
    }
  };

  const nodesWithHandler = nodes.map((node) => ({
    ...node,
    data: {
      ...node.data,
      onPromptChange: handlePromptChange,
    },
  }));

  return (
    <div className="flex w-full h-[85vh] gap-4">
      {/* Canvas Area */}
      <div className="flex-1 border border-slate-200 rounded-xl overflow-hidden bg-slate-50 shadow-inner relative">
        <ReactFlow
          nodes={nodesWithHandler}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background />
          <Controls />

          {/* Top Control Panel */}
          <Panel
            position="top-left"
            className="flex gap-2 bg-white/80 p-2 rounded-lg shadow-sm backdrop-blur-sm"
          >
            <button
              onClick={addNode}
              className="px-3 py-1.5 bg-slate-800 text-white font-medium rounded hover:bg-slate-700 text-xs"
            >
              + Node
            </button>
            <div className="w-px bg-slate-300 mx-1"></div>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-slate-100 text-slate-700 font-medium rounded hover:bg-slate-200 text-xs border border-slate-200"
            >
              Save
            </button>
            <button
              onClick={handleExport}
              className="px-3 py-1.5 bg-slate-100 text-slate-700 font-medium rounded hover:bg-slate-200 text-xs border border-slate-200"
            >
              Export JSON
            </button>
            <div className="w-px bg-slate-300 mx-1"></div>
            <button
              onClick={executeWorkflow}
              disabled={isRunning}
              className="px-3 py-1.5 bg-blue-600 text-white font-medium rounded hover:bg-blue-500 disabled:opacity-50 text-xs flex items-center gap-2"
            >
              {isRunning ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>{" "}
                  Sending...
                </>
              ) : (
                "▶ Run in Inngest"
              )}
            </button>
          </Panel>
        </ReactFlow>
      </div>

      {/* Execution Logs Panel */}
      <div className="w-80 bg-slate-900 rounded-xl p-4 flex flex-col shadow-lg border border-slate-800">
        <h3 className="text-slate-100 font-semibold mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-green-400"></span> Event Logs
        </h3>
        <div className="flex-1 overflow-y-auto font-mono text-[10px] text-slate-400 flex flex-col gap-2 pr-2 custom-scrollbar">
          {logs.map((log, i) => (
            <div key={i} className="border-b border-slate-800 pb-2">
              {log}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
