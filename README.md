# 画室 · AI 绘画作品集

一个纯静态的个人作品展示站。网格卡片流，点进去看大图和创作文字，没有任何支付、后台和数据库。零成本，可以一直免费用下去。

---

## 一、先看看效果

直接双击 `index.html` 就能在浏览器里打开。

如果图片显示不出来，用本地服务器打开更稳（在项目文件夹里执行）：

```bash
python -m http.server 8000
```

然后访问 http://localhost:8000

---

## 二、文件都是干什么的

| 文件 | 作用 | 你要不要动它 |
|---|---|---|
| `index.html` | 页面骨架 | 改站名、列表区文案时动 |
| `style.css` | 全部样式 | 想换配色时动 |
| `data.js` | **作品数据 + 开头界面信息（`SITE`）** | **99% 的时间只改这个** |
| `app.js` | 渲染、搜索、路由 | 不用动 |
| `images/` | 放你的画 | 往里丢图 |
| `tools/optimize.py` | 把原图压成 WebP 缩略图，生成 `images.manifest.js` | 加完图跑一次 |
| `images.manifest.js` | 图片清单，由脚本自动生成 | **不要手改** |

---

## 三、加一件作品（最常做的事）

### 1. 把图片放进 `images/`

文件名建议用英文和减号，比如 `my-work-01.jpg`。中文文件名在某些服务器上会乱码。

建议尺寸：正方形 2000×2000 左右，单张控制在 500KB 以内。太大了手机加载会很慢。

### 2. 压一遍图（强烈建议）

原图动辄 2–5MB，直接上传会让手机加载很慢，也会很快吃掉 GitHub Pages 每月 100GB 的流量额度。在项目文件夹里执行：

```bash
pip install pillow          # 只需第一次
python tools/optimize.py
```

它会为每张原图生成三种尺寸的 WebP（卡片缩略图 / 详情图 / 灯箱大图），并写出 `images.manifest.js`。页面会自动挑合适的尺寸下载，**单次访问的图片流量通常能降到原来的 1/5 左右**。

原图不会被删除，随时可以重跑。没跑这一步页面也能用，只是会直接加载原图。

### 3. 打开 `data.js`，复制一段

```js
{
  id: "my-work-01",
  title: "作品标题",
  tags: ["标签A", "标签B"],
  date: "2026-12-03",
  tool: "Midjourney v7",
  size: "2048 × 2048",
  hue: 210,
  cover: "images/my-work-01.jpg",
  gallery: ["images/my-work-01.jpg", "images/my-work-01-b.jpg"],
  desc: [
    "第一段，会显示得大一点。",
    "第二段。",
    "第三段。"
  ]
}
```

放在数组里任意位置，用逗号隔开就行。**改完刷新页面就能看到。**

### 4. 几个注意点

- `id` 只能用英文、数字、减号，**不能重复**（它是详情页的网址）
- `date` / `tool` / `size` 现在**页面上一律不显示**，数据里留着只是存档（以后想加回来再说），随便填不影响观感
- `cover` 是卡片上那张，`gallery` 是详情页的大图，可以放多张。`gallery` 留空 `[]` 就直接用封面图
- `hue` 是占位色相（0–360）。图片没加载出来时，会用这个色相画一块占位图，所以即使图没放好，页面也不会难看。想换颜色就改这个数字
- `desc` 每一项是一段，可以只写一段
- `ai` 默认是 `true`，每张图上会显示「AI 生成」角标，详情页顶部也有一行说明。万一某件不是 AI 生成的，写 `ai: false` 就不显示
- **图片路径写错了也不会满屏破图**，会自动变成一个色块占位

---

## 四、改站名、开头界面和文案

### 站名

`index.html` 里搜这几处：

- `<title>攻藤新一 AIart</title>` — 浏览器标签页标题
- `<span class="brand-name">攻藤新一 AIart</span>` — 左上角站名
- `<meta name="description">` 和 `<meta property="og:title">` — 搜索引擎与分享卡片

`app.js` 里还有两处：

```js
document.title = '攻藤新一 AIart';
document.title = (work.title || '作品') + ' · 攻藤新一 AIart';
```

### 开头界面（联系方式 / 平台账号 / 数据条）

首页最上面那一屏，内容全部来自 `data.js` 顶部的 `SITE` 对象，**只改这一个地方就够了**：

```js
const SITE = {
  tagline: "二次元AICG内容创作者",   // 标题上方的小标签
  name: "攻藤新一",                  // 大字前半段（粗体）
  nameAccent: "AIart",               // 大字后半段（主色、细体）
  intro: "",                         // 一句话介绍，留空就不显示
  shipping: "唯一发货方式：夸克网盘",  // 联系方式上方的橙色大字，留空就不显示

  // 筛选栏标签：顺序完全按这里来，不再从作品 tags 自动收集
  filters: [
    "足控",                              // 写在最前面，就排在「全部」右边第一个
    { label: "A系列8元", tag: "A系列" },  // 按钮显示「A系列8元」，匹配作品里的「A系列」
    { label: "B系列8元", tag: "B系列" },  // 卡片上的「B系列」标签也会跟着显示成「B系列8元」
    { label: "C系列16元", tag: "C系列" },
    "原神",                              // 写字符串 = 按钮文字和作品 tags 一致
    "崩铁",
    "王者荣耀"
  ],

  contacts: [
    { label: "QQ 1号", value: "3082745463",  href: "", qr: "images/qr/qq-1.webp", brand: "qq" },
    { label: "QQ 2号", value: "3770117683",  href: "", qr: "images/qr/qq-2.webp", brand: "qq" },
    { label: "微信",   value: "gtxyAIart2778", href: "", qr: "images/qr/wechat.webp", brand: "wechat" }
  ],

  platforms: [
    { label: "公众号",  value: "攻藤新一AIart", brand: "wechat",      href: "" },
    { label: "抖音",    value: "待补充",        brand: "douyin",      href: "" },
    { label: "B站 1号", value: "攻藤新一wallpaper", brand: "bilibili", note: "动态壁纸", href: "https://b23.tv/UzzpZhb" },
    { label: "B站 2号", value: "攻藤新一AIart",     brand: "bilibili", note: "竖屏壁纸", href: "" },
    { label: "小红书",  value: "27299521052",       brand: "xiaohongshu", note: "动态壁纸", href: "" }
  ],

  membership: [
    { label: "竖屏壁纸会员群（Q群夸克网盘）", value: "24.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" },
    { label: "横屏壁纸会员群（Q群夸克网盘）", value: "16.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" },
    { label: "动态壁纸会员群（Q群夸克网盘）", value: "16.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" }
  ],

  // 会员说明：一段一条。写字符串是普通灰字；
  // 写 { text, tone } 可以强调：tone "strong" = 加粗，"warn" = 红色
  membershipNote: [
    "本会员为一次性付费永久资格，非按月订阅。",
    { text: "会员群内容与付费图集包不重复，付费图集包需单独购买。", tone: "strong" },
    "只要我在各平台发布新作品，会员群内同步更新对应无水印高清原图；更新不设固定周期，有新作就更新。若后续我停止创作、注销平台账号不再做AI绘画相关内容，会员更新服务随即终止。",
    "无论你何时入群，往期所有已发布作品的原图都可以在群内查看。",
    { text: "定价后续只涨不降，作品存量持续增加，价格将逐步上调，建议早买早享受。", tone: "warn" }
  ],

  note: "付费图集包会持续更新，免费图固定不更新，还有定制 LoRA 代训练服务",

  stats: [
    { value: "12",  label: "张免费图" },
    { value: "6",   label: "付费图集包" },
    { value: "50¥", label: "LoRA 代训练" },
    { value: "1–3¥", label: "定制 / 张 · 10 张起定" }
  ]
};
```

要点：

- `value` 是显示出来的文字，`href` 填了就变成可点链接（新标签打开），留空就是纯文字。
- `qr` 填二维码图片路径，整张卡片变成可点，点开弹窗显示二维码（按 Esc 或点空白处关闭）。图片放 `images/qr/`，用英文名，建议 WebP（三张总共 200KB，换成 PNG 会变成 900KB）。
- `brand` 也可以写在 `contacts` 上：`qq` 蓝、`wechat` 绿。不写就是灰白卡片。
- `href` 和 `qr` 只填一个：填了 `href` 的卡片走链接，不会弹二维码。
- `brand` 可选，决定卡片配色，四个值：`wechat` 绿、`douyin` 紫、`bilibili` 粉、`xiaohongshu` 红。不填就是默认灰白卡片。
- 平台卡片底部会自动带一行小字：填了 `href` 显示「点击跳转 ↗」，没填显示灰色的「链接待补充」——填上链接就自动变，不用改样式。
- `membershipNote` 里的每一项是一段说明。想强调某一段就写成 `{ text: "…", tone: "strong" }`（加粗）；想标红就 `tone: "warn"`（红色，浅色/深色主题各自有专门的红色，不用手调）。不写 `tone` 或直接写字符串，就是普通灰字。
- `note` 可选：在卡片底部加一枚小圆角标签，用来区分同平台的不同账号（如「动态壁纸」「竖屏壁纸」）。
- 联系方式加第四个，往 `contacts` 里再加一个 `{ ... }` 就行，布局自动排。
- 平台账号桌面自动排一行（现在 5 个刚好一行），手机自动两列。
- `filters` 决定顶部筛选栏的按钮和顺序。用 `{ label, tag }` 写的时候，**卡片和详情页上这个标签也会显示成 label 的文案**（比如作品 tags 里写 `"B系列"`，卡片上显示「B系列8元」），搜索「B系列8元」也能搜到；想按价格分组就写 `{ label, tag }`。角色昵称这类「只用来搜索、不该出现在筛选栏」的标签，`filters` 里不写、作品 `tags` 里照常写即可，卡片原样显示，搜索也能搜到。

### 列表区标题

`index.html` 里这一块，改文案直接改这里：

```html
<div class="section-head">
  <h2>付费图集包合集</h2>
  <p>图集有彩蛋但不含NSFW，合集仅供浏览不能下单，需要购买可从上方微信、QQ联系我，图集会持续更新～</p>
</div>
```

---

## 五、换配色

打开 `style.css`，最上面 `:root` 那一段就是全部颜色。改一个值，整站跟着变：

```css
--bg: #f6f6f3;        /* 页面底色 */
--surface: #ffffff;   /* 卡片底色 */
--text: #1b1b19;      /* 主文字 */
--accent: #d9480f;    /* 强调色：标签、光圈 */
```

`[data-theme="dark"]` 那一组是深色模式下的对应值，一起改。

### 背景的流动色块

页面最底层铺了四团缓慢漂移的彩色光斑（橙 / 玫红 / 紫 / 青），四团各自的循环周期不一样，所以永远不会重复。

想调它，还是改 `style.css` 最上面这四个变量：

```css
--liquid-a: #ff7a18;    /* 第一团（左上，橙） */
--liquid-b: #ff3d7f;    /* 第二团（右上，玫红） */
--liquid-c: #6a5cff;    /* 第三团（左下，紫） */
--liquid-d: #00b8a9;    /* 第四团（右下，青） */
--liquid-ink: 0.8;      /* 颜色浓度，调小变淡 */
--liquid-wash: 0.46;    /* 底色的覆盖程度，调大变淡、调小变艳 */
--liquid-blur: 30px;    /* 模糊程度，调大变糊、调小能看出圆形 */
```

深色模式那组也有一套，单独调。`--liquid-ink` 和 `--liquid-wash` 是此消彼长的关系：想让颜色更明显就调 ink 或降 wash，但降太多正文会不好读。

彻底不想要这个效果：把 `index.html` 里 `<div class="bg-liquid">…</div>` 整段删掉即可，其他都不受影响。

---

## 六、免费上线（GitHub Pages）

1. 注册 GitHub 账号
2. 新建一个仓库，名字随便，比如 `gallery`
3. 把 `index.html`、`style.css`、`data.js`、`app.js` 和整个 `images/` 文件夹上传上去
4. 进仓库的 **Settings → Pages**
5. Source 选 `Deploy from a branch`，Branch 选 `main`，目录选 `/ (root)`，点 Save
6. 等 1–3 分钟，刷新页面，顶部会出现网址，形如 `https://你的用户名.github.io/gallery/`

**验证方式**：直接打开那个网址，能看到作品列表就成了。

### 线上地址（已部署，无需操作）

| 地址 | 说明 |
|---|---|
| `https://gtxyaiart.github.io/` | **主地址**，仓库 `gtxyAIart/gtxyAIart.github.io`，根路径直出画廊 |
| `https://gtxyaiart.github.io/gallery/` | 同一份内容的镜像，仓库 `gtxyAIart/gallery` |

两个仓库都从本目录推送，`origin` 配了两个 push 地址，所以一次 `git push` 会同时更新两边：

```bash
git add -A
git commit -m "content: 新增作品"
git push
```

原理：GitHub Pages 的项目站只能跑在 `/<仓库名>/` 子路径下，`/` 根路径归"用户主页仓库"所有，
也就是必须有一个名为 `<用户名>.github.io` 的仓库。这里用的是 `gtxyAIart.github.io`。

早先根域名放的是一个自动跳转到 `/gallery/` 的过渡页，现在画廊已经搬到根路径，
`root-redirect/` 这个目录不再使用（留着不影响，想删可以删）。

**常见失败原因**：
- 首页 404 → 文件名不是 `index.html`，或者文件放在了子文件夹里
- 页面没样式 → `style.css` 没上传，或者文件名大小写不对（Linux 服务器区分大小写）
- 图片全是色块 → `images/` 文件夹里的文件名和 `data.js` 里写的不一致，或者路径漏了 `images/` 前缀

以后想加作品，改完 `data.js` 重新上传覆盖，等一分钟就生效。

---

## 七、顺便说几件事

- **这个站没有任何后台**，所有内容都在 `data.js` 里，别人打开网页就能看到源码。别把隐私信息写进去。
- **详情页不是一个独立网址**，用的是 `#/work/xxx` 这种锚点。搜索引擎一般只会收录首页。个人作品集无所谓，如果哪天真需要每张作品被单独搜到，再来找我改成多页面。
- **不涉及支付**，所以不用管备案、支付接口、用户登录这些事。
- 手机上会自动变成两列，点开详情页是上下排列，可以直接发链接给朋友看。
