"use client";

import { useSearchParams } from "next/navigation";
import { FlowEditor } from "@/components/flowEditor";

/**
 * 规则链流程编辑器页面
 * 只负责路由参数处理，所有业务逻辑在 FlowEditor 组件中
 */
export default function FlowEditorPage() {
  const searchParams = useSearchParams();
  const chainId = searchParams.get('id') || undefined;

  return <FlowEditor chainId={chainId} />;
}
