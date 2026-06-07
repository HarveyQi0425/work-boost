# MetroHead · SEM 测量控制台

磁头（magnetic head）SEM 图片与测量数据（Excel）的批量上传、后台流水线监控与测量数据修正的纯前端 Web 应用。

> 本项目为**纯前端演示**：所有后端行为（上传服务器 / 验证 / 云端归档 / 处理入库 / 深度学习测量）均由前端用定时器与 mock 数据模拟，无需任何后端服务。

## 功能

- **任务总览** (`/`)：查看全部任务的状态、整体进度、文件数与创建时间；统计运行中 / 待修正 / 已完成数量。
- **创建任务** (`/tasks/new`)：三步向导
  1. 选择文件夹或逐个上传（模拟扫描，自动生成含无关文件的清单）
  2. 验证结果：分组展示可上传的 SEM 图片 / 测量数据 / 无关无效文件，支持删除、重传单个文件或重新扫描整个文件夹
  3. 确认上传：创建任务并启动后台异步流水线
- **任务详情** (`/tasks/:id`)：
  - 处理流水线时间线：上传服务器 → 验证 → 云端上传 → 处理入库 → 深度学习测量 → 数据修正 → 完成
  - 测量完成后展示**可编辑测量数据表**（Throat Height / Pole Width / Stripe Height / Reader Width / Write Gap），支持修正、超规格高亮、低置信度标记、逐行确认与还原
  - 全部确认后点击「完成任务」

任务流水线在后台异步推进：切换页面或刷新浏览器都不影响进度（状态通过 `localStorage` 持久化，刷新后自动恢复运行中的任务）。

## 技术栈

- React 19 + TypeScript + Vite
- shadcn/ui + Tailwind CSS v4（Radix 原语）
- react-router-dom 路由
- zustand（状态 + 持久化）驱动的流水线模拟器
- lucide-react 图标，sonner 通知

## 开发

```bash
npm install
npm run dev      # 启动开发服务器 (http://localhost:5173)
npm run build    # 类型检查 + 生产构建
npm run lint     # ESLint
npm run preview  # 预览生产构建
```

## 目录结构

```
src/
  components/
    ui/                  # shadcn/ui 组件
    app-shell.tsx        # 侧边栏 + 顶栏布局
    status-badge.tsx     # 任务状态徽章
    file-dropzone.tsx    # 上传拖拽区
    validation-panel.tsx # 文件验证结果分组
    stage-timeline.tsx   # 流水线阶段时间线
    measurement-table.tsx# 可编辑测量数据表
  pages/                 # 列表 / 创建 / 详情 / 404
  store/tasksStore.ts    # zustand store + 流水线模拟器
  lib/                   # mock 数据、状态映射、格式化工具
  types.ts               # 领域类型
```
