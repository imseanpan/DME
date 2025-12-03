"use client";

import { useState, useCallback } from "react";
import { Button } from "@workspace/ui/components/button";
import { Input } from "@workspace/ui/components/input";
import { Trash2, Plus } from "lucide-react";

interface KeyValuePair {
  key: string;
  value: string;
}

interface KeyValueEditorProps {
  value?: Record<string, string>;
  onChange?: (value: Record<string, string>) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  keyLabel?: string;
  valueLabel?: string;
}

/**
 * 键值对编辑器组件
 * 用于编辑 mapping 等配置
 */
export function KeyValueEditor({
  value = {},
  onChange,
  keyPlaceholder = "键",
  valuePlaceholder = "值",
  keyLabel = "键",
  valueLabel = "值",
}: KeyValueEditorProps) {
  // 将对象转为数组，如果为空则添加一个空行
  const [pairs, setPairs] = useState<KeyValuePair[]>(() => {
    const entries = Object.entries(value).map(([key, val]) => ({ key, value: val }));
    return entries.length > 0 ? entries : [{ key: "", value: "" }];
  });

  // 更新父组件
  const notifyChange = useCallback(
    (newPairs: KeyValuePair[]) => {
      const newValue = newPairs
        .filter((pair) => pair.key) // 只保留有 key 的项
        .reduce((acc, pair) => {
          acc[pair.key] = pair.value;
          return acc;
        }, {} as Record<string, string>);
      onChange?.(newValue);
    },
    [onChange]
  );

  // 添加新的键值对
  const handleAdd = useCallback(() => {
    const newPairs = [...pairs, { key: "", value: "" }];
    setPairs(newPairs);
    notifyChange(newPairs);
  }, [pairs, notifyChange]);

  // 删除键值对
  const handleRemove = useCallback(
    (index: number) => {
      const newPairs = pairs.filter((_, i) => i !== index);
      setPairs(newPairs);
      notifyChange(newPairs);
    },
    [pairs, notifyChange]
  );

  // 更新键
  const handleKeyChange = useCallback(
    (index: number, newKey: string) => {
      const newPairs = [...pairs];
      newPairs[index]!.key = newKey;
      setPairs(newPairs);
      notifyChange(newPairs);
    },
    [pairs, notifyChange]
  );

  // 更新值
  const handleValueChange = useCallback(
    (index: number, newValue: string) => {
      const newPairs = [...pairs];
      newPairs[index]!.value = newValue;
      setPairs(newPairs);
      notifyChange(newPairs);
    },
    [pairs, notifyChange]
  );

  return (
    <div className="w-full">
      <div className="rounded-lg border border-border overflow-hidden">
        {/* 表头 */}
        <div className="flex h-9 items-center text-xs font-medium text-muted-foreground bg-muted/50 uppercase">
          <div className="w-1/2 border-r border-border px-3">{keyLabel}</div>
          <div className="flex-1 px-3">{valueLabel}</div>
        </div>

        {/* 键值对列表 */}
        {pairs.map((pair, index) => (
          <div 
            key={`${pair.key}-${index}`} 
            className="flex items-center border-t border-border group hover:bg-muted/50 transition-colors"
          >
            {/* 键输入 */}
            <div className="w-1/2 border-r border-border">
              <div className="px-3 py-2">
                <input
                  type="text"
                  value={pair.key}
                  onChange={(e) => handleKeyChange(index, e.target.value)}
                  placeholder={keyPlaceholder}
                  className="w-full h-7 px-2 text-sm bg-transparent border-0 outline-none focus:outline-none"
                />
              </div>
            </div>
            
            {/* 值输入 + 删除按钮 */}
            <div className="flex-1">
              <div className="flex items-center px-3 py-2">
                <input
                  type="text"
                  value={pair.value}
                  onChange={(e) => handleValueChange(index, e.target.value)}
                  placeholder={valuePlaceholder}
                  className="flex-1 h-7 px-2 text-sm bg-transparent border-0 outline-none focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="flex-none ml-2 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {/* 添加按钮 */}
        <div className="border-t border-border">
          <button
            type="button"
            onClick={handleAdd}
            className="w-full py-2 text-sm text-white bg-primary hover:bg-primary/90 transition-colors"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  );
}
