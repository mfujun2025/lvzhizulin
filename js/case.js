(function(){
  const perPage=12;
  const btns=document.querySelectorAll('#caseFilter .filter-btn');
  const cards=Array.from(document.querySelectorAll('#caseGrid .case-card'));
  const empty=document.getElementById('caseEmpty');
  const pager=document.getElementById('casePagination');
  let filter='all',page=1;
  function current(){
    return filter==='all'?cards:cards.filter(c=>c.dataset.cat===filter);
  }
  function render(){
    const list=current();
    const pages=Math.max(1,Math.ceil(list.length/perPage));
    if(page>pages)page=pages;
    const start=(page-1)*perPage;
    const slice=list.slice(start,start+perPage);
    const shown=new Set(slice);
    cards.forEach(c=>c.classList.toggle('show',shown.has(c)));
    if(empty)empty.hidden=list.length>0;
    renderPager(pages);
  }
  function renderPager(pages){
    if(!pager)return;
    pager.innerHTML='';
    if(pages<=1)return;
    const mk=(label,idx,disabled,active)=>{
      const b=document.createElement('button');
      b.type='button';b.className='page-btn'+(active?' active':'');
      b.textContent=label;b.disabled=!!disabled;
      if(!disabled&&!active)b.addEventListener('click',()=>{page=idx;render();window.scrollTo({top:document.getElementById('caseFilter').offsetTop-120,behavior:'smooth'});});
      return b;
    };
    pager.appendChild(mk('上一页',page-1,page===1,false));
    const maxShow=5;
    let s=Math.max(1,page-Math.floor(maxShow/2));
    let e=Math.min(pages,s+maxShow-1);
    s=Math.max(1,e-maxShow+1);
    for(let i=s;i<=e;i++)pager.appendChild(mk(String(i),i,false,i===page));
    pager.appendChild(mk('下一页',page+1,page===pages,false));
  }
  btns.forEach(b=>b.addEventListener('click',()=>{
    btns.forEach(x=>x.classList.toggle('active',x===b));
    filter=b.dataset.filter;page=1;render();
  }));
  render();
  document.querySelectorAll('.case-media').forEach(function(c){
    c.addEventListener('contextmenu', function(e){ e.preventDefault(); });
    var img = c.querySelector('img');
    if (img) img.addEventListener('dragstart', function(e){ e.preventDefault(); });
  });
})();
