---
name: project-page
description: 为 DingQian Zhang 的作品集网站新建、重排或检查项目页，提供电子游戏、桌游、技术项目（VFX / Shader / 工具 / 3D）三种带空白图文占位的模板和内容层级规范。只要用户提到新项目页、项目模板、placeholder、把作品放进网站、项目内容怎么排、某一页太乱或缺内容，都应使用，即使没说"模板"或"skill"。Use for any new, restructured or reviewed project page in this portfolio (video game, board game, technical art).
---

# 项目页

招聘者往往先扫一眼，再决定要不要细看。所以每页都按三层深度安排，读者停在哪一层都能带走完整的信息：

| 深度 | 读者得到什么 | 对应内容 |
|---|---|---|
| 几秒 | 这是什么、你做了什么、长什么样 | 标题、一句话、事实栏、主视觉 |
| 一分钟 | 它真的能玩 / 能用，而且是你做的 | 视频、What I did、Summary |
| 细读 | 你怎么思考、怎么改 | 机制、拆解、问题 → 改动 → 结果、反思 |

先给结果，再讲过程。灵感和背景资料放在能说明设计决定的地方，不要放在最前面。

## 选类型

| 项目 | 模板 | 动手前先读 |
|---|---|---|
| 电子游戏、关卡、Game Jam | `video-game` | [references/video-game.md](references/video-game.md) |
| 桌游、卡牌、实体游戏 | `board-game` | [references/board-game.md](references/board-game.md) |
| VFX、Shader、工具、动画、雕刻建模 | `technical` | [references/technical.md](references/technical.md) |

混合项目看用户最想证明什么能力：想证明设计就用游戏模板，想证明制作就用技术模板。两边都很重要时，主页面放一节摘要，另开一页技术拆解并互相链接。

想知道某条规则来自哪里，或用户给了新的参考网站，读 [references/sources.md](references/sources.md)。

## 新建页面

```powershell
python .claude/skills/project-page/scripts/project_page.py new video-game my-slug "My Game"
```

会生成 `/my-slug/index.html` 和 `media/my-slug/`。目录已存在时脚本会停下，不覆盖。

1. **先收集素材**：读用户给的文件夹、文档、Figma 或旧页面，列出已有和缺少的内容。
2. **填开头和 What I did**，再填其余部分。
3. **替换占位**：图片占位是 `<div class="ph" data-todo>`，换成
   `<img src="/media/my-slug/core-loop.webp" width="…" height="…" alt="…" loading="lazy" decoding="async">`（主视觉用 `loading="eager"`）。文字填好后删掉 `data-todo`。
4. **删掉用不上的部分**：标了"可选"的小节没有内容就整节删除。空着或凑数的小节比没有更伤作品。
5. **检查**：`project_page.py check my-slug` 会列出剩余占位、缺失文件和指向不存在小节的链接。项目页不放页内目录。
6. 在浏览器里看桌面和手机宽度。
7. 用户要求上线时，再在首页 `index.html` 加卡片。仍有占位的页面不要链接到首页。

用户只想要一个空白模板时，做到新建这一步就可以，把占位留着。

## 重排已有页面

旧页面（TileTale、The Edge of Abyss、Bounce Space、Trigram Deduction、Chinese Bagua VFX、Fox）由 `tools/build_from_reference.py` 生成，使用逐格定位的 CSS，重新运行会覆盖手改的内容。重排时先给用户一张"现有内容 → 新小节"的对照表，标出缺口，确认后再动手。把内容搬进新模板，不要在旧网格上修补。

Lost in the Sands 的开头到视频为止是照 Figma 手写的，原样保留；视频之后的部分（`.sands-project`）用的是本模板，配色写在 `styles/pages/lostinthesands.css`。

## 内容规则

- **不编造。** 试玩人数、场次、性能数据、团队分工、下载量，只写用户提供或素材里有的。缺的留着占位并问用户。这些内容面试时会被追问。
- **写清归属。** 团队项目说明哪些是用户做的；第三方模型、插件、参考作品都注明来源。
- **小标题写结论。** "把提示印在棋盘上，规则查阅减少"比"迭代 2"有用。一级小节名保持模板里的固定英文，方便招聘者跨项目对比。
- **一张图证明一件事。** 图注写"看这里说明了什么"，不重复图里已有的东西。机制和特效优先用短循环视频或动图。
- **段落不超过 4 句。** 更长的内容改成图解、表格或问题 → 改动 → 结果。
- 页面正文用英文，与网站一致；模板里的中文是给填写者的提示，发布前应全部被替换。

## 样式

共用样式在 `/styles/project.css`，全部页面共享，不要为单页改它。每个项目的气氛通过 `<main class="project">` 上的变量设置：`--bg`、`--fg`、`--accent`，以及背景图。背景图上的文字要保持清楚可读。

`media/` 里放 WebP，宽度不超过 2200px，文件名描述内容。视频放 YouTube，用 `youtube-nocookie.com` 嵌入。
