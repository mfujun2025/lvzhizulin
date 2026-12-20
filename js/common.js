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
