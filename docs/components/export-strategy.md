# 组件导出与包结构设计

[组件手册](README.md) · [当前实现](inventory.md) · [待确认项](open-questions.md)

> 状态：草案。下文记录目标结构。M1 的目录与导出已落地，后续域按里程碑建设。实际结构见[架构](../architecture.md)。

## 1. 结论

- 保持**单 npm 包、单 JS 入口、单 CSS 入口**。
- 公开导入只支持：
  ```tsx
  import { Button, Card, Input } from 'archive-ui-react';
  import 'archive-ui-react/style.css';
  ```
- **不新增子路径导入**（如 `archive-ui-react/components/button`）。现有 Vite 单入口 + 全量 CSS 的构建下，子路径只会增加构建复杂度，收益不足。
- 组件源码按功能域分组目录；公共入口保持不变。
- 所有组件使用具名导出，不使用 default export。
- 所有公共类型从主入口导出；内部实现类型不导出。

## 2. 目标源码结构（Q16 已确认）

```text
src/
├── foundations/
│   ├── tokens/          # Primitive/Semantic CSS Token + TS 镜像
│   ├── theme/           # data-theme 语义映射
│   ├── icons/           # 内部图标（Q13）
│   ├── utilities/       # cn、hooks、ref、date、slot
│   └── interaction/     # overlay/focus/dismiss/layer/menu/roving/typeahead
├── components/
│   ├── general/
│   │   ├── Button/{Button.tsx, index.ts}
│   │   ├── IconButton/... Typography/... Badge/... Tag/...
│   │   ├── Divider/... Spinner/... Skeleton/... Avatar/... Tooltip/...
│   │   └── index.ts
│   ├── form/
│   │   ├── Input/... Textarea/... Checkbox/...
│   │   ├── RadioGroup/{RadioGroup.tsx, RadioGroupItem.tsx, index.ts}
│   │   ├── Switch/... Select/... NumberInput/... Slider/...
│   │   ├── DatePicker/... FormField/...
│   │   └── index.ts
│   ├── feedback/
│   │   ├── Dialog/... AlertDialog/... Popover/...
│   │   ├── DropdownMenu/... ContextMenu/...
│   │   ├── Toast/...          # ToastProvider + useToast + 内部展示项
│   │   ├── Alert/... Progress/... Accordion/...
│   │   └── index.ts
│   ├── navigation/
│   │   ├── Tabs/... Breadcrumb/... Pagination/...
│   │   ├── Menu/... NavigationMenu/... Steps/...
│   │   └── index.ts
│   ├── data-display/
│   │   ├── Panel/... Card/... List/... Table/...
│   │   ├── Timeline/... Empty/... Descriptions/...
│   │   ├── Image/... Statistic/... Tree/...
│   │   └── index.ts
│   └── archive/
│       ├── ArchiveCard/... ArchivePanel/... ArchiveHeader/...
│       ├── ArchiveMetadata/... ArchiveStamp/... ArchiveCover/... ArchiveIndex/...
│       ├── FilmFrame/...      # 公开候选，视觉待确认
│       └── index.ts
├── styles/
│   ├── components/            # 扁平组件 CSS
│   ├── base.css
│   ├── materials/
│   └── style.css
├── assets/                    # 运行时美术资源
└── index.ts
```

说明：

- **Q16 已确认**按功能域组织；`foundations/` 承载 Token/主题/图标/工具/内部交互，`components/` 只放公开组件。
- `Panel` 从 `src/components/Panel/` 移到 `src/components/data-display/Panel/`；公共导入路径不变。
- `RadioGroup` 目录同时包含 `RadioGroup.tsx` 与 `RadioGroupItem.tsx`；不保留 `Radio/`。
- `ArchiveLabel`、`ImageLayer`、`PaperSheet` 不进入公开组件目录；ImageLayer/PaperSheet 如需源码，放在 `foundations` 或对应组件的内部实现中。
- `foundations/interaction` 不导出任何内容，不出现在 `package.json` 的 `exports` 中。
- 样式文件保持扁平 `styles/components/{component}.css`，不按域再分一层。
- 不新增路径别名；内部使用相对路径。
- 本阶段不移动任何文件；迁移在 M1 开始前执行。

## 3. 导出层级

### 3.1 组件内部导出

每个组件目录 `index.ts` 导出：

- 组件函数（具名）。
- 该组件的 Props 类型与公开联合类型/数据模型。
- Compound 子组件与其 Props（如 `TabsList`、`TabsTrigger`、`TabsContent`）。

不导出：

- 内部 context、hook、样式变量、DOM 子组件、Slot、测试工具。

### 3.2 功能域导出

`components/{domain}/index.ts` 显式 re-export 该域所有公开组件与类型：

```ts
export { Button, type ButtonProps, type ButtonVariant } from './Button';
export { Card, type CardProps } from './Card';
// ...
```

不使用 `export *`，保证公共 API 可审查、避免内部符号泄漏。

### 3.3 主入口导出

`src/index.ts` 显式 re-export 五个域：

```ts
export * from './components/general';
export * from './components/form';
export * from './components/feedback';
export * from './components/navigation';
export * from './components/data-display';
export * from './components/archive';
```

域内部已经显式导出，主入口可用 `export *` 聚合域；也可以全部显式列出。推荐保留一层显式域入口 + 主入口 `export *`，避免主入口变成 500 行的维护负担。

### 3.4 类型导出

必须导出：

| 类别 | 示例 |
| --- | --- |
| 组件 Props | `ButtonProps`、`DialogProps`、`TableProps<Row>` |
| 公开联合类型 | `ButtonVariant`、`DialogSize`、`TabsProps` 的 `orientation` 等 |
| 数据模型 | `SelectOption`、`MenuEntry`、`TableColumn<Row>`、`TableSort`、`TreeNode`、`BreadcrumbItem`、`StepItem`、`TimelineItem`、`DescriptionItem`、`ArchiveMetadataItem` |
| Toast API | `ToastOptions`、`ToastShowOptions`、`ToastProviderProps`、`ToastApi` |
| 共享基础类型 | `Size`、`SurfaceMaterial`、`AccentTone`、`FeedbackTone`、`Orientation`、`Align`、`Placement`、`HeadingLevel`、`SurfaceScaleProps`、`OverlayStateProps` |

不导出：内部 context 类型、`Slot`、`MenuCore`、`OverlayPositioner`、测试辅助类型、任何 `Internal*` 命名类型。

`MenuEntry` 必须由中立内部模块（`src/foundations/interaction/menu/types.ts`）定义、从主入口导出，禁止调用方从 `components/feedback/DropdownMenu` 深层导入。

## 4. 子路径导入评估

| 方案 | 结论 | 理由 |
| --- | --- | --- |
| `archive-ui-react/components/button` | 不采用 | 需多入口构建、类型声明子路径、CSS 仍全量；收益主要是心理上的“按需”，而 ESM tree-shaking 已能移除未用 JS |
| `archive-ui-react/form` | 不采用 | 同上；CSS 无法按需，导入子路径仍要全量样式 |
| `archive-ui-react/style.css` | 保留 | 现有构建产物；必须保留 |
| `archive-ui-react/tokens` | 暂不新增 | TS Token 目前从主入口导出；若未来需要主题工具，可单独评估 |

首版全量 CSS 是既定架构（AGENTS.md），组件级按需 CSS 明确不做。因此子路径导入不能带来真正的样式按需收益。若未来构建支持 CSS 拆分，再单独立项。

## 5. package.json

建议保持现状，不修改：

```json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js",
      "require": "./dist/index.cjs"
    },
    "./style.css": "./dist/style.css"
  },
  "sideEffects": ["**/*.css"],
  "files": ["dist", "README.md"]
}
```

- 新增组件目录后，Vite 仍从 `src/index.ts` 打包；类型声明通过 `tsc -p tsconfig.lib.json` 生成到 `dist/components/...` 与 `dist/foundations/...`，由 `dist/index.d.ts` 引用。
- 不新增 `exports` 子路径；否则必须同步构建与类型声明，本阶段不做。
- 不把 `foundations/interaction` 或内部实现编译成公共可导入路径；它会被 tsc 产出 `.d.ts`，但没有 exports 入口，调用方不应依赖。

## 6. 当前公共符号的处置（Q15/Q17 已确认）

| 当前导出 | 决策 | 说明 |
| --- | --- | --- |
| `Panel` | 保留并正式化 | 删除 `tier`；使用 `variant="default\|editorial"`；默认无 hover |
| `PanelProps` / `PanelMaterial` | 保留 `PanelProps`；**删除 `PanelMaterial`** | 统一使用 `SurfaceMaterial`，不保留兼容别名（Q17） |
| `cn` | **移出公共 API** | 内部 class 工具，不作为组件库契约（Q15） |
| `primitives` / `ColorPrimitives` | **移出公共 API** | Primitive 色板是内部实现，不应成为公共主题 API |
| `semanticDark` / `semanticLight` | 保留 | 语义色的只读镜像，供主题工具使用 |
| `typography` / `spacing` TS Token | 保留 | 稳定、有工具价值；CSS Variables 仍是权威来源 |

规则：

- CSS Variables 是主题与视觉的权威来源；TS Token 是只读镜像，不用于组件样式。
- 不为了让内部开发方便而扩大公共导出。
- M1 已调整根入口和材质类型。Panel 正式化仍按 M3 排期。

## 7. 使用与构建验证

```tsx
import 'archive-ui-react/style.css';
import { Button, Card, Input, Select, RadioGroup, RadioGroupItem } from 'archive-ui-react';
import type { SelectOption, TableColumn, MenuEntry } from 'archive-ui-react';
```

- 类型导入与值导入分开；确保 `verbatimModuleSyntax`/`isolatedModules` 下可用（当前 tsconfig 未启用 `verbatimModuleSyntax`，但保持习惯）。
- 每次新增组件后执行 `pnpm build`、`pnpm typecheck`，并用 `pnpm pack` 在独立项目验证：
  - 根入口导入；
  - 类型解析；
  - `style.css` 与资产路径有效；
  - 未使用组件可被 tree-shaking（检查产物）。
- Playground 继续使用根导入路径，不引用内部路径。

## 8. 已确认与待确认

已确认：

1. 按域分组目录 + `foundations/`（Q16）；M1 目录已迁移。
2. `cn` 与 Primitive TS Token 移出公共 API（Q15）。
3. 统一 `SurfaceMaterial`，删除 `PanelMaterial`（Q17）。
4. 不新增子路径导出；首版全量 CSS。

仍待确认：

1. 未来是否需要 CSS 拆分/子路径（本阶段明确不做）。
2. TS 语义 Token 的生成方式（手写镜像 vs 从 CSS 生成）。M1 使用手写镜像，是否自动生成留待后续评估。
