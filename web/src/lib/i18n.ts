// 언어 선택: 한국어는 늘 보이고, 함께 보이는 둘째 언어를 영어 · 중국어(간체) · 일본어 중에서 고릅니다.
// 문구는 영어 문장을 열쇠로 써서 중국어 · 일본어를 찾습니다. 그래서 화면 코드는 지금처럼 영어만 넘기면 되고,
// 표에 없는 문장(긴 설명 · 식당 이름 · 지역 이름)은 영어 그대로 보입니다.
export type Lang = "en" | "zh" | "ja";

export const LANGS: { id: Lang; label: string; short: string; htmlLang: string }[] = [
  { id: "en", label: "English", short: "EN", htmlLang: "en" },
  { id: "zh", label: "中文(简体)", short: "中文", htmlLang: "zh-Hans" },
  { id: "ja", label: "日本語", short: "日本語", htmlLang: "ja" },
];

export const DEFAULT_LANG: Lang = "en";

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "zh" || value === "ja";
}

/** 영어 문장 → 고른 언어. 표에 없으면 영어 그대로. */
export function translate(en: string, lang: Lang): string {
  if (lang === "en") return en;
  return DICT[en]?.[lang] ?? en;
}

/** 숫자 · 이름이 들어가는 길찾기 문구 (표의 열쇠로 쓸 수 없어 따로 만듭니다) */
export function walkText(min: number, lang: Lang) {
  if (lang === "zh") return `步行约 ${min} 分钟——可以走过去`;
  if (lang === "ja") return `徒歩 約${min}分 — 歩いて行けます`;
  return `About ${min} min on foot — walkable`;
}

export function ferryText(island: string, port: string, lang: Lang) {
  if (lang === "zh") return `${island}是岛屿——请在${port}坐船。请提前确认船班时间。`;
  if (lang === "ja") return `${island}は島です — ${port}から船に乗ります。船の時間は事前に確認してください。`;
  return `${island} is an island — take the ferry from ${port}. Check ferry times in advance.`;
}

/** 여행 기간 단추 (1 day · 2 days …) */
export function dayText(days: number, lang: Lang) {
  if (lang === "zh") return `${days} 天`;
  if (lang === "ja") return `${days} 日間`;
  return days === 1 ? "1 day" : `${days} days`;
}

/** 기사님께 보여 주는 화면에서 여행자가 읽는 줄 */
export function driverText(place: string, lang: Lang) {
  if (lang === "zh") return `请带我去${place}。`;
  if (lang === "ja") return `${place}までお願いします。`;
  return `Please take me to ${place}.`;
}

export function ferryRideText(island: string, lang: Lang) {
  if (lang === "zh") return `（我要坐船去${island}。）`;
  if (lang === "ja") return `（${island}行きの船に乗ります。）`;
  return `(I'm taking the ferry to ${island}.)`;
}

type Tr = { zh: string; ja: string };

export const DICT: Record<string, Tr> = {
  // ---------- 이름 · 메뉴 ----------
  "Jeju Hanbakwi": { zh: "济州一圈", ja: "済州ひとめぐり" },
  "Your own Jeju travel guide": { zh: "专属你的济州旅行指南", ja: "あなただけの済州旅行ガイド" },
  "Find Jeju places that match your taste.": { zh: "找到符合你喜好的济州好去处。", ja: "あなたの好みに合う済州スポットを見つけよう。" },
  "Where shall we go around Jeju?": { zh: "今天去济州哪里转转？", ja: "済州のどこへ行きましょうか？" },
  "Plan Your Jeju Trip": { zh: "济州旅行准备", ja: "済州旅行の準備" },
  "AI Trip Planner": { zh: "AI 旅行规划", ja: "AI 旅行プランナー" },
  "Plan Trip": { zh: "行程准备", ja: "旅行準備" },
  "AI Planner": { zh: "AI 规划", ja: "AIプランナー" },
  Welcome: { zh: "欢迎", ja: "ようこそ" },

  // ---------- 여행 준비: 카테고리 · 제목 ----------
  "Jeju on Screen": { zh: "影视剧里的济州", ja: "ドラマ・映画の中の済州" },
  "Filming Map": { zh: "拍摄地地图", ja: "ロケ地マップ" },
  "K-Drama Filming Map": { zh: "韩剧拍摄地地图", ja: "韓国ドラマ ロケ地マップ" },
  "Food Map": { zh: "美食地图", ja: "グルメマップ" },
  Directions: { zh: "路线", ja: "道案内" },
  "Pick a Jeju spot from K-dramas and films": { zh: "从韩剧和电影里挑一个济州景点", ja: "韓国ドラマ・映画の済州スポットを選んでみよう" },
  "Read Jeju Menus with Photos": { zh: "看图读懂济州菜单", ja: "写真で読む済州メニュー" },
  "Zoom, drag and tilt freely. Tap a dot for details, or filter by category.": { zh: "可自由缩放、拖动和倾斜地图。点圆点查看详情，或按类别筛选。", ja: "自由にズーム・ドラッグ・傾けられます。点をタップすると詳細、カテゴリで絞り込みもできます。" },
  "Visit Filming Locations Seen on Netflix": { zh: "去网飞剧里的拍摄地看看", ja: "Netflix に出たロケ地へ行ってみよう" },
  "Jeju in Netflix Series": { zh: "网飞剧集里的济州", ja: "Netflix シリーズの中の済州" },
  "Jeju in Disney+": { zh: "Disney+ 剧集里的济州", ja: "Disney+ シリーズの中の済州" },
  "Jeju in K-Dramas": { zh: "韩剧里的济州", ja: "韓国ドラマの中の済州" },
  "Jeju in Korean Films": { zh: "韩国电影里的济州", ja: "韓国映画の中の済州" },
  "Netflix Original": { zh: "网飞原创", ja: "Netflix オリジナル" },
  Film: { zh: "电影", ja: "映画" },
  "Videos and card stills come from official trailers on the YouTube channels of Netflix, broadcasters and distributors (thumbnails served by YouTube). Place photos in the detail view are freely licensed images from Wikimedia Commons, credited to their authors.":
    {
      zh: "视频和卡片画面来自网飞、电视台和发行公司在官方 YouTube 频道发布的预告片（使用 YouTube 提供的缩略图）。详情页中的地点照片是维基共享资源的自由授权图片，并注明了作者。",
      ja: "動画とカードの場面は、Netflix・放送局・配給会社が公式 YouTube チャンネルに公開した予告編（YouTube が提供するサムネイル）です。詳細画面の場所の写真はウィキメディア・コモンズの自由利用画像で、作者を明記しています。",
    },
  "Show this screen to the driver": { zh: "请把这个画面给司机看", ja: "運転手さんにこの画面を見せてください" },
  "No dishes match your choices. Try unchecking a few.": { zh: "没有符合条件的菜。请取消几个选项试试。", ja: "条件に合う料理がありません。チェックをいくつか外してみてください。" },
  "No travel info yet.": { zh: "暂无旅行信息。", ja: "旅行情報はまだありません。" },
  "Loading…": { zh: "加载中…", ja: "読み込み中…" },
  Retry: { zh: "重试", ja: "再試行" },
  "Sound on": { zh: "有声音", ja: "音が出ます" },
  Skip: { zh: "跳过", ja: "スキップ" },
  "Official trailer": { zh: "官方预告片", ja: "公式予告編" },
  "Watch on YouTube": { zh: "在 YouTube 观看", ja: "YouTube で見る" },
  "No free photo found yet": { zh: "尚未找到可自由使用的照片", ja: "自由に使える写真はまだ見つかっていません" },

  // ---------- 촬영지 상세 ----------
  Title: { zh: "作品", ja: "作品" },
  Place: { zh: "地点", ja: "場所" },
  Area: { zh: "地区", ja: "地域" },
  Source: { zh: "出处", ja: "出典" },
  "This place today": { zh: "这里现在的样子", ja: "今のこの場所" },
  Photo: { zh: "照片", ja: "写真" },
  "No official video from the rights holder was found, so we show a photo of the place.": {
    zh: "没有找到版权方的官方视频，因此显示地点照片。",
    ja: "権利者の公式動画が見つからなかったため、場所の写真を表示しています。",
  },
  "Google Maps (English)": { zh: "Google 地图", ja: "Google マップ" },
  "Google Maps": { zh: "Google 地图", ja: "Google マップ" },
  "Naver Map (Korean)": { zh: "Naver 地图（韩文）", ja: "NAVER マップ（韓国語）" },
  "Naver Map": { zh: "Naver 地图", ja: "NAVER マップ" },

  // ---------- 작품 ----------
  "When Life Gives You Tangerines": { zh: "苦尽柑来遇见你", ja: "おつかれさま" },
  "You've worked so hard": { zh: "辛苦了", ja: "おつかれさま" },
  "Our Blues": { zh: "我们的蓝调时光", ja: "私たちのブルース" },
  "Welcome to Samdal-ri": { zh: "欢迎来到三达里", ja: "サムダルリへようこそ" },
  "All In": { zh: "真情", ja: "オールイン 運命の愛" },
  "Dae Jang Geum": { zh: "大长今", ja: "宮廷女官チャングムの誓い" },
  "Secret Garden": { zh: "秘密花园", ja: "シークレット・ガーデン" },
  "Architecture 101": { zh: "建筑学概论", ja: "建築学概論" },
  "A Werewolf Boy": { zh: "狼少年：不朽的爱", ja: "私のオオカミ少年" },

  // ---------- 촬영지 ----------
  "Gimnyeong Beach": { zh: "金宁海水浴场", ja: "金寧海水浴場" },
  "Seongsan Ilchulbong": { zh: "城山日出峰", ja: "城山日出峰" },
  "Jeju Mokgwana": { zh: "济州牧官衙", ja: "済州牧官衙" },
  "Gapado Island": { zh: "加波岛", ja: "加波島" },
  "Woljeongri Beach": { zh: "月汀里海边", ja: "月汀里海岸" },
  "Hamdeok Beach": { zh: "咸德海水浴场", ja: "咸徳海水浴場" },
  "Secret Forest (Jeju)": { zh: "秘密森林（济州）", ja: "秘密の森（済州）" },
  Seopjikoji: { zh: "涉地可支", ja: "渉地岬（ソプチコジ）" },
  "Jeju Folk Village": { zh: "济州民俗村", ja: "済州民俗村" },
  "Haenyeo Museum": { zh: "海女博物馆", ja: "海女博物館" },
  "Jeju Stone Park": { zh: "济州石文化公园", ja: "済州石文化公園" },
  "Dodubong Peak": { zh: "道头峰", ja: "道頭峰" },
  "Sinchang Windmill Coastal Road": { zh: "新昌风车海岸路", ja: "新昌風車海岸道路" },
  "The Seaes Hotel & Resort (Secret Garden bench)": { zh: "济州诗也斯酒店（秘密花园长椅）", ja: "ザ・シーズホテル＆リゾート（シークレット・ガーデンのベンチ）" },
  "Songaksan Mountain": { zh: "松岳山", ja: "松岳山" },
  "Cafe Seoyeon's House": { zh: "咖啡馆 瑞妍之家", ja: "カフェ ソヨンの家" },
  "Muryeongari Oreum": { zh: "水灵阿里岳", ja: "水霊アリオルム" },
  "Udo Island": { zh: "牛岛", ja: "牛島" },
  "Jeju International Airport": { zh: "济州国际机场", ja: "済州国際空港" },
  "Unjin Port (ferry to Gapado)": { zh: "云津港（去加波岛的船）", ja: "雲津港（加波島行きの船）" },
  "Dongmun Traditional Market": { zh: "东门传统市场", ja: "東門伝統市場" },
  "Seogwipo Maeil Olle Market": { zh: "西归浦每日偶来市场", ja: "西帰浦毎日オルレ市場" },
  "Black Pork Street": { zh: "黑猪肉一条街", ja: "黒豚通り" },
  "Jeju Noodle Culture Street": { zh: "济州面条文化街", ja: "済州麺文化通り" },
  Hwamokwon: { zh: "华木园", ja: "華木園" },
  "Jeju City": { zh: "济州市", ja: "済州市" },
  Seogwipo: { zh: "西归浦", ja: "西帰浦" },
  "Downtown Seogwipo": { zh: "西归浦市中心", ja: "西帰浦の中心街" },

  // ---------- 음식 ----------
  "Abalone rice porridge": { zh: "鲍鱼粥", ja: "アワビ粥" },
  "Blanched sea snails": { zh: "焯小海螺", ja: "ゆでたツブ貝" },
  "Boiled pork served on a cutting board": { zh: "砧板白切猪肉", ja: "まな板盛りゆで豚" },
  "Buckwheat crepe rolled with radish": { zh: "萝卜荞麦卷饼", ja: "大根入りそば粉クレープ" },
  "Clear hairtail fish soup with pumpkin": { zh: "南瓜带鱼清汤", ja: "カボチャ入り太刀魚スープ" },
  "Cold raw damselfish soup": { zh: "雀鲷冷汤", ja: "スズメダイの冷たいスープ" },
  "Cold raw squid soup": { zh: "鱿鱼冷汤", ja: "イカの冷たいスープ" },
  "Grilled Jeju black pork": { zh: "烤济州黑猪肉", ja: "済州黒豚の焼肉" },
  "Grilled hairtail fish": { zh: "烤带鱼", ja: "太刀魚の塩焼き" },
  "Grilled mackerel": { zh: "烤鲭鱼", ja: "サバの塩焼き" },
  "Grilled tilefish": { zh: "烤方头鱼", ja: "アマダイ焼き" },
  "Jeju tangerine": { zh: "济州柑橘", ja: "済州みかん" },
  "Jeju tofu stew": { zh: "济州豆腐汤", ja: "済州豆腐チゲ" },
  "Millet rice cake with red bean": { zh: "红豆小米糕", ja: "小豆をまぶした粟餅" },
  "Pork broth soup with gulfweed (seaweed)": { zh: "海藻猪骨汤", ja: "海藻入り豚骨スープ" },
  "Pork noodle soup": { zh: "猪肉汤面", ja: "豚肉スープ麺" },
  "Raw fish rice bowl": { zh: "生鱼片盖饭", ja: "刺身丼" },
  "Raw mackerel sashimi": { zh: "生鲭鱼片", ja: "サバの刺身" },
  "Sea snail noodle soup": { zh: "小海螺刀削面", ja: "ツブ貝のカルグクス" },
  "Sea urchin and seaweed soup": { zh: "海胆海带汤", ja: "ウニとワカメのスープ" },
  "Small abalone & seafood hot pot": { zh: "小鲍鱼海鲜砂锅", ja: "トコブシと海鮮の土鍋" },
  "Spicy braised hairtail fish": { zh: "辣炖带鱼", ja: "太刀魚の辛口煮付け" },
  "Jeju's 7 signature dishes": { zh: "济州七大乡土美食", ja: "済州 7 大郷土料理" },
  // ---------- 리뷰 ----------
  "Traveler reviews": { zh: "旅行者评价", ja: "旅行者のレビュー" },
  "Nickname (optional)": { zh: "昵称（可选）", ja: "ニックネーム（任意）" },
  "Share your real experience": { zh: "分享你的真实体验", ja: "あなたの本音の体験を教えてください" },
  "Post review": { zh: "发表评价", ja: "レビューを投稿" },
  "Sending…": { zh: "发送中…", ja: "送信中…" },
  "Thanks for your review!": { zh: "感谢你的评价！", ja: "レビューありがとうございます！" },
  "Too many reviews. Please try again in 10 minutes.": { zh: "评价太多了，请 10 分钟后再试。", ja: "レビューが多すぎます。10 分後にもう一度お試しください。" },
  "Please write a comment. (Links are removed.)": { zh: "请写下评论。（链接会被删除）", ja: "コメントを書いてください。（リンクは削除されます）" },
  "Loading reviews…": { zh: "正在加载评价…", ja: "レビューを読み込み中…" },
  "Couldn't load reviews.": { zh: "无法加载评价。", ja: "レビューを読み込めませんでした。" },
  "No reviews yet. Be the first!": { zh: "还没有评价，来写第一条吧！", ja: "まだレビューがありません。最初のレビューを書いてみませんか？" },
  "Tap for restaurants": { zh: "点击查看餐厅", ja: "タップしてお店を見る" },
  "Jeju local food": { zh: "济州乡土美食", ja: "済州の郷土料理" },
  "Jeju dialect often seen on signs": { zh: "招牌上常见的济州方言", ja: "看板によく出る済州方言" },
  Pork: { zh: "猪肉", ja: "豚肉" },
  Meat: { zh: "肉类", ja: "肉類" },
  "Cooking wine": { zh: "料酒", ja: "料理酒" },
  "Halal-friendly": { zh: "清真友好", ja: "ハラール対応可" },
  Vegan: { zh: "纯素", ja: "ヴィーガン" },
  "Not spicy": { zh: "不辣", ja: "辛くない" },
  Mild: { zh: "微辣", ja: "少し辛い" },
  Spicy: { zh: "辣", ja: "辛い" },
  "Check the menu": { zh: "需确认菜单", ja: "メニュー要確認" },

  // ---------- 메뉴 고르기 ----------
  Diet: { zh: "饮食", ja: "食事制限" },
  Allergies: { zh: "想避开的食材", ja: "避けたい食材" },
  "I feel like": { zh: "口味", ja: "気分" },
  "Clear all": { zh: "全部清除", ja: "すべてクリア" },
  "Show only dishes that suit me": { zh: "只显示适合我的菜", ja: "自分に合う料理だけ表示" },
  "Halal food": { zh: "清真食品", ja: "ハラール料理" },
  Wheat: { zh: "小麦", ja: "小麦" },
  Soy: { zh: "大豆", ja: "大豆" },
  Shellfish: { zh: "贝类", ja: "貝類" },
  Sesame: { zh: "芝麻", ja: "ごま" },
  Buckwheat: { zh: "荞麦", ja: "そば" },
  Fish: { zh: "鱼", ja: "魚" },
  Soup: { zh: "汤", ja: "スープ" },
  Noodles: { zh: "面条", ja: "麺" },
  Seafood: { zh: "海鲜", ja: "海鮮" },
  "Nice and warm": { zh: "热乎乎的", ja: "温かいもの" },
  Snack: { zh: "小吃", ja: "軽食" },
  "Based on common recipes; each restaurant may differ. 'Halal-friendly' is not a certification — it means pork, meat and cooking wine are not usually used. Please ask the restaurant.":
    {
      zh: "以常见做法为准，各餐厅可能不同。“清真友好”不是认证，只表示通常不使用猪肉、肉类和料酒。请向餐厅确认。",
      ja: "一般的なレシピに基づいており、店によって異なる場合があります。「ハラール対応可」は認証ではなく、豚肉・肉類・料理酒を通常使わないという意味です。お店に確認してください。",
    },
  "See popular places sorted by reviews and ratings on a map service. (Naver Map web is in Korean only.)": {
    zh: "在地图服务中按评价和评分查看热门店家。（Naver 地图网页版只有韩文。）",
    ja: "地図サービスで口コミ・評価順に人気店を見られます。（NAVER マップのウェブ版は韓国語のみ）",
  },
  "Places featured in travel guides (not a ranking — check opening hours before you go)": {
    zh: "旅行指南介绍过的店（不是排名——出发前请确认营业时间）",
    ja: "旅行ガイドで紹介された店（ランキングではありません — 行く前に営業時間を確認してください）",
  },
  "We haven't collected sourced restaurants for this dish yet. Use the map buttons above.": {
    zh: "还没有收集到这道菜的店家资料。请使用上方的地图按钮。",
    ja: "この料理の店情報はまだ集めていません。上の地図ボタンを使ってください。",
  },
  Restaurant: { zh: "餐厅", ja: "レストラン" },
  Market: { zh: "市场", ja: "市場" },
  "Food street": { zh: "美食街", ja: "グルメ通り" },
  "Street stall": { zh: "路边摊", ja: "屋台" },
  Shop: { zh: "店铺", ja: "お店" },

  // ---------- 길찾기 ----------
  To: { zh: "目的地", ja: "目的地" },
  From: { zh: "出发地", ja: "出発地" },
  "My location": { zh: "我的位置", ja: "現在地" },
  "From the airport": { zh: "从机场出发", ja: "空港から" },
  "Getting your location…": { zh: "正在获取你的位置…", ja: "現在地を取得中…" },
  "This browser doesn't support location.": { zh: "此浏览器不支持定位。", ja: "このブラウザは位置情報に対応していません。" },
  "Couldn't get your location. Check location permission or pick a starting point.": {
    zh: "无法获取你的位置。请检查定位权限，或选择出发地。",
    ja: "現在地を取得できませんでした。位置情報の許可を確認するか、出発地を選んでください。",
  },
  "Straight-line distance": { zh: "直线距离", ja: "直線距離" },
  "Too far to walk — take a bus or taxi": { zh: "太远了，走不过去——请坐公交或出租车", ja: "歩くには遠いです — バスかタクシーを使ってください" },
  "Estimated from straight-line distance. Check the actual route and bus numbers on a map.": {
    zh: "这是按直线距离估算的。实际路线和公交车号请在地图上确认。",
    ja: "直線距離からの目安です。実際の道とバスの番号は地図で確認してください。",
  },
  "Google Maps transit": { zh: "Google 地图 公共交通路线", ja: "Google マップ 乗換案内" },
  "Naver Map app": { zh: "Naver 地图 App 路线", ja: "NAVER マップ アプリで道案内" },
  "Saved": { zh: "已收藏", ja: "保存済み" },
  "Save": { zh: "收藏", ja: "保存" },
  "My saved places": { zh: "我收藏的地点", ja: "保存した場所" },
  "My saved plans": { zh: "我保存的行程", ja: "保存した旅程" },
  "Save this plan on this device": { zh: "把此行程保存在本设备", ja: "この旅程を端末に保存" },
  "Saved on this device": { zh: "已保存在本设备", ja: "端末に保存済み" },
  "Stored only on this device (browser), no login needed. Clearing browser data removes them.": { zh: "无需登录，仅保存在本设备（浏览器）。清除浏览器数据后会消失。", ja: "ログイン不要で、この端末（ブラウザ）だけに保存されます。ブラウザのデータを消すと消えます。" },
  "Details & trailer": { zh: "详情和预告片", ja: "詳細と予告編" },
  "Get directions": { zh: "查看路线", ja: "道順を見る" },
  "Netflix Series": { zh: "网飞剧集", ja: "Netflix シリーズ" },
  "K-Drama": { zh: "韩剧", ja: "韓国ドラマ" },
  "Korean Film": { zh: "韩国电影", ja: "韓国映画" },
  "Near me": { zh: "查看附近", ja: "近くを見る" },
  "Hide near me": { zh: "关闭附近", ja: "近くを閉じる" },
  "Straight-line distance. Your location is used only on this screen and never stored.": { zh: "为直线距离。您的位置只在此页面使用，不会被保存。", ja: "直線距離です。位置情報はこの画面だけで使い、保存しません。" },
  "KakaoMap (Korean)": { zh: "KakaoMap（韩语）", ja: "カカオマップ（韓国語）" },
  "KakaoMap app": { zh: "KakaoMap App 路线", ja: "カカオマップ アプリで道案内" },
  "How to take a taxi": { zh: "出租车乘坐方法", ja: "タクシーの乗り方" },
  "Show the Korean card above to the driver.": { zh: "请把右边的韩语卡片给司机看。", ja: "右の韓国語カードを運転手に見せてください。" },
  "Airports, ports and terminals have taxi stands. Just take the next taxi in line.": { zh: "机场、港口和客运站都有出租车乘车点，坐排在最前面的车即可。", ja: "空港・港・ターミナルにはタクシー乗り場があります。並んでいる車に乗ればOKです。" },
  "Taxis are scarce outside towns. Call one with the Kakao T app, or ask your hotel to call.": { zh: "市区以外出租车很少，请用 Kakao T 叫车，或请住宿帮忙叫车。", ja: "市街地の外ではタクシーが少ないです。Kakao T で呼ぶか、宿に呼んでもらってください。" },
  "The fare runs on the meter. Pay the driver when you get off (card or cash).": { zh: "车费按计价器计算，下车时直接付给司机（刷卡或现金）。", ja: "料金はメーターで決まります。降りるときに運転手へ直接支払います（カード・現金）。" },
  "Naver Map web is in Korean only. For English, use Google Maps or the Naver Map app set to English (opens only if the app is installed).":
    {
      zh: "Naver 地图网页版只有韩文。需要中文时，请使用 Google 地图，或把 Naver 地图 App 的语言改为中文（手机上装有 App 时才能打开）。",
      ja: "NAVER マップのウェブ版は韓国語のみです。日本語なら Google マップか、言語を日本語にした NAVER マップアプリ（アプリがある場合のみ開きます）を使ってください。",
    },

  // ---------- AI 여행 플래너 ----------
  "Plan a Jeju trip around K-drama spots": { zh: "用韩剧拍摄地安排济州旅行", ja: "韓国ドラマのロケ地で済州旅行を計画" },
  "Tell us how many days and what you like — we'll plan filming spots and Jeju food for you.": {
    zh: "告诉我们天数和喜好——我们会为你安排拍摄地和济州美食。",
    ja: "日数と好みを教えてください — ロケ地と済州グルメで日程を組みます。",
  },
  "Trip length": { zh: "旅行天数", ja: "旅行日数" },
  "Your wishes (optional)": { zh: "你的需求（可选）", ja: "希望（任意）" },
  "e.g. with parents, easy walking, halal food": { zh: "例如：和父母一起、少走路、清真食品", ja: "例：両親と一緒、あまり歩かない、ハラール料理" },
  "Plan my trip": { zh: "生成行程", ja: "日程を作る" },
  "Planning your trip…": { zh: "正在安排行程…", ja: "日程を作成中…" },
  "Simple plan": { zh: "简单推荐", ja: "かんたんプラン" },
  "Log in from the Haru chat for 3 free AI plans a day (shared with Haru). This is a simple loop-the-island plan.": {
    zh: "在哈鲁聊天中登录，每天可免费使用 3 次 AI 行程（与哈鲁共用）。这是绕岛一圈的简单行程。",
    ja: "ハルのチャットでログインすると AI 日程が 1 日 3 回まで無料です（ハルと共用）。これは島を一周するかんたんプランです。",
  },
  "Can't reach the server. Please try again soon.": { zh: "无法连接服务器。请稍后再试。", ja: "サーバーに接続できません。しばらくしてからもう一度お試しください。" },
  "Too many requests. Please wait a minute.": { zh: "请求太频繁。请 1 分钟后再试。", ja: "リクエストが多すぎます。1 分ほどお待ちください。" },
  "Pick the trip length and press 'Plan my trip'.": { zh: "选好天数后，点“生成行程”。", ja: "日数を選んで「日程を作る」を押してください。" },
  "Mostly Netflix spots": { zh: "以网飞拍摄地为主", ja: "Netflix のロケ地中心で" },
  "With my parents, not much walking": { zh: "和父母一起，少走路", ja: "両親と一緒、あまり歩かない" },
  "Halal food only": { zh: "只要清真食品", ja: "ハラール料理だけ" },
  "I'm vegan": { zh: "我吃纯素", ja: "ヴィーガンです" },
  Morning: { zh: "上午", ja: "午前" },
  Lunch: { zh: "午餐", ja: "昼食" },
  Afternoon: { zh: "下午", ja: "午後" },
  Dinner: { zh: "晚餐", ja: "夕食" },

  // ---------- 하루 챗봇 ----------
  "Haru": { zh: "哈鲁", ja: "ハル" },
  "Ask Haru": { zh: "问问哈鲁", ja: "ハルに聞く" },
  Close: { zh: "关闭", ja: "閉じる" },
  "Ask me anything": { zh: "什么都可以问", ja: "何でも聞いてください" },
  Send: { zh: "发送", ja: "送信" },
  "Haru is thinking…": { zh: "哈鲁正在思考…", ja: "ハルが考え中…" },
  "Try saying this": { zh: "试着这样说", ja: "こう言ってみよう" },
  "Netflix spots": { zh: "网飞拍摄地", ja: "Netflix のロケ地" },
  "Quick answers only for now": { zh: "目前只提供简单回答", ja: "今はかんたんな回答のみです" },
  "Log in for 3 free AI answers a day": { zh: "登录后每天可免费获得 3 次 AI 回答", ja: "ログインで AI 回答が 1 日 3 回無料" },
  "Log in": { zh: "登录", ja: "ログイン" },
  "Log out": { zh: "退出登录", ja: "ログアウト" },
  "Email address": { zh: "电子邮箱", ja: "メールアドレス" },
  "Send login link": { zh: "发送登录链接", ja: "ログインリンクを送る" },
  "Check your inbox and tap the login link": { zh: "请在邮箱中点击登录链接", ja: "受信トレイのログインリンクをタップしてください" },
  "Couldn't send the link. Check the address or try again later": { zh: "链接发送失败。请检查邮箱地址或稍后再试", ja: "リンクを送れませんでした。アドレスを確認するか、後でもう一度お試しください" },
  "Free AI answers left today": { zh: "今天剩余的免费 AI 回答", ja: "今日の残り無料 AI 回答" },
  "Today's free answers are used up. Add your own Gemini key to keep getting AI answers": {
    zh: "今天的免费次数已用完。输入你自己的 Gemini 密钥即可继续获得 AI 回答",
    ja: "今日の無料回数を使い切りました。自分の Gemini キーを入れると AI 回答を続けて受けられます",
  },
  "Answering with your key": { zh: "正在使用你的密钥回答", ja: "あなたのキーで回答中" },
  "Your key didn't work. Please check it": { zh: "你的密钥无法使用。请检查", ja: "キーが使えませんでした。確認してください" },
  "Add my key": { zh: "输入我的密钥", ja: "自分のキーを入れる" },
  "Remove key": { zh: "删除密钥", ja: "キーを削除" },
  "Key from AI Studio (AIza…)": { zh: "AI Studio 的密钥（AIza…）", ja: "AI Studio のキー（AIza…）" },
  "Check & save": { zh: "确认并保存", ja: "確認して保存" },
  "Your key stays in this browser and is only sent with your question. The server never stores it.": {
    zh: "密钥只保存在这个浏览器里，只在提问时一起发送。服务器不会保存。",
    ja: "キーはこのブラウザにだけ保存され、質問のときだけ送られます。サーバーには保存されません。",
  },
  "Paste a key that starts with AIza": { zh: "请粘贴以 AIza 开头的密钥", ja: "AIza で始まるキーを貼り付けてください" },
  "This key doesn't work": { zh: "这个密钥无法使用", ja: "このキーは使えません" },
  "Couldn't reach the server to check": { zh: "无法连接服务器进行确认", ja: "サーバーに接続できず確認できませんでした" },
  "Get a key": { zh: "获取密钥", ja: "キーを取得" },
};
