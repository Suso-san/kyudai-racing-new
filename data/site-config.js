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
  googleFormEmbedUrl: "https://docs.google.com/forms/d/e/1FAIpQLSdRvq42bb_zvqvklH97G4VeJxb2AARKYu0944Z5ilgkELSoKg/viewform?embedded=true",
  // 英語ページ（/en/contact/）用の Google フォーム（英語で作ったもの）の埋め込み用URL。
  // 空のままなら、英語ページにも上の日本語のフォームが表示されます
  googleFormEmbedUrlEn: "",
  // フォームの高さ（px）。スクロールバーが出るときは数字を大きくする
  googleFormHeight: 2000,

  // SNS のURL（公式の SNS は Instagram と X）
  links: {
    instagram: "https://www.instagram.com/kyudai_racing_/",  // InstagramのプロフィールURL
    x: "https://x.com/KyudaiRacing"   // XのプロフィールURL
  },

  // Instagram フィードの埋め込みコード（トップ・ニュース・マシン・活動の3ページに、日本語・英語の両方で表示されます）
  // トップだけは、このコードの feed-id を使って最新5件をサイトのデザインで並べます（Behold のときだけ。ほかのサービスではボタン表示になります）
  // Behold や LightWidget などの無料サービスで作った「埋め込みコード」を、下の ` と ` の間にそのまま貼り付けます。
  // 手順は README.md の「Instagram フィードを表示する」を見てください。
  // 空のままの間は、代わりに「Instagramで最新情報を見る」ボタンが表示されます。
  // ※ パスワードやアクセストークンは絶対に貼らないでください（このファイルは誰でも見られます）。
  instagramFeedEmbed: `
    <behold-widget feed-id="ehMIRtE2uM1p5pCYVrj1"></behold-widget>
    <script>
      (() => {
        if(window.__bhldScript)return;window.__bhldScript=true;
        const d=document,s=d.createElement("script");s.type="module";
        s.src="https://w.behold.so/widget.js";setTimeout(()=>{d.head.append(s);},0);
      })();
    </script>
  `,

  // 連絡用メールアドレス（例："info@kyudai-racing.com"）。載せないなら空のまま
  email: "kyudairacing@gmail.com",

  // 写真の差し替え：assets/img/ に WebP 画像（1枚300KB以下）を入れて、ここにパスを書くとグレーの箱が写真に変わります
  // 例）hero: "assets/img/hero.webp",
  photos: {
    hero: "",               // トップ：メイン写真（横長・横1920px以上）画面いっぱいに表示。文字が左下に重なる
    activities: [           // トップ：「入部したい方へ」の下を横に流れる活動写真（3:2・横1200px・5枚くらい）
      // "assets/img/activity-1.webp",
      // "assets/img/activity-2.webp",
    ],
    partner: "",            // トップ：「協賛をご検討の企業様へ」の写真（縦長〜正方形・横1200px以上）マシンや作業の様子
    aboutTeam: "",          // チーム紹介：集合写真（16:9）笑顔のもの
    machine: "",            // マシン・活動：車両の写真または3Dモデル画像（16:9）※設計が固まり、ページのひな形を使うようになってから
    join: "",               // 入部案内：活動風景（16:9）
    sponsorsLeader: "assets/img/members/nagaoka-minami.png"      // スポンサー：代表の顔写真（1:1）
  }
};
