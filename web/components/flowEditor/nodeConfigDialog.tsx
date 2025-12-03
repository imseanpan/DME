"use client";

import { useState, useCallback, useEffect } from "react";
import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@workspace/ui/components/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@workspace/ui/components/tabs";
import { Label } from "@workspace/ui/components/label";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { Switch } from "@workspace/ui/components/switch";
import { useFlowEditorStore, type NodeConfig } from "@/lib/stores/flowEditorStore";
import { getNodeTypeConfig } from "@/lib/nodeTypes";
import { NodeConfigForm } from "./nodeConfigForms/NodeConfigForm";
import { useToast } from "@workspace/ui/components/use-toast";

interface NodeConfigDialogProps {
  /** 自定义类名 */
  className?: string;
}

/**
 * 节点配置弹框
 * 支持 JSON 配置编辑和不同节点类型的专用配置
 */
export function NodeConfigDialog({ className }: NodeConfigDialogProps) {
  const {
    dialogs,
    selectedNode,
    selectedNodeConfig,
    closeNodeConfig,
    updateNode,
    setSelectedNodeConfig,
  } = useFlowEditorStore();

  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("config");
  const [currentConfig, setCurrentConfig] = useState<NodeConfig | null>(null);
  const [debugMode, setDebugMode] = useState(false);

  // 节点类型
  const nodeType = String(selectedNode?.data?.nodeType || "");
  const nodeTypeConfig = getNodeTypeConfig(nodeType);

  // 初始化配置
  useEffect(() => {
    if (dialogs.nodeConfigOpen && selectedNode) {
      const config: NodeConfig = selectedNodeConfig || {
        id: selectedNode.id,
        type: String(selectedNode.data?.nodeType || "unknown"),
        name: String(selectedNode.data?.label || "未命名"),
        debugMode: false,
        configuration: {},
        additionalInfo: {
          description: "",
        },
      };

      setCurrentConfig(config);
      setDebugMode(config.debugMode || false);
    }
  }, [dialogs.nodeConfigOpen, selectedNode, selectedNodeConfig]);

  // 保存配置
  const handleSave = useCallback(() => {
    if (!selectedNode || !currentConfig) return;

    try {
      // 验证必填字段
      if (nodeTypeConfig) {
        for (const [fieldKey, fieldConfig] of Object.entries(nodeTypeConfig.fields)) {
          if (fieldConfig.rules?.some((r) => r.required)) {
            const value = currentConfig.configuration?.[fieldKey];
            if (!value || (typeof value === 'string' && !value.trim())) {
              toast({
                title: "验证失败",
                description: `${fieldConfig.label} 是必填项`,
                color: "destructive",
              });
              return;
            }
          }
        }
      }

      // 合并调试模式
      const finalConfig = {
        ...currentConfig,
        debugMode,
      };

      // 更新节点
      updateNode(selectedNode.id, {
        data: {
          ...selectedNode.data,
          label: finalConfig.name,
          nodeType: finalConfig.type,
          config: finalConfig,
        },
      });

      // 更新选中的节点配置
      setSelectedNodeConfig(finalConfig);

      toast({
        title: "保存成功",
        description: "节点配置已更新",
      });

      closeNodeConfig();
    } catch (e) {
      console.error("Failed to save config:", e);
      toast({
        title: "保存失败",
        description: e instanceof Error ? e.message : "未知错误",
        color: "destructive",
      });
    }
  }, [
    selectedNode,
    currentConfig,
    debugMode,
    nodeTypeConfig,
    updateNode,
    setSelectedNodeConfig,
    closeNodeConfig,
    toast,
  ]);

  if (!selectedNode || !currentConfig) return null;

  return (
    <Dialog open={dialogs.nodeConfigOpen} onOpenChange={(open: boolean) => !open && closeNodeConfig()}>
      <DialogContent className="max-w-[520px] max-h-[90vh] flex flex-col p-0 gap-0">
        {/* 隐藏的标题和描述（用于无障碍） */}
        <DialogHeader className="sr-only">
          <DialogTitle>节点配置</DialogTitle>
          <DialogDescription>编辑节点配置信息</DialogDescription>
        </DialogHeader>

        {/* 顶部标题栏 - 类似 base-info */}
        <div className="flex-none rounded-t-xl border-b bg-card">
          <div className="flex items-center px-4 pt-4 gap-2">
            {/* 节点图标 */}
            <div className="h-6 w-6 flex-none rounded-md bg-primary" />
            
            {/* 节点名称输入 */}
            <div className="flex-grow overflow-auto">
              <Input
                removeWrapper
                value={currentConfig.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setCurrentConfig({ ...currentConfig, name: e.target.value })
                }
                placeholder="添加标题..."
                className="h-6 px-1 text-base font-semibold border-transparent hover:bg-muted/50 focus-visible:border-border focus-visible:bg-background"
              />
            </div>

          </div>

          {/* 节点描述 */}
          <div className="p-2">
            <Textarea
              value={currentConfig.additionalInfo?.description || ""}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                setCurrentConfig({
                  ...currentConfig,
                  additionalInfo: {
                    ...currentConfig.additionalInfo,
                    description: e.target.value,
                  },
                })
              }
              placeholder="添加描述..."
              rows={2}
              className="resize-none"
            />
          </div>
        </div>
        
        {/* Tab 切换 */}
        <div className="flex-none px-2 pt-2">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="config">详情</TabsTrigger>
              <TabsTrigger value="debug">调试日志</TabsTrigger>
              <TabsTrigger value="help">帮助</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "config" && (
            <div className="p-4 space-y-4">
              {/* 节点 ID */}
              <div className="space-y-2">
                <Label className="text-sm font-medium">节点ID</Label>
                <Input
                  removeWrapper
                  value={currentConfig.id}
                  disabled
                  className="bg-muted text-sm"
                />
              </div>

              {/* 调试模式 */}
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium">调试模式</Label>
                <Switch
                  checked={debugMode}
                  onCheckedChange={setDebugMode}
                />
              </div>

              {/* 动态配置表单 */}
              {nodeTypeConfig ? (
                <NodeConfigForm
                  config={currentConfig}
                  nodeTypeConfig={nodeTypeConfig}
                  onChange={setCurrentConfig}
                />
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">
                  未知的节点类型: {nodeType}
                </div>
              )}
            </div>
          )}

          {activeTab === "debug" && (
            <div className="p-4">
              <div className="text-sm text-muted-foreground text-center py-8">
                调试日志功能待实现
              </div>
            </div>
          )}

          {activeTab === "help" && (
            <div className="p-4">
              {nodeTypeConfig?.desc ? (
                <div
                  className="prose prose-sm max-w-none text-sm"
                  // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{ __html: nodeTypeConfig.desc }}
                />
              ) : (
                <div className="text-sm text-muted-foreground text-center py-8">
                  暂无帮助文档
                </div>
              )}
            </div>
          )}
        </div>

        {/* 底部按钮 */}
        <div className="flex-none border-t p-4 flex justify-end gap-2">
          <Button variant="outline" onClick={closeNodeConfig}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default NodeConfigDialog;
