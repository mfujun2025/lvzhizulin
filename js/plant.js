(function(){
  const tabs=document.querySelectorAll('#plantTabs .tab-btn');
  const panels=document.querySelectorAll('.tab-panels .tab-panel');
  function switchTo(key){
    tabs.forEach(t=>{const on=t.dataset.tab===key;t.classList.toggle('active',on);t.setAttribute('aria-selected',on?'true':'false')});
    panels.forEach(p=>{p.classList.toggle('active',p.id==='panel-'+key)});
    const p=document.getElementById('panel-'+key);if(p){p.scrollIntoView({behavior:'smooth',block:'nearest',inline:'nearest'})}
  }
  tabs.forEach(t=>t.addEventListener('click',()=>switchTo(t.dataset.tab)));
  document.querySelectorAll('.plant-media').forEach(function(c){
    c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    var img = c.querySelector('img');
    if (img) img.addEventListener('dragstart', function(e){ e.preventDefault(); });
  });
})();
