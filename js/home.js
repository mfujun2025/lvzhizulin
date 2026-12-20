(function(){
  const els=document.querySelectorAll('#advantages .card,#scenes .card,#plants .card,.price-card,#cases .card,.guarantee-item,#about-brief .about-text,#about-brief .about-media');
  els.forEach(el=>el.classList.add('fade-up'));
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver((entries)=>{
      entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('show');io.unobserve(e.target)}});
    },{threshold:.12});
    els.forEach(el=>io.observe(el));
  }else{els.forEach(el=>el.classList.add('show'))}
  document.querySelectorAll('.card-media, .news-thumb, .hero-linked-item').forEach(function(c){
    c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    var img = c.querySelector('img');
    if (img) img.addEventListener('dragstart', function(e){ e.preventDefault(); });
  });
})();
