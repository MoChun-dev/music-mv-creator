"""Run inside Blender. Loading this module never saves or edits the open project."""
from datetime import datetime
from pathlib import Path
import shutil
import tempfile

import bpy


def inspect_project():
    """Read the live scene without creating a sequencer or changing selection."""
    scene = bpy.context.scene
    editor = scene.sequence_editor
    return dict(path=bpy.data.filepath, dirty=bpy.data.is_dirty, scene=scene.name,
                background=bpy.app.background, version=bpy.app.version_string,
                frame=scene.frame_current, fps=scene.render.fps / scene.render.fps_base,
                selected=[s.name for s in editor.strips if s.select] if editor else [])


def _path(value):
    path = Path(value)
    if not path.is_absolute() or path.suffix.lower() != ".blend" or path.is_symlink():
        raise ValueError("请给出实际 .blend 文件的绝对路径")
    return path.resolve()


def _check(path, scene):
    if bpy.context.scene.name != scene or not bpy.data.filepath or _path(bpy.data.filepath) != path:
        raise RuntimeError("当前工程或场景与预期不同，停止写入")
    if not path.is_file() or not path.stat().st_size:
        raise RuntimeError("工程文件缺失或为空，停止写入")


def _verify(result, path, scene):
    # Background Blender can keep is_dirty true even after a successful save.
    if "FINISHED" not in result or (not bpy.app.background and bpy.data.is_dirty):
        raise RuntimeError("工程保存未完成，停止修改")
    _check(path, scene)


def first_save(destination, scene):
    """Only for an explicitly identified untitled project or a new isolated session."""
    path = _path(destination)
    if bpy.data.filepath or bpy.context.scene.name != scene or path.exists():
        raise RuntimeError("首次保存只适用于已确认的未命名工程和空闲路径")
    path.parent.mkdir(parents=True, exist_ok=True)
    _verify(bpy.ops.wm.save_as_mainfile(filepath=str(path), relative_remap=True), path, scene)
    return str(path)


def _stamp(path):
    stat = path.stat()
    return stat.st_ino, stat.st_size, stat.st_mtime_ns


def before_edit(expected_path, scene):
    """Save pending work, then freeze a sibling copy so // paths still resolve."""
    path = _path(expected_path)
    _check(path, scene)
    dirty = bpy.data.is_dirty
    if dirty:
        _verify(bpy.ops.wm.save_mainfile(), path, scene)
    stamp = _stamp(path)
    prefix = path.stem + datetime.now().strftime(".before-%Y%m%d-%H%M%S-")
    with tempfile.NamedTemporaryFile(dir=path.parent, prefix=prefix, suffix=".blend", delete=False) as f:
        backup = Path(f.name)
        with path.open("rb") as src:
            shutil.copyfileobj(src, f)
    if backup.stat().st_size != stamp[1] or stamp != _stamp(path):
        raise RuntimeError("备份不完整或原文件已变化，停止修改")
    if not bpy.app.background and bpy.ops.ed.undo_push.poll():
        bpy.ops.ed.undo_push(message="MV Director · 修改前")
    return dict(path=str(path), scene=scene, saved_dirty=dirty, backup=str(backup), stamp=stamp)


def finish_edit(checkpoint):
    """Call only after the edit and its checks succeeded, never in a finally block."""
    path, scene = _path(checkpoint["path"]), checkpoint["scene"]
    _check(path, scene)
    if _stamp(path) != tuple(checkpoint["stamp"]) or not Path(checkpoint["backup"]).is_file():
        raise RuntimeError("原文件已被其他操作写入或备份缺失，停止覆盖")
    _verify(bpy.ops.wm.save_mainfile(), path, scene)
    return inspect_project()
