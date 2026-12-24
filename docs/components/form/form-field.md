# FormField

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：M2 已实现· Q11 已确认：采用点号复合组件。 [查看示例](http://localhost:5173/#components/form-field)
> M2 表单组件（组合型）。

把标签、描述、错误与单个表单控件组织成一个可访问的整体，并自动建立 ID / ARIA 关联。它解决的是“每个表单控件都手写 id、aria-describedby、aria-invalid”的重复与遗漏。

- **使用场景**：Input、Textarea、Select、NumberInput、Slider、DatePicker、RadioGroup 等表单控件的外层。
- **不适用**：纯展示文本；非表单的容器布局；多控件复杂布局（可嵌套多个 FormField）。
- **区别**：FormField 不渲染控件，只负责关联与布局；控件仍独立可用。

## 预期用法

```tsx
<FormField>
  <FormField.Label>用户名</FormField.Label>
  <FormField.Control>
    <Input />
  </FormField.Control>
  <FormField.Description>用户名长度为 3～20 个字符</FormField.Description>
  <FormField.Error>用户名不能为空</FormField.Error>
</FormField>

<FormField id="title" required invalid={!!errors.title}>
  <FormField.Label>标题</FormField.Label>
  <FormField.Control>
    <Input placeholder="输入卷宗标题" />
  </FormField.Control>
  <FormField.Description>将显示在档案卡正面</FormField.Description>
  <FormField.Error>{errors.title}</FormField.Error>
</FormField>

<FormField invalid={!!error}>
  <FormField.Label>敏感度</FormField.Label>
  <FormField.Control>
    <Slider min={0} max={10} defaultValue={5} formatValue={(v) => `${v} 级`} />
  </FormField.Control>
  <FormField.Error>{error}</FormField.Error>
</FormField>
```

## API 形态（Q11）

```tsx
<FormField>
  <FormField.Label>用户名</FormField.Label>
  <FormField.Control>
    <Input />
  </FormField.Control>
  <FormField.Description>用户名长度为 3～20 个字符</FormField.Description>
  <FormField.Error>用户名不能为空</FormField.Error>
</FormField>
```

- 使用 `FormField.Label` / `.Control` / `.Description` / `.Error` 点号子组件；不另提供 `FormFieldLabel` 等具名同义子组件。
- 不使用 render prop。
- 不自动查找 DOM 中的第一个 input；只通过 `FormField.Control` 注入。
- `FormField.Control` 只接受**单个** ReactElement；Fragment/字符串/数组在开发环境报错。

## Props

### FormField

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `id` | `string` | 自动 `useId` | 控件 id 基值 |
| `invalid` | `boolean` | 推断 | 显式错误状态；未提供时由非空 Error 子元素推断 |
| `required` | `boolean` | `false` | 是否必填 |
| `children` | `ReactNode` | — | Label/Control/Description/Error |

### FormField.Label

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `requiredIndicator` | `ReactNode` | `*` | 必填视觉标记，`aria-hidden` |
| `children` | `ReactNode` | — | 标签文本 |

### FormField.Control

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `children` | `ReactElement` | 唯一表单控件 |

### FormField.Description / FormField.Error

继承 `HTMLAttributes<HTMLDivElement>`；`children` 为文本或节点。Error 在有内容时渲染；是否 invalid 由 FormField 判定。

<details>
<summary>展开 TypeScript 定义</summary>

```tsx
import type { HTMLAttributes, LabelHTMLAttributes, ReactElement, ReactNode } from 'react';

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  id?: string;
  invalid?: boolean;
  required?: boolean;
  children: ReactNode;
}

export interface FormFieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  requiredIndicator?: ReactNode;
  children?: ReactNode;
}

export interface FormFieldControlProps {
  children: ReactElement;
}

export interface FormFieldDescriptionProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}

export interface FormFieldErrorProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
}
```

</details>

## 关联机制

FormField 生成并共享：

- `controlId = id ?? useId()`
- `labelId = ${controlId}-label`
- `descriptionId = ${controlId}-description`
- `errorId = ${controlId}-error`

`FormField.Label`：

- `id={labelId}`、`htmlFor={controlId}`。
- 必填指示器 `aria-hidden`；必填语义由控件的 `required` / `aria-required` 表达。

`FormField.Control` 向唯一子元素注入：

- `id={controlId}`（子元素已有 id 时不覆盖）
- `aria-labelledby={labelId}`（保证非 labelable 控件如 Slider 也有名称）
- `aria-describedby`：描述存在时包含 `descriptionId`；错误存在时追加 `errorId`
- `aria-invalid={invalid}`（显式传入时保留显式值）
- `required={required}`（控件支持时）

`FormField.Description` 使用 `descriptionId`；`FormField.Error` 使用 `errorId`、`role="alert"`，仅在有内容和 invalid 时渲染。

### invalid 推断

- 显式 `invalid` prop 优先。
- 未提供 `invalid` 时，如果 `FormField` 的直接子元素中存在非空的 `FormField.Error`，则推断为 invalid。
- 只检查直接子元素；被自定义包装器包住的 Error 不参与推断，调用方必须显式传 `invalid`。
- 该规则避免用户示例中“只写 Error、忘记 invalid”导致字段没有 `aria-invalid`。

## 事件与状态

- 无自身交互事件；不承载值。
- 状态：Default、Invalid、Required、Disabled（由控件自身表达）。
- 错误出现/消失时 Error 通过 `role="alert"` 播报；描述不重复播报。
- 异步校验：FormField 不做；调用方在异步完成后更新 `invalid` 和错误文本。

## 视觉

- 标签使用 UI 字体、caption/label 角色；与控件间距 `--au-space-xs`。
- 描述使用 secondary 文本；错误使用 `--au-color-status-danger-text`（值待确认）。
- 必填标记与标签同色或 accent；不得只用红色星号表达必填。
- 布局为纵向堆叠；不提供 inline label 布局（需要时由调用方组合）。
- 错误文本出现不得导致控件跳动；预留最小高度或使用平滑布局。
- 焦点环使用 `--au-color-focus-ring`；禁用态使用 disabled Token。

## 组合与扩展

- 可嵌套：外层 FormField 说明整个区域，内层 FormField 说明具体控件；避免同一控件被两个 FormField 注入 ID。
- 与 Checkbox/RadioGroupItem 内联标签组合时，FormField 的外部标签可能重复；多选/单选组推荐 fieldset + legend，单项推荐内联标签。
- RadioGroup 可用 `legend` 或 FormField.Label，二选一。
- 不提供 `labelWidth`、`layout` 等视觉变体；需要复杂表单布局时用业务层 CSS Grid 包裹多个 FormField。
- 不导出内部 Slot；`FormField.Control` 是唯一注入入口。

## 无障碍

- Label 与控件的关联通过 `htmlFor` + `id`，同时用 `aria-labelledby` 兜底非 labelable 控件。
- `aria-describedby` 同时包含描述与错误，顺序为描述在前、错误在后。
- 错误容器 `role="alert"`；不要对描述使用 alert。
- 必填语义由控件表达，不以星号替代。
- 控件自身仍必须支持 ARIA 注入；若第三方控件不支持透传，FormField.Control 在开发环境警告。
- 表单提交后的焦点管理不在 FormField 范围内，由调用方负责。

<details>
<summary>边界情况</summary>

- `FormField.Control` 多个子元素：开发环境报错，不注入。
- 子控件已被外部 `<label htmlFor>` 关联：仍注入 `aria-labelledby`，可能造成双重名称；文档建议二选一。
- 条件渲染 Error：描述 id 始终稳定；错误 id 只在渲染时加入 describedby，避免指向不存在节点。
- 嵌套 FormField：ID 必须不同；自动 useId 可避免冲突，显式 id 由调用方负责。
- `invalid=true` 但 Error 为空：设置 aria-invalid，不渲染空 alert。
- 只写 Error 不写 invalid：按「invalid 推断」处理；只检查直接子元素。
- 控件不支持 ref/属性透传：无法保证关联，需在文档中明确或替换控件。
- 多个 FormField 同一 id：开发环境警告；ID 冲突会导致标签错误关联。

</details>

<details>
<summary>依赖与实现注意</summary>

- 依赖内部 Slot（单元素 cloneElement）与 `useId`；不依赖任何具体表单控件。
- 不修改控件内部 DOM；注入仅限 props。
- Slot 必须只接受一个有效元素；Fragment/字符串/数组报错。
- 不把 FormField 做成表单状态库；值、校验、提交都由调用方或表单库管理。
- 点号子组件通过静态属性挂载在 FormField 上；类型通过接口合并导出 `FormFieldComponent`，不暴露内部 context。
- 推断 invalid 使用 `React.Children` 检查直接子元素；该实现需单测覆盖 SSR 与条件渲染。

</details>
