export default function UsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">用户管理</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          管理系统用户信息
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">用户列表</h2>
        </div>
        <div className="p-6">
          <p className="text-gray-600 dark:text-gray-400">
            用户列表内容区域...
          </p>
        </div>
      </div>
    </div>
  )
}
