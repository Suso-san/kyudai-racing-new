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

  var PAGES = {
    home: '',
    about: 'about/',
    activities: 'activities/',
    news: 'news/',
    join: 'join/',
    sponsors: 'sponsors/',
    contact: 'contact/'
  };

  /* ---------- 文言（英語版を作るときは en: {...} を追加する） ---------- */
  var STRINGS = {
    ja: {
      homeLabel: 'Kyudai Racing ホーム',
      logoAlt: 'Kyudai Racing ロゴ',
      menu: 'メニュー',
      navLabel: 'グローバルナビゲーション',
      nav: {
        about: 'チームについて',
        activities: 'マシン・活動',
        news: 'ニュース',
        join: 'メンバー募集',
        sponsors: 'スポンサー',
        contact: 'お問い合わせ'
      },
      footerAbout: 'Kyudai Racing は、九州大学ロボット技術研究会に所属する学生フォーミュラチームです。2028年の学生フォーミュラ日本大会での車検通過を目標に活動しています。',
      footerMenu: 'MENU',
      footerFollow: 'FOLLOW US',
      footerHome: 'ホーム',
      privacy: '個人情報の取り扱い',
      newTab: '（新しいタブで開きます）',
      unset: '【要設定：{name}】',
      linkNames: {
        instagram: 'InstagramのURL',
        line: 'LINEオープンチャットのURL',
        discord: 'Discordの招待URL',
        x: 'XのURL',
        youtube: 'YouTubeのURL',
        email: 'メールアドレス',
        form: 'GoogleフォームのURL'
      },
      snsNames: { instagram: 'Instagram', x: 'X', youtube: 'YouTube' },
      loading: '読み込み中です…',
      loadError: 'データを読み込めませんでした（{file}）。',
      loadErrorSyntax: '{file} の書き方に誤りがあります。カンマ「,」や引用符「"」の抜けがないか確認してください。',
      loadErrorLocal: 'パソコン上でファイルを直接開いた場合は表示されません。README の「手元で確認する」を参照してください。',
      newsEmpty: 'お知らせはまだありません。',
      newsAll: 'すべて',
      newsFilterLabel: 'カテゴリで絞り込む',
      newsBack: 'ニュース一覧へ',
      newsNotFound: 'お探しの記事は見つかりませんでした。',
      newsMore: '関連リンクを開く',
      sponsorsEmpty: '現在、スポンサー様を募集しています。',
      sponsorLogoAlt: '{name} ロゴ',
      membersEmpty: 'メンバー紹介は準備中です。',
      memberPhotoAlt: '{name}の写真',
      memberPhotoPh: '顔写真（1:1）',
      formTitle: 'お問い合わせフォーム（Googleフォーム）',
      formOpen: 'フォームが表示されない場合は、こちらから開いてください',
      formUnset: '【要設定：GoogleフォームのURL】ここにお問い合わせフォームが表示されます（data/site-config.js の googleFormEmbedUrl）',
      emailUnset: '【要記入：連絡用メールアドレス】'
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

  // データの項目を言語に合わせて取り出す（英語版では title_en があればそれを使う）
  function tr(item, field) {
    var localized = item[field + '_' + LANG];
    return LANG !== DEFAULT_LANG && localized !== undefined && localized !== '' ? localized : item[field];
  }

  function setExternal(link) {
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
    link.appendChild(el('span', { class: 'visually-hidden' }, T.newTab));
  }

  /* ---------- 1. ヘッダー・フッター ---------- */
  // チームロゴ（円形・背景透明）。横に「KYUDAI RACING」の文字を並べて使う
  function logoImage(size) {
    return el('img', {
      class: 'logo__img', src: ROOT + 'assets/img/logo.webp', alt: T.logoAlt, width: String(size), height: String(size), decoding: 'async'
    });
  }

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
    items.push(el('li', { class: 'global-nav__cta' }, el('a', {
      class: 'btn',
      href: pageUrl('contact'),
      'aria-current': current === 'contact' ? 'page' : null,
      'data-cta': 'header-contact'
    }, T.nav.contact)));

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
    header.appendChild(el('div', { class: 'container site-header__inner' }, [
      el('a', { class: 'logo', href: pageUrl('home'), 'aria-label': T.homeLabel }, [
        logoImage(40),
        el('span', {}, 'KYUDAI RACING')
      ]),
      toggle,
      nav
    ]));
  }

  function renderFooter() {
    var footer = document.getElementById('site-footer');
    if (!footer) return;

    var menu = [el('li', {}, el('a', { href: pageUrl('home') }, T.footerHome))].concat(
      ['about', 'activities', 'news', 'join', 'sponsors', 'contact'].map(function (key) {
        return el('li', {}, el('a', { href: pageUrl(key) }, T.nav[key]));
      })
    );

    // Instagram は必須（未設定なら【要設定】を表示）。X・YouTube は設定したときだけ表示
    var sns = ['instagram', 'x', 'youtube'].filter(function (key) {
      return key === 'instagram' || isSet((CONFIG.links || {})[key]);
    }).map(function (key) {
      return el('li', {}, el('a', { 'data-link': key, 'data-cta': 'footer-' + key }, T.snsNames[key]));
    });

    footer.textContent = '';
    footer.appendChild(el('div', { class: 'container' }, [
      el('div', { class: 'site-footer__grid' }, [
        el('div', {}, [
          el('a', { class: 'logo', href: pageUrl('home'), 'aria-label': T.homeLabel }, [
            logoImage(48),
            el('span', {}, 'KYUDAI RACING')
          ]),
          el('p', { class: 'site-footer__about' }, T.footerAbout)
        ]),
        el('nav', { 'aria-label': T.footerMenu }, [
          el('p', { class: 'site-footer__heading' }, T.footerMenu),
          el('ul', { class: 'site-footer__links' }, menu)
        ]),
        el('div', {}, [
          el('p', { class: 'site-footer__heading' }, T.footerFollow),
          el('ul', { class: 'site-footer__sns' }, sns)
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
  function applyLinks() {
    var links = CONFIG.links || {};
    document.querySelectorAll('a[data-link]').forEach(function (a) {
      var key = a.getAttribute('data-link');
      var url = '';
      if (key === 'email') {
        url = isSet(CONFIG.email) ? 'mailto:' + CONFIG.email : '';
      } else if (key === 'form') {
        url = isSet(CONFIG.googleFormEmbedUrl) ? CONFIG.googleFormEmbedUrl.replace(/([?&])embedded=true&?/, '$1').replace(/[?&]$/, '') : '';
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

    document.querySelectorAll('[data-email-text]').forEach(function (node) {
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

  function applyForm() {
    var box = document.querySelector('[data-google-form]');
    if (!box) return;
    box.textContent = '';
    if (!isSet(CONFIG.googleFormEmbedUrl)) {
      box.appendChild(el('div', { class: 'ph' }, el('span', {}, T.formUnset)));
      return;
    }
    box.appendChild(el('iframe', {
      src: CONFIG.googleFormEmbedUrl,
      title: T.formTitle,
      height: String(CONFIG.googleFormHeight || 1200),
      loading: 'lazy'
    }));
    var open = el('a', { 'data-link': 'form', 'data-cta': 'contact-form-open' }, T.formOpen);
    box.appendChild(el('p', { class: 'form-embed__foot small' }, open));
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
    document.addEventListener('click', function (event) {
      var target = event.target.closest && event.target.closest('[data-cta]');
      if (!target || typeof window.gtag !== 'function') return;
      window.gtag('event', 'cta_click', {
        cta_id: target.getAttribute('data-cta'),
        link_url: target.getAttribute('href') || ''
      });
    });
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
  function formatDate(value) {
    var match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(value || ''));
    if (!match) return String(value || '');
    return match[1] + '.' + ('0' + match[2]).slice(-2) + '.' + ('0' + match[3]).slice(-2);
  }

  function normalizeNews(data) {
    var used = {};
    return pickList(data, 'news')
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
          summary: tr(post, 'summary') || '',
          body: Array.isArray(body) ? body : [],
          image: post.image || '',
          imageAlt: tr(post, 'imageAlt') || tr(post, 'title'),
          linkUrl: post.linkUrl || '',
          linkLabel: tr(post, 'linkLabel') || T.newsMore
        };
      })
      .sort(function (a, b) {
        if (a.date !== b.date) return a.date < b.date ? 1 : -1;
        return a.index - b.index;
      });
  }

  function newsItem(post, withSummary) {
    return el('li', {}, el('a', {
      class: 'news-item',
      href: pageUrl('news') + '?id=' + encodeURIComponent(post.id)
    }, [
      el('span', { class: 'news-item__meta' }, [
        el('time', { class: 'news-item__date', datetime: post.date }, formatDate(post.date)),
        post.category && el('span', { class: 'tag' }, post.category)
      ]),
      el('span', { class: 'news-item__title' }, post.title),
      withSummary && post.summary && el('span', { class: 'news-item__summary' }, post.summary)
    ]));
  }

  function newsList(posts, withSummary) {
    return el('ul', { class: 'news-list' }, posts.map(function (post) {
      return newsItem(post, withSummary);
    }));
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

  function renderArticle(container, post) {
    var foot = [];
    if (isSet(post.linkUrl)) {
      var more = el('a', { class: 'btn', href: post.linkUrl, 'data-cta': 'news-link' }, post.linkLabel);
      setExternal(more);
      foot.push(more);
    }
    foot.push(el('a', { class: 'btn btn--outline', href: pageUrl('news') }, T.newsBack));

    container.textContent = '';
    container.appendChild(el('article', { class: 'article' }, [
      el('div', { class: 'article__meta' }, [
        el('time', { class: 'news-item__date', datetime: post.date }, formatDate(post.date)),
        post.category && el('span', { class: 'tag' }, post.category)
      ]),
      el('h2', { class: 'article__title' }, post.title),
      isSet(post.image) && el('figure', { class: 'article__image' },
        el('img', { src: assetUrl(post.image), alt: post.imageAlt, decoding: 'async' })),
      el('div', { class: 'article__body' }, post.body.map(paragraph)),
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
      listBox.appendChild(newsList(posts.filter(function (post) {
        return !category || post.category === category;
      }), true));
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
        if (posts.length) latest.appendChild(newsList(posts.slice(0, limit), false));
        else showStatus(latest, T.newsEmpty);
      }

      if (page) {
        var id = new URLSearchParams(location.search).get('id');
        var post = id && posts.filter(function (item) { return item.id === id; })[0];
        if (post) {
          renderArticle(page, post);
        } else {
          renderNewsIndex(page, posts);
          if (id) page.insertBefore(el('p', { class: 'data-status', role: 'alert' }, T.newsNotFound), page.firstChild);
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
        container.textContent = '';
        if (!sponsors.length) return showStatus(container, T.sponsorsEmpty);

        // トップページ：ロゴだけを並べる
        if (container.getAttribute('data-sponsors') === 'strip') {
          container.appendChild(el('ul', { class: 'sponsor-grid' }, sponsors.map(sponsorCard)));
          return;
        }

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
            group.label && el('h3', { class: 'sponsor-group__title' }, group.label),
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
        var meta = [tr(member, 'department'), tr(member, 'grade')].filter(Boolean).join('・');
        var photo = isSet(member.photo)
          ? el('div', { class: 'ph ph--1x1 ph--filled' },
              el('img', { src: assetUrl(member.photo), alt: fill(T.memberPhotoAlt, { name: name }), loading: 'lazy', decoding: 'async' }))
          : el('div', { class: 'ph ph--1x1' }, el('span', {}, T.memberPhotoPh));
        return el('li', { class: 'member' }, [
          el('div', { class: 'member__photo' }, photo),
          tr(member, 'role') && el('p', { class: 'member__role' }, tr(member, 'role')),
          el('h3', { class: 'member__name' }, name),
          meta && el('p', { class: 'member__meta' }, meta),
          tr(member, 'comment') && el('p', { class: 'member__comment' }, tr(member, 'comment'))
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
    applyLinks();
    applyPhotos();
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
