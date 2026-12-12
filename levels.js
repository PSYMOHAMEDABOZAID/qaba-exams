window.LEVELS=[{"id": "abat", "code": "ABAT", "color": "#0E6B5C", "name": {"ar": "فني تحليل السلوك التطبيقي", "en": "Applied Behavior Analysis Technician"}, "tier": {"ar": "المستوى الأول · دخول", "en": "Entry level"}, "desc": {"ar": "للفني الذي يعمل مباشرة مع المتعلم تحت إشراف مختص، ويجمع البيانات وينفّذ الخطة.", "en": "For the technician who works directly with the learner under supervision, runs programs and collects data."}, "real": {"ar": "١٢٥ سؤال · ساعتين · ٧٢٪", "en": "125 questions · 2 hours · 72%"}, "domains": {"ar": "14 مجالًا", "en": "14 domains"}, "forms": 5, "items": 100, "available": true}, {"id": "qasps", "code": "QASP-S", "color": "#1F5F8B", "name": {"ar": "ممارس خدمات التوحد — مشرف", "en": "Qualified Autism Services Practitioner - Supervisor"}, "tier": {"ar": "المستوى الثاني · إشراف", "en": "Mid tier · supervisor"}, "desc": {"ar": "للممارس الخبير الذي يدرّب الفريق والأسر، ويتابع الأهداف، ويشرف على المستوى الأول.", "en": "For the experienced practitioner who trains staff and families, monitors goals and supervises entry-level staff."}, "real": {"ar": "١٢٥ سؤال · ٣ ساعات · ٧٢٪", "en": "125 questions · 3 hours · 72%"}, "domains": {"ar": "9 مجالًا", "en": "9 domains"}, "forms": 5, "items": 100, "available": true}, {"id": "qba", "code": "QBA", "color": "#7A4B8C", "name": {"ar": "محلل السلوك المؤهل", "en": "Qualified Behavior Analyst"}, "tier": {"ar": "المستوى الثالث · محلل", "en": "Mastery level · analyst"}, "desc": {"ar": "لمحلل السلوك الذي يدير البرنامج: التقييم، تحليل البيانات، بناء الأهداف، والإشراف.", "en": "For the behavior analyst who owns program oversight: assessment, data analysis, goals, supervision."}, "real": {"ar": "١٢٥ سؤال · ٣ ساعات · ٧٢٪", "en": "125 questions · 3 hours · 72%"}, "domains": {"ar": "9 مجالًا", "en": "9 domains"}, "forms": 5, "items": 100, "available": true}];
window.renderLevelCards=function(){
  var host=document.getElementById('level-cards'); if(!host) return;
  var l=window.QABA_LANG||'ar';
  host.innerHTML=window.LEVELS.map(function(v){
    var inner='<div class="top"><span class="badge" style="background:'+v.color+'">'+v.code+'</span>'+
      '<span><h3>'+v.code+'</h3><span class="sub">'+v.name[l]+'</span></span></div>'+
      '<p>'+v.desc[l]+'</p>'+
      '<div class="meta"><span class="chip">'+v.real[l]+'</span><span class="chip alt">'+(l==="ar"?(v.forms+" من ٥ نماذج"):(v.forms+" of 5 models"))+'</span>'+(v.forms<5?'<span class="chip" style="background:#FFF1CC;color:#7A5F14">'+(l==="ar"?"قيد الإضافة":"being added")+'</span>':'')+'</div>'+
      '<div class="forms-mini">'+[1,2,3,4,5].map(function(n){return '<i>'+n+'</i>';}).join('')+'</div>'+
      '<div class="go"><span>'+(v.available?(l==='ar'?'ادخل المستوى':'Open level'):(l==='ar'?'قريبًا':'Coming soon'))+'</span><span>←</span></div>';
    return v.available? '<a class="lvl" href="'+v.id+'.html">'+inner+'</a>' : '<div class="lvl" style="opacity:.55">'+inner+'</div>';
  }).join('');
};
document.addEventListener('DOMContentLoaded',function(){
  window.renderLevelCards();
  document.addEventListener('langchange',window.renderLevelCards);
});
