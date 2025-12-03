# 页面框架使用说明

## 结构说明

已创建完整的后台管理系统页面框架,包含:

### 布局组件 (`components/layout/`)

1. **Header** (`header.tsx`) - 顶部导航栏
   - 左侧:菜单切换按钮(移动端)和 Logo
   - 右侧:用户操作区域

2. **Sidebar** (`sidebar.tsx`) - 左侧菜单栏
   - 支持响应式设计(移动端可收起)
   - 菜单项带激活状态显示
   - 包含首页、用户管理、文档、设置等菜单

3. **DashboardLayout** (`dashboard-layout.tsx`) - 主布局容器
   - 整合 Header 和 Sidebar
   - 管理侧边栏开关状态
   - 响应式适配

### 页面路由 (`app/dashboard/`)

- `/dashboard` - 仪表盘首页(带统计卡片和活动列表)
- `/dashboard/users` - 用户管理页面
- `/dashboard/docs` - 文档页面
- `/dashboard/settings` - 设置页面

### 工具函数 (`lib/utils.ts`)

- `cn()` - 用于合并 Tailwind CSS 类名的工具函数

## 使用方式

访问 `http://localhost:3000/dashboard` 即可查看效果。

## 自定义

1. **修改菜单**: 编辑 `components/layout/sidebar.tsx` 中的 `menuItems` 数组
2. **添加新页面**: 在 `app/dashboard/` 下创建新文件夹和 `page.tsx`
3. **修改样式**: 调整各组件中的 Tailwind CSS 类名
4. **更改标题**: 修改 `components/layout/header.tsx` 中的标题文本

## 响应式特性

- 桌面端(≥1024px): 侧边栏固定显示
- 移动端(<1024px): 侧边栏可通过按钮切换,带遮罩层
