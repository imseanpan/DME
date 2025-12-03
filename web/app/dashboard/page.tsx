export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div>
        <h1 className="text-2xl font-bold">仪表盘</h1>
        <p className="text-sm text-muted-foreground mt-1">
          欢迎使用后台管理系统
        </p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: '总用户', value: '1,234', color: 'bg-primary' },
          { title: '今日访问', value: '567', color: 'bg-success' },
          { title: '订单数', value: '89', color: 'bg-warning' },
          { title: '收入', value: '¥12,345', color: 'bg-info' },
        ].map((stat) => (
          <div
            key={stat.title}
            className="bg-card rounded-lg shadow p-6 border border-border"
          >
            <div className={`w-10 h-10 ${stat.color} rounded-lg mb-3`} />
            <h3 className="text-muted-foreground text-xs">
              {stat.title}
            </h3>
            <p className="text-xl font-bold mt-1">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* 内容区域 */}
      <div className="bg-card rounded-lg shadow p-6 border border-border">
        <h2 className="text-lg font-semibold mb-4">最近活动</h2>
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 p-3 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              <div className="w-8 h-8 bg-muted rounded-full" />
              <div className="flex-1">
                <p className="text-sm font-medium">活动项目 {i}</p>
                <p className="text-xs text-muted-foreground">
                  这是一条示例活动记录
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {i} 小时前
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
