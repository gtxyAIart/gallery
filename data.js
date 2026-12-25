/* ============================================================
   站点信息 —— 开头界面的内容都在这里改
   ------------------------------------------------------------
   contacts  联系方式，value 填号码
             qr    填二维码图片路径，点卡片会弹窗显示（比如 images/qr/qq-1.webp）
             brand 可选，卡片配色：qq 蓝 / wechat 绿
             href  留空即可；填了 href 就变成普通链接，不会弹二维码
   platforms 各平台账号，href 填主页链接，点击可跳转
             note  可选，写一行小字说明（比如「动态壁纸」）
             brand 可选，卡片配色，五个值：
                   wechat 绿 / qq 蓝 / douyin 紫 / bilibili 粉 / xiaohongshu 红
                   不写就是默认的灰白卡片
   filters   作品筛选栏的标签，顺序按这里来（不写就自动收集所有作品的 topic）
             写字符串 = 按钮文字和作品 tags 完全一致
             写 { label, tag } = 按钮显示 label，但用 tag 去匹配作品
             角色昵称这类「只用于搜索、不该出现在筛选栏」的标签，这里不写即可
   packNote  详情页价格上方那句「此图集包含…」，按系列配置，没配的系列不显示
   ============================================================ */

const SITE = {
  tagline: "二次元AICG内容创作者",

  name: "攻藤新一",
  nameAccent: "AIart",

  // 一句话介绍，留空就不显示
  intro: "",

  // 发货方式提示，显示在「联系方式」正上方（橙色大字），留空就不显示
  shipping: "唯一发货方式：夸克网盘",

  // 发货方式下面那行声明，字号和「联系方式」一样大；留空就不显示
  nsfwNote: "所有作品均不包含任何NSFW内容",

  /* 筛选栏标签：顺序就是这里的顺序，不再从作品 tags 自动生成。
     「B系列8元」这类按钮，显示的是带价格的文案，实际匹配作品里的「B系列」。 */
  filters: [
    "足控",
    { label: "A系列8元",  tag: "A系列" },
    { label: "B系列8元",  tag: "B系列" },
    { label: "C系列16元", tag: "C系列" },
    "原神",
    "崩铁",
    "王者荣耀"
  ],

  contacts: [
    { label: "QQ 1号", value: "3082745463",  href: "", qr: "images/qr/qq-1.webp", brand: "qq" },
    { label: "QQ 2号", value: "3770117683",  href: "", qr: "images/qr/qq-2.webp", brand: "qq" },
    { label: "微信",   value: "gtxyAIart2778", href: "", qr: "images/qr/wechat.webp", brand: "wechat" }
  ],

  platforms: [
    { label: "B站 1号", value: "攻藤新一wallpaper", brand: "bilibili", note: "动态壁纸", href: "https://b23.tv/UzzpZhb" },
    { label: "B站 2号", value: "攻藤新一AIart",     brand: "bilibili", note: "竖屏壁纸", href: "https://b23.tv/TtXAW24" },
    { label: "小红书 1号",  value: "攻藤新一wallpaper", brand: "xiaohongshu", note: "动态壁纸", href: "https://xhslink.com/o/9vSuzKhE3Xs" },
    { label: "小红书 2号",  value: "攻藤新一AIart",     brand: "xiaohongshu", note: "壁纸", href: "https://xhslink.com/o/ATb110A0fYo" }
  ],

  /* 会员群：金色卡片，三列大卡片（和联系方式同一套样式）
     label 是群名，value 是价格，brand 固定写 "gold"
     count 是群名后面那个小徽标（目前有多少存量），不写就不显示
     cta 是卡片底部那行小字，不写就显示「链接待补充」 */
  membership: [
    { label: "竖屏壁纸会员群（Q群夸克网盘）", count: "目前 2400+ 张图", value: "24.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" },
    { label: "横屏壁纸会员群（Q群夸克网盘）", count: "目前 800+ 张图",  value: "16.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" },
    { label: "动态壁纸会员群（Q群夸克网盘）", count: "目前 60+ 个视频",  value: "16.9¥", brand: "gold", cta: "联系上方QQ/微信加入会员" }
  ],

  /* 会员说明：显示在会员卡片正下方，每一项是一段。
     直接写字符串 = 普通灰字；
     写成 { text, tone } 可以强调某一段：
       tone: "strong" = 加粗（黑字）
       tone: "warn"   = 红色（涨价提醒这类） */
  membershipNote: [
    { text: "本会员为一次性付费永久资格，非按月订阅。", tone: "strong" },
    { text: "会员群内容与付费图集包不重复，付费图集包需单独购买。", tone: "strong" },
    "只要我在各平台发布新作品，会员群内同步更新对应无水印高清原图；更新不设固定周期，有新作就更新。若后续我停止创作、注销平台账号不再做AI绘画相关内容，会员更新服务随即终止。",
    "无论你何时入群，往期所有已发布作品的原图都可以在群内查看。",
    { text: "定价后续只涨不降，作品存量持续增加，价格将逐步上调，建议早买早享受。", tone: "warn" }
  ],

  /* 详情页价格上方的系列说明：按作品 tags 命中的系列显示，没配的系列不显示。
     以后加 C 系列，在这里补一行即可。 */
  packNote: {
    "A系列": "此图集包含白袜，黑袜，光脚三种",
    "B系列": "此图集包含白袜，黑袜，黑丝，光脚四种"
  },

  /* 购物车价格：按作品 tags 里的系列标签算价，命中哪个系列就用它的价格。
     改价只改这里，卡片、详情页、购物车会一起跟着变。
     以后加新系列（比如 D系列），在这里补一行就行，没配的作品显示「价格待定」。 */
  prices: {
    "A系列": 8,
    "B系列": 8,
    "C系列": 16
  },

  /* 购物车底部的说明。写清楚「只能算价、不能在线付款」，避免误会。 */
  cartNote: "本站只帮你算总价，不能在线付款。确认清单后，从上方「联系方式」加我微信或 QQ 进行购买。",
  cartPromo: "买多会有打折的，买的越多打折越狠！"
};

/* ============================================================
   作品数据 —— 你唯一需要改的文件
   ------------------------------------------------------------
   怎么加一件作品：
   1. 把图片放进 images/ 文件夹，比如 images/my-work.jpg
   2. 复制下面这一段 {...} 粘贴到数组里，改掉里面的内容
   3. 保存 → 刷新浏览器

   字段说明：
     id       作品地址，只能用英文、数字、减号，不能重复
     title    作品标题
     tags     标签，会出现在卡片和顶部筛选栏，可写多个
     date     日期，格式 YYYY-MM-DD（只存档，页面不显示）
     tool     生成工具（只存档，页面不显示）
     size     图片像素，随便写（只存档，页面不显示）
     hue      占位色相（0-360），图片加载不出来时用这个颜色顶替
     cover    封面图路径（卡片上显示的那张）
     gallery  详情页的大图，数组，可以放多张
     desc     正文，数组，每一项是一段
     ai       可选。默认 true，会在图上显示「AI 生成」角标；
              不是 AI 生成的作品写 ai: false 就不显示
   ============================================================ */

const WORKS = [
  {
    id: "a-01",
    title: "A系列足控图集包1号",
    tags: ["远行商人", "足控", "A系列"],
    date: "2026-12-09",
    tool: "美图AI修复",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-01-cover.webp",
    gallery: ["images/a-01-cover.webp", "images/a-01-detail.webp"],
    desc: []
  },
  {
    id: "a-02",
    title: "A系列足控图集包2号",
    tags: ["原神", "莱欧斯利", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-02-cover.webp",
    gallery: ["images/a-02-cover.webp", "images/a-02-detail.webp"],
    desc: []
  },
  {
    id: "a-03",
    title: "A系列足控图集包3号",
    tags: ["原神", "莱欧斯利", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-03-cover.webp",
    gallery: ["images/a-03-cover.webp", "images/a-03-detail.webp"],
    desc: []
  },
  {
    id: "a-04",
    title: "A系列足控图集包4号",
    tags: ["原神", "莱欧斯利", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-04-cover.webp",
    gallery: ["images/a-04-cover.webp", "images/a-04-detail.webp"],
    desc: []
  },
  {
    id: "a-05",
    title: "A系列足控图集包5号",
    tags: ["崩铁", "丹恒", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-05-cover.webp",
    gallery: ["images/a-05-cover.webp", "images/a-05-detail.webp"],
    desc: []
  },
  {
    id: "a-06",
    title: "A系列足控图集包6号",
    tags: ["原神", "达达利亚", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-06-cover.webp",
    gallery: ["images/a-06-cover.webp", "images/a-06-detail.webp"],
    desc: []
  },
  {
    id: "a-07",
    title: "A系列足控图集包7号",
    tags: ["原神", "达达利亚", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-07-cover.webp",
    gallery: ["images/a-07-cover.webp", "images/a-07-detail.webp"],
    desc: []
  },
  {
    id: "a-08",
    title: "A系列足控图集包8号",
    tags: ["原神", "基尼奇", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-08-cover.webp",
    gallery: ["images/a-08-cover.webp", "images/a-08-detail.webp"],
    desc: []
  },
  {
    id: "a-09",
    title: "A系列足控图集包9号",
    tags: ["原神", "基尼奇", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-09-cover.webp",
    gallery: ["images/a-09-cover.webp", "images/a-09-detail.webp"],
    desc: []
  },
  {
    id: "a-10",
    title: "A系列足控图集包10号",
    tags: ["王者荣耀", "大禹", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-10-cover.webp",
    gallery: ["images/a-10-cover.webp", "images/a-10-detail.webp"],
    desc: []
  },
  {
    id: "a-11",
    title: "A系列足控图集包11号",
    tags: ["王者荣耀", "大司命", "足控", "A系列"],
    date: "2026-12-09",
    tool: "TensorArt",
    size: "1080 × 1620",
    hue: 42,
    cover: "images/a-11-cover.webp",
    gallery: ["images/a-11-cover.webp", "images/a-11-detail.webp"],
    desc: []
  },
  {
    id: "b-01",
    title: "B系列足控图集包1号",
    tags: ["原神", "莱欧斯利", "足控", "B系列"],
    date: "2026-12-08",
    tool: "ComfyUI",
    size: "1080 × 1619",
    hue: 42,
    cover: "images/b-01-cover.webp",
    gallery: ["images/b-01.webp", "images/b-01-detail.webp"],
    desc: [
      "本图集包包含白袜，黑袜，黑丝，光脚四种。"
    ]
  },
  {
    id: "b-02",
    title: "B系列足控图集包2号",
    tags: ["原神", "法尔伽", "足控", "B系列"],
    date: "2026-12-09",
    tool: "ComfyUI",
    size: "1080 × 1619",
    hue: 42,
    cover: "images/b-02-cover.webp",
    gallery: ["images/b-02-cover.webp", "images/b-02-detail.webp"],
    desc: []
  },
  {
    id: "b-03",
    title: "B系列足控图集包3号",
    tags: ["原神", "菲林斯", "足控", "B系列"],
    date: "2026-12-09",
    tool: "ComfyUI",
    size: "1080 × 1619",
    hue: 42,
    cover: "images/b-03-cover.webp",
    gallery: ["images/b-03-cover.webp", "images/b-03-detail.webp"],
    desc: []
  },
  {
    id: "b-04",
    title: "B系列足控图集包4号",
    tags: ["原神", "达达利亚", "足控", "B系列"],
    date: "2026-12-09",
    tool: "ComfyUI",
    size: "1080 × 1619",
    hue: 42,
    cover: "images/b-04-cover.webp",
    gallery: ["images/b-04-cover.webp", "images/b-04-detail.webp"],
    desc: []
  },
  {
    id: "c-01",
    title: "C系列大图集包1号",
    tags: ["足控", "C系列"],
    date: "2026-12-09",
    tool: "ComfyUI",
    size: "1080 × 1620",
    hue: 205,
    cover: "images/c-01-cover.webp",
    gallery: [],
    desc: []
  },
  {
    id: "c-02",
    title: "C系列大图集包2号",
    tags: ["足控", "C系列"],
    date: "2026-12-09",
    tool: "ComfyUI",
    size: "1080 × 1620",
    hue: 205,
    cover: "images/c-02-cover.webp",
    gallery: [],
    desc: []
  },
  {
    id: "c-03",
    title: "C系列大图集包3号",
    tags: ["圣诞主题", "C系列"],
    date: "2026-12-25",
    tool: "ComfyUI",
    size: "824 × 1439",
    hue: 205,
    cover: "images/c-03-cover.webp",
    gallery: [],
    desc: [],
    packNote: "本图集包包含角色莱欧斯利，达达利亚，法尔伽，菲林斯，艾尔海森，那维莱特，荒泷一斗，白厄，丹恒，万敌，星期日，刃"
  }
];
