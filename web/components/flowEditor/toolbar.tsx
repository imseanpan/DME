"use client";

import { Button } from "@workspace/ui/components/button";
import { Separator } from "@workspace/ui/components/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@workspace/ui/components/tooltip";
import {
  Play,
  Save,
  Undo,
  Redo,
  Settings,
  Workflow,
  Download,
  Upload,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react";
import { useFlowEditorStore } from "@/lib/stores/flowEditorStore";

interface ToolbarProps {
  /** 规则链名称 */
  chainName?: string;
  /** 保存回调 */
  onSave?: () => void;
  /** 运行回调 */
  onRun?: () => void;
  /** 导出回调 */
  onExport?: () => void;
  /** 导入回调 */
  onImport?: () => void;
  /** 清空回调 */
  onClear?: () => void;
  /** 放大回调 */
  onZoomIn?: () => void;
  /** 缩小回调 */
  onZoomOut?: () => void;
  /** 适应视图回调 */
  onFitView?: () => void;
  /** 撤销回调 */
  onUndo?: () => void;
  /** 重做回调 */
  onRedo?: () => void;
  /** 能否撤销 */
  canUndo?: boolean;
  /** 能否重做 */
  canRedo?: boolean;
  /** 打开设置回调 */
  onOpenSettings?: () => void;
  /** 禁用状态 */
  disabled?: boolean;
  /** 自定义类名 */
  className?: string;
}

/**
 * 流程编辑器工具栏
 */
export function Toolbar({
  chainName,
  onSave,
  onRun,
  onExport,
  onImport,
  onClear,
  onZoomIn,
  onZoomOut,
  onFitView,
  onUndo,
  onRedo,
  canUndo = false,
  canRedo = false,
  onOpenSettings,
  disabled = false,
  className,
}: ToolbarProps) {
  const displayName = chainName || "未命名规则链";

  return (
    <div className={`h-14 border-b bg-card flex items-center justify-between px-4 ${className || ""}`}>
      {/* 左侧: 标题和名称 */}
      <div className="flex items-center gap-2">
        <Workflow className="h-5 w-5 text-primary" />
        <h1 className="font-semibold">规则链编辑器</h1>
        <Separator orientation="vertical" className="h-6 mx-2" />
        <span className="text-sm text-muted-foreground">{displayName}</span>
      </div>

      {/* 中间: 缩放控制 */}
      <div className="flex items-center gap-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onZoomOut}
              >
                <ZoomOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>缩小</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onZoomIn}
              >
                <ZoomIn className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>放大</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onFitView}
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>适应视图</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* 右侧: 操作按钮 */}
      <div className="flex items-center gap-2">
        <TooltipProvider>
          {/* 撤销/重做 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onUndo}
                disabled={!canUndo}
              >
                <Undo className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>撤销 (Ctrl+Z)</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onRedo}
                disabled={!canRedo}
              >
                <Redo className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>重做 (Ctrl+Shift+Z)</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-6 mx-1" />

          {/* 导入/导出 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onImport}
              >
                <Upload className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>导入</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onExport}
              >
                <Download className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>导出</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onClear}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>清空画布</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-6 mx-1" />
          {/* 保存/运行 */}
          <Button variant="outline" size="sm" onClick={onSave} disabled={disabled}>
            <Save className="h-4 w-4 mr-2" />
            保存
          </Button>

          <Button size="sm" onClick={onRun} disabled={disabled}>
            <Play className="h-4 w-4 mr-2" />
            运行
          </Button>

          {/* 设置 */}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={onOpenSettings}
              >
                <Settings className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>规则链设置</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </div>
  );
}

export default Toolbar;
