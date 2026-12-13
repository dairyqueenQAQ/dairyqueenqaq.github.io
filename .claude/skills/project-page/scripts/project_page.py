"""Create a project page from a template, or check one for leftovers. Run from anywhere.

  python .claude/skills/project-page/scripts/project_page.py new video-game my-slug "My Game"
  python .claude/skills/project-page/scripts/project_page.py check my-slug
"""
import html
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
ROOT = SKILL.parents[2]
TYPES = ("video-game", "board-game", "technical")


def new(kind, slug, title):
    if kind not in TYPES:
        sys.exit(f"type must be one of: {', '.join(TYPES)}")
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        sys.exit("slug may only contain a-z, 0-9 and -")
    page = ROOT / slug / "index.html"
    if page.parent.exists():
        sys.exit(f"{page.parent} already exists; nothing was changed")
    text = (SKILL / "assets" / f"{kind}.html").read_text(encoding="utf-8")
    text = text.replace("Project Title", html.escape(title)).replace("/media/slug/", f"/media/{slug}/")
    page.parent.mkdir()
    page.write_text(text, encoding="utf-8", newline="\n")
    (ROOT / "media" / slug).mkdir(exist_ok=True)
    print(f"created {slug}/index.html and media/{slug}/")


def check(slug):
    page = ROOT / slug / "index.html"
    if not page.is_file():
        sys.exit(f"no page at {slug}/index.html")
    live = re.sub(r"<!--.*?-->", "", page.read_text(encoding="utf-8"), flags=re.S)
    problems = []

    section, left = "opening", {}
    for tag in re.finditer(r'<section id="([^"]+)"|<[^>]*\sdata-todo\b|<div class="ph"', live):
        if tag[1]:
            section = tag[1]
        else:
            left[section] = left.get(section, 0) + 1
    problems += [f"{count} placeholder(s) left in: {name}" for name, count in left.items()]

    problems += [f"image without alt: {img[:90]}" for img in re.findall(r"<img\b[^>]*>", live) if " alt=" not in img]

    for match in re.findall(r"""(?:src|href|poster)="(/(?!/)[^"#?]*)|url\(['"]?(/[^'")]+)""", live):
        path = match[0] or match[1]
        target = ROOT / path.lstrip("/")
        if path.endswith("/"):
            target = target / "index.html"
        if not target.is_file():
            problems.append(f"missing file: {path}")

    ids = set(re.findall(r'\sid="([^"]+)"', live))
    anchors = set(re.findall(r'href="#([^"]+)"', live))
    sections = set(re.findall(r'<section id="([^"]+)"', live))
    problems += [f"link to a section that does not exist: #{name}" for name in sorted(anchors - ids)]
    if 'class="project-toc"' in live:  # the page menu is optional
        problems += [f"section missing from the page menu: #{name}" for name in sorted(sections - anchors)]

    print("\n".join(problems) or "ready: no placeholders, missing files or menu mismatches")
    return bool(problems)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    if len(args) == 4 and args[0] == "new":
        new(*args[1:])
    elif len(args) == 2 and args[0] == "check":
        sys.exit(check(args[1]))
    else:
        sys.exit(__doc__)
