# 房产大亨 · 收租街

[进入收租街](https://shuidong-homes.littlezhou.chatgpt.site/)　·　[主分支](https://github.com/DietCokewithSugar/shuidong-homes/tree/main)　·　v0.28.0

## 买第一套房

开局有 165 元，花 32 元买下第一套毛坯房，房子随即出租。上方显示现金和每秒租金，买房键显示总价和最低增收，半透明金色进度表示攒够了几成，够钱后整键亮金。买满 5 套毛坯房可花 64 元整批翻新。累计收租 115 元后解锁老破小，每套起价 425 元。

- 批量报价按整批计算。点「可买 1 套」只切回单套报价，点买房才成交。
- 点房子查看室内。翻新后可以精装，之后同城同类新房也享受加租。
- 选定下一套房源后，自动买房和自动翻新会为它留钱。在线和离线使用同一条保留线。
- 惠州买下第一套房后点「拍风景」，拍照即得首次金印奖励，惠州房租永久加 1%。照片在图鉴底部。
- 中介页直接招聘、晋升、扩岗或调整预算。公司页点城市即可前往。六城共 60 种房型。
- 天赋页显示下一轮加点预览，可选优先方向。长按一秒松开传承，重开会清空现金、房产和中介。
- 旧版五城经营入口已移除。先结算离线收益，再退回未售项目实际投入。在建项目到期自动交付，已有租约和民宿继续结算。

游戏保存在当前浏览器和站点。更新主站后用原浏览器打开同一地址即可继续。不同域名、浏览器和设备各自保存进度。

## 本地开发

使用 Node.js 22 或更新版本和 Python 3。从 main 分支检出，在仓库根目录执行以下命令。

```sh
python3 build.py --web dist
python3 -m http.server 8080 --directory dist
```

打开 [本地游戏](http://localhost:8080/)。修改中文后，在安装了 fonttools 和 Noto CJK 的环境中运行 `python3 tools/font.py`，再重新构建。修改规则时同步维护测试、数值模拟和验收场景。

## 验证与发布

```sh
npm test
npm run pace
npm run pace:city
npm run pace:huizhou
npm run pace:terrace
npm run pace:shanghai
npm run pace:manhattan
python3 tools/layout.py
python3 -m http.server 8081 --directory work/qa
```

在本地验收目录打开以下页面。模拟资金、场景和时间控制只在测试目录中使用。

| 页面 | 验证内容 |
| --- | --- |
| `qa.html`、`qa.html?wide` | 六城房产与五个菜单的横竖屏回归 |
| `walk.html`、`walk.html?wide` | 惠州取景、拍照、金印和相册 |
| `terrace.html`、`terrace.html?two=1` | 买房、精装、旧金印、存档和双页切换 |

主站从同一版源码构建，只发布 `dist/index.html` 和托管配置。GitHub 保留源文件和测试，不提交构建目录、私有设计资料或存档。需要离线分发包时运行 `python3 build.py`，生成的 `game.zip` 只含 `game/index.html`。

[项目概述与数值模拟](docs/项目概述.md)　·　[开发约束](docs/开发约束.md)　·　[旧存档经营规则](docs/五城经营.md)
