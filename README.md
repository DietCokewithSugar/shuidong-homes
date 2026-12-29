# 房产大亨 · 收租街

[进入收租街](https://shuidong-homes.littlezhou.chatgpt.site/)　·　[主分支](https://github.com/DietCokewithSugar/shuidong-homes/tree/main)　·　v0.26.0

## 买第一套房

开局有 165 元，花 32 元买下第一套毛坯房，房子随即出租。上方显示现金和每秒租金，买房键显示总价和最低增收，半透明金色进度表示攒够了几成，够钱后整键亮金。点房型可查差额和预计等待时间。买满 5 套毛坯房可花 64 元整批翻新。累计收租 115 元后解锁老破小，每套起价 425 元。

- 批量报价按整批计算。点「可买 1 套」只切回单套报价，点买房才成交。
- 点房子查看室内。翻新后可以精装，之后同城同类新房也享受加租。
- 选定下一套房源后，自动买房和自动翻新会为它留钱。在线和离线使用同一条保留线。
- 惠州买下第一套房后可以「逛老街」。相机指针进入金色区时拍照，每景首次获得金印立即发红包，惠州房租永久加 1%。第一枚至少 64 元，十二枚合计加 12%。旧档中已获得、未结算的金印会自动补发一次。
- 开分公司后仍从房产列表买房。点地名旁的经营入口，可以接街坊委托、经营成都民宿、签北京企业单、在上海交易房产或在曼哈顿预租、开盘和交楼。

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
| `qa.html`、`qa.html?wide` | 五城经营横竖屏回归 |
| `walk.html`、`walk.html?wide` | 惠州漫游、拍照、展品和地标 |
| `terrace.html`、`terrace.html?two=1` | 买房、精装、旧金印、存档和双页切换 |

主站从同一版源码构建，只发布 `dist/index.html` 和托管配置。GitHub 保留源文件和测试，不提交构建目录、私有设计资料或存档。需要离线分发包时运行 `python3 build.py`，生成的 `game.zip` 只含 `game/index.html`。

[项目概述与数值模拟](docs/项目概述.md)　·　[开发约束](docs/开发约束.md)　·　[五城经营](docs/五城经营.md)
