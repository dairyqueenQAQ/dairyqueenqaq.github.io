# DingQian Zhang — Game Design Portfolio

Static GitHub Pages version of [zhangdingqian.com](https://www.zhangdingqian.com/).

The published site has a home page, AboutMe page, and seven project pages. Each project is a directory with its own `index.html`, so direct links such as `/tiletale/` work on GitHub Pages. Layout and navigation styles are shared in `styles/site.css`; the page-specific grid positions are in `styles/pages/`. The mobile menu is in `scripts/site.js`.

`media/` contains web-sized WebP copies. The original `Assets/` folder remains local and is ignored by Git. PSDs and MP4s are not published.

TrigramDeduction, TheEdgeOfAbyss, TileTale, and BounceSpace embed their YouTube videos in the original reserved grid cells. Players use privacy-enhanced `youtube-nocookie.com` URLs, descriptive titles, fullscreen support, and lazy loading. Videos start when clicked. Update `YOUTUBE_VIDEOS` in `tools/build_from_reference.py` to change these videos.

To preview locally, serve the repository root with any static HTTP server (for example, `python -m http.server 8765`).

`tools/build_from_reference.py` can regenerate the pages and optimized images from the public original site and a local `Assets/` folder. It requires Python with `lxml` and `Pillow`. It overwrites generated page files; update the generator for changes that must survive rebuilding.

## Lost in the Sands

`/lostinthesands/` is not part of the old site, so the generator does not rebuild it. The page and `styles/pages/lostinthesands.css` are written by hand from the Figma frame "网页" in the `graduate-design` file: lengths in the stylesheet are Figma pixels multiplied by `--u`, which scales the 2560px design to the viewport. The sand image is a fixed full-viewport background. The YouTube video ID is in the page HTML. Everything after the video uses the shared project template (`styles/project.css`) with this page's colours.

Its images come from the Figma source images saved in `Assets/LostInTheSands/`. Run `python tools/build_lostinthesands_media.py` (requires `Pillow`) to rebuild `media/lostinthesands/`. The gameplay clips (`gameplay-*.mp4`), the Version 1 prototype clips (`v1-*.mp4`), the design sketches (`sketch.webp`, `v2-sketch.webp`), the Version 2 prototype images (`v2-demo-*.webp`), the Art & UI media (`art-*` and `ui-*`: model renders and animation loops from the Unity project's FBX files, clips from the gameplay recording, and UI sprites), the exhibition photos (`exhibition-*.webp`) and the diagrams (`core-loop*.svg`, `cross-layer*.svg`, standalone SVGs with their Raleway letters embedded) are added by hand.

## Desktop layout calibration

The desktop reference viewport is 2560 x 1272 CSS pixels, calibrated visually against the owner's 3840 x 1908 reference screenshot (the actual OS/browser scaling was not independently measured). Content uses the original 2000px maximum width and 4vw side gutters. Typography follows the original viewport-based formula, capped at the content width; heading/paragraph margins are 34px/17px. Image frames preserve native aspect ratios, alignment, focal points, and corner radii, and reserve their grid area before lazy images load.

Layout verification covered all eight pages at this desktop viewport and at 390px mobile width. Change shared layout rules in `styles/site.css`; the generator preserves image sizing metadata when pages are rebuilt. Grid positions that differ from the generated page styles (so that wrapped text does not run into the next block) are in `styles/site.css` under "Desktop grid fixes".

## Games I've played (draft)

`/games/` lists games I've played as cover cards (cover + title, over the home page's background), not yet linked from the home page. Cards with a comment in `games/reviews.js` show it on hover and open it in full on click; the others don't open anything. The list is in `games/data.js`; `genres` are each game's Steam genres (games not on Steam are matched by hand) and, like platforms (guesses), are only used by the search box. Covers are official art, 600 x 900 WebP in `media/games/`: the Steam store's library capsule for Steam games, the Microsoft Store poster for Minecraft, VALORANT and Teamfight Tactics, and for the rest (League of Legends, Arknights, mobile games) key art from the official site, cropped to 2:3 with the official logo added where available. Each entry's `source` / `sourceUrl` records where its cover came from. Code: `scripts/games-feed.js`, `styles/pages/games-feed.css`.

## Chinese pages

Every page has a Chinese version under `/zh/` (`/zh/`, `/zh/aboutme/`, `/zh/tiletale/` and so on). These are static copies: they use the same stylesheets, scripts and images as the English pages, so when you edit the text or layout of one language, make the same change in the other. The `.lang-switch` link in the header joins each pair, and links on Chinese pages lead to other Chinese pages. `/zh/games/` reads the same `games/*.js` data; the Chinese genre names are in `scripts/games-feed.js`. The Lost in the Sands diagrams have Chinese copies named `media/lostinthesands/*-zh.svg`. Chinese type rules are at the end of `styles/site.css`. `tools/build_from_reference.py` does not build the Chinese pages.

## New project pages

New pages start from one of three placeholder templates (video game, board game, technical) in `.claude/skills/project-page/`. They share `styles/project.css` and are not rebuilt by the generator. Create one with `python .claude/skills/project-page/scripts/project_page.py new video-game my-slug "My Game"`, and run the same script with `check my-slug` before linking it from the home page.
