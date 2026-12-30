
(function(){
const auth = document.querySelector('[data-auth]');
if(!auth) return;
const authLabel = document.querySelector('[data-auth-label]');
const guest = auth.querySelector('[data-auth-guest]');
const userBox = auth.querySelector('[data-auth-user]');
const loginForm = auth.querySelector('[data-login-form]');
const registerForm = auth.querySelector('[data-register-form]');
const verifyStep = auth.querySelector('[data-verify-step]');
const resetStep = auth.querySelector('[data-reset-step]');
const resetAfter = auth.querySelector('[data-reset-after]');
const authTabs = auth.querySelectorAll('[data-auth-tab]');
let authEmail = '';
let resetEmail = '';

function setNote(el,msg,type){
  el.textContent = msg || '';
  el.className = 'sf-auth-note ' + (type==='error'?'sf-auth-error':type==='success'?'sf-auth-success':'');
}
function showLogin(){
  loginForm.hidden = false;
  registerForm.hidden = true;
  verifyStep.hidden = true;
  resetStep.hidden = true;
  authTabs.forEach(b=>b.classList.toggle('on',b.getAttribute('data-auth-tab')==='login'));
}
function showRegister(){
  loginForm.hidden = true;
  registerForm.hidden = false;
  verifyStep.hidden = true;
  resetStep.hidden = true;
  authTabs.forEach(b=>b.classList.toggle('on',b.getAttribute('data-auth-tab')==='register'));
}
function showVerify(){
  loginForm.hidden = true;
  registerForm.hidden = true;
  verifyStep.hidden = false;
  resetStep.hidden = true;
  auth.querySelector('[data-verify-email]').textContent = authEmail;
}
function showReset(){
  loginForm.hidden = true;
  registerForm.hidden = true;
  verifyStep.hidden = true;
  resetStep.hidden = false;
  resetAfter.hidden = true;
}
function showGuest(){
  guest.hidden = false;
  userBox.hidden = true;
  showLogin();
  setNote(auth.querySelector('[data-login-note]'),'');
  setNote(auth.querySelector('[data-register-note]'),'');
  setNote(auth.querySelector('[data-verify-note]'),'');
  setNote(auth.querySelector('[data-reset-note]'),'');
}
async function showUser(){
  try{
    const u = await Deployors.user();
    if(!u){ showGuest(); updateLabel(); return; }
    guest.hidden = true;
    userBox.hidden = false;
    auth.querySelector('[data-auth-email]').textContent = u.email;
    auth.querySelector('[data-auth-orders]').innerHTML = '';
    updateLabel(u.email);
  }catch(err){
    showGuest();
  }
}
function updateLabel(email){
  if(authLabel) authLabel.textContent = email ? email.split('@')[0] : 'دخول';
}
function openAuth(){
  auth.hidden = false;
  document.body.style.overflow = 'hidden';
  refreshUserState();
}
function closeAuth(){
  auth.hidden = true;
  document.body.style.overflow = '';
}
async function refreshUserState(){
  try{
    const u = await Deployors.user();
    if(u){ showUser(); return; }
  }catch(e){}
  showGuest();
}

document.addEventListener('click',e=>{
  const openBtn = e.target.closest('[data-auth-open]');
  if(openBtn){ openAuth(); return; }
  const closeBtn = e.target.closest('[data-auth-close]');
  if(closeBtn){ closeAuth(); return; }
  if(e.target === auth){ closeAuth(); return; }
  const tab = e.target.closest('[data-auth-tab]');
  if(tab){
    const key = tab.getAttribute('data-auth-tab');
    if(key==='login') showLogin(); else showRegister();
    return;
  }
  const forgot = e.target.closest('[data-forgot-open]');
  if(forgot){ showReset(); return; }
  const myOrders = e.target.closest('[data-my-orders]');
  if(myOrders){
    loadOrders();
    return;
  }
  const signOut = e.target.closest('[data-sign-out]');
  if(signOut){
    signOutUser();
    return;
  }
  const resend = e.target.closest('[data-resend-code]');
  if(resend){
    resendCode();
    return;
  }
  const sendReset = e.target.closest('[data-send-reset]');
  if(sendReset){
    sendResetCode();
    return;
  }
  const resetSubmit = e.target.closest('[data-reset-submit]');
  if(resetSubmit){
    resetPassword();
    return;
  }
  const verifySubmit = e.target.closest('[data-verify-submit]');
  if(verifySubmit){
    verifyCode();
    return;
  }
});

loginForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const email = loginForm.querySelector('[name="email"]').value.trim();
  const pass = loginForm.querySelector('[name="password"]').value;
  const note = auth.querySelector('[data-login-note]');
  const btn = loginForm.querySelector('button[type="submit"]');
  let ok = true;
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ auth.querySelector('[data-err="login-email"]').textContent = 'أدخل بريدًا صحيحًا'; ok = false; } else auth.querySelector('[data-err="login-email"]').textContent = '';
  if(pass.length < 8){ auth.querySelector('[data-err="login-password"]').textContent = 'كلمة المرور 8 أحرف فأكثر'; ok = false; } else auth.querySelector('[data-err="login-password"]').textContent = '';
  if(!ok) return;
  btn.disabled = true; btn.textContent = 'جارٍ الدخول...';
  try{
    await Deployors.signIn(email,pass);
    setNote(note,'تم تسجيل الدخول بنجاح','success');
    showUser();
  }catch(err){
    setNote(note,err.message || 'تعذر تسجيل الدخول','error');
  }finally{
    btn.disabled = false; btn.textContent = 'تسجيل الدخول';
  }
});

registerForm.addEventListener('submit',async e=>{
  e.preventDefault();
  const email = registerForm.querySelector('[name="email"]').value.trim();
  const pass = registerForm.querySelector('[name="password"]').value;
  const note = auth.querySelector('[data-register-note]');
  const btn = registerForm.querySelector('button[type="submit"]');
  let ok = true;
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ auth.querySelector('[data-err="reg-email"]').textContent = 'أدخل بريدًا صحيحًا'; ok = false; } else auth.querySelector('[data-err="reg-email"]').textContent = '';
  if(pass.length < 8){ auth.querySelector('[data-err="reg-password"]').textContent = 'كلمة المرور 8 أحرف فأكثر'; ok = false; } else auth.querySelector('[data-err="reg-password"]').textContent = '';
  if(!ok) return;
  authEmail = email;
  btn.disabled = true; btn.textContent = 'جارٍ الإنشاء...';
  try{
    await Deployors.signUp(email,pass);
    setNote(note,'');
    showVerify();
  }catch(err){
    setNote(note,err.message || 'تعذر إنشاء الحساب','error');
  }finally{
    btn.disabled = false; btn.textContent = 'إنشاء الحساب';
  }
});

async function verifyCode(){
  const code = auth.querySelector('#auth-code').value.trim();
  const note = auth.querySelector('[data-verify-note]');
  if(!/^\d{6}$/.test(code)){ setNote(note,'أدخل رمز التحقق المكوّن من 6 أرقام','error'); return; }
  try{
    await Deployors.verifyEmail(authEmail,code);
    setNote(note,'تم تأكيد الحساب وتسجيل دخولك','success');
    showUser();
  }catch(err){
    setNote(note,err.message || 'رمز غير صحيح','error');
  }
}
async function resendCode(){
  const note = auth.querySelector('[data-verify-note]');
  try{
    await Deployors.resendCode(authEmail);
    setNote(note,'أُعيد إرسال الرمز إلى بريدك','success');
  }catch(err){
    setNote(note,err.message || 'تعذر إرسال الرمز','error');
  }
}
async function sendResetCode(){
  const email = auth.querySelector('#reset-email').value.trim();
  const note = auth.querySelector('[data-reset-note]');
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){ setNote(note,'أدخل بريدًا صحيحًا','error'); return; }
  resetEmail = email;
  try{
    await Deployors.forgotPassword(email);
    resetAfter.hidden = false;
    setNote(note,'أُرسل رمز إعادة التعيين إلى بريدك','success');
  }catch(err){
    setNote(note,err.message || 'تعذر إرسال الرمز','error');
  }
}
async function resetPassword(){
  const code = auth.querySelector('#reset-code').value.trim();
  const newPass = auth.querySelector('#reset-pass').value;
  const note = auth.querySelector('[data-reset-note]');
  if(!/^\d{6}$/.test(code)){ setNote(note,'أدخل رمز التحقق المكوّن من 6 أرقام','error'); return; }
  if(newPass.length < 8){ setNote(note,'كلمة المرور الجديدة 8 أحرف فأكثر','error'); return; }
  try{
    await Deployors.resetPassword(resetEmail,code,newPass);
    setNote(note,'تم تعيين كلمة المرور، سجّل دخولك الآن','success');
    auth.querySelector('#reset-email').value = '';
    auth.querySelector('#reset-code').value = '';
    auth.querySelector('#reset-pass').value = '';
    resetAfter.hidden = true;
    setTimeout(showLogin,600);
  }catch(err){
    setNote(note,err.message || 'تعذر إعادة التعيين','error');
  }
}
async function loadOrders(){
  const box = auth.querySelector('[data-auth-orders]');
  box.innerHTML = 'جارٍ تحميل الطلبات...';
  try{
    const list = await Deployors.list("orders");
    if(!list || !list.length){
      box.innerHTML = '<p class="auth-sub">لا توجد طلبات سابقة.</p>';
      return;
    }
    box.innerHTML = '';
    list.forEach(rec=>{
      const item = document.createElement('div');
      item.className = 'order-item';
      
      const head = document.createElement('div');
      head.className = 'order-head';
      const orderNumber = document.createElement('span');
      orderNumber.textContent = `طلب ${rec.id || ''}`;
      const status = document.createElement('span');
      status.className = 'order-status';
      status.textContent = (rec.data && rec.data.shippingStatus) || rec.status || 'جديد';
      head.appendChild(orderNumber);
      head.appendChild(status);
      item.appendChild(head);
      
      const meta = document.createElement('div');
      meta.className = 'order-meta';
      const date = document.createElement('span');
      date.textContent = rec.createdAt ? new Date(rec.createdAt).toLocaleDateString('ar-EG') : '';
      meta.appendChild(date);
      const city = document.createElement('span');
      city.textContent = rec.data && rec.data.city ? `المدينة: ${rec.data.city}` : '';
      meta.appendChild(city);
      const total = document.createElement('span');
      total.textContent = rec.data && rec.data.total != null ? `الإجمالي: ${formatPrice(rec.data.total)}` : '';
      meta.appendChild(total);
      item.appendChild(meta);
      
      box.appendChild(item);
    });
  }catch(err){
    box.innerHTML = '';
    box.textContent = err.message || 'تعذر تحميل الطلبات';
  }
}
async function signOutUser(){
  try{
    await Deployors.signOut();
  }catch(e){}
  showGuest();
  updateLabel();
}
refreshUserState();
})();
