# ulinwang.github.io

王友林（UlinWang）的个人作品集网站 — AI 产品经理 × 全栈开发者。

## 技术栈

- **Next.js 15**（App Router，SSR/SSG 混合，部署于 Vercel）+ TypeScript
- **Three.js** 在首页和 `/world` 按需加载。点击书屋后，镜头从微缩模型拉远，展示整座小岛，随后跟随角色。右上角的头像可切换小熊、哈基米老吴和奶蛙，选择保存在当前浏览器，首页也会显示所选角色。地形、地标、步道、桥和地图共用 `lib/island.ts` 的坐标，无 WebGL 2 时仍可通过平面地图访问所有页面。
- 使用 WASD 行走、Shift 加速、空格跳跃、左右方向键转向，拖动环顾，滚轮调整镜头远近。触屏可同时操作摇杆、视角和跳跃键。点击地面可自动寻路。点击建筑或地图图标直接进入页面，靠近建筑时按 E 也可进入。按 M 展开或收起地图，点击地图空地前往，按 Esc 关闭大地图或停止行走，按 0 回到出发点。
- **Tailwind CSS** 与组件样式表，暖白与深蓝主题，中英切换。首屏使用 3D 模型，加载失败时显示 SVG 插画。触屏与系统减少动态效果设置会禁用磁吸光标。
- 内容管理：**Decap CMS** + Markdown 文件（`content/`），线上走 GitHub OAuth（serverless functions）

## 目录结构

```
app/                 首页、world、intro、projects、projects/[slug]、blog、blog/[slug]、about
app/api/auth/        Decap GitHub OAuth 入口
app/api/callback/    Decap GitHub OAuth 回调，同源窗口通信并校验短期 state
components/          Hero、World、IslandMap、Bookshelf、ProjectDetail、CanvasBoard、Journal 等
content/
  site/              首页与地标 world.md、简介 intro.md、联系 about.md
  projects/          作品书脊、封面、关联项目与中英文画布内容
  blog/              博客文章，只有 published 为 true 的文章会生成公开页面
  experience/        工作经历
  education/         教育经历
lib/content.ts       用 gray-matter 读取内容，用 remark 渲染和拆分画布章节
lib/islandShapes.ts       通用几何形状与网格合并
lib/islandBuildings.ts    书屋、天文台、咖啡馆、邮局
lib/islandModel.ts        岛屿、植被、木桥、光照和小鸭
lib/islandExhibit.ts      首页的微缩书屋与画布交接
lib/islandOpening.ts      从书屋展开整座岛的入场动画
lib/islandEnvironment.ts  天空、远山、热气球、水面和飘落的花瓣
lib/islandTraveler.ts     三个角色的造型、表情、行走和跳跃动画
lib/islandTravel.ts       可通行区域与步行寻路
lib/islandScene.ts        跟随镜头、输入、地图同步和资源释放
public/admin/        Decap CMS（index.html + config.yml）
public/uploads/      CMS 媒体目录（含云纹分析图 public/uploads/yunwen/）
```

## 本地开发

```bash
npm install
npm run dev        # http://localhost:3000
```

## 部署（Vercel）

1. 把仓库 push 到 GitHub。
2. 在 [Vercel](https://vercel.com) 导入该 GitHub 仓库（Framework Preset 会自动识别 Next.js，Build Command `next build`，无需额外配置）。
3. 每次 push 到 `main` 自动触发部署。
4. 站点域名：`https://youlinwang.vercel.app`（`public/admin/config.yml` 的 `base_url` 已指向它）。

## 内容编辑（Decap CMS）

[管理后台](https://youlinwang.vercel.app/admin) 通过 `/admin/config.yml` 加载配置。首页、地标名称、个人资料、作品、博客、工作与教育经历可分别编辑。双语内容使用独立输入框，未填英文时回退到中文。

- 「个人简介」的公开简历字段可选择媒体库中的中文 PDF。只上传适合公开的文件，清空字段会隐藏下载按钮，已提交的历史版本仍然公开。
- 作品集支持书架、发现和目录。发现视图使用封面或正文中的第一张站内图片，无图片时显示装帧图案。可横向拖动、按方向键或点击色条定位，链接会保留当前视图和选中的作品。
- 作品正文中的一级或二级标题会新建画布节点，单独成段的图片也会生成节点。封面可选择装帧颜色、上传插画，项目间可互相关联。拖动、滚动或方向键平移，捏合、按住 Ctrl 或 Command 滚动、加减键缩放，双击空白处放大，按 `0` 复位。
- 新文章默认不展示。勾选「在站点展示」并发布后，Vercel 会生成文章路由。仓库是公开的，请勿将私密草稿或凭证提交到仓库。
- 线上登录请从正式域名的 `/admin` 发起。GitHub 回调只给同源的 CMS 窗口返回认证结果。

### 线上编辑（Vercel + GitHub OAuth）

Vercel 部署包含 `app/api/auth` 与 `app/api/callback` 两个 serverless functions，作为 Decap 的 GitHub OAuth provider。一次性配置：

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**：
   - **Homepage URL**：`https://youlinwang.vercel.app`
   - **Authorization callback URL**：`https://youlinwang.vercel.app/api/callback`
2. 创建后得到 **Client ID**，并生成 **Client Secret**。
3. Vercel 项目 → **Settings → Environment Variables**，添加：
   - `GITHUB_CLIENT_ID` = OAuth App 的 Client ID
   - `GITHUB_CLIENT_SECRET` = OAuth App 的 Client Secret
4. Redeploy。之后访问 `https://youlinwang.vercel.app/admin/`，点「Login with GitHub」即可在线编辑，保存会直接提交到 GitHub 仓库并触发重新部署。

### 本地编辑（免 OAuth）

```bash
npx decap-server   # 另开一个终端运行
# 同时把 public/admin/config.yml 中的 local_backend: true 取消注释
npm run dev
```

然后访问 http://localhost:3000/admin/，改动直接写入本地 `content/` 文件。

## 数据分析（GA4 + 看板）

- 全站通过 `next/script`（afterInteractive）加载 gtag.js，Measurement ID `G-9QE68891YP`，开启 `anonymize_ip`；App Router 路由切换由 `components/GaPageView.tsx` 上报 `page_view`。
- 从管理后台左下角进入[数据看板](https://youlinwang.vercel.app/admin/dashboard)。看板沿用主站的语言和主题，单独通过 GitHub 验证站主身份。使用现有 OAuth 应用和回调地址，无需新增密钥。允许访问的 GitHub 账号 ID 在 `lib/dashboard.ts` 中指定为 `ulinwang` 的数字 ID。
- 站主登录后取得 30 分钟的 HttpOnly 签名 Cookie，只对 `/api/ga` 生效。点击「退出看板」可提前结束会话，不影响 CMS。未登录时统计接口返回 401，响应不进入共享缓存。
- `app/api/ga/route.ts` 使用服务账号 JWT 调用 GA4 Data API，按媒体资源时区展示含今天在内的 30 天和实时人数。

### 看板所需环境变量（Vercel）

1. Google Cloud 创建**服务账号**，启用 **Google Analytics Data API**，下载 JSON 密钥
2. GA4 媒体资源 → 管理 → 媒体资源访问权限，把服务账号邮箱加为「查看者」
3. Vercel → Settings → Environment Variables 配置：

| 变量 | 来源 |
|---|---|
| `GA_PROPERTY_ID` | GA4 媒体资源 ID（纯数字，GA 后台 → 媒体资源设置） |
| `GA_CLIENT_EMAIL` | 服务账号 JSON 的 `client_email` |
| `GA_PRIVATE_KEY` | 服务账号 JSON 的 `private_key`（整段粘贴，含 BEGIN/END 行） |

未配置时接口返回 503，看板页显示「待配置」指引而不会白屏。

## 构建

```bash
npm run lint       # ESLint
npm run build      # 生产构建（SSR/SSG）
npm start          # 本地预览生产构建
```
