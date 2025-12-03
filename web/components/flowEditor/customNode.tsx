"use client";

import { memo } from "react";
import { Handle, Position, type NodeProps } from "@workspace/ui/components/flow";

export const CustomNode = memo(({ data }: NodeProps) => {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-stone-400 min-w-[150px]">
      {/* 上方连接点 - 既可作为起点也可作为终点 */}
      <Handle
        type="target"
        position={Position.Top}
        id="top-target"
        className="w-3 h-3 !bg-blue-500"
      />
      <Handle
        type="source"
        position={Position.Top}
        id="top-source"
        className="w-3 h-3 !bg-blue-500"
      />
      
      {/* 左侧连接点 - 既可作为起点也可作为终点 */}
      <Handle
        type="target"
        position={Position.Left}
        id="left-target"
        className="w-3 h-3 !bg-blue-500"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="left-source"
        className="w-3 h-3 !bg-blue-500"
      />
      
      {/* 节点内容 */}
      <div className="text-sm font-medium">{String(data.label || "")}</div>
      
      {/* 右侧连接点 - 既可作为起点也可作为终点 */}
      <Handle
        type="target"
        position={Position.Right}
        id="right-target"
        className="w-3 h-3 !bg-blue-500"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="right-source"
        className="w-3 h-3 !bg-blue-500"
      />
      
      {/* 下方连接点 - 既可作为起点也可作为终点 */}
      <Handle
        type="target"
        position={Position.Bottom}
        id="bottom-target"
        className="w-3 h-3 !bg-blue-500"
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="bottom-source"
        className="w-3 h-3 !bg-blue-500"
      />
    </div>
  );
});

CustomNode.displayName = "CustomNode";
