// 首页全部文案与数据。事实来源见 PRODUCT.md；凡未逐项核实的说法，页面上用 note 标注。

export const nav = [
  { href: "#stays", label: "住下来以后" },
  { href: "#day", label: "一天怎么过" },
  { href: "#assurance", label: "安心" },
  { href: "#packages", label: "体验包" },
  { href: "#members", label: "会籍与包岛" },
  { href: "#arrival", label: "如何抵达" },
];

export const hero = {
  title: "仙本那，海上的家",
  sub: "用婆罗洲铁木建在海上的水上别墅度假酒店",
  alt: "示意图：晴朗的上午，一对情侣赤脚站在铁木栈道尽头，一艘巴瑶彩帆船驶过，天边是仙本那的火山岛",
};

// 长文按段落给出；brand 里的词点亮时用强调色。
export const editorial = {
  heading: "在婆罗洲的海上",
  paragraphs: [
    "从斗湖机场一路向东，到仙本那码头换乘快艇，岸上的声音就留在了身后。MEILI 用逾万吨婆罗洲铁木建在海上，栈道把每一间水上私邸连在一起，脚下是透明的潟湖，推开门就是海。",
    "这片海是巴瑶人世代生活的地方。住下来以后，一天怎么过，交给海来安排。",
  ],
  brand: ["婆罗洲铁木"],
  note: "铁木用量据酒店资料",
};

export type TripType = "度假" | "潜水" | "黑金会籍" | "企业包岛或团队";
export const tripTypes: TripType[] = ["度假", "潜水", "黑金会籍", "企业包岛或团队"];

// 唯一可订的房型（第四轮评审 F1）：只写酒店资料里已有的三项事实；房间图是 AI 示意，上线前换实拍。
const room = {
  id: "room",
  title: "全景露台房",
  facts: [
    { k: "面积", v: "120㎡" },
    { k: "床型", v: "一张特大床" },
    { k: "视野", v: "三面 270° 看海" },
  ],
  more: "另外四种房型即将推出。",
  action: "询问全景露台房",
  interest: "全景露台房",
  alt: "示意图：上午的全景露台房，特大床铺着白色床品，三面落地门朝露台敞开，外面是透明的潟湖和远处的火山岛",
};

// 卡片按钮只做按钮上写的事：有 href 的跳到房间，有 note 的打开询单并在备注里起个头，不替访客勾选具体套餐（第四轮评审 F26、F27）。
type StayCard = { key: string; id: string; title: string; text: string; action: string; alt: string; href?: string; type?: TripType; note?: string };
export const stays: { heading: string; cards: StayCard[]; room: typeof room } = {
  heading: "住下来以后",
  cards: [
    {
      key: "villa",
      id: "stay-villa",
      title: "水上私邸",
      text: "从房间走到露台，脚下都是透明的潟湖。",
      action: "看看全景露台房",
      href: "#room",
      alt: "示意图：水上私邸的露台边，一位女士赤脚坐着，脚下是透明的潟湖",
    },
    {
      key: "dive",
      id: "stay-dive",
      title: "海与潜水",
      text: "浮潜、珊瑚礁深潜和夜潜，都可以在询单里一起安排。",
      action: "询问潜水安排",
      type: "潜水",
      note: "想了解的潜水：",
      alt: "示意图：海龟游过珊瑚坡，远处一名潜水员",
    },
    {
      key: "dine",
      id: "stay-dine",
      title: "海上餐桌",
      text: "主厨团队在海上做饭。中午，桌子就摆在露台上。",
      action: "询问主厨餐饮",
      note: "想了解主厨餐饮：",
      alt: "示意图：正午的露台餐桌，白桌布上摆着烤鱼、一碗热带水果和两杯青柠冰水，栏杆外是透明的潟湖",
    },
  ],
  room,
};


export const day = {
  label: "一天怎么过",
  slides: [
    {
      time: "09:00",
      tab: "登岛",
      title: "快艇靠岸的时候",
      text: "从仙本那码头出发，快艇贴着浅蓝的珊瑚浅滩开过去。水色一变浅，就快到了。",
      alt: "示意图：从空中看，一艘白色快艇划过浅蓝的珊瑚浅滩",
      img: "day0900",
      side: "left",
      act: { kind: "note", label: "在询单里写上航班", note: "航班号：" },
    },
    {
      time: "11:00",
      tab: "诗巴丹",
      title: "去诗巴丹潜水",
      text: "诗巴丹是世界级的潜点。海龟贴着珊瑚墙游过，鱼群在蓝水里慢慢打转。哪天能去、能不能排上，以顾问确认为准。",
      alt: "示意图：诗巴丹的海龟和鱼群",
      img: "day1100",
      side: "right",
      act: { kind: "interest", name: "诗巴丹潜水" },
    },
    {
      time: "15:30",
      tab: "潟湖",
      title: "午后，在潟湖里漂一会儿",
      text: "午后的海很静，水清得能看见底下的沙和珊瑚。戴上面镜，在潟湖里漂一会儿。",
      alt: "示意图：午后从铁木甲板边往下看，一个人戴着面镜浮在透明的浅水里，底下是白沙和小块珊瑚",
      img: "day1530",
      side: "left",
      act: { kind: "note", label: "把浮潜写进询单", note: "想安排浮潜。" },
    },
    {
      time: "17:30",
      tab: "海上餐桌",
      title: "日落时开饭",
      text: "甲板上摆好一张桌子，烤鱼、海虾和一杯白葡萄酒，太阳慢慢沉进海里。",
      alt: "示意图：日落时的铁木甲板，右边一张小桌摆着烤鱼、烤虾、两杯白葡萄酒和一盏铜灯，左边是落日、海和火山岛",
      img: "day1730",
      side: "left",
      act: { kind: "interest", name: "海鲜烧烤" },
    },
    {
      time: "21:00",
      tab: "蓝眼泪",
      title: "手划过的地方会亮",
      text: "条件合适的夜里，关掉露台的灯，手划过水面，浮游生物会亮起蓝光。哪些月份更容易遇到，以酒店说法为准。",
      alt: "示意图：夜里一只手划过水面，拖出蓝色荧光",
      img: "day2100",
      side: "left",
      act: { kind: "interest", name: "蓝眼泪荧光夜潜" },
    },
  ],
};

// 五项重资产，每项写成住客能感受到的一件事（PRODUCT.md「必须保留并转写成体验」）。
export const assurance = {
  heading: "住在海上，也住得安心",
  text: "海上的日子看起来很轻，背后是五件做得很重的事。",
  figure: { value: "10,000", unit: "吨", caption: "婆罗洲铁木撑起栈道和每一间水上私邸。" },
  alt: "示意图：正午的阳光下，一双赤脚踩在铁木栈道上，木板缝里能看见底下的海",
  items: [
    { title: "赤脚走的栈道", text: "别墅和栈道都用婆罗洲铁木建成。这种硬木又重又密，经得起海水；被太阳晒过的木板，赤脚踩上去是温的。" },
    { title: "白天的阳光，夜里的灯", text: "岛上的电全部来自太阳能。白天接住的阳光，到了夜里就是露台上的灯。" },
    { title: "淋浴的淡水，取自脚下的海", text: "洗澡用的淡水由脚下的海水净化而来，用过的水也在岛上处理干净。" },
    { title: "风浪大的夜里，也睡得踏实", text: "房子按扛得住 7 级地震、10 级台风来设计，建材也不容易着火。" },
    { title: "主厨在海上做饭", text: "菜单由米其林星级主厨团队指导。" },
  ],
  note: "以上说法据酒店资料。工程上的说法是：100% 太阳能供电，反渗透海水淡化，闭环污水处理，建材达 B1 级难燃。",
};

export const packages = {
  heading: "体验包",
  text: "六种体验，按人、按天或按船计价。点选想要的，顾问回复时一起报价。",
  rate: 1.605,
  source: "马币（RM）为官网标价，摘自 meilihotel.com/zh/offers（2026 年 12 月）。人民币是粗估：按 Wise 中间价 1 RM ≈ ¥1.605（2026-12-16 查询）换算后取整到十元。都以酒店报价为准。",
  items: [
    { key: "bbq", name: "海鲜烧烤", price: "RM 188", unit: "每位", alt: "示意图：上午的铁木甲板上，炭炉烤着整条鱼、大虾和鱿鱼串，一双手正在翻串" },
    { key: "tears", name: "蓝眼泪荧光夜潜", price: "RM 220", unit: "每位", alt: "示意图：夜里双手捧起泛着蓝光的海水" },
    { key: "reef", name: "珊瑚礁深潜", price: "RM 380", unit: "每位", alt: "示意图：潜水员游过珊瑚礁" },
    { key: "spa", name: "90 分钟草本 SPA", price: "RM 380", unit: "每位", alt: "示意图：理疗师用草本热敷包按在肩上" },
    { key: "chef", name: "米其林主厨全天餐饮", price: "RM 380", unit: "每位每天", alt: "示意图：主厨的手在摆盘" },
    { key: "boat", name: "私人日落快艇包船", price: "RM 580", unit: "每艘", alt: "示意图：从空中看，一艘白色小快艇划过浅滩上透明的海水，船头坐着两个人" },
  ],
  add: "加入询单",
  added: "已加入询单（再点移出）",
  action: "开始定制",
  actionWith: (n: number) => `带着已选的 ${n} 项开始定制`,
};

// 两项现金流业务（PRODUCT.md「必须放大」）。没有核实过的权益和价格一律不写。
export const members = {
  heading: "会籍与包岛",
  items: [
    {
      img: "memberNight",
      scene: "给一年里不止来一次的人。",
      alt: "示意图：夜里深色铁木桌面上，一只镶黄铜边的黑色皮质卡夹和一把系着皮牌的黄铜钥匙，背后是月光下的海",
      title: "黑金会籍",
      text: "给常来的客人准备的储值会籍。储值档位、每一档的权益、能不能和家人一起用，顾问一对一说清楚。",
      action: "预约一对一会籍说明",
      type: "黑金会籍" as TripType,
    },
    {
      img: "hall",
      scene: "上午在海上礼堂开会，下午所有人都在海里。",
      alt: "示意图：上午的海上礼堂，铁木长桌为一场团队会议摆好水杯和笔记本，三面是透明的潟湖，远处是火山岛",
      title: "企业包岛与团队",
      text: "公司活动、旅行社团队，或者整座岛包下来。一次能接待多少人、礼堂能办什么活动、按人数和日期怎么报价，顾问按你们的情况说清楚。",
      note: "海上礼堂距别墅约 150 米，据酒店资料。",
      action: "询问包岛与团队",
      type: "企业包岛或团队" as TripType,
    },
  ],
};

export const arrival = {
  heading: "如何抵达",
  text: "先飞到马来西亚沙巴州的斗湖机场，乘车到仙本那码头，再坐快艇登岛。航班和船班时刻请在询单里告诉我们，顾问回复时一起安排。",
  steps: [
    { key: "fly", title: "国际航班", place: "从中国出发" },
    { key: "airport", title: "斗湖机场", place: "Tawau, Sabah" },
    { key: "jetty", title: "仙本那码头", place: "Semporna" },
    { key: "boat", title: "快艇登岛", place: "MEILI" },
  ],
  note: "示意图，不按比例；度假村的具体位置以酒店为准。",
  action: "在询单里写上航班",
  note2: "航班号：",
  // 还没有酒店给的数字：只显示一枚"上线前由酒店补齐"的批注，不写"待确认"这种正文（第四轮评审 F10）
  facts: [{ k: "全程时长", v: "" }],
};

// 出发前常问（第四轮评审 F16）：只列问题，不编答案。点一个问题，就写进询单备注，由顾问回答。
export const faq = {
  heading: "出发前常问",
  text: "答案以酒店确认为准。点一个问题，它会写进询单，顾问回复时一起回答。",
  items: [
    "中国护照去沙巴，要办什么签证？",
    "从国内出发，全程大概要多久？",
    "带孩子去合适吗？几岁可以浮潜？",
    "什么月份去，海况和能见度最好？",
    "订好以后，能不能改期或取消？",
    "怎么付款，能不能用人民币？",
  ],
};

export const closing = {
  title: "今晚，住在海上",
  alt: "示意图：夜里栈道尽头，两双赤脚碰到水面，泛起蓝眼泪",
};

export const footer = {
  columns: [
    {
      title: "住在 MEILI",
      links: [
        { href: "#stay-villa", label: "水上私邸" },
        { href: "#stay-dive", label: "海与潜水" },
        { href: "#stay-dine", label: "海上餐桌" },
      ],
    },
    {
      title: "了解",
      links: [
        { href: "#day", label: "一天怎么过" },
        { href: "#packages", label: "体验包" },
        { href: "#members", label: "会籍与包岛" },
        { href: "#arrival", label: "如何抵达" },
      ],
    },
  ],
  // 联系方式的版位先排好，具体号码等酒店统一口径后再填（PRODUCT.md「待甲方统一口径」）。
  contact: [
    { k: "地址", v: "马来西亚沙巴州仙本那" },
    { k: "顾问", v: "提交询单后，顾问按你留下的手机、微信或邮箱回复" },
    { k: "其他方式", v: "企业微信、电话和邮箱", pending: true },
  ],
  // 马来西亚法律要求的四个页面（PRODUCT.md「正式交付必须覆盖」），随正式版上线。
  legalPages: ["隐私政策（PDPA）", "Cookie 说明", "使用条款", "无障碍声明"],
  legalNote: "以上页面随正式版上线。",
  notes: [
    "本页影像均为 AI 生成的示意，正式上线前替换为实拍。",
    "体验包价格摘自 meilihotel.com/zh/offers（2026 年 12 月），以酒店确认为准。",
    "铁木用量、太阳能、海水淡化、抗震抗台风和主厨团队等说法据酒店资料。",
  ],
  legal: "© 2026 MEILI Resort Hotel Semporna",
  qr: "企业微信二维码，待酒店提供",
  lang: "英文版即将上线",
};

// 询单提交以后的三步（演示版说法，正式流程以酒店为准）。
export const nextSteps = [
  "顾问收到询单，按你留下的方式联系你。",
  "一起确认日期、人数和想做的事，顾问给出行程建议和报价。",
  "报价确认后，顾问帮你订房，安排接送、潜水和餐饮。",
];

export const guestOptions = ["1 位成人", "2 位成人", "2 位成人，1 位儿童", "2 位成人，2 位儿童", "3 位及以上"];

/** 马币标价按 packages.rate 粗估成人民币，取整到十元。 */
export function cny(price: string) {
  const rm = Number(price.replace(/[^\d.]/g, ""));
  return `约 ¥${Math.round((rm * packages.rate) / 10) * 10}`;
}
