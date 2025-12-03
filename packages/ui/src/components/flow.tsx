"use client";

import type * as React from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type ReactFlowProps,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { cn } from "@workspace/ui/lib/utils";

export interface FlowProps extends Omit<ReactFlowProps, "nodes" | "edges"> {
  nodes: Node[];
  edges: Edge[];
  showMiniMap?: boolean;
  showControls?: boolean;
  showBackground?: boolean;
  className?: string;
}

export function Flow({
  nodes,
  edges,
  showMiniMap = true,
  showControls = true,
  showBackground = true,
  className,
  ...props
}: FlowProps) {
  return (
    <div className={cn("h-full w-full", className)}>
      <ReactFlow nodes={nodes} edges={edges} fitView {...props}>
        {showBackground && (
          <Background
            className="bg-background"
            gap={12}
            size={1}
          />
        )}
        {showControls && <Controls className="bg-background border border-border rounded-lg shadow-sm" />}
        {showMiniMap && (
          <MiniMap
            className="bg-background border border-border rounded-lg shadow-sm"
            nodeStrokeWidth={3}
            zoomable
            pannable
          />
        )}
      </ReactFlow>
    </div>
  );
}

export {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  MarkerType,
  Handle,
  Position,
  applyNodeChanges,
  applyEdgeChanges,
} from "@xyflow/react";
export type { Node, Edge, ReactFlowProps, Connection, ReactFlowInstance, NodeProps, NodeChange, EdgeChange } from "@xyflow/react";
