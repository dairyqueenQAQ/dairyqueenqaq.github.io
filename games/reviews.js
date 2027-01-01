/* My comments on games, shown on /games/ and /zh/games/ (scripts/games-feed.js): hover a card for a preview, click it for the full text.
   - The key is the game's slug in games/data.js. A game without an entry here keeps a plain card.
   - zh / en: one string per paragraph.
   After editing, raise ?v= on reviews.js in games/index.html and zh/games/index.html so returning visitors get the new text. */

window.REVIEWS = {
  moncage: {
    zh: [
      '玩法很新颖，但是这股新鲜劲过去之后，玩得其实很折磨。游戏本质是 puzzle game，但是解开谜题的正反馈很低，而且很容易卡关。卡关了就要去看视频解答，让玩家感觉自己很愚蠢：怎么连这都想不到？',
      '更加让人感觉不舒服的一点是，有时候明明你感觉不同面的视角已经连上了，但是程序判定没连上，导致我以为我做错了，从而寻找其他的解法。直到最后我看视频才发现我是对的，仅仅是因为少转了几度，导致没有完美贴合。应该加点吸附。',
    ],
    en: [
      'The core idea is really fresh, but once the novelty wears off, playing it is honestly a grind. At heart it’s a puzzle game, yet solving a puzzle gives very little payoff, and it’s easy to get stuck. When you do, you end up watching a video walkthrough and feeling stupid: how did I not think of that?',
      'What bothers me even more is that sometimes the views on different faces clearly look connected, but the game decides they aren’t. I assumed I was wrong and went looking for other solutions, only to find out from a video that I’d been right all along. I was just a few degrees short of a perfect alignment. It should have some snapping.',
    ],
  },
  drunkengoddessreflux: {
    zh: [
      '游戏的音乐、美术动画以及画作的一些隐喻都十分出色，很吸引人。但长时间游玩会发现玩法逐渐单一，很多卡牌其实和滚木没啥区别，主要是听几张核心卡牌来翻倍再翻倍。',
      '然后减醉酒值上限，减完我发现后面打不过了，是不是只能重开？有点太难受了。玩法重复，还要我重开，导致我没有打其他结局的动力了。',
    ],
    en: [
      'The music, the animation and some of the metaphors in the paintings are all excellent and really drew me in. But over a longer playthrough the gameplay starts to feel one-note. A lot of the cards are basically dead weight, and it mostly comes down to waiting for a few core cards so you can double, then double again.',
      'Then you lower the drunkenness cap, and once I had, I found I couldn’t beat what came next. So is starting over the only option? That just feels bad. With gameplay this repetitive, being made to restart left me with no motivation to go for the other endings.',
    ],
  },
};
