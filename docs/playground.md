# Playground 说明

[Admin](http://localhost:5173/#admin) 展示订单筛选、统计和排序。切换暗色与亮色，对照同一页面上的哑光、纸面和胶片。

[内容工作台](http://localhost:5173/#components/container)可预览博客、播放列表和运营统计。拖动分隔线或使用方向键可调整宽度。选择附件不会上传，保存只更新本页。档案页面保留为示例，组件目录按公共 API 列出 77 项。


Playground 是组件库的开发预览应用（独立 Vite 应用，`pnpm dev` 启动），
通过 alias 直接引用组件库源码，导入路径与 npm 安装后的真实用法一致，
不维护第二套组件实现。

## 启动与查看

1. 在仓库根目录打开终端。首次运行 `pnpm install`，之后运行 `pnpm dev`。
2. 打开终端显示的 Local 地址，通常是 [localhost:5173](http://localhost:5173/)。进入 **Components**，或直接打开 [组件图录](http://localhost:5173/#components)。
3. 点击目录中的组件名定位示例。地址栏可复制，例如 [Button](http://localhost:5173/#components/button) 和 [Tooltip](http://localhost:5173/#components/tooltip)。刷新和浏览器前进、后退都保留定位。
4. 用图录顶部的按钮切换主题，试试悬停、Tab、空格、Escape 和移除标签。用 **Theme Editor** 调试颜色。
5. 保持终端运行。按 `Ctrl+C` 停止。端口被占用时，把上面链接中的 5173 换成 Local 显示的端口。

在[档案合订本](http://localhost:5173/#components/archive-header)试用封面胶片框。点卷内目录的「底片」可切换 XS 至 LG 四种尺寸。收藏副本只改变当前页面的显示。

在[浮层演示](http://localhost:5173/#components/popover)里，点「查看台站」可查看频率。点「编辑记录」，改名后按 Escape 可选择继续编辑或放弃修改。「恢复原稿」只影响这条示例记录。Render Lab 第六区提供三种尺寸的对话框和长文样张。

在[录音目录](http://localhost:5173/#components/table)中选择台站和录音。聚焦右键操作按钮后按 Shift+F10 可打开菜单。保存选单只在本页提示结果。点[图像样张](http://localhost:5173/#components/card)切换三种成像效果。

在[观测记录](http://localhost:5173/#components/form-field)里，空标题提交会定位到错误。填写后点击「预览提交」可查看浏览器收集的字段，数据只在本页显示。示例用 React 的 key 重建表单以恢复全部默认值。接入业务表单时，请同步重置自定义控件的受控值。

[按组件查参数](components/README.md) · [开发与测试](development.md) · [文档导航](README.md)

## 看画风如何改变

进入 [Overview](http://localhost:5173/#overview)，选择 **夜班电台**，点 **灰阶**，再换 **电台 · 赛璐璐**。观察方式保持不变，便于对照手背、脸和窗框的明暗。**大形** 暂时去掉颜色并模糊细节，**局部** 放大面部附近的用笔。切回 **彩稿** 再选 **盐湖来风**，观察相同排版和按钮在强日光场景中的变化。**纯排版** 会收起插画，改用可翻阅的三条虚构记录展示同一情境。画稿使用局部主题，图录的明暗选择不受影响。

[美术方法、原图与简报](art-direction.md) · [实现说明](decisions/007-从画面到界面.md)

## 检查组件能否脱离插画

在 Overview 点 **打开组件图录** 会带入当前画稿。图录也可直接切换三幅图。两幅电台默认暗色，盐湖默认亮色。用右侧主题按钮可以固定画稿单独切换明暗。选择 **收起插画** 会同时收起题图、头像、封面和底片中的插画，仍保留当前环境色。再看文字、按钮、标签与浮层的层次。

从 Theme Editor 进入图录会带上临时调色。主动切换画稿、主题或重置时，临时颜色会清除。

图录题图保持原图裁切，封面和底片分别展示档案、胶片处理。在[字体与调色](http://localhost:5173/#components/font-scope)中可以导入、对比和保存 [Image 配方](components/visual-specs/image-recipe.md)。

## 对照明暗纸面

[Materials](http://localhost:5173/#materials) 默认显示两张[细纤维书纸](materials/paper.md)。纹理和暗角滑杆从 1.00 开始，对应实际组件的默认效果。分别归零可以观察纸纹和边缘衰减，环境光始终保留。

## 命名隔离

- 组件库样式：`au-` 前缀（BEM）；
- Playground 专属样式：`pg-` 前缀（`playground/src/playground.css`），
  与组件库样式严格分离，互不污染。

## 页面职责

| 页面 | 性质 | 职责 |
| --- | --- | --- |
| Overview | 正式展示 | 原创画稿对照、局部明暗主题、组件图录入口 |
| Components | 正式展示 | M1 基础组件、M2 观测记录、M3 浮层与录音目录、M4 档案合订本 |
| Materials | 校准台 | 材质/光影参数校准：滑杆只写两个语义响应系数（`--au-texture-scale` / `--au-lighting-scale`），不覆盖材质专属配置 |
| Theme Editor | 校准台 | 主题变量验证：直接编辑语义层 CSS Variables + 明暗切换 |
| Render Lab | 实验区 | 美术资源研发与渲染验证（允许写入口变量与内联图层） |
| Visual Spec | 评审区 | 阶段一视觉决策原型：状态色、Editorial Panel、Image Treatment、FilmFrame；页面用于评审，状态色取值已进入正式主题 |

## Render Lab 八区

与 Materials 的分工：**RenderLab 造资产、验渲染；Materials 校参数。**

| 区块 | 用途 |
| --- | --- |
| 一、资产目录 | 纹理资产总览（图源/规格/形态/状态） |
| 二、槽位解构 | Base/Texture/Lighting 逐层隔离观察；裸元素复刻验证材质类可移植性 |
| 三、图层堆叠沙盘 | 每层可换图源/混合模式/透明度/平铺方式，实时合成（隔离层叠上下文） |
| 四、混合模式对照矩阵 | 同一图源 × 各 blend mode × 统一底色 |
| 五、材质样品区 | 三材质无干扰色块陈列（paper 含 C3 对照线） |
| 六、跨组件复用检查 | 三种 Panel 底材对照 Input、Switch、Button 的可读性与焦点 |
| 七、维度隔离归因 | 五层模型逐层启停（L2/L3 经响应系数、L4 经实验区规则、色彩经主题/灰度），定位"不好看"所属维度 |
| 八、构成变体库 | 边框/角饰/分隔线/纹章/纹样草案陈列，装饰 API 立项时的选型池 |

## 实验资产

- `playground/src/assets/trial/`：L4 展示位路线的试验资产（如带齿孔整幅 `film-strip.webp`）；
- `src/assets/textures/Signature-*.webp`：纹章素材（致敬性复用，见 decisions/005 · C1）；
- 本地工具（不入库，`.gitignore` 已覆盖）：`tmp-shot.mjs` 截图脚本、
  `tmp-py-env/` 图像处理环境（uv 项目）。
