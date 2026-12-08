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
   stats     底部数据条，value 是数字/价格，label 是说明
   ============================================================ */

const SITE = {
  tagline: "二次元AICG内容创作者",

  name: "攻藤新一",
  nameAccent: "AIart",

  // 一句话介绍，留空就不显示
  intro: "",

  contacts: [
    { label: "QQ 1号", value: "3082745463",  href: "", qr: "images/qr/qq-1.webp", brand: "qq" },
    { label: "QQ 2号", value: "3770117683",  href: "", qr: "images/qr/qq-2.webp", brand: "qq" },
    { label: "微信",   value: "gtxyAIart2778", href: "", qr: "images/qr/wechat.webp", brand: "wechat" }
  ],

  platforms: [
    { label: "公众号",  value: "攻藤新一AIart", brand: "wechat",      href: "https://mp.weixin.qq.com/s/y6W0nSlFKScAZ85rDBqRzg" },
    { label: "抖音",    value: "抖音主页",      brand: "douyin",      href: "https://v.douyin.com/SZf9FDnbriw/" },
    { label: "B站 1号", value: "攻藤新一wallpaper", brand: "bilibili", note: "动态壁纸", href: "https://b23.tv/UzzpZhb" },
    { label: "B站 2号", value: "攻藤新一AIart",     brand: "bilibili", note: "竖屏壁纸", href: "https://b23.tv/TtXAW24" },
    { label: "小红书",  value: "27299521052",       brand: "xiaohongshu", note: "动态壁纸", href: "https://xhslink.com/o/9vSuzKhE3Xs" }
  ],

  note: "付费图集包会持续更新，免费图固定不更新，还有定制 LoRA 代训练服务",

  stats: [
    { value: "x",    label: "张免费图" },
    { value: "x",    label: "付费图集包" },
    { value: "50¥",  label: "LoRA 代训练" },
    { value: "1–3¥", label: "定制 / 张 · 10 张起定" }
  ]
};

/* ============================================================
   作品数据 —— 你唯一需要改的文件
   ------------------------------------------------------------
   怎么加一件作品：
   1. 把图片放进 images/ 文件夹，比如 images/my-work.jpg
   2. 复制下面任意一段 {...} 粘贴到数组里，改掉里面的内容
   3. 保存 → 刷新浏览器

   字段说明：
     id       作品地址，只能用英文、数字、减号，不能重复
     title    作品标题
     tags     标签，会出现在卡片和顶部筛选栏，可写多个
     date     日期，格式 YYYY-MM-DD
     tool     生成工具，随便写，会显示在卡片底部
     size     图片像素，随便写
     hue      占位色相（0-360），图片加载不出来时用这个颜色顶替
     cover    封面图路径（卡片上显示的那张）
     gallery  详情页的大图，数组，可以放多张
     desc     正文，数组，每一项是一段
     ai       可选。默认 true，会在图上显示「AI 生成」角标；
              不是 AI 生成的作品写 ai: false 就不显示
   ============================================================ */

const WORKS = [
  {
    id: "b-01",
    title: "1号",
    tags: ["原神", "莱欧斯利", "足控", "B系列"],
    date: "2026-12-08",
    tool: "ComfyUI",
    size: "1080 × 1619",
    hue: 42,
    cover: "images/b-01-cover.webp",
    gallery: ["images/b-01.webp"],
    desc: [
      "本图集包包含白袜，黑袜，黑丝，光脚四种。"
    ]
  },
  {
    id: "neon-rain",
    title: "霓虹雨夜",
    tags: ["A系列足控图集包8元"],
    date: "2026-11-18",
    tool: "Midjourney v7",
    size: "2048 × 2048",
    hue: 265,
    cover: "images/neon-rain.jpg",
    gallery: ["images/neon-rain.jpg", "images/neon-rain-2.jpg"],
    desc: [
      "想画一个不躲雨的人。整条街的招牌都在闪，只有她是静止的，雨落在肩上也不擦。",
      "光源控制在三个方向：左上方的品红招牌、右后方的青色冷光、以及积水地面的反射。不要第四种颜色，多了就脏。",
      "反复调整的是雨丝的密度。太密像噪点，太疏像划痕，最后停在能看清每一根、又不抢人脸的程度。"
    ]
  },
  {
    id: "empty-mountain",
    title: "空山新雨",
    tags: ["A系列足控图集包8元"],
    date: "2026-11-09",
    tool: "Stable Diffusion XL",
    size: "1536 × 2048",
    hue: 195,
    cover: "images/empty-mountain.jpg",
    gallery: ["images/empty-mountain.jpg", "images/empty-mountain-2.jpg"],
    desc: [
      "取的是宋人山水的骨架，留白占了画面六成。山只画一半，剩下的交给雾。",
      "墨色分了五层，从最淡的远山到最重的近石，中间刻意断开一处，让视线有地方停。",
      "最难的是让 AI 别把雾画成云。加了「湿气」「雨后初晴」「低对比」几个限定词才勉强压住。"
    ]
  },
  {
    id: "whale-in-stars",
    title: "鲸落于星",
    tags: ["B系列足控图集包8元"],
    date: "2026-10-30",
    tool: "Midjourney v7",
    size: "2048 × 2048",
    hue: 225,
    cover: "images/whale-in-stars.jpg",
    gallery: ["images/whale-in-stars.jpg"],
    desc: [
      "把鲸鱼放进星云里，是因为「鲸落」这个词本身就有双重意思——沉入海底，或者沉入星海。",
      "构图用的是仰视，观者在下方，鲸从头顶游过。这样它才够大，人才够小。",
      "星点不是撒上去的，是沿着鲸的游动方向拉成细线，慢门的错觉。"
    ]
  },
  {
    id: "mechanical-heart",
    title: "机械之心",
    tags: ["B系列足控图集包8元"],
    date: "2026-10-21",
    tool: "Stable Diffusion XL",
    size: "2048 × 2048",
    hue: 28,
    cover: "images/mechanical-heart.jpg",
    gallery: ["images/mechanical-heart.jpg", "images/mechanical-heart-2.jpg"],
    desc: [
      "一颗黄铜心脏，齿轮是它的瓣膜。放在旧木桌上，旁边有散落的螺丝和一盏煤油灯。",
      "材质是这张图的核心难点。铜要锈但不能烂，高光要碎但不能脏。",
      "灯是唯一光源，从右上打下来，其余全交给暗部。暗部里藏了点暖色反光，不然整个下半张图会死掉。"
    ]
  },
  {
    id: "sakura-tram",
    title: "樱花电车",
    tags: ["大图集包16元"],
    date: "2026-10-12",
    tool: "Midjourney v6.1",
    size: "1536 × 2048",
    hue: 340,
    cover: "images/sakura-tram.jpg",
    gallery: ["images/sakura-tram.jpg"],
    desc: [
      "一节老式电车穿过樱花隧道，车窗里透出暖黄的灯。没有人下车，也没有人上车。",
      "花瓣要往下落，但风向是斜的，所以整张图有一个从右上到左下的流动感。",
      "试过的失败版本：花瓣太粉，像塑料；电车太新，像模型。最后靠降低饱和度、加一点褪色感救回来。"
    ]
  },
  {
    id: "half-sea",
    title: "一半的海",
    tags: ["大图集包16元"],
    date: "2026-10-03",
    tool: "Stable Diffusion XL",
    size: "2048 × 2048",
    hue: 190,
    cover: "images/half-sea.jpg",
    gallery: ["images/half-sea.jpg"],
    desc: [
      "画面被一条水平线切成两半，上面是天空，下面是海，颜色几乎一样，只差一点明度。",
      "越简单越难。没有细节可以藏拙，所以线必须绝对水平，渐变必须绝对干净。",
      "生成了四十多张，最后用的这张，是唯一一条线没有抖的。"
    ]
  },
  {
    id: "tundra-postman",
    title: "苔原上的邮差",
    tags: ["小图集包6元"],
    date: "2026-09-25",
    tool: "Midjourney v7",
    size: "2048 × 1536",
    hue: 95,
    cover: "images/tundra-postman.jpg",
    gallery: ["images/tundra-postman.jpg", "images/tundra-postman-2.jpg"],
    desc: [
      "一个穿深绿大衣的人，背着帆布邮包，走在苔原上。远处没有房子，也没有路。",
      "我喜欢这种「不知道他要送去哪」的画面。故事交给看的人补。",
      "天空压得很低，地平线放在画面的下三分之一，让地面显得无限延伸。"
    ]
  },
  {
    id: "red-cliff-night",
    title: "赤壁夜航",
    tags: ["小图集包6元"],
    date: "2026-09-14",
    tool: "Stable Diffusion XL",
    size: "2048 × 1152",
    hue: 5,
    cover: "images/red-cliff-night.jpg",
    gallery: ["images/red-cliff-night.jpg", "images/red-cliff-night-2.jpg"],
    desc: [
      "江面上一叶小舟，两侧是竖直的赤色崖壁，崖顶有火把的光。",
      "用宽幅构图，是想让崖壁的压迫感出来——船在正中间，小得几乎看不清。",
      "火光是这张图唯一的高饱和区域，其余全部压暗，红只留在崖面上。"
    ]
  }
];
