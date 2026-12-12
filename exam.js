(function(){
  var qs=new URLSearchParams(location.search);
  var level=(qs.get('level')||'abat').toLowerCase();
  var form=parseInt(qs.get('form')||'1',10);
  var lang=(qs.get('lang')||localStorage.getItem('qaba_lang')||'ar')==='en'?'en':'ar';
  window.QABA_LANG=lang;
  document.documentElement.lang=lang; document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.body.setAttribute('dir',lang==='ar'?'rtl':'ltr');
  var T={
    ar:{q:'سؤال',qs:'سؤال',of:'من',next:'التالي',prev:'السابق',submit:'تسليم',flag:'علّم للمراجعة',flagged:'معلّم للمراجعة',exit:'خروج',
      answered:'تمت الإجابة',empty:'دون إجابة',review:'مراجعة',saved:'تُحفظ إجاباتك تلقائيًا في متصفحك.',
      confirmSubmit:'هناك {n} سؤالًا دون إجابة. هل تريد التسليم على أي حال؟',timeUp:'انتهى الوقت، وتم التسليم تلقائيًا.',
      pass:'ناجح',fail:'يحتاج إلى إعادة',passLine:'تجاوزت نسبة النجاح {p}٪ — وهي نفس نسبة كابا.',failLine:'نسبتك أقل من {p}٪. هذه أقرب المجالات إليك، فابدأ بمراجعتها.',
      time:'الوقت',correct:'صحيحة',wrong:'خطأ',blank:'دون إجابة',again:'أعد النموذج',back:'رجوع إلى المستوى',
      domTitle:'أداؤك في كل مجال',recTitle:'خطة المذاكرة',revTitle:'مراجعة الإجابات',
      recIntro:'رُتبت المجالات التي نسبتك فيها أقل من {p}٪ حسب الأولوية، وراجع هذه الموضوعات:',
      allGood:'أداؤك فوق نسبة النجاح في كل المجالات. تابع النموذج التالي لتثبيت ما تعلمته.',
      yourAnswer:'إجابتك',rightAnswer:'الإجابة الصحيحة',noAnswer:'لا توجد إجابة',why:'التوضيح',
      level:'المستوى',model:'النموذج',notFound:'لم يُعثر على هذا النموذج.'},
    en:{q:'Question',qs:'Questions',of:'of',next:'Next',prev:'Back',submit:'Submit',flag:'Flag for review',flagged:'Flagged',exit:'Exit',
      answered:'Answered',empty:'Empty',review:'Review',saved:'Your answers save automatically in this browser.',
      confirmSubmit:'You still have {n} unanswered. Submit anyway?',timeUp:'Time is up. Your exam was submitted.',
      pass:'Pass',fail:'Needs work',passLine:'You are above the {p}% cut score, same as QABA.',failLine:'Below {p}%. These are your weakest domains, start there.',
      time:'Time',correct:'Correct',wrong:'Wrong',blank:'Blank',again:'Retake',back:'Back to level',
      domTitle:'Performance by domain',recTitle:'Study plan',revTitle:'Answer review',
      recIntro:'Domains below {p}%, ordered by priority. Revise these topics:',
      allGood:'You are above the cut score in every domain. Move to the next model to consolidate.',
      yourAnswer:'Your answer',rightAnswer:'Correct',noAnswer:'No answer',why:'Why',
      level:'Level',model:'Model',notFound:'Model not found.'}
  }[lang];
  function L(x){return x&&typeof x==='object'?(x[lang]||x.ar):x;}
  function pct(n,d){return d?Math.round(n*100/d):0;}

  var state={i:0,ans:[],flags:[],left:0,started:Date.now(),timerId:null,done:false,data:null,items:null};
  var KEY='qaba_prog_'+level+'_'+form+'_'+lang;
  var BEST='qaba_best_'+level+'_'+form+'_'+lang;

  var s=document.createElement('script');
  s.src=level+'-'+form+'.js?v=20261213';
  s.onload=function(){
    state.data=window.QABA_DATA;
    if(!state.data||!state.data.items){document.getElementById('bar-title').textContent=T.notFound;return;}
    state.items=state.data.items; state.form=state.data.form||form;
    init();
  };
  s.onerror=function(){document.getElementById('bar-title').textContent=T.notFound;};
  document.head.appendChild(s);

  function init(){
    var d=state.data;
    state.left=d.minutes*60;
    document.title=(lang==='ar'?'نموذج امتحان ':'Mock exam ')+d.code+' — '+(lang==='ar'?'النموذج ':'Model ')+form;
    document.getElementById('bar-title').childNodes[0].nodeValue=d.code+' · '+(lang==='ar'?'النموذج ':'Model ')+form;
    document.getElementById('bar-sub').textContent=(lang==='ar'?d.name.ar:d.name.en)+' · '+state.items.length+' '+T.qs;
    document.getElementById('save-note').textContent=T.saved;
    restore();
    renderPalette(); render();
    document.getElementById('prev').onclick=function(){go(state.i-1);};
    document.getElementById('next').onclick=function(){go(state.i+1);};
    document.getElementById('flag').onclick=function(){state.flags[state.i]=!state.flags[state.i];render();renderPalette();save();};
    document.getElementById('submit').onclick=function(){trySubmit();};
    document.getElementById('exit-btn').onclick=function(){location.href=level+'.html?lang='+lang;};
    var pb=document.getElementById('palette-btn'); if(pb) pb.onclick=function(){document.body.classList.toggle('palette-open');};
    document.addEventListener('keydown',function(e){
      if(e.target.tagName==='INPUT')return;
      if(e.key==='ArrowRight'&&lang==='ar')go(state.i-1);
      else if(e.key==='ArrowLeft'&&lang==='ar')go(state.i+1);
      else if(e.key==='ArrowLeft')go(state.i-1);
      else if(e.key==='ArrowRight')go(state.i+1);
      else if(/^[1-9]$/.test(e.key)){var k=parseInt(e.key,10)-1;if(k<4)pick(k);}
    });
    state.timerId=setInterval(tick,1000); paintTimer();
  }
  function tick(){ if(state.done)return; state.left--; paintTimer(); if(state.left<=0){clearInterval(state.timerId);state.done=true;submit(true);} }
  function paintTimer(){
    var t=document.getElementById('timer'), m=Math.floor(Math.max(state.left,0)/60), sec=Math.max(state.left,0)%60;
    document.getElementById('timer-txt').textContent=(m<10?'0':'')+m+':'+(sec<10?'0':'')+sec;
    t.classList.toggle('warn',state.left<=300);
  }
  function restore(){
    try{
      var raw=localStorage.getItem(KEY); if(!raw)return;
      var o=JSON.parse(raw);
      if(o&&o.ans&&o.ans.length===state.items.length){state.ans=o.ans;state.flags=o.flags||[];state.left=o.left||state.left;state.i=Math.min(o.i||0,state.items.length-1);}
    }catch(e){}
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify({ans:state.ans,flags:state.flags,left:state.left,i:state.i}));}catch(e){}
  }
  function go(i){ if(i<0||i>=state.items.length)return; state.i=i; render(); renderPalette(); save(); }
  function pick(k){
    if(state.done)return;
    state.ans[state.i]=k; render(); renderPalette(); save();
    if(state.i<state.items.length-1){setTimeout(function(){go(state.i+1);},220);} else render();
  }
  function render(){
    var it=state.items[state.i], d=state.data;
    var dom=d.domains.filter(function(x){return x.code===it.d;})[0];
    document.getElementById('qnum').textContent=T.q+' '+(state.i+1)+' '+T.of+' '+state.items.length;
    document.getElementById('qdom').textContent=dom?L(dom.name):'';
    document.getElementById('qstem').textContent=L(it.q);
    var host=document.getElementById('opts'); host.innerHTML='';
    it.o.forEach(function(op,idx){
      var lab=document.createElement('label');
      lab.className='opt'+(state.ans[state.i]===idx?' sel':'');
      lab.innerHTML='<input type="radio" name="opt" '+(state.ans[state.i]===idx?'checked':'')+'><span class="k">'+(lang==='ar'?['أ','ب','ج','د'][idx]:['A','B','C','D'][idx])+'</span><span>'+L(op)+'</span>';
      lab.onclick=function(e){e.preventDefault();pick(idx);};
      host.appendChild(lab);
    });
    var answered=state.ans.filter(function(x){return x!==undefined&&x!==null;}).length;
    document.getElementById('prog').style.width=pct(answered,state.items.length)+'%';
    document.getElementById('prog-lbl').textContent=answered+' / '+state.items.length;
    var f=document.getElementById('flag'); f.classList.toggle('on',!!state.flags[state.i]);
    f.textContent=state.flags[state.i]?T.flagged:T.flag;
    document.getElementById('prev').disabled=state.i===0;
    var last=state.i===state.items.length-1;
    document.getElementById('next').style.display=last?'none':'';
    document.getElementById('submit').style.display=last?'':'none';
  }
  function renderPalette(){
    var host=document.getElementById('pgrid'); host.innerHTML='';
    state.items.forEach(function(_,i){
      var b=document.createElement('button'); b.type='button'; b.textContent=(i+1);
      var cls=state.flags[i]?'flag':(state.ans[i]!==undefined?'done':'');
      if(cls)b.className=cls; if(i===state.i)b.className=(b.className+' cur').trim();
      b.onclick=function(){go(i);document.body.classList.remove('palette-open');};
      host.appendChild(b);
    });
  }
  function trySubmit(){
    var blanks=state.items.length-state.ans.filter(function(x){return x!==undefined;}).length;
    if(blanks>0&&!confirm(T.confirmSubmit.replace('{n}',blanks)))return;
    state.done=true; clearInterval(state.timerId); submit(false);
  }

  function submit(auto){
    var d=state.data, items=state.items;
    var correct=0, blank=0, dom={};
    items.forEach(function(it,i){
      var a=state.ans[i];
      if(a===undefined){blank++;}
      var ok=(a===it.a); if(ok&&!it.p)correct++;
      var key=it.d; dom[key]=dom[key]||{c:0,t:0}; dom[key].t++; if(ok)dom[key].c++;
    });
    var scored=items.filter(function(x){return !x.p;}); var score=pct(correct,scored.length), pass=score>=d.pass;
    try{
      var prev=parseInt(localStorage.getItem(BEST)||'-1',10);
      if(isNaN(prev)||score>prev)localStorage.setItem(BEST,String(score));
      localStorage.setItem('qaba_last_'+level+'_'+form+'_'+lang,JSON.stringify({score:score,at:Date.now()}));
      localStorage.removeItem(KEY);
    }catch(e){}
    document.getElementById('exam-view').style.display='none';
    var rv=document.getElementById('result-view'); rv.style.display='';
    window.scrollTo(0,0);
    var color=pass?'#17845A':'#B93B2E';
    document.getElementById('ring').style.background='conic-gradient('+color+' 0 '+score+'%,#EDF2F1 '+score+'% 100%)';
    document.getElementById('score-pct').textContent=score+'%';
    document.getElementById('score-frac').textContent=correct+' / '+scored.length;
    var v=document.getElementById('verdict'); v.className='verdict '+(pass?'pass':'fail');
    v.textContent=(pass?'✓ ':'! ')+(pass?T.pass:T.fail);
    document.getElementById('res-title').textContent=d.code+' · '+(lang==='ar'?'النموذج ':'Model ')+state.form+' — '+(pass?(lang==='ar'?'عدّيت':'Passed'):(lang==='ar'?'محتاج مراجعة':'Needs review'));
    document.getElementById('res-line').textContent=(pass?T.passLine:T.failLine).replace('{p}',d.pass);
    var used=Math.max(0,d.minutes*60-state.left), mm=Math.floor(used/60), ss=used%60;
    document.getElementById('st-time').textContent=mm+':'+(ss<10?'0':'')+ss;
    document.getElementById('st-correct').textContent=correct;
    document.getElementById('st-wrong').textContent=(scored.length-blank-correct);
    document.getElementById('st-blank').textContent=blank;
    var dl=document.getElementById('dom-list'); dl.innerHTML='';
    d.domains.forEach(function(dm){
      var st=dom[dm.code]||{c:0,t:0}; if(!st.t)return;
      var p=pct(st.c,st.t);
      var cls=p>=d.pass?'':(p>=d.pass-20?'mid':'low');
      dl.insertAdjacentHTML('beforeend','<div class="row"><div class="lbl"><span>'+L(dm.name)+' <em>('+st.c+'/'+st.t+')</em></span><span>'+p+'%</span></div><div class="tr"><i class="'+cls+'" style="width:'+p+'%"></i></div></div>');
    });
    var weak=d.domains.map(function(dm){var st=dom[dm.code]||{c:0,t:0};return {dm:dm,p:st.t?pct(st.c,st.t):null,t:st.t};})
      .filter(function(x){return x.t&&x.p<d.pass;})
      .sort(function(a,b){return (a.p-b.p)||((b.dm.weight||0)-(a.dm.weight||0));});
    var rec=document.getElementById('rec-list'); rec.innerHTML='';
    if(!weak.length){
      rec.innerHTML='<li><h4>'+(lang==='ar'?'ممتاز':'Great')+'</h4><p style="margin:0;font-size:14px;color:var(--ink2)">'+T.allGood+'</p></li>';
    }else{
      rec.insertAdjacentHTML('beforeend','<li style="border:0;padding:0 0 4px"><p style="margin:0;font-size:13.5px;color:var(--muted)">'+T.recIntro.replace('{p}',d.pass)+'</p></li>');
      weak.forEach(function(w){
        var topics=(w.dm.topics&&(w.dm.topics[lang]||w.dm.topics.ar))||[];
        rec.insertAdjacentHTML('beforeend','<li><h4>'+L(w.dm.name)+'<span>'+w.p+'%</span></h4><ul>'+topics.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ul></li>');
      });
    }
    var rev=document.getElementById('review'); rev.innerHTML='';
    items.forEach(function(it,i){
      var a=state.ans[i], ok=(a===it.a);
      var dom=d.domains.filter(function(x){return x.code===it.d;})[0];
      var yours=(a===undefined)?T.noAnswer:L(it.o[a]);
      rev.insertAdjacentHTML('beforeend','<div class="rev"><div class="h"><span>'+(i+1)+' · '+(dom?L(dom.name):'')+'</span><span class="st'+(ok?'':' bad')+'">'+(ok?'✓ '+(lang==='ar'?'صح':'correct'):'✗ '+(lang==='ar'?'غلط':'wrong'))+'</span></div>'+
        '<div class="q">'+L(it.q)+'</div>'+
        '<div class="a">'+T.yourAnswer+': '+(ok?'<b>'+yours+'</b>':yours)+' · '+T.rightAnswer+': <b>'+L(it.o[it.a])+'</b></div>'+
        (it.e?'<div class="exp"><b>'+T.why+':</b> '+L(it.e)+'</div>':'')+'</div>');
    });
    document.getElementById('again').href='exam.html?level='+level+'&form='+state.form+'&lang='+lang;
    document.getElementById('back-level').href=level+'.html?lang='+lang;
    document.getElementById('back-level').textContent=T.back;
    document.getElementById('again').textContent=T.again;
  }
  window.__qabaSubmit=function(){ if(state.done)return; state.done=true; clearInterval(state.timerId); submit(false); };
})();
