# 四秒空白工程

复制整个目录，保留 timeline.json。先从 Skill 根目录试渲染，路径按副本实际位置调整。

```sh
node scripts/render.cjs assets/project-template/timeline.json build/start.mp4
```

把第一镜换成下面这一项，并把 still.png 放在 JSON 旁边，就能让原画缓慢推近。

```json
{"at": 0, "image": "still.png", "fx": ["push"]}
```

要配乐，在顶层增加 `"audio": "song.wav",` 并把歌放在同目录，改用 export.cjs。详细见[渲染说明](../../references/rendering.md)。
