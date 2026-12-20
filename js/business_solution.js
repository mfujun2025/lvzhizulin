(function(){
  document.querySelectorAll('.bs-media').forEach(function(c){
    c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    var img = c.querySelector('img');
    if (img) img.addEventListener('dragstart', function(e){ e.preventDefault(); });
  });
})();
