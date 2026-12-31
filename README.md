# 微光岛 · Glimmer Isle

独立的单文件 3D 小队探索游戏。浏览器直接运行，不依赖聊天服务。三个入口均支持离线游玩。

[进入世界的回响](https://120.26.223.225/apps/glimmer) · [潮汐纪事](https://120.26.223.225/apps/glimmer/tides) · [星屿小队](https://120.26.223.225/apps/glimmer/island)

| 篇章 | 小程序广场路径 | 本地文件 |
| --- | --- | --- |
| 世界的回响 | `/apps/glimmer` | `dist/Glimmer-Horizon.html` |
| 潮汐纪事 | `/apps/glimmer/tides` | `dist/Glimmer-Tides.html` |
| 星屿小队 | `/apps/glimmer/island` | `dist/Glimmer-Island.html` |

## 本地运行

在项目根目录用 Node.js 18 或更新版本执行 `node tools/build.cjs`。打开表中的任意 HTML 即可。构建只使用 Node 内置模块。两个长篇的文件内容相同，由入口路径、文件名和菜单中的篇章选择决定初始画面。直接打开源码 `web/tides/index.html` 时可加 `#horizon` 进入世界的回响。

- `web/` 保存游戏源码和内联的 Three.js 许可。
- `docs/` 收录剧情、控制与历次版本说明。
- `tests/web/` 包含实机浏览器测试。使用 `npm ci` 安装测试依赖，然后运行 `npm test`。默认使用本机 Edge。
- `dist/` 是本地构建目录。只写入发布 HTML、版本号和校验清单。
- `artifacts/` 保存本机历史版本、对比页和截图。两个本地输出目录均不提交。

## 托管与存档

主机对外提供 `/apps/glimmer/horizon.html`、`/apps/glimmer/tides.html`、`/apps/glimmer/island.html` 三个下载地址，下载文件名应与上表一致。设置 `GLIMMER_ORIGIN` 为部署站点的 HTTPS 来源后运行 `npm run test:entry`，可以比对线上文件与本地构建并验证篇章切换。浏览器的同源存档键沿用旧版。域名、IP 和本地文件之间不会自动迁移存档。

### 静态发布

1. 用 `npm ci`、`npm test` 构建并测试。发布版本在 `package.json` 中按日期和当日序号递增。保留旧发布目录、已启用的配置和版本对应的提交。
2. 在打包机上执行 `node tools/build.cjs`。传输 `dist/SHA256SUMS` 中列出的文件和校验清单，在空目录中执行 `sha256sum -c SHA256SUMS`。应用无需常驻 Node 进程。
3. 将校验后的文件安装到 `/opt/glimmer-isle/releases/<VERSION>/`，由管理员持有，Nginx 只读。构建生成的 `glimmer.conf` 使用这个目录的绝对路径。仅这些固定的 URL 可访问游戏 HTML，其他目录不对外提供。
4. HTTPS 站点的 `server` 块加载 `include /etc/nginx/dchat-apps-enabled/*.conf;`。将审核过的 `glimmer.conf` 安装到该目录，执行 `nginx -t` 通过后重载 Nginx。配置内的脚本哈希与发布文件成对生成，请勿单独替换 HTML。此步骤无需重启聊天服务。
5. 设置 `GLIMMER_ORIGIN` 后执行 `npm run test:entry`。核对页面、脚本策略、下载内容和读取存档。旧书签由宿主提供兼容跳转。

## 游戏说明

### 微光岛：世界的回响 · Glimmer Isle: Echoes of the World

从 `/apps/glimmer` 进入最新篇章。按 Esc 可以返回《潮汐纪事》。

点击场景进入自由视角。WASD 移动，空格起跳和滑翔，左 Shift 冲刺，左 Alt 释放指针，Esc 暂停。F 互动，R 切换共鸣，E 释放共鸣，Q 感知附近的遗物。战斗中 E 和 Q 分别为战技和爆发。J 打开日志，M 查看地图，B 打开行囊，C 查看角色，P 拍照。

彼岸篇《十二双鞋》已开放。在 J 日志里选择「探索大陆」，到风笺港南侧渡口按 F 乘船。完成第四章后，跟随光灵调查失踪的邮船。用 M 在「群岛」与「彼岸大陆」之间切换地图视野，点击已点亮的信标传送。

南境篇《明年的邮戳》接续第七章尾声。读完风笺港的家书后按 J，跟随光灵去取空邮袋。想先看风景，可以从天镜高原的极星台向南步行，穿过灯穗泽的木桥到达青瓷岬。按 M 选择「南境」查看沿途信标。

[版本日志和验收说明](docs/ECHOES.md) · [无界序章历史说明](docs/HORIZON.md)

### 微光岛：潮汐纪事

《潮汐纪事》和《世界的回响》共用 [游戏源码](web/tides/index.html)，从菜单切换篇章。

- J 打开日志，M 查看海图，V 查看潮讯，F 互动。点选地点会自动步行，WASD 接管。拖动调整视角，空格冲刺，左键普攻，E 技能，Q 爆发，1–5 换人。
- 主线共三章，每章四节。风笺湾、霞炉谷、夜镜礁各有两条支线和一名区域首领。前两章分别开放一次招募，前往星火营地用 5 星尘祈愿。完成第三章后可以回访塔心，体验另一种选择。
- 潮讯按游戏内时间倒计时，对话、查看菜单和切至后台时暂停。星雨定时来临，营地可等候星雨或入夜。跨区会结束当前潮讯。
- 存档使用浏览器当前来源的 `localStorage`，键名为 `dchat.tides.v1`。文件版和在线版分别保存，不上传。设置里的重新启航需要二次确认。
- 在可加载 Playwright 的环境运行 `node tests/web/tides.cjs` 和 `node tests/web/tides-events.cjs`。默认打开本地文件，`TIDES_URL` 可指定在线地址，`TIDES_SHOTS` 指向已存在的截图目录，默认浏览器为 Edge。

### 微光岛 · 星屿小队

从广场进入 `/apps/glimmer/island`，或打开 `Glimmer-Island.html`。游戏与下载共用 `web/glimmer/index.html`，无需安装或联网。Three.js r149 来自 [cdnjs](https://cdnjs.cloudflare.com/ajax/libs/three.js/0.149.0/three.min.js)，与 UNPKG 同版文件的 SHA-256 一致。库与 MIT 许可证均已内联。游戏不加载外部资产，不连接聊天服务。

- WASD 移动，拖动鼠标转向，空格冲刺，左键普攻，E 技能，Q 爆发。数字键 1 至 3 换人，获得第四名队员后可用 4 切换。
- 注意敌人脚下的红圈，内圈填满时攻击生效。冲刺可以避开攻击。普通攻击可打断小怪的蓄力，晶岩王需要一次至少 70 点的伤害。敌人硬直后有短暂的抗打断时间。
- 技能按钮的环形进度和秒数显示剩余冷却。E 和 Q 按角色独立计时，冲刺冷却全队共用。系统开启减少动态效果时关闭命中顿帧和额外的镜头震动。
- 水与火触发双倍蒸发伤害。风命中附着水或火的敌人会触发范围扩散。拾取 3 个微光，回营按 F 消耗 3 星尘，每局一次随机获得新队员或全队强化。第二波结束后也可以按 G 直接挑战晶岩王。
- 进度仅在当前页面保存。使用安装了 Playwright 的 Node 环境运行 `node tests/web/glimmer.cjs` 验证本地单文件。可通过 `ISLAND_URL` 测试部署页面，通过 `ISLAND_SHOTS` 指定截图目录。默认使用 Edge。
