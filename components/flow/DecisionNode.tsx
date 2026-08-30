"use client";

import { Handle, Position, type NodeProps, type Node } from "@xyflow/react";

export interface DecisionNodeData extends Record<string, unknown> {
  prompt: string;
  onPromptChange?: (id: string, newPrompt: string) => void;
}

export type CustomDecisionNode = Node<DecisionNodeData, "decision">;

export default function DecisionNode({
  id,
  data,
}: NodeProps<CustomDecisionNode>) {
  return (
    <div className="bg-white border-2 border-slate-300 rounded-xl p-4 shadow-md w-72 relative">
      {/* Target handle for incoming connections */}
      <Handle
        type="target"
        position={Position.Top}
        className="w-3 h-3 bg-slate-500 !-top-2"
      />

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Node ID: {id}
          </span>
          <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            AI Decision
          </span>
        </div>

        <textarea
          className="w-full text-xs p-2 border border-slate-200 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 bg-slate-50"
          rows={3}
          value={data.prompt ?? ""}
          onChange={(e) => data.onPromptChange?.(id, e.target.value)}
          placeholder="e.g., Is this request urgent?"
        />
      </div>

      {/* Outgoing YES handle (Green) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="YES"
        style={{ left: "30%", background: "#22c55e" }}
        className="w-3 h-3 !-bottom-2"
      />
      <div className="absolute -bottom-5 left-[24%] text-[10px] font-extrabold text-green-600">
        YES
      </div>

      {/* Outgoing NO handle (Red) */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="NO"
        style={{ left: "70%", background: "#ef4444" }}
        className="w-3 h-3 !-bottom-2"
      />
      <div className="absolute -bottom-5 left-[66%] text-[10px] font-extrabold text-red-600">
        NO
      </div>
    </div>
  );
}
