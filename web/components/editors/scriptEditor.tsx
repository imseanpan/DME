"use client";

import { forwardRef } from "react";
import { MonacoEditor, type MonacoEditorProps, type MonacoEditorRef } from "./monacoEditor";

export interface ScriptEditorProps extends Omit<MonacoEditorProps, "language"> {
  /** 脚本语言 */
  scriptLanguage?: "javascript" | "typescript";
}

/**
 * 脚本编辑器
 * 专门用于编辑 JavaScript/TypeScript 脚本的 Monaco 编辑器封装
 */
const ScriptEditor = forwardRef<MonacoEditorRef, ScriptEditorProps>(
  ({ scriptLanguage = "javascript", options, height = "300px", ...props }, ref) => {
    return (
      <MonacoEditor
        ref={ref}
        language={scriptLanguage}
        height={height}
        options={{
          minimap: { enabled: false },
          ...options,
        }}
        {...props}
      />
    );
  }
);

ScriptEditor.displayName = "ScriptEditor";

export { ScriptEditor };
export default ScriptEditor;
