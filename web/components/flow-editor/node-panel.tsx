"use client";

import type { DragEvent } from "react";
import { ScrollArea } from "@workspace/ui/components/scroll-area";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import {
  Globe,
  MessageSquare,
  Clock,
  Filter,
  Code,
  FileJson,
  GitBranch,
  Workflow,
  Database,
  Zap,
  GripVertical,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { nodeCategories, type NodeCategory, type NodeType } from "@/lib/stores/flow-editor-store";

// Icon 映射
const iconMap: Record<string, LucideIcon> = {
  Globe,
  MessageSquare,
  Clock,
  Filter,
  Code,
  FileJson,
  GitBranch,
  Workflow,
  Database,
  Zap,
};

// 颜色映射
const colorMap: Record<string, { bg: string; text: string; bgLight: string }> = {
  green: {
    bg: "bg-green-500",
    text: "text-green-500",
    bgLight: "bg-green-500/10",
  },
  blue: {
    bg: "bg-blue-500",
    text: "text-blue-500",
    bgLight: "bg-blue-500/10",
  },
  purple: {
    bg: "bg-purple-500",
    text: "text-purple-500",
    bgLight: "bg-purple-500/10",
  },
  orange: {
    bg: "bg-orange-500",
    text: "text-orange-500",
    bgLight: "bg-orange-500/10",
  },
};

interface NodeItemProps {
  node: NodeType;
  color: string;
  onDragStart: (event: DragEvent, nodeType: string, label: string) => void;
}

function NodeItem({ node, color, onDragStart }: NodeItemProps) {
  const Icon = iconMap[node.icon] || Code;
  const colors = colorMap[color] ?? colorMap.blue!;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          draggable
          onDragStart={(e) => onDragStart(e, node.type, node.label)}
          className="flex items-center gap-2 px-3 py-2 rounded-md cursor-grab hover:bg-accent transition-colors group active:cursor-grabbing"
        >
          <GripVertical className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className={`p-1.5 rounded ${colors.bgLight}`}>
            <Icon className={`h-4 w-4 ${colors.text}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium truncate">{node.label}</div>
            <div className="text-xs text-muted-foreground truncate">{node.desc}</div>
          </div>
          <ChevronRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </TooltipTrigger>
      <TooltipContent side="right">
        <p className="font-medium">{node.label}</p>
        <p className="text-xs text-muted-foreground">{node.desc}</p>
        <p className="text-xs text-muted-foreground mt-1">类型: {node.type}</p>
      </TooltipContent>
    </Tooltip>
  );
}

interface CategorySectionProps {
  category: NodeCategory;
  onDragStart: (event: DragEvent, nodeType: string, label: string) => void;
}

function CategorySection({ category, onDragStart }: CategorySectionProps) {
  const colors = colorMap[category.color] ?? colorMap.blue!;

  return (
    <div>
      <div className="flex items-center gap-2 px-2 py-1">
        <div className={`w-2 h-2 rounded-full ${colors.bg}`} />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {category.name}
        </span>
      </div>

      <div className="mt-1 space-y-1">
        {category.nodes.map((node: any) => (
          <NodeItem
            key={node.type}
            node={node}
            color={category.color}
            onDragStart={onDragStart}
          />
        ))}
      </div>
    </div>
  );
}

interface NodePanelProps {
  /** 拖拽开始回调 */
  onDragStart?: (event: DragEvent, nodeType: string, label: string) => void;
  /** 自定义类名 */
  className?: string;
}

/**
 * 节点面板组件
 * 显示可拖拽的节点列表，按分类组织
 */
export function NodePanel({ onDragStart, className }: NodePanelProps) {
  const handleDragStart = (event: DragEvent, nodeType: string, label: string) => {
    event.dataTransfer.setData("application/reactflow-type", nodeType);
    event.dataTransfer.setData("application/reactflow-label", label);
    event.dataTransfer.effectAllowed = "move";
    onDragStart?.(event, nodeType, label);
  };

  return (
    <TooltipProvider>
      <div className={`w-64 border-r bg-card flex flex-col ${className || ""}`}>
        <div className="p-3 border-b">
          <h2 className="font-medium text-sm">节点组件</h2>
          <p className="text-xs text-muted-foreground mt-1">拖拽节点到画布</p>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2 space-y-4">
            {nodeCategories.map((category: any) => (
              <CategorySection
                key={category.name}
                category={category}
                onDragStart={handleDragStart}
              />
            ))}
          </div>
        </ScrollArea>
      </div>
    </TooltipProvider>
  );
}

export default NodePanel;
