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
import { Separator } from "@workspace/ui/components/separator";
import { useFlowEditorStore, type NodeConfig } from "@/lib/stores/flowEditorStore";

// TODO: 暂时注释掉 Monaco 编辑器，用 Textarea 替代排查问题
// import dynamic from "next/dynamic";
// import { Skeleton } from "@workspace/ui/components/skeleton";
// import type { MonacoEditorRef } from "@/components/editors";
// const JsonEditor = dynamic(...);
// const ExprEditor = dynamic(...);
// const ScriptEditor = dynamic(...);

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

  // TODO: 暂时注释掉 Monaco refs
  // const jsonEditorRef = useRef<MonacoEditorRef>(null);
  // const exprEditorRef = useRef<MonacoEditorRef>(null);
  // const scriptEditorRef = useRef<MonacoEditorRef>(null);

  const [activeTab, setActiveTab] = useState("basic");
  const [configJson, setConfigJson] = useState("");
  const [nodeName, setNodeName] = useState("");
  const [nodeDesc, setNodeDesc] = useState("");
  const [exprValue, setExprValue] = useState("");
  const [scriptValue, setScriptValue] = useState("");

  // 节点类型判断
  const nodeType = String(selectedNode?.data?.nodeType || "");
  const isExprNode = nodeType.includes("expr") || nodeType.includes("Filter");
  const isScriptNode = nodeType.includes("js") || nodeType.includes("script");

  // 初始化配置
  useEffect(() => {
    if (dialogs.nodeConfigOpen && selectedNode) {
      const config: NodeConfig = selectedNodeConfig || {
        id: selectedNode.id,
        type: String(selectedNode.data?.nodeType || "unknown"),
        name: String(selectedNode.data?.label || "未命名"),
        configuration: {},
        additionalInfo: {
          description: "",
        },
      };

      setNodeName(config.name);
      setNodeDesc(config.additionalInfo?.description || "");
      setConfigJson(JSON.stringify(config, null, 2));

      // 根据节点类型设置专用编辑器的值
      if (isExprNode) {
        setExprValue(config.configuration?.expr as string || "");
      }
      if (isScriptNode) {
        setScriptValue(config.configuration?.script as string || "");
      }
    }
  }, [dialogs.nodeConfigOpen, selectedNode, selectedNodeConfig, isExprNode, isScriptNode]);

  // 保存配置
  const handleSave = useCallback(() => {
    if (!selectedNode) return;

    try {
      const config = JSON.parse(configJson) as NodeConfig;

      // 合并基础信息
      config.name = nodeName;
      config.additionalInfo = {
        ...config.additionalInfo,
        description: nodeDesc,
      };

      // 合并专用编辑器的值
      if (isExprNode && exprValue) {
        config.configuration = {
          ...config.configuration,
          expr: exprValue,
        };
      }
      if (isScriptNode && scriptValue) {
        config.configuration = {
          ...config.configuration,
          script: scriptValue,
        };
      }

      // 更新节点
      updateNode(selectedNode.id, {
        data: {
          ...selectedNode.data,
          label: config.name,
          nodeType: config.type,
          config,
        },
      });

      // 更新选中的节点配置
      setSelectedNodeConfig(config);

      closeNodeConfig();
    } catch (e) {
      console.error("Invalid JSON configuration:", e);
      // TODO: 显示错误提示
    }
  }, [
    selectedNode,
    configJson,
    nodeName,
    nodeDesc,
    exprValue,
    scriptValue,
    isExprNode,
    isScriptNode,
    updateNode,
    setSelectedNodeConfig,
    closeNodeConfig,
  ]);

  // 格式化 JSON
  const handleFormat = useCallback(() => {
    // TODO: 暂时禁用
    // jsonEditorRef.current?.format();
    try {
      const parsed = JSON.parse(configJson);
      setConfigJson(JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.error("Invalid JSON:", e);
    }
  }, [configJson]);

  if (!selectedNode) return null;

  return (
    <Dialog open={dialogs.nodeConfigOpen} onOpenChange={(open: boolean) => !open && closeNodeConfig()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>节点配置</DialogTitle>
          <DialogDescription>
            节点 ID: {selectedNode.id}
          </DialogDescription>
        </DialogHeader>
        
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="basic">基础信息</TabsTrigger>
            <TabsTrigger value="config">配置</TabsTrigger>
            {(isExprNode || isScriptNode) && (
              <TabsTrigger value="editor">编辑器</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="basic" className="space-y-4">
            <div className="space-y-2">
              <Label>节点名称</Label>
              <Input
                removeWrapper
                value={nodeName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNodeName(e.target.value)}
                placeholder="请输入节点名称"
              />
            </div>
            <div className="space-y-2">
              <Label>节点描述</Label>
              <Textarea
                value={nodeDesc}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNodeDesc(e.target.value)}
                placeholder="请输入节点描述"
                rows={3}
              />
            </div>
          </TabsContent>

          <TabsContent value="config" className="space-y-4">
            <div className="flex justify-between items-center">
              <Label>JSON 配置</Label>
              <Button variant="outline" size="sm" onClick={handleFormat}>
                格式化
              </Button>
            </div>
            <Textarea
              value={configJson}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setConfigJson(e.target.value)}
              placeholder="请输入 JSON 配置"
              rows={12}
              className="font-mono text-xs"
            />
          </TabsContent>

          {(isExprNode || isScriptNode) && (
            <TabsContent value="editor" className="space-y-4">
              {isExprNode && (
                <div className="space-y-2">
                  <Label>表达式</Label>
                  <Textarea
                    value={exprValue}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setExprValue(e.target.value)}
                    placeholder="请输入表达式"
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>
              )}
              {isScriptNode && (
                <div className="space-y-2">
                  <Label>脚本</Label>
                  <Textarea
                    value={scriptValue}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setScriptValue(e.target.value)}
                    placeholder="请输入脚本代码"
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>
              )}
            </TabsContent>
          )}
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={closeNodeConfig}>
            取消
          </Button>
          <Button onClick={handleSave}>
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default NodeConfigDialog;
