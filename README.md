# 房产大亨 · 收租街

v0.14.0　｜　2026 年 12 月 25 日　｜　移动端优先的 3D 放置游戏

[开始经营](https://shuidong-homes.littlezhou.chatgpt.site/)　[玩家旅程](https://shuidong-homes.littlezhou.chatgpt.site/journey.html)　[经典版](https://shuidong-homes.littlezhou.chatgpt.site/classic.html)　[开发约束](docs/开发约束.md)　[数值模拟](docs/项目概述.md)

从惠州水东街的一间毛坯房起步。找房一次就能多一份租金，买到第 3 套就能请中介，凑齐同城同类 5 套可以整批翻新。每个城市有自己的房价和团队，六城租金一起入账。赚到首个 1B 时，选一组天赋开新公司。

## 快速体验

| 临时进度 | 可以做什么 |
| --- | --- |
| [中介](https://shuidong-homes.littlezhou.chatgpt.site/#agents) | 设预算、指定找房类型、升职 |
| [传世别墅](https://shuidong-homes.littlezhou.chatgpt.site/#villa) | 看保底出场和逐条揭晓 |
| [六城](https://shuidong-homes.littlezhou.chatgpt.site/#skyline) | 在上海看高层街区，切换公司 |
| [传承](https://shuidong-homes.littlezhou.chatgpt.site/#talents) | 分配首批 3 点，确认重开与自动化 |
| [离线](https://shuidong-homes.littlezhou.chatgpt.site/#away) | 看托管支出、净收入和新增房产 |

体验入口不写正式进度。点击「回原档」回到正常经营。站点权限沿用原设置。存档只在当前浏览器和站点保存。经典版沿用 v0.13 的存档，两个模式互不覆盖。全部金额均为游戏数值。

## 运行与验证

常规构建只需 Python 3 与 Node.js 22 或更高版本。内嵌模型、音效、数据和字体，无需安装 npm 依赖。

```sh
npm test
npm run pace
python3 build.py --web web-dist
python3 -m http.server 8080 --directory web-dist
```

[本地试玩](http://localhost:8080/)　·　运行 `python3 build.py` 生成带有 game 目录的 game.zip。新模式使用本地存档，排行榜等原有 TapTap 服务仅接在经典模式。未向 TapTap 提交版本。

运行 `python3 tools/layout.py` 后，在 work/qa 目录启动静态服务器。打开 qa.html 与 qa.html?wide，点「回归」检查竖屏和横屏，layout.html 用于经典版回归。测试目录只供本地验收。更改中文文案后用安装了 fonttools 和 Noto CJK 的 Python 环境运行 `python3 tools/font.py`，再重新构建。
