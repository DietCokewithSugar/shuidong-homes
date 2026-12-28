# 房产大亨 · 收租街

v0.24.0-beta.2 · 临江新居　｜　买房收租　｜　移动端优先的 3D 放置游戏

[正式站](https://shuidong-homes.littlezhou.chatgpt.site/)　[开发约束](docs/开发约束.md)　[数值模拟](docs/项目概述.md)

## 临江新居试玩

[从第一套房开始](https://shuidong-terrace.littlezhou.chatgpt.site/)　[直接试翻新后的选择](https://shuidong-terrace.littlezhou.chatgpt.site/#terrace)　[逛六座城市](https://shuidong-terrace.littlezhou.chatgpt.site/#tour)

普通档自动保存到当前浏览器。带有 `#terrace` 和 `#tour` 的临时体验刷新后重置，两者都不写入普通档。测试站与正式站各自保存进度。

- 买房后租金自动到账。前 3 套可以直接点目标条成交。之后先凑满 5 套，再比较翻新和加购。点房屋或列表里的房型可查看室内、换视角、确认报价。
- 首次翻新后，在房产列表里比较直攒、加购和精装三种方式预计还要多久能买到老破小。先花 ¥40 精装，能给本轮惠州的同型房加租。点「看报价」可把老破小设成购房目标。
- 选「攒钱买这套」后，中介和自动化会预留一套房款。攒够后点目标条确认购买，也可取消或换成别的目标。精装、老街漫游和城市特色经营都可跳过。

## 从一套房开始收租

开局有 165 元。点「买下第一套房」花 32 元买下毛坯房，房子会自动出租。上方看现金和每秒租金，下方看下一套的成本、最低增收和还要攒多久。买满 5 套毛坯房可花 64 元整批翻新。攒够 115 元累计租金解锁老破小，买一套需 425 元。

普通档进入任何城市都能直接买房。点地名旁的经营入口，才会进入街坊、民宿等特色玩法。进度条始终跟随房产、收租与扩张目标。五城与上海的专项试玩保留各自的引导。

## 惠州 · 逛老街

1. 在惠州持有第一套房后可点「逛老街」。点屋顶进入小楼，余额旁的「买房」能查看报价和翻新。点「继续买房」或「收租」回到经营地图。开发时可用 [漫游直达](http://localhost:8080/#walk)。两种视角共用本机经营进度，不同站点存档独立。
2. 点相机选景，指针进入金色区域时拍照。每景首枚金印自动送 8 秒惠州租金，第一枚至少 ¥64。每枚给惠州房租永久加 1%，最多 12%。普通照片可重拍拿金印。风物册和收租账本记录已领红包与累计加租。使用原浏览器打开同一试玩站，旧金印会自动补发。
3. 结算卡显示购房或翻新差额，点卡片底部的黄色按钮可查看对应报价。点风物照片能去小楼看展品。选择天色可直接切到早市、午后、黄昏或入夜。从「全城」查看地标，用「选地标」直达骑楼街、西山塔、石拱桥、望江亭或东江渡口。小楼每层展示四件收藏。拍下有缘租客后，在风物册邀请一位入住。
4. 运行 `python3 tools/layout.py`，在本地测试目录打开 walk.html 和 walk.html?wide，点「检查漫游」。该页使用独立存档。用 terrace.html 的「检查旧金印」验证离线租金和补发金额，连续重载两次后看账本。旧版 qa.html 与 qa.html?wide 继续验收五城。五城脚本中的历时由测试显式推进，避免设备绘图速度改变报价时间。

## 五座城市，五种生意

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
npm run pace:terrace
npm run pace:city
npm run pace:huizhou
npm run pace:shanghai
python3 build.py --web web-dist
python3 -m http.server 8080 --directory web-dist
```

[本地试玩](http://localhost:8080/)　·　运行 `python3 build.py` 生成带有 game 目录的 game.zip。压缩包只含 game/index.html。

运行 `python3 tools/layout.py` 后，在 work/qa 目录启动静态服务器。打开 qa.html 与 qa.html?wide，点「回归」检查竖屏和横屏。打开 terrace.html 并点「运行验收」可检查八种视窗的普通档，打开 terrace.html?two=1 可在两个窗口间移交进度。测试目录只供本地验收。更改中文文案后用安装了 fonttools 和 Noto CJK 的 Python 环境运行 `python3 tools/font.py`，再重新构建。
