(function(){
  function initThumbs(){
    var main = document.getElementById('pddMainImg');
    var thumbs = document.querySelectorAll('.pdd-thumb');
    if (!main || thumbs.length === 0) return;
    thumbs.forEach(function(t){
      t.addEventListener('click', function(){
        var src = t.getAttribute('data-src');
        if (!src) return;
        var img = main.querySelector('img');
        if (img) img.src = src;
        thumbs.forEach(function(x){ x.classList.remove('is-active'); });
        t.classList.add('is-active');
      });
    });
  }
  function revealOnScroll(){
    var items = document.querySelectorAll('.pdd-related-card, .pdd-ra-item');
    if (items.length === 0) return;
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.1 });
    items.forEach(function(it){
      it.style.opacity = '0';
      it.style.transform = 'translateY(16px)';
      it.style.transition = 'opacity .5s ease, transform .5s ease, box-shadow .3s ease';
      io.observe(it);
    });
  }
  function protectImages(){
    var gallery = document.querySelector('.pdd-gallery');
    if (gallery) {
      gallery.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    }
    var imgs = gallery ? gallery.querySelectorAll('img') : [];
    imgs.forEach(function(el){
      el.addEventListener('dragstart', function(e){ e.preventDefault(); });
    });
  }
  document.addEventListener('DOMContentLoaded', function(){
    initThumbs();
    revealOnScroll();
    protectImages();
  });
})();
