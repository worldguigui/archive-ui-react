# archive-ui-react

面向 React 的通用 UI 组件库，提供暗色和亮色两套主题。业务领域、导航、字段和文案由应用需求决定。包名和示例仅用于标识项目与展示组件。

[订单后台示例](http://localhost:5173/#admin) · [组件图录](http://localhost:5173/#components)

[美术方法与画稿对照](docs/art-direction.md) · [文档导航](docs/README.md) · [组件 API](docs/components/README.md) · [设计语言](docs/design-system.md) · [开发指南](docs/development.md)

## 本地看效果

在项目根目录打开 PowerShell。需要 Node.js 20+ 和 pnpm 10+。

```powershell
pnpm install
pnpm dev
```

依赖已装好时只运行第二行。保持终端开启，浏览器打开 [组件图录](http://localhost:5173/#components)。打开[画风研究](http://localhost:5173/#overview)可对照两幅电台画稿与盐湖日景，点顶部 **Components** 返回图录。端口若变动，使用终端打印的 Local 地址。按 `Ctrl+C` 停止。

图录中可切换三幅参考画稿，单独切换明暗，或点 **收起插画** 检查无图时的组件层次。详见[插画与组件的明暗关系](docs/decisions/008-插画与组件的明暗关系.md)。用 Tab 聚焦书签按钮查看 Tooltip，用 Escape 收起。[其他预览页面](docs/playground.md) 可查看材质、主题变量和视觉原型。

## 已实现的组件

[统一图录](http://localhost:5173/#components)有 101 个公开条目。[进阶组件](docs/components/advanced.md)介绍复合表单、数据交互、应用布局和字体作用域。[字体与调色](http://localhost:5173/#components/font-scope)可以整页试用预设、对比画稿并保存[图片配方](docs/components/visual-specs/image-recipe.md)。[内容工作台](http://localhost:5173/#components/container)演示布局、编辑与发布流程。[图文合订本](http://localhost:5173/#components/archive-header)是业务组合示例。

| 类别 | 组件 |
| --- | --- |
| [复合表单](http://localhost:5173/#components/input-group) | DateRangePicker、DateTimePicker、TreeSelect、Transfer、Rate、InputGroup |
| [数据与交互](http://localhost:5173/#components/image-preview) | VirtualList、VirtualTable、InfiniteScroll、ImagePreview、Watermark、Tour、Mentions |
| [应用布局](http://localhost:5173/#components/layout) | Layout、Header、Aside、Main、Footer、PageHeader、Affix、Resizable |
| [美术系统](http://localhost:5173/#components/font-scope) | FontScope |
| [背景图容器](http://localhost:5173/#components/image-background) | ImageBackground |
| 文字与结构 | Typography、Divider |
| 操作 | Button、IconButton |
| 标记与身份 | Badge、Tag、Avatar |
| 加载反馈 | Spinner、Skeleton |
| 补充说明 | Tooltip |
| 文本与数字输入 | Input、Textarea、NumberInput |
| 选择与开关 | Checkbox、RadioGroup、RadioGroupItem、Switch、Select |
| 日期与滑动调节 | DatePicker、Slider |
| 表单字段 | FormField |
| [浮层与菜单](http://localhost:5173/#components/popover) | Popover、Dialog、AlertDialog、DropdownMenu、ContextMenu、Menu |
| [反馈](http://localhost:5173/#components/alert) | Alert、ToastProvider 与 useToast、Progress、Accordion |
| [导航](http://localhost:5173/#components/navigation-menu) | NavigationMenu、SideMenu、Tabs、Breadcrumb、Steps、Pagination |
| [资料与图像](http://localhost:5173/#components/card) | Panel、Card、Image、Descriptions、Statistic、Empty |
| [目录与数据](http://localhost:5173/#components/table) | List、Table、Tree、Timeline |
| [排版与装饰](http://localhost:5173/#components/archive-cover) | TableOfContents、Cover、Stamp、FilmFrame |
| [布局](http://localhost:5173/#components/container) | Container、Flex、Space、Grid、Row、Col、Scrollbar、Splitter |
| [输入与选择](http://localhost:5173/#components/form) | Form、AutoComplete、Upload、TimePicker、ColorPicker、Cascader、Segmented、Calendar |
| [展示与导航](http://localhost:5173/#components/carousel) | Link、Icon、Anchor、BackTop、Carousel、Collapse、Drawer |
| [状态与确认](http://localhost:5173/#components/result) | Loading、Result、Notification、Popconfirm |

**升级提示**　Archive 前缀的组件和类型已从包入口移除。原记录示例仍可查看。新名称、替代组件和字段转换见[迁移指南](docs/components/common.md)。

## 在应用中使用

使用当前 dev 版本时，在组件库目录执行 `pnpm pack:verify`，然后在另一个 React 项目根目录执行以下命令。路径按组件库所在位置调整。

```powershell
pnpm add "D:/CodePackage/archive-ui-react/dist/archive-ui-react-1.0.7.tgz"
```

使用已发布版本时，先安装 React、React DOM（均为 >=18.2.0 且 <20.0.0）与组件包。要试用当前源码构建的版本，请看[本地打包验证](docs/development.md)。

```bash
pnpm add archive-ui-react
```

推荐用命名空间区分不同组件库。组件仍以 Button、Input 等标准名称导出，全量样式只需引入一次。

```tsx
import * as AU from 'archive-ui-react';
import 'archive-ui-react/style.css';

export function Actions() {
  return (
    <AU.Space>
      <AU.Button>保存</AU.Button>
      <AU.Button variant="ghost">取消</AU.Button>
    </AU.Space>
  );
}
```

也可以具名导入组件，重名时使用 `import { Button as AuButton } from 'archive-ui-react'`。

```tsx
import 'archive-ui-react/style.css';
import { Avatar, Badge, Button, Tag, Tooltip } from 'archive-ui-react';

export function RecordActions() {
  return (
    <>
      <Badge count={12} label="未读消息">
        <Avatar name="张岱" />
      </Badge>
      <Tag tone="gold">待发货</Tag>
      <Tooltip trigger={<Button>查看</Button>}>查看订单明细</Tooltip>
    </>
  );
}
```

Tooltip 默认挂载到 document.body。局部主题可将主题节点传给 `portalContainer`。IconButton 必须提供 `aria-label`，Tooltip 只提供补充说明。

<details>
<summary>Panel 的标题、纸面材质、角饰和页脚示例</summary>

```tsx
import 'archive-ui-react/style.css';
import { Panel } from 'archive-ui-react';

export default function App() {
  return (
    <Panel title="订单详情" material="paper" corners footer="记录编号 001">
      内容区域
    </Panel>
  );
}
```

</details>

**升级说明**  按 Q15–Q17，根入口移除了 `cn`、`primitives`、`ColorPrimitives`。类名由应用自行合并，主题工具可用 `semanticDark` / `semanticLight`。原 `PanelMaterial` 类型改为 `SurfaceMaterial`。Button 的属性保持不变。

<details>
<summary>技术栈、开发命令和项目目录</summary>

## 技术栈

| 项目 | 技术 |
|---|---|
| UI 框架 | React（peerDependencies，>=18.2.0 <20.0.0） |
| 开发语言 | TypeScript |
| 样式方案 | CSS + CSS Variables |
| 构建 | Vite（lib 模式）+ esbuild（CSS） |
| 包管理 | pnpm |
| 单元测试 | Vitest |
| 浏览器测试 | Playwright |

## 本地开发

```bash
pnpm install          # 安装依赖
pnpm dev              # 启动 Playground（http://localhost:5173）
pnpm build            # 构建 npm 包产物到 dist/
pnpm test             # 运行单元测试
pnpm typecheck        # 类型检查
pnpm lint             # ESLint 检查
```

详细说明见 [docs/development.md](docs/development.md)，架构见 [docs/architecture.md](docs/architecture.md)，设计系统见 [docs/design-system.md](docs/design-system.md)。

## 项目结构

```text
archive-ui-react/
├── src/                  # 组件库源码（tokens / styles / assets / components）
├── playground/           # 开发预览应用（Overview / Components / Materials / Render Lab / Theme Editor / Visual Spec）
├── docs/                 # 项目文档
├── public/playground/    # Playground 专属静态资源
└── tests/                # 单元测试与 E2E 测试
```

## 版本变更

### v1.1.1 表面与排版

暖棕面板、象牙白主按钮与系统字体。运行 `pnpm dev` 后访问 [材质校准页](http://localhost:5173/surfaces)。详见 [校准记录](docs/surfaces.md)。

### v1.1.0 组件交互与表单可靠性

- 修正 NumberInput 提交值，完善字段校验、错误关联和重置。
- 新增可折叠侧栏与 SideMenu，支持标签关闭、保留草稿、表格分页和初始展开树节点加载。
- 支持图片加载占位、预览调色、异步确认、关闭拦截与通知堆叠。

[升级说明与组合示例](docs/components/usage-1.1.md)

### v1.0.9 2026-12-24 主题一致性

- 提高统计数字、提示标题、印章、进度条和徽标圆点在暗色背景下的辨识度。
- 弹层阴影随主题变化，演示页与组件共用状态色。

### v1.0.8 2026-12-24 暗色主题

- 统一暗色页面、表单、表格和面板的底色层次，减弱背景渐变。

### v1.0.7 2026-12-24 主题与材质

- 暗色和亮色主题下，各种材质共用当前主题的表面色。
- 更新通用示例，新增订单后台演示。


### v1.0.6 2026-12-24 图片预设与调色配方

- 档案和胶片预设与自定义参数共用调色算法，省略处理属性时保留原图。
- 调色台可以读取内置配方并按需修改。

### v1.0.5 2026-12-24 背景图容器与回顶按钮

- 新增支持渐变遮罩的背景图容器，可以叠放文字、按钮和其他组件。
- 回到顶部按钮跟随页面明暗主题。

### v1.0.4 2026-12-24 字体预设、图片调色与动效

- 新增四套编号字体预设，可以分区域使用，浮层跟随所在区域。
- 图片和封面支持白平衡、明暗、色彩和质感调节，图录可以对照原图、保存和复用调色配方。
- 统一控件和浮层的动效节奏，支持减少动效。

### v1.0.3 2026-12-24 应用布局与阅读页面

- 增加了页面布局、页头、侧栏、主内容、页脚和带返回操作的标题区。
- 支持在滚动时固定内容、拖动或用键盘调整阅读区域。

### v1.0.2 2026-12-24 数据浏览与图像校阅

- 表格可以筛选、排序、固定列和展开详情，树支持多选、搜索和按需加载。
- 增加了长列表与表格浏览、连续加载、图片预览、水印、操作引导和提及。

### v1.0.1 2026-12-24 复合表单与文件操作

- 增加了日期范围、日期时间、树形选择、穿梭框、评分和输入框组合。
- 表单支持异步校验，选择器支持搜索和多选，附件支持预览、进度与重试。

### 通用组件与示例调整

1. 新增 27 个通用组件，补齐布局、输入、导航与操作反馈。
2. 将档案业务组件移入示例，保留可独立使用的封面、印章、目录和胶片框。
3. 图录新增内容工作台，可以试用文章编辑、排期和栏目预览。

### v1.0.0 2026-12-24 档案组件开发

1. 完成 8 个档案组件，新增卷宗、封面、索引、印章和胶片框等样式。
2. 在图录中加入沿岸观测档案，可以翻看卷内目录、收藏副本、切换画框和对比底片尺寸。

### v1.0.0 2026-12-24 浮层、导航与数据展示

1. 完成 M3 的 25 个组件，补齐了菜单、弹窗、通知、导航和数据展示。
2. 图录新增录音目录，可以筛选台站、排列录音、翻页和保存选单。
3. 新增图像样张，可以对比同一幅插画的原图、档案和胶片效果。

### v1.0.0 2026-12-24 表单组件开发

1. 完成 11 个表单组件。
2. 把基础组件和表单组件放在同一份图录里，新增了可以填写、校验、预览和重置的观测记录。
3. 新增三种材质下的控件对照，修复了渲染实验室和主题编辑器在手机上显示不全的问题。

### v1.0.0 2026-12-24 基础组件样式修改

1. 对项目组件样式进行微调
2. 修改材质文件：纸张和哑光材质
3. 预览页面加入三张插画
   
### v1.0.0 2026-12-23 基础组件开发

1. 完成 10 个基础组件和明暗状态色，Button 与 IconButton 共用 Spinner。

### v0.2.3 2026-12-07 Button组件开发

1. 开发Button组件

### v0.2.2 2026-11-29 阶段一组件 API 设计与视觉方案

1. 完成 M1–M4 全量组件 API 设计文档：57 个组件条目，其中 54 个公开、3 个不公开，见 `docs/components/`。
2. 确认 Q1–Q18 工程决策：Floating UI 定位、状态/disabled/focus/z-index/motion Token、Panel `variant`、RadioGroup / RadioGroupItem、ToastProvider / useToast、Tag `archive`、SurfaceMaterial、事件双轨制与按域目录结构。
3. 完成四项视觉方案与 Playground 原型：状态色、Panel Editorial、Image Treatment、FilmFrame；规范与参数见 `docs/components/visual-specs/`，对比截图见 `docs/components/assets/visual/`。
4. 状态色完成暗/亮主题 Badge、Alert、Toast 与禁用态对比；Panel Editorial 完成 Default/Editorial 信息层级对比；Image Treatment 完成人物/风景/插画的 Original / Archival / Film 对比。
5. Playground 新增 Visual Spec 评审页，使用 `pg-` 前缀与局部变量，不修改正式 Token；截图由 Chromium 实际渲染生成。
6. 补充 Token 增补规范（状态色、disabled、focus、z-index、motion）、组件依赖图、导出策略与全局一致性审查；`typecheck`、`lint`、13 项单元测试通过。

### v0.2.1 2026-11-25 组件开发文档

1. 文档待审阅

### v0.2.0 设计语言 V0.1（ARCHIVE UI）· 视觉基线冻结

1. 确立设计语言「ARCHIVE UI · Retro-Futurist Editorial」，九维度设计规范见 docs/design-system.md。
2. Token 重构为三层：Primitive（原始色板/字体角色/材质/光影/装饰）→ Semantic（用途映射）→ 组件引用。
3. 默认主题切换为暗色，新增亮色主题（data-theme="light"）。
4. 字体体系改为四角色（display / editorial / ui / numeric）；Panel、材质、角饰按新规范重做。
5. 光影 Token（暗角/环境光/辉光/旧金属渐变）落地；paper 材质增加暗角层与强度 Token 化。
6. 渲染体系定稿：五层模型（Base/Texture/Lighting/Structure/Interaction）、三槽位合成、纹理混合模式入口（normal / multiply）、氛围层、主题成对图源机制（见 docs/rendering-system.md 与 docs/decisions/）。
7. 三材质定稿：plain（哑光微颗粒+纵深）、paper（深棕+灯光氛围+纤维斑驳）、film（真实乳剂亮度图 × multiply，明暗成对）；参数见 docs/materials/。
8. 装饰体系：边框/角饰/分隔线/纹章/纹样词汇冻结（含 Signature 致敬复用），实现规则见 design-system 维度 04。
9. Playground 扩展 Render Lab（资产目录/槽位解构/图层沙盘/混合矩阵/材质样品/维度归因/构成变体库），说明见 docs/playground.md；构建管线支持位图资产（webp/jpg/png）。

### v0.1.0 工程初始化

1. 建立工程骨架：Vite lib 模式构建、TypeScript 类型声明、全量 style.css 入口、Vitest / Playwright / ESLint / Prettier 配置。
2. Design Tokens（颜色 / 字体 / 间距）与 CSS Variables 主题机制（含暗色主题）。
3. 最小验证组件 Panel：Props 类型、`au-` 命名、paper 材质纹理、四角装饰。
4. Playground 四页面骨架与主题变量实时编辑验证。
5. npm 包链路验证：pnpm pack 归档在独立 React 项目中完成导入 / 样式 / 类型 / 静态资源验证。

### v0.0.1 项目初始化

1. 项目初始化，readme.md和.gitignore的创建。

</details>
