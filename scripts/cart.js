
(function(){
const ST = window.STORE;
const drawer = document.querySelector('[data-cart]');
const scrim = document.querySelector('[data-scrim]');
const count = document.querySelector('[data-cart-count]');
const lines = document.querySelector('[data-cart-lines]');
const empty = document.querySelector('[data-cart-empty]');
const total = document.querySelector('[data-cart-total]');
const mobile = document.querySelector('[data-mobilecart]');
const mobileTotal = document.querySelector('[data-mobile-total]');
const toast = document.querySelector('[data-addtoast]');
if(!drawer) return;

function findLine(productId,option){
  return ST.cart.find(l=>l.id===productId && l.option===option);
}
function saveCart(){/* in-memory only */}
function renderCart(){
  count.textContent = ST.cart.reduce((n,l)=>n+l.qty,0);
  const sum = ST.cartTotal();
  total.textContent = formatPrice(sum);
  mobileTotal.textContent = formatPrice(sum);
  mobile.hidden = ST.cart.length===0;
  empty.hidden = ST.cart.length>0;
  if(ST.cart.length===0){
    lines.innerHTML = "";
    return;
  }
  lines.innerHTML = ST.cart.map(l=>{
    const p = getProduct(l.id);
    return `<div class="sf-cart-line" data-line-id="${l.id}" data-line-option="${esc(l.option)}">
      <img data-photo="${p?p.photo:''}" alt="${p?esc(p.name):'منتج'}">
      <div class="line-info"><b>${p?esc(p.name):'منتج'}</b><small>${esc(l.option)}</small></div>
      <div class="sf-qty"><button type="button" data-cart-dec aria-label="إنقاص الكمية">−</button><b>${l.qty}</b><button type="button" data-cart-inc aria-label="زيادة الكمية">+</button></div>
      <strong>${formatPrice(l.price*l.qty)}</strong>
      <button type="button" class="sf-cart-remove" data-cart-remove aria-label="حذف المنتج"><i data-icon="trash-2" aria-hidden="true"></i></button>
    </div>`;
  }).join('');
  saveCart();
}
ST.renderCart = renderCart;
function openCart(){
  drawer.hidden = false;
  scrim.hidden = false;
  toast.hidden = true;
  renderCart();
}
function closeCart(){
  drawer.hidden = true;
  scrim.hidden = true;
}
ST.openCart = openCart;
ST.closeCart = closeCart;

function addToCart(productId, optionText, qty=1){
  const p = getProduct(productId);
  if(!p) return;
  const option = optionText || (p.opts && p.opts[0] ? p.opts[0].values[0] : "أساسي");
  const existing = findLine(p.id,option);
  if(existing){ existing.qty += qty; }
  else { ST.cart.push({id:p.id,option:option,qty:qty,price:p.price}); }
  renderCart();
  toast.hidden = false;
  toast.querySelector('span').textContent = `أُضيف إلى السلة · ${p.name}`;
  setTimeout(()=>{ if(!drawer.hidden) return; toast.hidden = true; },3200);
}
ST.addToCart = addToCart;

document.addEventListener('click',e=>{
  const add = e.target.closest('[data-add]');
  if(add){ addToCart(Number(add.getAttribute('data-add'))); return; }
  const open = e.target.closest('[data-cart-open]');
  if(open){ openCart(); return; }
  const close = e.target.closest('[data-cart-close]');
  if(close){ closeCart(); return; }
  const shop = e.target.closest('[data-cart-shop]');
  if(shop){ closeCart(); document.getElementById('products').scrollIntoView({behavior:'smooth'}); return; }
  const dec = e.target.closest('[data-cart-dec]');
  if(dec){
    const line = dec.closest('.sf-cart-line'); const id=Number(line.getAttribute('data-line-id')); const opt=line.getAttribute('data-line-option');
    const l = findLine(id,opt); if(l){ l.qty--; if(l.qty<=0) ST.cart = ST.cart.filter(x=>!(x.id===l.id&&x.option===l.option)); }
    renderCart(); return;
  }
  const inc = e.target.closest('[data-cart-inc]');
  if(inc){
    const line = inc.closest('.sf-cart-line'); const id=Number(line.getAttribute('data-line-id')); const opt=line.getAttribute('data-line-option');
    const l = findLine(id,opt); if(l) l.qty++;
    renderCart(); return;
  }
  const rem = e.target.closest('[data-cart-remove]');
  if(rem){
    const line = rem.closest('.sf-cart-line'); const id=Number(line.getAttribute('data-line-id')); const opt=line.getAttribute('data-line-option');
    ST.cart = ST.cart.filter(x=>!(x.id===id&&x.option===opt));
    renderCart(); return;
  }
  const toastCart = e.target.closest('[data-toast-cart]');
  if(toastCart){ openCart(); return; }
});
scrim.addEventListener('click',closeCart);
renderCart();
})();
