const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const em=u=>u.trim().toLowerCase()+'@kelas.app';
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
let me=null,courses=[],mode='login',cur=null,sel={},flush=[],mon=null,cnt={},modals=[],cs={n:'home',a:null,d:0},popping=false,prog=[],myEnr=new Set();
const T=()=>me.role=='teacher';
const exs=t=>(t.exercises?.length?t.exercises:(t.exercise?[t.exercise]:[])).map(x=>typeof x=='string'?{t:x,type:'note'}:x);
const isEmb=u=>/youtube\.com|youtu\.be|aparat\.com/i.test(u||'');
const okUrl=u=>!u||/^https?:\/\//i.test(u);
const imgSrc=u=>`src="${esc(u||'logo.svg')}" onerror="this.onerror=null;this.src='logo.svg'"`;
let spDone=false;
function hideSplash(){if(spDone)return;spDone=true;setTimeout(()=>{const e=$('#sp');if(!e)return;e.classList.add('out');setTimeout(()=>{try{e.remove()}catch(x){}},800)},Math.max(0,2600-performance.now()))}
async function leave(){const p=flush.map(f=>{try{return f()}catch(e){}});flush=[];await Promise.all(p)}
const IC={home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',plus:'<path d="M12 5v14M5 12h14"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M21 13a9 9 0 1 1-10-10 7 7 0 0 0 10 10z"/>',
auto:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.4"/>',x:'<path d="M18 6L6 18M6 6l12 12"/>',chart:'<path d="M18 20V10M12 20V4M6 20v-6"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',book:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M4 16a4 4 0 0 1 4-4h12"/>'};
Object.assign(IC,{search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',chev:'<path d="M15 6l-6 6 6 6"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
dl:'<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',check:'<path d="M5 12l5 5 9-10"/>',palette:'<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.5-1-1.7-1-3 0-1.2 1-2 2.3-2H17a4 4 0 0 0 4-4c0-4-4-7-9-7z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',cart:'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 11.5a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 2-1.5L21 7H6"/>',chat:'<path d="M21 12a8 8 0 0 1-11.7 7L4 20l1.2-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h6M9 14h4"/>',bulb:'<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',flame:'<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 3-6 .5 1.5 1.5 2.3 2.5 2.5C11 7 11 4 12 2z"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'});
const ic=(n,s)=>`<svg class=ic viewBox="0 0 24 24"${s?` style="width:${s}px;height:${s}px"`:''}>${IC[n]}</svg>`;
const PET=['petal-4.png','petal-2.png','petal-1.png','petal-5.png'];
const hueOf=id=>[...String(id)].reduce((a,c)=>a+c.charCodeAt(0),0)%4;
const logoFull=cls=>`<img class="${cls} ondark" src="logo-full.png" alt=""><img class="${cls} onlight" src="logo-full-dark.png" alt="">`;
function applyTheme(){let t='auto';try{t=localStorage.kelas_theme||'auto'}catch(e){}
  const d=t=='dark'||(t=='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme=d?'dark':'light';
  const m=document.querySelector('meta[name=theme-color]');if(m)m.content=d?'#0d1218':'#efeff4';return t}
function setTheme(t){try{localStorage.kelas_theme=t}catch(e){}applyTheme()}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
function dock(r,l,c){const it=x=>`<button class="dk ${x.on?'on':''}" onclick="${x.a}">${ic(x.i)}<span>${x.t}</span></button>`;
  return `<div class=dock><div>${r.map(it).join('')}<button class="dk mid" onclick="${c.a}" aria-label="${c.t}"><span class=fabc>${ic('plus')}</span></button>${l.map(it).join('')}</div></div>`}
function push(n,a){
  document.body.classList.toggle('wh',n=='home');
  if(popping)return;
  if(history.state&&history.state.n=='root'){cs={n:'home',a:null,d:0};history.pushState(cs,'')}
  if(cs.n==n&&cs.a==a)return;
  cs={n,a,d:(cs.d||0)+1};history.pushState(cs,'');
}
function goBack(){if((history.state?.d||0)>0)history.back();else home()}
function route(st){
  if(!me)return authView();
  const n=st.n;
  if(n=='course'&&courses.some(c=>c.id==st.a))return openCourse(st.a);
  if(n=='topic'&&cur&&cur.topics[st.a])return openTopic(st.a);
  if(n=='monitor'&&cur)return monitor();
  if(n=='student'&&cur&&mon)return studentDetail(st.a);
  if(n=='settings')return settingsPage();
  if(n=='info')return courseInfo(st.a);
  if(n=='ann')return annPage();
  if(n=='qa'||n=='idea')return inboxPage(n);
  if(n=='thread')return threadPage(st.a);
  cs={n:'home',a:null,d:st.d||0};history.replaceState(cs,'');home();
}
addEventListener('popstate',e=>{
  modals=modals.filter(x=>x.isConnected);
  if(modals.length){const t=modals.pop();if(t._onclose)t._onclose();t.remove();history.pushState(cs,'');return}
  const st=e.state;
  if(st&&st.n=='root'){history.back();return}
  cs=st||{n:'home',a:null,d:0};popping=true;try{route(cs)}finally{popping=false}
});

async function boot(){setTimeout(hideSplash,8000);history.replaceState({n:'root',d:-1},'');history.pushState(cs,'');const{data:{session}}=await sb.auth.getSession();session?loadMe(session.user.id):authView()}
async function loadMe(uid){
  const{data}=await sb.from('profiles').select('*').eq('id',uid).single();
  me={uid,name:data?.full_name,phone:data?.phone,username:data?.username,role:data?.role||'student',avatar:data?.avatar,ann_seen:data?.ann_seen,qa_seen:data?.qa_seen,idea_seen:data?.idea_seen};await home();pendingImage();refreshBadges();if(!bTimer)bTimer=setInterval(()=>{if(me&&!document.hidden)refreshBadges()},60000);
}
async function logout(){badges={ann:0,qa:0,idea:0};await leave();await sb.auth.signOut();me=null;authView()}
boot();

function authView(){
  $('#nav').innerHTML='';hideSplash();
  A.innerHTML=`${logoFull('hero')}<div class="card">
  <div class="tabs"><button class="btn ${mode=='login'?'act':''}" onclick="mode='login';authView()">ورود</button>
  <button class="btn bl ${mode=='reg'?'act':''}" onclick="mode='reg';authView()">ثبت‌نام</button></div>
  ${mode=='reg'?`<input id=fn placeholder="نام"><input id=ln placeholder="نام خانوادگی">
  <input id=ph dir=ltr type=tel placeholder="شماره موبایل">`:''}
  <input id=un dir=ltr placeholder="نام کاربری (انگلیسی)" autocapitalize=off>
  <input id=pw dir=ltr type=password placeholder="رمز عبور (حداقل ۶ کاراکتر)">
  <button class="btn" onclick="submitAuth()">${mode=='login'?'ورود':'ساخت حساب'}</button><p id=err class=muted></p></div>`;
}
async function submitAuth(){
  const u=$('#un').value,p=$('#pw').value,e=$('#err');
  if(!/^[a-zA-Z0-9._-]+$/.test(u.trim()))return e.textContent='نام کاربری فقط حروف و عدد انگلیسی';
  e.textContent=mode=='login'?'در حال ورود... کمی صبر کنید...':'در حال ساخت حساب... کمی صبر کنید...';
  let r;
  if(mode=='login')r=await sb.auth.signInWithPassword({email:em(u),password:p});
  else{
    const fn=$('#fn').value.trim(),ln=$('#ln').value.trim(),ph=$('#ph').value.trim();
    if(!fn||!ln||ph.replace(/\D/g,'').length<10)return e.textContent='نام، نام خانوادگی و شماره موبایل معتبر الزامی است';
    r=await sb.auth.signUp({email:em(u),password:p,options:{data:{full_name:fn+' '+ln,phone:ph,username:u.trim()}}});
    if(!r.error&&!r.data.session)return e.textContent='تأیید ایمیل در Supabase خاموش نشده';
  }
  if(r.error){const m=r.error.message;return e.textContent=/Invalid login/i.test(m)?'نام کاربری یا رمز اشتباه است':/already/i.test(m)?'این نام کاربری قبلاً گرفته شده':/at least/i.test(m)?'رمز حداقل ۶ کاراکتر باشد':m}
  loadMe(r.data.user.id);
}
function hdr(t,back){return `<div class=tb><button class=back onclick="${back||'goBack()'}">${ic('arrow')} بازگشت</button></div><div class=pgt><h2>${t}</h2></div>`}
async function load(){
  const[c,t,k]=await Promise.all([sb.from('courses').select('*').order('created_at',{ascending:false}),sb.from('topics').select('*').order('position'),sb.rpc('course_counts')]);
  const nts={};(k.data||[]).forEach(x=>nts[x.course_id]=Number(x.n));
  courses=(c.data||[]).map(x=>{const tp=(t.data||[]).filter(y=>y.course_id==x.id);return{...x,topics:tp,nt:nts[x.id]||tp.length}});
  cnt={};myEnr=new Set();prog=[];
  if(T()){
    const[e,cd]=await Promise.all([sb.from('enrollments').select('course_id').eq('blocked',false),sb.from('course_codes').select('*')]);
    (e.data||[]).forEach(x=>cnt[x.course_id]=(cnt[x.course_id]||0)+1);
    const m={};(cd.data||[]).forEach(x=>m[x.course_id]=x.code);courses.forEach(x=>x.code=m[x.id]||'');
  }else{
    const[e,p]=await Promise.all([sb.from('enrollments').select('course_id').eq('user_id',me.uid).eq('blocked',false),sb.from('progress').select('*').eq('user_id',me.uid)]);
    myEnr=new Set((e.data||[]).map(x=>x.course_id));prog=p.data||[];
  }
}
let catFilter='';
const catsOf=()=>[...new Set(courses.map(c=>c.category).filter(Boolean))];
async function home(){push('home');await leave();await load();renderHome()}
function setCat(c){catFilter=c;renderHome()}
const ttl=c=>`<span class=ct>${esc(c.title)}</span>${c.subtitle?`<span class=cs>${esc(c.subtitle)}</span>`:''}`;
const CT=[0,1,2,4,5,6];
const rowS=(i,t,title,sub,a)=>`<div class=row2 onclick="${a}"><div class="ri t${t}">${ic(i)}</div><div class=rt><b>${title}</b>${sub?`<small>${sub}</small>`:''}</div>${ic('chev')}</div>`;
let badges={ann:0,qa:0,idea:0},bTimer=null,qs='';
const SEEN0='1970-01-01T00:00:00Z';
const dtf=d=>{try{return new Date(d).toLocaleString('fa-IR',{dateStyle:'medium',timeStyle:'short'})}catch(e){return ''}};
const dts=d=>{try{return new Date(d).toLocaleDateString('fa-IR',{month:'short',day:'numeric'})}catch(e){return ''}};
function paintBadges(){const set=(id,n)=>{const e=$(id);if(!e)return;e.hidden=!n;e.textContent=n>99?'99+':fa(n)};set('#flb',badges.ann);set('#nb-qa',badges.qa);set('#nb-idea',badges.idea)}
async function refreshBadges(){
  if(!me)return;
  const cn=q=>q.then(r=>r.count||0);
  const H=t=>sb.from(t).select('id',{count:'exact',head:true});
  try{
    if(T()){badges={ann:0,qa:await cn(H('posts').eq('type','qa').is('reply',null)),idea:await cn(H('posts').eq('type','idea').is('reply',null))}}
    else badges={ann:await cn(H('announcements').gt('created_at',me.ann_seen||SEEN0)),qa:await cn(H('posts').eq('type','qa').gt('replied_at',me.qa_seen||SEEN0)),idea:await cn(H('posts').eq('type','idea').gt('replied_at',me.idea_seen||SEEN0))};
  }catch(e){}
  paintBadges();
}
const tabBar=(t,fl)=>`<div class=tb>${fl?`<button class="ib flm" onclick="annPage()" aria-label="اطلاعیه‌ها">${ic('flame')}<span class=rb id=flb ${badges.ann?'':'hidden'}>${fa(badges.ann)}</span></button>`:''}<div style="flex:1"></div><span class=tbtl>${t}</span><img class=tl src="logo-mark.png" alt=""></div>`;
function courseRow(c){const lock=!T()&&!myEnr.has(c.id),hu=CT[hueOf(c.id)%6],p=(!T()&&!lock)?coursePct(c,prog):0,l=[...(c.title||'؟')][0];
  return `<div class="cr ${lock?'lock':''}" onclick="${lock?`courseInfo('${c.id}')`:`openCourse('${c.id}')`}"><div class="av2 t${hu}">${esc(l)}${c.logo?`<img src="${esc(c.logo)}" onerror="this.remove()">`:''}</div>
  <div class=cb><div class=c1><b>${esc(c.title)}</b><span class=tm>${fa(c.nt??c.topics.length)} جلسه</span></div>
  <div class=c2><span class=sub>${esc(c.subtitle||c.category||'')||'&nbsp;'}</span>${T()?`<span class=cnt>${fa(cnt[c.id]||0)}</span>`:lock?`<span class=cnt>${ic('lock')}</span>`:`<span class=cnt>٪${fa(p)}</span>`}</div>${(!T()&&!lock)?`<div class=pm><i style="width:${p}%"></i></div>`:''}</div></div>`}
function homeList(){
  let list=catFilter?courses.filter(c=>c.category==catFilter):courses;
  const q=qs.trim().toLowerCase();if(q)list=list.filter(c=>(c.title+' '+(c.subtitle||'')).toLowerCase().includes(q));
  if(!list.length)return `<div class=empty>${q?'محصولی پیدا نشد.':T()?'هنوز دوره‌ای نساخته‌اید.<br>با دکمهٔ + پایین صفحه دورهٔ جدید بسازید.':'هنوز وارد دوره‌ای نشده‌اید.<br>کد دوره را از مدرس بگیرید و دکمهٔ + را بزنید.'}</div>`;
  return list.map(courseRow).join('');
}
function navHTML(on){const it=(k,i,t,a,b)=>`<button class="nv ${on==k?'on':''}" onclick="${a}">${ic(i)}<span>${t}</span>${b?`<i class="nb red" id="nb-${k}" ${badges[k]?'':'hidden'}>${fa(badges[k])}</i>`:''}</button>`;
  return `<div class=nav2><div>${it('home','book','دوره‌ها','home()')}${it('qa','chat','پرسش و پاسخ',"inboxPage('qa')",1)}${it('idea','bulb','ایده‌ها',"inboxPage('idea')",1)}${it('set','gear','تنظیمات','settingsPage()')}</div></div>`}
const fabHTML=(a,t,low)=>`<button class="fab2 ${low?'tp-fab':''}" onclick="${a}" aria-label="${t}">${ic('plus')}</button>`;
function renderHome(){
  const cats=catsOf();if(catFilter&&!cats.includes(catFilter))catFilter='';
  const tabs=cats.length?`<div class=ftabs><button class="ft ${!catFilter?'on':''}" onclick="setCat('')">همه<i>${fa(courses.length)}</i></button>${cats.map(c=>`<button class="ft ${catFilter==c?'on':''}" data-c="${esc(c)}" onclick="setCat(this.dataset.c)">${esc(c)}<i>${fa(courses.filter(x=>x.category==c).length)}</i></button>`).join('')}</div>`:'';
  A.innerHTML=tabBar('صعود',1)+`<div class=srch>${ic('search')}<input id=sq placeholder="جستجوی محصول" value="${esc(qs)}" oninput="qs=this.value;$('#lst').innerHTML=homeList()"></div>`+tabs+`<div id=lst class=lst2>${homeList()}</div>`;
  $('#nav').innerHTML=navHTML('home')+fabHTML(T()?'courseForm()':'joinForm()',T()?'دوره جدید':'ورود با کد');
  paintBadges();hideSplash();
}
function settingsPage(){
  push('settings');leave();
  let th='auto';try{th=localStorage.kelas_theme||'auto'}catch(e){}
  A.innerHTML=tabBar('تنظیمات')+`<div class=prof><div class=pav onclick="userForm()"><img ${imgSrc(me.avatar)}><span class=cam>${ic('cam')}</span></div><h2>${esc(me.name||'')}</h2><p class=muted dir=ltr>${esc(me.phone||'')}${me.username?' · @'+esc(me.username):''}</p></div>
  <div class="card list">${rowS('user',0,'اطلاعات کاربری','نام، موبایل، عکس و رمز','userForm()')}${rowS('palette',1,'ظاهر برنامه',({light:'روشن',dark:'تاریک',auto:'خودکار'})[th]||'خودکار','themeSheet()')}${T()?rowS('tag',2,'مدیریت دسته‌ها','دسته‌بندی دوره‌ها','catsForm()'):''}${rowS('dl',5,'نصب اپلیکیشن','افزودن به صفحهٔ اصلی گوشی','doInstall()')}</div>
  <div class="card list">${rowS('out',3,'خروج از حساب','','confirmOut()')}</div>`+logoFull('brand');
  $('#nav').innerHTML=navHTML('set');paintBadges();
}
function confirmOut(){if(confirm('از حساب خارج می‌شوید؟'))logout()}
function themeSheet(){
  let th='auto';try{th=localStorage.kelas_theme||'auto'}catch(e){}
  const m=modal(`<h3>ظاهر برنامه</h3>${[['light','sun','روشن'],['dark','moon','تاریک'],['auto','auto','خودکار (مطابق تنظیم گوشی)']].map(([k,i,t])=>`<div class=row2 data-th=${k}><div class="ri t1">${ic(i)}</div><div class=rt><b>${t}</b></div>${th==k?`<span style="color:var(--acc)">${ic('check')}</span>`:''}</div>`).join('')}`);
  m.querySelectorAll('[data-th]').forEach(r=>r.onclick=()=>{setTheme(r.dataset.th);m.remove();if(cs.n=='settings')settingsPage()});
}
async function courseInfo(id){
  push('info',id);await leave();$('#nav').innerHTML='';
  if(!courses.length)await load();
  const c=courses.find(x=>x.id==id);if(!c){A.innerHTML=hdr('پیدا نشد','goBack()');return}
  A.innerHTML=hdr(ttl(c),'goBack()')+'<div class=empty>در حال بارگذاری...</div>';
  const o=await sb.rpc('course_outline',{c:id}),ot=o.data||[];
  const hu=CT[hueOf(c.id)%6],l=[...(c.title||'؟')][0],enr=T()||myEnr.has(id),pts=Array.isArray(c.points)?c.points:[],bu=/^https?:\/\//i.test(c.buy_url||'')?c.buy_url:'';
  A.innerHTML=hdr(ttl(c),'goBack()')+
  `<div class=card><div class=infoh><div class="av2 t${hu}">${esc(l)}${c.logo?`<img src="${esc(c.logo)}" onerror="this.remove()">`:''}</div>${c.category?`<span class=tag>🏷 ${esc(c.category)}</span> `:''}<span class=tag>${fa(ot.length||c.nt)} جلسه</span>${c.price?` <span class=tag>💰 ${esc(c.price)}</span>`:''}</div></div>`+
  (c.about?`<div class=card><div class=sech style="margin-top:0">دربارهٔ این دوره</div><div class=bubt>${esc(c.about)}</div></div>`:'')+
  (pts.length?`<div class=card><div class=sech style="margin-top:0">آنچه یاد می‌گیرید</div><ul class=pts>${pts.map(x=>`<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul></div>`:'')+
  `<div class=card><div class=sech style="margin-top:0">سرفصل‌ها</div>${ot.map((x,i)=>`<div class=otl><span class=n>${fa(i+1)}</span><span>${esc(x.title)}</span>${enr?'':ic('lock')}</div>`).join('')||'<div class=empty>سرفصلی ثبت نشده</div>'}</div>`+
  (enr?`<button class=btn onclick="openCourse('${id}')">ورود به دوره</button>`:`${bu?`<a class=btn href="${esc(bu)}" target=_blank rel=noopener>${ic('cart')} تهیهٔ دوره</a>`:''}<button class="btn bl" onclick="joinForm()">${ic('key')} کد دوره را دارم</button>`);
}
async function annPage(){
  push('ann');await leave();
  $('#nav').innerHTML=T()?fabHTML('annForm()','اطلاعیه جدید',1):'';
  A.innerHTML=hdr('اطلاعیه‌ها','goBack()')+`<div id=al><div class=empty>در حال بارگذاری...</div></div>`;
  if(!courses.length)await load();
  const{data,error}=await sb.from('announcements').select('*').order('created_at',{ascending:false});
  if(error){$('#al').innerHTML=`<div class=empty>خطا: ${esc(error.message)}</div>`;return}
  const prev=me.ann_seen||SEEN0;
  $('#al').innerHTML=(data||[]).map(a=>{const c=courses.find(x=>x.id==a.course_id),fresh=!T()&&a.created_at>prev;
    return `<div class=card><h3 style="margin:0 0 6px">${fresh?'<span class=dot></span>':''}${esc(a.title)}</h3><div class=bubt>${esc(a.body||'')}</div>
    <div class=muted style="margin-top:8px">${dtf(a.created_at)} · ${c?esc(c.title):'همهٔ شاگردان'}</div>
    ${T()?`<button class="btn red sm" onclick="annDel('${a.id}')">${ic('trash')} حذف</button>`:''}</div>`}).join('')||`<div class=empty>${T()?'هنوز اطلاعیه‌ای نفرستاده‌اید.<br>با دکمهٔ + اطلاعیهٔ جدید بفرستید.':'اطلاعیه‌ای وجود ندارد.'}</div>`;
  if(!T()){const now=new Date().toISOString();me.ann_seen=now;await sb.from('profiles').update({ann_seen:now}).eq('id',me.uid);badges.ann=0;paintBadges()}
}
async function annDel(id){if(!confirm('این اطلاعیه حذف شود؟'))return;await sb.from('announcements').delete().eq('id',id);annPage()}
function annForm(){
  const m=modal(`<h3>اطلاعیهٔ جدید</h3><input id=at placeholder="عنوان (مثلاً دورهٔ جدید راه افتاد)"><textarea id=ab rows=5 placeholder="متن اطلاعیه..."></textarea>
  <label class=muted>گیرندگان</label><select id=ac><option value="">همهٔ شاگردان</option>${courses.map(c=>`<option value="${c.id}">شاگردان دورهٔ ${esc(c.title)}</option>`).join('')}</select>
  <button class=btn id=as>${ic('send')} ارسال اطلاعیه</button><p id=ae class=muted></p>`);
  m.querySelector('#as').onclick=async()=>{const t=m.querySelector('#at').value.trim();if(!t)return m.querySelector('#ae').textContent='عنوان را بنویسید';
    const{error}=await sb.from('announcements').insert({title:t,body:m.querySelector('#ab').value.trim(),course_id:m.querySelector('#ac').value||null});
    if(error)return m.querySelector('#ae').textContent='خطا: '+error.message;m.remove();annPage()};
}
async function inboxPage(type){
  push(type);await leave();const isQ=type=='qa';
  A.innerHTML=tabBar(isQ?'پرسش و پاسخ':'ایده‌ها',1)+`<div id=lst class=lst2><div class=empty>در حال بارگذاری...</div></div>`;
  $('#nav').innerHTML=navHTML(type)+(T()?'':fabHTML(`postForm('${type}')`,isQ?'پرسش جدید':'ایدهٔ جدید'));paintBadges();
  if(!courses.length)await load();
  const{data,error}=await sb.from('posts').select('*').eq('type',type).order('created_at',{ascending:false});
  if(error){$('#lst').innerHTML=`<div class=empty>خطا: ${esc(error.message)}</div>`;return}
  let rows=data||[],names={};
  if(T()){const ids=[...new Set(rows.map(r=>r.user_id))];
    if(ids.length){const pr=await sb.from('profiles').select('id,full_name').in('id',ids);(pr.data||[]).forEach(u=>names[u.id]=u.full_name)}
    rows.sort((a,b)=>(!!a.reply-!!b.reply)||(new Date(b.created_at)-new Date(a.created_at)))}
  const seen=me[isQ?'qa_seen':'idea_seen']||SEEN0;
  $('#lst').innerHTML=rows.map(r=>{const cn=(courses.find(c=>c.id==r.course_id)||{}).title,fresh=!T()&&r.replied_at&&r.replied_at>seen;
    const ttl=T()?(names[r.user_id]||'شاگرد'):(r.kind||(isQ?'پرسش':'ایده'));
    const bd=T()?(r.reply?`<span class="cnt gray">${ic('check')}</span>`:`<span class="cnt red">!</span>`):(r.reply?`<span class="cnt ${fresh?'red':''}">${fresh?'جدید':'پاسخ'}</span>`:`<span class="cnt gray">…</span>`);
    return `<div class=cr onclick="threadPage('${r.id}')"><div class="av2 t${isQ?0:1}">${isQ?'؟':'💡'}</div><div class=cb><div class=c1><b>${esc(ttl)}</b><span class=tm>${dts(r.created_at)}</span></div><div class=c2><span class=sub>${esc((T()&&r.kind?'['+r.kind+'] ':'')+(cn?cn+' · ':'')+String(r.body).replace(/\s+/g,' '))}</span>${bd}</div></div></div>`}).join('')||`<div class=empty>${T()?'هنوز موردی ثبت نشده.':isQ?'هنوز سؤالی نپرسیده‌اید.<br>با دکمهٔ + سؤالتان را بپرسید.':'هنوز ایده‌ای ثبت نکرده‌اید.<br>با دکمهٔ + ایده، نقد یا پیشنهادتان را بنویسید.'}</div>`;
  if(!T()){const k=isQ?'qa_seen':'idea_seen',now=new Date().toISOString();me[k]=now;await sb.from('profiles').update({[k]:now}).eq('id',me.uid);badges[isQ?'qa':'idea']=0;paintBadges()}
}
async function threadPage(id){
  push('thread',id);await leave();$('#nav').innerHTML='';
  A.innerHTML=hdr('...','goBack()')+`<div class=empty>در حال بارگذاری...</div>`;
  if(!courses.length)await load();
  const{data:p}=await sb.from('posts').select('*').eq('id',id).single();
  if(!p){A.innerHTML=hdr('پیدا نشد','goBack()');return}
  let who='';if(T()){const u=await sb.from('profiles').select('full_name,phone').eq('id',p.user_id).single();who=u.data?u.data.full_name+(u.data.phone?' ('+u.data.phone+')':''):''}
  const isQ=p.type=='qa',c=courses.find(x=>x.id==p.course_id);
  A.innerHTML=hdr(isQ?'پرسش':esc(p.kind||'ایده'),'goBack()')+
  `<div class=bub><small>${T()&&who?esc(who)+' · ':''}${dtf(p.created_at)}${c?' · '+esc(c.title):''}</small>${esc(p.body)}</div>`+
  (p.reply?`<div class="bub me"><small>پاسخ مدرس · ${dtf(p.replied_at)}</small>${esc(p.reply)}</div>`:(!T()?`<div class=bub><small>در انتظار پاسخ مدرس...</small></div>`:''))+
  (T()?`<textarea id=rp rows=4 placeholder="پاسخ شما...">${esc(p.reply||'')}</textarea><button class=btn id=rs>${ic('send')} ${p.reply?'ویرایش پاسخ':'ارسال پاسخ'}</button>`:'')+
  `<button class="btn red" id=rd>${ic('trash')} حذف</button>`;
  const rs=$('#rs');if(rs)rs.onclick=async()=>{const r=$('#rp').value.trim();if(!r)return alert('پاسخ را بنویسید');
    const{error}=await sb.from('posts').update({reply:r,replied_at:new Date().toISOString()}).eq('id',id);if(error)return alert('خطا: '+error.message);refreshBadges();threadPage(id)};
  $('#rd').onclick=async()=>{if(!confirm('حذف شود؟'))return;const{error}=await sb.from('posts').delete().eq('id',id);if(error)return alert('خطا: '+error.message);refreshBadges();goBack()};
}
function postForm(type){
  const isQ=type=='qa';
  const m=modal(`<h3>${isQ?'پرسش جدید':'ایده، نقد یا پیشنهاد'}</h3>${isQ?`<select id=pc><option value="">پرسش عمومی</option>${courses.map(c=>`<option value="${c.id}">دورهٔ ${esc(c.title)}</option>`).join('')}</select>`:`<select id=pk><option value="ایده">ایده (محصول یا دورهٔ جدید)</option><option value="نقد">نقد</option><option value="پیشنهاد">پیشنهاد</option></select>`}
  <textarea id=pb2 rows=5 placeholder="${isQ?'سؤال خود را بنویسید...':'بنویسید...'}"></textarea><button class=btn id=ps2>${ic('send')} ارسال</button><p id=pe2 class=muted></p>`);
  m.querySelector('#ps2').onclick=async()=>{const b=m.querySelector('#pb2').value.trim();if(!b)return m.querySelector('#pe2').textContent='متن را بنویسید';
    const pc=m.querySelector('#pc'),pk=m.querySelector('#pk');
    const{error}=await sb.from('posts').insert({type,kind:pk?pk.value:null,course_id:pc&&pc.value?pc.value:null,body:b});
    if(error)return m.querySelector('#pe2').textContent='خطا: '+error.message;m.remove();inboxPage(type)};
}
function catSheet(){
  const cats=catsOf();
  const m=modal(`<h3>دسته‌بندی دوره‌ها</h3>${cats.length?`<div class=chips style="flex-wrap:wrap;overflow:visible;border:0;margin:0;padding:0"><button class="chip ${!catFilter?'on':''}" data-c="">همه</button>${cats.map(c=>`<button class="chip ${catFilter==c?'on':''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:`<p class=muted>${T()?'هنوز دسته‌ای تعریف نکرده‌اید. هنگام ساخت یا ویرایش دوره، نام دسته را بنویسید.':'مدرس هنوز دسته‌ای تعریف نکرده است.'}</p>`}`);
  m.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{m.remove();setCat(b.dataset.c);if(cs.n!='home')home()});
}
function catsForm(){
  const m=modal(`<h3>مدیریت دسته‌ها</h3>${catsOf().map(c=>`<div class=row style="margin:6px 0"><input value="${esc(c)}" data-o="${esc(c)}"><button class="btn sm bl" style="flex:none" data-r="${esc(c)}">ذخیره</button><button class="btn sm or" style="flex:none" data-d="${esc(c)}">حذف</button></div>`).join('')}
  <p class=muted>نام دسته را عوض کنید و «ذخیره» بزنید؛ در همهٔ دوره‌های آن دسته اعمال می‌شود. «حذف» فقط دسته را از دوره‌ها برمی‌دارد. دستهٔ جدید را هنگام ساخت یا ویرایش دوره می‌نویسید.</p>`);
  m.querySelectorAll('[data-r]').forEach(b=>b.onclick=async()=>{const nw=b.parentNode.querySelector('input').value.trim();
    const{error}=await sb.from('courses').update({category:nw||null}).eq('category',b.dataset.r);if(error)return alert('خطا: '+error.message);m.remove();home()});
  m.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(!confirm('این دسته از همهٔ دوره‌ها برداشته شود؟'))return;
    const{error}=await sb.from('courses').update({category:null}).eq('category',b.dataset.d);if(error)return alert('خطا: '+error.message);m.remove();home()});
}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}</div>`;
  m.onclick=e=>e.target==m&&m.remove();document.body.appendChild(m);modals.push(m);return m}
let busy=false;
function imgBox(){return `<div class=row style="margin:6px 0"><button type=button class="btn or sm" data-act=pg>📄 صفحهٔ آپلود جدا</button><button type=button class="btn or sm" data-act=cam>🎥 دوربین</button></div><p id=st class=muted></p>`}
function imgPick(f,size,cb,st){
  const say=t=>{if(st)st.textContent=t};busy=true;say('⏳ در حال پردازش تصویر...');
  const r=new FileReader();
  r.onerror=()=>{busy=false;say('❌ فایل خوانده نشد')};
  r.onload=()=>{const i=new Image();
    i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),q=Math.min(i.width,i.height);
      x.drawImage(i,(i.width-q)/2,(i.height-q)/2,q,q,0,0,size,size);cb(c.toDataURL('image/jpeg',.82));say('✅ تصویر آماده است؛ ذخیره را بزنید')}catch(e){say('❌ '+e.message)}busy=false};
    i.onerror=()=>{busy=false;say('❌ این فایل تصویر نیست یا فرمتش پشتیبانی نمی‌شود (JPG یا PNG انتخاب کنید)')};
    i.src=r.result};
  r.readAsDataURL(f);
}
function wireImg(m,cb){
  const st=m.querySelector('#st');
  const done=d=>{cb(d);st.textContent='✅ تصویر آماده است؛ ذخیره را بزنید'};
  m.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>b.dataset.act=='pg'?(location.href='upload.html'):camSheet(done));
}
function camSheet(cb){
  let stream=null,face='user';
  const m2=modal(`<h3>دوربین</h3><video id=cv playsinline autoplay muted style="width:100%;border-radius:18px;background:#000"></video><p id=ce class=muted></p>
  <button class=btn id=cx>📸 عکس بگیر</button><button class="btn bl" id=cf>🔄 تعویض دوربین</button>`);
  const stop=()=>stream&&stream.getTracks().forEach(t=>t.stop()),close=()=>{stop();m2.remove()};m2._onclose=stop;
  m2.onclick=e=>e.target==m2&&close();
  const start=async()=>{try{stop();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:false});m2.querySelector('#cv').srcObject=stream;m2.querySelector('#ce').textContent=''}
    catch(e){m2.querySelector('#ce').textContent='❌ دوربین باز نشد ('+(e.name||'')+'). در تنظیمات Chrome برای این سایت اجازهٔ دوربین را بدهید.'}};
  m2.querySelector('#cf').onclick=()=>{face=face=='user'?'environment':'user';start()};
  m2.querySelector('#cx').onclick=()=>{const v=m2.querySelector('#cv');if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=c.height=256;
    const q=Math.min(v.videoWidth,v.videoHeight);c.getContext('2d').drawImage(v,(v.videoWidth-q)/2,(v.videoHeight-q)/2,q,q,0,0,256,256);cb(c.toDataURL('image/jpeg',.82));close()};
  start();
}
function userForm(){
  let data=null;busy=false;
  const m=modal(`<h3>اطلاعات کاربری</h3><div style="text-align:center"><img id=pp class=logo style="width:100px;height:100px;border-radius:50%" ${imgSrc(me.avatar)}></div>
  ${imgBox()}<input id=pu dir=ltr placeholder="یا لینک عکس (https://...)" value="${esc(/^https?:/.test(me.avatar||'')?me.avatar:'')}">
  <label class=muted>نام و نام خانوادگی</label><input id=un2 value="${esc(me.name||'')}">
  <label class=muted>شماره موبایل</label><input id=ph2 dir=ltr type=tel value="${esc(me.phone||'')}">
  <label class=muted>رمز جدید (اگر نمی‌خواهید عوض شود خالی بگذارید)</label><input id=pw2 dir=ltr type=password autocomplete=new-password>
  <button class=btn id=ps>ذخیره</button><p id=pe class=muted></p>`);
  const pu=m.querySelector('#pu'),pe=m.querySelector('#pe');
  wireImg(m,d=>{data=d;m.querySelector('#pp').src=d});
  pu.oninput=()=>{data=null;m.querySelector('#pp').src=pu.value.trim()||'logo.svg'};
  m.querySelector('#ps').onclick=async()=>{if(busy)return;
    const v=data||pu.value.trim(),nm=m.querySelector('#un2').value.trim(),ph=m.querySelector('#ph2').value.trim(),pw=m.querySelector('#pw2').value;
    if(!nm)return pe.textContent='نام را وارد کنید';
    if(ph.replace(/\D/g,'').length<10)return pe.textContent='شمارهٔ موبایل معتبر نیست';
    if(!data&&!okUrl(v))return pe.textContent='لینک عکس باید با https:// شروع شود';
    if(pw&&pw.length<6)return pe.textContent='رمز جدید حداقل ۶ کاراکتر باشد';
    pe.textContent='...';
    const{error}=await sb.from('profiles').update({full_name:nm,phone:ph,avatar:v||null}).eq('id',me.uid);
    if(error)return pe.textContent='خطا: '+error.message;
    if(pw){const r=await sb.auth.updateUser({password:pw});if(r.error)return pe.textContent='خطا در رمز: '+r.error.message}
    me.name=nm;me.phone=ph;me.avatar=v||null;m.remove();home()};
}
function joinForm(){
  const m=modal(`<h3>ورود به دوره</h3><p class=muted>کد اختصاصی دوره را که مدرس به شما داده وارد کنید.</p>
  <input id=jc dir=ltr placeholder="مثلاً A1B2C3" autocapitalize=characters><button class=btn id=jb>ورود</button><p id=je class=muted></p>`);
  m.querySelector('#jb').onclick=async()=>{const c=m.querySelector('#jc').value.trim();if(!c)return;
    const{error}=await sb.rpc('join_course',{p_code:c});
    if(error)return m.querySelector('#je').textContent=/invalid/i.test(error.message)?'کد معتبر نیست':/blocked/i.test(error.message)?'دسترسی شما به این دوره توسط مدرس قطع شده است':error.message;
    m.remove();home()};
}
function courseForm(id){
  const c=id?courses.find(x=>x.id==id):null;let data=null;busy=false;
  const m=modal(`<h3>${c?'ویرایش دوره':'دوره جدید'}</h3><input id=ct placeholder="عنوان دوره (مثلاً GTD)" value="${esc(c?.title||'')}"><input id=cs2 placeholder="زیرتیتر (مثلاً برنامه‌ریزی و مدیریت زمان)" value="${esc(c?.subtitle||'')}">
  <input id=cc list=cl placeholder="دسته‌بندی (مثلاً تربیتی، مهارتی، تاریخی)" value="${esc(c?.category||'')}"><datalist id=cl>${catsOf().map(x=>`<option value="${esc(x)}">`).join('')}</datalist>
  <textarea id=ab2 rows=4 placeholder="معرفی دوره برای ترغیب شاگردان به تهیهٔ آن (برای همه دیده می‌شود)">${esc(c?.about||'')}</textarea>
  <textarea id=pt2 rows=3 placeholder="آنچه یاد می‌گیرند (هر خط یک مورد)">${esc((c?.points||[]).join('\n'))}</textarea>
  <input id=pr2 placeholder="قیمت (مثلاً ۴۹۰ هزار تومان)" value="${esc(c?.price||'')}"><input id=bu2 dir=ltr placeholder="لینک تهیهٔ دوره (https://...)" value="${esc(c?.buy_url||'')}">
  <div style="text-align:center"><img id=lp class=logo style="width:90px;height:90px" ${imgSrc(c?.logo)}></div>
  ${imgBox()}<p class=muted>یا لینک لوگو را بنویسید:</p><input id=cl2 dir=ltr placeholder="https://..." value="${esc(/^https?:/.test(c?.logo||'')?c.logo:'')}">
  <button class=btn id=cs>${c?'ذخیره تغییرات':'ساخت دوره و کد ورود'}</button>${c?'<button class="btn or" id=cd>🗑 حذف دوره</button>':''}`);
  const cl=m.querySelector('#cl2');
  wireImg(m,d=>{data=d;m.querySelector('#lp').src=d});
  cl.oninput=()=>{data=null;m.querySelector('#lp').src=cl.value.trim()||'logo.svg'};
  m.querySelector('#cs').onclick=async()=>{if(busy)return;const t=m.querySelector('#ct').value.trim();if(!t)return;
    const l=data||cl.value.trim()||(c&&!cl.value.trim()&&!data?c.logo:'');
    if(!data&&cl.value.trim()&&!okUrl(l))return alert('لینک باید با https:// شروع شود');
    const p={title:t,subtitle:m.querySelector('#cs2').value.trim()||null,logo:l||null,category:m.querySelector('#cc').value.trim()||null,about:m.querySelector('#ab2').value.trim()||null,points:m.querySelector('#pt2').value.split('\n').map(x=>x.trim()).filter(Boolean),price:m.querySelector('#pr2').value.trim()||null,buy_url:m.querySelector('#bu2').value.trim()||null};
    if(p.buy_url&&!okUrl(p.buy_url))return alert('لینک تهیه باید با https:// شروع شود');
    const{error}=await(c?sb.from('courses').update(p).eq('id',c.id):sb.from('courses').insert(p));
    if(error)return alert('خطا: '+error.message);m.remove();home()};
  if(c)m.querySelector('#cd').onclick=async()=>{if(!confirm('این دوره با همهٔ جلسه‌ها و اطلاعات شاگردان حذف شود؟'))return;
    const{error}=await sb.from('courses').delete().eq('id',c.id);if(error)return alert('خطا: '+error.message);m.remove();home()};
}
function copyCode(){navigator.clipboard.writeText(cur.code).then(()=>alert('کد کپی شد: '+cur.code),()=>alert('کد دوره: '+cur.code))}
async function openCourse(id){
  if(!T()&&courses.length&&!myEnr.has(id))return courseInfo(id);
  push('course',id);await leave();
  cur=courses.find(c=>c.id==id);const ts=cur.topics,pr={};let ti=null,n=0;
  if(!T()){const{data}=await sb.from('progress').select('*').eq('user_id',me.uid).eq('course_id',id);(data||[]).forEach(p=>pr[p.topic_id]=p);
    if(cur.owner){const r=await sb.rpc('teacher_info',{u:cur.owner});ti=r.data?.[0]}}
  else{const r=await sb.from('enrollments').select('*',{count:'exact',head:true}).eq('course_id',id).eq('blocked',false);n=r.count||0}
  cur.pr=pr;
  $('#nav').innerHTML=T()?fabHTML('topicForm()','جلسه جدید',1):'';
  A.innerHTML=hdr(ttl(cur),'goBack()')+
  (T()?`<div class="card list"><div class=sech>مدیریت دوره</div>
   <div class=row2 onclick="copyCode()"><div class="ri t5">${ic('key')}</div><div class=rt><b dir=ltr style="letter-spacing:3px">${esc(cur.code)}</b><small>کد ورود شاگردان · برای کپی بزنید</small></div><span class=bdg>👥 ${fa(n)}</span></div>
   ${rowS('chart',2,'مانیتورینگ و رده‌بندی','پیشرفت و یادداشت‌های شاگردان','monitor()')}${rowS('book',0,'پیش‌نمایش صفحهٔ معرفی','آنچه شاگردان بدون ثبت‌نام در دوره می‌بینند',`courseInfo('${cur.id}')`)}${rowS('edit',1,'ویرایش دوره','عنوان، زیرتیتر، لوگو و دسته',`courseForm('${cur.id}')`)}</div>`:
  (ti?`<div class="card list"><div class=row2 style="cursor:default"><img class="ri av" ${imgSrc(ti.avatar)}><div class=rt><small>مدرس</small><b>${esc(ti.full_name)}</b></div></div></div>`:'')+
  `<div class=card><div class=sech style="margin-top:0">پیشرفت شما در این دوره</div>${pbar(coursePct(cur,Object.values(pr)))}</div>`)+
  `<div class="card list"><div class=sech>جلسه‌ها</div>`+(ts.map((t,i)=>{const p=pr[t.id]||{},tot=exs(t).length,d=nDone(t,p),nv=(t.videos||[]).length;
   return `<div class=row2 onclick="openTopic(${i})"><div class="ri t${CT[i%6]}"><b class=num>${fa(i+1)}</b></div><div class=rt><b>${esc(t.title)}</b><small>${!T()?[tot?(d==tot?'✅ ':'')+'تمرین '+fa(d)+'/'+fa(tot):'',p.quiz_score!=null?'🏆 '+fa(p.quiz_score)+'٪':(t.quiz?.length?'کویز':''),nv?'🎬':''].filter(Boolean).join(' · '):[nv?'🎬 '+fa(nv)+' ویدیو':'',fa(tot)+' تمرین'].filter(Boolean).join(' · ')}</small></div>
   ${T()?`<button class=te2 onclick="event.stopPropagation();topicForm(${i})" aria-label="ویرایش">${ic('edit')}</button>`:''}${ic('chev')}</div>`}).join('')||'<div class=empty>هنوز جلسه‌ای اضافه نشده</div>')+`</div>`;
}
function coursePct(c,rows){let tot=0,got=0;
  c.topics.forEach(t=>{const p=rows.find(r=>r.topic_id==t.id)||{};
    exs(t).forEach((x,k)=>{tot++;if(p.answers?.[k]?.done)got++});
    (t.videos||[]).forEach((v,k)=>{if(isEmb(v.u))return;tot++;got+=vp(p.videos?.[k])/100});
    if(t.quiz?.length){tot++;if(p.quiz_score!=null)got++}});
  return tot?Math.round(got/tot*100):0}
const pbar=p=>`<div class=pb style="--p:${p}%"><i style="width:${p}%"></i><b>${fa(p)}</b></div><div class=pt><span>${p>=100?'🏆 دوره را کامل کردید':'پیشرفت شما در این دوره'}</span><span>٪${fa(p)}</span></div>`;
const nDone=(t,p)=>exs(t).filter((_,k)=>p?.answers?.[k]?.done).length;
function topicForm(i){
  const t=i!=null?cur.topics[i]:{title:'',exercises:[],quiz:[],videos:[]};
  const rm='<button type=button class="btn sm or" onclick="this.parentNode.remove()">✕ حذف</button>';
  const xh=(x={t:'',type:'note'})=>`<div class=q><select class=xk><option value=note ${x.type!='tick'?'selected':''}>یادداشتی (شاگرد بنویسد)</option><option value=tick ${x.type=='tick'?'selected':''}>فقط تیک‌زدنی</option></select><textarea class=xe rows=2 placeholder="متن تمرین">${esc(x.t)}</textarea>${rm}</div>`;
  const vh=(v={t:'',u:'',k:'خلاصه'})=>`<div class=q><input class=vt placeholder="عنوان ویدیو" value="${esc(v.t)}"><input class=vu dir=ltr placeholder="لینک مستقیم ویدیو (mp4)" value="${esc(v.u)}"><select class=vk>${['خلاصه','تکمیلی','کامل'].map(k=>`<option ${v.k==k?'selected':''}>${k}</option>`).join('')}</select>${rm}</div>`;
  const qh=(q={q:'',o:['','','',''],a:0})=>{const g='r'+Math.random().toString(36).slice(2);
   return `<div class=q><input class=qq placeholder="سؤال" value="${esc(q.q)}">
  ${q.o.map((o,k)=>`<div class=row><input type=radio name=${g} class=ra ${q.a==k?'checked':''} style="flex:none;width:24px"><input class=qo placeholder="گزینه ${fa(k+1)}" value="${esc(o)}"></div>`).join('')}${rm}</div>`};
  const m=modal(`<h3>${i!=null?'ویرایش':'افزودن'} جلسه</h3><input id=tt placeholder="موضوع جلسه" value="${esc(t.title)}">
  <h3>🎬 ویدیوها</h3><p class=muted>برای قفل جلو/عقب بار اول و نوار پیشرفت، لینک مستقیم فایل ویدیو (مثل mp4) لازم است. لینک یوتیوب و آپارات قابل ردیابی نیست.</p>
  <div id=vs>${(t.videos||[]).map(vh).join('')}</div><button class="btn bl" id=av>＋ ویدیو</button>
  <h3>📝 تمرین‌ها</h3><div id=xs>${exs(t).map(xh).join('')}</div><button class="btn bl" id=ax>＋ تمرین</button>
  <h3>❓ کویز <span class=muted>(گزینهٔ درست را علامت بزنید)</span></h3><div id=qs>${(t.quiz||[]).map(qh).join('')}</div>
  <button class="btn bl" id=aq>＋ سؤال</button><button class=btn id=sv>ذخیره</button>
  ${i!=null?'<button class="btn or" id=dl>حذف جلسه</button>':''}`);
  m.querySelector('#av').onclick=()=>m.querySelector('#vs').insertAdjacentHTML('beforeend',vh());
  m.querySelector('#ax').onclick=()=>m.querySelector('#xs').insertAdjacentHTML('beforeend',xh());
  m.querySelector('#aq').onclick=()=>m.querySelector('#qs').insertAdjacentHTML('beforeend',qh());
  const done=async r=>{if(r.error)return alert('خطا: '+r.error.message);m.remove();await load();openCourse(cur.id)};
  m.querySelector('#sv').onclick=()=>{
    const quiz=[...m.querySelectorAll('#qs .q')].map(q=>{const r=[...q.querySelectorAll('.ra')];
      return{q:q.querySelector('.qq').value.trim(),o:[...q.querySelectorAll('.qo')].map(x=>x.value.trim()),a:Math.max(0,r.findIndex(x=>x.checked))}}).filter(q=>q.q);
    const videos=[...m.querySelectorAll('#vs .q')].map(q=>({t:q.querySelector('.vt').value.trim(),u:q.querySelector('.vu').value.trim(),k:q.querySelector('.vk').value})).filter(v=>v.u);
    const exercises=[...m.querySelectorAll('#xs .q')].map(q=>({t:q.querySelector('.xe').value.trim(),type:q.querySelector('.xk').value})).filter(x=>x.t);
    const n={title:m.querySelector('#tt').value.trim(),exercises,quiz,videos};
    if(!n.title)return;
    (i!=null?sb.from('topics').update(n).eq('id',t.id):sb.from('topics').insert({...n,course_id:cur.id,position:cur.topics.length})).then(done)};
  if(i!=null)m.querySelector('#dl').onclick=()=>confirm('حذف شود؟')&&sb.from('topics').delete().eq('id',t.id).then(done);
}
function vidBlock(v,k){
  const u=(v.u||'').trim();if(!/^https?:\/\//i.test(u))return '';
  const head=`<p><span class=tag>${esc(v.k)}</span> <b>${esc(v.t)}</b></p>`;
  const yt=u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/),ap=u.match(/aparat\.com\/v\/(\w+)/);
  if(yt)return head+`<iframe class=vid src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe>`;
  if(ap)return head+`<iframe class=vid src="https://www.aparat.com/video/video/embed/videohash/${ap[1]}/vt/frame" allowfullscreen></iframe>`;
  return head+`<div class=vp data-k="${k}" data-src="${esc(u)}" style="margin-bottom:14px"></div>`;
}
function mountPlayers(i){
  const t=cur.topics[i];
  document.querySelectorAll('.vp').forEach(box=>{
    const k=box.dataset.k,src=box.dataset.src,tch=T(),SP=[1,1.5,2];
    const sv=(cur.pr[t.id]?.videos||{})[k]||{t:0,d:0,c:false};
    let done=tch||!!sv.c,maxT=sv.t||0,last=0,fix=false,lastSave=0,dur=sv.d||0,si=0,dirty=false;
    box.innerHTML=`<div class=vwrap><video playsinline preload=metadata disablePictureInPicture disableRemotePlayback controlsList="nodownload noplaybackrate" oncontextmenu="return false"></video>
    <div class=vc><button class=vb data-a=p>▶</button><input class=vr type=range min=0 max=1000 value=0 ${done?'':'disabled'}><button class=vb data-a=s>۱×</button><button class=vb data-a=f>⛶</button></div></div>
    <div class=bar style="margin:8px 0 4px;${tch?'display:none':''}"><i style="width:0"></i></div><p class=muted></p>`;
    const v=box.querySelector('video'),r=box.querySelector('.vr'),bi=box.querySelector('.bar i'),lb=box.querySelector('p.muted'),pb=box.querySelector('[data-a=p]');
    v.src=src;
    const ui=()=>{const d=v.duration||dur||0;if(d)dur=d;const pct=done?100:(d?Math.min(100,Math.round(maxT/d*100)):0);
      if(d)r.value=v.currentTime/d*1000;bi.style.width=pct+'%';
      lb.textContent=tch?'':`تماشا شده: ٪${fa(pct)} — ${done?'✅ مرور آزاد: می‌توانید جلو و عقب بروید':'🔒 بار اول باید کامل و بدون جلو/عقب ببینید'}`};
    const persist=()=>{if(tch||!dirty)return;dirty=false;lastSave=Date.now();
      return saveP(i,{videos:{...(cur.pr[t.id]?.videos||{}),[k]:{t:Math.floor(maxT),d:Math.floor(dur),c:done}}},true)};
    flush.push(persist);
    v.onloadedmetadata=()=>{dur=v.duration;if(!done&&maxT>1&&maxT<dur-2){fix=true;last=maxT;v.currentTime=maxT}ui()};
    v.ontimeupdate=()=>{const ct=v.currentTime;if(!done&&ct>maxT+2){fix=true;v.currentTime=last;return}
      last=ct;if(ct>maxT){maxT=ct;dirty=true}ui();if(dirty&&Date.now()-lastSave>8000)persist()};
    v.onseeking=()=>{if(done||fix)return;if(Math.abs(v.currentTime-last)>1.2){fix=true;v.currentTime=last}};
    v.onseeked=()=>{fix=false};
    v.onplay=()=>pb.textContent='⏸';
    v.onpause=()=>{pb.textContent='▶';persist()};
    v.onended=()=>{pb.textContent='▶';if(!done&&maxT>=(v.duration||0)-3){done=true;r.disabled=false;dirty=true}persist();ui()};
    v.onerror=()=>{box.innerHTML=`<a class="btn bl" style="display:block;text-align:center;text-decoration:none" href="${esc(src)}" target=_blank rel=noopener>▶ باز کردن ویدیو</a>`};
    v.onclick=()=>v.paused?v.play():v.pause();
    r.oninput=()=>{if(done&&dur){fix=false;v.currentTime=r.value/1000*dur}};
    box.querySelector('.vc').onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
      if(a=='p')v.paused?v.play():v.pause();
      if(a=='s'){si=(si+1)%3;v.playbackRate=SP[si];b.textContent=fa(SP[si])+'×'}
      if(a=='f'){const w=box.querySelector('.vwrap');(w.requestFullscreen||w.webkitRequestFullscreen||(()=>{})).call(w)}};
    ui();
  });
}
function exHtml(t,i,k){
  const x=exs(t)[k],a=(cur.pr[t.id]?.answers||{})[k]||{};
  return `<div class=card id=ex${k}><h3>${x.type=='tick'?'☑️':'📝'} تمرین ${fa(k+1)} <span class=tag>${x.type=='tick'?'فقط تیک':'یادداشتی'}</span></h3><p>${esc(x.t)}</p>`+
  (T()?'':x.type=='tick'?`<button class="btn ${a.done?'':'or'}" onclick="tick(${i},${k})">${a.done?'✅ انجام شد (لغو)':'☐ انجام دادم'}</button>`:
  `<textarea id=ans${k} rows=3 placeholder="یادداشت شما">${esc(a.text||'')}</textarea><button class="btn or" onclick="note(${i},${k})">${a.done?'✅ ثبت شد (ویرایش)':'ثبت یادداشت'}</button>`)+`</div>`;
}
async function openTopic(i){
  push('topic',i);await leave();
  const t=cur.topics[i];sel={};
  A.innerHTML=hdr(`جلسه ${fa(i+1)}: ${esc(t.title)}`,'goBack()')+
  ((t.videos||[]).length?`<div class=card><h3>🎬 ویدیوهای جلسه</h3>${t.videos.map(vidBlock).join('')}</div>`:'')+
  exs(t).map((_,k)=>exHtml(t,i,k)).join('')+
  (t.quiz?.length?`<div class=card><h3>❓ کویز</h3>${t.quiz.map((q,k)=>`<p><b>${fa(k+1)}. ${esc(q.q)}</b></p>
  ${q.o.map((o,j)=>`<label class=opt id=o${k}_${j} onclick="${T()?'':`pick(${k},${j})`}">${esc(o)}</label>`).join('')}`).join('')}
  ${T()?'':`<button class=btn onclick="grade(${i})">ثبت پاسخ‌ها</button><p id=sc style="font-weight:900"></p>`}</div>`:'');
  mountPlayers(i);
}
function pick(k,j){sel[k]=j;document.querySelectorAll(`[id^=o${k}_]`).forEach(e=>e.classList.remove('on'));$(`#o${k}_${j}`).classList.add('on')}
async function saveP(i,patch,quiet){
  const t=cur.topics[i];cur.pr[t.id]={...(cur.pr[t.id]||{}),...patch};
  const{error}=await sb.from('progress').upsert({user_id:me.uid,topic_id:t.id,course_id:cur.id,updated_at:new Date().toISOString(),...patch},{onConflict:'user_id,topic_id'});
  if(error&&!quiet)alert('خطا: '+error.message);
}
async function setAns(i,k,val){
  const t=cur.topics[i],a={...(cur.pr[t.id]?.answers||{})};a[k]=val;
  await saveP(i,{answers:a,done:exs(t).every((_,j)=>a[j]?.done)});
  $('#ex'+k).outerHTML=exHtml(t,i,k);
}
function tick(i,k){const a=cur.pr[cur.topics[i].id]?.answers?.[k];setAns(i,k,{done:!a?.done,text:''})}
function note(i,k){const x=$('#ans'+k).value.trim();if(!x)return alert('یادداشت خالی است؛ چیزی بنویسید');setAns(i,k,{done:true,text:x})}
async function grade(i){
  const qz=cur.topics[i].quiz;let ok=0;
  qz.forEach((q,k)=>{if(sel[k]==q.a)ok++;$(`#o${k}_${q.a}`).classList.add('ok');if(sel[k]!=null&&sel[k]!=q.a)$(`#o${k}_${sel[k]}`).classList.add('no')});
  const p=Math.round(ok/qz.length*100);$('#sc').textContent=`نمره شما: ${fa(p)}٪ 🎉`;
  await saveP(i,{quiz_score:p});
}
function statsOf(ps){
  let tickT=0,tickD=0,noteT=0,noteD=0,vT=0,vS=0;
  cur.topics.forEach(t=>{const p=ps.find(x=>x.topic_id==t.id)||{};
    exs(t).forEach((x,k)=>{const d=!!p.answers?.[k]?.done;if(x.type=='tick'){tickT++;if(d)tickD++}else{noteT++;if(d)noteD++}});
    (t.videos||[]).forEach((v,k)=>{if(isEmb(v.u))return;vT++;vS+=vp(p.videos?.[k])});});
  const qs=ps.filter(p=>p.quiz_score!=null).map(p=>p.quiz_score);
  return{tickT,tickD,noteT,noteD,vp:vT?Math.round(vS/vT):null,qavg:qs.length?Math.round(qs.reduce((a,b)=>a+b,0)/qs.length):null,qn:qs.length};
}
const vp=s=>s?(s.c?100:(s.d?Math.min(100,Math.round(s.t/s.d*100)):0)):0;
const sumHtml=s=>`<p class=muted>🎬 ویدیو: ${s.vp==null?'—':'٪'+fa(s.vp)} &nbsp; ☑️ تیک: ${fa(s.tickD)}/${fa(s.tickT)} &nbsp; 📝 یادداشت: ${fa(s.noteD)}/${fa(s.noteT)}${s.noteT>s.noteD?' ⚠️':''} &nbsp; 🏆 کویز: ${s.qavg==null?'—':'٪'+fa(s.qavg)}</p>`;
async function monitor(){
  push('monitor');await leave();$('#nav').innerHTML='';
  const en=await sb.from('enrollments').select('user_id,blocked').eq('course_id',cur.id),ids=(en.data||[]).map(x=>x.user_id),bl=new Set((en.data||[]).filter(x=>x.blocked).map(x=>x.user_id));
  const[s,g]=ids.length?await Promise.all([sb.from('profiles').select('*').in('id',ids),sb.from('progress').select('*').eq('course_id',cur.id)]):[{data:[]},{data:[]}];
  mon={users:s.data||[],prog:g.data||[],bl};
  const act=mon.users.filter(u=>!bl.has(u.id)),out=mon.users.filter(u=>bl.has(u.id));
  const rows=act.map(u=>({u,st:statsOf(mon.prog.filter(p=>p.user_id==u.id))}));
  const rk=[...rows].sort((a,b)=>(b.st.qavg??-1)-(a.st.qavg??-1)||(b.st.tickD+b.st.noteD)-(a.st.tickD+a.st.noteD));
  A.innerHTML=hdr('مانیتورینگ: '+esc(cur.title),'goBack()')+
  `<div class=card><h3>👥 ${fa(rows.length)} شرکت‌کننده در این دوره</h3></div>`+
  (rows.length?`<div class=card><h3>🏆 رده‌بندی بهترین شاگردان</h3>${rk.map((r,j)=>`<div class=rank onclick="studentDetail('${r.u.id}')"><b>${['🥇','🥈','🥉'][j]||fa(j+1)}</b><img class=logo style="width:36px;height:36px;border-radius:50%;flex:none" ${imgSrc(r.u.avatar)}><div style="flex:1">${esc(r.u.full_name)}</div><span class=tag>${r.st.qavg==null?'بدون کویز':'٪'+fa(r.st.qavg)}</span></div>`).join('')}</div>`:'')+
  (rows.map(r=>`<div class="card tap" onclick="studentDetail('${r.u.id}')"><div class=row><img class=logo style="border-radius:50%;flex:none" ${imgSrc(r.u.avatar)}><div style="flex:4"><h3>${esc(r.u.full_name)}</h3><a class=muted href="tel:${esc(r.u.phone)}" onclick="event.stopPropagation()">${esc(r.u.phone)}</a></div></div>${sumHtml(r.st)}<span class=muted>برای دیدن جزئیات و یادداشت‌ها بزنید ›</span></div>`).join('')||'<div class=card>هنوز کسی با کد وارد این دوره نشده</div>')+
  (out.length?`<div class="card list"><div class=sech>حذف‌شده‌ها از دوره</div>${out.map(u=>`<div class=row2 style="opacity:.65" onclick="studentDetail('${u.id}')"><img class="ri av" ${imgSrc(u.avatar)}><div class=rt><b>${esc(u.full_name)}</b><small>دسترسی قطع شده</small></div>${ic('chev')}</div>`).join('')}</div>`:'');
}
async function kick(uid,block){
  if(block&&!confirm('این شاگرد از دوره حذف شود؟ دیگر به دوره دسترسی ندارد و با کد هم نمی‌تواند برگردد.'))return;
  const{error}=await sb.from('enrollments').update({blocked:block}).eq('course_id',cur.id).eq('user_id',uid);
  if(error)return alert('خطا: '+error.message);
  cs={n:'monitor',a:null,d:Math.max(1,(cs.d||2)-1)};history.replaceState(cs,'');monitor();
}
function studentDetail(uid){
  push('student',uid);
  const u=mon.users.find(x=>x.id==uid),ps=mon.prog.filter(p=>p.user_id==uid),st=statsOf(ps),isOut=mon.bl&&mon.bl.has(uid);
  A.innerHTML=hdr(esc(u.full_name),'goBack()')+`<div class=card><a class=muted href="tel:${esc(u.phone)}">${esc(u.phone)}</a>${sumHtml(st)}</div>`+
  (isOut?`<div class=card><p class=muted>دسترسی این شاگرد به دوره قطع شده است.</p><button class=btn onclick="kick('${uid}',false)">بازگرداندن به دوره</button></div>`:`<button class="btn red" onclick="kick('${uid}',true)">${ic('out')} حذف از دوره</button>`)+
  cur.topics.map((t,i)=>{const p=ps.find(x=>x.topic_id==t.id)||{};
    const vids=(t.videos||[]).map((v,k)=>{if(isEmb(v.u))return `<p class=muted>🎬 ${esc(v.t||v.k)}: قابل ردیابی نیست</p>`;const q=vp(p.videos?.[k]);
      return `<p>🎬 ${esc(v.t||v.k)} <span class=tag>${esc(v.k)}</span> ٪${fa(q)}${p.videos?.[k]?.c?' ✅':''}</p><div class=bar><i style="width:${q}%"></i></div>`}).join('');
    const ex=exs(t).map((x,k)=>{const a=p.answers?.[k];
      return x.type=='tick'?`<p>${a?.done?'✅':'⬜'} ${esc(x.t)}</p>`:`<p>📝 ${esc(x.t)}</p>${a?.done?`<div class=note>${esc(a.text)}</div>`:'<div class=miss>⚠️ بدون یادداشت</div>'}`}).join('');
    const qz=t.quiz?.length?`<p>${p.quiz_score!=null?'🏆 نمره کویز: ٪'+fa(p.quiz_score):'⬜ کویز انجام نشده'}</p>`:'';
    return `<div class=card><h3>جلسه ${fa(i+1)}: ${esc(t.title)}</h3>${vids}${ex}${qz}</div>`}).join('');
}

// ---- اعلان نصب ----
let dip=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function ib(){
  const el=$('#ib');if(!el)return;let hide=false;try{hide=Date.now()<+localStorage.ibx}catch(e){}
  el.innerHTML=(standalone()||hide)?'':`<div class=ibn><span>📲 «صعود» را روی گوشی نصب کنید</span><button class="btn sm or" onclick="doInstall()">نصب</button><button class=x onclick="ibClose()">✕</button></div>`;
}
function ibClose(){try{localStorage.ibx=Date.now()+864e5}catch(e){}ib()}
async function doInstall(){
  if(dip){dip.prompt();const r=await dip.userChoice;dip=null;if(r.outcome=='accepted')$('#ib').innerHTML='';return}
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  modal(`<h3>نصب اپلیکیشن</h3>${ios?`<p>در مرورگر <b>Safari</b> دکمهٔ اشتراک‌گذاری (مربع با فلش رو به بالا) را بزنید، سپس <b>Add to Home Screen</b> را انتخاب کنید.</p>`
   :`<p>در مرورگر <b>Chrome</b> منوی ⋮ (بالا) را باز کنید و <b>Install app</b> یا <b>Add to Home screen</b> را بزنید.</p><p class=muted>اگر این گزینه را ندیدید، سایت را با Chrome باز کنید.</p>`}<button class=btn onclick="this.closest('.modal').remove()">متوجه شدم</button>`);
}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;ib()});
addEventListener('appinstalled',()=>{dip=null;$('#ib').innerHTML=''});
ib();

// ---- عکس دریافتی از صفحهٔ آپلود جدا یا «اشتراک‌گذاری» ----
async function pendingImage(){
  try{
    let d=null;
    if(location.search.includes('shared')){
      history.replaceState(null,'',location.pathname);
      const c=await caches.open('shared'),r=await c.match('shared-image');
      if(r){const b=await r.blob();await c.delete('shared-image');
        d=await new Promise(res=>imgPick(b,256,res,null))}
    }
    if(!d&&localStorage.kelas_pending){d=localStorage.kelas_pending;localStorage.removeItem('kelas_pending')}
    if(!d)return;
        const m=modal(`<h3>این عکس برای کجا باشد؟</h3><div style="text-align:center"><img class=logo style="width:110px;height:110px;border-radius:30px" src="${d}"></div>
    <button class=btn id=sa>📷 عکس پروفایل من</button>${T()?courses.map(c=>`<button class="btn bl" data-c="${c.id}">لوگوی «${esc(c.title)}»</button>`).join(''):''}`);
    m.querySelector('#sa').onclick=async()=>{const{error}=await sb.from('profiles').update({avatar:d}).eq('id',me.uid);
      if(error)return alert('خطا: '+error.message);me.avatar=d;m.remove();home()};
    m.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{const{error}=await sb.from('courses').update({logo:d}).eq('id',b.dataset.c);
      if(error)return alert('خطا: '+error.message);m.remove();home()});
  }catch(e){}
}

addEventListener('scroll',()=>document.documentElement.style.setProperty('--sy',scrollY),{passive:true});
