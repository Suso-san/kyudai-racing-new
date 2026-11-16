/* ==========================================================================
   サイト共通設定（広報チームが編集するファイル）
   --------------------------------------------------------------------------
   ・「"」と「"」の間だけを書き換えてください。行末の「,」は消さないでください。
   ・"PLACEHOLDER" や "XXXX" が入ったままの項目、空（""）の項目は「未設定」として扱われ、
     サイト上では【要設定】と表示されます（リンク切れにはなりません）。
   ・くわしい手順は README.md を見てください。
   ========================================================================== */
window.SITE_CONFIG = {
  // 公開URL（末尾に / を付けない）
  siteUrl: "https://www.kyudai-racing.com",

  // Googleアナリティクス4 の測定ID（例："G-AB12CD34EF"）。未設定の間は計測タグを読み込みません
  ga4MeasurementId: "G-XXXXXXXXXX",

  // お問い合わせ用Googleフォームの「埋め込み用URL」
  // Googleフォーム → 送信 → 「<>」タブ → src="..." の中身を貼り付ける
  googleFormEmbedUrl: "https://docs.google.com/forms/d/e/PLACEHOLDER_FORM_ID/viewform?embedded=true",
  // フォームの高さ（px）。スクロールバーが出るときは数字を大きくする
  googleFormHeight: 1200,

  // SNS・連絡先のURL
  links: {
    instagram: "https://www.instagram.com/PLACEHOLDER",   // InstagramのプロフィールURL
    line: "https://line.me/ti/g2/PLACEHOLDER",            // LINEオープンチャットの招待URL
    discord: "https://discord.gg/PLACEHOLDER",            // Discordの招待URL（期限なしのもの）
    x: "",                                                // X（旧Twitter）※使わないなら空のまま
    youtube: ""                                           // YouTube ※使わないなら空のまま
  },

  // 連絡用メールアドレス（例："info@kyudai-racing.com"）。載せないなら空のまま
  email: "",

  // 写真の差し替え：assets/img/ に WebP 画像を入れて、ここにパスを書くとグレーの箱が写真に変わります
  // 例）hero: "assets/img/hero.webp",
  photos: {
    hero: "",               // トップ：メイン写真（16:9・横1600px以上）
    homeAbout: "",          // トップ：チーム紹介の写真（4:3）
    aboutTeam: "",          // チームについて：集合写真（16:9）
    machine: "",            // マシン・活動：車両の写真または3Dモデル画像（16:9）
    activityDesign: "",     // マシン・活動：設計・解析の様子（4:3）
    activityBuild: "",      // マシン・活動：製作の様子（4:3）
    activityTest: "",       // マシン・活動：走行・評価の様子（4:3）
    activityManagement: "", // マシン・活動：ミーティング・広報活動の様子（4:3）
    join: "",               // メンバー募集：活動風景（16:9）
    sponsorsLeader: "",     // スポンサー：代表の顔写真（1:1）
    sponsorsLogoArea: ""    // スポンサー：マシンのロゴ掲載位置イメージ（16:9）
  }
};
