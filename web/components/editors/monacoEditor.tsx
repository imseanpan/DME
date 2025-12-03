"use client";

import {
  useEffect,
  useRef,
  useImperativeHandle,
  forwardRef,
  useState,
  type CSSProperties,
} from "react";
import type * as Monaco from "monaco-editor";
import { registerExprLanguage } from "@/lib/monaco/expr-language";

export interface MonacoEditorProps {
  /** 编辑器内容 */
  value?: string;
  /** 默认内容 */
  defaultValue?: string;
  /** 语言: javascript | json | expr | ... */
  language?: string;
  /** 主题: vs | vs-dark | hc-black | hc-light */
  theme?: string;
  /** 编辑器配置 */
  options?: Monaco.editor.IStandaloneEditorConstructionOptions;
  /** 宽度 */
  width?: string | number;
  /** 高度 */
  height?: string | number;
  /** 类名 */
  className?: string;
  /** 样式 */
  style?: CSSProperties;
  /** 是否只读 */
  readOnly?: boolean;
  /** 内容变化回调 */
  onChange?: (value: string, event: Monaco.editor.IModelContentChangedEvent) => void;
  /** 编辑器挂载完成回调 */
  onMount?: (editor: Monaco.editor.IStandaloneCodeEditor, monaco: typeof Monaco) => void;
  /** 编辑器销毁前回调 */
  onBeforeUnmount?: (editor: Monaco.editor.IStandaloneCodeEditor, monaco: typeof Monaco) => void;
  /** 加载中显示的内容 */
  loading?: React.ReactNode;
}

export interface MonacoEditorRef {
  /** 获取编辑器实例 */
  getEditor: () => Monaco.editor.IStandaloneCodeEditor | null;
  /** 获取 Monaco 命名空间 */
  getMonaco: () => typeof Monaco | null;
  /** 格式化代码 */
  format: () => Promise<void>;
  /** 获取当前值 */
  getValue: () => string;
  /** 设置值 */
  setValue: (value: string) => void;
  /** 聚焦 */
  focus: () => void;
}

const MonacoEditor = forwardRef<MonacoEditorRef, MonacoEditorProps>(
  (
    {
      value,
      defaultValue = "",
      language = "javascript",
      theme = "vs",
      options = {},
      width = "100%",
      height = "300px",
      className,
      style,
      readOnly = false,
      onChange,
      onMount,
      onBeforeUnmount,
      loading,
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
    const monacoRef = useRef<typeof Monaco | null>(null);
    const subscriptionRef = useRef<Monaco.IDisposable | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useImperativeHandle(ref, () => ({
      getEditor: () => editorRef.current,
      getMonaco: () => monacoRef.current,
      format: async () => {
        if (editorRef.current) {
          await editorRef.current.getAction("editor.action.formatDocument")?.run();
        }
      },
      getValue: () => editorRef.current?.getValue() ?? "",
      setValue: (val: string) => {
        if (editorRef.current) {
          editorRef.current.setValue(val);
        }
      },
      focus: () => {
        editorRef.current?.focus();
      },
    }));

    // 初始化编辑器 - 只在首次挂载时执行
    // biome-ignore lint/correctness/useExhaustiveDependencies: 只在挂载时初始化一次
    useEffect(() => {
      let isUnmounted = false;

      const initMonaco = async () => {
        // 动态导入 Monaco Editor
        const monaco = await import("monaco-editor");

        // 配置 Monaco Editor workers
        self.MonacoEnvironment = {
          getWorker(_, label) {
            if (label === "json") {
              return new Worker(
                new URL("monaco-editor/esm/vs/language/json/json.worker.js", import.meta.url),
                { type: "module" }
              );
            }
            if (label === "css" || label === "scss" || label === "less") {
              return new Worker(
                new URL("monaco-editor/esm/vs/language/css/css.worker.js", import.meta.url),
                { type: "module" }
              );
            }
            if (label === "html" || label === "handlebars" || label === "razor") {
              return new Worker(
                new URL("monaco-editor/esm/vs/language/html/html.worker.js", import.meta.url),
                { type: "module" }
              );
            }
            if (label === "typescript" || label === "javascript") {
              return new Worker(
                new URL("monaco-editor/esm/vs/language/typescript/ts.worker.js", import.meta.url),
                { type: "module" }
              );
            }
            return new Worker(
              new URL("monaco-editor/esm/vs/editor/editor.worker.js", import.meta.url),
              { type: "module" }
            );
          },
        };

        if (isUnmounted || !containerRef.current) return;

        monacoRef.current = monaco;

        // 注册 Expr 语言
        registerExprLanguage(monaco);

        // 创建编辑器实例
        const editor = monaco.editor.create(containerRef.current, {
          value: value ?? defaultValue,
          language,
          theme,
          automaticLayout: true,
          minimap: { enabled: false },
          scrollBeyondLastLine: false,
          fontSize: 13,
          tabSize: 2,
          lineNumbers: "on",
          readOnly,
          wordWrap: "on",
          ...options,
        });

        editorRef.current = editor;
        setIsLoading(false);

        // 监听内容变化
        subscriptionRef.current = editor.onDidChangeModelContent((event) => {
          const currentValue = editor.getValue();
          onChange?.(currentValue, event);
        });

        onMount?.(editor, monaco);
      };

      initMonaco();

      return () => {
        isUnmounted = true;
        if (editorRef.current && monacoRef.current) {
          onBeforeUnmount?.(editorRef.current, monacoRef.current);
        }
        subscriptionRef.current?.dispose();
        editorRef.current?.dispose();
      };
    }, []);

    // 更新语言
    useEffect(() => {
      if (editorRef.current && monacoRef.current) {
        const model = editorRef.current.getModel();
        if (model) {
          monacoRef.current.editor.setModelLanguage(model, language);
        }
      }
    }, [language]);

    // 更新主题
    useEffect(() => {
      if (monacoRef.current) {
        monacoRef.current.editor.setTheme(theme);
      }
    }, [theme]);

    // 更新受控值
    useEffect(() => {
      if (editorRef.current && value !== undefined) {
        const currentValue = editorRef.current.getValue();
        if (value !== currentValue) {
          // 保存光标位置
          const position = editorRef.current.getPosition();
          editorRef.current.setValue(value);
          // 恢复光标位置
          if (position) {
            editorRef.current.setPosition(position);
          }
        }
      }
    }, [value]);

    // 更新配置
    useEffect(() => {
      if (editorRef.current) {
        editorRef.current.updateOptions({ ...options, readOnly });
      }
    }, [options, readOnly]);

    return (
      <div
        className={className}
        style={{
          width,
          height,
          position: "relative",
          ...style,
        }}
      >
        {isLoading && loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80 z-10">
            {loading}
          </div>
        )}
        <div ref={containerRef} className="w-full h-full" />
      </div>
    );
  }
);

MonacoEditor.displayName = "MonacoEditor";

export { MonacoEditor };
export default MonacoEditor;
