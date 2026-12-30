
document.documentElement.classList.add('js');
document.documentElement.classList.add('reveal');
try{
  const observer = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{ if(entry.isIntersecting){ entry.target.classList.add('in'); observer.unobserve(entry.target); } });
  },{threshold:.12});
  document.querySelectorAll('.reveal:not(.in)').forEach(el=>observer.observe(el));
  setTimeout(()=>document.querySelectorAll('.reveal:not(.in)').forEach(el=>el.classList.add('in')),2000);
}catch(e){}
