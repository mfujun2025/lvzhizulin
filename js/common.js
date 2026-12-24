/**
 * 公共模块 - 头部/底部交互功能
 * 菜单 HTML 由 PHP 服务端渲染（SEO/GEO 友好），JS 只负责交互行为
 */
(function() {
  'use strict';

  document.addEventListener('DOMContentLoaded', function() {
    initActiveNav();
    initHeaderScroll();
    initContentTabs();
  });

  // ===== 交互功能（菜单HTML由PHP服务端渲染） =====

  function initActiveNav() {
    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.main-nav a');
    var bestMatch = null;
    var bestLen = 0;
    navLinks.forEach(function(link) {
      var href = link.getAttribute('href');
      if (!href) return;
      if (currentPath === href) {
        bestMatch = link;
        bestLen = Infinity;
      } else if (href !== '/' && currentPath.startsWith(href) && href.length > bestLen) {
        bestMatch = link;
        bestLen = href.length;
      } else if (currentPath === '/' && href === '/') {
        bestMatch = link;
        bestLen = Infinity;
      }
    });
    if (bestMatch) bestMatch.classList.add('active');
  }

  function initHeaderScroll() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    function checkScroll() {
      if (window.scrollY > 10) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    window.addEventListener('scroll', checkScroll);
    checkScroll();
  }

  function initContentTabs() {
    var containers = document.querySelectorAll('.editor-section, .content-modules');
    containers.forEach(function(container) {
      var blocks;
      var titleSelector;
      var contentSelector;

      if (container.classList.contains('editor-section')) {
        blocks = container.querySelectorAll(':scope > .editor-block');
        titleSelector = '.editor-title';
        contentSelector = '.content-body';
      } else {
        blocks = container.querySelectorAll(':scope > .col-section');
        titleSelector = '.section-header h2';
        contentSelector = '.section-body';
      }

      if (blocks.length < 2) return;

      var iconMap = {
        '核心优势': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
        '技术参数': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="4" height="18" rx="1"/><rect x="10" y="8" width="4" height="13" rx="1"/><rect x="17" y="13" width="4" height="8" rx="1"/></svg>',
        '应用场景': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
        '常见类型': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
        '工作原理': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 22 7 22 17 12 22 2 17 2 7 12 2"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>',
      };

      function getIcon(title) {
        for (var key in iconMap) {
          if (iconMap.hasOwnProperty(key) && title.indexOf(key) !== -1) {
            return iconMap[key];
          }
        }
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
      }

      var nav = document.createElement('div');
      nav.className = 'tabs-nav';

      var panels = document.createElement('div');
      panels.className = 'tabs-panels';

      blocks.forEach(function(block, i) {
        var titleEl = block.querySelector(titleSelector);
        var contentEl = block.querySelector(contentSelector);

        if (!titleEl || !titleEl.textContent.trim()) {
          return;
        }

        var tabName = titleEl.textContent.trim();

        var btn = document.createElement('button');
        btn.className = 'tab-btn' + (i === 0 ? ' active' : '');
        btn.setAttribute('data-tab', 'tab-panel-' + i);
        btn.innerHTML = '<span class="tab-icon">' + getIcon(tabName) + '</span><span class="tab-label">' + tabName + '</span>';
        nav.appendChild(btn);

        var panel = document.createElement('div');
        panel.className = 'tab-panel' + (i === 0 ? ' active' : '');
        panel.id = 'tab-panel-' + i;
        if (container.classList.contains('content-modules')) {
          var imageEl = block.querySelector('.section-image');
          if (imageEl) {
            panel.appendChild(imageEl.cloneNode(true));
          }
          if (contentEl) {
            panel.appendChild(contentEl.cloneNode(true));
          }
        } else if (contentEl) {
          panel.innerHTML = contentEl.innerHTML;
        }
        panels.appendChild(panel);
      });

      if (nav.children.length >= 2) {
        container.innerHTML = '';
        container.classList.add('tab-mode');
        container.appendChild(nav);
        container.appendChild(panels);

        nav.addEventListener('click', function(e) {
          var btn = e.target.closest('.tab-btn');
          if (!btn) return;

          nav.querySelectorAll('.tab-btn').forEach(function(b) { b.classList.remove('active'); });
          btn.classList.add('active');

          var panelId = btn.getAttribute('data-tab');
          panels.querySelectorAll('.tab-panel').forEach(function(p) { p.classList.remove('active'); });
          var targetPanel = document.getElementById(panelId);
          if (targetPanel) targetPanel.classList.add('active');
        });
      }
    });
  }
})();

/* ===== 照片水印（右下角：网址：绿植租赁.cn）===== */
(function() {
  'use strict';
  // WM_SCOPE: 'all' 全站生效；'demo' 仅演示页生效
  var WM_SCOPE = 'all';
  var WM_TEXT = '\u7f51\u5740\uff1a\u7eff\u690d\u79df\u8d41.cn'; // 网址：绿植租赁.cn
  var DEMO_PATH = '/plant-care/wan-nian-qing-487/';
  if (WM_SCOPE === 'demo' && location.pathname.indexOf(DEMO_PATH) === -1) return;

  // 固定尺寸裁剪图容器：由 CSS ::after 打水印，JS 不包裹
  var THUMB_SEL = '.profile-media,.ad-article-img,.ad-product-img,.al-card-thumb,.banner-media,.bs-media,.guard-media,.case-media,.about-media,.card-media,.news-thumb,.engineering-media,.plant-media,.customize-media,.pcl-card-img,.pdd-related-img,.pdd-thumb,.after-media,.submenu-feature-img';

  var wmCss = 'position:absolute;right:8px;bottom:8px;z-index:3;pointer-events:none;font-size:12px;line-height:1.4;color:#fff;background:rgba(0,0,0,.28);padding:2px 8px;border-radius:3px;text-shadow:0 1px 2px rgba(0,0,0,.45);white-space:nowrap;letter-spacing:.5px';
  var thumbCss = 'position:absolute;right:4px;bottom:4px;z-index:3;pointer-events:none;font-size:10px;line-height:1.4;color:#fff;background:rgba(0,0,0,.28);padding:1px 5px;border-radius:3px;text-shadow:0 1px 2px rgba(0,0,0,.45);white-space:nowrap';
  // 关键：::after 必须逐个附加到每个选择器，否则只对最后一个生效
  var THUMB_AFTER_SEL = THUMB_SEL.split(',').map(function(sel) { return sel + '::after'; }).join(',');
  var s = document.createElement('style');
  s.textContent =
    '.wm-w{display:block;position:relative;margin:14px auto;width:-moz-fit-content;width:fit-content;max-width:100%;line-height:0}' +
    '.wm-w img{display:block;margin:0;max-width:100%;height:auto}' +
    '.wm-mark{' + wmCss + '}' +
    THUMB_SEL + '{position:relative}' +
    THUMB_AFTER_SEL + '{content:"' + WM_TEXT + '";' + thumbCss + '}';
  document.head.appendChild(s);

  var imgs = document.querySelectorAll('img');
  Array.prototype.forEach.call(imgs, function(img) {
    var src = img.getAttribute('src') || '';
    if (src.indexOf('storage/') === -1) return;          // 只处理 storage/ 下的照片
    if (img.closest('.wm-w')) return;                    // 防重复
    if (img.closest(THUMB_SEL)) return;                  // 缩略图容器走 CSS
    var st = getComputedStyle(img);
    if (st.position === 'absolute' || st.position === 'fixed') return; // 轮播/悬浮图不处理
    if (img.complete && img.naturalWidth && img.naturalWidth < 100) return; // 跳过小图标
    var w = document.createElement('span');
    w.className = 'wm-w';
    img.parentNode.insertBefore(w, img);
    w.appendChild(img);
    var m = document.createElement('span');
    m.className = 'wm-mark';
    m.textContent = WM_TEXT;
    w.appendChild(m);
  });
})();
