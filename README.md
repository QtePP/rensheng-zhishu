# 《人生之书——如果》

一个可以离线运行的单文件 H5 人生模拟游戏。

**在线试玩：<https://qtepp.github.io/rensheng-zhishu/>**

打开就是「人生之书」副本库：选一段人生，把它走完。

## 里面有什么

| 副本 | 内容 |
|---|---|
| **小狮 · 如果** | 1985 年生于广东东莞，2003—2026 的九页人生：六次选择 + 三次拷问 + 六段分支事件。70 种结局，4,959,918 条路径。 |
| **三国 · 东汉末年** | 十二幕 38 个场景，从涿郡桑树到白帝托孤。8 种结局。 |
| **50 段别人的人生** | 月薪三千、嫁给爱情、一次误诊、守村人、榜一大哥……每段 3 页 × 3 个选择，共 233 个结局。 |

- 52 个可玩副本
- **全部离线**：没有外部请求、没有 API Key、没有模型
- 每个选项都有自己的后续场景（不是同一套模板）
- 结局页会按这一世的主题推荐下一段人生
- 副本库和副本内都有「模拟体验」，自动推演到结局

## 快速开始

直接打开 `index.html` 即可（双击，或拖进浏览器）。

```bash
npm install       # 只装 esbuild
npm run build     # 重新生成 index.html / demo/*.html
npm test          # 引擎测试：16 项
npm run simulate  # 三国 38 场景 / 8 结局的无头验收
```

路由（同一个 HTML，靠 hash 切换）：

- `index.html` → 人生之书副本库
- `index.html#life` → 小狮 · 如果
- `index.html#copybook` → 副本库
- `index.html#sanguo` → 三国

## 项目结构

```
index.html            统一入口（副本库），单文件
demo/
  life.html           同一份构建（旧链接兼容）
  card.html           三国 · 4:6 单卡（独立版）
  sanguo.html         三国 · 长页版
src/
  main-app.js         入口路由：#life / #copybook / #sanguo
  life-app.js         小狮的一生（《如果》）
  life-policy.js      本机决策器
  instance-app.js     50 段短人生的副本库
  card.js             三国 4:6 卡
  app.js              三国长页版
  game.js endings.js policy.js   三国控制器 / 结局 / 推演
  engine/life.js      人生模拟引擎（纯 JS）
  engine/sanguo/      三国引擎（纯 JS）
  data/life.json      小狮的一生：14 章 83 个选项 70 结局
  data/instances.json 50 段短人生：233 个结局
  data/acts.json      三国十二幕 38 场景
  templates/          页面骨架与样式（内联）
tests/                引擎测试（node:test）
build.mjs             esbuild 单文件构建
```

## 怎么做的

- **引擎是真的**：`src/engine/life.js` 是一个纯 JS 裁决器：六个数值（钱 / 健康 / 爱 / 自由 / 父母 / 遗憾）、欲望账本、复利、前置锁路、章节路由（`goto`）与「picks」条件。页面只负责把这一页讲出来。
- **每选必不同**：83 个选项各有一段专属的 `after`；55 个选项用 `goto` 跳到分支事件页；下一章的开场会认你上一页选了什么。
- **结局不是抽奖**：每个结局由这一生的主题 × 代价矩阵、或具体的选择链（flag / 数值条件）决定。
- **离线可玩**：单文件 HTML，无 `<script src>`、无 `<link>`、无图片外链。

## 数据

- 主线：`data/life.json` — 14 章（9 页 + 5 段分支事件）、83 个选项、70 个结局，4,959,918 条路径全部可达。
- 副本：`data/instances.json` — 50 段人生，233 个结局，所有 flag 都参与结局判定。
- 三国：`data/acts.json` — 12 幕 38 场景，8 个结局。

## 来源与致谢

- 三国部分取材自《三国志》等史料，是一个可改写的三国人生模拟。
- 50 段短人生的题材灵感来自 B 站 @穿梭人生Up 与抖音 @潦草人生 的视频标题；**剧情为本游戏原创**，只借用处境，不照抄文案。
- 小狮、阿远、小满、老周等人物均为虚构。

## License

MIT — 见 [LICENSE](LICENSE)。
