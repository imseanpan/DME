"use client";

import { forwardRef } from "react";
import { MonacoEditor, type MonacoEditorProps, type MonacoEditorRef } from "./monacoEditor";

export interface JsonEditorProps extends Omit<MonacoEditorProps, "language"> {
  /** 是否格式化 JSON */
  formatOnMount?: boolean;
}

/**
 * JSON 编辑器
 * 专门用于编辑 JSON 内容的 Monaco 编辑器封装
 */
const JsonEditor = forwardRef<MonacoEditorRef, JsonEditorProps>(
  ({ formatOnMount = true, onMount, options, ...props }, ref) => {
    return (
      <MonacoEditor
        ref={ref}
        language="json"
        options={{
          formatOnPaste: true,
          formatOnType: true,
          ...options,
        }}
        onMount={(editor, monaco) => {
          if (formatOnMount) {
            // 延迟格式化，确保编辑器完全初始化
            setTimeout(() => {
              editor.getAction("editor.action.formatDocument")?.run();
            }, 100);
          }
          onMount?.(editor, monaco);
        }}
        {...props}
      />
    );
  }
);

JsonEditor.displayName = "JsonEditor";

export { JsonEditor };
export default JsonEditor;
