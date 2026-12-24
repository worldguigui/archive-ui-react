import radio from '../assets/studies/radio.png';
import cel from '../assets/studies/radio-cel.png';
import salt from '../assets/studies/salt.png';

export const studies = {
  radio: {
    name: '夜班电台',
    title: '静默之后',
    english: 'After the Silence',
    caption: '停播七年后，海上的电台又念了一遍她的名字。',
    image: radio,
    alt: '雨夜，值班员按着耳机。右侧的暖光落在耳罩和指节，窗外远处有一盏灯。',
    color: '让窗外的小灯与耳罩的暖光隔海相认。遮住灯，她还在听，但听的是谁？',
    value: '衣领和头发沉入室内，指尖与脸颊共用一道窄光。眼睛留在阴影里，仍能读出视线。',
    mass: '眯眼看，海、肩膀与头发连成一片。暖色只切开一小块，手的动作就够清楚了。',
    detail: '沿着光看过去。耳罩有短而硬的亮边，指节转折宽一些，头发回到暗处就断了线。',
  },
  cel: {
    name: '电台 · 赛璐璐',
    title: '静默之后',
    english: 'After the Silence',
    caption: '停播七年后，海上的电台又念了一遍她的名字。',
    image: cel,
    alt: '近似构图的明线重绘。蓝色海浪、雨滴和发束轮廓清楚，脸和手大面积明亮。',
    color: '同一个手势，换成鲜蓝的雨夜。试着在两幅电台图之间切换，看窗框什么时候开始抢眼。',
    value: '去掉蓝色以后，窗框、眼白和整只手依然很亮。要改变观看顺序，还得重新分配亮面。',
    mass: '对照另一幅电台图。脸与手仍相连，窗框却多出一道很亮的竖线，把海与人隔开。',
    detail: '发束有连贯的描边，耳罩有完整的亮带。轮廓交代得很清楚，光在此处主要用来区分物件。',
  },
  salt: {
    name: '盐湖来风',
    title: '风的刻度',
    english: 'A Measure of Wind',
    caption: '风向仪已经停了。掌心那根线，却缓缓升向天空。',
    image: salt,
    alt: '明亮的盐湖边，戴眼镜的勘测员摊开手掌，红线飘起，白衣翻卷。',
    color: '把夜景换成正午。天空、皮肤与白衣都染上盐湖的反光，留一根红线带视线离开手掌。',
    value: '红线退下去，深发与亮天切出侧脸。手掌藏在中间灰度里，靠轮廓和视线接住第二眼。',
    mass: '天空和衣服合成大片亮面。先找深色头发，再顺着翻起的衣领往左找手。',
    detail: '镜框的亮点短而硬，鼻梁受光细长。往右看，头发边缘的碎笔顺着风走出轮廓。',
  },
};

export type Study = keyof typeof studies;
export const studyKeys = Object.keys(studies) as Study[];
