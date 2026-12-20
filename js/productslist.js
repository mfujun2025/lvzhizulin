(function(){
  function revealOnScroll(){
    var items = document.querySelectorAll('.pcl-card');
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
    document.querySelectorAll('.pcl-card-img').forEach(function(c){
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
