# Music MV Creator · 音乐 MV 创作

一个帮助创作者把歌曲做成音乐 MV 或卡点手书的 Agent Skill。可以先做十几秒带声样片，确定画风和节奏，再按时间码逐镜返修。

[下载 Skill](https://github.com/MoChun-dev/music-mv-creator/releases/latest/download/music-mv-creator.zip) · [创作者指南](guides/README.md) · [卡点手书技巧](guides/beat-editing.md) · [十四版创作复盘](guides/nocturne.md)

## 作品展示 · Floomin’ All Day — Nocturne

[![Floomin’ All Day 封面，点击下载 4K 原片](docs/nocturne.jpg)](https://github.com/MoChun-dev/music-mv-creator/releases/download/v0.1.1/Floomin-Nocturne-4K60.mp4)

**[下载 4K 原片（含声音）](https://github.com/MoChun-dev/music-mv-creator/releases/download/v0.1.1/Floomin-Nocturne-4K60.mp4)** · 3840 × 2160 · 60 fps · 2 分 39 秒 · 522 MiB

> 画面含快速闪烁和明暗反转。音乐《Floomin’ All Day》由 Adrian van Sin 创作。展示视频、封面及音乐不在本仓库的 MIT 授权范围内。

我们从这支手书的制作与多轮返修中提炼了这个 Skill。原片完成后，又用 Skill 配合已有工程试跑了前奏和前四句。可以从这三处看不同的节奏处理。

| 时间 | 看点 |
| --- | --- |
| 00:49 | 牌叠切开、展开成扇，再抽出黑桃 K，连续动作跨越多个重拍。 |
| 01:01 | 约会段切换到宽银幕剪影，放慢剪辑，让歌词和人物关系成为焦点。 |
| 02:05 | 用三张原画完成侧目，闭眼、睁眼和转头分别停留 26、24、26 帧。 |

## 快速开始

下载并解压，保留包含 `SKILL.md` 的整个 `music-mv-creator` 目录。以 Codex 为例，将它放在项目的 `.agents/skills/` 下，开启新会话，附上有权使用的音频和角色素材，试试这段话。

> 用 $music-mv-creator 做一段卡点手书，只做前奏和前四句。保留我上传的角色设定，主画风用赛璐璐，副歌加一点几何动效。人物少动，背景用代码做。交付带声音的样片和可编辑工程。

也可以只给一首歌，让 Agent 先提几个方向。已有明确想法时，直接描述镜头或提供参考作品。返修时可以说「只改 00:08 到 00:10，重拍时推近一次，其他镜头保持不变」。

## 十种画风，可混搭

| 极简黑白 | 日系赛璐璐 | 涂鸦手绘 | 波普艺术 | 数字故障 |
|---|---|---|---|---|
| ![黑白](assets/previews/monochrome.jpg) | ![赛璐璐](assets/previews/cel.jpg) | ![手绘](assets/previews/doodle.jpg) | ![波普](assets/previews/pop.jpg) | ![故障](assets/previews/glitch.jpg) |
| **千禧复古** | **梦幻绘本** | **拼贴艺术** | **电影质感** | **几何动效** |
| ![千禧](assets/previews/y2k.jpg) | ![绘本](assets/previews/dreamy.jpg) | ![拼贴](assets/previews/collage.jpg) | ![电影](assets/previews/cinematic.jpg) | ![几何](assets/previews/motion.jpg) |

示意图只供选风格。创作时只采用选中的[画风提示词](references/styles.js)，角色、场景与配色可独立指定。客户端不支持内嵌选择器时，解压后用浏览器打开 `assets/chooser.html`，选好后将需求复制回对话。

## 运行条件与测试范围

- 策划、分镜与返修指引可直接阅读。内嵌选择器构建需要 Node.js，本地浏览器版可直接打开。
- 可选工具 `scripts/mv.py` 需要 Python 3.9+、NumPy、FFmpeg 和 ffprobe。支持检测候选瞬态、计算镜头帧数、为已有画面轨混音并抽查音轨偏移。
- 原画和画面渲染依赖所用 Agent 的工具及本机环境。Skill 下载包不含示例视频、歌曲、人物原画或现成影片工程。
- 首版用已有工程试跑了 13.92 秒带声样片，验证了跨段截取、局部返修与音轨检查。不同客户端的交互方式和从零创作的效果仍需实际验证。

## 许可证

[MIT License](LICENSE) © 2026 MoChun-dev
