(function(){
'use strict';

/* ================= Utilities ================= */
var BN='০১২৩৪৫৬৭৮৯';
function toBn(s){return String(s==null?'':s).replace(/\d/g,function(d){return BN[d]})}
function toEn(s){return String(s==null?'':s).replace(/[০-৯]/g,function(d){return BN.indexOf(d)})}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function escAttr(s){return esc(s)}
function $(id){return document.getElementById(id)}
function clamp(n,min,max){n=parseFloat(n);if(!isFinite(n))n=min;return Math.max(min,Math.min(max,n))}
function numOr(v,d){var n=parseFloat(v);return isFinite(n)?n:d}
var BORDER_STYLES={solid:1,double:1,dotted:1,dashed:1,groove:1,ridge:1,inset:1,outset:1};
function cssBorderStyle(v){var s=String(v||'solid');return BORDER_STYLES[s]?s:'solid'}
function loadJSON(key,fallback){try{var v=localStorage.getItem(key);return v?JSON.parse(v):fallback}catch(e){return fallback}}
function saveJSON(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch(e){return false}}
function clone(o){return JSON.parse(JSON.stringify(o))}
function uid(prefix){return (prefix||'tpl')+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,7)}
function safeKey(k,fallback){
  var out=String(k==null?'':k).trim().replace(/[^A-Za-z0-9_\-]/g,'_');
  out=out.replace(/^_+|_+$/g,'');
  return out||(fallback||'field');
}
function mergeDeep(base,over){
  if(Array.isArray(over))return over.slice();
  if(over&&typeof over==='object'){
    var out=(base&&typeof base==='object'&&!Array.isArray(base))?Object.assign({},base):{};
    Object.keys(over).forEach(function(k){out[k]=mergeDeep(out[k],over[k])});
    return out;
  }
  return over===undefined?base:over;
}
function setPath(obj,path,value){
  var parts=String(path).split('.'),o=obj;
  for(var i=0;i<parts.length-1;i++){var k=parts[i];if(o[k]==null||typeof o[k]!=='object')o[k]={};o=o[k]}
  o[parts[parts.length-1]]=value;
}
function getPath(obj,path){
  var parts=String(path).split('.'),o=obj;
  for(var i=0;i<parts.length;i++){if(o==null)return undefined;o=o[parts[i]]}
  return o;
}
function toHex6(c){
  c=String(c||'').trim();
  if(/^#[0-9a-f]{6}$/i.test(c))return c;
  if(/^#[0-9a-f]{3}$/i.test(c))return '#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3];
  return '#ffffff';
}
function withAlpha(hex,a){
  hex=toHex6(hex);
  var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
  return 'rgba('+r+','+g+','+b+','+(a==null?1:a)+')';
}
function textToTableRows(text){
  return String(text==null?'':text).split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean).map(function(l){return l.split('|').map(function(x){return x.trim()})});
}
function tableRowsToText(rows){
  if(!Array.isArray(rows))return String(rows||'');
  return rows.map(function(r){return Array.isArray(r)?r.join(' | '):String(r)}).join('\n');
}
function uniqueName(name){
  var base=String(name||'টেমপ্লেট').trim()||'টেমপ্লেট',n=1,out=base;
  while(templates.some(function(t){return t.name===out})){
    n++;out=base+' ('+toBn(n)+')';
  }
  return out;
}

var toastT=null;
function notify(msg){
  var t=$('toast');if(!t)return;
  t.textContent=msg;t.hidden=false;clearTimeout(toastT);
  toastT=setTimeout(function(){t.hidden=true},4000);
}

/* ================= Bengali date words ================= */
var W99=('শূন্য,এক,দুই,তিন,চার,পাঁচ,ছয়,সাত,আট,নয়,দশ,এগার,বার,তের,চৌদ্দ,পনের,ষোল,সতের,আঠার,উনিশ,'+
  'বিশ,একুশ,বাইশ,তেইশ,চব্বিশ,পঁচিশ,ছাব্বিশ,সাতাশ,আটাশ,ঊনত্রিশ,'+
  'ত্রিশ,একত্রিশ,বত্রিশ,তেত্রিশ,চৌত্রিশ,পঁয়ত্রিশ,ছত্রিশ,সাঁইত্রিশ,আটত্রিশ,ঊনচল্লিশ,'+
  'চল্লিশ,একচল্লিশ,বিয়াল্লিশ,তেতাল্লিশ,চুয়াল্লিশ,পঁয়তাল্লিশ,ছেচল্লিশ,সাতচল্লিশ,আটচল্লিশ,ঊনপঞ্চাশ,'+
  'পঞ্চাশ,একান্ন,বাহান্ন,তিপ্পান্ন,চুয়ান্ন,পঞ্চান্ন,ছাপ্পান্ন,সাতান্ন,আটান্ন,ঊনষাট,'+
  'ষাট,একষট্টি,বাষট্টি,তেষট্টি,চৌষট্টি,পঁয়ষট্টি,ছেষট্টি,সাতষট্টি,আটষট্টি,ঊনসত্তর,'+
  'সত্তর,একাত্তর,বাহাত্তর,তিয়াত্তর,চুয়াত্তর,পঁচাত্তর,ছিয়াত্তর,সাতাত্তর,আটাত্তর,ঊনআশি,'+
  'আশি,একাশি,বিরাশি,তিরাশি,চুরাশি,পঁচাশি,ছিয়াশি,সাতাশি,অটাশি,ঊননব্বই,'+
  'নব্বই,একানব্বই,বিরানব্বই,তিরানব্বই,চুরানব্বই,পঁচানব্বই,ছিয়ানব্বই,সাতানব্বই,আটানব্বই,নিরানব্বই').split(',');
W99[87]='সাতাশি';W99[88]='আটাশি';
W99[11]='এগারো';W99[12]='বারো';W99[13]='তেরো';W99[15]='পনেরো';W99[16]='ষোলো';W99[17]='সতেরো';W99[18]='আঠারো';
var MONTHS=['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
function yearWords(y){
  var th=Math.floor(y/1000),hu=Math.floor(y%1000/100),rest=y%100,out=[];
  if(th)out.push(W99[th]+' হাজার');
  if(hu)out.push(W99[hu]+' শত');
  if(rest||!out.length)out.push(W99[rest]);
  return out.join(' ');
}
function dobWords(s){
  var m=toEn(s||'').trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/);
  if(!m)return '';
  var d=+m[1],mo=+m[2],y=+m[3];
  if(d<1||d>31||mo<1||mo>12||y<1900)return '';
  return W99[d]+' '+MONTHS[mo-1]+' '+yearWords(y);
}
function dobText(s){
  if(!s)return '';
  var w=dobWords(s);
  return toBn(toEn(s).trim())+(w?' (কথায়: '+w+')':'');
}
function dobToIso(s){
  var m=toEn(s||'').trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/);
  if(!m)return '';
  return m[3]+'-'+('0'+m[2]).slice(-2)+'-'+('0'+m[1]).slice(-2);
}
function isoToDob(iso){
  var m=String(iso||'').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if(!m)return '';
  return toBn(m[3]+'/'+m[2]+'/'+m[1]);
}
function parseDmy(s){
  var m=toEn(s||'').trim().match(/^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{4})$/);
  if(!m)return null;
  var d=+m[1],mo=+m[2],y=+m[3],dt=new Date(y,mo-1,d);
  if(dt.getFullYear()!==y||dt.getMonth()!==mo-1||dt.getDate()!==d)return null;
  return {d:d,m:mo,y:y};
}
function fmtDmy(d,m,y){return toBn(('0'+d).slice(-2)+'/'+('0'+m).slice(-2)+'/'+y)}
var DOW_BN=['রবি','সোম','মঙ্গল','বুধ','বৃহ','শুক্র','শনি'];
var activeCal=null;
function closeCal(){if(activeCal&&activeCal.pop){activeCal.pop.hidden=true;activeCal=null}}
document.addEventListener('click',function(e){
  if(!activeCal)return;
  if(activeCal.pop.contains(e.target)||(activeCal.btn&&activeCal.btn.contains(e.target))||(activeCal.input&&activeCal.input.contains(e.target)))return;
  closeCal();
});
function openCal(pop,input,btn){
  if(activeCal&&activeCal.pop===pop){closeCal();return}
  closeCal();
  activeCal={pop:pop,input:input,btn:btn,view:null};
  renderCal();
  pop.hidden=false;
}
function renderCal(){
  if(!activeCal)return;
  var pop=activeCal.pop,input=activeCal.input;
  var cur=parseDmy(input.value),today=new Date();
  if(!activeCal.view){var base=cur||{d:today.getDate(),m:today.getMonth()+1,y:today.getFullYear()};activeCal.view={m:base.m,y:base.y}}
  var vm=activeCal.view.m,vy=activeCal.view.y;
  var minY=1900,maxY=2100;
  vy=Math.max(minY,Math.min(maxY,vy));activeCal.view.y=vy;
  var first=new Date(vy,vm-1,1),startDow=first.getDay();
  var daysInMonth=new Date(vy,vm,0).getDate();
  var prevDays=new Date(vy,vm-1,0).getDate();
  var monthOpts='';
  for(var mi=0;mi<12;mi++)monthOpts+='<option value="'+(mi+1)+'"'+(mi+1===vm?' selected':'')+'>'+esc(MONTHS[mi])+'</option>';
  var h='<div class="cal-head">';
  h+='<button type="button" data-cal="prev" aria-label="আগের মাস">‹</button>';
  h+='<div class="cal-ym">';
  h+='<select class="cal-month" data-cal="month" aria-label="মাস">'+monthOpts+'</select>';
  h+='<input class="cal-year" data-cal="year" type="number" min="'+minY+'" max="'+maxY+'" value="'+vy+'" aria-label="বছর">';
  h+='</div>';
  h+='<button type="button" data-cal="next" aria-label="পরের মাস">›</button>';
  h+='</div>';
  h+='<div class="cal-grid">';
  for(var i=0;i<7;i++)h+='<div class="cal-dow">'+DOW_BN[i]+'</div>';
  var total=42;
  for(var c=0;c<total;c++){
    var dayNum=c-startDow+1,cls='cal-cell',d,m,y;
    if(dayNum<1){d=prevDays+dayNum;m=vm-1;y=vy;if(m<1){m=12;y--}cls+=' muted'}
    else if(dayNum>daysInMonth){d=dayNum-daysInMonth;m=vm+1;y=vy;if(m>12){m=1;y++}cls+=' muted'}
    else{d=dayNum;m=vm;y=vy}
    var isToday=(d===today.getDate()&&m===today.getMonth()+1&&y===today.getFullYear());
    var isSel=cur&&d===cur.d&&m===cur.m&&y===cur.y;
    if(isToday)cls+=' today';
    if(isSel)cls+=' sel';
    h+='<button type="button" class="'+cls+'" data-cal-day="'+y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2)+'">'+toBn(d)+'</button>';
  }
  h+='</div><div class="cal-foot"><button type="button" data-cal="clear">মুছুন</button><button type="button" data-cal="today">আজ</button></div>';
  pop.innerHTML=h;

  pop.querySelectorAll('[data-cal-day]').forEach(function(b){
    b.addEventListener('click',function(e){
      e.preventDefault();e.stopPropagation();
      var p=b.getAttribute('data-cal-day').split('-');
      input.value=fmtDmy(+p[2],+p[1],+p[0]);
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.dispatchEvent(new Event('change',{bubbles:true}));
      closeCal();
    });
  });
  pop.querySelector('[data-cal="prev"]').addEventListener('click',function(e){e.preventDefault();activeCal.view.m--;if(activeCal.view.m<1){activeCal.view.m=12;activeCal.view.y--}renderCal()});
  pop.querySelector('[data-cal="next"]').addEventListener('click',function(e){e.preventDefault();activeCal.view.m++;if(activeCal.view.m>12){activeCal.view.m=1;activeCal.view.y++}renderCal()});
  var mSel=pop.querySelector('[data-cal="month"]');
  if(mSel)mSel.addEventListener('change',function(){activeCal.view.m=parseInt(this.value,10)||1;renderCal()});
  var yInp=pop.querySelector('[data-cal="year"]');
  if(yInp){
    yInp.addEventListener('change',function(){var y=parseInt(toEn(this.value),10);if(isFinite(y))activeCal.view.y=Math.max(minY,Math.min(maxY,y));renderCal()});
    yInp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();this.dispatchEvent(new Event('change'))}});
  }
  pop.querySelector('[data-cal="clear"]').addEventListener('click',function(e){e.preventDefault();input.value='';input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));closeCal()});
  pop.querySelector('[data-cal="today"]').addEventListener('click',function(e){e.preventDefault();var t=new Date();input.value=fmtDmy(t.getDate(),t.getMonth()+1,t.getFullYear());input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));closeCal()});
}
function attachCalendar(inputId,btnId,popId){
  var input=$(inputId),btn=$(btnId),pop=$(popId);
  if(!input||!btn||!pop)return;
  btn.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();openCal(pop,input,btn)});
  input.addEventListener('focus',function(){/* keep manual typing */});
}

/* ================= Defaults ================= */
var today=new Date();
var todayBn=toBn(('0'+today.getDate()).slice(-2)+'/'+('0'+(today.getMonth()+1)).slice(-2)+'/'+today.getFullYear());
var BASE={
  school:'লিডারশিপ স্কুল এন্ড কলেজ',
  addr:'গ্রাম: লোহাগাড়া, ডাকঘর: লোহাগাড়া সদর, উপজেলা: লোহাগাড়া, জেলা: চট্টগ্রাম।',
  est:'২০২১',emis:'৯১৪০৮০৪১৬০৪',year:toBn(today.getFullYear()),date:todayBn,
  m1:'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',m2:'প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়',m3:'প্রাথমিক শিক্ষা অধিদপ্তর',
  title:'প্রত্যয়ন পত্র',cls:'৫ম',exam:'তৃতীয় প্রান্তিক মূল্যায়নে',
  sigL1:'স্বাক্ষর',sigL2:'শ্রেণি শিক্ষক',desig:'প্রধান শিক্ষক',sigLoc:'লোহাগাড়া, চট্টগ্রাম',
  table:'নম্বর | গ্রেড ও অবস্থান\n৮০-১০০ | ক-অতি উত্তম\n৬০-৭৯ | খ-উত্তম\n৪০-৫৯ | গ-সন্তোষজনক\n০০-৩৯ | ঘ-সহায়তা প্রয়োজন',
  dvil:'লোহাগাড়া',dpo:'লোহাগাড়া',dup:'লোহাগাড়া',ddi:'চট্টগ্রাম'
};
var LEGACY=loadJSON('pp_settings_v2',{});
function legacyVal(k){
  var v=LEGACY[k];
  if(v!=null&&String(v).trim()!=='')return String(v).trim();
  return BASE[k];
}
var FONT_DEFAULT={body:'Noto Sans Bengali',heading:'Noto Serif Bengali',custom:''};

function makeDefaultTemplate(useLegacy){
  function val(k){return useLegacy?legacyVal(k):BASE[k]}
  var school=val('school'),desig=val('desig');
  return {
    id:uid('tpl'),
    name:val('title')||'প্রত্যয়ন পত্র',
    background:{type:'pattern',pattern:'goldDots',image:'',fit:'cover',opacity:1,color:'#fffdf6',overlay:'',overlayOpacity:0.25},
    frame:{outer:{show:true,color:'#b8902f',width:1.1,style:'solid'},inner:{show:true,color:'#b8902f',width:0.5,style:'solid'},innerFill:'#fffdf6',innerOpacity:1},
    header:{
      logoL:'',logoR:'',showLogoL:true,showLogoR:true,
      schoolLogo:'',showSchoolLogo:false,schoolLogoSize:9,
      lines:[val('m1'),val('m2'),val('m3')],
      school:school,
      address:val('addr'),
      meta:'বিদ্যালয় প্রতিষ্ঠার সন: '+val('est')+' খ্রি., IPEMIS নং: '+val('emis')
    },
    meta:{showSerial:true,serialLabel:'সিরিয়াল নং',showDate:true,dateLabel:'তারিখ'},
    title:val('title'),
    doc:{year:val('year'),date:val('date'),cls:val('cls'),exam:val('exam')},
    body:{
      intro:'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,',
      fields:[
        {key:'father',label:'পিতা',row:1,width:1},
        {key:'mother',label:'মাতা',row:1,width:1},
        {key:'vil',label:'গ্রাম',row:2,width:1},
        {key:'po',label:'ডাকঘর',row:2,width:1},
        {key:'up',label:'উপজেলা',row:3,width:1},
        {key:'di',label:'জেলা',row:3,width:1},
        {key:'dob',label:'জন্ম তারিখ',row:4,width:3},
        {key:'roll',label:'রোল নং',row:4,width:1}
      ],
      paragraph:'এই বিদ্যালয়ে {{year}} শিক্ষাবর্ষে {{class}} শ্রেণিতে অধ্যয়ন শেষে {{exam}} অংশগ্রহণ করে সাফল্যের সাথে উত্তীর্ণ হয়েছে। তার অর্জিত ফলাফল **{{result}}**। সে পরবর্তী শ্রেণিতে উন্নীত হওয়ার যোগ্য। আমি তার সর্বাঙ্গীন সাফল্য কামনা করি।',
      boldTokens:['result']
    },
    table:{show:true,position:'top-right',rows:textToTableRows(val('table'))},
    signatures:{
      left:[val('sigL1'),val('sigL2')],
      right:{designation:desig,school:school,place:val('sigLoc')}
    },
    footer:'',
    textColors:{
      header:'#111111',school:'#111111',address:'#111111',meta:'#111111',serialDate:'#111111',
      title:'#111111',body:'#111111',table:'#111111',signatures:'#111111',footer:'#111111'
    },
    watermark:{show:false,type:'text',text:'{{school}}',image:'',opacity:0.12,size:48,rotation:0,color:'#b8902f'},
    fonts:{
      body:(useLegacy&&LEGACY.fontB)?LEGACY.fontB:FONT_DEFAULT.body,
      heading:(useLegacy&&LEGACY.fontH)?LEGACY.fontH:FONT_DEFAULT.heading,
      custom:(useLegacy&&LEGACY.customFont)?LEGACY.customFont:''
    }
  };
}

/* ================= Presets ================= */
function preset(over){
  var t=makeDefaultTemplate(true);
  var m=mergeDeep(t,over);
  m.id=uid('tpl');
  m.name=over.name||m.title;
  return normalizeTemplate(m);
}
var PRESETS={
  testimonial:{name:'প্রত্যয়ন পত্র',make:function(){return preset({name:'প্রত্যয়ন পত্র',title:'প্রত্যয়ন পত্র'})}},
  character:{name:'চারিত্রিক সনদ',make:function(){return preset({
    name:'চারিত্রিক সনদ',title:'চারিত্রিক সনদ',table:{show:false},
    body:{paragraph:'{{name}} আমাদের প্রতিষ্ঠানের একজন নিয়মিত, বিনয়ী ও সুশৃঙ্খল শিক্ষার্থী। সে শিক্ষকদের প্রতি শ্রদ্ধাশীল, সহপাঠীদের প্রতি সহযোগিতাপূর্ণ এবং প্রতিষ্ঠানের নিয়ম-কানুন মেনে চলে। তার চারিত্রিক গুণাবলি ও আচরণ সন্তোষজনক। আমি তার সর্বাঙ্গীন সাফল্য কামনা করি।'}
  })}},
  transfer:{name:'ছাড়পত্র',make:function(){return preset({
    name:'ছাড়পত্র',title:'ছাড়পত্র',table:{show:false},
    body:{paragraph:'{{name}} {{year}} শিক্ষাবর্ষে {{class}} শ্রেণিতে অধ্যয়নরত ছিল। সে পারিবারিক কারণে প্রতিষ্ঠান থেকে ছাড়পত্র গ্রহণ করেছে। তার ভবিষ্যৎ শিক্ষাজীবনের সাফল্য কামনা করি।'}
  })}},
  experience:{name:'অভিজ্ঞতা সনদ',make:function(){return preset({
    name:'অভিজ্ঞতা সনদ',title:'অভিজ্ঞতা সনদ',table:{show:false},
    body:{
      intro:'এই মর্মে প্রত্যয়ন করা যাচ্ছে যে,',
      fields:[
        {key:'father',label:'পিতা',row:1,width:1},
        {key:'dob',label:'জন্ম তারিখ',row:1,width:1},
        {key:'designation',label:'পদবি',row:2,width:1},
        {key:'joinDate',label:'যোগদানের তারিখ',row:2,width:1},
        {key:'leaveDate',label:'ছাড়ার তারিখ',row:3,width:1}
      ],
      paragraph:'{{name}} {{year}} সাল থেকে আমাদের প্রতিষ্ঠানে {{designation}} পদে কর্মরত ছিলেন। তিনি অত্যন্ত দক্ষতা, সততা ও নিষ্ঠার সাথে দায়িত্ব পালন করেছেন। তার ভবিষ্যৎ কর্মজীবনের সাফল্য কামনা করি।'
    }
  })}},
  appreciation:{name:'প্রশংসাপত্র',make:function(){return preset({
    name:'প্রশংসাপত্র',title:'প্রশংসাপত্র',table:{show:false},
    body:{paragraph:'{{name}} আমাদের প্রতিষ্ঠানের একজন অত্যন্ত মেধাবী, পরিশ্রমী ও নিষ্ঠাবান শিক্ষার্থী। সে একাডেমিক কার্যক্রমের পাশাপাশি সহশিক্ষা কার্যক্রমেও উল্লেখযোগ্য অবদান রেখেছে। তার এই অর্জন ও ভালো আচরণের জন্য তাকে আন্তরিক প্রশংসা জানানো হচ্ছে।'}
  })}},
  blank:{name:'খালি টেমপ্লেট',make:function(){return preset({
    name:'খালি টেমপ্লেট',title:'সনদ',table:{show:false},
    body:{intro:'',paragraph:'',fields:[],boldTokens:[]}
  })}}
};

/* ================= Template normalization ================= */
function normalizeTemplate(t){
  var base=makeDefaultTemplate(false);
  var out=mergeDeep(base,t||{});
  out.id=out.id||uid('tpl');
  out.name=out.name||out.title||'সার্টিফিকেট';
  out.header=out.header||{};
  if(!Array.isArray(out.header.lines))out.header.lines=String(out.header.lines||'').split(/\r?\n/).filter(Boolean);
  out.background=mergeDeep({type:'pattern',pattern:'goldDots',image:'',fit:'cover',opacity:1,color:'#fffdf6',overlay:'',overlayOpacity:0.25},out.background||{});
  out.frame=mergeDeep({outer:{show:true,color:'#b8902f',width:1.1,style:'solid'},inner:{show:true,color:'#b8902f',width:0.5,style:'solid'},innerFill:'#fffdf6',innerOpacity:1},out.frame||{});
  if(out.frame.outer&&out.frame.outer.style==null)out.frame.outer.style='solid';
  if(out.frame.inner&&out.frame.inner.style==null)out.frame.inner.style='solid';
  out.header=mergeDeep({logoL:'',logoR:'',showLogoL:true,showLogoR:true,schoolLogo:'',showSchoolLogo:false,schoolLogoSize:9,lines:[],school:'',address:'',meta:''},out.header||{});
  out.meta=mergeDeep({showSerial:true,serialLabel:'সিরিয়াল নং',showDate:true,dateLabel:'তারিখ'},out.meta||{});
  out.doc=mergeDeep({year:toBn(today.getFullYear()),date:todayBn,cls:'৫ম',exam:''},out.doc||{});
  out.body=mergeDeep({intro:'',paragraph:'',fields:[],boldTokens:[]},out.body||{});
  if(!Array.isArray(out.body.fields))out.body.fields=[];
  var used={};
  out.body.fields=out.body.fields.map(function(f,i){
    var key=safeKey(f.key,'field'+(i+1));
    if(used[key]){var n=2;while(used[key+'_'+n])n++;key=key+'_'+n}
    used[key]=1;
    return {key:key,label:String(f.label||''),row:parseInt(f.row||1,10)||1,width:parseFloat(f.width||1)||1};
  });
  if(!Array.isArray(out.body.boldTokens))out.body.boldTokens=[];
  out.table=mergeDeep({show:true,position:'top-right',rows:[]},out.table||{});
  if(!Array.isArray(out.table.rows))out.table.rows=textToTableRows(out.table.rows||'');
  out.signatures=mergeDeep({left:[],right:{designation:'',school:'',place:''}},out.signatures||{});
  if(!Array.isArray(out.signatures.left))out.signatures.left=String(out.signatures.left||'').split(/\r?\n/).filter(Boolean);
  out.footer=''+(out.footer||'');
  out.textColors=mergeDeep({header:'#111111',school:'#111111',address:'#111111',meta:'#111111',serialDate:'#111111',title:'#111111',body:'#111111',table:'#111111',signatures:'#111111',footer:'#111111'},out.textColors||{});
  out.watermark=mergeDeep({show:false,type:'text',text:'{{school}}',image:'',opacity:0.12,size:48,rotation:0,color:'#b8902f'},out.watermark||{});
  out.fonts=mergeDeep({body:FONT_DEFAULT.body,heading:FONT_DEFAULT.heading,custom:''},out.fonts||{});
  return out;
}

/* ================= State and persistence ================= */
var templates=loadJSON('pp_templates_v1',null);
if(templates&&!Array.isArray(templates)&&typeof templates==='object')templates=[templates];
if(!Array.isArray(templates)||!templates.length){
  templates=[makeDefaultTemplate(true)];
  saveJSON('pp_templates_v1',templates);
}
templates=templates.map(normalizeTemplate);

var activeId=null;
try{activeId=localStorage.getItem('pp_active_template_v1')}catch(e){}
var T=templates.filter(function(t){return t.id===activeId})[0]||templates[0];
activeId=T.id;
try{localStorage.setItem('pp_active_template_v1',activeId)}catch(e){}

var records=loadJSON('pp_students_v1',[]);
if(!Array.isArray(records))records=[];
var recordDefaults=loadJSON('pp_record_defaults_v1',null);
if(!recordDefaults||typeof recordDefaults!=='object'){
  recordDefaults={vil:legacyVal('dvil'),po:legacyVal('dpo'),up:legacyVal('dup'),di:legacyVal('ddi')};
  saveJSON('pp_record_defaults_v1',recordDefaults);
}
var cur=-1;

function saveTemplates(){
  var ok=saveJSON('pp_templates_v1',templates);
  try{localStorage.setItem('pp_active_template_v1',T.id)}catch(e){}
  return ok;
}
var saveWarned=false;
function persistTemplates(){
  var ok=saveTemplates();
  if(ok)saveWarned=false;
  else if(!saveWarned){saveWarned=true;notify('পরিবর্তন সংরক্ষণ করা যায়নি; ব্রাউজারের স্টোরেজ পূর্ণ হতে পারে')}
  return ok;
}
function saveRecords(){return saveJSON('pp_students_v1',records)}
function saveDefaults(){return saveJSON('pp_record_defaults_v1',recordDefaults)}
function saveDraft(){if(cur<0)saveJSON('pp_draft_v1',readRecord())}
function removeDraft(){try{localStorage.removeItem('pp_draft_v1')}catch(e){}}

/* ================= Template editor ================= */
var customStyle=document.createElement('style');
document.head.appendChild(customStyle);
var FONT_LIST=['Noto Sans Bengali','Noto Serif Bengali','Hind Siliguri','Anek Bangla','Tiro Bangla','Baloo Da 2','Kalpurush','Nikosh','SolaimanLipi','Siyam Rupali','Nirmala UI','CertCustom'];

function fontLabel(n){return n==='CertCustom'?'আমার ফন্ট (আপলোড করা)':n}
function fontStack(n,serif){
  return "'"+n+"','Noto "+(serif?'Serif':'Sans')+" Bengali','Hind Siliguri','Kalpurush','Nikosh','SolaimanLipi','Nirmala UI',"+(serif?'serif':'sans-serif');
}
function applyFonts(){
  customStyle.textContent=T.fonts.custom?"@font-face{font-family:'CertCustom';src:url('"+T.fonts.custom+"');font-weight:100 900;}":'';
  var r=document.documentElement.style;
  r.setProperty('--cfb',fontStack(T.fonts.body,false));
  r.setProperty('--cfh',fontStack(T.fonts.heading,true));
}
function ensureFontOption(sel,name){
  if(!name||!sel)return;
  for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===name)return;
  var op=document.createElement('option');op.value=name;op.textContent=fontLabel(name);sel.appendChild(op);
}
function initFontSelects(){
  ['fontB','fontH'].forEach(function(id){
    var sel=$(id);
    sel.innerHTML=FONT_LIST.map(function(n){return '<option value="'+escAttr(n)+'">'+esc(fontLabel(n))+'</option>'}).join('');
    sel.addEventListener('change',function(){
      T.fonts[id==='fontB'?'body':'heading']=sel.value;
      saveTemplates();applyFonts();render();
    });
  });
}

function updateBgRows(){
  var t=T.background.type;
  $('bgPatternBox').style.display=t==='pattern'?'':'none';
  $('bgImageBox').style.display=t==='image'?'':'none';
  $('bgColorBox').style.display=t==='color'?'':'none';
}
function renderTemplateSelect(){
  $('tplSelect').innerHTML=templates.map(function(t){return '<option value="'+escAttr(t.id)+'">'+esc(t.name)+'</option>'}).join('');
  $('tplSelect').value=T.id;
}
function renderPresetSelect(){
  $('presetSelect').innerHTML='<option value="">— বাছুন —</option>'+Object.keys(PRESETS).map(function(k){
    return '<option value="'+escAttr(k)+'">'+esc(PRESETS[k].name)+'</option>';
  }).join('');
}
function syncTemplateEditor(){
  $('tplName').value=T.name||'';
  $('bgType').value=T.background.type;
  $('bgPattern').value=T.background.pattern||'none';
  $('bgColor').value=toHex6(T.background.color);
  $('bgFit').value=T.background.fit||'cover';
  $('bgOpacity').value=T.background.opacity==null?1:T.background.opacity;
  $('bgOverlay').value=T.background.overlay?toHex6(T.background.overlay):'#ffffff';
  $('bgOverlayOpacity').value=T.background.overlayOpacity==null?0.25:T.background.overlayOpacity;
  $('outerShow').checked=!!T.frame.outer.show;
  $('outerColor').value=toHex6(T.frame.outer.color);
  $('outerWidth').value=T.frame.outer.width==null?1.1:T.frame.outer.width;
  $('outerStyle').value=cssBorderStyle(T.frame.outer.style);
  $('innerShow').checked=!!T.frame.inner.show;
  $('innerColor').value=toHex6(T.frame.inner.color);
  $('innerWidth').value=T.frame.inner.width==null?0.5:T.frame.inner.width;
  $('innerStyle').value=cssBorderStyle(T.frame.inner.style);
  $('innerFill').value=toHex6(T.frame.innerFill);
  $('innerOpacity').value=T.frame.innerOpacity==null?1:T.frame.innerOpacity;
  var lines=T.header.lines||[];
  $('hLine1').value=lines[0]||'';
  $('hLine2').value=lines[1]||'';
  $('hLine3').value=lines[2]||'';
  $('hSchool').value=T.header.school||'';
  $('hAddress').value=T.header.address||'';
  $('hMeta').value=T.header.meta||'';
  $('showLogoL').checked=T.header.showLogoL!==false;
  $('showLogoR').checked=T.header.showLogoR!==false;
  $('showSchoolLogo').checked=!!T.header.showSchoolLogo;
  $('schoolLogoSize').value=T.header.schoolLogoSize==null?9:T.header.schoolLogoSize;
  $('schoolLogoBox').style.display=T.header.showSchoolLogo?'':'none';
  $('tTitle').value=T.title||'';
  $('showSerial').checked=!!T.meta.showSerial;
  $('serialLabel').value=T.meta.serialLabel||'';
  $('showDate').checked=!!T.meta.showDate;
  $('dateLabel').value=T.meta.dateLabel||'';
  $('docYear').value=T.doc.year||'';
  $('docDate').value=T.doc.date||'';
  $('docCls').value=T.doc.cls||'';
  $('docExam').value=T.doc.exam||'';
  $('bodyIntro').value=T.body.intro||'';
  $('bodyParagraph').value=T.body.paragraph||'';
  $('bodyBold').value=(T.body.boldTokens||[]).join(', ');
  $('tableShow').checked=!!T.table.show;
  $('tablePos').value=T.table.position||'top-right';
  $('tableRows').value=tableRowsToText(T.table.rows);
  $('sigLeft').value=(T.signatures.left||[]).join('\n');
  $('sigDesig').value=T.signatures.right.designation||'';
  $('sigSchool').value=T.signatures.right.school||'';
  $('sigPlace').value=T.signatures.right.place||'';
  $('footer').value=T.footer||'';
  $('cHeader').value=toHex6(T.textColors.header);
  $('cSchool').value=toHex6(T.textColors.school);
  $('cAddress').value=toHex6(T.textColors.address);
  $('cMeta').value=toHex6(T.textColors.meta);
  $('cSerialDate').value=toHex6(T.textColors.serialDate);
  $('cTitle').value=toHex6(T.textColors.title);
  $('cBody').value=toHex6(T.textColors.body);
  $('cTable').value=toHex6(T.textColors.table);
  $('cSign').value=toHex6(T.textColors.signatures);
  $('cFooter').value=toHex6(T.textColors.footer);
  $('wmShow').checked=!!T.watermark.show;
  $('wmType').value=T.watermark.type||'text';
  $('wmOpacity').value=T.watermark.opacity==null?0.12:T.watermark.opacity;
  $('wmText').value=T.watermark.text||'';
  $('wmSize').value=T.watermark.size==null?48:T.watermark.size;
  $('wmRotation').value=T.watermark.rotation==null?0:T.watermark.rotation;
  $('wmColor').value=toHex6(T.watermark.color||'#b8902f');
  $('wmTextBox').style.display=T.watermark.type==='image'?'none':'';
  $('wmImageBox').style.display=T.watermark.type==='image'?'':'none';
  ensureFontOption($('fontB'),T.fonts.body);
  ensureFontOption($('fontH'),T.fonts.heading);
  $('fontB').value=T.fonts.body;
  $('fontH').value=T.fonts.heading;
  $('defVil').value=recordDefaults.vil||'';
  $('defPo').value=recordDefaults.po||'';
  $('defUp').value=recordDefaults.up||'';
  $('defDi').value=recordDefaults.di||'';
  renderFieldEditor();
  updateBgRows();
}

function bindField(id,path,opts){
  var el=$(id);if(!el)return;
  opts=opts||{};
  var event=(el.tagName==='SELECT'||el.type==='checkbox')?'change':'input';
  el.addEventListener(event,function(){
    var v;
    if(el.type==='checkbox')v=el.checked;
    else if(el.type==='range'||el.type==='number')v=parseFloat(el.value)||0;
    else v=el.value;
    if(opts.transform)v=opts.transform(v);
    setPath(T,path,v);
    persistTemplates();
    if(opts.after)opts.after();
    render();
  });
}

function renderFieldEditor(){
  var h='';
  (T.body.fields||[]).forEach(function(f,i){
    h+='<div class="field-item" data-fi="'+i+'">'+
      '<input class="f-label" data-f="label" value="'+escAttr(f.label)+'" placeholder="লেবেল">'+
      '<input class="f-key" data-f="key" value="'+escAttr(f.key)+'" placeholder="key">'+
      '<input class="f-row" data-f="row" type="number" min="1" value="'+(f.row||1)+'" placeholder="সারি">'+
      '<input class="f-width" data-f="width" type="number" min="0.5" step="0.5" value="'+(f.width||1)+'" placeholder="প্রস্থ">'+
      '<button class="f-del" data-f-del title="মুছুন">✕</button>'+
    '</div>';
  });
  $('fieldEditor').innerHTML=h||'<p class="hint">কোনো ফিল্ড নেই। “নতুন ফিল্ড” চাপুন।</p>';
}
function freeFieldKey(base,exceptIndex){
  var key=safeKey(base,'field'),n=2,cand=key;
  while((T.body.fields||[]).some(function(f,i){return i!==exceptIndex&&f.key===cand}))cand=key+'_'+(n++);
  return cand;
}
function bindFieldEditor(){
  $('fieldEditor').addEventListener('input',function(e){
    var item=e.target.closest?e.target.closest('[data-fi]'):null;if(!item)return;
    var i=+item.getAttribute('data-fi'),f=T.body.fields[i];if(!f)return;
    var p=e.target.getAttribute('data-f');if(!p)return;
    if(p==='row'||p==='width')f[p]=parseFloat(e.target.value)||1;
    else if(p==='key')f.key=freeFieldKey(e.target.value,i);
    else f[p]=e.target.value;
    persistTemplates();
    if(p==='key'||p==='label')rebuildRecordForm();
    render();
  });
  $('fieldEditor').addEventListener('change',function(e){
    var item=e.target.closest?e.target.closest('[data-fi]'):null;if(!item)return;
    if(e.target.getAttribute('data-f')!=='key')return;
    var f=T.body.fields[+item.getAttribute('data-fi')];
    if(f&&e.target.value!==f.key)e.target.value=f.key;
  });
  $('fieldEditor').addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('[data-f-del]'):null;if(!b)return;
    var item=b.closest('[data-fi]'),i=+item.getAttribute('data-fi');
    T.body.fields.splice(i,1);persistTemplates();renderFieldEditor();rebuildRecordForm();render();
  });
  $('btnAddField').addEventListener('click',function(){
    var maxRow=1;
    (T.body.fields||[]).forEach(function(f){maxRow=Math.max(maxRow,f.row||1)});
    T.body.fields.push({key:freeFieldKey('custom'+Date.now().toString(36),-1),label:'নতুন তথ্য',row:maxRow+1,width:1});
    persistTemplates();renderFieldEditor();rebuildRecordForm();render();
  });
}

function readImageFile(file,maxSize,mime,quality,cb){
  var reader=new FileReader();
  reader.onload=function(){
    var img=new Image();
    img.onload=function(){
      var w=img.width,h=img.height;
      if(maxSize&&Math.max(w,h)>maxSize){var s=maxSize/Math.max(w,h);w=Math.round(w*s);h=Math.round(h*s)}
      try{
        var cv=document.createElement('canvas');cv.width=w;cv.height=h;
        cv.getContext('2d').drawImage(img,0,0,w,h);
        cb(cv.toDataURL(mime||'image/jpeg',quality||0.85));
      }catch(e){cb(reader.result)}
    };
    img.onerror=function(){cb(reader.result)};
    img.src=reader.result;
  };
  reader.readAsDataURL(file);
}

function switchTemplate(id){
  var t=templates.filter(function(x){return x.id===id})[0];
  if(!t)return;
  T=t;activeId=t.id;saveTemplates();
  syncTemplateEditor();applyFonts();rebuildRecordForm();render();
}
function addPreset(key){
  var p=PRESETS[key];if(!p)return;
  var t=p.make();t.id=uid('tpl');t.name=uniqueName(t.name);
  templates.push(t);T=t;activeId=t.id;saveTemplates();
  renderTemplateSelect();$('presetSelect').value='';syncTemplateEditor();applyFonts();rebuildRecordForm();render();
  notify('প্রিসেট যোগ হয়েছে: '+t.name);
}
function copyTemplate(){
  var t=clone(T);t.id=uid('tpl');t.name=uniqueName((T.name||'টেমপ্লেট')+' কপি');
  templates.push(t);T=t;activeId=t.id;saveTemplates();
  renderTemplateSelect();syncTemplateEditor();applyFonts();rebuildRecordForm();render();
  notify('নতুন টেমপ্লেট তৈরি হয়েছে');
}
function deleteTemplate(){
  if(templates.length<=1){notify('অন্তত একটি টেমপ্লেট থাকতে হবে');return}
  if(!confirm('“'+T.name+'” টেমপ্লেটটি মুছবেন? রেকর্ডগুলো থাকবে।'))return;
  templates=templates.filter(function(t){return t.id!==T.id});
  T=templates[0];activeId=T.id;saveTemplates();
  renderTemplateSelect();syncTemplateEditor();applyFonts();rebuildRecordForm();render();
  notify('টেমপ্লেট মুছে ফেলা হয়েছে');
}
function exportTemplate(){
  var blob=new Blob([JSON.stringify(T,null,2)],{type:'application/json'});
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=(T.name||'template')+'.json';
  document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},3000);
}
function importTemplateFile(file){
  var r=new FileReader();
  r.onload=function(){
    try{
      var data=JSON.parse(r.result);
      if(Array.isArray(data))data=data[0];
      var t=normalizeTemplate(data);
      t.id=uid('tpl');t.name=uniqueName(t.name||t.title||'ইম্পোর্ট করা টেমপ্লেট');
      templates.push(t);T=t;activeId=t.id;saveTemplates();
      renderTemplateSelect();syncTemplateEditor();applyFonts();rebuildRecordForm();render();
      notify('টেমপ্লেট ইম্পোর্ট হয়েছে: '+t.name);
    }catch(e){notify('টেমপ্লেট ফাইলটি পড়া যায়নি')}
  };
  r.readAsText(file);
}

function bindAllEditor(){
  bindField('tplName','name',{after:function(){
    var sel=$('tplSelect');
    for(var i=0;i<sel.options.length;i++)if(sel.options[i].value===T.id)sel.options[i].textContent=T.name;
  }});
  bindField('bgType','background.type',{after:updateBgRows});
  bindField('bgPattern','background.pattern');
  bindField('bgColor','background.color');
  bindField('bgFit','background.fit');
  bindField('bgOpacity','background.opacity',{number:true});
  bindField('bgOverlay','background.overlay');
  bindField('bgOverlayOpacity','background.overlayOpacity',{number:true});
  bindField('outerShow','frame.outer.show');
  bindField('outerColor','frame.outer.color');
  bindField('outerWidth','frame.outer.width',{number:true});
  bindField('outerStyle','frame.outer.style');
  bindField('innerShow','frame.inner.show');
  bindField('innerColor','frame.inner.color');
  bindField('innerWidth','frame.inner.width',{number:true});
  bindField('innerStyle','frame.inner.style');
  bindField('innerFill','frame.innerFill');
  bindField('innerOpacity','frame.innerOpacity',{number:true});
  bindField('hLine1','header.lines.0');
  bindField('hLine2','header.lines.1');
  bindField('hLine3','header.lines.2');
  bindField('hSchool','header.school');
  bindField('hAddress','header.address');
  bindField('hMeta','header.meta');
  bindField('showLogoL','header.showLogoL');
  bindField('showLogoR','header.showLogoR');
  bindField('showSchoolLogo','header.showSchoolLogo',{after:function(){$('schoolLogoBox').style.display=T.header.showSchoolLogo?'':'none'}});
  bindField('schoolLogoSize','header.schoolLogoSize',{number:true});
  bindField('tTitle','title');
  bindField('showSerial','meta.showSerial');
  bindField('serialLabel','meta.serialLabel');
  bindField('showDate','meta.showDate');
  bindField('dateLabel','meta.dateLabel');
  bindField('docYear','doc.year');
  bindField('docDate','doc.date');
  bindField('docCls','doc.cls');
  bindField('docExam','doc.exam');
  bindField('bodyIntro','body.intro');
  bindField('bodyParagraph','body.paragraph');
  bindField('bodyBold','body.boldTokens',{transform:function(v){return String(v).split(',').map(function(x){return x.trim()}).filter(Boolean)}});
  bindField('tableShow','table.show');
  bindField('tablePos','table.position');
  bindField('tableRows','table.rows',{transform:textToTableRows});
  bindField('sigLeft','signatures.left',{transform:function(v){return String(v).split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean)}});
  bindField('sigDesig','signatures.right.designation');
  bindField('sigSchool','signatures.right.school');
  bindField('sigPlace','signatures.right.place');
  bindField('footer','footer');
  bindField('cHeader','textColors.header');
  bindField('cSchool','textColors.school');
  bindField('cAddress','textColors.address');
  bindField('cMeta','textColors.meta');
  bindField('cSerialDate','textColors.serialDate');
  bindField('cTitle','textColors.title');
  bindField('cBody','textColors.body');
  bindField('cTable','textColors.table');
  bindField('cSign','textColors.signatures');
  bindField('cFooter','textColors.footer');
  bindField('wmShow','watermark.show');
  bindField('wmType','watermark.type',{after:function(){ $('wmTextBox').style.display=T.watermark.type==='image'?'none':''; $('wmImageBox').style.display=T.watermark.type==='image'?'':'none'; }});
  bindField('wmOpacity','watermark.opacity',{number:true});
  bindField('wmText','watermark.text');
  bindField('wmSize','watermark.size',{number:true});
  bindField('wmRotation','watermark.rotation',{number:true});
  bindField('wmColor','watermark.color');

  $('tplSelect').addEventListener('change',function(){switchTemplate(this.value)});
  $('presetSelect').addEventListener('change',function(){var v=this.value;if(v)addPreset(v)});
  $('btnTplSave').addEventListener('click',function(){
    if(saveTemplates())notify('টেমপ্লেট সংরক্ষণ হয়েছে');
    else notify('সংরক্ষণ করা যায়নি; ছবি বা ফন্ট বড় হতে পারে');
  });
  $('btnTplNew').addEventListener('click',copyTemplate);
  $('btnTplDup').addEventListener('click',copyTemplate);
  $('btnTplDel').addEventListener('click',deleteTemplate);
  $('btnTplExport').addEventListener('click',exportTemplate);
  $('btnTplImport').addEventListener('click',function(){$('tplImportFile').click()});
  $('tplImportFile').addEventListener('change',function(e){
    var f=e.target.files[0];if(f)importTemplateFile(f);e.target.value='';
  });

  $('bgImage').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    readImageFile(f,2000,'image/jpeg',0.85,function(url){
      T.background.type='image';T.background.image=url;
      if(!saveTemplates())notify('ছবিটি বড় হওয়ায় সেভ হয়নি; এবার ব্যবহার হবে');
      syncTemplateEditor();render();
    });
  });
  $('btnBgImageClear').addEventListener('click',function(){
    clearFilePickerSelection('bgImage');
    T.background.image='';
    if(T.background.type==='image')T.background.type='pattern';
    saveTemplates();syncTemplateEditor();render();
  });
  $('btnOverlayClear').addEventListener('click',function(){
    T.background.overlay='';saveTemplates();syncTemplateEditor();render();
  });
  $('logoL').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    readImageFile(f,600,'image/png',1,function(url){T.header.logoL=url;saveTemplates();render()});
  });
  $('logoR').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    readImageFile(f,600,'image/png',1,function(url){T.header.logoR=url;saveTemplates();render()});
  });
  $('btnLogoLDefault').addEventListener('click',function(){clearFilePickerSelection('logoL');T.header.logoL='';T.header.showLogoL=true;saveTemplates();syncTemplateEditor();render()});
  $('btnLogoRDefault').addEventListener('click',function(){clearFilePickerSelection('logoR');T.header.logoR='';T.header.showLogoR=true;saveTemplates();syncTemplateEditor();render()});
  $('btnLogoLRemove').addEventListener('click',function(){clearFilePickerSelection('logoL');T.header.showLogoL=false;saveTemplates();syncTemplateEditor();render()});
  $('btnLogoRRemove').addEventListener('click',function(){clearFilePickerSelection('logoR');T.header.showLogoR=false;saveTemplates();syncTemplateEditor();render()});
  $('schoolLogo').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    readImageFile(f,600,'image/png',1,function(url){T.header.schoolLogo=url;T.header.showSchoolLogo=true;saveTemplates();syncTemplateEditor();render()});
  });
  $('btnSchoolLogoRemove').addEventListener('click',function(){clearFilePickerSelection('schoolLogo');T.header.schoolLogo='';T.header.showSchoolLogo=false;saveTemplates();syncTemplateEditor();render()});
  $('wmImage').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    readImageFile(f,1200,'image/png',1,function(url){T.watermark.image=url;T.watermark.type='image';T.watermark.show=true;saveTemplates();syncTemplateEditor();render()});
  });
  $('btnWmImageRemove').addEventListener('click',function(){clearFilePickerSelection('wmImage');T.watermark.image='';saveTemplates();syncTemplateEditor();render()});
  $('fontFile').addEventListener('change',function(e){
    var f=e.target.files[0];if(!f)return;
    var r=new FileReader();
    r.onload=function(){
      T.fonts.custom=r.result;T.fonts.body='CertCustom';T.fonts.heading='CertCustom';
      if(!saveTemplates())notify('ফন্টটি বড় হওয়ায় সেভ হয়নি; এবার ব্যবহার হবে');
      syncTemplateEditor();applyFonts();render();
      if(document.fonts&&document.fonts.load)document.fonts.load("16px 'CertCustom'").then(render,render);
    };
    r.readAsDataURL(f);
  });

  var defMap={defVil:'vil',defPo:'po',defUp:'up',defDi:'di'};
  Object.keys(defMap).forEach(function(id){
    var key=defMap[id];
    $(id).addEventListener('input',function(){recordDefaults[key]=$(id).value;saveDefaults()});
  });
  bindFieldEditor();
  attachCalendar('docDate','btnDocDateCal','docDateCal');
}

/* ================= Record form ================= */
function recordFieldDefs(){
  var defs=[{key:'name',label:'শিক্ষার্থীর নাম',span:2,type:'text'}];
  var seen={name:1};
  (T.body.fields||[]).forEach(function(f){
    if(!f.key||seen[f.key])return;
    seen[f.key]=1;
    defs.push({key:f.key,label:f.label||f.key,span:f.key==='dob'?2:1,type:f.key==='dob'?'dob':((f.key==='gpa'||f.key==='result')?'gpa':'text')});
  });
  if(!seen.gpa)defs.push({key:'gpa',label:'অর্জিত ফলাফল',span:1,type:'gpa'});
  if(!seen.serial)defs.push({key:'serial',label:'সিরিয়াল (ফাঁকা = স্বয়ংক্রিয়)',span:1,type:'text'});
  return defs;
}
function renderRecordFields(){
  var defs=recordFieldDefs(),h='';
  defs.forEach(function(d){
    h+='<div class="rec-field'+(d.span===2?' span2':'')+'">';
    h+='<label for="f_'+escAttr(d.key)+'">'+esc(d.label)+'</label>';
    if(d.type==='dob'){
      h+='<div class="date-field">';
      h+='<input type="text" id="f_dob" data-rec-key="dob" placeholder="০১/০১/২০১৫" autocomplete="off">';
      h+='<button type="button" class="date-btn" id="f_dob_btn" aria-label="ক্যালেন্ডার খুলুন">📅</button>';
      h+='<div class="cal-pop" id="f_dob_cal" hidden></div>';
      h+='</div>';
      h+='<div class="hint" id="dobWords" style="min-height:1.4em"></div>';
    }else if(d.type==='gpa'){
      h+='<select id="f_gpa" data-rec-key="gpa"><option value="">— বেছে নিন —</option><option value="অতি উত্তম">অতি উত্তম</option><option value="উত্তম">উত্তম</option><option value="সন্তোষজনক">সন্তোষজনক</option><option value="সহায়তা প্রয়োজন">সহায়তা প্রয়োজন</option></select>';
    }else{
      h+='<input type="text" id="f_'+escAttr(d.key)+'" data-rec-key="'+escAttr(d.key)+'">';
    }
    h+='</div>';
  });
  $('recordFields').innerHTML=h;
  if($('f_dob_btn'))attachCalendar('f_dob','f_dob_btn','f_dob_cal');
  updateDobWords();
}
function readRecord(){
  var o={};
  document.querySelectorAll('#recordFields [data-rec-key]').forEach(function(el){
    o[el.getAttribute('data-rec-key')]=el.value.trim();
  });
  return o;
}
function writeRecord(o){
  o=o||{};
  document.querySelectorAll('#recordFields [data-rec-key]').forEach(function(el){
    var k=el.getAttribute('data-rec-key'),v=o[k]==null?'':String(o[k]);
    if(el.tagName==='SELECT'&&v){
      var found=false;
      for(var i=0;i<el.options.length;i++)if(el.options[i].value===v)found=true;
      if(!found){var op=document.createElement('option');op.value=v;op.textContent=v;el.appendChild(op)}
    }
    el.value=v;
  });
  updateDobWords();
}
function fillRecordDefaults(){
  var map={vil:recordDefaults.vil,po:recordDefaults.po,up:recordDefaults.up,di:recordDefaults.di};
  Object.keys(map).forEach(function(k){
    var el=document.querySelector('#recordFields [data-rec-key="'+k+'"]');
    if(el&&!el.value)el.value=map[k]||'';
  });
}
function rebuildRecordForm(){
  var old=readRecord();
  renderRecordFields();
  if(cur>=0&&records[cur]){writeRecord(records[cur])}
  else{writeRecord(old);fillRecordDefaults()}
  renderSpreadsheetImport();
}
function clearForm(opts){
  cur=-1;
  $('formTitle').textContent='নতুন শিক্ষার্থী';
  document.querySelectorAll('#recordFields [data-rec-key]').forEach(function(el){el.value=''});
  fillRecordDefaults();
  updateDobWords();
  if(!opts||!opts.keepDraft)removeDraft();
}
function updateDobWords(){
  var dob=$('f_dob'),w=$('dobWords');
  if(!dob||!w)return;
  var words=dobWords(dob.value);
  w.textContent=words?('কথায়: '+words):'';
}

/* ================= List and preview ================= */
function renderList(){
  $('cnt').textContent=toBn(records.length);
  var h='';
  if(!records.length)h='<div class="item"><small>এখনো কোনো রেকর্ড নেই। বাম পাশের ফর্মে যোগ করুন।</small></div>';
  records.forEach(function(s,i){
    h+='<div class="item'+(i===cur?' active':'')+'" data-i="'+i+'"><span>'+toBn(i+1)+'. '+esc(s.name||'(নামহীন)')+' <small>রোল '+esc(s.roll||'-')+'</small></span><button class="x" data-del="'+i+'" title="মুছুন">✕</button></div>';
  });
  $('list').innerHTML=h;
}
function renderPreview(){
  var s=cur>=0?records[cur]:readRecord();
  var idx=cur>=0?cur:records.length;
  var box=$('previewBox');
  box.innerHTML=certHTML(s,idx);
  var cert=box.firstChild;
  var w=$('previewWrap').clientWidth-20;
  var pxW=cert.offsetWidth||1122;
  var sc=Math.min(1,w/pxW);
  cert.style.transform='scale('+sc+')';
  box.style.height=(cert.offsetHeight*sc)+'px';
}
function render(){renderList();renderPreview()}

/* ================= Certificate HTML ================= */
function resultText(g){
  g=String(g==null?'':g).trim();
  if(!g)return '.............';
  if(/^[0-9০-৯][0-9০-৯.,]*$/.test(g))g='জিপিএ '+toBn(g);
  return g;
}
function fieldValue(f,s){
  var k=f.key;
  if(k==='dob')return dobText(s.dob);
  if(k==='result'||k==='gpa')return resultText(s.gpa||s.result);
  if(k==='serial')return s.serial||'';
  return s[k]==null?'':String(s[k]);
}
function renderFieldRows(s){
  var rows={},order=[];
  (T.body.fields||[]).forEach(function(f){
    if(!f.key||f.key==='name')return;
    var r=f.row||1;
    if(!rows[r]){rows[r]=[];order.push(r)}
    rows[r].push(f);
  });
  order.sort(function(a,b){return a-b});
  var h='';
  order.forEach(function(r){
    h+='<div class="ln">'+rows[r].map(function(f){
      var v=fieldValue(f,s);
      return '<div class="fd" style="flex:'+(f.width||1)+'"><span class="l">'+esc(f.label)+':</span><span class="v'+(v?'':' e')+'">'+esc(v)+'</span></div>';
    }).join('')+'</div>';
  });
  return h;
}
function renderTable(rows,s,serial){
  if(!Array.isArray(rows)||!rows.length)return '';
  return '<table class="gt">'+rows.map(function(r,ri){
    var tag=ri===0?'th':'td';
    return '<tr>'+(Array.isArray(r)?r:[r]).map(function(x){return '<'+tag+'>'+resolveText(x,s,serial)+'</'+tag+'>'}).join('')+'</tr>';
  }).join('')+'</table>';
}
function tokenMap(s,serial){
  var map={};
  Object.keys(s||{}).forEach(function(k){map[k]=s[k]});
  map.name=s.name||'';
  map.father=s.father||'';
  map.mother=s.mother||'';
  map.vil=s.vil||'';
  map.po=s.po||'';
  map.up=s.up||'';
  map.di=s.di||'';
  map.dob=s.dob||'';
  map.dobWords=dobWords(s.dob);
  map.dobText=dobText(s.dob);
  map.roll=s.roll||'';
  map.result=resultText(s.gpa||s.result);
  map.gpa=s.gpa||s.result||'';
  map.year=T.doc.year||'';
  map.date=T.doc.date||'';
  map.cls=T.doc.cls||'';
  map['class']=T.doc.cls||'';
  map.exam=T.doc.exam||'';
  map.school=T.header.school||'';
  map.address=T.header.address||'';
  map.serial=serial||'';
  return map;
}
function resolveText(text,s,serial){
  var map=tokenMap(s,serial),bold={};
  (T.body.boldTokens||[]).forEach(function(k){bold[k]=1});
  var out=esc(String(text==null?'':text));
  out=out.replace(/\{\{\s*([^{}\s]+)\s*\}\}/g,function(m,key){
    if(!(key in map))return m;
    var val=esc(map[key]==null?'':String(map[key]));
    return bold[key]?'<b>'+val+'</b>':val;
  });
  out=out.replace(/\*\*([\s\S]+?)\*\*/g,'<b>$1</b>');
  return out;
}

function renderWatermark(s,serial){
  var wm=T.watermark||{};
  if(!wm.show)return '';
  var op=clamp(wm.opacity==null?0.12:wm.opacity,0,1);
  var rot=numOr(wm.rotation,0);
  var size=clamp(wm.size==null?48:wm.size,10,200);
  var innerStyle='opacity:'+op+';transform:rotate('+rot+'deg);';
  var content='';
  if(wm.type==='image'&&wm.image){
    content='<img alt="" src="'+escAttr(wm.image)+'" style="width:'+size+'mm;height:'+size+'mm">';
  }else{
    var txt=resolveText(wm.text||'{{school}}',s,serial);
    innerStyle+='font-size:'+size+'pt;color:'+escAttr(toHex6(wm.color||'#b8902f'))+';white-space:pre-line;padding:10mm';
    content=txt;
  }
  return '<div class="wm" aria-hidden="true"><div class="wm-inner" style="'+innerStyle+'">'+content+'</div></div>';
}
function certHTML(s,idx){
  s=s||{};
  var serial=s.serial||(idx>=0?toBn(idx+1):'');
  var bg=T.background;
  var bgStyle='',bgImg='';
  if(bg.type==='color')bgStyle=' style="background:'+escAttr(toHex6(bg.color))+'"';
  if(bg.type==='image'&&bg.image){
    bgImg='<img class="bgimg" alt="" src="'+escAttr(bg.image)+'" style="object-fit:'+escAttr(bg.fit||'cover')+';opacity:'+(bg.opacity==null?1:bg.opacity)+'">';
  }
  var overlay=(bg.type!=='none'&&bg.overlay)?'<div class="ov" style="background:'+withAlpha(bg.overlay,bg.overlayOpacity)+'"></div>':'';
  var wm=renderWatermark(s,serial);
  var outerStyle='border:'+(T.frame.outer.show?((numOr(T.frame.outer.width,1.1))+'mm '+cssBorderStyle(T.frame.outer.style)+' '+toHex6(T.frame.outer.color)):'0');
  var innerStyle='border:'+(T.frame.inner.show?((numOr(T.frame.inner.width,0.5))+'mm '+cssBorderStyle(T.frame.inner.style)+' '+toHex6(T.frame.inner.color)):'0')+
    ';background-color:'+withAlpha(T.frame.innerFill,T.frame.innerOpacity);
  var lines=T.header.lines||[],hdLines='';
  lines.forEach(function(l,i){if(l)hdLines+='<div class="'+(i===0?'g1':'g2')+'">'+esc(l)+'</div>'});
  var logoL=T.header.logoL||'assets/logo-left.png';
  var logoR=T.header.logoR||'assets/logo-right.png';
  var showLogoL=T.header.showLogoL!==false;
  var showLogoR=T.header.showLogoR!==false;
  var hd='<div class="hd">'+
    '<div class="lg"><div class="logo">'+(showLogoL?'<img alt="" src="'+escAttr(logoL)+'">':'')+'</div></div>'+
    '<div class="mid" style="color:'+escAttr(toHex6(T.textColors.header))+'">'+hdLines+'</div>'+
    '<div class="lg rg"><div class="logo">'+(showLogoR?'<img alt="" src="'+escAttr(logoR)+'">':'')+'</div></div>'+
  '</div>';
  var tw=T.table.show?'<div class="'+(T.table.position==='top-left'?'tl':'tw')+'" style="color:'+escAttr(toHex6(T.textColors.table))+'">'+renderTable(T.table.rows,s,serial)+'</div>':'';
  var schoolLogo=(T.header.showSchoolLogo&&T.header.schoolLogo)?'<img class="slogo" alt="" src="'+escAttr(T.header.schoolLogo)+'" style="width:'+escAttr(numOr(T.header.schoolLogoSize,9))+'mm;height:'+escAttr(numOr(T.header.schoolLogoSize,9))+'mm">':'';
  var hd2='<div class="hd2">'+
    '<div class="sn" style="color:'+escAttr(toHex6(T.textColors.school))+'">'+schoolLogo+'<span>'+esc(T.header.school)+'</span></div>'+
    '<div class="ad" style="color:'+escAttr(toHex6(T.textColors.address))+'">'+esc(T.header.address)+'</div>'+
    '<div class="em" style="color:'+escAttr(toHex6(T.textColors.meta))+'">'+esc(T.header.meta)+'</div>'+
  '</div>';
  var metaParts=[];
  if(T.meta.showSerial)metaParts.push('<div>'+esc(T.meta.serialLabel||'সিরিয়াল নং')+': <span class="f'+(serial?'':' e')+'">'+esc(serial)+'</span></div>');
  if(T.meta.showDate)metaParts.push('<div>'+esc(T.meta.dateLabel||'তারিখ')+': <span class="f">'+esc(T.doc.date)+'</span></div>');
  var meta=metaParts.length?'<div class="sr" style="color:'+escAttr(toHex6(T.textColors.serialDate))+'">'+metaParts.join('')+'</div>':'';
  var ttl='<div class="ttl" style="color:'+escAttr(toHex6(T.textColors.title))+'"><span>'+esc(T.title)+'</span></div>';
  var body='<div class="bd" style="color:'+escAttr(toHex6(T.textColors.body))+'">';
  if(T.body.intro||s.name){
    body+='<div class="ln"><span class="intro">'+resolveText(T.body.intro,s,serial)+'</span><div class="fd"><span class="v nm'+(s.name?'':' e')+'">'+esc(s.name)+'</span></div></div>';
  }
  body+=renderFieldRows(s);
  if(T.body.paragraph)body+='<div class="para">'+resolveText(T.body.paragraph,s,serial)+'</div>';
  body+='</div>';
  var left=(T.signatures.left||[]).map(function(l){return '<div>'+esc(l)+'<span class="d"></span></div>'}).join('');
  var sig='<div class="sg" style="color:'+escAttr(toHex6(T.textColors.signatures))+'"><div class="l">'+left+'</div><div class="r">'+
    '<div class="s">'+esc(T.signatures.right.designation)+'</div>'+
    '<div class="s sc">'+esc(T.signatures.right.school)+'</div>'+
    '<div class="s">'+esc(T.signatures.right.place)+'</div>'+
  '</div></div>';
  var ft=T.footer?'<div class="ft" style="color:'+escAttr(toHex6(T.textColors.footer))+'">'+resolveText(T.footer,s,serial)+'</div>':'';
  return '<div class="cert" data-bg="'+escAttr(bg.type)+'">'+
    '<div class="o" style="'+outerStyle+'"></div>'+
    '<div class="b"'+bgStyle+'>'+bgImg+'</div>'+
    overlay+
    '<div class="i" style="'+innerStyle+'"></div>'+
    wm+
    '<div class="c" style="color:'+escAttr(toHex6(T.textColors.body))+'">'+hd+tw+hd2+meta+ttl+body+sig+ft+'</div>'+
  '</div>';
}

/* ================= Spreadsheet record import ================= */
var spreadsheetWorkbook=null;
var spreadsheetRows=[];
var spreadsheetName='';
var spreadsheetHasHeader=true;
var spreadsheetMapping={};
var spreadsheetRowsTruncated=false;
var IMPORT_ALIASES={
  name:['name','student name','শিক্ষার্থীর নাম','শিক্ষার্থী','নাম'],
  father:['father','father name',"father's name",'পিতার নাম','পিতা'],
  mother:['mother','mother name',"mother's name",'মাতার নাম','মাতা'],
  dob:['dob','date of birth','birth date','জন্ম তারিখ','জন্মতারিখ'],
  roll:['roll','roll no','roll number','রোল','রোল নং'],
  gpa:['gpa','result','grade','ফলাফল','অর্জিত ফলাফল'],
  result:['gpa','result','grade','ফলাফল','অর্জিত ফলাফল'],
  serial:['serial','serial no','serial number','সিরিয়াল','সিরিয়াল নং'],
  vil:['village','গ্রাম'],
  po:['post office','post','ডাকঘর'],
  up:['upazila','উপজেলা'],
  di:['district','জেলা']
};
function spreadsheetColumnName(index){
  var name='';
  for(index++;index;index=Math.floor((index-1)/26))name=String.fromCharCode(65+(index-1)%26)+name;
  return name;
}
function normalizeSpreadsheetLabel(value){
  return String(value==null?'':value).toLowerCase().replace(/[\s_\-.,:;'"()\/\\]+/g,'').trim();
}
function spreadsheetData(){
  var rows=spreadsheetRows.slice(),width=0;
  rows.forEach(function(row){if(Array.isArray(row))width=Math.max(width,row.length)});
  var first=spreadsheetHasHeader&&rows.length?rows.shift():[];
  var headers=[];
  for(var i=0;i<width;i++){
    var title=first[i]==null?'':String(first[i]).trim();
    headers.push(title||('কলাম '+spreadsheetColumnName(i)));
  }
  return {headers:headers,rows:rows};
}
function autoSpreadsheetMapping(headers){
  var normalized=headers.map(normalizeSpreadsheetLabel),next={};
  recordFieldDefs().forEach(function(field){
    var aliases=[field.key,field.label].concat(IMPORT_ALIASES[field.key]||[]).map(normalizeSpreadsheetLabel);
    for(var i=0;i<normalized.length;i++){
      if(aliases.indexOf(normalized[i])!==-1){next[field.key]=i;break}
    }
  });
  spreadsheetMapping=next;
}
function updateSpreadsheetImportButton(){
  var btn=$('btnSpreadsheetImport');
  if(btn)btn.disabled=!spreadsheetWorkbook||!spreadsheetData().rows.length||spreadsheetMapping.name==null;
}
function renderSpreadsheetImport(){
  var setup=$('spreadsheetSetup');
  if(!setup||!spreadsheetWorkbook)return;
  setup.hidden=false;
  var data=spreadsheetData(),defs=recordFieldDefs(),mapHtml='';
  defs.forEach(function(field){
    var selected=spreadsheetMapping[field.key],options='<option value="">— কলাম বেছে নিন —</option>';
    data.headers.forEach(function(header,index){
      options+='<option value="'+index+'"'+(selected===index?' selected':'')+'>'+esc(spreadsheetColumnName(index)+' — '+header)+'</option>';
    });
    mapHtml+='<div class="spreadsheet-map"><label for="spreadsheetMap_'+escAttr(field.key)+'">'+esc(field.label)+'</label>';
    mapHtml+='<select id="spreadsheetMap_'+escAttr(field.key)+'" data-spreadsheet-key="'+escAttr(field.key)+'">'+options+'</select></div>';
  });
  $('spreadsheetMapping').innerHTML=mapHtml;
  var previewRows=data.rows.slice(0,5),preview='';
  if(data.headers.length){
    preview='<table><thead><tr>'+data.headers.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr></thead><tbody>';
    previewRows.forEach(function(row){
      preview+='<tr>';
      data.headers.forEach(function(_,index){preview+='<td>'+esc(row[index]==null?'':row[index])+'</td>'});
      preview+='</tr>';
    });
    preview+='</tbody></table>';
  }
  $('spreadsheetPreview').innerHTML=preview||'<p class="hint">এই শিটে কোনো ডেটা নেই।</p>';
  var dataCount=data.rows.length;
  $('spreadsheetStatus').textContent=spreadsheetName+' — '+toBn(dataCount)+'টি ডেটা সারি'+(spreadsheetRowsTruncated?' (প্রথম ১০,০০০টি নেওয়া হয়েছে)':'')+(dataCount>5?' (প্রথম ৫টি প্রিভিউ)':'');
  updateSpreadsheetImportButton();
}
function bindFilePickerNames(){
  document.querySelectorAll('.file-picker-input').forEach(function(input){
    var status=$(input.getAttribute('aria-describedby'));
    if(!status)return;
    input.addEventListener('change',function(){
      var file=input.files&&input.files[0];
      status.textContent=file?file.name:'এখনো কোনো ফাইল বেছে নেওয়া হয়নি';
      status.classList.toggle('has-file',!!file);
    });
  });
}
function clearFilePickerSelection(id){
  var input=$(id);
  if(!input)return;
  input.value='';
  var status=$(input.getAttribute('aria-describedby'));
  if(status){
    status.textContent='কোনো ফাইল বাছাই হয়নি';
    status.classList.remove('has-file');
  }
}
function loadSpreadsheetSheet(){
  var sheetName=$('spreadsheetSheet').value;
  try{
    var sheet=spreadsheetWorkbook.Sheets[sheetName];
    if(!sheet)throw new Error('শিটটি পড়া যায়নি।');
    spreadsheetRows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:'',raw:false,dateNF:'dd/mm/yyyy',blankrows:false});
    spreadsheetRowsTruncated=spreadsheetRows.length>10000;
    if(spreadsheetRowsTruncated)spreadsheetRows=spreadsheetRows.slice(0,10000);
    autoSpreadsheetMapping(spreadsheetData().headers);
    renderSpreadsheetImport();
  }catch(err){
    spreadsheetWorkbook=null;spreadsheetRows=[];spreadsheetMapping={};
    $('spreadsheetSetup').hidden=true;
    $('spreadsheetStatus').textContent='ফাইল পড়া যায়নি: '+(err&&err.message?err.message:'অজানা ত্রুটি');
    notify('Excel শিট পড়া যায়নি');
  }
}
function bindSpreadsheetImport(){
  var fileInput=$('spreadsheetFile');
  fileInput.addEventListener('change',function(){
    var file=fileInput.files&&fileInput.files[0];
    spreadsheetWorkbook=null;spreadsheetRows=[];spreadsheetMapping={};spreadsheetName='';spreadsheetRowsTruncated=false;
    $('spreadsheetSetup').hidden=true;
    if(!file)return;
    if(!window.XLSX){
      $('spreadsheetSetup').hidden=false;
      $('spreadsheetStatus').textContent='Excel ইম্পোর্টের লাইব্রেরি লোড হয়নি। assets/xlsx.full.min.js ফাইলটি পরীক্ষা করুন।';
      notify('Excel ইম্পোর্টর লাইব্রেরি লোড হয়নি');
      return;
    }
    if(file.size>25*1024*1024){
      $('spreadsheetSetup').hidden=false;
      $('spreadsheetStatus').textContent='ফাইলটি ২৫ MB-এর চেয়ে বড়; ছোট ফাইল বেছে নিন।';
      notify('২৫ MB-এর চেয়ে বড় ফাইল ইম্পোর্ট করা যাবে না');
      return;
    }
    spreadsheetName=file.name;
    $('spreadsheetStatus').textContent='ফাইল পড়া হচ্ছে...';
    var reader=new FileReader();
    reader.onerror=function(){
      $('spreadsheetSetup').hidden=false;
      $('spreadsheetStatus').textContent='ফাইল পড়া যায়নি।';
      notify('ফাইল পড়া যায়নি');
    };
    reader.onload=function(){
      try{
        spreadsheetWorkbook=XLSX.read(reader.result,{type:'array',cellDates:false});
        if(!spreadsheetWorkbook.SheetNames.length)throw new Error('ফাইলে কোনো শিট নেই।');
        $('spreadsheetSheet').innerHTML=spreadsheetWorkbook.SheetNames.map(function(name){
          return '<option value="'+escAttr(name)+'">'+esc(name)+'</option>';
        }).join('');
        spreadsheetHasHeader=$('spreadsheetHasHeader').checked;
        loadSpreadsheetSheet();
      }catch(err){
        spreadsheetWorkbook=null;spreadsheetRows=[];spreadsheetMapping={};
        $('spreadsheetSetup').hidden=false;
        $('spreadsheetStatus').textContent='ফাইল পড়া যায়নি: '+(err&&err.message?err.message:'অজানা ত্রুটি');
        notify('Excel ফাইলটি পড়া যায়নি');
      }
    };
    reader.readAsArrayBuffer(file);
  });
  $('spreadsheetSheet').addEventListener('change',loadSpreadsheetSheet);
  $('spreadsheetHasHeader').addEventListener('change',function(){
    spreadsheetHasHeader=this.checked;
    autoSpreadsheetMapping(spreadsheetData().headers);
    renderSpreadsheetImport();
  });
  $('spreadsheetMapping').addEventListener('change',function(e){
    var select=e.target.closest?e.target.closest('[data-spreadsheet-key]'):null;
    if(!select)return;
    var key=select.getAttribute('data-spreadsheet-key'),value=select.value;
    if(value==='')delete spreadsheetMapping[key];
    else spreadsheetMapping[key]=parseInt(value,10);
    updateSpreadsheetImportButton();
  });
  $('btnSpreadsheetImport').addEventListener('click',function(){
    var data=spreadsheetData(),defs=recordFieldDefs(),incoming=[],skipped=0;
    if(spreadsheetMapping.name==null){notify('শিক্ষার্থীর নামের কলামটি মিলিয়ে দিন');return}
    data.rows.forEach(function(row){
      var record={};
      defs.forEach(function(field){
        var index=spreadsheetMapping[field.key];
        record[field.key]=index==null?'':String(row[index]==null?'':row[index]).trim();
      });
      if(!record.name){skipped++;return}
      ['vil','po','up','di'].forEach(function(key){
        if(!record[key]&&recordDefaults[key])record[key]=recordDefaults[key];
      });
      incoming.push(record);
    });
    if(!incoming.length){notify('নামসহ কোনো বৈধ রেকর্ড পাওয়া যায়নি');return}
    var message=toBn(incoming.length)+'টি নতুন রেকর্ড যোগ হবে'+(skipped?'। নাম ফাঁকা থাকায় '+toBn(skipped)+'টি সারি বাদ যাবে':'')+'। আগে থাকা রেকর্ড মুছবে না। এগোবেন?';
    if(!confirm(message))return;
    var nextRecords=records.concat(incoming);
    if(!saveJSON('pp_students_v1',nextRecords)){
      notify('রেকর্ড সংরক্ষণ করা যায়নি; ব্রাউজারের স্টোরেজ পূর্ণ হতে পারে');
      return;
    }
    records=nextRecords;
    render();
    notify(toBn(incoming.length)+'টি রেকর্ড যোগ হয়েছে'+(skipped?' ('+toBn(skipped)+'টি বাদ)':''));
  });
}

/* ================= Record events ================= */
function bindRecordEvents(){
  function onRecordInput(e){
    var el=e.target.closest?e.target.closest('[data-rec-key]'):null;
    if(!el)return;
    if(el.getAttribute('data-rec-key')==='dob')updateDobWords();
    if(cur>=0){
      records[cur]=Object.assign({},records[cur],readRecord());
      saveRecords();renderList();renderPreview();
    }else{
      saveDraft();renderPreview();
    }
  }
  $('recordFields').addEventListener('input',onRecordInput);
  $('recordFields').addEventListener('change',onRecordInput);

  $('btnSave').addEventListener('click',function(){
    var o=readRecord();
    if(!o.name){notify('শিক্ষার্থীর নাম দিন');return}
    if(cur>=0)records[cur]=Object.assign({},records[cur],o);
    else records.push(o);
    saveRecords();clearForm();render();notify('সংরক্ষণ হয়েছে');
  });
  $('btnNew').addEventListener('click',function(){clearForm();render()});

  $('list').addEventListener('click',function(e){
    var del=e.target.closest?e.target.closest('[data-del]'):null;
    if(del){
      e.stopPropagation();
      var i=+del.getAttribute('data-del');
      var nm=(records[i]&&records[i].name)||'এই রেকর্ড';
      if(!confirm('“'+nm+'” মুছে ফেলবেন? এটি ফেরানো যাবে না।'))return;
      records.splice(i,1);saveRecords();
      if(cur===i){clearForm()}else if(cur>i){cur--}
      render();notify('রেকর্ড মুছে ফেলা হয়েছে');
      return;
    }
    var it=e.target.closest?e.target.closest('.item'):null;
    if(!it||it.getAttribute('data-i')===null)return;
    cur=+it.getAttribute('data-i');
    if(records[cur]){
      writeRecord(records[cur]);
      $('formTitle').textContent='সম্পাদনা: '+(records[cur].name||'');
    }
    render();
  });

  $('btnBulk').addEventListener('click',function(){
    var lines=$('bulk').value.split(/\r?\n/).map(function(l){return l.trim()}).filter(Boolean);
    var n=0;
    lines.forEach(function(l){
      var p=l.split(/\t|,|،/).map(function(x){return x.trim()});
      if(!p[0])return;
      records.push({name:p[0],father:p[1]||'',mother:p[2]||'',dob:p[3]||'',roll:p[4]||'',gpa:p[5]||'',vil:recordDefaults.vil||'',po:recordDefaults.po||'',up:recordDefaults.up||'',di:recordDefaults.di||'',serial:''});
      n++;
    });
    saveRecords();$('bulk').value='';render();notify(toBn(n)+' রেকর্ড যোগ হয়েছে');
  });

  $('btnClear').addEventListener('click',function(){
    if(!records.length)return;
    if(!confirm('সব রেকর্ড মুছে ফেলবেন? এটি ফেরানো যাবে না।'))return;
    records=[];saveRecords();clearForm();render();notify('সব রেকর্ড মুছে ফেলা হয়েছে');
  });

  $('btnPdfAll').addEventListener('click',function(){
    if(!records.length){notify('আগে রেকর্ড যোগ করুন');return}
    downloadPdf(records.map(function(s,i){return {s:s,i:i}}),'certificates-all.pdf');
  });
  $('btnPdfOne').addEventListener('click',function(){
    if(cur<0){notify('তালিকা থেকে একটি রেকর্ড নির্বাচন করুন');return}
    downloadPdf([{s:records[cur],i:cur}],'certificate-'+(cur+1)+'.pdf');
  });
  $('btnPdfBlank').addEventListener('click',function(){
    downloadPdf([{s:{},i:-1}],'certificate-blank.pdf');
  });
  $('btnPrint').addEventListener('click',function(){
    if(!records.length){notify('আগে রেকর্ড যোগ করুন');return}
    $('printArea').innerHTML=records.map(function(s,i){return certHTML(s,i)}).join('');
    window.print();
  });
}

/* ================= PDF engine ================= */
var MM=96/25.4,K=2.5;
function pdfStatus(t){$('pdfStatus').textContent=t}
function parseColor(c){
  if(!c)return null;
  var m=c.match(/rgba?\(([^)]+)\)/);
  if(!m)return null;
  var p=m[1].split(',').map(parseFloat);
  return {c:'rgb('+p[0]+','+p[1]+','+p[2]+')',a:p.length>3?p[3]:1};
}
function drawImageFit(ctx,img,r,fit){
  fit=fit||'fill';
  if(fit==='fill'){ctx.drawImage(img,r.x,r.y,r.w,r.h);return}
  var iw=img.naturalWidth,ih=img.naturalHeight;
  if(!iw||!ih){ctx.drawImage(img,r.x,r.y,r.w,r.h);return}
  var scale=fit==='cover'?Math.max(r.w/iw,r.h/ih):Math.min(r.w/iw,r.h/ih);
  var w=iw*scale,h=ih*scale,x=r.x+(r.w-w)/2,y=r.y+(r.h-h)/2;
  ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();ctx.drawImage(img,x,y,w,h);ctx.restore();
}
var patternTileCanvas=null;
function getPatternTile(){
  if(patternTileCanvas)return patternTileCanvas;
  var px=72,mm=px/3;
  var cv=document.createElement('canvas');cv.width=px;cv.height=px;
  var x=cv.getContext('2d');
  x.fillStyle='#efdc9c';x.fillRect(0,0,px,px);
  function dot(cx,cy,r1,r2,color){
    var g=x.createRadialGradient(cx,cy,0,cx,cy,r2);
    g.addColorStop(0,color);g.addColorStop(r1/r2,color);g.addColorStop(1,'rgba(255,255,255,0)');
    x.fillStyle=g;x.beginPath();x.arc(cx,cy,r2,0,6.2832);x.fill();
  }
  dot(px/2,px/2,0.75*mm,0.85*mm,'#b8902f');
  [[0,0],[px,0],[0,px],[px,px]].forEach(function(p){dot(p[0],p[1],0.35*mm,0.45*mm,'#fff6d6')});
  patternTileCanvas=cv;return cv;
}
function drawWatermarkOnCanvas(ctx,cert,rc){
  var wm=cert.querySelector('.wm-inner');
  if(!wm)return;
  var wr=rc(wm.parentElement),ir=rc(wm);
  var cs=getComputedStyle(wm);
  var op=parseFloat(cs.opacity);if(!isFinite(op))op=1;
  if(op<=0)return;
  var tr=cs.transform||'none';
  var angle=0;
  if(tr!=='none'){
    var m=tr.match(/matrix\(([^)]+)\)/);
    if(m){var p=m[1].split(',').map(parseFloat);angle=Math.atan2(p[1],p[0])}
  }
  var cx=wr.x+wr.w/2,cy=wr.y+wr.h/2;
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(angle);
  ctx.globalAlpha=op;
  var img=wm.querySelector('img');
  if(img&&img.complete&&img.naturalWidth){
    ctx.drawImage(img,-ir.w/2,-ir.h/2,ir.w,ir.h);
  }else{
    var text=(wm.textContent||'').trim();
    if(text){
      ctx.fillStyle=cs.color;
      ctx.font=cs.fontStyle+' '+cs.fontWeight+' '+cs.fontSize+' '+cs.fontFamily;
      ctx.textAlign='center';ctx.textBaseline='middle';
      var lines=text.split(/\r?\n/);
      var fs=parseFloat(cs.fontSize)||48;
      var lh=fs*1.2;
      var startY=-((lines.length-1)*lh)/2;
      for(var i=0;i<lines.length;i++)ctx.fillText(lines[i],0,startY+i*lh);
    }
  }
  ctx.restore();
}
function drawCertCanvas(cert){
  var W=cert.offsetWidth,H=cert.offsetHeight;
  var cv=document.createElement('canvas');cv.width=Math.round(W*K);cv.height=Math.round(H*K);
  var ctx=cv.getContext('2d');ctx.scale(K,K);
  var base=cert.getBoundingClientRect();
  function rc(el){var r=el.getBoundingClientRect();return {x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height}}
  var els=[cert].concat(Array.prototype.slice.call(cert.querySelectorAll('*')));
  var bgType=cert.getAttribute('data-bg');
  function paintElement(el){
    if(el.closest&&el.closest('.wm'))return;
    var cs=getComputedStyle(el),r=rc(el);
    if(!r.w||!r.h)return;
    var bg=parseColor(cs.backgroundColor);
    if(bg&&bg.a>0){ctx.save();ctx.globalAlpha=bg.a;ctx.fillStyle=bg.c;ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore()}
    if(el.classList.contains('b')&&bgType==='pattern'){
      var cell=3*MM,tile=getPatternTile(),pat=ctx.createPattern(tile,'repeat');
      if(pat&&pat.setTransform)pat.setTransform(new DOMMatrix([cell/tile.width,0,0,cell/tile.height,0,0]));
      ctx.save();ctx.beginPath();ctx.rect(r.x,r.y,r.w,r.h);ctx.clip();
      ctx.fillStyle=pat||'#efdc9c';ctx.fillRect(r.x,r.y,r.w,r.h);
      ctx.restore();
    }
    ['Top','Right','Bottom','Left'].forEach(function(side){
      var w=parseFloat(cs['border'+side+'Width']),st=cs['border'+side+'Style'];
      if(!(w>0)||st==='none'||st==='hidden')return;
      var col=parseColor(cs['border'+side+'Color']);if(!col||col.a===0)return;
      ctx.save();ctx.strokeStyle=col.c;ctx.globalAlpha=col.a;ctx.lineWidth=w;ctx.lineCap='butt';
      ctx.setLineDash(st==='dotted'?[w,w*1.3]:st==='dashed'?[w*3,w*1.5]:[]);
      ctx.beginPath();
      if(side==='Top'){ctx.moveTo(r.x,r.y+w/2);ctx.lineTo(r.x+r.w,r.y+w/2)}
      if(side==='Bottom'){ctx.moveTo(r.x,r.y+r.h-w/2);ctx.lineTo(r.x+r.w,r.y+r.h-w/2)}
      if(side==='Left'){ctx.moveTo(r.x+w/2,r.y);ctx.lineTo(r.x+w/2,r.y+r.h)}
      if(side==='Right'){ctx.moveTo(r.x+r.w-w/2,r.y);ctx.lineTo(r.x+r.w-w/2,r.y+r.h)}
      ctx.stroke();ctx.restore();
    });
    if(el.tagName==='IMG'&&el.complete&&el.naturalWidth)drawImageFit(ctx,el,r,cs.objectFit);
  }
  els.forEach(function(el){
    if(el.closest&&el.closest('.c'))return;
    paintElement(el);
  });
  drawWatermarkOnCanvas(ctx,cert,rc);
  els.forEach(function(el){
    if(!(el.closest&&el.closest('.c')))return;
    paintElement(el);
  });
  var tw=document.createTreeWalker(cert,NodeFilter.SHOW_TEXT),n;
  while((n=tw.nextNode())){
    if(n.parentElement&&n.parentElement.closest&&n.parentElement.closest('.wm'))continue;
    var txt=n.nodeValue;if(!txt.trim())continue;
    var cs2=getComputedStyle(n.parentElement);
    ctx.font=cs2.fontStyle+' '+cs2.fontWeight+' '+cs2.fontSize+' '+cs2.fontFamily;
    ctx.fillStyle=cs2.color;ctx.textBaseline='alphabetic';
    try{ctx.letterSpacing=(cs2.letterSpacing==='normal'?'0px':cs2.letterSpacing)}catch(e){}
    var re=/\S+/g,m;
    while((m=re.exec(txt))){
      var rg=document.createRange();rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);
      var rs=rg.getClientRects();if(!rs.length)continue;
      var asc=ctx.measureText(m[0]).fontBoundingBoxAscent||parseFloat(cs2.fontSize)*0.8;
      ctx.fillText(m[0],rs[0].left-base.left,rs[0].top-base.top+asc);
    }
  }
  return cv;
}
function nextFrame(){return new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r)})})}
async function certToJpeg(html){
  var host=$('offscreen');host.innerHTML=html;
  var cert=host.firstChild;void cert.offsetWidth;
  if(document.fonts&&document.fonts.ready)await document.fonts.ready;
  await Promise.all(Array.prototype.map.call(cert.querySelectorAll('img'),function(im){
    return im.complete?Promise.resolve():new Promise(function(r){im.onload=im.onerror=r});
  }));
  await nextFrame();
  var cv=drawCertCanvas(cert);
  var blob=await new Promise(function(res){cv.toBlob(res,'image/jpeg',0.92)});
  var buf=new Uint8Array(await blob.arrayBuffer());
  host.innerHTML='';
  return {bytes:buf,w:cv.width,h:cv.height};
}
function buildPdf(pages){
  var enc=new TextEncoder(),parts=[],offs=[],pos=0;
  function push(x){var b=typeof x==='string'?enc.encode(x):x;parts.push(b);pos+=b.length}
  function obj(num,body){offs[num]=pos;push(num+' 0 obj\n'+body+'\nendobj\n')}
  var n=pages.length;
  push('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+pages.map(function(_,i){return (3+3*i)+' 0 R'}).join(' ')+'] /Count '+n+' >>');
  pages.forEach(function(pg,i){
    var pn=3+3*i,cn=4+3*i,im=5+3*i;
    obj(pn,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 841.89 595.28] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+cn+' 0 R >>');
    var c='q 841.89 0 0 595.28 0 0 cm /Im0 Do Q';
    obj(cn,'<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
    offs[im]=pos;
    push(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+pg.w+' /Height '+pg.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pg.bytes.length+' >>\nstream\n');
    push(pg.bytes);push('\nendstream\nendobj\n');
  });
  var xr=pos,total=3+3*n;
  push('xref\n0 '+total+'\n0000000000 65535 f \n');
  for(var k=1;k<total;k++)push(('0000000000'+offs[k]).slice(-10)+' 00000 n \n');
  push('trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  return new Blob(parts,{type:'application/pdf'});
}
var pdfBusy=false;
async function downloadPdf(list,filename){
  if(pdfBusy)return;pdfBusy=true;
  var btns=document.querySelectorAll('.topbar button');
  btns.forEach(function(b){b.disabled=true});
  try{
    try{
      var fam=[T.fonts.body,T.fonts.heading];
      for(var fi=0;fi<fam.length;fi++)for(var w=400;w<=800;w+=100)await document.fonts.load(w+' 16px "'+fam[fi]+'"','ক');
    }catch(e){}
    var pages=[];
    for(var i=0;i<list.length;i++){
      pdfStatus('PDF তৈরি হচ্ছে... '+toBn(i+1)+' / '+toBn(list.length));
      pages.push(await certToJpeg(certHTML(list[i].s,list[i].i)));
    }
    var blob=buildPdf(pages);
    var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=filename;
    document.body.appendChild(a);a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},5000);
    pdfStatus('PDF তৈরি হয়েছে ('+toBn(list.length)+' পৃষ্ঠা)।');
  }catch(err){
    pdfStatus('PDF তৈরি করা যায়নি: '+(err&&err.message?err.message:err));
  }finally{
    btns.forEach(function(b){b.disabled=false});pdfBusy=false;
  }
}

/* ================= Init ================= */
function init(){
  renderTemplateSelect();
  renderPresetSelect();
  bindAllEditor();
  initFontSelects();
  applyFonts();
  syncTemplateEditor();
  renderRecordFields();
  var draft=loadJSON('pp_draft_v1',null);
  if(draft&&typeof draft==='object'&&!Array.isArray(draft))writeRecord(draft);
  else clearForm({keepDraft:true});
  bindRecordEvents();
  bindFilePickerNames();
  bindSpreadsheetImport();
  window.addEventListener('resize',renderPreview);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(renderPreview);
  render();
}
init();

})();