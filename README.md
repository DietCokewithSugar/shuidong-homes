# 房产大亨 · 收租街

v0.24.0　｜　买房收租　｜　移动端优先的 3D 放置游戏

[正式站](https://shuidong-homes.littlezhou.chatgpt.site/)　[开发约束](docs/开发约束.md)　[数值模拟](docs/项目概述.md)

## 从一套房开始收租

开局有 165 元。点「买下第一套房」花 32 元买下毛坯房，房子会自动出租。上方看现金和每秒租金，下方看下一套的成本、最低增收和还要攒多久。买满 5 套毛坯房可花 64 元整批翻新。攒够 115 元累计租金解锁老破小，买一套需 425 元。

普通档进入任何城市都能直接买房。点地名旁的经营入口，才会进入街坊、民宿等特色玩法。进度条始终跟随房产、收租与扩张目标。五城、上海与曼哈顿的专项试玩保留各自的引导。

## 惠州 · 逛老街

1. 在惠州持有第一套房后可点「逛老街」。点屋顶进入小楼，余额旁的「买房」能查看报价和翻新。点「继续买房」或「收租」回到经营地图。开发时可用 [漫游直达](http://localhost:8080/#walk)。两种视角共用本机经营进度，不同站点存档独立。
2. 点相机选景，指针经过金色区域时拍照可盖金印。风物册列出出现条件、下个时段和房产要求。错过也能按线索前往。点击右上角天色选择早市、午后、黄昏或入夜。
3. 从「全城」查看地标，用「选地标」直达骑楼街、西山塔、石拱桥、望江亭或东江渡口。小楼每层展示四件收藏。拍下有缘租客后，在风物册邀请一位入住。
4. 运行 `python3 tools/layout.py`，在本地测试目录打开 walk.html 和 walk.html?wide，点「检查漫游」。该页使用独立存档。旧版 qa.html 与 qa.html?wide 继续验收五城。五城脚本中的历时由测试显式推进，避免设备绘图速度改变报价时间。

## 五座城市，五种生意

[直接试玩曼哈顿](https://shuidong-homes.littlezhou.chatgpt.site/#manhattan)。带 600 亿现金进第五大道。先免费试排，选「留给乐队」，比较刚交楼和收租 60 秒的累计回款。回到挂牌选合伙开发，定预租、售价和保留套数。确认后可快进至交楼和首租结束。临时入口刷新重置，不读写普通进度。

[直接试玩上海](https://shuidong-homes.littlezhou.chatgpt.site/#shanghai)。带 5 亿现金进滨江大道。先免费试卖花店楼上，比较周先生和顾桐的净利。再去本期挂牌，用自己的钱买房，或替房东代售。临时入口刷新即重置，普通进度独立保存。

[直接试玩成都](https://shuidong-homes.littlezhou.chatgpt.site/#five)。先帮邱姨为乐队报价，再把串串摊楼上的一套房改成民宿，自己定价、接包场单、做四星布置。再试北京，把不同房型凑成一笔企业订单。各城的毕业能力能带回老街。完整规则和模拟结果见[五城经营](docs/五城经营.md)。

在项目根目录运行以下命令。

```sh
python3 build.py --web web-dist
python3 -m http.server 8080 --directory web-dist
```

- [直达成都](http://localhost:8080/#five) 已开五城并备好试验资金。点「挑一套房」，选房、选主题、定价开业。点「换城市」查看各城玩法与进度。这个入口不读写存档，刷新后重新开始。
- [从惠州开始](http://localhost:8080/) 新档拿下第三套房时出现街坊委托。帮陈棠安家后，进「街坊介绍 · 租约簿」，挑余房，比较三档租约。也可从成都打开「水东街来信」回访。已有同源旧档会在第一次载入时迁移至五城存档。正式站和本机服务器的存档互相独立。
- 同源五城旧档保留主题、营业状态、已付布置和已解锁能力。首次载入会将好评换算为入住晚数，之后按新日历结算。

## 基础经营

从惠州水东街的一间毛坯房起步。买一套房就能多一份租金，买到第 3 套就能请中介，凑齐同城同类 5 套可以整批翻新。每个城市有自己的房价和团队，六城租金一起入账。赚到首个 1B 时，选一组天赋开新公司。

街区随房产数量自动拉远。双指或加减键可在 75% 到 300% 之间缩放，放大后拖动街景，点百分比回正。电脑可以用滚轮。

目标条悬在整个经营菜单上方。在目标条或菜单头部下滑收起，上滑展开，也可以点箭头。点地图里的住宅就能查看本城同类房的持有量、每秒租金、购房价和翻新增收。首轮从第一套起至少经营 20 分钟，惠州累计收租 520 万后，花 150 万在成都开分公司。每城有十种专属房产与一页图鉴。新分公司按当地持有量开放招聘，最高职级总裁每人最快 20 秒找一套。

## 原版试玩站的临时进度

| 临时进度 | 可以做什么 |
| --- | --- |
| [六城全景](https://shuidong-homes.littlezhou.chatgpt.site/#tour) | 点地名换城，比较每城十档建筑和图鉴 |
| [六城近景](https://shuidong-homes.littlezhou.chatgpt.site/#districts) | 从成都开始，点房子翻新，点左上角地名切换城市 |
| [中介](https://shuidong-homes.littlezhou.chatgpt.site/#agents) | 设预算、指定购房类型、升职 |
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
npm run pace:city
npm run pace:huizhou
npm run pace:shanghai
npm run pace:manhattan
python3 build.py --web web-dist
python3 -m http.server 8080 --directory web-dist
```

[本地试玩](http://localhost:8080/)　·　运行 `python3 build.py` 生成带有 game 目录的 game.zip。压缩包只含 game/index.html。

运行 `python3 tools/layout.py` 后，在 work/qa 目录启动静态服务器。打开 qa.html 与 qa.html?wide，点「回归」检查竖屏和横屏。测试目录只供本地验收。更改中文文案后用安装了 fonttools 和 Noto CJK 的 Python 环境运行 `python3 tools/font.py`，再重新构建。
