# 社交媒体封面处理工具 - 需求拆解文档

## 产品概述

- **产品类型**: 图片处理工具 / 生成器
- **场景类型**: <scene_type>prototype-app</scene_type>
- **目标用户**: 内容创作者、社交媒体运营、自媒体博主
- **核心价值**: 快速将普通图片转换为符合各平台规范的社交媒体封面图
- **界面语言**: zh-CN (中文)
- **主题偏好**: light (浅色)
- **导航模式**: 无导航 (单页工具应用)
- **导航布局**: 无

---

## 页面结构总览

> **说明**：此表为页面生成的唯一数据源，包含所有页面（一级+二级）

### 若为无导航:

**页面文件**: `CoverMakerPage.tsx`

| 区域 | 说明 |
|-----|------|
| 顶部标题区 | 工具名称 + 简短使用说明 |
| 左侧操作面板 | 图片上传区 + 封面类型选择器 + 生成按钮 |
| 右侧预览面板 | 实时预览区 + 下载按钮 |

> **页面类型说明**：
> - **一级页面**：出现在导航中，用户可直接访问
> - **二级页面**：不在导航中，从一级页面跳转进入

---

## 页面布局建议

> **说明**：工具类、生成类、上传解析类、搜索列表类必须填写。用 1-3 行说明页面骨架，避免只规划输入框和按钮；生成类工具不要默认使用"上方输入、下方结果"。输入材料需要持续参照时，必须写源材料承载区与结果区的对照关系。

- **布局模式**: 左右分栏 —— 用户需要持续参照原图进行封面类型选择和效果对比，左右并列便于即时反馈
- **视觉重心**: 结果 (右侧预览区) —— 生成类工具的核心价值是看到输出结果，预览区应占据主要视觉面积
- **结果承载区**: 右侧预览面板，含带平台边框/尺寸标注的封面预览画布；初始态为示例占位 (展示一个默认封面类型的效果图，引导用户上传)
- **源材料承载区**: 左侧操作面板顶部的图片上传区，支持拖拽/点击上传，上传后显示原图缩略图供参照

---

## 插件规划

[若 Step 0.5 识别到插件需求则填写，否则省略]

本需求不涉及 AI 能力（纯前端 Canvas 合成），无需插件。

---

## 数据来源声明

| 数据/操作 | 来源类型 | 实现要求 | mock 兜底 |
|---|---|---|---|
| 用户上传的原图 | real-file | File API (`<input type="file">` accept=image/*)，读取后转为 ImageBitmap 供 Canvas 绘制 | 初始展示 1 张 source='mock' 的示例原图占位 |
| 封面类型配置列表 | demo-mock | src/data/coverTypes.ts const，定义每种封面类型的模板参数（尺寸、滤镜、文字样式、叠加元素等） | ✅ 本身就是 mock（用户说"我提供的封面类型"，当前未提供具体数据，先用预设模板） |
| 生成的封面图下载 | import-export | Canvas.toBlob() + URL.createObjectURL + a.click 触发 PNG/JPG 下载 | 无 |
| 上次选择的封面类型偏好 | local-persist | localStorage key=__app_covermaker_lastType，记录用户上次选择的类型 ID | 无 |

> 类型选择 + 兜底约束见上方"数据来源声明方法论"段 (含「插件规划」时对应行 MUST type=`real-plugin` + mock 兜底=无/失败提示).

**自检确认**：
1. 输入是否含自由文本/图片？→ 是（上传图片），但后续处理是**规则化合成**（Canvas 绘制 + 模板参数应用），不涉及语义判定/分类/生成自然语言 → 不需要 AI 插件
2. 是否需要判断/分类/评分？→ 否，用户手动选择封面类型
3. 是否需要生成自然语言？→ 否
4. 用户原话是否含"智能/AI/自动"？→ 否

结论：本工具为纯前端 Canvas 图片合成工具，所有核心功能均可通过浏览器原生 API 实现，无需 AI 插件。

---

## 功能列表

> **说明**：每个页面/区块的功能点，供页面生成使用

- **页面/区块**: CoverMakerPage
  - **页面目标**: 让用户上传图片、选择封面类型、预览并下载社交媒体封面图
  - **功能点**:
    - **上传图片**: 支持拖拽或点击上传 JPG/PNG/WebP 图片，上传后在左侧显示原图缩略图，右侧预览区切换为用户图片的合成效果
    - **选择封面类型**: 以卡片网格/下拉列表展示所有可用封面类型（如：小红书竖版、微信公众号横版、B站视频封面、Instagram 方形等），每个选项含缩略预览；选中后右侧预览区实时更新合成效果
    - **实时预览**: 右侧 Canvas 按所选封面类型的尺寸比例渲染合成效果（含裁剪/缩放适配、滤镜叠加、装饰元素等），保持原始图片居中裁切不变形
    - **下载封面图**: 点击"下载封面"按钮，将 Canvas 内容导出为 PNG 文件并触发浏览器下载，文件名格式为 `cover_[类型名]_[时间戳].png`
    - **记住上次选择**: 自动读取 localStorage 中保存的上次封面类型 ID，打开页面时默认选中该类型；每次切换类型时更新存储值

---

## 数据共享配置

[无需求时省略]

| 存储键名 | 数据说明 | 使用页面 |
|---------|---------|---------|
| `__global_covermaker_lastType` | 上次选择的封面类型 ID，类型为 `string` | CoverMakerPage |

```ts
// 必须在此定义对象类型的 TypeScript 接口，供 Code Agent 使用
// 注意：基础类型（string/number/boolean等）不需要定义 interface
interface ICoverType {
  /** 封面类型唯一标识 */
  id: string;
  /** 显示名称 */
  name: string;
  /** 适用平台 */
  platform: string;
  /** 目标宽度 (px) */
  width: number;
  /** 目标高度 (px) */
  height: number;
  /** 缩略预览图路径 */
  thumbnail?: string;
}

-------

<scene_type>prototype-app</scene_type>

# UI 设计指南

## 1. 设计推导依据

- **参考意图**: Free Direction —— 无参考材料，从社交媒体封面创作工具语义自主推导
- **核心情绪 / 应用类型**: 轻量创作工具，强调“即时反馈”与“成品预览感”，降低设计门槛
- **独特记忆点**: 画布即界面——编辑区本身就是最终封面的 1:1 实时镜像，控件退居侧边或底部

## 2. Art Direction

- **方向名**: Studio Canvas
- **Design Style**: Soft Blocks + Swiss Minimalist —— 柔色块承载操作区，瑞士极简保证预览区零干扰
- **DNA 参数**: rounded-xl / shadow-sm / gap-5 / font-sans geometric / subtle border highlight
- **应用类型**: Tool —— 左/上控件 + 右/下实时预览的双栏或响应式堆叠布局

## 3. Color System

**色彩关系**: 暖灰中性底 + 靛蓝主行动色 + 同色系极浅反馈底 + 纯白画布承载面
**配色设计理由**: 暖灰 bg 减少长时间编辑的视觉疲劳；靛蓝 primary 明确上传、生成、下载等关键动作；纯白 card 模拟真实封面纸张，让预览结果成为视觉焦点
**主色推导**: 靛蓝取自数字创作工具的“专业但不冰冷”语义，饱和度适中避免抢夺封面内容注意力
**使用比例**: 60% 暖灰中性 / 30% 白+浅靛辅助 / 10% 靛蓝主行动

| 角色 | CSS 变量 | Tailwind Class | HSL 值 | 设计说明 |
|---|---|---|---|---|
| bg | `--background` | `bg-background` | hsl(220 14% 96%) | 页面底色，柔和暖灰 |
| card | `--card` | `bg-card` | hsl(0 0% 100%) | 预览画布、控件面板、弹层 |
| text | `--foreground` | `text-foreground` | hsl(224 20% 15%) | 标题与正文，高对比可读 |
| textMuted | `--muted-foreground` | `text-muted-foreground` | hsl(220 10% 46%) | 说明文字、占位符、模板标签 |
| primary | `--primary` | `bg-primary` / `text-primary` | hsl(230 72% 56%) | 上传、生成、下载按钮及激活态 |
| primaryForeground | `--primary-foreground` | `text-primary-foreground` | hsl(0 0% 100%) | primary 上的文字与图标 |
| accent | `--accent` | `bg-accent` | hsl(230 60% 95%) | hover/focus 浅底、模板选中态 |
| accentForeground | `--accent-foreground` | `text-accent-foreground` | hsl(230 50% 40%) | accent 上的次级文字与图标 |
| border | `--border` | `border-border` | hsl(220 13% 88%) | 输入框、卡片边界、分隔线 |

**语义色提示**: 成功色 hsl(152 56% 46%) / 警告色 hsl(38 92% 55%) / 错误色 hsl(4 80% 56%)；三态均保持与 primary 同明度区间（L±8%），饱和度 ±12%，避免状态色刺眼跳脱

## 4. 字体与节奏

- **font-display**: Space Grotesk —— 几何感字标强化创作工具属性，用于 Logo 与步骤标题
- **font-body**: Noto Sans SC —— 中文正文清晰可读，英文 fallback 与 display 协调
- **字号**: H1 text-3xl；H2 text-xl；body text-base；caption text-xs
- **圆角**: 大（rounded-xl）—— 传递友好低门槛感，同时保持卡片边界清晰

## 5. 全局布局契约

- **Reference Layout Use**: 按需求结构推导：顶部导航 + 主体双栏（桌面端左控件右预览 / 移动端上下堆叠）
- **Page / Section Order**: 上传 → 模板选择 → 微调 → 预览 → 导出，线性流程不跳步
- **Standard Content Zone**: max-w-6xl mx-auto，预览区占 ≥55% 宽度
- **Shell / Frame Alignment**: 内容容器与 shell 同宽，预览区可局部突破至 full-bleed 仅当画布比例需要
- **Padding & Rhythm**: px-4 md:px-8 py-6 md:py-10，控件区与预览区间距 gap-6
- **Full-bleed Zones**: 仅预览画布在窄屏下允许 w-full，内部控件仍受约束
- **Local Narrowing**: 模板选择网格 max-w-4xl，防止选项过散
- **Overflow Strategy**: 模板横向滚动使用 overflow-x-auto，不换行截断
- **Flexibility Boundary**: 移动端控件区可折叠为底部抽屉；不允许切换主色、圆角或阴影语言

## 6. 视觉与动效

- **装饰**: 微渐变按钮 + 画布投影
- **阴影/边界**: 轻（shadow-sm），预览画布用 shadow-md 悬浮感
- **动效**: 精致 —— 模板切换 fade-in 200ms；生成过程骨架屏脉冲；按钮 hover scale-[1.02]

## 7. 组件原则

- 上传区支持拖拽 + 点击双态，hover 时 border-primary dashed 高亮
- 模板卡片 Default 灰边 / Hover accent 底 / Active primary 边框 + check icon / Focus visible ring
- 生成按钮 Disabled 态 opacity-50 + cursor-not-allowed，不可隐藏
- 空预览态显示灰色占位画布 + “上传图片开始创作” muted 文案

## 8. Image Direction

- **Image Role**: 预览画布内的实时封面内容 + 空状态占位图
- **Image Art Direction**: 真实社交媒体封面质感，自然光或柔和打光，主体居中留白便于叠字，材质干净无噪点
- **Image Prompt Keywords**: social media cover, clean composition, soft natural lighting, centered subject, ample negative space, high resolution, minimal overlay, professional tone
- **Image Avoidance**: 避免过度滤镜、杂乱背景、低分辨率素材、通用商务握手图、无主题抽象渐变

## 9. Anti-patterns

- **Canvas clutter**: 预览区叠加多余装饰、水印或边框；画布必须纯净呈现用户作品
- **Template sameness**: 所有模板卡片尺寸一致但无缩略图差异；每张模板必须有独特视觉预览
- **Upload ambiguity**: 上传区无明确拖拽热区或格式提示；必须标注支持格式与最大尺寸
- **Generation silence**: 点击生成后无任何加载反馈；至少提供骨架屏或进度指示器
- **Export invisibility**: 下载按钮弱于次要操作；导出是终极目标，必须保持 primary 权重