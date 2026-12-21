(function(){
  function revealOnScroll(){
    var items = document.querySelectorAll('.al-card');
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
    // 兜底：无论观察器是否触发，1.2s 后强制显示全部卡片，避免预览/截图环境下卡片不可见
    setTimeout(function(){
      items.forEach(function(it){
        it.style.opacity = '1';
        it.style.transform = 'translateY(0)';
      });
    }, 1200);
  }
  function protectImages(){
    document.querySelectorAll('.al-card-thumb').forEach(function(c){
      c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
      var img = c.querySelector('img');
      if (img) img.addEventListener('dragstart', function(e){ e.preventDefault(); });
    });
  }
  document.addEventListener('DOMContentLoaded', function(){
    revealOnScroll();
    protectImages();
  });
})();
