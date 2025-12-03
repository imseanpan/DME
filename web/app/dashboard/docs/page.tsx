export default function DocsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">文档</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          查看和管理文档
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6">
          <p className="text-gray-600 dark:text-gray-400">
            文档内容区域...
          </p>
        </div>
      </div>
    </div>
  )
}
