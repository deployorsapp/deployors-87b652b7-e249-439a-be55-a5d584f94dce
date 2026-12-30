
(function(){
const ST = window.STORE;
const grid = document.querySelector('[data-product-grid]');
const filters = document.querySelector('[data-filters]');
const results = document.querySelector('[data-results]');
const empty = document.querySelector('[data-empty]');
const marquee = document.querySelector('[data-marquee]');
if(!grid) return;

function productCard(p){
  if(!p || p.price <= 0) return '';
  return `<article class="sf-card" data-product="${p.id}">
    <div class="sf-art"><img data-photo="${p.photo}" alt="${esc(p.name)}">${p.tag?`<span class="sf-tag">${esc(p.tag)}</span>`:''}<button type="button" class="sf-fav" aria-label="أضف للمفضلة" aria-pressed="${ST.favs.has(p.id)?'true':'false'}" data-fav="${p.id}"><i data-icon="heart" aria-hidden="true"></i></button></div>
    <div class="sf-info">
      <small>${esc(p.category)}</small>
      <h3>${esc(p.name)}</h3>
      <p>${esc(p.desc)}</p>
      <div class="sf-buy"><strong class="sf-price">${p.price}<small>${ST.currency}</small></strong><button type="button" class="sf-add" data-add="${p.id}"><i data-icon="plus" aria-hidden="true"></i>أضف للسلة</button></div>
    </div>
  </article>`;
}
function filteredProducts(){
  let list = ST.products.filter(p=>p.price>0).slice();
  if(ST.state.category!=="all") list = list.filter(p=>p.category===ST.state.category);
  const q = ST.state.search.trim().toLowerCase();
  if(q) list = list.filter(p=>p.name.toLowerCase().includes(q)||p.desc.toLowerCase().includes(q)||p.category.toLowerCase().includes(q));
  if(ST.state.sort==="low") list.sort((a,b)=>a.price-b.price);
  else if(ST.state.sort==="high") list.sort((a,b)=>b.price-a.price);
  return list;
}
function renderGrid(){
  const list = filteredProducts();
  grid.innerHTML = list.map(productCard).join('');
  results.textContent = list.length ? `عرض ${list.length} من ${ST.products.filter(p=>p.price>0).length} منتجًا` : "";
  empty.hidden = list.length>0;
}
function renderFilters(){
  const cats = ["all",...ST.categories];
  filters.innerHTML = cats.map(c=>`<button type="button" class="${ST.state.category===c?'on':''}" data-category="${c==='all'?'all':c}">${c==='all'?'الكل':esc(c)}</button>`).join('');
}
function renderMarquee(){
  const doubles = [...ST.categories,...ST.categories];
  marquee.innerHTML = doubles.map(c=>`<span>${esc(c)}</span><i></i>`).join('');
}
ST.renderGrid = renderGrid;
ST.renderFilters = renderFilters;
renderFilters();
renderMarquee();
renderGrid();
})();
