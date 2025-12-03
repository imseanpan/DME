"use client";

import { forwardRef } from "react";
import { MonacoEditor, type MonacoEditorProps, type MonacoEditorRef } from "./monacoEditor";

export interface ExprEditorProps extends Omit<MonacoEditorProps, "language"> {
  /** 占位符提示 */
  placeholder?: string;
}

/**
 * Expr 表达式编辑器
 * 专门用于编辑 RuleGo Expr 表达式的 Monaco 编辑器封装
 * 
 * 支持:
 * - RuleGo 内置变量: ${id}, ${msg}, ${metadata} 等
 * - Expr 内置函数: filter, map, upper, lower 等
 * - 语法高亮和自动补全
 */
const ExprEditor = forwardRef<MonacoEditorRef, ExprEditorProps>(
  ({ options, height = "100px", ...props }, ref) => {
    return (
      <MonacoEditor
        ref={ref}
        language="expr"
        height={height}
        options={{
          lineNumbers: "off",
          glyphMargin: false,
          folding: false,
          lineDecorationsWidth: 0,
          lineNumbersMinChars: 0,
          renderLineHighlight: "none",
          scrollbar: {
            vertical: "hidden",
            horizontal: "auto",
            handleMouseWheel: false,
          },
          overviewRulerLanes: 0,
          hideCursorInOverviewRuler: true,
          overviewRulerBorder: false,
          ...options,
        }}
        {...props}
      />
    );
  }
);

ExprEditor.displayName = "ExprEditor";

export { ExprEditor };
export default ExprEditor;
