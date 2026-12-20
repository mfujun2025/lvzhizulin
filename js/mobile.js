(function(){
  'use strict';
  /* ===== 首页手机幻灯片 ===== */
  function initMobileSlider() {
    var wrapper = document.getElementById('mobileHeroSlides');
    if (!wrapper) return;
    var slides = wrapper.querySelectorAll('.mobile-hero-slide');
    if (slides.length < 2) return;
    var dots = document.querySelectorAll('.mobile-hero-dot');
    if (!dots.length) return;

    var current = 0, timer = null;

    function goTo(i) {
      slides.forEach(function(s, idx) { s.classList.toggle('active', idx === i); });
      dots.forEach(function(d, idx) { d.classList.toggle('active', idx === i); });
      current = i;
      resetTimer();
    }

    function resetTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(function() { goTo((current + 1) % slides.length); }, 5000);
    }

    Array.prototype.forEach.call(dots, function(d) {
      d.addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-index'), 10);
        if (!isNaN(idx) && idx !== current) goTo(idx);
      });
    });

    // 触摸滑动
    var startX = 0, startY = 0;
    wrapper.addEventListener('touchstart', function(e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    wrapper.addEventListener('touchend', function(e) {
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx > 0 ? (current - 1 + slides.length) % slides.length : (current + 1) % slides.length);
      }
    }, { passive: true });

    goTo(0);
  }

  /* ===== 桌面/内页 hero 幻灯片（hero-slider 通用） ===== */
  function initHeroSlider() {
    var sliders = document.querySelectorAll('.hero-slider');
    Array.prototype.forEach.call(sliders, function(slider) {
      var wrapper = slider.querySelector('.hero-slides-wrapper');
      var slides = slider.querySelectorAll('.hero-slide');
      if (!wrapper || slides.length < 2) return;
      var dots = slider.querySelectorAll('.hero-dot');
      var prevBtn = slider.querySelector('.hero-prev');
      var nextBtn = slider.querySelector('.hero-next');
      var current = 0, timer = null;

      function goTo(i) {
        if (i < 0) i = slides.length - 1;
        if (i >= slides.length) i = 0;
        slides.forEach(function(s, idx) { s.classList.toggle('active', idx === i); });
        Array.prototype.forEach.call(dots, function(d, idx) { d.classList.toggle('active', idx === i); });
        current = i;
        resetTimer();
      }

      function resetTimer() {
        if (timer) clearInterval(timer);
        timer = setInterval(function() { goTo(current + 1); }, 5000);
      }

      Array.prototype.forEach.call(dots, function(d) {
        d.addEventListener('click', function() {
          var idx = Array.prototype.indexOf.call(dots, this);
          if (idx >= 0 && idx !== current) goTo(idx);
        });
      });
      if (prevBtn) prevBtn.addEventListener('click', function() { goTo(current - 1); });
      if (nextBtn) nextBtn.addEventListener('click', function() { goTo(current + 1); });

      var startX = 0;
      wrapper.addEventListener('touchstart', function(e) { startX = e.touches[0].clientX; }, { passive: true });
      wrapper.addEventListener('touchend', function(e) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 30) goTo(dx > 0 ? current - 1 : current + 1);
      }, { passive: true });

      goTo(0);
    });
  }

  /* ===== 移动菜单：为有子菜单的一级菜单注入加号展开按钮 ===== */
  function initMobileSubmenuToggles() {
    var list = document.getElementById('mobileMenuList');
    if (!list) return;
    Array.prototype.forEach.call(list.querySelectorAll('li.has-submenu'), function(li) {
      if (li.querySelector('.submenu-toggle')) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'submenu-toggle';
      btn.setAttribute('aria-label', '展开子菜单');
      btn.textContent = '+';
      var sub = li.querySelector('.submenu');
      li.insertBefore(btn, sub);
    });
    Array.prototype.forEach.call(list.querySelectorAll('li.has-submenu > a'), function(a) {
      a.addEventListener('click', function() {
        var href = a.getAttribute('href');
        if (href && href !== '#' && href !== 'javascript:void(0)') {
          var panel = document.getElementById('mobileMenuPanel');
          if (panel) panel.classList.remove('open');
          var tg = document.getElementById('mobileMenuToggle');
          if (tg) tg.classList.remove('open');
          document.body.style.overflow = '';
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initMobileSlider();
      initHeroSlider();
      initMobileSubmenuToggles();
    });
  } else {
    initMobileSlider();
    initHeroSlider();
    initMobileSubmenuToggles();
  }
})();
