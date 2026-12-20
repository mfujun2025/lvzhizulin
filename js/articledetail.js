(function(){
  function buildToc(){
    var toc = document.getElementById('adToc');
    if (!toc) return;
    var headings = document.querySelectorAll('.ad-body h2, .ad-body h3');
    if (headings.length === 0) {
      toc.innerHTML = '<p class="ad-toc-empty">暂无目录</p>';
      return;
    }
    var html = '<ul class="ad-toc-list">';
    headings.forEach(function(h, i){
      var id = 'ad-heading-' + i;
      h.id = id;
      var level = h.tagName.toLowerCase();
      html += '<li class="ad-toc-item ad-toc-' + level + '"><a href="#' + id + '">' + h.textContent + '</a></li>';
    });
    html += '</ul>';
    toc.innerHTML = html;
    var links = toc.querySelectorAll('a');
    links.forEach(function(a){
      a.addEventListener('click', function(e){
        var target = document.getElementById(a.getAttribute('href').slice(1));
        if (target) {
          e.preventDefault();
          var top = target.getBoundingClientRect().top + window.pageYOffset - 120;
          window.scrollTo({ top: top, behavior: 'smooth' });
        }
      });
    });
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) {
          links.forEach(function(a){
            a.classList.toggle('ad-toc-current', a.getAttribute('href') === '#' + en.target.id);
          });
        }
      });
    }, { rootMargin: '-100px 0px -70% 0px' });
    headings.forEach(function(h){ io.observe(h); });
  }
  function protectImages(){
    document.querySelectorAll('.ad-product-img, .ad-article-img, .ad-body').forEach(function(c){
      c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
      c.querySelectorAll('img').forEach(function(img){
        img.addEventListener('dragstart', function(e){ e.preventDefault(); });
      });
    });
  }
  document.addEventListener('DOMContentLoaded', function(){
    buildToc();
    protectImages();
  });
})();
