"use client";

import { Label } from "@workspace/ui/components/label";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { Switch } from "@workspace/ui/components/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { KeyValueEditor } from "./KeyValueEditor";
import type { NodeTypeConfig, FieldConfig } from "@/lib/nodeTypes";
import type { NodeConfig } from "@/lib/stores/flowEditorStore";

interface NodeConfigFormProps {
  config: NodeConfig;
  nodeTypeConfig: NodeTypeConfig;
  onChange: (config: NodeConfig) => void;
}

/**
 * 节点配置表单
 * 根据节点类型动态渲染配置字段
 */
export function NodeConfigForm({
  config,
  nodeTypeConfig,
  onChange,
}: NodeConfigFormProps) {
  // 更新配置
  const updateConfiguration = (key: string, value: unknown) => {
    onChange({
      ...config,
      configuration: {
        ...config.configuration,
        [key]: value,
      },
    });
  };

  // 渲染字段
  const renderField = (fieldKey: string, fieldConfig: FieldConfig) => {
    const value = config.configuration?.[fieldKey];
    const componentType = fieldConfig.component?.type || "input";

    // 输入框
    if (componentType === "input") {
      return (
        <Input
          removeWrapper
          value={(value as string) || ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            updateConfiguration(fieldKey, e.target.value)
          }
          placeholder={fieldConfig.desc}
        />
      );
    }

    // 密码框
    if (componentType === "password") {
      return (
        <Input
          removeWrapper
          type="password"
          value={(value as string) || ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            updateConfiguration(fieldKey, e.target.value)
          }
          placeholder={fieldConfig.desc}
        />
      );
    }

    // 数字输入框
    if (componentType === "number") {
      return (
        <Input
          removeWrapper
          type="number"
          value={(value as number) || ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            updateConfiguration(fieldKey, Number(e.target.value))
          }
          placeholder={fieldConfig.desc}
        />
      );
    }

    // 文本域
    if (componentType === "textarea") {
      return (
        <Textarea
          value={(value as string) || ""}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            updateConfiguration(fieldKey, e.target.value)
          }
          placeholder={fieldConfig.desc}
          rows={fieldConfig.component?.rows || 3}
        />
      );
    }

    // 脚本编辑器（暂时用 textarea）
    if (componentType === "script") {
      return (
        <Textarea
          value={(value as string) || ""}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            updateConfiguration(fieldKey, e.target.value)
          }
          placeholder={fieldConfig.desc}
          rows={fieldConfig.component?.rows || 8}
          className="font-mono text-sm"
        />
      );
    }

    // 开关
    if (componentType === "switch") {
      return (
        <div className="flex items-center gap-2">
          <Switch
            checked={!!value}
            onCheckedChange={(checked: boolean) =>
              updateConfiguration(fieldKey, checked)
            }
          />
          <span className="text-sm text-muted-foreground">
            {value ? "是" : "否"}
          </span>
        </div>
      );
    }

    // 选择框
    if (componentType === "select") {
      return (
        <Select
          value={(value as string) || ""}
          onValueChange={(newValue: string) =>
            updateConfiguration(fieldKey, newValue)
          }
        >
          <SelectTrigger>
            <SelectValue placeholder={fieldConfig.desc || "请选择"} />
          </SelectTrigger>
          <SelectContent>
            {fieldConfig.component?.options?.map((option) => (
              <SelectItem key={option.value} value={String(option.value)}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    // 键值对编辑器
    if (componentType === "keyvalue") {
      return (
        <KeyValueEditor
          value={(value as Record<string, string>) || {}}
          onChange={(newValue: Record<string, string>) =>
            updateConfiguration(fieldKey, newValue)
          }
          keyPlaceholder="字段名"
          valuePlaceholder="表达式"
        />
      );
    }

    // 默认返回输入框
    return (
      <Input
        removeWrapper
        value={(value as string) || ""}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          updateConfiguration(fieldKey, e.target.value)
        }
        placeholder={fieldConfig.desc}
      />
    );
  };

  return (
    <div className="space-y-4">
      {/* 动态渲染字段 */}
      {Object.entries(nodeTypeConfig.fields).map(([fieldKey, fieldConfig]) => {
        if (fieldConfig.hide) return null;

        return (
          <div key={fieldKey} className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-1">
              {fieldConfig.label}
              {fieldConfig.rules?.some((r) => r.required) && (
                <span className="text-destructive">*</span>
              )}
            </Label>
            {renderField(fieldKey, fieldConfig)}
            {fieldConfig.desc && (
              <p className="text-xs text-muted-foreground leading-relaxed">
                {fieldConfig.desc}
              </p>
            )}
          </div>
        );
      })}

      {/* 如果没有配置字段 */}
      {Object.keys(nodeTypeConfig.fields).length === 0 && (
        <div className="text-sm text-muted-foreground text-center py-4">
          该节点类型无需额外配置
        </div>
      )}
    </div>
  );
}
