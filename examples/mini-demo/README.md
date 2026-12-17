# AFTERIMAGE · 8 秒练习

![每隔一秒取样，四个镜头各两张](preview.jpg)

在 Skill 根目录运行。需要 Node.js 20+、npm、FFmpeg 和 ffprobe。

```sh
npm ci
npm run demo
```

每次在 build 下生成独立 demo- 开头的目录，内有原创合成节拍 music.wav、可编辑 timeline.json、带声 demo.mp4 和缩略图 sheet.jpg。合成与渲染都在本地完成，无需 API 密钥。片中有短促局部反色。

| 时间 | 观察点 | 试着改一次 |
| --- | --- | --- |
| 0–2 秒 | 星球遮住后半圈，前半圈从星球前通过 | 去掉 push，只比较镜头变化 |
| 2–4 秒 | 遮挡打开，雨中的眼睛短暂闭合 | 在 2.84 秒附近预览，检查瞳孔是否被遮住 |
| 4–6 秒 | 正拍冲击和纵深文字 | 去掉 negative，判断冲击是否依然成立 |
| 6–8 秒 | 相同星球回归，加入水波 | 替换结尾文字，检查是否压到波纹 |

把输出目录中的时间线另存并调整，按[渲染说明](../../references/rendering.md)只导出修改的两秒。音频由 [demo.cjs](demo.cjs) 合成，画面取自[四镜模板](../../assets/timeline-template.json)。
