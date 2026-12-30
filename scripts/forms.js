
(function(){
const form = document.querySelector('[data-subscribe]');
if(!form) return;
form.addEventListener('submit',async e=>{
  e.preventDefault();
  const input = form.querySelector('input[name="contact"]');
  const note = form.querySelector('[data-form-note]');
  const val = input.value.trim();
  if(!val){ note.textContent = 'اكتب وسيلة التواصل أولًا'; note.style.color='#C23B3B'; return; }
  const btn = form.querySelector('button[type="submit"]');
  btn.disabled = true; btn.textContent = 'جارٍ الحفظ...';
  try{
    await Deployors.save("subscribers",{contact:val});
    note.textContent = 'تم اشتراكك بنجاح، شكرًا لك';
    note.style.color = 'var(--accent)';
    input.value = '';
  }catch(err){
    note.textContent = err.message || 'تعذر الحفظ الآن';
    note.style.color = '#C23B3B';
  }finally{
    btn.disabled = false; btn.textContent = 'اشترك';
  }
});
})();
