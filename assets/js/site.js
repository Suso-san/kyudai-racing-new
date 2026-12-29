/* ==========================================================================
   Kyudai Racing 公式サイト 共通スクリプト
   --------------------------------------------------------------------------
   このファイルがやること
     1. 共通ヘッダー・フッターを全ページに差し込む（ナビの変更はここ1か所）
     2. data/site-config.js の設定（SNSのURL・写真・フォーム・GA4）をページに反映する
     3. data/*.json（ニュース・スポンサー・メンバー）を読み込んで表示する
   ふだんの更新でこのファイルを触る必要はありません。
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 基本設定 ---------- */
  // サイトのルートURL。このファイル（assets/js/site.js）の場所から自動で求めるので、
  // 独自ドメイン直下でも https://〇〇.github.io/リポジトリ名/ でも同じファイルのまま動く。
  var ROOT = new URL('../../', document.currentScript.src).href;
  var CONFIG = window.SITE_CONFIG || {};
  var DEFAULT_LANG = 'ja';
  var LANG = (document.documentElement.lang || DEFAULT_LANG).toLowerCase().split('-')[0];
  // 英語版を追加するときは /en/ 以下に同じ構成でページを置く（README参照）
  var LANG_PREFIX = LANG === DEFAULT_LANG ? '' : LANG + '/';
  // 新着マーク（NEW）を付ける日数
  var NEW_DAYS = 30;

  var PAGES = {
    home: '',
    about: 'about/',
    activities: 'activities/',
    news: 'news/',
    join: 'join/',
    sponsors: 'sponsors/',
    contact: 'contact/'
  };

  /* ---------- 文言（ja = 日本語ページ、en = 英語ページ /en/ で使われる） ---------- */
  var STRINGS = {
    ja: {
      homeLabel: 'Kyudai Racing ホーム',
      logoAlt: 'Kyudai Racing ロゴ',
      menu: 'メニュー',
      navLabel: 'グローバルナビゲーション',
      nav: {
        about: 'チーム紹介',
        activities: 'マシン・活動',
        news: 'ニュース',
        join: '入部案内',
        sponsors: 'スポンサー',
        contact: 'お問い合わせ'
      },
      footerAbout: 'Kyudai Racing は、九州大学ロボット技術研究会に所属する学生フォーミュラチームです。2028年の学生フォーミュラ日本大会での車検合格を目標に活動しています。',
      footerMenu: 'MENU',
      footerFollow: 'FOLLOW US',
      footerHome: 'ホーム',
      langLabel: '言語を切り替える',
      langNames: { ja: '日本語', en: 'English' },
      privacy: '個人情報の取り扱い',
      newTab: '（新しいタブで開きます）',
      unset: '【要設定：{name}】',
      linkNames: {
        instagram: 'InstagramのURL',
        x: 'XのURL',
        email: 'メールアドレス',
        form: 'GoogleフォームのURL'
      },
      instagram: 'Instagram',
      igLead: '日々の活動の様子は Instagram で発信しています。',
      igButton: 'Instagramで最新情報を見る',
      igMore: 'Instagram でもっと見る',
      igPostAlt: 'Instagram の投稿',
      loadError: 'データを読み込めませんでした（{file}）。',
      loadErrorSyntax: '{file} の書き方に誤りがあります。カンマ「,」や引用符「"」の抜けがないか確認してください。',
      loadErrorLocal: 'パソコン上でファイルを直接開いた場合は表示されません。README の「手元で確認する」を参照してください。',
      newsEmpty: 'お知らせはまだありません。',
      newsAll: 'すべて',
      newsNew: 'NEW',
      newsFilterLabel: 'カテゴリで絞り込む',
      newsBack: 'ニュース一覧へ',
      newsNotFound: 'お探しの記事は見つかりませんでした。',
      newsMore: '関連リンクを開く',
      sponsorsLabel: "We're looking for our first sponsors",
      sponsorsEmpty: '協賛企業を募集しています',
      sponsorsEmptyLead: 'Kyudai Racing は、活動を一緒に支えてくださる最初の協賛企業・団体を募集しています。',
      sponsorsEmptyHome: '協賛のご案内を見る',
      sponsorsEmptyPage: '協賛について問い合わせる',
      sponsorsThanks: 'Kyudai Racing の活動は、皆さまのご協賛に支えられています。',
      sponsorsListTitle: 'ご協賛いただいている皆さま',
      sponsorLogoAlt: '{name} ロゴ',
      membersEmpty: 'メンバー紹介は準備中です。',
      memberPhotoAlt: '{name}の写真',
      memberPhotoPh: '写真 1:1',
      formTitle: 'お問い合わせフォーム（Googleフォーム）',
      formOpen: 'フォームが表示されない場合は、こちらから開いてください',
      formUnset: '【要設定：GoogleフォームのURL】ここにお問い合わせフォームが表示されます（data/site-config.js の googleFormEmbedUrl）',
      emailUnset: '【要記入：連絡用メールアドレス】'
    },

    // 英語ページ（/en/）の文言
    en: {
      homeLabel: 'Kyudai Racing home',
      logoAlt: 'Kyudai Racing logo',
      menu: 'Menu',
      navLabel: 'Main navigation',
      nav: {
        about: 'About',
        activities: 'Machine & Activities',
        news: 'News',
        join: 'Join',
        sponsors: 'Sponsors',
        contact: 'Contact'
      },
      footerAbout: 'Kyudai Racing is the student formula team of the Robotics Technology Club at Kyushu University. Our goal is to pass technical inspection at Student Formula Japan in 2028.',
      footerMenu: 'MENU',
      footerFollow: 'FOLLOW US',
      footerHome: 'Home',
      langLabel: 'Change language',
      langNames: { ja: '日本語', en: 'English' },
      privacy: 'Privacy',
      newTab: ' (opens in a new tab)',
      unset: '[TBD: {name}]',
      linkNames: {
        instagram: 'Instagram URL',
        x: 'X URL',
        email: 'e-mail address',
        form: 'Google Form URL'
      },
      instagram: 'Instagram',
      igLead: 'We share our day-to-day work on Instagram.',
      igButton: 'See our latest on Instagram',
      igMore: 'More on Instagram',
      igPostAlt: 'Instagram post',
      loadError: 'Could not load the data ({file}).',
      loadErrorSyntax: '{file} has a formatting error. Check for a missing comma "," or quotation mark.',
      loadErrorLocal: 'Data does not load when the file is opened directly from your computer. See "Checking locally" in the README.',
      newsEmpty: 'No news yet.',
      newsAll: 'All',
      newsNew: 'NEW',
      newsFilterLabel: 'Filter by category',
      newsBack: 'Back to News',
      newsNotFound: 'We could not find that article.',
      newsMore: 'Open related link',
      sponsorsLabel: 'Sponsorship',
      sponsorsEmpty: "We're looking for our first sponsors",
      sponsorsEmptyLead: 'Kyudai Racing is looking for its first sponsors to support our work.',
      sponsorsEmptyHome: 'Become a sponsor',
      sponsorsEmptyPage: 'Ask about sponsorship',
      sponsorsThanks: 'Kyudai Racing is made possible by the support of our sponsors.',
      sponsorsListTitle: 'Our sponsors',
      sponsorLogoAlt: '{name} logo',
      membersEmpty: 'Member profiles are coming soon.',
      memberPhotoAlt: 'Photo of {name}',
      memberPhotoPh: 'Photo 1:1',
      formTitle: 'Contact form (Google Form)',
      formOpen: 'If the form does not appear, open it here',
      formUnset: '[TBD: Google Form URL] The contact form will appear here (googleFormEmbedUrlEn or googleFormEmbedUrl in data/site-config.js)',
      emailUnset: '[TBD: contact e-mail address]'
    }
  };
  var T = STRINGS[LANG] || STRINGS[DEFAULT_LANG];

  /* ---------- 小さな道具 ---------- */
  function isSet(value) {
    return typeof value === 'string' && value.trim() !== '' && !/PLACEHOLDER|XXXX/i.test(value);
  }

  function pageUrl(key) {
    return ROOT + LANG_PREFIX + PAGES[key];
  }

  // データファイルに書かれた画像パス（例：assets/img/news/a.webp）を実際のURLにする
  function assetUrl(path) {
    if (/^(https?:)?\/\//.test(path)) return path;
    return ROOT + String(path).replace(/^\.?\/+/, '');
  }

  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, function (_, key) {
      return values[key] == null ? '' : values[key];
    });
  }

  // 要素を作る：el('a', { class: 'btn', href: '...' }, ['文字', 子要素])
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (name) {
      var value = attrs[name];
      if (value === null || value === undefined || value === false) return;
      node.setAttribute(name, value === true ? '' : value);
    });
    [].concat(children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
    });
    return node;
  }

  // データの項目を言語に合わせて取り出す（英語版では title_en があればそれを使い、空なら日本語を使う）
  function hasValue(value) {
    if (Array.isArray(value)) return value.some(function (v) { return String(v).trim() !== ''; });
    return value !== undefined && value !== null && String(value).trim() !== '';
  }

  function tr(item, field) {
    var localized = item[field + '_' + LANG];
    return LANG !== DEFAULT_LANG && hasValue(localized) ? localized : item[field];
  }

  // 英語ページで日本語のまま表示している項目には lang="ja" を付ける（読み上げソフトが正しく読むため）
  function fallbackLang(item, field) {
    return LANG !== DEFAULT_LANG && !hasValue(item[field + '_' + LANG]) && hasValue(item[field]) ? DEFAULT_LANG : null;
  }

  // 言語切り替え：いま見ているページの、もう一方の言語版の URL
  function langUrl(lang) {
    var prefix = lang === DEFAULT_LANG ? '' : lang + '/';
    if (document.body.getAttribute('data-page') === '404') return ROOT + prefix;
    var here = location.href.split('#')[0];
    var rel = here.indexOf(ROOT) === 0 ? here.slice(ROOT.length) : '';
    if (LANG_PREFIX && rel.indexOf(LANG_PREFIX) === 0) rel = rel.slice(LANG_PREFIX.length);
    return ROOT + prefix + rel;
  }

  function langSwitch() {
    return el('div', { class: 'lang-switch', role: 'group', 'aria-label': T.langLabel },
      ['ja', 'en'].map(function (lang) {
        return el('a', {
          class: 'lang-switch__link',
          href: langUrl(lang),
          hreflang: lang,
          lang: lang,
          'aria-label': T.langNames[lang],
          'aria-current': lang === LANG ? 'true' : null,
          'data-cta': 'lang-' + lang
        }, lang.toUpperCase());
      }));
  }

  function setExternal(link) {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    link.appendChild(el('span', { class: 'visually-hidden' }, T.newTab));
  }

  /* ---------- 1. ヘッダー・フッター ---------- */
  // チームロゴ（円形・背景透明）。横に「Kyudai Racing」の文字を並べて使う
  function logoImage(size) {
    return el('img', {
      class: 'logo__img', src: ROOT + 'assets/img/logo.webp', alt: T.logoAlt, width: String(size), height: String(size), decoding: 'async'
    });
  }

  // チーム名のロゴ。フッターは背景が濃いので白文字版を使う
  function logoLink(size, nameFile) {
    return el('a', { class: 'logo', href: pageUrl('home'), 'aria-label': T.homeLabel }, [
      logoImage(size),
      el('img', { class: 'logo__name', src: ROOT + 'assets/img/' + nameFile, alt: 'Kyudai Racing', width: '765', height: '105' })
    ]);
  }

  // ヘッダー：ロゴ＋メニュー（チーム紹介／マシン・活動／ニュース／入部案内／スポンサー）
  function renderHeader() {
    var header = document.getElementById('site-header');
    if (!header) return;
    var current = document.body.getAttribute('data-page');

    var items = ['about', 'activities', 'news', 'join', 'sponsors'].map(function (key) {
      return el('li', {}, el('a', {
        class: 'global-nav__link',
        href: pageUrl(key),
        'aria-current': current === key ? 'page' : null
      }, T.nav[key]));
    });
    items.push(el('li', { class: 'global-nav__lang' }, langSwitch()));

    var nav = el('nav', { class: 'global-nav', id: 'global-nav', 'aria-label': T.navLabel },
      el('ul', { class: 'global-nav__list' }, items));
    var toggle = el('button', {
      class: 'nav-toggle', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'global-nav'
    }, [el('span', { class: 'nav-toggle__icon', 'aria-hidden': 'true' }), el('span', { class: 'visually-hidden' }, T.menu)]);

    function setOpen(open) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    header.textContent = '';
    header.appendChild(el('div', { class: 'container site-header__inner' }, [logoLink(40, 'team-name.svg'), toggle, nav]));
  }

  // フッター：SNS・問い合わせ・著作権表記（＋メニュー）
  function renderFooter() {
    var footer = document.getElementById('site-footer');
    if (!footer) return;

    var menu = [el('li', {}, el('a', { href: pageUrl('home') }, T.footerHome))].concat(
      ['about', 'activities', 'news', 'join', 'sponsors', 'contact'].map(function (key) {
        return el('li', {}, el('a', { href: pageUrl(key) }, T.nav[key]));
      })
    );

    // 公式の SNS：Instagram と X
    var handle = instagramHandle();
    var sns = [el('li', {}, el('a', { 'data-link': 'instagram', 'data-cta': 'footer-instagram' },
      T.instagram + (handle ? ' ' + handle : ''))),
      el('li', {}, el('a', { 'data-link': 'x', 'data-cta': 'footer-x' }, 'X @KyudaiRacing'))];

    footer.textContent = '';
    footer.appendChild(el('div', { class: 'container' }, [
      el('div', { class: 'site-footer__grid' }, [
        el('div', {}, [
          logoLink(48, 'team-name-white.svg'),
          el('p', { class: 'site-footer__about' }, T.footerAbout)
        ]),
        el('nav', { 'aria-label': T.footerMenu }, [
          el('p', { class: 'site-footer__heading' }, T.footerMenu),
          el('ul', { class: 'site-footer__links' }, menu)
        ]),
        el('div', {}, [
          el('p', { class: 'site-footer__heading' }, T.footerFollow),
          el('ul', { class: 'site-footer__sns' }, sns),
          el('p', { class: 'site-footer__contact' },
            el('a', { class: 'btn btn--ghost', href: pageUrl('contact'), 'data-cta': 'footer-contact' }, T.nav.contact))
        ])
      ]),
      el('div', { class: 'site-footer__bottom' }, [
        el('a', { href: pageUrl('contact') + '#privacy' }, T.privacy),
        el('small', {}, '© ' + new Date().getFullYear() + ' Kyudai Racing')
      ])
    ]));
  }

  /* ---------- 2. 設定ファイルの反映 ---------- */
  // <a data-link="instagram"> のように書いたリンクに、設定ファイルのURLを入れる
  // 引数を渡すと、その要素の中だけに適用する（あとから追加した部分に使う）
  function applyLinks(scope) {
    var root = scope || document;
    var links = CONFIG.links || {};
    root.querySelectorAll('a[data-link]').forEach(function (a) {
      var key = a.getAttribute('data-link');
      var url = '';
      if (key === 'email') {
        url = isSet(CONFIG.email) ? 'mailto:' + CONFIG.email : '';
      } else if (key === 'form') {
        url = isSet(formUrl()) ? formUrl().replace(/([?&])embedded=true&?/, '$1').replace(/[?&]$/, '') : '';
      } else {
        url = isSet(links[key]) ? links[key] : '';
      }

      if (url) {
        a.setAttribute('href', url);
        if (key !== 'email') setExternal(a);
      } else {
        a.removeAttribute('href');
        a.setAttribute('aria-disabled', 'true');
        a.classList.add('is-unset');
        a.appendChild(el('span', { class: 'todo' }, fill(T.unset, { name: T.linkNames[key] || key })));
      }
    });

    root.querySelectorAll('[data-email-text]').forEach(function (node) {
      node.textContent = '';
      if (isSet(CONFIG.email)) {
        node.appendChild(el('a', { href: 'mailto:' + CONFIG.email }, CONFIG.email));
      } else {
        node.appendChild(el('span', { class: 'todo' }, T.emailUnset));
      }
    });
  }

  // <div class="ph" data-photo="hero"> のグレーの箱を、設定ファイルの写真に差し替える
  function applyPhotos() {
    var photos = CONFIG.photos || {};
    document.querySelectorAll('[data-photo]').forEach(function (box) {
      var src = photos[box.getAttribute('data-photo')];
      if (!isSet(src)) return;
      var img = el('img', {
        src: assetUrl(src),
        alt: box.getAttribute('data-alt') || '',
        decoding: 'async',
        loading: box.hasAttribute('data-eager') ? null : 'lazy'
      });
      box.textContent = '';
      box.classList.add('ph--filled');
      box.appendChild(img);
    });
  }

  // <div data-photo-reel="activities"> に、設定ファイルの写真（複数）を横に流して並べる。未設定ならグレーの枠を並べる
  function applyPhotoReels() {
    var photos = CONFIG.photos || {};
    document.querySelectorAll('[data-photo-reel]').forEach(function (box) {
      var sources = [].concat(photos[box.getAttribute('data-photo-reel')] || []).filter(isSet);
      var items = sources.slice();
      while (items.length < 5) items = items.concat(sources.length ? sources : ['']); // 画面の幅が埋まる枚数まで繰り返す

      // 同じ並びを2つつなぎ、ちょうど半分動いたところで最初に戻すと、切れ目なく流れて見える
      box.textContent = '';
      box.appendChild(el('div', { class: 'reel__track' }, [false, true].map(function (isCopy) {
        return el('ul', { 'aria-hidden': isCopy ? 'true' : null }, items.map(function (src, index) {
          var isRepeat = isCopy || index >= sources.length;
          return el('li', {}, src
            ? el('img', { src: assetUrl(src), alt: isRepeat ? '' : box.getAttribute('data-alt') || '', decoding: 'async' })
            : box.getAttribute('data-label'));
        }));
      })));
    });
  }

  // 英語ページでは googleFormEmbedUrlEn があればそれを、なければ日本語のフォームを使う
  function formUrl() {
    if (LANG !== DEFAULT_LANG && isSet(CONFIG.googleFormEmbedUrlEn)) return CONFIG.googleFormEmbedUrlEn;
    return CONFIG.googleFormEmbedUrl;
  }

  function applyForm() {
    var box = document.querySelector('[data-google-form]');
    if (!box) return;
    box.textContent = '';
    if (!isSet(formUrl())) {
      box.appendChild(el('div', { class: 'ph' }, el('span', {}, T.formUnset)));
      return;
    }
    box.appendChild(el('iframe', {
      src: formUrl(),
      title: T.formTitle,
      height: String(CONFIG.googleFormHeight || 1200),
      loading: 'lazy'
    }));
    var open = el('a', { 'data-link': 'form', 'data-cta': 'contact-form-open' }, T.formOpen);
    box.appendChild(el('p', { class: 'form-embed__foot' }, open));
  }

  // Googleアナリティクス4（測定IDが設定されているときだけ読み込む）
  function applyAnalytics() {
    var id = CONFIG.ga4MeasurementId;
    if (isSet(id)) {
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      document.head.appendChild(tag);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', id);
    }
    // data-cta を付けたボタンのクリックを「cta_click」イベントとして記録する
    // （構成書のゴール「入部の問い合わせ」「協賛の問い合わせ」の件数を測るため）
    document.addEventListener('click', function (event) {
      var target = event.target.closest && event.target.closest('[data-cta]');
      if (!target || typeof window.gtag !== 'function') return;
      window.gtag('event', 'cta_click', {
        cta_id: target.getAttribute('data-cta'),
        link_url: target.getAttribute('href') || ''
      });
    });
  }

  /* ----- Instagram フィード ----- */
  // Instagram の URL からアカウント名（@〇〇）を取り出す
  function instagramHandle() {
    var match = /instagram\.com\/([A-Za-z0-9._]+)/.exec((CONFIG.links || {}).instagram || '');
    return match ? '@' + match[1] : '';
  }

  // data/site-config.js の instagramFeedEmbed に貼った埋め込みコードを、<div data-instagram-feed> に表示する。
  // 未設定のときは「Instagramで最新情報を見る」ボタンを表示する。
  function instagramEmbedCode() {
    return isSet(CONFIG.instagramFeedEmbed) ? CONFIG.instagramFeedEmbed.trim() : '';
  }

  function instagramCta(cta) {
    return el('div', { class: 'ig-cta' }, [
      el('p', { class: 'ig-cta__handle', lang: 'en' }, instagramHandle() || T.instagram),
      el('p', {}, T.igLead),
      el('p', { class: 'ig-cta__action' }, el('a', { class: 'btn', 'data-link': 'instagram', 'data-cta': cta }, T.igButton))
    ]);
  }

  function instagramMore(cta, className) {
    return el('p', { class: className },
      el('a', { 'data-link': 'instagram', 'data-cta': cta + '-more' }, T.igMore + (instagramHandle() ? '（' + instagramHandle() + '）' : '')));
  }

  function applyInstagramFeeds() {
    var code = instagramEmbedCode();

    document.querySelectorAll('[data-instagram-feed]').forEach(function (box) {
      var cta = box.getAttribute('data-cta-id') || 'instagram-feed';
      box.textContent = '';

      if (!code) {
        box.appendChild(instagramCta(cta));
        return;
      }

      // innerHTML で入れた <script> は動かないので、同じ内容の <script> を作り直す（ページに入った時点で実行される）
      var holder = el('div', { class: 'ig-feed__embed' });
      holder.innerHTML = code;
      holder.querySelectorAll('script').forEach(function (old) {
        var script = document.createElement('script');
        Array.prototype.forEach.call(old.attributes, function (attr) {
          script.setAttribute(attr.name, attr.value);
        });
        script.async = false;
        script.text = old.text;
        old.parentNode.replaceChild(script, old);
      });
      box.appendChild(holder);
      box.appendChild(instagramMore(cta, 'ig-feed__more'));
    });
  }

  // ホーム：Behold のフィードから最新の投稿を読み込み、サイトのデザインで <div data-instagram-posts="件数"> に並べる。
  // フィード ID は instagramFeedEmbed の feed-id="..." から取り出す。読み込めないときはボタンを表示する
  function applyInstagramPosts() {
    document.querySelectorAll('[data-instagram-posts]').forEach(function (box) {
      var cta = box.getAttribute('data-cta-id') || 'instagram-posts';
      var feed = instagramEmbedCode().match(/feed-id="([\w-]+)"/);

      function show(nodes) {
        box.textContent = '';
        nodes.forEach(function (node) { box.appendChild(node); });
      }

      if (!feed) return show([instagramCta(cta)]);

      fetch('https://feeds.behold.so/' + feed[1])
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.json();
        })
        .then(function (data) {
          var posts = pickList(data, 'posts').filter(function (post) {
            return post && post.sizes && post.sizes.large && post.sizes.medium && /^https:/.test(post.permalink);
          }).slice(0, Number(box.getAttribute('data-instagram-posts')) || 5);
          if (!posts.length) throw new Error('no posts');

          show([
            el('ul', { class: 'ig-posts__grid' }, posts.map(function (post, index) {
              var caption = String(post.prunedCaption || post.caption || '').trim().split('\n')[0].slice(0, 80);
              var link = el('a', { href: post.permalink, 'data-cta': cta + '-post' }, el('img', {
                src: post.sizes[index === 0 ? 'large' : 'medium'].mediaUrl,
                alt: caption || T.igPostAlt,
                lang: caption ? DEFAULT_LANG : null,
                loading: 'lazy',
                decoding: 'async'
              }));
              setExternal(link);
              return el('li', { class: 'ig-posts__item' }, link);
            })),
            instagramMore(cta, 'ig-posts__more')
          ]);
          applyLinks(box);
        })
        .catch(function (error) {
          console.warn('Instagram:', error);
          show([instagramCta(cta)]);
          applyLinks(box);
        });
    });
  }

  // 画面に入った要素に .in を付ける（ホームの線やコースの動きに使う）
  function initReveal() {
    var targets = document.querySelectorAll('[data-reveal]');
    if (!targets.length || !('IntersectionObserver' in window)) return;
    document.documentElement.classList.add('js');
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.2 });
    targets.forEach(function (target) { observer.observe(target); });
  }

  /* ---------- 3. データファイルの読み込み ---------- */
  var dataCache = {};

  function loadData(name) {
    if (!dataCache[name]) {
      dataCache[name] = fetch(ROOT + 'data/' + name + '.json', { cache: 'no-cache' })
        .then(function (response) {
          if (!response.ok) throw new Error('HTTP ' + response.status);
          return response.text();
        })
        .then(function (text) {
          try {
            return JSON.parse(text);
          } catch (error) {
            error.isSyntax = true;
            throw error;
          }
        });
    }
    return dataCache[name];
  }

  // { "news": [...] } でも [...] でも受け付ける
  function pickList(data, key) {
    if (Array.isArray(data)) return data;
    return data && Array.isArray(data[key]) ? data[key] : [];
  }

  function showStatus(container, message) {
    container.textContent = '';
    container.appendChild(el('p', { class: 'data-status' }, message));
  }

  function showError(container, name, error) {
    var file = 'data/' + name + '.json';
    var message = fill(error && error.isSyntax ? T.loadErrorSyntax : T.loadError, { file: file });
    if (location.protocol === 'file:') message += ' ' + T.loadErrorLocal;
    container.textContent = '';
    container.appendChild(el('p', { class: 'data-status', role: 'alert' }, message));
    if (window.console) console.error('[Kyudai Racing] ' + file, error);
  }

  /* ----- ニュース ----- */
  // 日付の書き方：2026.10.23
  function formatDate(value) {
    var match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(value || ''));
    if (!match) return String(value || '');
    return match[1] + '.' + ('0' + match[2]).slice(-2) + '.' + ('0' + match[3]).slice(-2);
  }

  function isRecent(value) {
    var time = Date.parse(String(value || ''));
    return !isNaN(time) && Date.now() - time < NEW_DAYS * 24 * 60 * 60 * 1000;
  }

  function normalizeNews(data) {
    var used = {};
    var posts = pickList(data, 'news')
      .filter(function (post) { return post && post.title && !post.draft; })
      .map(function (post, index) {
        var id = String(post.id || post.date || 'post');
        used[id] = (used[id] || 0) + 1;
        if (used[id] > 1) id += '-' + used[id];
        var body = tr(post, 'body');
        if (typeof body === 'string') body = body.split(/\n{2,}/);
        return {
          id: id,
          index: index,
          date: String(post.date || ''),
          category: tr(post, 'category') || '',
          title: tr(post, 'title'),
          titleLang: fallbackLang(post, 'title'),
          bodyLang: fallbackLang(post, 'body'),
          summary: tr(post, 'summary') || '',
          body: Array.isArray(body) ? body : [],
          image: post.image || '',
          imageAlt: tr(post, 'imageAlt') || tr(post, 'title'),
          linkUrl: post.linkUrl || '',
          linkLabel: tr(post, 'linkLabel') || T.newsMore,
          isNew: false
        };
      })
      .sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return a.index - b.index;
      });
    // 新着マークは、いちばん新しい記事が30日以内のときに1つだけ付ける（アクセントは1画面に1か所まで）
    if (posts.length && isRecent(posts[0].date)) posts[0].isNew = true;
    return posts;
  }

  function newsMeta(post, className) {
    return el('span', { class: className }, [
      el('time', { datetime: post.date }, formatDate(post.date)),
      post.category && el('span', { class: 'tag' }, post.category),
      post.isNew && el('span', { class: 'new-mark' }, T.newsNew)
    ]);
  }

  // ニュースカード：写真16:9＋日付＋タイトル2行まで
  function newsCard(post) {
    var photo = isSet(post.image)
      ? el('span', { class: 'news-card__photo' },
          el('img', { src: assetUrl(post.image), alt: post.imageAlt, loading: 'lazy', decoding: 'async' }))
      : el('span', { class: 'news-card__photo news-card__photo--empty' });
    return el('li', {}, el('a', {
      class: 'news-card',
      href: pageUrl('news') + '?id=' + encodeURIComponent(post.id)
    }, [
      photo,
      newsMeta(post, 'news-card__meta'),
      el('span', { class: 'news-card__title', lang: post.titleLang }, post.title)
    ]));
  }

  function newsGrid(posts) {
    return el('ul', { class: 'news-grid' }, posts.map(newsCard));
  }

  // 本文中のURLを自動でリンクにし、改行を反映する
  function paragraph(text) {
    var p = el('p');
    String(text).split('\n').forEach(function (line, lineIndex) {
      if (lineIndex > 0) p.appendChild(el('br'));
      line.split(/(https?:\/\/[^\s<>"'）)]+)/g).forEach(function (part, partIndex) {
        if (!part) return;
        if (partIndex % 2 === 1) {
          var link = el('a', { href: part }, part);
          setExternal(link);
          p.appendChild(link);
        } else {
          p.appendChild(document.createTextNode(part));
        }
      });
    });
    return p;
  }

  // 記事：日付・写真・本文
  function renderArticle(container, post) {
    var foot = [];
    if (isSet(post.linkUrl)) {
      var more = el('a', { class: 'btn', href: post.linkUrl, 'data-cta': 'news-link' }, post.linkLabel);
      setExternal(more);
      foot.push(more);
    }
    foot.push(el('a', { class: 'btn btn--sub', href: pageUrl('news') }, T.newsBack));

    container.textContent = '';
    container.appendChild(el('article', { class: 'article' }, [
      newsMeta(post, 'article__meta'),
      el('h2', { class: 'article__title', lang: post.titleLang }, post.title),
      isSet(post.image) && el('figure', { class: 'article__image' },
        el('img', { src: assetUrl(post.image), alt: post.imageAlt, decoding: 'async' })),
      el('div', { class: 'article__body', lang: post.bodyLang }, post.body.map(paragraph)),
      el('div', { class: 'article__foot' }, foot)
    ]));

    document.title = post.title + '｜' + document.title;
    var description = document.querySelector('meta[name="description"]');
    if (description && (post.summary || post.body[0])) {
      description.setAttribute('content', post.summary || post.body[0]);
    }
  }

  function renderNewsIndex(container, posts) {
    container.textContent = '';
    if (!posts.length) return showStatus(container, T.newsEmpty);

    var categories = [];
    posts.forEach(function (post) {
      if (post.category && categories.indexOf(post.category) === -1) categories.push(post.category);
    });
    var listBox = el('div');

    function show(category) {
      listBox.textContent = '';
      listBox.appendChild(newsGrid(posts.filter(function (post) {
        return !category || post.category === category;
      })));
    }

    if (categories.length > 1) {
      var buttons = [''].concat(categories).map(function (category) {
        return el('button', {
          class: 'filter__btn', type: 'button', 'aria-pressed': category === '' ? 'true' : 'false', 'data-category': category
        }, category || T.newsAll);
      });
      var filter = el('div', { class: 'filter', role: 'group', 'aria-label': T.newsFilterLabel }, buttons);
      filter.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button) return;
        buttons.forEach(function (other) {
          other.setAttribute('aria-pressed', other === button ? 'true' : 'false');
        });
        show(button.getAttribute('data-category'));
      });
      container.appendChild(filter);
    }
    container.appendChild(listBox);
    show('');
  }

  function initNews() {
    var latest = document.querySelector('[data-news-latest]');
    var page = document.querySelector('[data-news-page]');
    if (!latest && !page) return;

    loadData('news').then(function (data) {
      var posts = normalizeNews(data);

      if (latest) {
        var limit = parseInt(latest.getAttribute('data-news-latest'), 10) || 3;
        latest.textContent = '';
        if (posts.length) latest.appendChild(newsGrid(posts.slice(0, limit)));
        else showStatus(latest, T.newsEmpty);
      }

      if (page) {
        var id = new URLSearchParams(location.search).get('id');
        var post = id && posts.filter(function (item) { return item.id === id; })[0];
        if (post) {
          renderArticle(page, post);
        } else {
          renderNewsIndex(page, posts);
          if (id) page.insertBefore(el('p', { class: 'data-status mb-3', role: 'alert' }, T.newsNotFound), page.firstChild);
        }
      }
    }).catch(function (error) {
      [latest, page].forEach(function (container) {
        if (container) showError(container, 'news', error);
      });
    });
  }

  /* ----- スポンサー ----- */
  function sponsorCard(sponsor) {
    var name = tr(sponsor, 'name');
    var hasLogo = isSet(sponsor.logo);
    var children = [
      el('span', { class: 'sponsor__logo' }, hasLogo
        ? el('img', { src: assetUrl(sponsor.logo), alt: fill(T.sponsorLogoAlt, { name: name }), loading: 'lazy', decoding: 'async' })
        : name),
      hasLogo && el('span', { class: 'sponsor__name' }, name)
    ];
    if (isSet(sponsor.url)) {
      var link = el('a', { class: 'sponsor', href: sponsor.url, 'data-cta': 'sponsor-link' }, children);
      setExternal(link);
      return el('li', {}, link);
    }
    return el('li', {}, el('div', { class: 'sponsor' }, children));
  }

  function initSponsors() {
    document.querySelectorAll('[data-sponsors]').forEach(function (container) {
      loadData('sponsors').then(function (data) {
        var sponsors = pickList(data, 'sponsors').filter(function (item) { return item && item.name && !item.draft; });
        var isStrip = container.getAttribute('data-sponsors') === 'strip';
        container.textContent = '';

        // 協賛企業が0件のとき：ロゴの一覧は出さず、「協賛企業を募集しています」を表示する
        if (!sponsors.length) {
          var action = isStrip
            ? el('a', { class: 'btn', href: pageUrl('sponsors'), 'data-cta': 'home-sponsors-recruit' }, T.sponsorsEmptyHome)
            : el('a', { class: 'btn', href: pageUrl('contact') + '#form', 'data-cta': 'sponsors-recruit-deck' }, T.sponsorsEmptyPage);
          container.appendChild(el('div', { class: 'recruit-panel' }, [
            el('span', { class: 'recruit-panel__label', lang: 'en' }, T.sponsorsLabel),
            el('p', { class: 'recruit-panel__title' }, T.sponsorsEmpty),
            el('p', {}, T.sponsorsEmptyLead),
            el('p', { class: 'recruit-panel__action' }, action)
          ]));
          return;
        }

        // トップページ：お礼の一文＋ロゴだけを並べる
        if (isStrip) {
          container.appendChild(el('p', { class: 'mb-3' }, T.sponsorsThanks));
          container.appendChild(el('ul', { class: 'sponsor-grid' }, sponsors.map(sponsorCard)));
          return;
        }

        container.appendChild(el('h3', { class: 'mb-3' }, T.sponsorsListTitle));

        // スポンサーページ：category ごとに見出しを付けて並べる（ファイルに書いた順）
        var groups = [];
        sponsors.forEach(function (sponsor) {
          var label = tr(sponsor, 'category') || '';
          var group = groups.filter(function (item) { return item.label === label; })[0];
          if (!group) groups.push(group = { label: label, items: [] });
          group.items.push(sponsor);
        });
        groups.forEach(function (group) {
          container.appendChild(el('div', { class: 'sponsor-group' }, [
            group.label && el('h4', { class: 'sponsor-group__title' }, group.label),
            el('ul', { class: 'sponsor-grid' }, group.items.map(sponsorCard))
          ]));
        });
      }).catch(function (error) {
        showError(container, 'sponsors', error);
      });
    });
  }

  /* ----- メンバー ----- */
  function initMembers() {
    var container = document.querySelector('[data-members]');
    if (!container) return;

    loadData('members').then(function (data) {
      var members = pickList(data, 'members').filter(function (item) { return item && item.name && !item.draft; });
      container.textContent = '';
      if (!members.length) return showStatus(container, T.membersEmpty);

      container.appendChild(el('ul', { class: 'member-grid' }, members.map(function (member) {
        var name = tr(member, 'name');
        var meta = [tr(member, 'department'), tr(member, 'grade')].filter(Boolean).join(LANG === DEFAULT_LANG ? '・' : ', ');
        var photo = isSet(member.photo)
          ? el('div', { class: 'ph ph--1x1 ph--filled' },
              el('img', { src: assetUrl(member.photo), alt: fill(T.memberPhotoAlt, { name: name }), loading: 'lazy', decoding: 'async' }))
          : el('div', { class: 'ph ph--1x1' }, el('span', {}, T.memberPhotoPh));
        return el('li', { class: 'member' }, [
          el('div', { class: 'member__photo' }, photo),
          el('div', { class: 'member__text' }, [
            tr(member, 'role') && el('p', { class: 'member__role', lang: fallbackLang(member, 'role') }, tr(member, 'role')),
            el('h3', { class: 'member__name', lang: fallbackLang(member, 'name') }, name),
            meta && el('p', { class: 'member__meta', lang: fallbackLang(member, 'department') }, meta),
            tr(member, 'comment') && el('p', { class: 'member__comment', lang: fallbackLang(member, 'comment') }, tr(member, 'comment'))
          ])
        ]);
      })));
    }).catch(function (error) {
      showError(container, 'members', error);
    });
  }

  /* ---------- 実行 ---------- */
  function init() {
    renderHeader();
    renderFooter();
    applyForm();
    applyInstagramFeeds();
    applyInstagramPosts();
    applyLinks();
    applyPhotos();
    applyPhotoReels();
    initReveal();
    applyAnalytics();
    initNews();
    initSponsors();
    initMembers();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
