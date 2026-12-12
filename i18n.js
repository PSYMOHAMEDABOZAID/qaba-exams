(function(){
  var KEY='qaba_lang';
  var saved=null; try{saved=localStorage.getItem(KEY);}catch(e){}
  var lang=saved==='en'?'en':'ar';
  window.QABA_LANG=lang;
  function apply(l){
    window.QABA_LANG=l;
    document.documentElement.lang=l;
    document.documentElement.dir=l==='ar'?'rtl':'ltr';
    document.body.setAttribute('dir',l==='ar'?'rtl':'ltr');
    document.querySelectorAll('[data-en]').forEach(function(el){
      if(!el.hasAttribute('data-ar')) el.setAttribute('data-ar',el.textContent);
      el.textContent = l==='en'? el.getAttribute('data-en') : el.getAttribute('data-ar');
    });
    document.querySelectorAll('[data-en-html]').forEach(function(el){
      if(!el.hasAttribute('data-ar-html')) el.setAttribute('data-ar-html',el.innerHTML);
      el.innerHTML = l==='en'? el.getAttribute('data-en-html') : el.getAttribute('data-ar-html');
    });
    var a=document.getElementById('lang-ar'), b=document.getElementById('lang-en');
    if(a&&b){a.setAttribute('aria-pressed',String(l==='ar'));b.setAttribute('aria-pressed',String(l==='en'));}
    try{localStorage.setItem(KEY,l);}catch(e){}
    document.dispatchEvent(new CustomEvent('langchange',{detail:{lang:l}}));
  }
  window.QABA_SET_LANG=apply;
  document.addEventListener('DOMContentLoaded',function(){
    var a=document.getElementById('lang-ar'), b=document.getElementById('lang-en');
    if(a)a.addEventListener('click',function(){apply('ar');});
    if(b)b.addEventListener('click',function(){apply('en');});
    apply(lang);
  });
})();
