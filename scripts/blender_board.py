"""Create a NEW editable VSE storyboard from local stills and optional audio."""
import json
import math
from pathlib import Path
import runpy
import sys

import bpy


def build(source, destination):
    scene = bpy.context.scene
    occupied = scene.sequence_editor and scene.sequence_editor.strips
    if not bpy.app.background or bpy.data.filepath or occupied or scene.timeline_markers:
        raise RuntimeError("只在独立的空白后台会话创建分镜。返修请使用原工程")
    target = Path(destination).absolute()
    if target.exists() or target.is_symlink() or target.suffix.lower() != ".blend":
        raise ValueError("请选择未占用的 .blend 路径")
    target = target.resolve()
    source = Path(source).resolve()
    data = json.loads(source.read_text(encoding="utf-8"))
    fps, w, h = (data[k] for k in ("fps", "width", "height"))
    if not all(type(n) is int and n > 0 for n in (fps, w, h)):
        raise ValueError("分镜模板需正整数帧率与尺寸")
    shots = data["shots"]
    length = math.ceil(data["duration"] * fps - 1e-9)
    cuts = [1 + math.floor(s["at"] * fps + 0.5) for s in shots] + [length + 1]
    if not shots or shots[0]["at"] != 0 or any(b <= a for a, b in zip(cuts, cuts[1:])):
        raise ValueError("镜头从 0 秒开始，每镜至少一帧")
    start = data.get("start", 0)
    if start < 0:
        raise ValueError("原曲起点不能小于零")

    def media(name):
        path = (source.parent / name).resolve()
        if not path.is_file():
            raise FileNotFoundError(path)
        return str(path)

    images = [media(s["image"]) for s in shots]
    audio = media(data["audio"]) if data.get("audio") else None
    scene.render.fps, scene.render.fps_base = fps, 1
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.render.resolution_percentage = 100
    scene.frame_start, scene.frame_end = 1, length
    if (scene.render.fps, scene.render.resolution_x, scene.render.resolution_y,
            scene.frame_end) != (fps, w, h, length):
        raise ValueError("尺寸、帧率或长度超出 Blender 支持范围")
    scene.render.use_sequencer = True
    scene["song_start_seconds"] = start
    strips = scene.sequence_editor_create().strips
    if audio:
        sound = strips.new_sound("原曲", audio, 1, 1 - math.floor(start * fps + 0.5))
        if sound.right_handle < length + 1:
            raise ValueError("原曲长度不足，检查 start 与 duration")
        sound.left_handle, sound.right_handle = 1, length + 1
        sound.show_waveform = True
    for i, (shot, image) in enumerate(zip(shots, images)):
        name = f'{i + 1:02} · {shot.get("name") or shot.get("text") or Path(image).stem}'
        scene.timeline_markers.new(name, frame=cuts[i])
        strip = strips.new_image(name, image, 2, cuts[i], fit_method="FIT")
        strip.right_handle = cuts[i + 1]
    scene.frame_set(1)
    guard = runpy.run_path(str(Path(__file__).with_name("blender_project.py")))
    # Keep external files relative to the destination rather than the shell's cwd.
    for strip in strips:
        if strip.type == "IMAGE":
            strip.directory = bpy.path.relpath(strip.directory, start=str(target.parent))
        elif strip.type == "SOUND":
            strip.sound.filepath = bpy.path.relpath(strip.sound.filepath, start=str(target.parent))
    return guard["first_save"](target, scene.name)


if __name__ == "__main__":
    source, destination = sys.argv[sys.argv.index("--") + 1:]
    print(build(source, destination))
