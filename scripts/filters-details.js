
(function(){
const ST = window.STORE;
const grid = document.querySelector('[data-product-grid]');
const search = document.querySelector('[data-shop-search]');
const sort = document.querySelector('[data-sort]');
const filters = document.querySelector('[data-filters]');
const modal = document.querySelector('[data-modal]');
const modalScrim = document.querySelector('[data-modal-scrim]');
const clearBtn = document.querySelector('[data-clear-filters]');
if(!grid) return;

function applyFilters(){
  ST.renderGrid();
}
search.addEventListener('input',e=>{ ST.state.search=e.target.value; applyFilters(); });
sort.addEventListener('change',e=>{ ST.state.sort=e.target.value; applyFilters(); });
filters.addEventListener('click',e=>{
  const btn = e.target.closest('[data-category]');
  if(btn){ ST.state.category = btn.getAttribute('data-category'); ST.renderFilters(); applyFilters(); }
});
if(clearBtn) clearBtn.addEventListener('click',()=>{ ST.state.category='all'; ST.state.search=''; search.value=''; sort.value='featured'; ST.state.sort='featured'; ST.renderFilters(); applyFilters(); });

function openModal(productId){
  const p = getProduct(productId);
  if(!p) return;
  ST.state.detailId = p.id;
  ST.state.detailQty = 1;
  document.getElementById('detail-photo').setAttribute('data-photo',p.photo);
  document.getElementById('detail-photo').alt = p.name;
  document.getElementById('detail-cat').textContent = p.category;
  document.getElementById('detail-name').textContent = p.name;
  document.getElementById('detail-desc').textContent = p.desc;
  document.getElementById('detail-price').textContent = p.price;
  document.querySelector('[data-qty]').textContent = 1;
  const optWrap = document.getElementById('detail-options');
  if(p.opts && p.opts.length){
    optWrap.innerHTML = p.opts.map((opt,oi)=>`<div class="sf-opt-row"><label>${esc(opt.label)}</label><div class="opts">${opt.values.map((v,i)=>`<button type="button" class="opt ${i===0?'on':''}" data-opt-row="${oi}" data-opt-value="${esc(v)}">${esc(v)}</button>`).join('')}</div></div>`).join('');
  }else{
    optWrap.innerHTML = '';
  }
  document.querySelector('[data-tab="desc"]').classList.add('on');
  document.querySelector('[data-tab="specs"]').classList.remove('on');
  document.querySelector('[data-tab="ship"]').classList.remove('on');
  document.querySelectorAll('[data-tab-btn]').forEach(b=>b.classList.remove('on'));
  document.querySelector('[data-tab-btn="desc"]').classList.add('on');
  document.querySelector('[data-tab="desc"]').textContent = p.desc;
  modal.hidden = false;
  modalScrim.hidden = false;
  document.body.style.overflow='hidden';
}
function closeModal(){
  modal.hidden = true;
  modalScrim.hidden = true;
  document.body.style.overflow='';
}
ST.openModal = openModal;
ST.closeModal = closeModal;

document.addEventListener('click',e=>{
  const fav = e.target.closest('[data-fav]');
  if(fav){
    const id = Number(fav.getAttribute('data-fav'));
    if(id){
      if(ST.favs.has(id)) ST.favs.delete(id); else ST.favs.add(id);
      fav.setAttribute('aria-pressed',String(ST.favs.has(id)));
    }
    return;
  }
  const details = e.target.closest('[data-details]');
  if(details){ openModal(Number(details.getAttribute('data-details'))); return; }
  const card = e.target.closest('.sf-card[data-product]');
  if(card && !e.target.closest('[data-add]') && !e.target.closest('[data-fav]')){ openModal(Number(card.getAttribute('data-product'))); return; }
  const close = e.target.closest('[data-modal-close]');
  if(close){ closeModal(); return; }
  const tab = e.target.closest('[data-tab-btn]');
  if(tab){
    const key = tab.getAttribute('data-tab-btn');
    document.querySelectorAll('[data-tab-btn]').forEach(b=>b.classList.toggle('on',b===tab));
    document.querySelectorAll('.sf-tabpanel').forEach(p=>p.classList.toggle('on',p.getAttribute('data-tab')===key));
    return;
  }
  const qtyMinus = e.target.closest('[data-qty-minus]');
  if(qtyMinus){ ST.state.detailQty = Math.max(1,ST.state.detailQty-1); document.querySelector('[data-qty]').textContent = ST.state.detailQty; return; }
  const qtyPlus = e.target.closest('[data-qty-plus]');
  if(qtyPlus){ ST.state.detailQty++; document.querySelector('[data-qty]').textContent = ST.state.detailQty; return; }
  const opt = e.target.closest('.opt');
  if(opt){
    const row = opt.getAttribute('data-opt-row');
    document.querySelectorAll(`[data-opt-row="${row}"]`).forEach(o=>o.classList.remove('on'));
    opt.classList.add('on');
    return;
  }
});
modalScrim.addEventListener('click',closeModal);
document.getElementById('detail-add').addEventListener('click',()=>{
  const p = getProduct(ST.state.detailId);
  if(!p) return;
  const selectedOpt = [];
  document.querySelectorAll('.sf-opt-row').forEach(row=>{
    const active = row.querySelector('.opt.on');
    if(active) selectedOpt.push(active.getAttribute('data-opt-value'));
  });
  ST.addToCart(p.id,selectedOpt.join(' / ')||(p.opts&&p.opts[0]?p.opts[0].values[0]:'أساسي'),ST.state.detailQty);
});
})();
