# AI小说创作工作台 - 设计指南

## 设计理念

**核心原则：沉浸式创作，智能化辅助**
这是一个专业写作工具，设计必须服务于创作流程的流畅性。借鉴 Notion 的简洁编辑体验 + Linear 的现代美学 + ChatGPT 的对话交互，打造专注、优雅、高效的写作环境。

## 色彩系统

### Dark Mode (主要模式)
- **背景层次**
  - Primary Background: 220 15% 8% (深灰蓝，主背景)
  - Secondary Background: 220 15% 12% (编辑器/卡片背景)
  - Elevated Surface: 220 15% 16% (悬浮元素)
  
- **品牌色彩**
  - Primary: 260 60% 65% (柔和紫色，体现AI创意特性)
  - Primary Hover: 260 60% 70%
  - Accent: 180 50% 60% (青绿色，用于成功状态和积极操作)
  
- **文本层次**
  - Primary Text: 220 10% 95% (高对比度主文本)
  - Secondary Text: 220 10% 70% (辅助信息)
  - Muted Text: 220 10% 50% (提示文字)

- **功能色彩**
  - Success: 142 70% 55% (生成成功)
  - Warning: 45 90% 60% (需要注意)
  - Error: 0 70% 60% (错误提示)

### Light Mode
- Background: 220 15% 98%
- Surface: 0 0% 100%
- Text: 220 15% 15%

## 排版系统

### 字体族
- **主要界面**：-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans SC", sans-serif
- **编辑器内容**：Georgia, "Songti SC", "SimSun", serif (优雅的衬线字体，适合长文阅读)
- **代码/系统**："JetBrains Mono", "Consolas", monospace

### 字体尺寸
- 标题 H1: text-3xl (30px) font-bold
- 标题 H2: text-2xl (24px) font-semibold
- 正文: text-base (16px) leading-relaxed (1.75)
- 编辑器正文: text-lg (18px) leading-loose (2.0) - 舒适的阅读体验
- 辅助文字: text-sm (14px)
- 小字: text-xs (12px)

## 布局系统

### 间距规范
核心间距单位：**2, 3, 4, 6, 8, 12, 16**
- 组件内边距：p-4, p-6
- 组件外边距：gap-4, gap-6, gap-8
- 大区块间距：py-12, py-16

### 核心布局模式

**双栏主界面**
```
[侧边栏 320px] [主编辑区 flex-1]
```

**三区编辑界面**（可选展开AI助手）
```
[章节列表 280px] [编辑器 flex-1] [AI助手面板 400px]
```

## 组件库

### 导航与侧边栏
- **项目切换器**
  - 顶部固定，高度 60px
  - 显示当前项目标题 + AI模型状态指示器
  - 下拉菜单切换项目/新建项目
  
- **章节列表侧边栏**
  - 宽度 280px，可折叠
  - 树形结构展示章节
  - 悬停显示字数和状态图标
  - 拖拽重排序

### 编辑器核心
- **沉浸式编辑区**
  - 最大宽度 42rem (prose宽度)
  - 居中布局，两侧留白
  - 无边框设计，与背景融为一体
  - 段落间距 space-y-4
  
- **AI建议浮层**
  - 选中文本时弹出：续写/改写/扩写按钮
  - 半透明背景 bg-black/80 backdrop-blur-lg
  - 圆角 rounded-xl, 阴影 shadow-2xl

- **流式生成指示器**
  - 打字机动画效果
  - 正在生成：紫色脉冲边框
  - 可随时点击暂停/继续按钮

### AI对话面板
- **对话气泡**
  - 用户消息：右对齐，紫色背景 (Primary color)
  - AI回复：左对齐，深灰背景 (Secondary Background)
  - 圆角 rounded-2xl，内边距 p-4
  - 消息间距 space-y-3

- **输入框**
  - 底部固定，背景模糊 backdrop-blur-md
  - 多行文本框，自动扩展高度
  - 右下角：AI模型切换 + 发送按钮

### 按钮与交互
- **主要操作按钮**
  - bg-gradient-to-r from-purple-600 to-purple-500
  - 悬停提升：hover:shadow-lg hover:-translate-y-0.5
  - 圆角 rounded-lg, 内边距 px-6 py-2.5
  
- **次要按钮**
  - 透明背景 + 边框：border border-white/10
  - 悬停：hover:bg-white/5

- **图标按钮**
  - 圆形 w-10 h-10, 居中对齐
  - 悬停背景：hover:bg-white/10

### 卡片与面板
- **设定卡片**（人物/世界观）
  - 背景 bg-white/5
  - 边框 border border-white/10
  - 圆角 rounded-xl
  - 悬停提升 hover:bg-white/8 transition-all

- **AI生成历史卡片**
  - 可展开/折叠
  - 显示时间戳、模型名称、字数
  - 快速对比按钮

### 状态指示
- **章节状态徽章**
  - 草稿：灰色 bg-gray-500/20
  - 进行中：紫色 bg-purple-500/20
  - 已完成：青色 bg-cyan-500/20
  - 圆角 rounded-full, 小字 text-xs px-3 py-1

- **AI模型在线状态**
  - 绿色圆点脉冲动画（在线）
  - 红色圆点（离线/错误）

## 动画与过渡

**极简原则**：仅在必要时使用动画，保持写作专注
- 页面切换：淡入淡出 transition-opacity duration-200
- 悬停效果：transform transition duration-150
- AI生成流式：打字机效果
- **禁止**：花哨的页面过渡、分散注意力的动画

## 响应式策略

- **桌面优先**：1280px+ 完整三栏布局
- **平板**：768-1279px 双栏（隐藏AI面板，可展开）
- **移动**：<768px 单栏，底部导航

## 特殊设计要点

### 专注写作模式
- 隐藏所有侧边栏
- 编辑器全屏居中
- 半透明浮动工具栏（顶部固定）
- 背景微妙渐变（增强沉浸感）

### AI交互反馈
- 正在思考：紫色加载动画
- 生成中：逐字显示 + 脉冲光标
- 完成：轻微闪烁提示

### 无图片设计
本应用为纯文字创作工具，界面不使用装饰性图片。所有视觉层次通过色彩、间距、排版实现。唯一图形元素为图标（使用 Heroicons 库）。

## 设计参考
- **Notion**：简洁的编辑体验、优雅的排版
- **Linear**：现代的色彩系统、流畅的交互
- **Claude/ChatGPT**：自然的对话界面
- **VS Code**：专业的深色主题