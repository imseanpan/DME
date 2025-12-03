"use client";

import { MonacoEditor } from "@/components/editors/monacoEditor";

export default function EditorPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Monaco Editor 测试</h1>
      <div className="border border-gray-300 rounded-lg overflow-hidden">
      <MonacoEditor
        height="600px"
        language="typescript"
        theme="vs"
        defaultValue={`// TypeScript 示例代码
interface User {
  id: number;
  name: string;
  email: string;
}

function greet(user: User): string {
  return \`Hello, \${user.name}!\`;
}

const user: User = {
  id: 1,
  name: "张三",
  email: "zhangsan@example.com"
};

console.log(greet(user));
`}
        onChange={(value) => {
          console.log("内容已更新:", value.length, "字符");
        }}
      />
      </div>
    </div>
  );
}
