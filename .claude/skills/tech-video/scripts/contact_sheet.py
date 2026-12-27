"""Contact sheet with timecodes from a recording. Uses Blender to read the video (no ffmpeg needed).

python contact_sheet.py recording.mp4 sheet.jpg [--step 5] [--start 0] [--end 60] [--cols 4]
"""
import argparse, glob, os, subprocess, sys, tempfile

RENDER = r'''
import bpy, sys
src, out, step, start, end = sys.argv[sys.argv.index("--") + 1:]
step, start, end = float(step), float(start), float(end)
sc = bpy.context.scene
se = sc.sequence_editor_create()
strips = se.strips if hasattr(se, "strips") else se.sequences
st = strips.new_movie("v", src, 1, 1)
el = st.elements[0]
fps, n, w = el.orig_fps, st.frame_final_duration, 640
r = sc.render
r.resolution_x, r.resolution_y, r.resolution_percentage = w, round(w * el.orig_height / el.orig_width / 2) * 2, 100
st.transform.scale_x = st.transform.scale_y = w / el.orig_width
sc.view_settings.view_transform = "Standard"
r.image_settings.file_format = "JPEG"
print(f"INFO {el.orig_width}x{el.orig_height}, {fps:g} fps, {n / fps:.1f} s")
t = start
while t * fps < n and (end <= 0 or t <= end):
    sc.frame_set(1 + int(t * fps))
    r.filepath = f"{out}/{t:08.1f}.jpg"
    bpy.ops.render.render(write_still=True)
    t += step
'''


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video")
    p.add_argument("sheet")
    p.add_argument("--step", type=float, default=5)
    p.add_argument("--start", type=float, default=0)
    p.add_argument("--end", type=float, default=0, help="0 = to the end")
    p.add_argument("--cols", type=int, default=4)
    p.add_argument("--blender", default=os.environ.get("BLENDER"))
    a = p.parse_args()
    if a.step <= 0 or a.cols < 1:
        p.error("--step and --cols must be positive")
    if not os.path.isfile(a.video):
        sys.exit(f"Video not found: {a.video}")
    blender = a.blender or next(iter(sorted(glob.glob("C:/Program Files/Blender Foundation/*/blender.exe"), reverse=True)), None)
    if not blender:
        sys.exit("Blender not found: pass --blender or set BLENDER")
    from PIL import Image, ImageDraw, ImageFont

    with tempfile.TemporaryDirectory() as tmp:
        run = subprocess.run([blender, "-b", "--factory-startup", "--python-expr", RENDER, "--",
                              os.path.abspath(a.video), tmp.replace("\\", "/"), str(a.step), str(a.start), str(a.end)],
                             capture_output=True, text=True, encoding="utf-8", errors="replace")
        frames = sorted(glob.glob(tmp + "/*.jpg"))
        if not frames:
            sys.exit("No frames rendered.\n" + (run.stdout + run.stderr)[-1500:])
        print(next((l for l in run.stdout.splitlines() if l.startswith("INFO")), ""))
        w, h = Image.open(frames[0]).size
        sheet = Image.new("RGB", (a.cols * (w + 6), -(-len(frames) // a.cols) * (h + 6)), "#222")
        font, d = ImageFont.load_default(26), ImageDraw.Draw(sheet)
        for i, f in enumerate(frames):
            x, y = i % a.cols * (w + 6), i // a.cols * (h + 6)
            with Image.open(f) as im:
                sheet.paste(im, (x, y))
            t = float(os.path.basename(f)[:-4])
            d.rectangle((x, y, x + 92, y + 34), fill="black")
            d.text((x + 6, y + 2), f"{int(t // 60)}:{t % 60:04.1f}", fill="yellow", font=font)
        sheet.save(a.sheet)
    print(f"{len(frames)} frames -> {a.sheet}")


main()
