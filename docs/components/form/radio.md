# RadioGroup / RadioGroupItem

[组件手册](../README.md) / [完整清单](../inventory.md)

> 状态：M2 已实现· Q6 已确认：新增 `RadioGroup` 与 `RadioGroupItem`，独立 `Radio` 不再公开。 [查看示例](http://localhost:5173/#components/radio)
> M2 表单组件。

RadioGroup 管理一组互斥选项的 `name`、当前值、禁用、尺寸与错误状态；RadioGroupItem 表示其中一个选项。它解决的是“多个选项中必须且只能选一个”的问题。

- **使用场景**：单选问卷、优先级、分类互斥选项、设置项、Table 单选行。
- **不适用**：任意多选（用 Checkbox）；即时开关（用 Switch）；大量选项（用 Select）。
- **区别**：RadioGroup 是原生单选语义；Select 是折叠的单选；Checkbox 是多选。

## 预期用法

```tsx
<RadioGroup name="priority" defaultValue="normal" onValueChange={setPriority} legend="档案优先级">
  <RadioGroupItem value="low">低</RadioGroupItem>
  <RadioGroupItem value="normal">普通</RadioGroupItem>
  <RadioGroupItem value="high" disabled>高（需授权）</RadioGroupItem>
</RadioGroup>

<FormField invalid={!!error}>
  <FormField.Label>可见范围</FormField.Label>
  <FormField.Control>
    <RadioGroup name="visibility" defaultValue="team">
      <RadioGroupItem value="private">仅自己</RadioGroupItem>
      <RadioGroupItem value="team">本部门</RadioGroupItem>
      <RadioGroupItem value="public">全馆</RadioGroupItem>
    </RadioGroup>
  </FormField.Control>
  <FormField.Error>{error}</FormField.Error>
</FormField>
```

<details>
<summary>适用边界</summary>

- RadioGroupItem 不能脱离 RadioGroup 独立使用；脱离时开发环境警告，生产行为不保证。
- 不提供单选清空行为；原生单选一旦选择不能通过再次点击清空，清空由调用方重设 value。
- 不内置异步选项；需要时由调用方渲染。
- 不公开 `RadioGroupLegend` 子组件；组标题通过 `legend` prop 或 FormField.Label 提供（Q6）。
- 不再公开 `Radio` 名称；不留兼容别名。

</details>

## Props

### RadioGroup

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | 自动生成 | 原生单选分组名；用于表单提交；未提供时内部生成 |
| `value` | `string` | — | 受控值 |
| `defaultValue` | `string` | — | 非受控初值 |
| `onValueChange` | `(value: string) => void` | — | 选中值变化 |
| `legend` | `ReactNode` | — | 组标题，渲染 `<legend>`；与 FormField.Label 二选一 |
| `disabled` | `boolean` | `false` | 整组禁用 |
| `required` | `boolean` | `false` | 整组必填 |
| `invalid` | `boolean` | `false` | 组级错误状态 |
| `size` | `Size` | `'md'` | 选项尺寸 |
| `orientation` | `Orientation` | `'vertical'` | 布局方向 |
| `children` | `ReactNode` | — | RadioGroupItem 子项 |

### RadioGroupItem

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `value` | `string` | **必填** | 选项值，组内唯一 |
| `children` | `ReactNode` | — | 可见选项标签 |
| `disabled` | `boolean` | `false` | 单项禁用 |
| `id` | `string` | 自动 | 原生 input 的 id |

`name`、`checked`、`onChange`、`size`、`required`、`invalid` 由 Group context 提供，不在 RadioGroupItem 上重复声明。

<details>
<summary>展开 TypeScript 定义</summary>

```tsx
import type { HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';
import type { Orientation, Size } from '../api-conventions';

export interface RadioGroupProps
  extends Omit<HTMLAttributes<HTMLFieldSetElement>, 'onChange'> {
  name?: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  legend?: ReactNode;
  disabled?: boolean;
  required?: boolean;
  invalid?: boolean;
  size?: Size;
  orientation?: Orientation;
  children: ReactNode;
}

export interface RadioGroupItemProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'checked' | 'defaultChecked' | 'onChange' | 'name' | 'value'
  > {
  value: string;
  children?: ReactNode;
}
```

</details>

## DOM 映射

- RadioGroup 根：`<fieldset class="au-radio-group">`；`legend` 渲染 `<legend>`；`className` / `style` 作用于 fieldset。
- RadioGroupItem 根：`<label class="au-radio-group__item">`；内部 `<input type="radio">`。
- RadioGroupItem 的 `id`、`disabled`、`value`、`aria-*` 与原生属性落到 input；`className` / `style` 落到 label；`ref` 指向 input。
- Group 的 `aria-invalid`、`aria-describedby`、`aria-labelledby` 落到 fieldset；FormField 可关联到组。
- 组内所有 item 共享同一个 `name`；未传 `name` 时由 `useId` 生成内部名，仍可正常分组，但不会以业务字段名提交表单。

## 事件与状态

- `onValueChange`：用户选择某项时触发一次，参数为选中值。
- 原生 change 由 item 内部处理，不暴露为 RadioGroupItem 的公开事件。
- 状态：Unchecked、Checked、Hover、Focus-visible、Disabled（组/项）、Invalid。
- 键盘：原生 radio 组行为——方向键在同组选项间移动并选中；Space 选中当前项。
- 受控模式不自行更新；非受控模式内部维护选中值。
- 快速切换：每次原生 change 触发一次；不防抖。

## 视觉

- 圆形选择标记，选中显示内点/刻线，不使用纯色填充作为唯一信号。
- 尺寸随 group 的 `size`：建议 16/18/20 的标记尺寸，行高与 Checkbox 对齐。
- 组布局由 `orientation` 决定；垂直默认，水平时自动换行由调用方容器控制。
- 禁用项使用 disabled Token，标签仍可读。
- 错误态由组级边框/文本表达，不能只给某一项加红；错误色使用 `--au-color-status-danger-*`（值待确认）。
- 焦点环使用 `--au-color-focus-ring`，不能只给隐藏 input 加 outline。

## 组合与扩展

- 与 FormField 组合时，FormField.Label 可关联到 fieldset；RadioGroup 也可自带 `legend`。二选一，避免重复组名。
- 选项标签支持 ReactNode，但不建议塞入按钮/链接等交互元素。
- 不提供 `options` 数据数组；需要数据驱动时由调用方 map 出 RadioGroupItem。
- Table 单选使用本组件，名称由 Table 内部生成。
- 不新增 Legend 子组件；`legend` prop 足够覆盖组标题。

## 无障碍

- 使用 `<fieldset>` + `<legend>`（或 aria-label/labelledby）提供组名。
- 原生 radio 语义；隐藏原生控件时保留可聚焦性。
- 组级 `required`、`invalid` 通过 fieldset 的 `aria-required` / `aria-invalid` 表达；错误文本通过 `aria-describedby` 关联。
- 每个 RadioGroupItem 必须有可见标签；`children` 为空时必须 `aria-label`。
- 方向键行为由原生实现；不要自定义 roving tabindex 破坏原生语义。
- 组内选项顺序即阅读顺序。

<details>
<summary>边界情况</summary>

- 无 RadioGroupItem 子项：组为空；开发环境警告。
- value 不在任何 item 值中：无选项选中；受控模式保持空，开发环境警告。
- 重复 value：开发环境警告；行为以第一个匹配为准。
- 组 disabled + 单项 disabled：都禁用；单项 disabled 不解除组禁用。
- 受控模式下用户点击：只触发 `onValueChange`，界面不更新，直到父级更新 value。
- 选项标签超长：允许换行；不截断为不可访问文本。
- 脱离 RadioGroup：开发环境警告；不保证键盘/name 行为。
- FormField.Label 与 legend 同时存在：开发环境警告；只保留一种组名。

</details>

<details>
<summary>依赖与实现注意</summary>

- RadioGroup → RadioGroupItem（context）；不依赖 Select/Checkbox。
- 根 fieldset 需要重置默认 border/margin，但不得影响宿主全局。
- 隐藏原生 radio 时不得 `display:none`；保留焦点与表单提交。
- `name` 可选；未提供时生成内部名，不参与表单提交。需要提交时必须显式提供 `name`。
- Table 使用本组件时内部生成稳定 name，避免多表冲突。

</details>
