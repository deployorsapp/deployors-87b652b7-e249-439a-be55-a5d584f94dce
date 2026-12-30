
(function(){
const ST = window.STORE;
const checkoutBox = document.querySelector('[data-checkout]');
const form = document.querySelector('[data-order-form]');
const step1 = form.querySelector('[data-step="1"]');
const step2 = form.querySelector('[data-step="2"]');
const success = document.querySelector('[data-order-success]');
const scrim = document.querySelector('[data-modal-scrim]');
if(!checkoutBox) return;

function openCheckout(){
  if(ST.cart.length===0){ return; }
  form.hidden = false;
  step1.hidden = false;
  step2.hidden = true;
  success.hidden = true;
  form.querySelector('[data-step-bar="1"]')?.classList.add('on');
  form.querySelector('[data-step-bar="2"]')?.classList.remove('on');
  checkoutBox.hidden = false;
  scrim.hidden = false;
  document.body.style.overflow='hidden';
}
function closeCheckout(){
  checkoutBox.hidden = true;
  scrim.hidden = true;
  document.body.style.overflow='';
}
function validateStep1(){
  let ok = true;
  const fields = [
    ['name',form.querySelector('#o-name')],
    ['phone',form.querySelector('#o-phone')],
    ['city',form.querySelector('#o-city')],
    ['address',form.querySelector('#o-address')]
  ];
  fields.forEach(([key,input])=>{
    const err = form.querySelector(`[data-err="${key}"]`);
    const val = input.value.trim();
    let msg = '';
    if(!val) msg = 'هذا الحقل مطلوب';
    else if(key==='phone' && !/^[0-9+\- ]{7,20}$/.test(val)) msg = 'أدخل رقم جوال صحيح';
    else if(input.maxLength && val.length>input.maxLength) msg = 'النص أطول من المسموح';
    if(err) err.textContent = msg;
    if(msg) ok = false;
  });
  return ok;
}
document.addEventListener('click',e=>{
  const open = e.target.closest('[data-checkout]');
  if(open && !open.hasAttribute('data-submit-order')){ openCheckout(); return; }
  const close = e.target.closest('[data-checkout-close]');
  if(close){ closeCheckout(); return; }
  const next = e.target.closest('[data-next]');
  if(next){
    if(validateStep1()){
      step1.hidden = true;
      step2.hidden = false;
      document.querySelector('[data-step-bar="2"]').classList.add('on');
      const list = document.querySelector('[data-review-list]');
      list.innerHTML = ST.cart.map(l=>{
        const p = getProduct(l.id);
        return `<div class="sf-review-line"><img data-photo="${p?p.photo:''}" alt=""><span>${p?esc(p.name):'منتج'} × ${l.qty}<br><small>${esc(l.option)}</small></span><strong>${formatPrice(l.price*l.qty)}</strong></div>`;
      }).join('');
      document.querySelector('[data-checkout-total]').textContent = formatPrice(ST.cartTotal());
    }
    return;
  }
  const back = e.target.closest('[data-back]');
  if(back){ step2.hidden = true; step1.hidden = false; document.querySelector('[data-step-bar="2"]').classList.remove('on'); return; }
});
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const submitBtn = form.querySelector('[data-submit-order]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'جارٍ الحفظ...';
  try{
    const name = form.querySelector('#o-name').value.trim();
    const phone = form.querySelector('#o-phone').value.trim();
    const city = form.querySelector('#o-city').value.trim();
    const district = form.querySelector('#o-district').value.trim();
    const address = form.querySelector('#o-address').value.trim();
    const shippingNotes = form.querySelector('#o-notes').value.trim();
    const items = ST.cart.map(l=>({id:l.id,name:getProduct(l.id)?.name||'منتج',option:l.option,qty:l.qty,price:l.price}));
    await Deployors.save("orders",{name,phone,city,district,address,shippingNotes,items,total:ST.cartTotal(),shippingStatus:"جديد"});
    form.hidden = true;
    success.hidden = false;
    document.querySelector('#order-success-message').textContent = 'سيتواصل معك المتجر لتأكيد الطلب وترتيب الدفع والشحن.';
    try{
      const pay = await Deployors.payment();
      if(pay && pay.enabled){
        const payBtn = document.createElement('button');
        payBtn.type = 'button';
        payBtn.className = 'btn btn-primary';
        payBtn.style.marginTop = '1rem';
        payBtn.textContent = pay.label || 'الدفع الآن';
        payBtn.addEventListener('click',()=>{ try{ Deployors.pay(); }catch(err){ console.error(err); } });
        const note = document.createElement('p');
        note.style.fontSize = '.85rem';
        note.textContent = 'الدفع يتم في صفحة بوابة الدفع الخاصة بالمتجر.';
        success.insertBefore(note, success.querySelector('[data-checkout-close]'));
        success.insertBefore(payBtn, success.querySelector('[data-checkout-close]'));
      }
    }catch(payErr){ console.error(payErr); }
    ST.cart = [];
    ST.renderCart();
  }catch(err){
    submitBtn.disabled = false;
    submitBtn.textContent = 'تأكيد الطلب';
    const msg = document.createElement('p');
    msg.style.color = '#C23B3B';
    msg.textContent = err.message || 'تعذر الحفظ، حاول مجددًا.';
    step2.prepend(msg);
  }
});
})();
