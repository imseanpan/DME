"use client";

import { useRef, useEffect, useState, useMemo, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useReactFlow,
  ReactFlowProvider,
} from "@workspace/ui/components/flow";
import { NodePanel } from "./nodePanel";
import { Toolbar } from "./toolbar";
import { NodeConfigDialog } from "./nodeConfigDialog";
import { ChainSettingsSheet } from "./chainSettingsSheet";
import { CustomNode } from "./customNode";
import { useFlowEditor } from "./useFlowEditor";
import { useFlowEditorStore } from "@/lib/stores/flowEditorStore";
import { useToast } from "@workspace/ui/components/use-toast";

interface FlowEditorProps {
  /**
   * 规则链 ID（可选）
   * 如果提供，会从服务器加载该规则链
   * 如果不提供，会创建新的规则链
   */
  chainId?: string;
}

/**
 * Flow 编辑器内部组件
 */
function FlowEditorInner({ chainId }: FlowEditorProps) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { screenToFlowPosition, zoomIn, zoomOut, fitView } = useReactFlow();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  // 从 store 获取状态和方法
  const ruleChainConfig = useFlowEditorStore((state) => state.ruleChain);
  const history = useFlowEditorStore((state) => state.history);
  const undo = useFlowEditorStore((state) => state.undo);
  const redo = useFlowEditorStore((state) => state.redo);
  const openChainSettings = useFlowEditorStore((state) => state.openChainSettings);
  
  const canUndo = history.past.length > 0;
  const canRedo = history.future.length > 0;

  // 使用 Flow Editor Hook
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDrop,
    onDragOver,
    onNodeClick,
    handleClear,
    handleSave,
    handleLoad,
    handleInitialize,
  } = useFlowEditor(screenToFlowPosition);

  // 是否已经初始化
  const isInitializedRef = useRef(false);

  // 初始化：加载或创建规则链
  useEffect(() => {
    if (isInitializedRef.current) return;
    isInitializedRef.current = true;

    if (chainId) {
      // 加载已有规则链
      setIsLoading(true);
      handleLoad(chainId)
        .then((result) => {
          if (result.success) {
            toast({
              title: "加载成功",
              description: `已加载规则链: ${ruleChainConfig.name}`,
            });
          } else {
            throw new Error(result.error || '加载失败');
          }
        })
        .catch((error) => {
          console.error('Failed to load rulechain:', error);
          toast({
            title: "加载失败",
            description: error.message,
            color: "destructive",
          });
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      // 创建新规则链
      handleInitialize();
    }
  }, [chainId, handleLoad, handleInitialize, toast, ruleChainConfig.name]);

  // 工具栏回调
  const onSave = useCallback(async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      const result = await handleSave();
      
      if (result.success) {
        toast({
          title: "保存成功",
          description: `规则链 "${ruleChainConfig.name}" 已保存`,
        });
        
        // 更新 URL（不刷新页面）
        if (typeof window !== 'undefined') {
          const url = new URL(window.location.href);
          url.searchParams.set('id', ruleChainConfig.id);
          window.history.replaceState({}, '', url.toString());
        }
      } else {
        throw new Error(result.error || '保存失败');
      }
    } catch (error) {
      console.error('Failed to save rulechain:', error);
      toast({
        title: "保存失败",
        description: error instanceof Error ? error.message : '未知错误',
        color: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  }, [handleSave, ruleChainConfig, isSaving, toast]);

  const onRun = useCallback(() => {
    toast({
      title: "运行规则链",
      description: "运行功能待实现",
    });
  }, [toast]);

  // 包装 onDrop，传入 reactFlowWrapper
  const handleDrop = useCallback(
    (event: React.DragEvent) => {
      onDrop(event, reactFlowWrapper.current);
    },
    [onDrop]
  );

  // 自定义节点类型
  const nodeTypes = useMemo(() => ({ customNode: CustomNode }), []);

  return (
    <div className="h-screen w-full flex flex-col bg-background">
      {/* 加载状态 */}
      {isLoading && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80">
          <div className="text-center">
            <div className="text-lg font-medium">加载中...</div>
          </div>
        </div>
      )}
      
      {/* 顶部工具栏 */}
      <Toolbar
        chainName={ruleChainConfig.name}
        onSave={onSave}
        onRun={onRun}
        onZoomIn={zoomIn}
        onZoomOut={zoomOut}
        onFitView={fitView}
        onClear={handleClear}
        onUndo={undo}
        onRedo={redo}
        canUndo={canUndo}
        canRedo={canRedo}
        onOpenSettings={openChainSettings}
        disabled={isLoading || isSaving}
      />

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧节点面板 */}
        <NodePanel />

        {/* 中间画布 */}
        <div className="flex-1" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onDrop={handleDrop}
            onDragOver={onDragOver}
            onNodeClick={onNodeClick}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[15, 15]}
            deleteKeyCode="Backspace"
          >
            <Background gap={15} size={1} className="bg-background" />
            <Controls className="bg-card border border-border rounded-lg shadow-sm" />
            <MiniMap
              className="bg-card border border-border rounded-lg shadow-sm"
              nodeStrokeWidth={3}
              zoomable
              pannable
            />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

/**
 * Flow 编辑器主组件
 * 封装了所有流程编辑相关的逻辑
 */
export function FlowEditor({ chainId }: FlowEditorProps) {
  return (
    <ReactFlowProvider>
      <FlowEditorInner chainId={chainId} />
      {/* 将对话框移到 Provider 级别，避免在 FlowEditorInner 渲染时触发状态更新 */}
      <NodeConfigDialog />
      <ChainSettingsSheet />
    </ReactFlowProvider>
  );
}
