/* 示範資料與文件的譯文旁表(REQ-0049):以繁體原文為鍵,7 種語言各一份譯文。
   讀取方式:畫面以 UI.td(原文) 顯示(assets/dom.js);查表在 UI.i18n.lookupData(assets/i18n.js)。
   含 {n} 的 9 句是範本(遊戲說明、「N 分鐘前」):比對式在登記時建立,抓到的內容再經 UI.td 代回 {n}。
   不掛在 MOCK 底下、不讀也不改 MOCK(data/mock.js 不動)。載入時沒有 UI.i18n(部分自動測試)直接略過。
   譯文唯一來源:specs/REQ-0049-i18n.json;供應商名稱是商標、不意譯(R-14):原名含中文的 5 家在 6 種外語是拼音品牌名,zh-Hans 等於原名。 */
(function (g) {
  if (!g.UI || !g.UI.i18n || typeof g.UI.i18n.addData !== 'function') return;
  g.UI.i18n.addData({
    "{n}是一款電子遊戲,以轉輪連線為核心玩法,支援自動旋轉與多種下注額度,特色符號可觸發額外回合。": {
      "zh-Hans": "{n}是一款电子游戏,以转轮连线为核心玩法,支持自动旋转与多种下注额度,特色符号可触发额外回合。",
      "en": "{n} is a slot game built around spinning reels and paylines, with auto-spin, a range of bet sizes, and special symbols that trigger bonus rounds.",
      "fil": "Ang {n} ay isang slot game na nakasentro sa mga reel at payline, may auto-spin, iba-ibang laki ng taya, at mga espesyal na simbolong nagbubukas ng bonus round.",
      "th": "{n} เป็นเกมสล็อตที่เน้นการหมุนวงล้อและไลน์ชนะ รองรับการหมุนอัตโนมัติ เลือกจำนวนเดิมพันได้หลายระดับ และมีสัญลักษณ์พิเศษที่เปิดรอบโบนัส",
      "ms": "{n} ialah permainan slot berasaskan putaran gelendong dan garis bayaran, dengan putaran automatik, pelbagai saiz pertaruhan dan simbol khas yang mencetuskan pusingan bonus.",
      "id": "{n} adalah game slot dengan gulungan dan garis pembayaran sebagai inti permainan, dilengkapi putaran otomatis, beragam nilai taruhan, serta simbol khusus yang memicu putaran bonus.",
      "vi": "{n} là trò chơi slot xoay quanh các guồng quay và hàng thắng, hỗ trợ quay tự động, nhiều mức cược và các biểu tượng đặc biệt kích hoạt vòng thưởng."
    },
    "{n}為真人荷官視訊遊戲,高清即時串流,可在多個牌桌之間切換,並顯示牌桌限額。": {
      "zh-Hans": "{n}为真人荷官视频游戏,高清实时串流,可在多个牌桌之间切换,并显示牌桌限额。",
      "en": "{n} is a live dealer game streamed in HD in real time. You can switch between tables and see the limits of each table.",
      "fil": "Ang {n} ay live dealer game na naka-stream nang HD at real time. Maaari kang lumipat sa iba-ibang mesa at makita ang limit ng bawat mesa.",
      "th": "{n} เป็นเกมดีลเลอร์สดถ่ายทอดสดแบบ HD สลับโต๊ะได้หลายโต๊ะ และแสดงวงเงินเดิมพันของแต่ละโต๊ะ",
      "ms": "{n} ialah permainan dealer langsung dengan penstriman HD masa nyata. Anda boleh bertukar antara meja dan melihat had setiap meja.",
      "id": "{n} adalah game dealer langsung dengan siaran HD real-time. Anda bisa berpindah antar meja dan melihat batas taruhan tiap meja.",
      "vi": "{n} là trò chơi dealer trực tiếp, phát trực tuyến HD theo thời gian thực. Bạn có thể chuyển giữa các bàn và xem hạn mức của từng bàn."
    },
    "{n}是一款多人捕魚遊戲,可切換砲台與倍率,場內隨機出現特殊魚種。": {
      "zh-Hans": "{n}是一款多人捕鱼游戏,可切换炮台与倍率,场内随机出现特殊鱼种。",
      "en": "{n} is a multiplayer fishing game. Switch cannons and multipliers, and watch for special fish that appear at random.",
      "fil": "Ang {n} ay multiplayer na fishing game. Magpalit ng kanyon at multiplier, at abangan ang mga espesyal na isdang lumilitaw nang random.",
      "th": "{n} เป็นเกมยิงปลาแบบผู้เล่นหลายคน เปลี่ยนปืนใหญ่และตัวคูณได้ และมีปลาพิเศษปรากฏแบบสุ่ม",
      "ms": "{n} ialah permainan tembak ikan berbilang pemain. Tukar meriam dan pengganda, dan nantikan ikan istimewa yang muncul secara rawak.",
      "id": "{n} adalah game tembak ikan multipemain. Ganti meriam dan pengali, serta nantikan ikan spesial yang muncul secara acak.",
      "vi": "{n} là trò chơi bắn cá nhiều người chơi. Bạn có thể đổi pháo và hệ số nhân, cá đặc biệt xuất hiện ngẫu nhiên."
    },
    "{n}為經典棋牌玩法,支援快速配桌與多種房間限額。": {
      "zh-Hans": "{n}为经典棋牌玩法,支持快速配桌与多种房间限额。",
      "en": "{n} is a classic card game with quick table matching and rooms at different limits.",
      "fil": "Ang {n} ay klasikong larong baraha na may mabilis na pagtutugma ng mesa at mga room na may iba-ibang limit.",
      "th": "{n} เป็นเกมไพ่คลาสสิก จับคู่โต๊ะได้รวดเร็ว และมีห้องให้เลือกหลายระดับวงเงิน",
      "ms": "{n} ialah permainan kad klasik dengan padanan meja pantas dan bilik dengan pelbagai had.",
      "id": "{n} adalah game kartu klasik dengan pencocokan meja cepat dan ruangan dengan berbagai batas taruhan.",
      "vi": "{n} là game bài kinh điển, ghép bàn nhanh và có nhiều phòng với hạn mức khác nhau."
    },
    "{n}提供賽前與滾球盤口,賠率即時更新,可多場組合投注。": {
      "zh-Hans": "{n}提供赛前与滚球盘口,赔率实时更新,可多场组合投注。",
      "en": "{n} offers pre-match and in-play markets with live odds, and supports multi-match parlays.",
      "fil": "Ang {n} ay may pre-match at in-play na market, live na odds, at parlay sa maraming laban.",
      "th": "{n} มีตลาดเดิมพันทั้งก่อนแข่งและระหว่างแข่ง อัตราต่อรองอัปเดตแบบเรียลไทม์ และเดิมพันแบบพาร์เลย์หลายคู่ได้",
      "ms": "{n} menawarkan pasaran pra-perlawanan dan dalam permainan dengan odds langsung, serta pertaruhan parlay berbilang perlawanan.",
      "id": "{n} menyediakan pasaran pra-pertandingan dan langsung dengan odds real-time, serta taruhan parlay multi-pertandingan.",
      "vi": "{n} có kèo trước trận và kèo trong trận, tỷ lệ cược cập nhật theo thời gian thực, hỗ trợ cược xiên nhiều trận."
    },
    "{n}涵蓋主流電競賽事,提供賽前與滾球盤口。": {
      "zh-Hans": "{n}涵盖主流电竞赛事,提供赛前与滚球盘口。",
      "en": "{n} covers major esports events with pre-match and in-play markets.",
      "fil": "Saklaw ng {n} ang mga pangunahing esports event, na may pre-match at in-play na market.",
      "th": "{n} ครอบคลุมการแข่งขันอีสปอร์ตรายการหลัก มีตลาดเดิมพันทั้งก่อนแข่งและระหว่างแข่ง",
      "ms": "{n} merangkumi acara e-sukan utama dengan pasaran pra-perlawanan dan dalam permainan.",
      "id": "{n} mencakup ajang esports utama dengan pasaran pra-pertandingan dan langsung.",
      "vi": "{n} bao gồm các giải esports lớn, có kèo trước trận và kèo trong trận."
    },
    "{n}為虛構的開獎型彩票,每期開獎時間固定,可選號投注並即時查看開獎號碼與歷史走勢。": {
      "zh-Hans": "{n}为虚构的开奖型彩票,每期开奖时间固定,可选号投注并实时查看开奖号码与历史走势。",
      "en": "{n} is a fictional draw-based lottery. Draws run on a fixed schedule; pick your numbers, then check results and past trends right away.",
      "fil": "Ang {n} ay kathang-isip na lotto na may bola. Nakatakda ang oras ng bawat bola; pumili ng numero, at tingnan agad ang resulta at mga nakaraang trend.",
      "th": "{n} เป็นหวยออกรางวัลที่สมมติขึ้น ออกรางวัลตามเวลาที่กำหนดทุกงวด เลือกเลขเดิมพันได้ และดูผลรางวัลกับสถิติย้อนหลังได้ทันที",
      "ms": "{n} ialah loteri cabutan rekaan. Cabutan dijalankan pada waktu tetap; pilih nombor anda, kemudian semak keputusan dan trend lepas serta-merta.",
      "id": "{n} adalah lotre undian fiktif. Undian berlangsung pada jadwal tetap; pilih nomor Anda, lalu lihat hasil dan tren sebelumnya secara langsung.",
      "vi": "{n} là xổ số quay thưởng hư cấu. Mỗi kỳ quay vào giờ cố định; bạn chọn số để cược và xem ngay kết quả cùng xu hướng các kỳ trước."
    },
    "玩「{n}」只要一鍵開局,節奏明快、單局很短,適合隨時打開玩幾回合。": {
      "zh-Hans": "玩「{n}」只要一键开局,节奏明快、单局很短,适合随时打开玩几回合。",
      "en": "{n} starts with a single tap. Rounds are fast and short, so it is easy to jump in for a few any time.",
      "fil": "Isang tap lang para simulan ang {n}. Mabilis at maikli ang bawat round, kaya madaling maglaro ng ilang beses kahit kailan.",
      "th": "{n} เริ่มเล่นได้ด้วยการแตะครั้งเดียว จังหวะเร็ว แต่ละรอบสั้น เหมาะกับการเปิดเล่นสักสองสามรอบได้ทุกเมื่อ",
      "ms": "{n} bermula dengan satu ketikan. Pusingannya pantas dan singkat, sesuai dimainkan beberapa pusingan pada bila-bila masa.",
      "id": "{n} dimulai hanya dengan satu ketukan. Rondenya cepat dan singkat, cocok dimainkan beberapa ronde kapan saja.",
      "vi": "Chỉ một chạm là bắt đầu {n}. Nhịp nhanh, mỗi ván rất ngắn, hợp để mở ra chơi vài ván bất cứ lúc nào."
    },
    "{n} 分鐘前": {
      "zh-Hans": "{n} 分钟前",
      "en": "{n} min ago",
      "fil": "{n} min ang nakalipas",
      "th": "{n} นาทีที่แล้ว",
      "ms": "{n} minit lalu",
      "id": "{n} menit lalu",
      "vi": "{n} phút trước"
    },
    "示範營運有限公司(示意)": {
      "zh-Hans": "示范运营有限公司(示意)",
      "en": "Demo Operations Ltd. (sample)",
      "fil": "Demo Operations Ltd. (halimbawa)",
      "th": "บริษัท เดโม โอเปอเรชันส์ จำกัด (ตัวอย่าง)",
      "ms": "Demo Operations Sdn. Bhd. (contoh)",
      "id": "PT Demo Operasi (contoh)",
      "vi": "Công ty TNHH Vận hành Demo (minh họa)"
    },
    "未滿 18 歲禁止參與。請理性遊戲,量力而為。": {
      "zh-Hans": "未满 18 岁禁止参与。请理性游戏,量力而为。",
      "en": "No one under 18 may take part. Play responsibly and within your means.",
      "fil": "Bawal sumali ang wala pang 18 taong gulang. Maglaro nang responsable at ayon sa iyong kakayahan.",
      "th": "ห้ามผู้ที่มีอายุต่ำกว่า 18 ปีเข้าร่วม โปรดเล่นอย่างมีสติและตามกำลังของตนเอง",
      "ms": "Individu bawah 18 tahun dilarang menyertai. Bermainlah secara bertanggungjawab dan mengikut kemampuan.",
      "id": "Dilarang bagi yang berusia di bawah 18 tahun. Bermainlah secara bertanggung jawab dan sesuai kemampuan.",
      "vi": "Người dưới 18 tuổi không được tham gia. Hãy chơi có trách nhiệm và trong khả năng của mình."
    },
    "真人": {
      "zh-Hans": "真人",
      "en": "Live",
      "fil": "Live",
      "th": "คาสิโนสด",
      "ms": "Langsung",
      "id": "Live",
      "vi": "Trực tiếp"
    },
    "體育": {
      "zh-Hans": "体育",
      "en": "Sports",
      "fil": "Sports",
      "th": "กีฬา",
      "ms": "Sukan",
      "id": "Olahraga",
      "vi": "Thể thao"
    },
    "電子": {
      "zh-Hans": "老虎机",
      "en": "Slots",
      "fil": "Slots",
      "th": "สล็อต",
      "ms": "Slot",
      "id": "Slot",
      "vi": "Slot"
    },
    "捕魚": {
      "zh-Hans": "捕鱼",
      "en": "Fishing",
      "fil": "Fishing",
      "th": "ยิงปลา",
      "ms": "Tembak ikan",
      "id": "Tembak ikan",
      "vi": "Bắn cá"
    },
    "棋牌": {
      "zh-Hans": "棋牌",
      "en": "Cards",
      "fil": "Baraha",
      "th": "เกมไพ่",
      "ms": "Kad",
      "id": "Kartu",
      "vi": "Game bài"
    },
    "電競": {
      "zh-Hans": "电竞",
      "en": "Esports",
      "fil": "Esports",
      "th": "อีสปอร์ต",
      "ms": "E-sukan",
      "id": "Esports",
      "vi": "Esports"
    },
    "彩票": {
      "zh-Hans": "彩票",
      "en": "Lottery",
      "fil": "Lotto",
      "th": "หวย",
      "ms": "Loteri",
      "id": "Lotre",
      "vi": "Xổ số"
    },
    "小遊戲": {
      "zh-Hans": "小游戏",
      "en": "Mini games",
      "fil": "Mini games",
      "th": "มินิเกม",
      "ms": "Permainan mini",
      "id": "Mini game",
      "vi": "Mini game"
    },
    "星空": {
      "zh-Hans": "星空",
      "en": "Starry sky",
      "fil": "Kalawakan",
      "th": "ท้องฟ้าดวงดาว",
      "ms": "Angkasa",
      "id": "Angkasa",
      "vi": "Bầu trời sao"
    },
    "海洋": {
      "zh-Hans": "海洋",
      "en": "Ocean",
      "fil": "Karagatan",
      "th": "มหาสมุทร",
      "ms": "Lautan",
      "id": "Samudra",
      "vi": "Đại dương"
    },
    "經典": {
      "zh-Hans": "经典",
      "en": "Classic",
      "fil": "Klasiko",
      "th": "คลาสสิก",
      "ms": "Klasik",
      "id": "Klasik",
      "vi": "Kinh điển"
    },
    "冒險": {
      "zh-Hans": "冒险",
      "en": "Adventure",
      "fil": "Pakikipagsapalaran",
      "th": "ผจญภัย",
      "ms": "Pengembaraan",
      "id": "Petualangan",
      "vi": "Phiêu lưu"
    },
    "機械": {
      "zh-Hans": "机械",
      "en": "Mechanical",
      "fil": "Mekanikal",
      "th": "จักรกล",
      "ms": "Mekanikal",
      "id": "Mekanik",
      "vi": "Cơ khí"
    },
    "東方": {
      "zh-Hans": "东方",
      "en": "Oriental",
      "fil": "Oriental",
      "th": "ตะวันออก",
      "ms": "Oriental",
      "id": "Oriental",
      "vi": "Phương Đông"
    },
    "百家樂": {
      "zh-Hans": "百家乐",
      "en": "Baccarat",
      "fil": "Baccarat",
      "th": "บาคาร่า",
      "ms": "Bakarat",
      "id": "Bakarat",
      "vi": "Baccarat"
    },
    "21點": {
      "zh-Hans": "21点",
      "en": "Blackjack",
      "fil": "Blackjack",
      "th": "แบล็คแจ็ค",
      "ms": "Blackjack",
      "id": "Blackjack",
      "vi": "Blackjack"
    },
    "弧光娛樂": {
      "zh-Hans": "弧光娛樂",
      "en": "Huguang",
      "fil": "Huguang",
      "th": "Huguang",
      "ms": "Huguang",
      "id": "Huguang",
      "vi": "Huguang"
    },
    "新星遊戲": {
      "zh-Hans": "新星遊戲",
      "en": "Xinxing",
      "fil": "Xinxing",
      "th": "Xinxing",
      "ms": "Xinxing",
      "id": "Xinxing",
      "vi": "Xinxing"
    },
    "潮汐互動": {
      "zh-Hans": "潮汐互動",
      "en": "Chaoxi",
      "fil": "Chaoxi",
      "th": "Chaoxi",
      "ms": "Chaoxi",
      "id": "Chaoxi",
      "vi": "Chaoxi"
    },
    "風箏工作室": {
      "zh-Hans": "風箏工作室",
      "en": "Fengzheng",
      "fil": "Fengzheng",
      "th": "Fengzheng",
      "ms": "Fengzheng",
      "id": "Fengzheng",
      "vi": "Fengzheng"
    },
    "軌道遊戲": {
      "zh-Hans": "軌道遊戲",
      "en": "Guidao",
      "fil": "Guidao",
      "th": "Guidao",
      "ms": "Guidao",
      "id": "Guidao",
      "vi": "Guidao"
    },
    "存款": {
      "zh-Hans": "存款",
      "en": "Deposit",
      "fil": "Mag-deposit",
      "th": "ฝากเงิน",
      "ms": "Deposit",
      "id": "Deposit",
      "vi": "Nạp tiền"
    },
    "投注": {
      "zh-Hans": "投注",
      "en": "Betting",
      "fil": "Pagtaya",
      "th": "เดิมพัน",
      "ms": "Pertaruhan",
      "id": "Taruhan",
      "vi": "Cược"
    },
    "推薦": {
      "zh-Hans": "推荐",
      "en": "Referral",
      "fil": "Referral",
      "th": "แนะนำเพื่อน",
      "ms": "Rujukan",
      "id": "Referral",
      "vi": "Giới thiệu"
    },
    "查看活動": {
      "zh-Hans": "查看活动",
      "en": "View promotion",
      "fil": "Tingnan ang promo",
      "th": "ดูโปรโมชั่น",
      "ms": "Lihat promosi",
      "id": "Lihat promo",
      "vi": "Xem khuyến mãi"
    },
    "新會員禮遇": {
      "zh-Hans": "新会员礼遇",
      "en": "New member welcome",
      "fil": "Welcome para sa bagong miyembro",
      "th": "ต้อนรับสมาชิกใหม่",
      "ms": "Sambutan ahli baharu",
      "id": "Sambutan member baru",
      "vi": "Chào mừng thành viên mới"
    },
    "完成註冊與身分驗證後,可參加新會員活動。": {
      "zh-Hans": "完成注册与身份验证后,可参加新会员活动。",
      "en": "Sign up and complete identity verification to join the new member promotion.",
      "fil": "Mag-sign up at kumpletuhin ang pag-verify ng pagkakakilanlan para makasali sa promo ng bagong miyembro.",
      "th": "สมัครสมาชิกและยืนยันตัวตนให้เรียบร้อยเพื่อเข้าร่วมโปรโมชั่นสมาชิกใหม่",
      "ms": "Daftar dan lengkapkan pengesahan identiti untuk menyertai promosi ahli baharu.",
      "id": "Daftar dan selesaikan verifikasi identitas untuk mengikuti promo member baru.",
      "vi": "Đăng ký và hoàn tất xác minh danh tính để tham gia khuyến mãi thành viên mới."
    },
    "年滿 18 歲並完成註冊": {
      "zh-Hans": "年满 18 岁并完成注册",
      "en": "Be 18 or older and signed up",
      "fil": "18 taong gulang pataas at naka-sign up na",
      "th": "อายุ 18 ปีขึ้นไปและสมัครสมาชิกแล้ว",
      "ms": "Berumur 18 tahun ke atas dan telah mendaftar",
      "id": "Berusia 18 tahun ke atas dan sudah mendaftar",
      "vi": "Đủ 18 tuổi và đã đăng ký"
    },
    "完成身分驗證(KYC)": {
      "zh-Hans": "完成身份验证(KYC)",
      "en": "Complete identity verification (KYC)",
      "fil": "Kumpletuhin ang pag-verify ng pagkakakilanlan (KYC)",
      "th": "ยืนยันตัวตน (KYC) ให้เรียบร้อย",
      "ms": "Lengkapkan pengesahan identiti (KYC)",
      "id": "Selesaikan verifikasi identitas (KYC)",
      "vi": "Hoàn tất xác minh danh tính (KYC)"
    },
    "每位會員限參加一次": {
      "zh-Hans": "每位会员限参加一次",
      "en": "One entry per member",
      "fil": "Isang beses lang bawat miyembro",
      "th": "สมาชิกแต่ละท่านเข้าร่วมได้ 1 ครั้ง",
      "ms": "Satu penyertaan bagi setiap ahli",
      "id": "Satu kali per member",
      "vi": "Mỗi thành viên chỉ tham gia một lần"
    },
    "註冊並登入帳號": {
      "zh-Hans": "注册并登录账号",
      "en": "Sign up and log in",
      "fil": "Mag-sign up at mag-log in",
      "th": "สมัครสมาชิกและเข้าสู่ระบบ",
      "ms": "Daftar dan log masuk",
      "id": "Daftar dan masuk",
      "vi": "Đăng ký và đăng nhập"
    },
    "完成身分驗證": {
      "zh-Hans": "完成身份验证",
      "en": "Complete identity verification",
      "fil": "Kumpletuhin ang pag-verify ng pagkakakilanlan",
      "th": "ยืนยันตัวตนให้เรียบร้อย",
      "ms": "Lengkapkan pengesahan identiti",
      "id": "Selesaikan verifikasi identitas",
      "vi": "Hoàn tất xác minh danh tính"
    },
    "於活動頁點選「立即參加」": {
      "zh-Hans": "于活动页点选「立即参加」",
      "en": "Tap “Join now” on the promotion page",
      "fil": "I-tap ang “Sumali na” sa page ng promo",
      "th": "แตะ “เข้าร่วมเลย” ในหน้าโปรโมชั่น",
      "ms": "Ketik “Sertai sekarang” di halaman promosi",
      "id": "Ketuk “Ikut sekarang” di halaman promo",
      "vi": "Nhấn “Tham gia ngay” trên trang khuyến mãi"
    },
    "依活動規則完成指定條件": {
      "zh-Hans": "依活动规则完成指定条件",
      "en": "Meet the conditions set out in the promotion rules",
      "fil": "Tuparin ang mga kondisyon ayon sa tuntunin ng promo",
      "th": "ทำตามเงื่อนไขที่กำหนดในกติกาโปรโมชั่น",
      "ms": "Penuhi syarat yang ditetapkan dalam peraturan promosi",
      "id": "Penuhi syarat sesuai aturan promo",
      "vi": "Hoàn thành các điều kiện theo thể lệ khuyến mãi"
    },
    "同一裝置、同一 IP 或同一身分資料視為同一會員。": {
      "zh-Hans": "同一设备、同一 IP 或同一身份资料视为同一会员。",
      "en": "The same device, IP address or identity details count as one member.",
      "fil": "Ang parehong device, IP address o detalye ng pagkakakilanlan ay ituturing na iisang miyembro.",
      "th": "อุปกรณ์เดียวกัน IP เดียวกัน หรือข้อมูลยืนยันตัวตนเดียวกัน ถือเป็นสมาชิกคนเดียวกัน",
      "ms": "Peranti, alamat IP atau butiran identiti yang sama dianggap sebagai ahli yang sama.",
      "id": "Perangkat, alamat IP, atau data identitas yang sama dianggap sebagai satu member.",
      "vi": "Cùng thiết bị, cùng địa chỉ IP hoặc cùng thông tin danh tính được xem là một thành viên."
    },
    "平台保留修改或終止活動的權利。": {
      "zh-Hans": "平台保留修改或终止活动的权利。",
      "en": "The platform reserves the right to change or end the promotion.",
      "fil": "May karapatan ang platform na baguhin o tapusin ang promo.",
      "th": "แพลตฟอร์มขอสงวนสิทธิ์ในการแก้ไขหรือยุติโปรโมชั่น",
      "ms": "Platform berhak mengubah atau menamatkan promosi.",
      "id": "Platform berhak mengubah atau menghentikan promo.",
      "vi": "Nền tảng có quyền thay đổi hoặc chấm dứt khuyến mãi."
    },
    "各市場依當地監管要求調整活動內容與限額。": {
      "zh-Hans": "各市场依当地监管要求调整活动内容与限额。",
      "en": "Promotion details and limits are adjusted in each market to meet local regulations.",
      "fil": "Inaangkop ang detalye at limit ng promo sa bawat merkado ayon sa lokal na regulasyon.",
      "th": "รายละเอียดและวงเงินของโปรโมชั่นจะปรับตามข้อกำหนดของหน่วยงานกำกับดูแลในแต่ละตลาด",
      "ms": "Butiran dan had promosi diselaraskan di setiap pasaran mengikut peraturan tempatan.",
      "id": "Detail dan batas promo disesuaikan di tiap pasar sesuai regulasi setempat.",
      "vi": "Nội dung và hạn mức khuyến mãi được điều chỉnh ở từng thị trường theo quy định địa phương."
    },
    "簽到獎勵": {
      "zh-Hans": "签到奖励",
      "en": "Check-in reward",
      "fil": "Gantimpala sa check-in",
      "th": "รางวัลเช็กอิน",
      "ms": "Ganjaran tanda hadir harian",
      "id": "Hadiah check-in",
      "vi": "Thưởng điểm danh"
    },
    "升級禮金": {
      "zh-Hans": "升级礼金",
      "en": "Level-up bonus",
      "fil": "Level-up bonus",
      "th": "โบนัสเลื่อนระดับ",
      "ms": "Bonus naik taraf",
      "id": "Bonus naik level",
      "vi": "Tiền thưởng lên cấp"
    },
    "活動獎勵": {
      "zh-Hans": "活动奖励",
      "en": "Promotion reward",
      "fil": "Gantimpala sa promo",
      "th": "รางวัลจากกิจกรรม",
      "ms": "Ganjaran promosi",
      "id": "Hadiah promosi",
      "vi": "Thưởng khuyến mãi"
    },
    "每週回饋": {
      "zh-Hans": "每周回馈",
      "en": "Weekly rebate",
      "fil": "Lingguhang rebate",
      "th": "เงินคืนรายสัปดาห์",
      "ms": "Rebat mingguan",
      "id": "Rebate mingguan",
      "vi": "Hoàn trả hàng tuần"
    },
    "依當週有效投注累積,每週一自動結算。": {
      "zh-Hans": "依当周有效投注累积,每周一自动结算。",
      "en": "Based on your valid bets for the week, settled automatically every Monday.",
      "fil": "Batay sa valid na taya mo sa buong linggo, awtomatikong sine-settle tuwing Lunes.",
      "th": "คำนวณจากยอดเดิมพันที่ใช้ได้สะสมในสัปดาห์ และสรุปผลอัตโนมัติทุกวันจันทร์",
      "ms": "Berdasarkan pertaruhan sah anda bagi minggu tersebut, diselesaikan secara automatik setiap Isnin.",
      "id": "Berdasarkan taruhan valid Anda selama sepekan, diselesaikan otomatis setiap Senin.",
      "vi": "Tính theo cược hợp lệ tích lũy trong tuần, tự động kết toán vào thứ Hai hàng tuần."
    },
    "當週完成有效投注": {
      "zh-Hans": "当周完成有效投注",
      "en": "Place valid bets during the week",
      "fil": "Magkaroon ng valid na taya sa loob ng linggo",
      "th": "มียอดเดิมพันที่ใช้ได้ในสัปดาห์นั้น",
      "ms": "Buat pertaruhan sah pada minggu tersebut",
      "id": "Lakukan taruhan valid pada pekan tersebut",
      "vi": "Có cược hợp lệ trong tuần"
    },
    "帳號狀態正常": {
      "zh-Hans": "账号状态正常",
      "en": "Account in good standing",
      "fil": "Normal ang status ng account",
      "th": "สถานะบัญชีปกติ",
      "ms": "Status akaun normal",
      "id": "Status akun normal",
      "vi": "Tài khoản ở trạng thái bình thường"
    },
    "已完成身分驗證": {
      "zh-Hans": "已完成身份验证",
      "en": "Identity verification completed",
      "fil": "Tapos na ang pag-verify ng pagkakakilanlan",
      "th": "ยืนยันตัวตนเรียบร้อยแล้ว",
      "ms": "Pengesahan identiti telah lengkap",
      "id": "Verifikasi identitas sudah selesai",
      "vi": "Đã hoàn tất xác minh danh tính"
    },
    "登入帳號並正常遊玩": {
      "zh-Hans": "登录账号并正常游玩",
      "en": "Log in and play as usual",
      "fil": "Mag-log in at maglaro gaya ng dati",
      "th": "เข้าสู่ระบบและเล่นตามปกติ",
      "ms": "Log masuk dan bermain seperti biasa",
      "id": "Masuk dan bermain seperti biasa",
      "vi": "Đăng nhập và chơi như bình thường"
    },
    "週日 23:59 截止統計": {
      "zh-Hans": "周日 23:59 截止统计",
      "en": "Counting closes Sunday at 23:59",
      "fil": "Magsasara ang bilangan tuwing Linggo, 23:59",
      "th": "ปิดรอบการนับวันอาทิตย์ เวลา 23:59 น.",
      "ms": "Kiraan ditutup pada Ahad, 23:59",
      "id": "Penghitungan ditutup Minggu pukul 23:59",
      "vi": "Chốt số liệu lúc 23:59 Chủ nhật"
    },
    "週一系統自動結算並通知": {
      "zh-Hans": "周一系统自动结算并通知",
      "en": "The system settles automatically on Monday and notifies you",
      "fil": "Awtomatikong magse-settle ang system tuwing Lunes at aabisuhan ka",
      "th": "ระบบสรุปผลอัตโนมัติในวันจันทร์และแจ้งเตือนให้ทราบ",
      "ms": "Sistem menyelesaikan secara automatik pada Isnin dan memaklumkan anda",
      "id": "Sistem menyelesaikan otomatis pada hari Senin dan memberi tahu Anda",
      "vi": "Hệ thống tự động kết toán vào thứ Hai và gửi thông báo"
    },
    "有效投注的定義依遊戲類別設定。": {
      "zh-Hans": "有效投注的定义依游戏类别设置。",
      "en": "What counts as a valid bet is defined per game category.",
      "fil": "Ang ibig sabihin ng valid na taya ay nakatakda ayon sa kategorya ng laro.",
      "th": "นิยามของยอดเดิมพันที่ใช้ได้กำหนดตามหมวดหมู่เกม",
      "ms": "Takrif pertaruhan sah ditetapkan mengikut kategori permainan.",
      "id": "Definisi taruhan valid ditentukan per kategori game.",
      "vi": "Định nghĩa cược hợp lệ được quy định theo từng danh mục trò chơi."
    },
    "取消、退款之注單不計入。": {
      "zh-Hans": "取消、退款之注单不计入。",
      "en": "Cancelled and refunded bets do not count.",
      "fil": "Hindi kasama ang mga kinansela at ni-refund na taya.",
      "th": "ไม่นับรวมบิลเดิมพันที่ถูกยกเลิกหรือคืนเงิน",
      "ms": "Pertaruhan yang dibatalkan dan dibayar balik tidak dikira.",
      "id": "Taruhan yang dibatalkan dan dikembalikan tidak dihitung.",
      "vi": "Không tính các vé cược bị hủy hoặc hoàn tiền."
    },
    "存款加碼": {
      "zh-Hans": "存款加码",
      "en": "Deposit bonus",
      "fil": "Deposit bonus",
      "th": "โบนัสเงินฝาก",
      "ms": "Bonus deposit",
      "id": "Bonus deposit",
      "vi": "Thưởng nạp tiền"
    },
    "指定時段內完成存款,依規則加碼。": {
      "zh-Hans": "指定时段内完成存款,依规则加码。",
      "en": "Deposit during the stated period to receive a bonus under the rules.",
      "fil": "Mag-deposit sa itinakdang oras para makatanggap ng bonus ayon sa tuntunin.",
      "th": "ฝากเงินในช่วงเวลาที่กำหนดเพื่อรับโบนัสตามกติกา",
      "ms": "Buat deposit dalam tempoh yang ditetapkan untuk menerima bonus mengikut peraturan.",
      "id": "Lakukan deposit pada periode yang ditentukan untuk mendapat bonus sesuai aturan.",
      "vi": "Nạp tiền trong khung giờ quy định để nhận thưởng thêm theo thể lệ."
    },
    "指定時段內完成存款": {
      "zh-Hans": "指定时段内完成存款",
      "en": "Deposit during the stated period",
      "fil": "Mag-deposit sa itinakdang oras",
      "th": "ฝากเงินในช่วงเวลาที่กำหนด",
      "ms": "Buat deposit dalam tempoh yang ditetapkan",
      "id": "Lakukan deposit pada periode yang ditentukan",
      "vi": "Nạp tiền trong khung giờ quy định"
    },
    "使用活動指定之支付渠道": {
      "zh-Hans": "使用活动指定之支付渠道",
      "en": "Use a payment channel named by the promotion",
      "fil": "Gumamit ng payment channel na itinakda ng promo",
      "th": "ใช้ช่องทางชำระเงินที่โปรโมชั่นกำหนด",
      "ms": "Gunakan saluran pembayaran yang ditetapkan oleh promosi",
      "id": "Gunakan saluran pembayaran yang ditentukan promo",
      "vi": "Dùng kênh thanh toán do khuyến mãi chỉ định"
    },
    "未同時參加互斥活動": {
      "zh-Hans": "未同时参加互斥活动",
      "en": "Not taking part in a mutually exclusive promotion",
      "fil": "Hindi kasali sa promong hindi puwedeng isabay",
      "th": "ไม่ได้เข้าร่วมโปรโมชั่นที่ใช้ร่วมกันไม่ได้ในเวลาเดียวกัน",
      "ms": "Tidak menyertai promosi yang saling eksklusif",
      "id": "Tidak sedang mengikuti promo yang saling eksklusif",
      "vi": "Không đồng thời tham gia khuyến mãi loại trừ lẫn nhau"
    },
    "進入錢包選擇支付渠道": {
      "zh-Hans": "进入钱包选择支付渠道",
      "en": "Open the wallet and choose a payment channel",
      "fil": "Buksan ang wallet at pumili ng payment channel",
      "th": "เข้าสู่กระเป๋าเงินแล้วเลือกช่องทางชำระเงิน",
      "ms": "Buka dompet dan pilih saluran pembayaran",
      "id": "Buka dompet dan pilih saluran pembayaran",
      "vi": "Vào ví và chọn kênh thanh toán"
    },
    "完成存款": {
      "zh-Hans": "完成存款",
      "en": "Complete the deposit",
      "fil": "Tapusin ang deposit",
      "th": "ฝากเงินให้เรียบร้อย",
      "ms": "Lengkapkan deposit",
      "id": "Selesaikan deposit",
      "vi": "Hoàn tất nạp tiền"
    },
    "系統依規則自動加碼": {
      "zh-Hans": "系统依规则自动加码",
      "en": "The system adds the bonus automatically under the rules",
      "fil": "Awtomatikong idaragdag ng system ang bonus ayon sa tuntunin",
      "th": "ระบบเพิ่มโบนัสให้อัตโนมัติตามกติกา",
      "ms": "Sistem menambah bonus secara automatik mengikut peraturan",
      "id": "Sistem menambahkan bonus otomatis sesuai aturan",
      "vi": "Hệ thống tự động cộng thưởng theo thể lệ"
    },
    "支付渠道可用性依市場與站台而定。": {
      "zh-Hans": "支付渠道可用性依市场与站点而定。",
      "en": "Payment channel availability depends on the market and the site.",
      "fil": "Nakadepende sa merkado at site ang available na payment channel.",
      "th": "ช่องทางชำระเงินที่ใช้ได้ขึ้นอยู่กับตลาดและเว็บไซต์",
      "ms": "Ketersediaan saluran pembayaran bergantung pada pasaran dan laman.",
      "id": "Ketersediaan saluran pembayaran bergantung pada pasar dan situs.",
      "vi": "Kênh thanh toán khả dụng tùy theo thị trường và trang."
    },
    "加碼之流水要求於活動頁公告。": {
      "zh-Hans": "加码之流水要求于活动页公告。",
      "en": "The turnover requirement for the bonus is published on the promotion page.",
      "fil": "Nakasaad sa page ng promo ang turnover requirement ng bonus.",
      "th": "เงื่อนไขเทิร์นโอเวอร์ของโบนัสประกาศไว้ในหน้าโปรโมชั่น",
      "ms": "Syarat pusing ganti bagi bonus diumumkan di halaman promosi.",
      "id": "Syarat turnover untuk bonus diumumkan di halaman promo.",
      "vi": "Yêu cầu doanh thu cược của khoản thưởng được công bố trên trang khuyến mãi."
    },
    "VIP 等級計畫": {
      "zh-Hans": "VIP 等级计划",
      "en": "VIP level program",
      "fil": "Programa ng VIP level",
      "th": "โปรแกรมระดับ VIP",
      "ms": "Program tahap VIP",
      "id": "Program level VIP",
      "vi": "Chương trình cấp VIP"
    },
    "累積達標即可升級,享有對應權益。": {
      "zh-Hans": "累积达标即可升级,享有对应权益。",
      "en": "Reach the target to level up and enjoy the matching perks.",
      "fil": "Abutin ang target para mag-level up at matamasa ang katumbas na perks.",
      "th": "สะสมให้ถึงเป้าเพื่อเลื่อนระดับและรับสิทธิประโยชน์ตามระดับ",
      "ms": "Capai sasaran untuk naik tahap dan nikmati faedah yang sepadan.",
      "id": "Capai target untuk naik level dan nikmati keuntungan yang sesuai.",
      "vi": "Tích lũy đạt mốc để lên cấp và hưởng quyền lợi tương ứng."
    },
    "達成各等級之累積條件": {
      "zh-Hans": "达成各等级之累积条件",
      "en": "Meet the cumulative requirement of each level",
      "fil": "Abutin ang kabuuang kailangan ng bawat level",
      "th": "สะสมให้ถึงเงื่อนไขของแต่ละระดับ",
      "ms": "Penuhi syarat terkumpul bagi setiap tahap",
      "id": "Penuhi syarat akumulasi tiap level",
      "vi": "Đạt điều kiện tích lũy của từng cấp"
    },
    "累積有效投注": {
      "zh-Hans": "累积有效投注",
      "en": "Build up valid bets",
      "fil": "Mag-ipon ng valid na taya",
      "th": "สะสมยอดเดิมพันที่ใช้ได้",
      "ms": "Kumpul pertaruhan sah",
      "id": "Kumpulkan taruhan valid",
      "vi": "Tích lũy cược hợp lệ"
    },
    "達成等級門檻後自動升級": {
      "zh-Hans": "达成等级门槛后自动升级",
      "en": "Level up automatically once you reach the threshold",
      "fil": "Awtomatikong mag-level up kapag naabot ang threshold",
      "th": "เลื่อนระดับอัตโนมัติเมื่อถึงเกณฑ์",
      "ms": "Naik tahap secara automatik setelah mencapai ambang",
      "id": "Naik level otomatis setelah mencapai ambang",
      "vi": "Tự động lên cấp khi đạt ngưỡng"
    },
    "於「我的」查看專屬權益": {
      "zh-Hans": "于「我的」查看专属权益",
      "en": "See your exclusive perks under “Profile”",
      "fil": "Tingnan ang eksklusibong perks mo sa “Profile”",
      "th": "ดูสิทธิประโยชน์พิเศษได้ที่ “โปรไฟล์”",
      "ms": "Lihat faedah eksklusif anda di “Profil”",
      "id": "Lihat keuntungan eksklusif Anda di “Profil”",
      "vi": "Xem quyền lợi riêng tại “Hồ sơ”"
    },
    "等級保級與降級規則於 VIP 頁公告。": {
      "zh-Hans": "等级保级与降级规则于 VIP 页公告。",
      "en": "Level retention and downgrade rules are published on the VIP page.",
      "fil": "Nakasaad sa VIP page ang tuntunin sa pagpapanatili at pagbaba ng level.",
      "th": "กติกาการรักษาระดับและการลดระดับประกาศไว้ในหน้า VIP",
      "ms": "Peraturan pengekalan dan penurunan tahap diumumkan di halaman VIP.",
      "id": "Aturan mempertahankan dan penurunan level diumumkan di halaman VIP.",
      "vi": "Quy định giữ cấp và hạ cấp được công bố trên trang VIP."
    },
    "推薦好友": {
      "zh-Hans": "推荐好友",
      "en": "Refer a friend",
      "fil": "Mag-refer ng kaibigan",
      "th": "แนะนำเพื่อน",
      "ms": "Rujuk rakan",
      "id": "Ajak teman",
      "vi": "Giới thiệu bạn bè"
    },
    "好友完成註冊與驗證,雙方皆可獲得回饋。": {
      "zh-Hans": "好友完成注册与验证,双方皆可获得回馈。",
      "en": "When your friend signs up and gets verified, you both receive a reward.",
      "fil": "Kapag nag-sign up at na-verify ang kaibigan mo, pareho kayong makakatanggap ng reward.",
      "th": "เมื่อเพื่อนสมัครสมาชิกและยืนยันตัวตนเรียบร้อย ทั้งสองฝ่ายจะได้รับรางวัล",
      "ms": "Apabila rakan anda mendaftar dan disahkan, anda berdua menerima ganjaran.",
      "id": "Saat teman Anda mendaftar dan terverifikasi, Anda berdua mendapat hadiah.",
      "vi": "Khi bạn bè đăng ký và xác minh xong, cả hai đều nhận thưởng."
    },
    "取得專屬推薦連結": {
      "zh-Hans": "取得专属推荐链接",
      "en": "Get your personal referral link",
      "fil": "Kunin ang personal mong referral link",
      "th": "รับลิงก์แนะนำเฉพาะของคุณ",
      "ms": "Dapatkan pautan rujukan peribadi anda",
      "id": "Dapatkan tautan referral pribadi Anda",
      "vi": "Lấy liên kết giới thiệu riêng của bạn"
    },
    "好友透過連結註冊並完成驗證": {
      "zh-Hans": "好友通过链接注册并完成验证",
      "en": "Your friend signs up through the link and completes verification",
      "fil": "Mag-sign up ang kaibigan mo gamit ang link at tapusin ang verification",
      "th": "เพื่อนสมัครผ่านลิงก์และยืนยันตัวตนให้เรียบร้อย",
      "ms": "Rakan anda mendaftar melalui pautan dan melengkapkan pengesahan",
      "id": "Teman Anda mendaftar lewat tautan dan menyelesaikan verifikasi",
      "vi": "Bạn bè đăng ký qua liên kết và hoàn tất xác minh"
    },
    "於「我的」取得推薦連結": {
      "zh-Hans": "于「我的」取得推荐链接",
      "en": "Get your referral link under “Profile”",
      "fil": "Kunin ang referral link mo sa “Profile”",
      "th": "รับลิงก์แนะนำได้ที่ “โปรไฟล์”",
      "ms": "Dapatkan pautan rujukan di “Profil”",
      "id": "Dapatkan tautan referral di “Profil”",
      "vi": "Lấy liên kết giới thiệu tại “Hồ sơ”"
    },
    "分享給好友": {
      "zh-Hans": "分享给好友",
      "en": "Share it with friends",
      "fil": "I-share sa mga kaibigan",
      "th": "แชร์ให้เพื่อน",
      "ms": "Kongsi dengan rakan",
      "id": "Bagikan ke teman",
      "vi": "Chia sẻ cho bạn bè"
    },
    "好友完成註冊與驗證": {
      "zh-Hans": "好友完成注册与验证",
      "en": "Your friend completes sign-up and verification",
      "fil": "Tapusin ng kaibigan mo ang sign-up at verification",
      "th": "เพื่อนสมัครสมาชิกและยืนยันตัวตนเรียบร้อย",
      "ms": "Rakan anda melengkapkan pendaftaran dan pengesahan",
      "id": "Teman Anda menyelesaikan pendaftaran dan verifikasi",
      "vi": "Bạn bè hoàn tất đăng ký và xác minh"
    },
    "系統自動發放": {
      "zh-Hans": "系统自动发放",
      "en": "The system pays out automatically",
      "fil": "Awtomatikong magbibigay ang system",
      "th": "ระบบมอบรางวัลให้อัตโนมัติ",
      "ms": "Sistem mengagihkan secara automatik",
      "id": "Sistem membagikan secara otomatis",
      "vi": "Hệ thống tự động phát thưởng"
    },
    "禁止自我推薦或利用多帳號套取回饋。": {
      "zh-Hans": "禁止自我推荐或利用多账号套取回馈。",
      "en": "Self-referral and using multiple accounts to collect rewards are prohibited.",
      "fil": "Bawal ang pag-refer sa sarili o paggamit ng maraming account para makakuha ng reward.",
      "th": "ห้ามแนะนำตัวเองหรือใช้หลายบัญชีเพื่อรับรางวัล",
      "ms": "Rujukan diri sendiri atau penggunaan berbilang akaun untuk mendapatkan ganjaran adalah dilarang.",
      "id": "Dilarang mereferensikan diri sendiri atau memakai banyak akun untuk mengambil hadiah.",
      "vi": "Cấm tự giới thiệu hoặc dùng nhiều tài khoản để trục lợi phần thưởng."
    },
    "捕魚新手任務": {
      "zh-Hans": "捕鱼新手任务",
      "en": "Fishing beginner missions",
      "fil": "Mga misyon ng baguhan sa Fishing",
      "th": "ภารกิจมือใหม่ยิงปลา",
      "ms": "Misi pemula tembak ikan",
      "id": "Misi pemula tembak ikan",
      "vi": "Nhiệm vụ tân thủ bắn cá"
    },
    "完成指定任務,解鎖捕魚專屬獎勵。": {
      "zh-Hans": "完成指定任务,解锁捕鱼专属奖励。",
      "en": "Complete the listed missions to unlock fishing-only rewards.",
      "fil": "Tapusin ang mga itinakdang misyon para ma-unlock ang mga reward na para lang sa Fishing.",
      "th": "ทำภารกิจที่กำหนดให้สำเร็จเพื่อปลดล็อกรางวัลเฉพาะเกมยิงปลา",
      "ms": "Lengkapkan misi yang ditetapkan untuk membuka ganjaran khas tembak ikan.",
      "id": "Selesaikan misi yang ditentukan untuk membuka hadiah khusus tembak ikan.",
      "vi": "Hoàn thành nhiệm vụ chỉ định để mở khóa phần thưởng riêng cho bắn cá."
    },
    "進入捕魚分類遊玩": {
      "zh-Hans": "进入捕鱼分类游玩",
      "en": "Play in the Fishing category",
      "fil": "Maglaro sa kategoryang Fishing",
      "th": "เข้าเล่นในหมวดยิงปลา",
      "ms": "Bermain dalam kategori Tembak ikan",
      "id": "Bermain di kategori Tembak ikan",
      "vi": "Chơi trong danh mục Bắn cá"
    },
    "完成任務列表中的指定項目": {
      "zh-Hans": "完成任务列表中的指定项目",
      "en": "Complete the listed items in the mission list",
      "fil": "Tapusin ang mga itinakdang item sa listahan ng misyon",
      "th": "ทำรายการที่กำหนดในรายการภารกิจให้สำเร็จ",
      "ms": "Lengkapkan item yang ditetapkan dalam senarai misi",
      "id": "Selesaikan item yang ditentukan di daftar misi",
      "vi": "Hoàn thành các mục chỉ định trong danh sách nhiệm vụ"
    },
    "進入捕魚分類": {
      "zh-Hans": "进入捕鱼分类",
      "en": "Open the Fishing category",
      "fil": "Buksan ang kategoryang Fishing",
      "th": "เข้าหมวดยิงปลา",
      "ms": "Buka kategori Tembak ikan",
      "id": "Buka kategori Tembak ikan",
      "vi": "Vào danh mục Bắn cá"
    },
    "開啟任務列表": {
      "zh-Hans": "开启任务列表",
      "en": "Open the mission list",
      "fil": "Buksan ang listahan ng misyon",
      "th": "เปิดรายการภารกิจ",
      "ms": "Buka senarai misi",
      "id": "Buka daftar misi",
      "vi": "Mở danh sách nhiệm vụ"
    },
    "依序完成任務": {
      "zh-Hans": "依序完成任务",
      "en": "Complete the missions in order",
      "fil": "Tapusin ang mga misyon nang sunod-sunod",
      "th": "ทำภารกิจให้สำเร็จตามลำดับ",
      "ms": "Lengkapkan misi mengikut urutan",
      "id": "Selesaikan misi secara berurutan",
      "vi": "Hoàn thành nhiệm vụ theo thứ tự"
    },
    "任務內容每週更新。": {
      "zh-Hans": "任务内容每周更新。",
      "en": "Missions are refreshed every week.",
      "fil": "Nagbabago ang mga misyon kada linggo.",
      "th": "ภารกิจอัปเดตทุกสัปดาห์",
      "ms": "Misi dikemas kini setiap minggu.",
      "id": "Misi diperbarui setiap minggu.",
      "vi": "Nội dung nhiệm vụ được cập nhật hàng tuần."
    },
    "每月存款回饋": {
      "zh-Hans": "每月存款回馈",
      "en": "Monthly deposit rebate",
      "fil": "Buwanang deposit rebate",
      "th": "เงินคืนยอดฝากรายเดือน",
      "ms": "Rebat deposit bulanan",
      "id": "Rebate deposit bulanan",
      "vi": "Hoàn trả nạp tiền hàng tháng"
    },
    "當月累積存款達標,次月初依階梯發放回饋。": {
      "zh-Hans": "当月累积存款达标,次月初依阶梯发放回馈。",
      "en": "Reach the monthly deposit target and receive a tiered rebate early the following month.",
      "fil": "Abutin ang target na deposit sa buwan at tumanggap ng rebate ayon sa tier sa simula ng susunod na buwan.",
      "th": "ฝากสะสมถึงเป้าในเดือนนั้น แล้วรับเงินคืนตามขั้นในต้นเดือนถัดไป",
      "ms": "Capai sasaran deposit bulanan dan terima rebat berperingkat pada awal bulan berikutnya.",
      "id": "Capai target deposit bulanan dan terima rebate berjenjang di awal bulan berikutnya.",
      "vi": "Tổng nạp trong tháng đạt mốc, đầu tháng sau nhận hoàn trả theo bậc."
    },
    "當月累積存款達到指定金額": {
      "zh-Hans": "当月累积存款达到指定金额",
      "en": "Total deposits for the month reach the stated amount",
      "fil": "Umabot sa itinakdang halaga ang kabuuang deposit sa buwan",
      "th": "ยอดฝากสะสมในเดือนถึงจำนวนที่กำหนด",
      "ms": "Jumlah deposit bulan tersebut mencapai amaun yang ditetapkan",
      "id": "Total deposit bulan tersebut mencapai jumlah yang ditentukan",
      "vi": "Tổng nạp trong tháng đạt số tiền quy định"
    },
    "於當月內完成存款": {
      "zh-Hans": "于当月内完成存款",
      "en": "Deposit within the month",
      "fil": "Mag-deposit sa loob ng buwan",
      "th": "ฝากเงินภายในเดือนนั้น",
      "ms": "Buat deposit dalam bulan tersebut",
      "id": "Lakukan deposit dalam bulan tersebut",
      "vi": "Nạp tiền trong tháng"
    },
    "月底 23:59 截止統計": {
      "zh-Hans": "月底 23:59 截止统计",
      "en": "Counting closes at 23:59 on the last day of the month",
      "fil": "Magsasara ang bilangan sa 23:59 ng huling araw ng buwan",
      "th": "ปิดรอบการนับวันสิ้นเดือน เวลา 23:59 น.",
      "ms": "Kiraan ditutup pada 23:59 hari terakhir bulan",
      "id": "Penghitungan ditutup pukul 23:59 di akhir bulan",
      "vi": "Chốt số liệu lúc 23:59 ngày cuối tháng"
    },
    "次月 1 日系統自動發放並通知": {
      "zh-Hans": "次月 1 日系统自动发放并通知",
      "en": "The system pays out automatically on the 1st of the following month and notifies you",
      "fil": "Awtomatikong magbibigay ang system sa unang araw ng susunod na buwan at aabisuhan ka",
      "th": "ระบบมอบให้อัตโนมัติในวันที่ 1 ของเดือนถัดไปและแจ้งเตือนให้ทราบ",
      "ms": "Sistem mengagihkan secara automatik pada 1 hari bulan berikutnya dan memaklumkan anda",
      "id": "Sistem membagikan otomatis pada tanggal 1 bulan berikutnya dan memberi tahu Anda",
      "vi": "Hệ thống tự động phát thưởng vào ngày 1 tháng sau và gửi thông báo"
    },
    "存款金額以實際入帳為準,退回與沖正不計入。": {
      "zh-Hans": "存款金额以实际到账为准,退回与冲正不计入。",
      "en": "Deposits count by the amount actually credited; returns and reversals do not count.",
      "fil": "Ang bibilangin ay ang halagang aktuwal na pumasok; hindi kasama ang mga ibinalik at ni-reverse.",
      "th": "ยอดฝากนับตามจำนวนที่เข้าบัญชีจริง ไม่นับรายการคืนเงินและรายการกลับรายการ",
      "ms": "Deposit dikira mengikut amaun yang sebenarnya dikreditkan; pulangan dan pembalikan tidak dikira.",
      "id": "Deposit dihitung dari jumlah yang benar-benar masuk; pengembalian dan pembalikan tidak dihitung.",
      "vi": "Số tiền nạp tính theo số thực nhận; khoản trả lại và đảo giao dịch không được tính."
    },
    "回饋之流水要求於活動頁公告。": {
      "zh-Hans": "回馈之流水要求于活动页公告。",
      "en": "The turnover requirement for the rebate is published on the promotion page.",
      "fil": "Nakasaad sa page ng promo ang turnover requirement ng rebate.",
      "th": "เงื่อนไขเทิร์นโอเวอร์ของเงินคืนประกาศไว้ในหน้าโปรโมชั่น",
      "ms": "Syarat pusing ganti bagi rebat diumumkan di halaman promosi.",
      "id": "Syarat turnover untuk rebate diumumkan di halaman promo.",
      "vi": "Yêu cầu doanh thu cược của khoản hoàn trả được công bố trên trang khuyến mãi."
    },
    "VIP 存款加碼": {
      "zh-Hans": "VIP 存款加码",
      "en": "VIP deposit bonus",
      "fil": "VIP deposit bonus",
      "th": "โบนัสเงินฝาก VIP",
      "ms": "Bonus deposit VIP",
      "id": "Bonus deposit VIP",
      "vi": "Thưởng nạp tiền VIP"
    },
    "VIP 會員專屬,指定時段存款享更高比例加碼。": {
      "zh-Hans": "VIP 会员专属,指定时段存款享更高比例加码。",
      "en": "For VIP members only: deposit during the stated period for a higher bonus rate.",
      "fil": "Para lang sa mga VIP na miyembro: mag-deposit sa itinakdang oras para sa mas mataas na bonus rate.",
      "th": "เฉพาะสมาชิก VIP ฝากเงินในช่วงเวลาที่กำหนดเพื่อรับโบนัสในอัตราที่สูงขึ้น",
      "ms": "Khas untuk ahli VIP: buat deposit dalam tempoh yang ditetapkan untuk kadar bonus yang lebih tinggi.",
      "id": "Khusus member VIP: lakukan deposit pada periode yang ditentukan untuk persentase bonus lebih tinggi.",
      "vi": "Dành riêng cho thành viên VIP: nạp tiền trong khung giờ quy định để hưởng tỷ lệ thưởng cao hơn."
    },
    "會員 VIP 等級達到活動要求": {
      "zh-Hans": "会员 VIP 等级达到活动要求",
      "en": "Your VIP level meets the promotion requirement",
      "fil": "Naaabot ng VIP level mo ang kailangan ng promo",
      "th": "ระดับ VIP ของคุณถึงเกณฑ์ที่โปรโมชั่นกำหนด",
      "ms": "Tahap VIP anda memenuhi syarat promosi",
      "id": "Level VIP Anda memenuhi syarat promo",
      "vi": "Cấp VIP của bạn đạt yêu cầu của khuyến mãi"
    },
    "確認目前 VIP 等級": {
      "zh-Hans": "确认目前 VIP 等级",
      "en": "Check your current VIP level",
      "fil": "Tingnan ang kasalukuyan mong VIP level",
      "th": "ตรวจสอบระดับ VIP ปัจจุบัน",
      "ms": "Semak tahap VIP semasa anda",
      "id": "Periksa level VIP Anda saat ini",
      "vi": "Kiểm tra cấp VIP hiện tại"
    },
    "進入錢包選擇支付渠道並完成存款": {
      "zh-Hans": "进入钱包选择支付渠道并完成存款",
      "en": "Open the wallet, choose a payment channel and complete the deposit",
      "fil": "Buksan ang wallet, pumili ng payment channel at tapusin ang deposit",
      "th": "เข้าสู่กระเป๋าเงิน เลือกช่องทางชำระเงิน แล้วฝากเงินให้เรียบร้อย",
      "ms": "Buka dompet, pilih saluran pembayaran dan lengkapkan deposit",
      "id": "Buka dompet, pilih saluran pembayaran, lalu selesaikan deposit",
      "vi": "Vào ví, chọn kênh thanh toán và hoàn tất nạp tiền"
    },
    "系統依 VIP 等級自動加碼": {
      "zh-Hans": "系统依 VIP 等级自动加码",
      "en": "The system adds the bonus automatically based on your VIP level",
      "fil": "Awtomatikong idaragdag ng system ang bonus ayon sa VIP level mo",
      "th": "ระบบเพิ่มโบนัสให้อัตโนมัติตามระดับ VIP",
      "ms": "Sistem menambah bonus secara automatik mengikut tahap VIP anda",
      "id": "Sistem menambahkan bonus otomatis sesuai level VIP Anda",
      "vi": "Hệ thống tự động cộng thưởng theo cấp VIP"
    },
    "加碼比例依活動頁公告為準。": {
      "zh-Hans": "加码比例依活动页公告为准。",
      "en": "The bonus rate is as published on the promotion page.",
      "fil": "Ang bonus rate ay ayon sa nakasaad sa page ng promo.",
      "th": "อัตราโบนัสเป็นไปตามที่ประกาศในหน้าโปรโมชั่น",
      "ms": "Kadar bonus adalah seperti yang diumumkan di halaman promosi.",
      "id": "Persentase bonus mengikuti pengumuman di halaman promo.",
      "vi": "Tỷ lệ thưởng theo công bố trên trang khuyến mãi."
    },
    "不得與其他存款活動重複領取。": {
      "zh-Hans": "不得与其他存款活动重复领取。",
      "en": "Cannot be combined with other deposit promotions.",
      "fil": "Hindi puwedeng isabay sa ibang deposit promo.",
      "th": "ไม่สามารถรับซ้ำกับโปรโมชั่นฝากเงินอื่นได้",
      "ms": "Tidak boleh digabungkan dengan promosi deposit lain.",
      "id": "Tidak dapat digabung dengan promo deposit lain.",
      "vi": "Không được nhận đồng thời với khuyến mãi nạp tiền khác."
    },
    "VIP 高額投注回饋": {
      "zh-Hans": "VIP 高额投注回馈",
      "en": "VIP high-roller rebate",
      "fil": "VIP high-roller rebate",
      "th": "เงินคืนยอดเดิมพันสูง VIP",
      "ms": "Rebat pertaruhan tinggi VIP",
      "id": "Rebate taruhan besar VIP",
      "vi": "Hoàn trả cược lớn VIP"
    },
    "高等級會員專屬,當月有效投注達標可獲回饋。": {
      "zh-Hans": "高等级会员专属,当月有效投注达标可获回馈。",
      "en": "For high-level members only: reach the valid bet target for the month to receive a rebate.",
      "fil": "Para lang sa matataas na level: abutin ang target na valid na taya sa buwan para makatanggap ng rebate.",
      "th": "เฉพาะสมาชิกระดับสูง เมื่อยอดเดิมพันที่ใช้ได้ในเดือนถึงเป้าจะได้รับเงินคืน",
      "ms": "Khas untuk ahli tahap tinggi: capai sasaran pertaruhan sah bulanan untuk menerima rebat.",
      "id": "Khusus member level tinggi: capai target taruhan valid bulanan untuk menerima rebate.",
      "vi": "Dành riêng cho thành viên cấp cao: cược hợp lệ trong tháng đạt mốc sẽ nhận hoàn trả."
    },
    "當月有效投注達到指定金額": {
      "zh-Hans": "当月有效投注达到指定金额",
      "en": "Valid bets for the month reach the stated amount",
      "fil": "Umabot sa itinakdang halaga ang valid na taya sa buwan",
      "th": "ยอดเดิมพันที่ใช้ได้ในเดือนถึงจำนวนที่กำหนด",
      "ms": "Pertaruhan sah bulan tersebut mencapai amaun yang ditetapkan",
      "id": "Taruhan valid bulan tersebut mencapai jumlah yang ditentukan",
      "vi": "Cược hợp lệ trong tháng đạt số tiền quy định"
    },
    "於當月內正常遊玩": {
      "zh-Hans": "于当月内正常游玩",
      "en": "Play as usual during the month",
      "fil": "Maglaro gaya ng dati sa loob ng buwan",
      "th": "เล่นตามปกติภายในเดือนนั้น",
      "ms": "Bermain seperti biasa dalam bulan tersebut",
      "id": "Bermain seperti biasa dalam bulan tersebut",
      "vi": "Chơi như bình thường trong tháng"
    },
    "真人百家樂加碼": {
      "zh-Hans": "真人百家乐加码",
      "en": "Live baccarat bonus",
      "fil": "Live baccarat bonus",
      "th": "โบนัสบาคาร่าสด",
      "ms": "Bonus bakarat langsung",
      "id": "Bonus bakarat live",
      "vi": "Thưởng baccarat trực tiếp"
    },
    "真人百家樂指定牌桌投注,依有效投注獲得加碼。": {
      "zh-Hans": "真人百家乐指定牌桌投注,依有效投注获得加码。",
      "en": "Bet at selected live baccarat tables and earn a bonus based on your valid bets.",
      "fil": "Tumaya sa mga piling live baccarat na mesa at tumanggap ng bonus batay sa valid na taya mo.",
      "th": "เดิมพันที่โต๊ะบาคาร่าสดที่กำหนด รับโบนัสตามยอดเดิมพันที่ใช้ได้",
      "ms": "Bertaruh di meja bakarat langsung terpilih dan terima bonus berdasarkan pertaruhan sah anda.",
      "id": "Bertaruh di meja bakarat live terpilih dan dapatkan bonus berdasarkan taruhan valid Anda.",
      "vi": "Cược tại các bàn baccarat trực tiếp chỉ định, nhận thưởng theo cược hợp lệ."
    },
    "進入真人娛樂的百家樂牌桌": {
      "zh-Hans": "进入真人娱乐的百家乐牌桌",
      "en": "Join a baccarat table in Live",
      "fil": "Pumasok sa baccarat na mesa sa Live",
      "th": "เข้าโต๊ะบาคาร่าในคาสิโนสด",
      "ms": "Sertai meja bakarat dalam Langsung",
      "id": "Masuk ke meja bakarat di Live",
      "vi": "Vào bàn baccarat trong mục Trực tiếp"
    },
    "完成指定金額的有效投注": {
      "zh-Hans": "完成指定金额的有效投注",
      "en": "Place valid bets of the stated amount",
      "fil": "Magkaroon ng valid na taya sa itinakdang halaga",
      "th": "มียอดเดิมพันที่ใช้ได้ครบจำนวนที่กำหนด",
      "ms": "Buat pertaruhan sah sebanyak amaun yang ditetapkan",
      "id": "Lakukan taruhan valid sebesar jumlah yang ditentukan",
      "vi": "Có cược hợp lệ đủ số tiền quy định"
    },
    "進入娛樂城的真人分類": {
      "zh-Hans": "进入娱乐城的真人分类",
      "en": "Open the Live category in Casino",
      "fil": "Buksan ang kategoryang Live sa Casino",
      "th": "เข้าหมวดคาสิโนสดในคาสิโน",
      "ms": "Buka kategori Langsung dalam Kasino",
      "id": "Buka kategori Live di Kasino",
      "vi": "Vào danh mục Trực tiếp trong Casino"
    },
    "選擇百家樂牌桌並下注": {
      "zh-Hans": "选择百家乐牌桌并下注",
      "en": "Choose a baccarat table and place a bet",
      "fil": "Pumili ng baccarat na mesa at tumaya",
      "th": "เลือกโต๊ะบาคาร่าแล้ววางเดิมพัน",
      "ms": "Pilih meja bakarat dan buat pertaruhan",
      "id": "Pilih meja bakarat dan pasang taruhan",
      "vi": "Chọn bàn baccarat và đặt cược"
    },
    "活動結束後系統自動結算": {
      "zh-Hans": "活动结束后系统自动结算",
      "en": "The system settles automatically after the promotion ends",
      "fil": "Awtomatikong magse-settle ang system pagkatapos ng promo",
      "th": "ระบบสรุปผลอัตโนมัติหลังโปรโมชั่นสิ้นสุด",
      "ms": "Sistem menyelesaikan secara automatik selepas promosi tamat",
      "id": "Sistem menyelesaikan otomatis setelah promo berakhir",
      "vi": "Hệ thống tự động kết toán sau khi khuyến mãi kết thúc"
    },
    "對押、取消之注單不計入有效投注。": {
      "zh-Hans": "对押、取消之注单不计入有效投注。",
      "en": "Opposing bets and cancelled bets do not count as valid bets.",
      "fil": "Hindi kasama sa valid na taya ang magkasalungat na taya at mga kinanselang taya.",
      "th": "บิลเดิมพันฝั่งตรงข้ามกันและบิลที่ถูกยกเลิกไม่นับเป็นยอดเดิมพันที่ใช้ได้",
      "ms": "Pertaruhan bertentangan dan pertaruhan yang dibatalkan tidak dikira sebagai pertaruhan sah.",
      "id": "Taruhan berlawanan dan taruhan yang dibatalkan tidak dihitung sebagai taruhan valid.",
      "vi": "Vé cược đối ứng và vé bị hủy không được tính là cược hợp lệ."
    },
    "電子新遊戲體驗": {
      "zh-Hans": "电子新游戏体验",
      "en": "New slot game trial",
      "fil": "Subukan ang mga bagong slot game",
      "th": "ทดลองเล่นสล็อตเกมใหม่",
      "ms": "Cuba permainan slot baharu",
      "id": "Coba game slot baru",
      "vi": "Trải nghiệm slot mới"
    },
    "遊玩指定的電子新遊戲,完成任務即可領取獎勵。": {
      "zh-Hans": "游玩指定的电子新游戏,完成任务即可领取奖励。",
      "en": "Play the selected new slot games and complete the missions to claim rewards.",
      "fil": "Laruin ang mga piling bagong slot game at tapusin ang mga misyon para makuha ang reward.",
      "th": "เล่นสล็อตเกมใหม่ที่กำหนดและทำภารกิจให้สำเร็จเพื่อรับรางวัล",
      "ms": "Main permainan slot baharu terpilih dan lengkapkan misi untuk menuntut ganjaran.",
      "id": "Mainkan game slot baru terpilih dan selesaikan misi untuk mengklaim hadiah.",
      "vi": "Chơi các slot mới được chỉ định, hoàn thành nhiệm vụ để nhận thưởng."
    },
    "遊玩活動指定的電子新遊戲": {
      "zh-Hans": "游玩活动指定的电子新游戏",
      "en": "Play the new slot games named by the promotion",
      "fil": "Laruin ang mga bagong slot game na itinakda ng promo",
      "th": "เล่นสล็อตเกมใหม่ที่โปรโมชั่นกำหนด",
      "ms": "Main permainan slot baharu yang ditetapkan oleh promosi",
      "id": "Mainkan game slot baru yang ditentukan promo",
      "vi": "Chơi các slot mới do khuyến mãi chỉ định"
    },
    "完成任務列表中的指定轉數": {
      "zh-Hans": "完成任务列表中的指定转数",
      "en": "Complete the stated number of spins in the mission list",
      "fil": "Tapusin ang itinakdang bilang ng spin sa listahan ng misyon",
      "th": "หมุนให้ครบจำนวนรอบที่กำหนดในรายการภารกิจ",
      "ms": "Lengkapkan bilangan putaran yang ditetapkan dalam senarai misi",
      "id": "Selesaikan jumlah putaran yang ditentukan di daftar misi",
      "vi": "Hoàn thành số vòng quay chỉ định trong danh sách nhiệm vụ"
    },
    "進入娛樂城的電子分類": {
      "zh-Hans": "进入娱乐城的电子分类",
      "en": "Open the Slots category in Casino",
      "fil": "Buksan ang kategoryang Slots sa Casino",
      "th": "เข้าหมวดสล็อตในคาสิโน",
      "ms": "Buka kategori Slot dalam Kasino",
      "id": "Buka kategori Slot di Kasino",
      "vi": "Vào danh mục Slot trong Casino"
    },
    "選擇活動指定的新遊戲": {
      "zh-Hans": "选择活动指定的新游戏",
      "en": "Choose a new game named by the promotion",
      "fil": "Pumili ng bagong larong itinakda ng promo",
      "th": "เลือกเกมใหม่ที่โปรโมชั่นกำหนด",
      "ms": "Pilih permainan baharu yang ditetapkan oleh promosi",
      "id": "Pilih game baru yang ditentukan promo",
      "vi": "Chọn trò chơi mới do khuyến mãi chỉ định"
    },
    "累計達標轉數後系統自動發放": {
      "zh-Hans": "累计达标转数后系统自动发放",
      "en": "The system pays out automatically once you reach the spin target",
      "fil": "Awtomatikong magbibigay ang system kapag naabot ang target na bilang ng spin",
      "th": "ระบบมอบรางวัลอัตโนมัติเมื่อหมุนครบจำนวนรอบตามเป้า",
      "ms": "Sistem mengagihkan secara automatik setelah sasaran putaran dicapai",
      "id": "Sistem membagikan otomatis setelah target putaran tercapai",
      "vi": "Hệ thống tự động phát thưởng khi đủ số vòng quay"
    },
    "指定遊戲名單於活動頁公告。": {
      "zh-Hans": "指定游戏名单于活动页公告。",
      "en": "The list of selected games is published on the promotion page.",
      "fil": "Nakasaad sa page ng promo ang listahan ng mga piling laro.",
      "th": "รายชื่อเกมที่กำหนดประกาศไว้ในหน้าโปรโมชั่น",
      "ms": "Senarai permainan terpilih diumumkan di halaman promosi.",
      "id": "Daftar game terpilih diumumkan di halaman promo.",
      "vi": "Danh sách trò chơi chỉ định được công bố trên trang khuyến mãi."
    },
    "免費轉數與獎勵之投注不計入任務。": {
      "zh-Hans": "免费转数与奖励之投注不计入任务。",
      "en": "Free spins and bets made with rewards do not count toward the missions.",
      "fil": "Hindi kasama sa misyon ang mga free spin at tayang galing sa reward.",
      "th": "ฟรีสปินและการเดิมพันด้วยรางวัลไม่นับรวมในภารกิจ",
      "ms": "Putaran percuma dan pertaruhan menggunakan ganjaran tidak dikira dalam misi.",
      "id": "Putaran gratis dan taruhan dari hadiah tidak dihitung dalam misi.",
      "vi": "Vòng quay miễn phí và cược bằng phần thưởng không được tính vào nhiệm vụ."
    },
    "足球賽事回饋": {
      "zh-Hans": "足球赛事回馈",
      "en": "Football rebate",
      "fil": "Football rebate",
      "th": "เงินคืนฟุตบอล",
      "ms": "Rebat bola sepak",
      "id": "Rebate sepak bola",
      "vi": "Hoàn trả bóng đá"
    },
    "足球賽事累積有效投注,依階梯領取回饋。": {
      "zh-Hans": "足球赛事累积有效投注,依阶梯领取回馈。",
      "en": "Build up valid bets on football matches and claim a tiered rebate.",
      "fil": "Mag-ipon ng valid na taya sa mga laban sa football at kumuha ng rebate ayon sa tier.",
      "th": "สะสมยอดเดิมพันที่ใช้ได้ในการแข่งขันฟุตบอล แล้วรับเงินคืนตามขั้น",
      "ms": "Kumpul pertaruhan sah pada perlawanan bola sepak dan tuntut rebat berperingkat.",
      "id": "Kumpulkan taruhan valid pada pertandingan sepak bola dan klaim rebate berjenjang.",
      "vi": "Tích lũy cược hợp lệ ở các trận bóng đá, nhận hoàn trả theo bậc."
    },
    "投注足球賽事": {
      "zh-Hans": "投注足球赛事",
      "en": "Bet on football matches",
      "fil": "Tumaya sa mga laban sa football",
      "th": "เดิมพันการแข่งขันฟุตบอล",
      "ms": "Bertaruh pada perlawanan bola sepak",
      "id": "Bertaruh pada pertandingan sepak bola",
      "vi": "Cược các trận bóng đá"
    },
    "活動期間累積有效投注達標": {
      "zh-Hans": "活动期间累积有效投注达标",
      "en": "Reach the valid bet target during the promotion",
      "fil": "Abutin ang target na valid na taya habang may promo",
      "th": "ยอดเดิมพันที่ใช้ได้สะสมถึงเป้าในช่วงโปรโมชั่น",
      "ms": "Capai sasaran pertaruhan sah sepanjang tempoh promosi",
      "id": "Capai target taruhan valid selama periode promo",
      "vi": "Cược hợp lệ tích lũy đạt mốc trong thời gian khuyến mãi"
    },
    "進入體育並選擇足球賽事": {
      "zh-Hans": "进入体育并选择足球赛事",
      "en": "Open Sports and choose a football match",
      "fil": "Buksan ang Sports at pumili ng laban sa football",
      "th": "เข้าหมวดกีฬาแล้วเลือกการแข่งขันฟุตบอล",
      "ms": "Buka Sukan dan pilih perlawanan bola sepak",
      "id": "Buka Olahraga dan pilih pertandingan sepak bola",
      "vi": "Vào Thể thao và chọn trận bóng đá"
    },
    "完成投注": {
      "zh-Hans": "完成投注",
      "en": "Place your bet",
      "fil": "Tumaya",
      "th": "วางเดิมพันให้เรียบร้อย",
      "ms": "Buat pertaruhan",
      "id": "Pasang taruhan",
      "vi": "Hoàn tất đặt cược"
    },
    "活動結束後系統依階梯結算": {
      "zh-Hans": "活动结束后系统依阶梯结算",
      "en": "The system settles by tier after the promotion ends",
      "fil": "Magse-settle ang system ayon sa tier pagkatapos ng promo",
      "th": "ระบบสรุปผลตามขั้นหลังโปรโมชั่นสิ้นสุด",
      "ms": "Sistem menyelesaikan mengikut peringkat selepas promosi tamat",
      "id": "Sistem menyelesaikan sesuai jenjang setelah promo berakhir",
      "vi": "Hệ thống kết toán theo bậc sau khi khuyến mãi kết thúc"
    },
    "未完賽或取消之賽事不計入。": {
      "zh-Hans": "未完赛或取消之赛事不计入。",
      "en": "Unfinished or cancelled matches do not count.",
      "fil": "Hindi kasama ang mga laban na hindi natapos o kinansela.",
      "th": "ไม่นับการแข่งขันที่แข่งไม่จบหรือถูกยกเลิก",
      "ms": "Perlawanan yang tidak selesai atau dibatalkan tidak dikira.",
      "id": "Pertandingan yang tidak selesai atau dibatalkan tidak dihitung.",
      "vi": "Không tính các trận chưa kết thúc hoặc bị hủy."
    },
    "賠率過低之注單不計入有效投注。": {
      "zh-Hans": "赔率过低之注单不计入有效投注。",
      "en": "Bets at very low odds do not count as valid bets.",
      "fil": "Hindi kasama sa valid na taya ang mga tayang masyadong mababa ang odds.",
      "th": "บิลเดิมพันที่อัตราต่อรองต่ำเกินไปไม่นับเป็นยอดเดิมพันที่ใช้ได้",
      "ms": "Pertaruhan dengan odds terlalu rendah tidak dikira sebagai pertaruhan sah.",
      "id": "Taruhan dengan odds terlalu rendah tidak dihitung sebagai taruhan valid.",
      "vi": "Vé cược có tỷ lệ quá thấp không được tính là cược hợp lệ."
    },
    "籃球賽事回饋": {
      "zh-Hans": "篮球赛事回馈",
      "en": "Basketball rebate",
      "fil": "Basketball rebate",
      "th": "เงินคืนบาสเกตบอล",
      "ms": "Rebat bola keranjang",
      "id": "Rebate bola basket",
      "vi": "Hoàn trả bóng rổ"
    },
    "籃球賽事累積有效投注,依階梯領取回饋。": {
      "zh-Hans": "篮球赛事累积有效投注,依阶梯领取回馈。",
      "en": "Build up valid bets on basketball matches and claim a tiered rebate.",
      "fil": "Mag-ipon ng valid na taya sa mga laban sa basketball at kumuha ng rebate ayon sa tier.",
      "th": "สะสมยอดเดิมพันที่ใช้ได้ในการแข่งขันบาสเกตบอล แล้วรับเงินคืนตามขั้น",
      "ms": "Kumpul pertaruhan sah pada perlawanan bola keranjang dan tuntut rebat berperingkat.",
      "id": "Kumpulkan taruhan valid pada pertandingan bola basket dan klaim rebate berjenjang.",
      "vi": "Tích lũy cược hợp lệ ở các trận bóng rổ, nhận hoàn trả theo bậc."
    },
    "投注籃球賽事": {
      "zh-Hans": "投注篮球赛事",
      "en": "Bet on basketball matches",
      "fil": "Tumaya sa mga laban sa basketball",
      "th": "เดิมพันการแข่งขันบาสเกตบอล",
      "ms": "Bertaruh pada perlawanan bola keranjang",
      "id": "Bertaruh pada pertandingan bola basket",
      "vi": "Cược các trận bóng rổ"
    },
    "進入體育並選擇籃球賽事": {
      "zh-Hans": "进入体育并选择篮球赛事",
      "en": "Open Sports and choose a basketball match",
      "fil": "Buksan ang Sports at pumili ng laban sa basketball",
      "th": "เข้าหมวดกีฬาแล้วเลือกการแข่งขันบาสเกตบอล",
      "ms": "Buka Sukan dan pilih perlawanan bola keranjang",
      "id": "Buka Olahraga dan pilih pertandingan bola basket",
      "vi": "Vào Thể thao và chọn trận bóng rổ"
    },
    "電競首投回饋": {
      "zh-Hans": "电竞首投回馈",
      "en": "Esports first-bet rebate",
      "fil": "Rebate sa unang taya sa esports",
      "th": "เงินคืนเดิมพันอีสปอร์ตครั้งแรก",
      "ms": "Rebat pertaruhan pertama e-sukan",
      "id": "Rebate taruhan pertama esports",
      "vi": "Hoàn trả cược esports đầu tiên"
    },
    "首次投注電競賽事,依投注金額獲得回饋。": {
      "zh-Hans": "首次投注电竞赛事,依投注金额获得回馈。",
      "en": "Place your first esports bet and get a rebate based on the bet amount.",
      "fil": "Tumaya sa esports sa unang pagkakataon at tumanggap ng rebate batay sa halaga ng taya.",
      "th": "เดิมพันอีสปอร์ตเป็นครั้งแรก รับเงินคืนตามจำนวนเดิมพัน",
      "ms": "Buat pertaruhan e-sukan pertama anda dan terima rebat berdasarkan amaun pertaruhan.",
      "id": "Pasang taruhan esports pertama Anda dan dapatkan rebate berdasarkan jumlah taruhan.",
      "vi": "Lần đầu cược esports, nhận hoàn trả theo số tiền cược."
    },
    "首次投注電競賽事": {
      "zh-Hans": "首次投注电竞赛事",
      "en": "Place your first bet on an esports event",
      "fil": "Tumaya sa esports event sa unang pagkakataon",
      "th": "เดิมพันการแข่งขันอีสปอร์ตเป็นครั้งแรก",
      "ms": "Buat pertaruhan pertama pada acara e-sukan",
      "id": "Pasang taruhan pertama pada ajang esports",
      "vi": "Lần đầu cược một giải esports"
    },
    "進入體育並選擇電競賽事": {
      "zh-Hans": "进入体育并选择电竞赛事",
      "en": "Open Sports and choose an esports event",
      "fil": "Buksan ang Sports at pumili ng esports event",
      "th": "เข้าหมวดกีฬาแล้วเลือกการแข่งขันอีสปอร์ต",
      "ms": "Buka Sukan dan pilih acara e-sukan",
      "id": "Buka Olahraga dan pilih ajang esports",
      "vi": "Vào Thể thao và chọn giải esports"
    },
    "完成首筆投注": {
      "zh-Hans": "完成首笔投注",
      "en": "Place your first bet",
      "fil": "Gawin ang unang taya",
      "th": "วางเดิมพันครั้งแรกให้เรียบร้อย",
      "ms": "Buat pertaruhan pertama",
      "id": "Pasang taruhan pertama",
      "vi": "Hoàn tất vé cược đầu tiên"
    },
    "賽事結算後系統自動發放": {
      "zh-Hans": "赛事结算后系统自动发放",
      "en": "The system pays out automatically after the event is settled",
      "fil": "Awtomatikong magbibigay ang system pagkatapos ma-settle ang event",
      "th": "ระบบมอบให้อัตโนมัติหลังสรุปผลการแข่งขัน",
      "ms": "Sistem mengagihkan secara automatik selepas acara diselesaikan",
      "id": "Sistem membagikan otomatis setelah ajang diselesaikan",
      "vi": "Hệ thống tự động phát thưởng sau khi trận đấu được kết toán"
    },
    "每位會員限領一次。": {
      "zh-Hans": "每位会员限领一次。",
      "en": "Limited to one claim per member.",
      "fil": "Isang beses lang puwedeng kunin ng bawat miyembro.",
      "th": "สมาชิกแต่ละท่านรับได้ 1 ครั้ง",
      "ms": "Terhad kepada satu tuntutan bagi setiap ahli.",
      "id": "Terbatas satu kali klaim per member.",
      "vi": "Mỗi thành viên chỉ được nhận một lần."
    },
    "足球賽事": {
      "zh-Hans": "足球赛事",
      "en": "Football matches",
      "fil": "Football matches",
      "th": "Football matches",
      "ms": "Football matches",
      "id": "Football matches",
      "vi": "Football matches"
    },
    "籃球賽事": {
      "zh-Hans": "篮球赛事",
      "en": "Basketball matches",
      "fil": "Basketball matches",
      "th": "Basketball matches",
      "ms": "Basketball matches",
      "id": "Basketball matches",
      "vi": "Basketball matches"
    },
    "網球賽事": {
      "zh-Hans": "网球赛事",
      "en": "Tennis matches",
      "fil": "Tennis matches",
      "th": "Tennis matches",
      "ms": "Tennis matches",
      "id": "Tennis matches",
      "vi": "Tennis matches"
    },
    "虛擬賽馬": {
      "zh-Hans": "虚拟赛马",
      "en": "Virtual horse racing",
      "fil": "Virtual horse racing",
      "th": "Virtual horse racing",
      "ms": "Virtual horse racing",
      "id": "Virtual horse racing",
      "vi": "Virtual horse racing"
    },
    "戰略競技": {
      "zh-Hans": "战略竞技",
      "en": "Strategy arena",
      "fil": "Strategy arena",
      "th": "Strategy arena",
      "ms": "Strategy arena",
      "id": "Strategy arena",
      "vi": "Strategy arena"
    },
    "射擊競技": {
      "zh-Hans": "射击竞技",
      "en": "Shooter arena",
      "fil": "Shooter arena",
      "th": "Shooter arena",
      "ms": "Shooter arena",
      "id": "Shooter arena",
      "vi": "Shooter arena"
    },
    "對戰競技": {
      "zh-Hans": "对战竞技",
      "en": "Fighting arena",
      "fil": "Fighting arena",
      "th": "Fighting arena",
      "ms": "Fighting arena",
      "id": "Fighting arena",
      "vi": "Fighting arena"
    },
    "示範會員": {
      "zh-Hans": "示范会员",
      "en": "Demo member",
      "fil": "Demo na miyembro",
      "th": "สมาชิกตัวอย่าง",
      "ms": "Ahli demo",
      "id": "Member demo",
      "vi": "Thành viên mẫu"
    },
    "銀行轉帳": {
      "zh-Hans": "银行转账",
      "en": "Bank transfer",
      "fil": "Bank transfer",
      "th": "โอนผ่านธนาคาร",
      "ms": "Pindahan bank",
      "id": "Transfer bank",
      "vi": "Chuyển khoản ngân hàng"
    },
    "QR 支付": {
      "zh-Hans": "QR 支付",
      "en": "QR payment",
      "fil": "QR payment",
      "th": "ชำระด้วย QR",
      "ms": "Pembayaran QR",
      "id": "Pembayaran QR",
      "vi": "Thanh toán QR"
    },
    "層數與比例由站台設定,依當地法規可能不同": {
      "zh-Hans": "层数与比例由站点设置,依当地法规可能不同",
      "en": "Tiers and rates are set by the site and may vary under local law",
      "fil": "Itinatakda ng site ang bilang ng tier at porsyento, at maaaring mag-iba ayon sa lokal na batas",
      "th": "จำนวนชั้นและอัตราส่วนกำหนดโดยเว็บไซต์ และอาจแตกต่างกันตามกฎหมายท้องถิ่น",
      "ms": "Bilangan peringkat dan kadar ditetapkan oleh laman dan mungkin berbeza mengikut undang-undang tempatan",
      "id": "Jumlah tingkat dan persentase ditetapkan oleh situs dan dapat berbeda menurut hukum setempat",
      "vi": "Số tầng và tỷ lệ do trang thiết lập, có thể khác nhau theo pháp luật địa phương"
    },
    "真金錢包": {
      "zh-Hans": "真金钱包",
      "en": "real-money wallet",
      "fil": "real-money wallet",
      "th": "กระเป๋าเงินจริง",
      "ms": "dompet wang sebenar",
      "id": "dompet uang asli",
      "vi": "ví tiền thật"
    },
    "導覽改版": {
      "zh-Hans": "导航改版",
      "en": "Navigation update",
      "fil": "Bagong navigation",
      "th": "ปรับปรุงเมนูนำทาง",
      "ms": "Kemas kini navigasi",
      "id": "Pembaruan navigasi",
      "vi": "Cập nhật điều hướng"
    },
    "側導航新增遊戲大類入口、供應商與最新消息。": {
      "zh-Hans": "侧导航新增游戏大类入口、供应商与最新消息。",
      "en": "The side navigation now has game category shortcuts, Providers and News.",
      "fil": "May mga shortcut na ng kategorya ng laro, Mga Provider at Balita sa side navigation.",
      "th": "เมนูด้านข้างเพิ่มทางลัดหมวดหมู่เกม ผู้ให้บริการ และข่าวสาร",
      "ms": "Navigasi sisi kini mempunyai pintasan kategori permainan, Pembekal dan Berita.",
      "id": "Navigasi samping kini memiliki pintasan kategori game, Provider, dan Berita.",
      "vi": "Thanh điều hướng bên có thêm lối tắt danh mục trò chơi, Nhà cung cấp và Tin tức."
    },
    "彩票與小遊戲上線": {
      "zh-Hans": "彩票与小游戏上线",
      "en": "Lottery and Mini games are live",
      "fil": "Live na ang Lotto at Mini games",
      "th": "หวยและมินิเกมเปิดให้บริการแล้ว",
      "ms": "Loteri dan Permainan mini kini tersedia",
      "id": "Lotre dan Mini game sudah hadir",
      "vi": "Xổ số và Mini game đã ra mắt"
    },
    "新增彩票、小遊戲兩個大類,共 8 款遊戲。": {
      "zh-Hans": "新增彩票、小游戏两个大类,共 8 款游戏。",
      "en": "Two new categories, Lottery and Mini games, with 8 games in total.",
      "fil": "Dalawang bagong kategorya, Lotto at Mini games, na may kabuuang 8 laro.",
      "th": "เพิ่ม 2 หมวดหมู่ใหม่ คือหวยและมินิเกม รวม 8 เกม",
      "ms": "Dua kategori baharu, Loteri dan Permainan mini, dengan 8 permainan kesemuanya.",
      "id": "Dua kategori baru, Lotre dan Mini game, dengan total 8 game.",
      "vi": "Thêm hai danh mục Xổ số và Mini game, tổng cộng 8 trò chơi."
    },
    "VIP 俱樂部開放": {
      "zh-Hans": "VIP 俱乐部开放",
      "en": "VIP Club is open",
      "fil": "Bukas na ang VIP Club",
      "th": "VIP คลับเปิดให้บริการแล้ว",
      "ms": "Kelab VIP kini dibuka",
      "id": "Klub VIP sudah dibuka",
      "vi": "Câu lạc bộ VIP đã mở"
    },
    "VIP0~VIP9 等級與獎勵上線,前往 VIP 俱樂部查看。": {
      "zh-Hans": "VIP0~VIP9 等级与奖励上线,前往 VIP 俱乐部查看。",
      "en": "Levels VIP0 to VIP9 and their rewards are live. See them in VIP Club.",
      "fil": "Live na ang mga level na VIP0 hanggang VIP9 at ang mga reward nito. Tingnan sa VIP Club.",
      "th": "ระดับ VIP0 ถึง VIP9 และรางวัลเปิดให้บริการแล้ว ดูได้ที่ VIP คลับ",
      "ms": "Tahap VIP0 hingga VIP9 dan ganjarannya kini tersedia. Lihat di Kelab VIP.",
      "id": "Level VIP0 hingga VIP9 beserta hadiahnya sudah hadir. Lihat di Klub VIP.",
      "vi": "Các cấp VIP0 đến VIP9 và phần thưởng đã ra mắt. Xem tại Câu lạc bộ VIP."
    },
    "系統維護公告": {
      "zh-Hans": "系统维护公告",
      "en": "System maintenance notice",
      "fil": "Abiso sa maintenance ng system",
      "th": "ประกาศปิดปรับปรุงระบบ",
      "ms": "Notis penyelenggaraan sistem",
      "id": "Pemberitahuan pemeliharaan sistem",
      "vi": "Thông báo bảo trì hệ thống"
    },
    "11/12 02:00–04:00 例行維護,期間部分遊戲暫停。": {
      "zh-Hans": "11/12 02:00–04:00 例行维护,期间部分游戏暂停。",
      "en": "Routine maintenance on 11/12, 02:00–04:00. Some games will be paused during this time.",
      "fil": "Regular na maintenance sa 11/12, 02:00–04:00. May ilang larong pansamantalang ihihinto sa panahong ito.",
      "th": "ปิดปรับปรุงตามรอบ 11/12 เวลา 02:00–04:00 น. บางเกมจะหยุดให้บริการชั่วคราวในช่วงดังกล่าว",
      "ms": "Penyelenggaraan berkala pada 11/12, 02:00–04:00. Sesetengah permainan dihentikan sementara dalam tempoh ini.",
      "id": "Pemeliharaan rutin pada 11/12, 02:00–04:00. Sebagian game dihentikan sementara selama periode ini.",
      "vi": "Bảo trì định kỳ ngày 11/12, 02:00–04:00. Một số trò chơi tạm ngừng trong thời gian này."
    },
    "新遊戲上架": {
      "zh-Hans": "新游戏上架",
      "en": "New games added",
      "fil": "May mga bagong laro",
      "th": "เกมใหม่เข้าแล้ว",
      "ms": "Permainan baharu ditambah",
      "id": "Game baru ditambahkan",
      "vi": "Trò chơi mới lên kệ"
    },
    "本週新增 7 款遊戲,歡迎體驗。": {
      "zh-Hans": "本周新增 7 款游戏,欢迎体验。",
      "en": "7 new games this week. Come and try them.",
      "fil": "7 bagong laro ngayong linggo. Subukan na.",
      "th": "สัปดาห์นี้เพิ่ม 7 เกมใหม่ เชิญลองเล่นได้เลย",
      "ms": "7 permainan baharu minggu ini. Jom cuba.",
      "id": "7 game baru minggu ini. Yuk dicoba.",
      "vi": "Tuần này thêm 7 trò chơi mới, mời bạn trải nghiệm."
    },
    "每週回饋已結算": {
      "zh-Hans": "每周回馈已结算",
      "en": "Weekly rebate settled",
      "fil": "Na-settle na ang lingguhang rebate",
      "th": "สรุปผลเงินคืนรายสัปดาห์แล้ว",
      "ms": "Rebat mingguan telah diselesaikan",
      "id": "Rebate mingguan sudah diselesaikan",
      "vi": "Hoàn trả hàng tuần đã kết toán"
    },
    "請至活動中心查看結果。": {
      "zh-Hans": "请至活动中心查看结果。",
      "en": "See the result in Promotions.",
      "fil": "Tingnan ang resulta sa Mga Promo.",
      "th": "ดูผลได้ที่ศูนย์โปรโมชั่น",
      "ms": "Lihat keputusan di Pusat promosi.",
      "id": "Lihat hasilnya di Pusat promo.",
      "vi": "Xem kết quả tại Trung tâm khuyến mãi."
    },
    "存款已到帳": {
      "zh-Hans": "存款已到账",
      "en": "Deposit credited",
      "fil": "Pumasok na ang deposit",
      "th": "เงินฝากเข้าบัญชีแล้ว",
      "ms": "Deposit telah dikreditkan",
      "id": "Deposit sudah masuk",
      "vi": "Tiền nạp đã vào tài khoản"
    },
    "你的存款已入帳。": {
      "zh-Hans": "你的存款已到账。",
      "en": "Your deposit has been credited.",
      "fil": "Pumasok na ang deposit mo.",
      "th": "เงินฝากของคุณเข้าบัญชีแล้ว",
      "ms": "Deposit anda telah dikreditkan.",
      "id": "Deposit Anda sudah masuk.",
      "vi": "Khoản nạp của bạn đã được ghi có."
    },
    "新裝置登入提醒": {
      "zh-Hans": "新设备登录提醒",
      "en": "New device login alert",
      "fil": "Abiso: pag-log in sa bagong device",
      "th": "แจ้งเตือนการเข้าสู่ระบบจากอุปกรณ์ใหม่",
      "ms": "Amaran log masuk peranti baharu",
      "id": "Peringatan login perangkat baru",
      "vi": "Cảnh báo đăng nhập từ thiết bị mới"
    },
    "偵測到新裝置登入,若非本人請修改密碼。": {
      "zh-Hans": "检测到新设备登录,若非本人请修改密码。",
      "en": "A login from a new device was detected. If this was not you, change your password.",
      "fil": "May na-detect na pag-log in mula sa bagong device. Kung hindi ikaw ito, palitan ang password mo.",
      "th": "ตรวจพบการเข้าสู่ระบบจากอุปกรณ์ใหม่ หากไม่ใช่คุณ โปรดเปลี่ยนรหัสผ่าน",
      "ms": "Log masuk daripada peranti baharu dikesan. Jika bukan anda, sila tukar kata laluan.",
      "id": "Terdeteksi login dari perangkat baru. Jika bukan Anda, segera ubah kata sandi.",
      "vi": "Phát hiện đăng nhập từ thiết bị mới. Nếu không phải bạn, hãy đổi mật khẩu."
    },
    "匯率來源:固定(暫時),正式版由外部 API 取得": {
      "zh-Hans": "汇率来源:固定(暂时),正式版由外部 API 取得",
      "en": "Rate source: fixed (temporary); the live version will use an external API",
      "fil": "Pinagmulan ng rate: fixed (pansamantala); gagamit ng external API ang opisyal na bersyon",
      "th": "ที่มาของอัตราแลกเปลี่ยน: คงที่ (ชั่วคราว) เวอร์ชันจริงจะดึงจาก API ภายนอก",
      "ms": "Sumber kadar: tetap (sementara); versi rasmi akan menggunakan API luaran",
      "id": "Sumber kurs: tetap (sementara); versi resmi akan memakai API eksternal",
      "vi": "Nguồn tỷ giá: cố định (tạm thời); bản chính thức sẽ lấy từ API bên ngoài"
    },
    "基礎客服": {
      "zh-Hans": "基础客服",
      "en": "Basic support",
      "fil": "Basic na suporta",
      "th": "ฝ่ายบริการลูกค้าพื้นฐาน",
      "ms": "Sokongan asas",
      "id": "Layanan dasar",
      "vi": "Hỗ trợ cơ bản"
    },
    "生日簡訊祝福": {
      "zh-Hans": "生日短信祝福",
      "en": "Birthday SMS greeting",
      "fil": "Bating SMS sa kaarawan",
      "th": "SMS อวยพรวันเกิด",
      "ms": "Ucapan SMS hari jadi",
      "id": "Ucapan SMS ulang tahun",
      "vi": "Tin nhắn chúc mừng sinh nhật"
    },
    "優先客服佇列": {
      "zh-Hans": "优先客服队列",
      "en": "Priority support queue",
      "fil": "Priority na pila sa suporta",
      "th": "คิวบริการลูกค้าแบบเร่งด่วน",
      "ms": "Giliran sokongan keutamaan",
      "id": "Antrean layanan prioritas",
      "vi": "Hàng chờ hỗ trợ ưu tiên"
    },
    "每週回饋提升": {
      "zh-Hans": "每周回馈提升",
      "en": "Higher weekly rebate",
      "fil": "Mas mataas na lingguhang rebate",
      "th": "เงินคืนรายสัปดาห์เพิ่มขึ้น",
      "ms": "Rebat mingguan lebih tinggi",
      "id": "Rebate mingguan lebih tinggi",
      "vi": "Tăng hoàn trả hàng tuần"
    },
    "生日禮遇": {
      "zh-Hans": "生日礼遇",
      "en": "Birthday gift",
      "fil": "Regalo sa kaarawan",
      "th": "ของขวัญวันเกิด",
      "ms": "Hadiah hari jadi",
      "id": "Hadiah ulang tahun",
      "vi": "Quà sinh nhật"
    },
    "專屬客服通道": {
      "zh-Hans": "专属客服通道",
      "en": "Dedicated support channel",
      "fil": "Sariling channel ng suporta",
      "th": "ช่องทางบริการลูกค้าเฉพาะ",
      "ms": "Saluran sokongan khas",
      "id": "Saluran layanan khusus",
      "vi": "Kênh hỗ trợ riêng"
    },
    "每月紅包": {
      "zh-Hans": "每月红包",
      "en": "Monthly red packet",
      "fil": "Buwanang ampao",
      "th": "อั่งเปารายเดือน",
      "ms": "Angpau bulanan",
      "id": "Angpao bulanan",
      "vi": "Lì xì hàng tháng"
    },
    "提款優先審核": {
      "zh-Hans": "提款优先审核",
      "en": "Priority withdrawal review",
      "fil": "Priority na review ng withdrawal",
      "th": "ตรวจสอบการถอนเงินก่อนใคร",
      "ms": "Semakan pengeluaran keutamaan",
      "id": "Peninjauan penarikan prioritas",
      "vi": "Ưu tiên duyệt rút tiền"
    },
    "專屬活動邀請": {
      "zh-Hans": "专属活动邀请",
      "en": "Exclusive promotion invites",
      "fil": "Imbitasyon sa mga eksklusibong promo",
      "th": "คำเชิญเข้าร่วมโปรโมชั่นพิเศษ",
      "ms": "Jemputan promosi eksklusif",
      "id": "Undangan promo eksklusif",
      "vi": "Lời mời khuyến mãi riêng"
    },
    "專屬經理": {
      "zh-Hans": "专属经理",
      "en": "Personal manager",
      "fil": "Sariling manager",
      "th": "ผู้จัดการส่วนตัว",
      "ms": "Pengurus peribadi",
      "id": "Manajer pribadi",
      "vi": "Quản lý riêng"
    },
    "客製化回饋": {
      "zh-Hans": "定制化回馈",
      "en": "Tailored rebates",
      "fil": "Rebate na iniangkop sa iyo",
      "th": "เงินคืนแบบปรับตามคุณ",
      "ms": "Rebat tersuai",
      "id": "Rebate yang disesuaikan",
      "vi": "Hoàn trả tùy chỉnh"
    },
    "線下活動邀請": {
      "zh-Hans": "线下活动邀请",
      "en": "Offline event invites",
      "fil": "Imbitasyon sa mga offline na event",
      "th": "คำเชิญร่วมกิจกรรมออฟไลน์",
      "ms": "Jemputan acara luar talian",
      "id": "Undangan acara offline",
      "vi": "Lời mời sự kiện offline"
    },
    "升級禮金 VIP 2": {
      "zh-Hans": "升级礼金 VIP 2",
      "en": "Level-up bonus VIP 2",
      "fil": "Level-up bonus VIP 2",
      "th": "โบนัสเลื่อนระดับ VIP 2",
      "ms": "Bonus naik tahap VIP 2",
      "id": "Bonus naik level VIP 2",
      "vi": "Thưởng lên cấp VIP 2"
    },
    "升至 VIP 2 的一次性獎勵": {
      "zh-Hans": "升至 VIP 2 的一次性奖励",
      "en": "One-time reward for reaching VIP 2",
      "fil": "Isang beses na reward sa pag-abot ng VIP 2",
      "th": "รางวัลครั้งเดียวเมื่อเลื่อนเป็น VIP 2",
      "ms": "Ganjaran sekali sahaja apabila mencapai VIP 2",
      "id": "Hadiah satu kali saat mencapai VIP 2",
      "vi": "Phần thưởng một lần khi lên VIP 2"
    },
    "上週有效投注的固定比例回饋": {
      "zh-Hans": "上周有效投注的固定比例回馈",
      "en": "Fixed-rate rebate on valid bets from last week",
      "fil": "Fixed-rate na rebate sa valid na taya noong nakaraang linggo",
      "th": "เงินคืนอัตราคงที่จากยอดเดิมพันที่ใช้ได้ของสัปดาห์ที่แล้ว",
      "ms": "Rebat kadar tetap atas pertaruhan sah minggu lalu",
      "id": "Rebate persentase tetap atas taruhan valid minggu lalu",
      "vi": "Hoàn trả theo tỷ lệ cố định trên cược hợp lệ tuần trước"
    },
    "月累積有效投注達標後領取": {
      "zh-Hans": "月累积有效投注达标后领取",
      "en": "Claim after reaching the monthly valid bet target",
      "fil": "Makukuha kapag naabot ang buwanang target na valid na taya",
      "th": "รับได้เมื่อยอดเดิมพันที่ใช้ได้สะสมรายเดือนถึงเป้า",
      "ms": "Tuntut selepas mencapai sasaran pertaruhan sah bulanan",
      "id": "Klaim setelah mencapai target taruhan valid bulanan",
      "vi": "Nhận sau khi cược hợp lệ tích lũy trong tháng đạt mốc"
    },
    "升級禮金 VIP 3": {
      "zh-Hans": "升级礼金 VIP 3",
      "en": "Level-up bonus VIP 3",
      "fil": "Level-up bonus VIP 3",
      "th": "โบนัสเลื่อนระดับ VIP 3",
      "ms": "Bonus naik tahap VIP 3",
      "id": "Bonus naik level VIP 3",
      "vi": "Thưởng lên cấp VIP 3"
    },
    "升至 VIP 3 的一次性獎勵": {
      "zh-Hans": "升至 VIP 3 的一次性奖励",
      "en": "One-time reward for reaching VIP 3",
      "fil": "Isang beses na reward sa pag-abot ng VIP 3",
      "th": "รางวัลครั้งเดียวเมื่อเลื่อนเป็น VIP 3",
      "ms": "Ganjaran sekali sahaja apabila mencapai VIP 3",
      "id": "Hadiah satu kali saat mencapai VIP 3",
      "vi": "Phần thưởng một lần khi lên VIP 3"
    },
    "升級禮金 VIP 4": {
      "zh-Hans": "升级礼金 VIP 4",
      "en": "Level-up bonus VIP 4",
      "fil": "Level-up bonus VIP 4",
      "th": "โบนัสเลื่อนระดับ VIP 4",
      "ms": "Bonus naik tahap VIP 4",
      "id": "Bonus naik level VIP 4",
      "vi": "Thưởng lên cấp VIP 4"
    },
    "升至 VIP 4 後可領取": {
      "zh-Hans": "升至 VIP 4 后可领取",
      "en": "Claimable after reaching VIP 4",
      "fil": "Makukuha pagkaabot ng VIP 4",
      "th": "รับได้หลังเลื่อนเป็น VIP 4",
      "ms": "Boleh dituntut selepas mencapai VIP 4",
      "id": "Dapat diklaim setelah mencapai VIP 4",
      "vi": "Nhận được sau khi lên VIP 4"
    },
    "本月簽到 7 天獎勵": {
      "zh-Hans": "本月签到 7 天奖励",
      "en": "Check-in reward: 7 days this month",
      "fil": "Reward sa pag-check-in: 7 araw ngayong buwan",
      "th": "รางวัลเช็คอิน 7 วันในเดือนนี้",
      "ms": "Ganjaran tanda hadir 7 hari bulan ini",
      "id": "Hadiah check-in 7 hari bulan ini",
      "vi": "Thưởng điểm danh 7 ngày trong tháng"
    },
    "本月簽到 14 天獎勵": {
      "zh-Hans": "本月签到 14 天奖励",
      "en": "Check-in reward: 14 days this month",
      "fil": "Reward sa pag-check-in: 14 araw ngayong buwan",
      "th": "รางวัลเช็คอิน 14 วันในเดือนนี้",
      "ms": "Ganjaran tanda hadir 14 hari bulan ini",
      "id": "Hadiah check-in 14 hari bulan ini",
      "vi": "Thưởng điểm danh 14 ngày trong tháng"
    },
    "本月簽到 30 天獎勵": {
      "zh-Hans": "本月签到 30 天奖励",
      "en": "Check-in reward: 30 days this month",
      "fil": "Reward sa pag-check-in: 30 araw ngayong buwan",
      "th": "รางวัลเช็คอิน 30 วันในเดือนนี้",
      "ms": "Ganjaran tanda hadir 30 hari bulan ini",
      "id": "Hadiah check-in 30 hari bulan ini",
      "vi": "Thưởng điểm danh 30 ngày trong tháng"
    },
    "本月簽到滿 7 天可領取": {
      "zh-Hans": "本月签到满 7 天可领取",
      "en": "Claimable after checking in 7 days this month",
      "fil": "Makukuha kapag 7 araw ka nag-check-in ngayong buwan",
      "th": "เช็คอินครบ 7 วันในเดือนนี้ จึงรับได้",
      "ms": "Boleh dituntut selepas tanda hadir 7 hari bulan ini",
      "id": "Bisa diklaim setelah check-in 7 hari bulan ini",
      "vi": "Nhận được khi điểm danh đủ 7 ngày trong tháng"
    },
    "本月簽到滿 14 天可領取": {
      "zh-Hans": "本月签到满 14 天可领取",
      "en": "Claimable after checking in 14 days this month",
      "fil": "Makukuha kapag 14 araw ka nag-check-in ngayong buwan",
      "th": "เช็คอินครบ 14 วันในเดือนนี้ จึงรับได้",
      "ms": "Boleh dituntut selepas tanda hadir 14 hari bulan ini",
      "id": "Bisa diklaim setelah check-in 14 hari bulan ini",
      "vi": "Nhận được khi điểm danh đủ 14 ngày trong tháng"
    },
    "本月簽到滿 30 天可領取": {
      "zh-Hans": "本月签到满 30 天可领取",
      "en": "Claimable after checking in 30 days this month",
      "fil": "Makukuha kapag 30 araw ka nag-check-in ngayong buwan",
      "th": "เช็คอินครบ 30 วันในเดือนนี้ จึงรับได้",
      "ms": "Boleh dituntut selepas tanda hadir 30 hari bulan ini",
      "id": "Bisa diklaim setelah check-in 30 hari bulan ini",
      "vi": "Nhận được khi điểm danh đủ 30 ngày trong tháng"
    },
    "本週有效投注": {
      "zh-Hans": "本周有效投注",
      "en": "Valid bets this week",
      "fil": "Valid na taya ngayong linggo",
      "th": "ยอดเดิมพันที่ใช้ได้สัปดาห์นี้",
      "ms": "Pertaruhan sah minggu ini",
      "id": "Taruhan valid minggu ini",
      "vi": "Cược hợp lệ tuần này"
    },
    "本月累積存款": {
      "zh-Hans": "本月累积存款",
      "en": "Total deposits this month",
      "fil": "Kabuuang deposit ngayong buwan",
      "th": "ยอดฝากสะสมเดือนนี้",
      "ms": "Jumlah deposit bulan ini",
      "id": "Total deposit bulan ini",
      "vi": "Tổng nạp tháng này"
    },
    "捕魚遊戲局數": {
      "zh-Hans": "捕鱼游戏局数",
      "en": "Fishing rounds played",
      "fil": "Bilang ng round sa Fishing",
      "th": "จำนวนรอบเกมยิงปลา",
      "ms": "Bilangan pusingan tembak ikan",
      "id": "Jumlah ronde tembak ikan",
      "vi": "Số ván bắn cá"
    },
    "局": {
      "zh-Hans": "局",
      "en": "rounds",
      "fil": "round",
      "th": "รอบ",
      "ms": "pusingan",
      "id": "ronde",
      "vi": "ván"
    },
    "足球": {
      "zh-Hans": "足球",
      "en": "Football",
      "fil": "Football",
      "th": "ฟุตบอล",
      "ms": "Bola sepak",
      "id": "Sepak bola",
      "vi": "Bóng đá"
    },
    "籃球": {
      "zh-Hans": "篮球",
      "en": "Basketball",
      "fil": "Basketball",
      "th": "บาสเกตบอล",
      "ms": "Bola keranjang",
      "id": "Bola basket",
      "vi": "Bóng rổ"
    },
    "網球": {
      "zh-Hans": "网球",
      "en": "Tennis",
      "fil": "Tennis",
      "th": "เทนนิส",
      "ms": "Tenis",
      "id": "Tenis",
      "vi": "Quần vợt"
    },
    "賽馬": {
      "zh-Hans": "赛马",
      "en": "Horse racing",
      "fil": "Karera ng kabayo",
      "th": "แข่งม้า",
      "ms": "Lumba kuda",
      "id": "Balap kuda",
      "vi": "Đua ngựa"
    },
    "刀塔": {
      "zh-Hans": "刀塔",
      "en": "MOBA",
      "fil": "MOBA",
      "th": "MOBA",
      "ms": "MOBA",
      "id": "MOBA",
      "vi": "MOBA"
    },
    "反恐": {
      "zh-Hans": "反恐",
      "en": "FPS",
      "fil": "FPS",
      "th": "FPS",
      "ms": "FPS",
      "id": "FPS",
      "vi": "FPS"
    },
    "格鬥": {
      "zh-Hans": "格斗",
      "en": "Fighting",
      "fil": "Fighting",
      "th": "ต่อสู้",
      "ms": "Pertarungan",
      "id": "Pertarungan",
      "vi": "Đối kháng"
    },
    "示意牌照 A": {
      "zh-Hans": "示意牌照 A",
      "en": "Sample licence A",
      "fil": "Halimbawang lisensya A",
      "th": "ใบอนุญาตตัวอย่าง A",
      "ms": "Lesen contoh A",
      "id": "Lisensi contoh A",
      "vi": "Giấy phép minh họa A"
    },
    "示意牌照 B": {
      "zh-Hans": "示意牌照 B",
      "en": "Sample licence B",
      "fil": "Halimbawang lisensya B",
      "th": "ใบอนุญาตตัวอย่าง B",
      "ms": "Lesen contoh B",
      "id": "Lisensi contoh B",
      "vi": "Giấy phép minh họa B"
    },
    "示意牌照 C": {
      "zh-Hans": "示意牌照 C",
      "en": "Sample licence C",
      "fil": "Halimbawang lisensya C",
      "th": "ใบอนุญาตตัวอย่าง C",
      "ms": "Lesen contoh C",
      "id": "Lisensi contoh C",
      "vi": "Giấy phép minh họa C"
    },
    "合作夥伴": {
      "zh-Hans": "合作伙伴",
      "en": "Partners",
      "fil": "Mga Partner",
      "th": "พันธมิตร",
      "ms": "Rakan kongsi",
      "id": "Mitra",
      "vi": "Đối tác"
    },
    "遊戲內容夥伴": {
      "zh-Hans": "游戏内容伙伴",
      "en": "Game content partners",
      "fil": "Mga partner sa content ng laro",
      "th": "พันธมิตรด้านเนื้อหาเกม",
      "ms": "Rakan kandungan permainan",
      "id": "Mitra konten game",
      "vi": "Đối tác nội dung trò chơi"
    },
    "站台的遊戲由多家供應商提供,各供應商的名稱以站台公布為準。此段為示意文字。": {
      "zh-Hans": "站点的游戏由多家供应商提供,各供应商的名称以站点公布为准。此段为示意文字。",
      "en": "Games on the site come from several providers; provider names are as published by the site. This paragraph is sample text.",
      "fil": "Galing sa iba-ibang provider ang mga laro sa site; ang pangalan ng bawat provider ay ayon sa inilathala ng site. Halimbawang teksto lang ang talatang ito.",
      "th": "เกมบนเว็บไซต์มาจากผู้ให้บริการหลายราย ชื่อผู้ให้บริการแต่ละรายเป็นไปตามที่เว็บไซต์ประกาศ ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Permainan di laman ini disediakan oleh beberapa pembekal; nama setiap pembekal adalah seperti yang diumumkan oleh laman. Perenggan ini ialah teks contoh.",
      "id": "Game di situs ini disediakan oleh beberapa provider; nama tiap provider mengikuti yang diumumkan situs. Paragraf ini adalah teks contoh.",
      "vi": "Trò chơi trên trang do nhiều nhà cung cấp cung cấp; tên từng nhà cung cấp theo công bố của trang. Đoạn này là văn bản minh họa."
    },
    "支付與服務夥伴": {
      "zh-Hans": "支付与服务伙伴",
      "en": "Payment and service partners",
      "fil": "Mga partner sa bayad at serbisyo",
      "th": "พันธมิตรด้านการชำระเงินและบริการ",
      "ms": "Rakan pembayaran dan perkhidmatan",
      "id": "Mitra pembayaran dan layanan",
      "vi": "Đối tác thanh toán và dịch vụ"
    },
    "支付通道與客戶服務由合作的服務商提供,正式版由商戶後台配置。此段為示意文字。": {
      "zh-Hans": "支付通道与客户服务由合作的服务商提供,正式版由商户后台配置。此段为示意文字。",
      "en": "Payment channels and customer support are provided by partner service providers; in the live version they are configured in the merchant back office. This paragraph is sample text.",
      "fil": "Ang mga payment channel at customer support ay mula sa mga partner na service provider; sa opisyal na bersyon, itinatakda ito sa back office ng merchant. Halimbawang teksto lang ang talatang ito.",
      "th": "ช่องทางชำระเงินและบริการลูกค้าให้บริการโดยผู้ให้บริการที่เป็นพันธมิตร ในเวอร์ชันจริงจะตั้งค่าจากระบบหลังบ้านของผู้ประกอบการ ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Saluran pembayaran dan khidmat pelanggan disediakan oleh rakan penyedia perkhidmatan; dalam versi rasmi ia dikonfigurasi di pejabat belakang pedagang. Perenggan ini ialah teks contoh.",
      "id": "Saluran pembayaran dan layanan pelanggan disediakan oleh mitra penyedia layanan; pada versi resmi dikonfigurasi di back office merchant. Paragraf ini adalah teks contoh.",
      "vi": "Kênh thanh toán và chăm sóc khách hàng do các đối tác dịch vụ cung cấp; ở bản chính thức sẽ được cấu hình trong trang quản trị của thương hộ. Đoạn này là văn bản minh họa."
    },
    "隱私權政策": {
      "zh-Hans": "隐私政策",
      "en": "Privacy policy",
      "fil": "Patakaran sa privacy",
      "th": "นโยบายความเป็นส่วนตัว",
      "ms": "Dasar privasi",
      "id": "Kebijakan privasi",
      "vi": "Chính sách bảo mật"
    },
    "我們蒐集的資料": {
      "zh-Hans": "我们收集的资料",
      "en": "Information we collect",
      "fil": "Impormasyong kinokolekta namin",
      "th": "ข้อมูลที่เราเก็บรวบรวม",
      "ms": "Maklumat yang kami kumpul",
      "id": "Informasi yang kami kumpulkan",
      "vi": "Thông tin chúng tôi thu thập"
    },
    "為提供帳號、錢包與客服服務,站台會處理必要的帳號資料與操作紀錄。此段為示意文字。": {
      "zh-Hans": "为提供账号、钱包与客服服务,站点会处理必要的账号资料与操作记录。此段为示意文字。",
      "en": "To provide account, wallet and support services, the site processes the account data and activity records it needs. This paragraph is sample text.",
      "fil": "Para maibigay ang serbisyo sa account, wallet at suporta, pinoproseso ng site ang kinakailangang data ng account at tala ng aktibidad. Halimbawang teksto lang ang talatang ito.",
      "th": "เพื่อให้บริการบัญชี กระเป๋าเงิน และบริการลูกค้า เว็บไซต์จะประมวลผลข้อมูลบัญชีและบันทึกการใช้งานเท่าที่จำเป็น ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Untuk menyediakan perkhidmatan akaun, dompet dan sokongan, laman memproses data akaun dan rekod aktiviti yang diperlukan. Perenggan ini ialah teks contoh.",
      "id": "Untuk menyediakan layanan akun, dompet, dan dukungan, situs memproses data akun dan catatan aktivitas yang diperlukan. Paragraf ini adalah teks contoh.",
      "vi": "Để cung cấp dịch vụ tài khoản, ví và hỗ trợ, trang xử lý dữ liệu tài khoản và nhật ký thao tác cần thiết. Đoạn này là văn bản minh họa."
    },
    "資料的使用與保存": {
      "zh-Hans": "资料的使用与保存",
      "en": "How information is used and kept",
      "fil": "Paggamit at pag-iingat ng impormasyon",
      "th": "การใช้และการเก็บรักษาข้อมูล",
      "ms": "Penggunaan dan penyimpanan maklumat",
      "id": "Penggunaan dan penyimpanan informasi",
      "vi": "Sử dụng và lưu trữ thông tin"
    },
    "資料只用於提供服務、風險控管與法遵需求,並依商戶設定的期限保存。此段為示意文字。": {
      "zh-Hans": "资料只用于提供服务、风险控管与合规需求,并依商户设置的期限保存。此段为示意文字。",
      "en": "Information is used only to provide services, manage risk and meet compliance requirements, and is kept for the period set by the merchant. This paragraph is sample text.",
      "fil": "Ginagamit lang ang impormasyon para sa serbisyo, pamamahala ng panganib at pagsunod sa regulasyon, at itinatago ayon sa panahong itinakda ng merchant. Halimbawang teksto lang ang talatang ito.",
      "th": "ข้อมูลใช้เพื่อการให้บริการ การควบคุมความเสี่ยง และการปฏิบัติตามกฎระเบียบเท่านั้น และเก็บรักษาตามระยะเวลาที่ผู้ประกอบการกำหนด ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Maklumat hanya digunakan untuk menyediakan perkhidmatan, kawalan risiko dan keperluan pematuhan, serta disimpan mengikut tempoh yang ditetapkan oleh pedagang. Perenggan ini ialah teks contoh.",
      "id": "Informasi hanya digunakan untuk menyediakan layanan, pengendalian risiko, dan kebutuhan kepatuhan, serta disimpan sesuai jangka waktu yang ditetapkan merchant. Paragraf ini adalah teks contoh.",
      "vi": "Thông tin chỉ dùng để cung cấp dịch vụ, kiểm soát rủi ro và đáp ứng yêu cầu tuân thủ, được lưu theo thời hạn do thương hộ thiết lập. Đoạn này là văn bản minh họa."
    },
    "您的選擇": {
      "zh-Hans": "您的选择",
      "en": "Your choices",
      "fil": "Ang mga pagpipilian mo",
      "th": "ทางเลือกของคุณ",
      "ms": "Pilihan anda",
      "id": "Pilihan Anda",
      "vi": "Lựa chọn của bạn"
    },
    "會員可以透過客服申請查詢或更正個人資料。此段為示意文字。": {
      "zh-Hans": "会员可以通过客服申请查询或更正个人资料。此段为示意文字。",
      "en": "Members can ask support to view or correct their personal information. This paragraph is sample text.",
      "fil": "Maaaring humiling ang mga miyembro sa suporta na tingnan o itama ang personal nilang impormasyon. Halimbawang teksto lang ang talatang ito.",
      "th": "สมาชิกสามารถติดต่อฝ่ายบริการลูกค้าเพื่อขอตรวจสอบหรือแก้ไขข้อมูลส่วนบุคคลได้ ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Ahli boleh memohon melalui sokongan untuk menyemak atau membetulkan maklumat peribadi. Perenggan ini ialah teks contoh.",
      "id": "Member dapat meminta layanan pelanggan untuk melihat atau memperbaiki data pribadi. Paragraf ini adalah teks contoh.",
      "vi": "Thành viên có thể yêu cầu bộ phận hỗ trợ tra cứu hoặc chỉnh sửa thông tin cá nhân. Đoạn này là văn bản minh họa."
    },
    "服務條款": {
      "zh-Hans": "服务条款",
      "en": "Terms of service",
      "fil": "Mga tuntunin ng serbisyo",
      "th": "ข้อกำหนดการให้บริการ",
      "ms": "Terma perkhidmatan",
      "id": "Ketentuan layanan",
      "vi": "Điều khoản dịch vụ"
    },
    "使用資格": {
      "zh-Hans": "使用资格",
      "en": "Eligibility",
      "fil": "Kwalipikasyon",
      "th": "คุณสมบัติผู้ใช้งาน",
      "ms": "Kelayakan",
      "id": "Kelayakan pengguna",
      "vi": "Điều kiện sử dụng"
    },
    "使用者須年滿法定年齡,並遵守所在地的法令。此段為示意文字。": {
      "zh-Hans": "使用者须年满法定年龄,并遵守所在地的法令。此段为示意文字。",
      "en": "Users must be of legal age and follow the laws where they live. This paragraph is sample text.",
      "fil": "Dapat nasa legal na edad ang user at sumusunod sa batas ng kinaroroonan niya. Halimbawang teksto lang ang talatang ito.",
      "th": "ผู้ใช้ต้องมีอายุครบตามที่กฎหมายกำหนดและปฏิบัติตามกฎหมายในพื้นที่ของตน ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Pengguna mestilah mencapai umur sah dan mematuhi undang-undang di tempat mereka. Perenggan ini ialah teks contoh.",
      "id": "Pengguna harus cukup umur menurut hukum dan mematuhi peraturan di tempat tinggalnya. Paragraf ini adalah teks contoh.",
      "vi": "Người dùng phải đủ tuổi theo luật định và tuân thủ pháp luật nơi mình sinh sống. Đoạn này là văn bản minh họa."
    },
    "帳號與安全": {
      "zh-Hans": "账号与安全",
      "en": "Account and security",
      "fil": "Account at seguridad",
      "th": "บัญชีและความปลอดภัย",
      "ms": "Akaun dan keselamatan",
      "id": "Akun dan keamanan",
      "vi": "Tài khoản và bảo mật"
    },
    "會員應妥善保管登入資訊,帳號下的操作視為本人操作。此段為示意文字。": {
      "zh-Hans": "会员应妥善保管登录信息,账号下的操作视为本人操作。此段为示意文字。",
      "en": "Members should keep their login details safe; actions taken under an account are treated as made by the member. This paragraph is sample text.",
      "fil": "Dapat ingatan ng miyembro ang detalye ng pag-log in; ang mga kilos sa ilalim ng account ay ituturing na gawa ng miyembro mismo. Halimbawang teksto lang ang talatang ito.",
      "th": "สมาชิกควรเก็บรักษาข้อมูลการเข้าสู่ระบบให้ปลอดภัย การดำเนินการภายใต้บัญชีถือเป็นการกระทำของสมาชิกเอง ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Ahli hendaklah menjaga maklumat log masuk dengan baik; tindakan di bawah akaun dianggap dilakukan oleh ahli sendiri. Perenggan ini ialah teks contoh.",
      "id": "Member wajib menjaga informasi login dengan baik; tindakan pada akun dianggap dilakukan oleh member sendiri. Paragraf ini adalah teks contoh.",
      "vi": "Thành viên cần giữ kỹ thông tin đăng nhập; mọi thao tác trong tài khoản được xem là do chính thành viên thực hiện. Đoạn này là văn bản minh họa."
    },
    "條款的修改": {
      "zh-Hans": "条款的修改",
      "en": "Changes to the terms",
      "fil": "Pagbabago sa mga tuntunin",
      "th": "การแก้ไขข้อกำหนด",
      "ms": "Perubahan terma",
      "id": "Perubahan ketentuan",
      "vi": "Thay đổi điều khoản"
    },
    "條款內容可能調整,調整後會在站台公告。此段為示意文字。": {
      "zh-Hans": "条款内容可能调整,调整后会在站点公告。此段为示意文字。",
      "en": "The terms may change; changes will be announced on the site. This paragraph is sample text.",
      "fil": "Maaaring magbago ang mga tuntunin; iaanunsyo sa site ang mga pagbabago. Halimbawang teksto lang ang talatang ito.",
      "th": "ข้อกำหนดอาจมีการปรับเปลี่ยน และจะประกาศบนเว็บไซต์หลังการปรับเปลี่ยน ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Terma mungkin diubah; perubahan akan diumumkan di laman. Perenggan ini ialah teks contoh.",
      "id": "Ketentuan dapat berubah; perubahan akan diumumkan di situs. Paragraf ini adalah teks contoh.",
      "vi": "Điều khoản có thể được điều chỉnh; nội dung điều chỉnh sẽ được thông báo trên trang. Đoạn này là văn bản minh họa."
    },
    "防洗錢政策": {
      "zh-Hans": "反洗钱政策",
      "en": "AML policy",
      "fil": "Patakaran sa AML",
      "th": "นโยบายป้องกันการฟอกเงิน",
      "ms": "Dasar AML",
      "id": "Kebijakan AML",
      "vi": "Chính sách chống rửa tiền"
    },
    "身分驗證": {
      "zh-Hans": "身份验证",
      "en": "Identity verification",
      "fil": "Pag-verify ng pagkakakilanlan",
      "th": "ยืนยันตัวตน",
      "ms": "Pengesahan identiti",
      "id": "Verifikasi identitas",
      "vi": "Xác minh danh tính"
    },
    "依風險程度,站台可能要求會員完成身分驗證。此段為示意文字。": {
      "zh-Hans": "依风险程度,站点可能要求会员完成身份验证。此段为示意文字。",
      "en": "Depending on the level of risk, the site may ask members to complete identity verification. This paragraph is sample text.",
      "fil": "Depende sa antas ng panganib, maaaring hilingin ng site sa miyembro na kumpletuhin ang pag-verify ng pagkakakilanlan. Halimbawang teksto lang ang talatang ito.",
      "th": "เว็บไซต์อาจขอให้สมาชิกยืนยันตัวตนตามระดับความเสี่ยง ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Bergantung pada tahap risiko, laman mungkin meminta ahli melengkapkan pengesahan identiti. Perenggan ini ialah teks contoh.",
      "id": "Bergantung pada tingkat risiko, situs dapat meminta member menyelesaikan verifikasi identitas. Paragraf ini adalah teks contoh.",
      "vi": "Tùy mức độ rủi ro, trang có thể yêu cầu thành viên hoàn tất xác minh danh tính. Đoạn này là văn bản minh họa."
    },
    "交易監控": {
      "zh-Hans": "交易监控",
      "en": "Transaction monitoring",
      "fil": "Pagmamatyag sa transaksyon",
      "th": "การติดตามธุรกรรม",
      "ms": "Pemantauan transaksi",
      "id": "Pemantauan transaksi",
      "vi": "Giám sát giao dịch"
    },
    "站台會對異常的存提款行為進行檢查,必要時暫停相關交易。此段為示意文字。": {
      "zh-Hans": "站点会对异常的存提款行为进行检查,必要时暂停相关交易。此段为示意文字。",
      "en": "The site checks unusual deposit and withdrawal activity and may suspend related transactions when needed. This paragraph is sample text.",
      "fil": "Sinusuri ng site ang kakaibang aktibidad ng deposit at withdrawal, at maaaring ihinto ang kaugnay na transaksyon kung kailangan. Halimbawang teksto lang ang talatang ito.",
      "th": "เว็บไซต์จะตรวจสอบการฝากถอนที่ผิดปกติ และอาจระงับธุรกรรมที่เกี่ยวข้องเมื่อจำเป็น ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Laman memeriksa aktiviti deposit dan pengeluaran yang luar biasa dan boleh menggantung transaksi berkaitan apabila perlu. Perenggan ini ialah teks contoh.",
      "id": "Situs memeriksa aktivitas deposit dan penarikan yang tidak wajar dan dapat menangguhkan transaksi terkait bila diperlukan. Paragraf ini adalah teks contoh.",
      "vi": "Trang kiểm tra các hành vi nạp rút bất thường và có thể tạm dừng giao dịch liên quan khi cần. Đoạn này là văn bản minh họa."
    },
    "負責任博彩": {
      "zh-Hans": "负责任博彩",
      "en": "Responsible gaming",
      "fil": "Responsableng paglalaro",
      "th": "การเล่นอย่างมีความรับผิดชอบ",
      "ms": "Perjudian bertanggungjawab",
      "id": "Bermain bertanggung jawab",
      "vi": "Chơi có trách nhiệm"
    },
    "理性遊戲": {
      "zh-Hans": "理性游戏",
      "en": "Play sensibly",
      "fil": "Maglaro nang may kontrol",
      "th": "เล่นอย่างมีสติ",
      "ms": "Bermain secara rasional",
      "id": "Bermain dengan bijak",
      "vi": "Chơi có chừng mực"
    },
    "遊戲只是娛樂,請量力而為,不要投入超出能力範圍的金額。此段為示意文字。": {
      "zh-Hans": "游戏只是娱乐,请量力而为,不要投入超出能力范围的金额。此段为示意文字。",
      "en": "Gaming is only entertainment. Stay within your means and do not spend more than you can afford. This paragraph is sample text.",
      "fil": "Libangan lang ang paglalaro. Maglaro ayon sa kakayahan at huwag gumastos nang higit sa kaya mo. Halimbawang teksto lang ang talatang ito.",
      "th": "เกมเป็นเพียงความบันเทิง โปรดเล่นตามกำลัง และอย่าใช้เงินเกินกว่าที่รับไหว ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Permainan hanyalah hiburan. Bermain mengikut kemampuan dan jangan berbelanja melebihi kemampuan anda. Perenggan ini ialah teks contoh.",
      "id": "Game hanyalah hiburan. Bermainlah sesuai kemampuan dan jangan mengeluarkan uang melebihi kesanggupan Anda. Paragraf ini adalah teks contoh.",
      "vi": "Trò chơi chỉ là giải trí. Hãy chơi trong khả năng và đừng bỏ ra số tiền vượt quá khả năng của mình. Đoạn này là văn bản minh họa."
    },
    "自我控管": {
      "zh-Hans": "自我控管",
      "en": "Self-control tools",
      "fil": "Mga tool sa pagkontrol sa sarili",
      "th": "การควบคุมตนเอง",
      "ms": "Kawalan kendiri",
      "id": "Kendali diri",
      "vi": "Tự kiểm soát"
    },
    "會員可以設定存款、投注或遊玩時間的上限,也可以申請暫停帳號。此段為示意文字。": {
      "zh-Hans": "会员可以设置存款、投注或游玩时间的上限,也可以申请暂停账号。此段为示意文字。",
      "en": "Members can set limits on deposits, bets or play time, and can also ask to suspend their account. This paragraph is sample text.",
      "fil": "Maaaring magtakda ang miyembro ng limit sa deposit, taya o oras ng paglalaro, at puwede ring humiling na pansamantalang ihinto ang account. Halimbawang teksto lang ang talatang ito.",
      "th": "สมาชิกสามารถกำหนดขีดจำกัดการฝากเงิน การเดิมพัน หรือเวลาเล่น และขอระงับบัญชีชั่วคราวได้ ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Ahli boleh menetapkan had deposit, pertaruhan atau masa bermain, dan juga boleh memohon untuk menggantung akaun. Perenggan ini ialah teks contoh.",
      "id": "Member dapat menetapkan batas deposit, taruhan, atau waktu bermain, dan juga dapat mengajukan penangguhan akun. Paragraf ini adalah teks contoh.",
      "vi": "Thành viên có thể đặt giới hạn nạp tiền, cược hoặc thời gian chơi, và cũng có thể yêu cầu tạm khóa tài khoản. Đoạn này là văn bản minh họa."
    },
    "尋求協助": {
      "zh-Hans": "寻求协助",
      "en": "Getting help",
      "fil": "Paghingi ng tulong",
      "th": "ขอความช่วยเหลือ",
      "ms": "Mendapatkan bantuan",
      "id": "Mencari bantuan",
      "vi": "Tìm kiếm trợ giúp"
    },
    "覺得遊戲已影響生活時,請聯絡客服或當地的協助機構。此段為示意文字。": {
      "zh-Hans": "觉得游戏已影响生活时,请联系客服或当地的协助机构。此段为示意文字。",
      "en": "If you feel gaming is affecting your life, contact support or a local help organisation. This paragraph is sample text.",
      "fil": "Kung sa tingin mo ay naaapektuhan na ng paglalaro ang buhay mo, makipag-ugnayan sa suporta o sa lokal na organisasyong tumutulong. Halimbawang teksto lang ang talatang ito.",
      "th": "หากรู้สึกว่าเกมเริ่มส่งผลกระทบต่อชีวิต โปรดติดต่อฝ่ายบริการลูกค้าหรือหน่วยงานช่วยเหลือในพื้นที่ ข้อความย่อหน้านี้เป็นเพียงตัวอย่าง",
      "ms": "Jika anda merasakan permainan menjejaskan kehidupan, hubungi sokongan atau organisasi bantuan tempatan. Perenggan ini ialah teks contoh.",
      "id": "Jika Anda merasa game mulai memengaruhi kehidupan, hubungi layanan pelanggan atau lembaga bantuan setempat. Paragraf ini adalah teks contoh.",
      "vi": "Nếu thấy trò chơi đã ảnh hưởng đến cuộc sống, hãy liên hệ bộ phận hỗ trợ hoặc tổ chức trợ giúp tại địa phương. Đoạn này là văn bản minh họa."
    },
    "身分證": {
      "zh-Hans": "身份证",
      "en": "ID card",
      "fil": "ID card",
      "th": "บัตรประชาชน",
      "ms": "Kad pengenalan",
      "id": "Kartu identitas",
      "vi": "Căn cước công dân"
    },
    "護照": {
      "zh-Hans": "护照",
      "en": "Passport",
      "fil": "Pasaporte",
      "th": "หนังสือเดินทาง",
      "ms": "Pasport",
      "id": "Paspor",
      "vi": "Hộ chiếu"
    },
    "駕照": {
      "zh-Hans": "驾照",
      "en": "Driving license",
      "fil": "Lisensya sa pagmamaneho",
      "th": "ใบขับขี่",
      "ms": "Lesen memandu",
      "id": "Surat izin mengemudi (SIM)",
      "vi": "Giấy phép lái xe"
    },
    "泰國": {
      "zh-Hans": "泰国",
      "en": "Thailand",
      "fil": "Thailand",
      "th": "ไทย",
      "ms": "Thailand",
      "id": "Thailand",
      "vi": "Thái Lan"
    },
    "越南": {
      "zh-Hans": "越南",
      "en": "Vietnam",
      "fil": "Vietnam",
      "th": "เวียดนาม",
      "ms": "Vietnam",
      "id": "Vietnam",
      "vi": "Việt Nam"
    },
    "印尼": {
      "zh-Hans": "印尼",
      "en": "Indonesia",
      "fil": "Indonesia",
      "th": "อินโดนีเซีย",
      "ms": "Indonesia",
      "id": "Indonesia",
      "vi": "Indonesia"
    },
    "馬來西亞": {
      "zh-Hans": "马来西亚",
      "en": "Malaysia",
      "fil": "Malaysia",
      "th": "มาเลเซีย",
      "ms": "Malaysia",
      "id": "Malaysia",
      "vi": "Malaysia"
    },
    "菲律賓": {
      "zh-Hans": "菲律宾",
      "en": "Philippines",
      "fil": "Pilipinas",
      "th": "ฟิลิปปินส์",
      "ms": "Filipina",
      "id": "Filipina",
      "vi": "Philippines"
    },
    "新加坡": {
      "zh-Hans": "新加坡",
      "en": "Singapore",
      "fil": "Singapore",
      "th": "สิงคโปร์",
      "ms": "Singapura",
      "id": "Singapura",
      "vi": "Singapore"
    },
    "日本": {
      "zh-Hans": "日本",
      "en": "Japan",
      "fil": "Japan",
      "th": "ญี่ปุ่น",
      "ms": "Jepun",
      "id": "Jepang",
      "vi": "Nhật Bản"
    },
    "台灣": {
      "zh-Hans": "台湾",
      "en": "Taiwan",
      "fil": "Taiwan",
      "th": "ไต้หวัน",
      "ms": "Taiwan",
      "id": "Taiwan",
      "vi": "Đài Loan"
    },
    "春節活動": {
      "zh-Hans": "春节活动",
      "en": "Lunar New Year Promo",
      "fil": "Promo para sa Lunar New Year",
      "th": "โปรโมชันตรุษจีน",
      "ms": "Promosi Tahun Baru Cina",
      "id": "Promo Tahun Baru Imlek",
      "vi": "Khuyến mãi Tết Nguyên Đán"
    },
    "春節期間完成指定存款,可獲得節慶加碼獎勵。": {
      "zh-Hans": "春节期间完成指定存款,可获得节庆加码奖励。",
      "en": "Make a qualifying deposit during the Lunar New Year period to earn festive bonus rewards.",
      "fil": "Magdeposito ng kwalipikadong halaga sa panahon ng Lunar New Year para makakuha ng festive bonus rewards.",
      "th": "ฝากเงินตามเงื่อนไขในช่วงตรุษจีนเพื่อรับรางวัลโบนัสเทศกาล",
      "ms": "Buat deposit yang layak sepanjang tempoh Tahun Baru Cina untuk mendapat ganjaran bonus perayaan.",
      "id": "Lakukan deposit yang memenuhi syarat selama periode Tahun Baru Imlek untuk mendapat hadiah bonus perayaan.",
      "vi": "Nạp tiền đủ điều kiện trong dịp Tết để nhận thưởng cộng thêm dịp lễ."
    },
    "活動期間內完成指定存款": {
      "zh-Hans": "活动期间内完成指定存款",
      "en": "Make a qualifying deposit during the promo period",
      "fil": "Magdeposito ng kwalipikadong halaga sa panahon ng promo",
      "th": "ฝากเงินตามเงื่อนไขในช่วงเวลาโปรโมชัน",
      "ms": "Buat deposit yang layak dalam tempoh promosi",
      "id": "Lakukan deposit yang memenuhi syarat selama periode promo",
      "vi": "Nạp tiền đủ điều kiện trong thời gian khuyến mãi"
    },
    "完成指定存款": {
      "zh-Hans": "完成指定存款",
      "en": "Make a qualifying deposit",
      "fil": "Magdeposito ng kwalipikadong halaga",
      "th": "ฝากเงินตามเงื่อนไข",
      "ms": "Buat deposit yang layak",
      "id": "Lakukan deposit yang memenuhi syarat",
      "vi": "Nạp tiền đủ điều kiện"
    },
    "活動開始後登入帳號": {
      "zh-Hans": "活动开始后登录账号",
      "en": "Log in once the promo starts",
      "fil": "Mag-log in kapag nagsimula na ang promo",
      "th": "เข้าสู่ระบบเมื่อโปรโมชันเริ่มต้น",
      "ms": "Log masuk selepas promosi bermula",
      "id": "Masuk ke akun setelah promo dimulai",
      "vi": "Đăng nhập khi khuyến mãi bắt đầu"
    },
    "今日簽到": {
      "zh-Hans": "今日签到",
      "en": "Daily check-in",
      "fil": "Check-in ngayong araw",
      "th": "เช็กอินวันนี้",
      "ms": "Tanda hadir hari ini",
      "id": "Absen hari ini",
      "vi": "Điểm danh hôm nay"
    },
    "每日投注挑戰": {
      "zh-Hans": "每日投注挑战",
      "en": "Daily betting challenge",
      "fil": "Daily betting challenge",
      "th": "ภารกิจเดิมพันรายวัน",
      "ms": "Cabaran pertaruhan harian",
      "id": "Tantangan taruhan harian",
      "vi": "Thử thách cược hằng ngày"
    },
    "每日存款": {
      "zh-Hans": "每日存款",
      "en": "Daily deposit",
      "fil": "Daily deposit",
      "th": "ฝากเงินรายวัน",
      "ms": "Deposit harian",
      "id": "Deposit harian",
      "vi": "Nạp tiền hằng ngày"
    },
    "玩不同遊戲": {
      "zh-Hans": "玩不同游戏",
      "en": "Play different games",
      "fil": "Maglaro ng iba-ibang laro",
      "th": "เล่นเกมที่แตกต่างกัน",
      "ms": "Main permainan berbeza",
      "id": "Mainkan game berbeda",
      "vi": "Chơi các game khác nhau"
    },
    "每週投注挑戰": {
      "zh-Hans": "每周投注挑战",
      "en": "Weekly betting challenge",
      "fil": "Weekly betting challenge",
      "th": "ภารกิจเดิมพันรายสัปดาห์",
      "ms": "Cabaran pertaruhan mingguan",
      "id": "Tantangan taruhan mingguan",
      "vi": "Thử thách cược hằng tuần"
    },
    "每週登入": {
      "zh-Hans": "每周登录",
      "en": "Weekly log-in",
      "fil": "Weekly log-in",
      "th": "เข้าสู่ระบบรายสัปดาห์",
      "ms": "Log masuk mingguan",
      "id": "Login mingguan",
      "vi": "Đăng nhập hằng tuần"
    },
    "完成換匯": {
      "zh-Hans": "完成换汇",
      "en": "Complete an exchange",
      "fil": "Kumpletuhin ang isang palitan",
      "th": "ทำรายการแลกเปลี่ยนให้สำเร็จ",
      "ms": "Selesaikan pertukaran",
      "id": "Selesaikan penukaran",
      "vi": "Hoàn tất đổi tiền"
    },
    "簽到次數": {
      "zh-Hans": "签到次数",
      "en": "Check-ins",
      "fil": "Bilang ng check-in",
      "th": "จำนวนครั้งที่เช็กอิน",
      "ms": "Bilangan tanda hadir",
      "id": "Jumlah absen",
      "vi": "Số lần điểm danh"
    },
    "今日有效投注": {
      "zh-Hans": "今日有效投注",
      "en": "Valid bets today",
      "fil": "Valid na taya ngayong araw",
      "th": "ยอดเดิมพันที่มีผลวันนี้",
      "ms": "Pertaruhan sah hari ini",
      "id": "Taruhan valid hari ini",
      "vi": "Cược hợp lệ hôm nay"
    },
    "存款次數": {
      "zh-Hans": "存款次数",
      "en": "Deposits",
      "fil": "Bilang ng deposit",
      "th": "จำนวนครั้งที่ฝาก",
      "ms": "Bilangan deposit",
      "id": "Jumlah deposit",
      "vi": "Số lần nạp"
    },
    "玩過的遊戲": {
      "zh-Hans": "玩过的游戏",
      "en": "Games played",
      "fil": "Mga larong nalaro",
      "th": "เกมที่เคยเล่น",
      "ms": "Permainan dimainkan",
      "id": "Game yang dimainkan",
      "vi": "Game đã chơi"
    },
    "登入天數": {
      "zh-Hans": "登录天数",
      "en": "Days logged in",
      "fil": "Mga araw na naka-log in",
      "th": "จำนวนวันที่เข้าสู่ระบบ",
      "ms": "Hari log masuk",
      "id": "Hari login",
      "vi": "Số ngày đăng nhập"
    },
    "換匯次數": {
      "zh-Hans": "换汇次数",
      "en": "Exchanges",
      "fil": "Bilang ng palitan",
      "th": "จำนวนครั้งที่แลกเปลี่ยน",
      "ms": "Bilangan pertukaran",
      "id": "Jumlah penukaran",
      "vi": "Số lần đổi tiền"
    },
    "次": {
      "zh-Hans": "次",
      "en": "times",
      "fil": "beses",
      "th": "ครั้ง",
      "ms": "kali",
      "id": "kali",
      "vi": "lần"
    },
    "款": {
      "zh-Hans": "款",
      "en": "games",
      "fil": "laro",
      "th": "เกม",
      "ms": "permainan",
      "id": "game",
      "vi": "game"
    },
    "天": {
      "zh-Hans": "天",
      "en": "days",
      "fil": "araw",
      "th": "วัน",
      "ms": "hari",
      "id": "hari",
      "vi": "ngày"
    },
    "如何存款?": {
      "zh-Hans": "如何存款?",
      "en": "How do I deposit?",
      "fil": "Paano mag-deposit?",
      "th": "ฝากเงินอย่างไร?",
      "ms": "Bagaimana untuk membuat deposit?",
      "id": "Bagaimana cara deposit?",
      "vi": "Nạp tiền như thế nào?"
    },
    "到「錢包」選擇幣種與網路或通道,建立存款單後,依單上的資訊完成付款。": {
      "zh-Hans": "到“钱包”选择币种与网络或通道,建立存款单后,依单上的信息完成付款。",
      "en": "Go to Wallet, choose a currency and a network or channel, create a deposit order, then pay using the details on the order.",
      "fil": "Pumunta sa Wallet, piliin ang currency at network o channel, gumawa ng deposit order, at magbayad ayon sa detalye ng order.",
      "th": "ไปที่กระเป๋าเงิน เลือกสกุลเงินและเครือข่ายหรือช่องทาง สร้างใบฝากเงิน แล้วชำระตามข้อมูลในใบ",
      "ms": "Pergi ke Dompet, pilih mata wang serta rangkaian atau saluran, cipta pesanan deposit, kemudian bayar mengikut maklumat pada pesanan.",
      "id": "Buka Dompet, pilih mata uang serta jaringan atau saluran, buat pesanan deposit, lalu bayar sesuai informasi pada pesanan.",
      "vi": "Vào Ví, chọn tiền tệ và mạng hoặc kênh, tạo lệnh nạp rồi thanh toán theo thông tin trên lệnh."
    },
    "如何提款?": {
      "zh-Hans": "如何提款?",
      "en": "How do I withdraw?",
      "fil": "Paano mag-withdraw?",
      "th": "ถอนเงินอย่างไร?",
      "ms": "Bagaimana untuk mengeluarkan wang?",
      "id": "Bagaimana cara menarik dana?",
      "vi": "Rút tiền như thế nào?"
    },
    "到「錢包」的提款分頁,需先通過身分驗證並選擇提款地址。": {
      "zh-Hans": "到“钱包”的提款分页,需先通过身份验证并选择提款地址。",
      "en": "Open the Withdraw tab in Wallet. You must pass identity verification first and choose a withdrawal address.",
      "fil": "Buksan ang Withdraw tab sa Wallet. Kailangan munang makapasa sa identity verification at pumili ng withdrawal address.",
      "th": "ไปที่แท็บถอนเงินในกระเป๋าเงิน ต้องผ่านการยืนยันตัวตนและเลือกที่อยู่ถอนเงินก่อน",
      "ms": "Buka tab Pengeluaran di Dompet. Anda perlu lulus pengesahan identiti dan memilih alamat pengeluaran terlebih dahulu.",
      "id": "Buka tab Penarikan di Dompet. Anda harus lolos verifikasi identitas dan memilih alamat penarikan terlebih dahulu.",
      "vi": "Vào tab Rút tiền trong Ví. Cần xác minh danh tính và chọn địa chỉ rút trước."
    },
    "為何需要身分驗證?": {
      "zh-Hans": "为何需要身份验证?",
      "en": "Why is identity verification required?",
      "fil": "Bakit kailangan ang identity verification?",
      "th": "ทำไมต้องยืนยันตัวตน?",
      "ms": "Mengapa pengesahan identiti diperlukan?",
      "id": "Mengapa verifikasi identitas diperlukan?",
      "vi": "Vì sao cần xác minh danh tính?"
    },
    "這是合規要求,提款前需先完成身分驗證。": {
      "zh-Hans": "这是合规要求,提款前需先完成身份验证。",
      "en": "This is a compliance requirement. You must complete identity verification before withdrawing.",
      "fil": "Ito ay requirement sa compliance. Kailangang kumpletuhin ang identity verification bago mag-withdraw.",
      "th": "เป็นข้อกำหนดด้านการปฏิบัติตามกฎระเบียบ ต้องยืนยันตัวตนให้เสร็จก่อนถอนเงิน",
      "ms": "Ini keperluan pematuhan. Anda mesti melengkapkan pengesahan identiti sebelum mengeluarkan wang.",
      "id": "Ini persyaratan kepatuhan. Anda harus menyelesaikan verifikasi identitas sebelum menarik dana.",
      "vi": "Đây là yêu cầu tuân thủ. Bạn cần hoàn tất xác minh danh tính trước khi rút tiền."
    },
    "如何參加活動?": {
      "zh-Hans": "如何参加活动?",
      "en": "How do I join a promotion?",
      "fil": "Paano sumali sa promo?",
      "th": "เข้าร่วมโปรโมชันอย่างไร?",
      "ms": "Bagaimana untuk menyertai promosi?",
      "id": "Bagaimana cara ikut promo?",
      "vi": "Tham gia khuyến mãi như thế nào?"
    },
    "進入活動詳情頁,按「立即參加」即可。": {
      "zh-Hans": "进入活动详情页,按“立即参加”即可。",
      "en": "Open the promotion details page and tap Join now.",
      "fil": "Buksan ang pahina ng detalye ng promo at i-tap ang Sumali na.",
      "th": "เปิดหน้ารายละเอียดโปรโมชันแล้วกดเข้าร่วมทันที",
      "ms": "Buka halaman butiran promosi dan tekan Sertai sekarang.",
      "id": "Buka halaman detail promo lalu tekan Ikut sekarang.",
      "vi": "Vào trang chi tiết khuyến mãi và bấm Tham gia ngay."
    },
    "忘記密碼怎麼辦?": {
      "zh-Hans": "忘记密码怎么办?",
      "en": "What if I forget my password?",
      "fil": "Paano kung nakalimutan ko ang password?",
      "th": "ลืมรหัสผ่านต้องทำอย่างไร?",
      "ms": "Bagaimana jika saya lupa kata laluan?",
      "id": "Bagaimana jika lupa kata sandi?",
      "vi": "Quên mật khẩu thì làm sao?"
    },
    "在登入視窗點「忘記密碼?」,依步驟重設密碼。": {
      "zh-Hans": "在登录窗口点“忘记密码?”,按步骤重设密码。",
      "en": "In the log-in window, tap Forgot password and follow the steps to reset it.",
      "fil": "Sa log-in window, i-tap ang Nakalimutan ang password at sundin ang mga hakbang para i-reset.",
      "th": "ในหน้าต่างเข้าสู่ระบบ กดลืมรหัสผ่าน แล้วทำตามขั้นตอนเพื่อรีเซ็ต",
      "ms": "Dalam tetingkap log masuk, tekan Lupa kata laluan dan ikut langkah untuk menetapkan semula.",
      "id": "Di jendela login, tekan Lupa kata sandi lalu ikuti langkah untuk mengatur ulang.",
      "vi": "Trong cửa sổ đăng nhập, bấm Quên mật khẩu và làm theo các bước để đặt lại."
    },
    "VIP 怎麼升級?": {
      "zh-Hans": "VIP 怎么升级?",
      "en": "How do I level up my VIP?",
      "fil": "Paano mag-level up ang VIP?",
      "th": "อัปเกรด VIP อย่างไร?",
      "ms": "Bagaimana untuk menaik taraf VIP?",
      "id": "Bagaimana cara naik level VIP?",
      "vi": "Nâng cấp VIP như thế nào?"
    },
    "經驗值累積到門檻即可升級,詳見 VIP 頁。": {
      "zh-Hans": "累积经验即可升级,详见 VIP 页。",
      "en": "Earn enough experience to level up. See the VIP page for details.",
      "fil": "Mag-ipon ng sapat na experience para mag-level up. Tingnan ang VIP page para sa detalye.",
      "th": "สะสมค่าประสบการณ์ให้ครบก็อัปเกรดได้ ดูรายละเอียดที่หน้า VIP",
      "ms": "Kumpul pengalaman yang mencukupi untuk naik taraf. Lihat halaman VIP untuk butiran.",
      "id": "Kumpulkan pengalaman yang cukup untuk naik level. Lihat halaman VIP untuk detail.",
      "vi": "Tích lũy đủ kinh nghiệm là lên cấp. Xem chi tiết ở trang VIP."
    }
  });
})(window);
