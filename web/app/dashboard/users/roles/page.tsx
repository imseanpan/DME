export default function RolesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">角色管理</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          管理用户角色和权限分配
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-semibold">角色列表</h2>
        </div>
        <div className="p-6">
          <div className="space-y-4">
            {['管理员', '编辑', '访客'].map((role) => (
              <div
                key={role}
                className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
              >
                <h3 className="font-medium">{role}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  角色描述信息...
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
