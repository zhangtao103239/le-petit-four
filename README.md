# Le Petit Four · 小可颂面包店

用 **three.js** 纯代码搭建的法式微缩面包店（diorama）场景，所有模型、贴图、招牌文字均由代码程序化生成，没有任何外部模型或图片资源。

- 🌐 **在线预览（GitHub Pages）**：<https://zhangtao103239.github.io/le-petit-four/>
- 📦 **源码仓库**：<https://github.com/zhangtao103239/le-petit-four>
- 📄 **单文件版**：[`standalone/le-petit-four.html`](./standalone/le-petit-four.html)（约 0.9 MB，把 JS/CSS 全部内联，可直接双击打开，也方便上传到任何静态空间 / 对象存储 / NAS）
- 🌙 暮色模式预览：[`shots/final_dusk.png`](./shots/final_dusk.png)

![预览](./shots/final_day.png)

## 怎样打开

```bash
# 在项目目录下
./start.sh          # 优先使用已构建好的 dist 预览： http://localhost:4174
./start.sh dev      # 或者启动开发服务器（带热更新）： http://localhost:5173
```

也可以手动执行：

```bash
npm install
npm run dev         # http://localhost:5173
# 或
npm run build && npm run preview -- --port 4174
```

> 建议用 Chrome / Edge / Chromium 打开；支持 WebGL 2 的显卡会开启完整画质（HDR + Bloom 柔光 + 实时阴影）。如果检测到纯软件渲染器，会自动降级（关闭 Bloom、降低阴影分辨率与像素比）保证能流畅运行。

## 场景里有什么

- **建筑**：人字拼木地板 + 胡桃木底座（带黄铜铭牌）、奶油色墙面、薄荷绿护墙板、拱形小窗（窗外是手绘的巴黎屋顶与铁塔天空）、粉色拱门、窗帘、窗台小盆栽
- **面包店陈设**：三层玻璃展示柜（可颂、巧克力酥、肉桂卷、纸杯蛋糕、马卡龙、甜甜圈、草莓奶油蛋糕、巧克力蛋糕、柠檬挞、莓果挞、闪电泡芙、布里欧修、曲奇、乡村圆面包……）、后操作台、复古意式咖啡机、磨豆机、收银机、按铃、果酱罐与咖啡罐、铜壶、盘子、糖浆瓶、蛋糕罩
- **货架与墙面**：面包架（面粉袋、面包篮、果酱罐、法棍）、壁挂木搁板、挂杯与铜锅挂杆、干花束、黑板菜单、店铺招牌、挂钟（显示真实时间）、装饰瓷盘、铜模具、挂画、欢迎牌与铜铃、帆布袋与法棍、三角彩旗、暖色串灯、三盏壁灯
- **座位与猫**：大理石圆桌 + 两把曲木椅、拼布圆地毯、桌上的可颂/咖啡/花瓶/菜单卡、**熟睡的橘白猫店长 Mochi**（会呼吸、摇尾巴，头顶飘 Zzz）、它的牛奶碗与毛线球
- **前景**：手绘粉白格子桌旗、满载面包的木制手推车（车轮可看辐条、法棍篮、可颂托盘、价格牌、小花桶）、A 字黑板立牌、法棍木箱、藤篮、面粉袋、花架盆栽、大龟背竹、薄荷绿浇水壶、木凳与面包篮、面包铲
- **交互**：
  - 拖动旋转视角、滚轮/双指缩放（自动旋转会在你拖动后暂停，避免转到背面）
  - 点击任意面包 / 甜点 / 猫咪：小面包会蹦一下并冒出爱心，右上/下方弹出介绍卡片（名称、法文名、价格、一句描述）
  - 「自动旋转」：在最佳 3/4 视角区间内缓慢来回摆动
  - 「暮色模式」：平滑过渡到黄昏——紫色天空、窗外日落、壁灯与串灯亮起、Bloom 加强
  - 「重置视角」：平滑回到初始机位

## 技术要点

- `three.js r187` + `vite`，ES Modules
- 渲染：ACES Filmic 色调映射、PBR 材质（Physical / Standard）、`RoomEnvironment` 环境反射、PCF 阴影、`UnrealBloomPass` 泛光、`OutputPass`
- 程序化 Canvas 贴图：木地板、灰泥墙、大理石、马赛克瓷砖、藤编、黑板菜单、招牌、挂画、铭牌、地毯、格子桌旗、时钟表盘、窗外天空
- **性能优化**：`src/lib/optimize.js` 按材质把静态网格烘焙合并，交互甜点组内也做合并，绘制调用（draw calls）从约 3550 降到约 850；移动端自动调整机位与 UI
- 响应式：适配桌面与竖屏手机

## 部署与国内访问建议

仓库已配置 GitHub Actions（`.github/workflows/deploy.yml`）：push 到 `main` 后自动构建并发布到 `gh-pages` 分支，GitHub Pages 地址见上方「在线预览」。

GitHub Pages 在国内部分网络下可能较慢或间歇性打不开。如果需要国内更稳定的访问，按推荐顺序：

1. **Cloudflare Pages（免费、免备案、最省事，首选）**：登录 Cloudflare → Workers & Pages → Create → Pages → Connect to Git → 选择本仓库；构建命令 `npm run build`，输出目录 `dist`，Node 版本 20。部署后得到 `*.pages.dev` 域名（国内一般可访问，速度中等），也可以绑定自己的域名。本项目 `base` 已是相对路径，无需改配置。
2. **腾讯云 EdgeOne Pages（有国内节点、免费套餐）**：腾讯云控制台 → EdgeOne → Pages → 导入 Git 仓库（绑定 GitHub），构建命令 `npm run build`，输出目录 `dist`。需要注意：
   - 国内站免费版默认分配的子域名现在主要用于临时预览（可能带 token / 有效期限制），长期对外访问通常需要绑定自有域名；
   - 若加速区域含中国大陆，绑定的自定义域名需要完成 **ICP 备案**；选择「全球（不含中国大陆）」则免备案（节点在境外，速度一般）。
3. **最稳的长期方案**：已备案域名 + 腾讯云 EdgeOne Pages（中国大陆加速），或阿里云 OSS / 腾讯云 COS + CDN 托管 `dist/`。
4. **极简自托管**：`standalone/le-petit-four.html` 是一个自包含单文件，丢到任意 Web 服务器 / NAS（Nginx 静态目录）即可访问；再通过现有 Cloudflare Tunnel 暴露到公网就能长期使用。
5. **不推荐**：Gitee Pages 已停止服务；Vercel / Netlify 的默认域名在国内访问不稳定。

> 说明：Vite 的 `base` 已设为 `./`（相对路径），因此部署到任意子路径（如 `username.github.io/le-petit-four/` 或 Pages 子域名）都无需改配置。

## 目录结构

```
index.html                页面、UI 与样式
src/main.js               渲染器、灯光、相机、情绪切换、交互、动画循环
src/lib/utils.js          几何辅助（圆角盒、旋转体、管道、拱形等）
src/lib/textures.js       全部程序化 Canvas 贴图
src/lib/materials.js      统一材质库
src/lib/optimize.js       静态网格合并优化
src/scene/room.js         房间硬装、窗户、招牌、壁架、面包架、挂钟、灯具、串灯、挂杯
src/scene/counter.js      后操作台、咖啡机、收银机、展示柜与甜点摆放
src/scene/leftwall.js     拱门、菜单黑板、挂画、迎宾牌、角落小搁板、装饰盘
src/scene/seating.js      餐桌椅、猫、地毯、手推车、绿植、前景道具
src/scene/treats.js       各种面包与甜点的建模函数
src/scene/props.js        盘子、杯子、罐子、篮子、植物、手推车零件等
src/scene/fx.js           灰尘光点、咖啡热气、爱心、Zzz
scripts/                  开发用截图 / 交互测试脚本（headless Chromium）
```

## 开发脚本

```bash
npm run build       # 生产构建到 dist/
npm run standalone  # 额外生成单文件版 standalone/le-petit-four.html
npm run preview     # 预览构建产物
node scripts/test.mjs   # 交互冒烟测试（需要本地 preview 服务在 4174 端口）
```

> `scripts/shot.mjs`、`scripts/test.mjs` 使用本机已安装的 Playwright Chromium 做截图 / 回归测试；其中截图与测试强制通过 ANGLE + EGL 走真实 GPU（Mali-G78）。
