# 房产大亨 · 收租街

v0.18.0　｜　2026 年 12 月 25 日　｜　移动端优先的 3D 放置游戏

[开始经营](https://shuidong-homes.littlezhou.chatgpt.site/)　[开发约束](docs/开发约束.md)　[数值模拟](docs/项目概述.md)

从惠州水东街的一间毛坯房起步。找房一次就能多一份租金，买到第 3 套就能请中介，凑齐同城同类 5 套可以整批翻新。每个城市有自己的房价和团队，六城租金一起入账。赚到首个 1B 时，选一组天赋开新公司。

街区随房产数量自动拉远。双指或加减键可在 75% 到 300% 之间缩放，放大后拖动街景，点百分比回正。电脑可以用滚轮。

目标条悬在整个经营菜单上方。在目标条或菜单头部下滑收起，上滑展开，也可以点箭头。点地图里的住宅就能查看本城同类房的持有量、每秒租金、找房费和翻新增收。首轮从第一套起至少经营 20 分钟，惠州累计收租 520 万后，花 150 万到成都开串串摊。每城有十种专属房产与一页图鉴。新分公司按当地持有量开放招聘，最高职级总裁每人最快 20 秒找一套。

## 快速体验

| 临时进度 | 可以做什么 |
| --- | --- |
| [六城全景](https://shuidong-homes.littlezhou.chatgpt.site/#tour) | 点地名换城，比较每城十档建筑和图鉴 |
| [六城近景](https://shuidong-homes.littlezhou.chatgpt.site/#districts) | 从成都开始，点房子翻新，点左上角地名切换城市 |
| [中介](https://shuidong-homes.littlezhou.chatgpt.site/#agents) | 设预算、指定找房类型、升职 |
| [传世别墅](https://shuidong-homes.littlezhou.chatgpt.site/#villa) | 看金色展台上的别墅转入正面，逐条揭晓词条 |
| [高楼街区](https://shuidong-homes.littlezhou.chatgpt.site/#skyline) | 在上海看精品店街区，切换公司 |
| [传承](https://shuidong-homes.littlezhou.chatgpt.site/#talents) | 比较加号下方的收益，试分配前 3 点 |
| [离线](https://shuidong-homes.littlezhou.chatgpt.site/#away) | 看托管支出、净收入和新增房产 |

体验入口不写正式进度。点击「回原档」回到正常经营。站点权限沿用原设置。存档只在当前浏览器和站点保存。全部金额均为游戏数值。

## 运行与验证

常规构建只需 Python 3 与 Node.js 22 或更高版本。内嵌模型、音效、数据和字体，无需安装 npm 依赖。

```sh
npm test
npm run pace
python3 build.py --web web-dist
python3 -m http.server 8080 --directory web-dist
```

[本地试玩](http://localhost:8080/)　·　运行 `python3 build.py` 生成带有 game 目录的 game.zip。压缩包只含 game/index.html。

运行 `python3 tools/layout.py` 后，在 work/qa 目录启动静态服务器。打开 qa.html 与 qa.html?wide，点「回归」检查竖屏和横屏。测试目录只供本地验收。更改中文文案后用安装了 fonttools 和 Noto CJK 的 Python 环境运行 `python3 tools/font.py`，再重新构建。
