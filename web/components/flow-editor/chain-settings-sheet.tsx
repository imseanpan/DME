"use client";

import { useCallback, useMemo } from "react";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { Separator } from "@workspace/ui/components/separator";
import { Switch } from "@workspace/ui/components/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@workspace/ui/components/sheet";
import { Textarea } from "@workspace/ui/components/textarea";
import { JsonEditor } from "@/components/editors";
import { useFlowEditorStore } from "@/lib/stores/flow-editor-store";

interface ChainSettingsSheetProps {
  /** 自定义类名 */
  className?: string;
}

/**
 * 规则链设置侧边栏
 */
export function ChainSettingsSheet({ className }: ChainSettingsSheetProps) {
  const {
    dialogs,
    ruleChain,
    nodes,
    edges,
    closeChainSettings,
    setRuleChain,
  } = useFlowEditorStore();

  // 生成完整的规则链 JSON
  const chainJson = useMemo(() => {
    return JSON.stringify(
      {
        ruleChain: {
          id: ruleChain.id,
          name: ruleChain.name,
          description: ruleChain.description,
          debugMode: ruleChain.debugMode,
          configuration: ruleChain.configuration,
        },
        metadata: {
          nodes: nodes.map((node: any) => {
            const data = node.data as Record<string, unknown> | undefined;
            const config = data?.config as Record<string, unknown> | undefined;
            return {
              id: node.id,
              type: String(data?.nodeType || node.type || ""),
              name: String(data?.label || "未命名"),
              position: node.position,
              configuration: config?.configuration || {},
            };
          }),
          connections: edges.map((edge: any) => {
            const data = edge.data as Record<string, unknown> | undefined;
            return {
              fromId: edge.source,
              toId: edge.target,
              type: String(data?.relationType || "Success"),
            };
          }),
        },
      },
      null,
      2
    );
  }, [ruleChain, nodes, edges]);

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setRuleChain({ name: e.target.value });
    },
    [setRuleChain]
  );

  const handleDescChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setRuleChain({ description: e.target.value });
    },
    [setRuleChain]
  );

  const handleDebugModeChange = useCallback(
    (checked: boolean) => {
      setRuleChain({ debugMode: checked });
    },
    [setRuleChain]
  );

  const handleCopyJson = useCallback(() => {
    navigator.clipboard.writeText(chainJson);
    // TODO: 显示成功提示
  }, [chainJson]);

  const handleDownloadJson = useCallback(() => {
    const blob = new Blob([chainJson], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ruleChain.name || "rule-chain"}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [chainJson, ruleChain.name]);

  return (
    <Sheet 
      open={dialogs.chainSettingsOpen} 
      onOpenChange={(open: boolean) => !open && closeChainSettings()}
      modal={false}
    >
      <SheetContent 
        className={`w-[450px] sm:max-w-[450px] flex flex-col ${className || ""}`}
        onOpenAutoFocus={(e: Event) => e.preventDefault()}
        onCloseAutoFocus={(e: Event) => e.preventDefault()}
        onPointerDownOutside={(e: Event) => e.preventDefault()}
        onInteractOutside={(e: Event) => e.preventDefault()}
      >
        <SheetHeader>
          <SheetTitle>规则链设置</SheetTitle>
          <SheetDescription>配置规则链的基本信息和全局参数</SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-auto mt-6 space-y-6">
          {/* 基础信息 */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">基础信息</h3>

            <div className="space-y-2">
              <Label htmlFor="chainName">规则链名称</Label>
              <Input
                id="chainName"
                value={ruleChain.name}
                onChange={handleNameChange}
                placeholder="请输入规则链名称"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="chainId">规则链 ID</Label>
              <Input
                id="chainId"
                value={ruleChain.id}
                disabled
                className="bg-muted"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="chainDesc">描述</Label>
              <Textarea
                id="chainDesc"
                value={ruleChain.description}
                onChange={handleDescChange}
                placeholder="请输入规则链描述"
                rows={3}
              />
            </div>
          </div>

          <Separator />

          {/* 调试设置 */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">调试设置</h3>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>调试模式</Label>
                <p className="text-xs text-muted-foreground">
                  开启后可以查看每个节点的执行日志
                </p>
              </div>
              <Switch
                checked={ruleChain.debugMode}
                onCheckedChange={handleDebugModeChange}
              />
            </div>
          </div>

          <Separator />

          {/* 统计信息 */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium">统计信息</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-muted">
                <div className="text-2xl font-bold">{nodes.length}</div>
                <div className="text-xs text-muted-foreground">节点数量</div>
              </div>
              <div className="p-3 rounded-lg bg-muted">
                <div className="text-2xl font-bold">{edges.length}</div>
                <div className="text-xs text-muted-foreground">连接数量</div>
              </div>
            </div>
          </div>

          <Separator />

          {/* JSON 预览 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>规则链 JSON</Label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopyJson}>
                  复制
                </Button>
                <Button variant="outline" size="sm" onClick={handleDownloadJson}>
                  下载
                </Button>
              </div>
            </div>
            <div className="border rounded-lg overflow-hidden">
              <JsonEditor
                value={chainJson}
                height="250px"
                readOnly
                options={{
                  minimap: { enabled: false },
                  fontSize: 11,
                  lineNumbers: "off",
                  folding: true,
                  wordWrap: "on",
                }}
              />
            </div>
          </div>
        </div>

        <SheetFooter className="mt-4">
          <Button variant="outline" onClick={closeChainSettings}>
            关闭
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export default ChainSettingsSheet;
