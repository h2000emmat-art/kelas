const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const em=u=>u.trim().toLowerCase()+'@kelas.app';
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
let me=null,courses=[],mode='login',cur=null,sel={},logoData='',busy=false;
const T=()=>me.role=='teacher';
const exs=t=>t.exercises?.length?t.exercises:(t.exercise?[t.exercise]:[]);
const nDone=(t,p)=>exs(t).filter((_,k)=>p?.answers?.[k]?.done).length;

async function boot(){const{data:{session}}=await sb.auth.getSession();session?loadMe(session.user.id):authView()}
async function loadMe(uid){
  const{data}=await sb.from('profiles').select('*').eq('id',uid).single();
  me={uid,name:data?.full_name,phone:data?.phone,role:data?.role||'student',avatar:data?.avatar};home();
}
function logout(){sb.auth.signOut().then(()=>{me=null;authView()})}
boot();

function authView(){
  $('#nav').innerHTML='';
  A.innerHTML=`<img class="hero" src="hero.jpg"><div class="card">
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
  e.textContent='...';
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
function hdr(t,back){return `<div class=top>${back?`<button class="btn or sm" onclick="${back}">‹</button>`:`<img src="${me?.avatar||'logo.svg'}" onclick="profileForm()">`}<h2>${t}</h2>
${!back?`<button class="btn sm" onclick="logout()">خروج</button>`:''}</div>`}
async function load(){
  const[c,t]=await Promise.all([sb.from('courses').select('*').order('created_at',{ascending:false}),sb.from('topics').select('*').order('position')]);
  courses=(c.data||[]).map(x=>({...x,topics:(t.data||[]).filter(y=>y.course_id==x.id)}));
}
async function home(){
  await load();$('#nav').innerHTML='';
  A.innerHTML=hdr(`سلام ${esc(me.name||'استاد')} 👋`)+
  (T()?`<button class="btn or" onclick="courseForm()">＋ دوره جدید</button>`:`<button class="btn or" onclick="joinForm()">🔑 ورود به دوره با کد</button>`)+
  `<button class="btn bl" onclick="profileForm()">📷 عکس پروفایل من</button>`+
  (courses.map(c=>`<div class="card tap row" onclick="openCourse('${c.id}')">
   <img class=logo src="${c.logo||'logo.svg'}"><div style="flex:3"><h3>${esc(c.title)}</h3>
   <span class=tag>${fa(c.topics.length)} جلسه</span> ${T()?`<span class=tag dir=ltr>🔑 ${esc(c.code)}</span>`:''}</div>
   ${T()?`<button class="btn sm or" style="flex:none" onclick="event.stopPropagation();courseForm('${c.id}')">✎</button>`:''}</div>`).join('')||`<div class=card>${T()?'هنوز دوره‌ای نساخته‌اید':'هنوز وارد دوره‌ای نشده‌اید. کد دوره را از مدرس بگیرید و دکمهٔ بالا را بزنید.'}</div>`);
}
function imgPick(f,size,cb,st){
  const say=t=>{if(st)st.textContent=t};busy=true;say('⏳ در حال پردازش تصویر...');
  const r=new FileReader();
  r.onerror=()=>{busy=false;say('❌ فایل خوانده نشد')};
  r.onload=()=>{const i=new Image();
    i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),s=Math.min(i.width,i.height);
      x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,size,size);cb(c.toDataURL('image/jpeg',.8));say('✅ تصویر آماده است؛ حالا ذخیره را بزنید')}catch(e){say('❌ '+e.message)}busy=false};
    i.onerror=()=>{busy=false;say('❌ این فرمت پشتیبانی نمی‌شود؛ JPG یا PNG انتخاب کنید')};
    i.src=r.result};
  r.readAsDataURL(f);
}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}</div>`;
  m.onclick=e=>e.target==m&&m.remove();document.body.appendChild(m);return m}
function profileForm(){
  let data=null;busy=false;
  const m=modal(`<h3>عکس پروفایل</h3><div style="text-align:center"><img id=pp class=logo style="width:110px;height:110px;border-radius:30px" src="${me.avatar||'logo.svg'}"></div>
  <p class=muted style="text-align:center">${esc(me.name)}</p><input type=file id=pf accept="image/*"><p id=st class=muted></p><button class=btn id=ps>ذخیره</button>`);
  m.querySelector('#pf').onchange=e=>{const f=e.target.files[0];f&&imgPick(f,256,d=>{data=d;m.querySelector('#pp').src=d},m.querySelector('#st'))};
  m.querySelector('#ps').onclick=async()=>{if(busy)return;if(!data)return m.remove();
    const{error}=await sb.from('profiles').update({avatar:data}).eq('id',me.uid);
    if(error)return alert('خطا: '+error.message);me.avatar=data;m.remove();home()};
}
function joinForm(){
  const m=modal(`<h3>ورود به دوره</h3><p class=muted>کد اختصاصی دوره را که مدرس به شما داده وارد کنید.</p>
  <input id=jc dir=ltr placeholder="مثلاً A1B2C3" autocapitalize=characters><button class=btn id=jb>ورود</button><p id=je class=muted></p>`);
  m.querySelector('#jb').onclick=async()=>{const c=m.querySelector('#jc').value.trim();if(!c)return;
    const{error}=await sb.rpc('join_course',{p_code:c});
    if(error)return m.querySelector('#je').textContent=/invalid/i.test(error.message)?'کد معتبر نیست':error.message;
    m.remove();home()};
}
function courseForm(id){
  const c=id?courses.find(x=>x.id==id):null;logoData=c?.logo||'';busy=false;
  const m=modal(`<h3>${c?'ویرایش دوره':'دوره جدید'}</h3><input id=ct placeholder="نام دوره" value="${esc(c?.title||'')}">
  <div style="text-align:center"><img id=lp class=logo style="width:90px;height:90px" src="${logoData||'logo.svg'}"></div>
  <label class=muted>لوگوی دوره</label><input type=file id=cl accept="image/*"><p id=st class=muted></p>
  <button class=btn id=cs>${c?'ذخیره تغییرات':'ساخت دوره و کد ورود'}</button>${c?'<button class="btn or" id=cd>🗑 حذف دوره</button>':''}`);
  m.querySelector('#cl').onchange=e=>{const f=e.target.files[0];f&&imgPick(f,256,d=>{logoData=d;m.querySelector('#lp').src=d},m.querySelector('#st'))};
  m.querySelector('#cs').onclick=async()=>{if(busy)return;const t=m.querySelector('#ct').value.trim();if(!t)return;
    const p={title:t,logo:logoData||null};
    const{error}=await(c?sb.from('courses').update(p).eq('id',c.id):sb.from('courses').insert(p));
    if(error)return alert('خطا: '+error.message);m.remove();home()};
  if(c)m.querySelector('#cd').onclick=async()=>{if(!confirm('این دوره با همهٔ جلسه‌ها و اطلاعات شاگردان حذف شود؟'))return;
    const{error}=await sb.from('courses').delete().eq('id',c.id);if(error)return alert('خطا: '+error.message);m.remove();home()};
}
function copyCode(){navigator.clipboard.writeText(cur.code).then(()=>alert('کد کپی شد: '+cur.code),()=>alert('کد دوره: '+cur.code))}
async function openCourse(id){
  cur=courses.find(c=>c.id==id);const ts=cur.topics,pr={};
  if(!T()){const{data}=await sb.from('progress').select('*').eq('user_id',me.uid).eq('course_id',id);(data||[]).forEach(p=>pr[p.topic_id]=p)}
  cur.pr=pr;
  let ti=null;if(!T()&&cur.owner){const r=await sb.rpc('teacher_info',{u:cur.owner});ti=r.data?.[0]}
  $('#nav').innerHTML=T()?`<div class=nav><div><button class="btn bl" onclick="monitor()">📊 مانیتورینگ</button><button class=btn onclick="topicForm()">＋ جلسه</button></div></div>`:'';
  A.innerHTML=hdr(esc(cur.title),'home()')+
  (T()?`<div class="card row"><div><span class=muted>کد ورود شاگردان به این دوره</span><div class=code>${esc(cur.code)}</div></div><button class="btn sm or" style="flex:none" onclick="copyCode()">کپی</button></div>`:
  ti?`<div class="card row"><img class=logo style="border-radius:50%" src="${ti.avatar||'logo.svg'}"><div style="flex:3"><span class=muted>مدرس</span><h3>${esc(ti.full_name)}</h3></div></div>`:'')+
  ts.map((t,i)=>{const p=pr[t.id]||{},tot=exs(t).length,d=nDone(t,p);return `<div class="card tap row" onclick="openTopic(${i})">
  <div style="flex:none;width:46px;height:46px;border-radius:15px;background:var(--pur);color:#fff;display:grid;place-items:center;font-weight:900;box-shadow:0 5px 0 #4443c9">${fa(i+1)}</div>
  <div style="flex:4"><h3>${esc(t.title)}</h3>${!T()?`${tot?`<span class=tag>${d==tot?'✅':'⏳'} تمرین ${fa(d)}/${fa(tot)}</span> `:''}<span class=tag>${p.quiz_score!=null?'🏆 '+fa(p.quiz_score)+'٪':(t.quiz?.length?'❓ کویز':'')}</span>${(t.videos||[]).length?' <span class=tag>🎬</span>':''}`:''}</div>
  ${T()?`<button class="btn sm or" style="flex:none" onclick="event.stopPropagation();topicForm(${i})">✎</button>`:''}</div>`}).join('')||'<div class=card>هنوز جلسه‌ای اضافه نشده</div>';
}
function topicForm(i){
  const t=i!=null?cur.topics[i]:{title:'',exercises:[],quiz:[],videos:[]};
  const rm='<button type=button class="btn sm or" onclick="this.parentNode.remove()">✕ حذف</button>';
  const xh=(x='')=>`<div class=q><textarea class=xe rows=2 placeholder="متن تمرین">${esc(x)}</textarea>${rm}</div>`;
  const vh=(v={t:'',u:'',k:'خلاصه'})=>`<div class=q><input class=vt placeholder="عنوان ویدیو" value="${esc(v.t)}"><input class=vu dir=ltr placeholder="لینک مستقیم ویدیو" value="${esc(v.u)}"><select class=vk>${['خلاصه','تکمیلی','کامل'].map(k=>`<option ${v.k==k?'selected':''}>${k}</option>`).join('')}</select>${rm}</div>`;
  const qh=(q={q:'',o:['','','',''],a:0})=>{const g='r'+Math.random().toString(36).slice(2);
   return `<div class=q><input class=qq placeholder="سؤال" value="${esc(q.q)}">
  ${q.o.map((o,k)=>`<div class=row><input type=radio name=${g} class=ra ${q.a==k?'checked':''} style="flex:none;width:24px"><input class=qo placeholder="گزینه ${fa(k+1)}" value="${esc(o)}"></div>`).join('')}${rm}</div>`};
  const m=modal(`<h3>${i!=null?'ویرایش':'افزودن'} جلسه</h3><input id=tt placeholder="موضوع جلسه" value="${esc(t.title)}">
  <h3>🎬 ویدیوها</h3><div id=vs>${(t.videos||[]).map(vh).join('')}</div><button class="btn bl" id=av>＋ ویدیو</button>
  <h3>📝 تمرین‌ها</h3><div id=xs>${exs(t).map(xh).join('')}</div><button class="btn bl" id=ax>＋ تمرین</button>
  <h3>❓ کویز <span class=muted>(گزینهٔ درست را علامت بزنید)</span></h3><div id=qs>${(t.quiz||[]).map(qh).join('')}</div>
  <button class="btn bl" id=aq>＋ سؤال</button><button class=btn id=sv>ذخیره</button>
  ${i!=null?'<button class="btn or" id=dl>حذف جلسه</button>':''}`);
  m.querySelector('#av').onclick=()=>m.querySelector('#vs').insertAdjacentHTML('beforeend',vh());
  m.querySelector('#ax').onclick=()=>m.querySelector('#xs').insertAdjacentHTML('beforeend',xh());
  m.querySelector('#aq').onclick=()=>m.querySelector('#qs').insertAdjacentHTML('beforeend',qh());
  const done=async r=>{if(r.error)return alert('خطا: '+r.error.message);m.remove();await home();openCourse(cur.id)};
  m.querySelector('#sv').onclick=()=>{
    const quiz=[...m.querySelectorAll('#qs .q')].map(q=>{const r=[...q.querySelectorAll('.ra')];
      return{q:q.querySelector('.qq').value.trim(),o:[...q.querySelectorAll('.qo')].map(x=>x.value.trim()),a:Math.max(0,r.findIndex(x=>x.checked))}}).filter(q=>q.q);
    const videos=[...m.querySelectorAll('#vs .q')].map(q=>({t:q.querySelector('.vt').value.trim(),u:q.querySelector('.vu').value.trim(),k:q.querySelector('.vk').value})).filter(v=>v.u);
    const exercises=[...m.querySelectorAll('#xs .xe')].map(x=>x.value.trim()).filter(Boolean);
    const n={title:m.querySelector('#tt').value.trim(),exercises,quiz,videos};
    if(!n.title)return;
    (i!=null?sb.from('topics').update(n).eq('id',t.id):sb.from('topics').insert({...n,course_id:cur.id,position:cur.topics.length})).then(done)};
  if(i!=null)m.querySelector('#dl').onclick=()=>confirm('حذف شود؟')&&sb.from('topics').delete().eq('id',t.id).then(done);
}
function vidHtml(v){
  const u=(v.u||'').trim();if(!/^https?:\/\//i.test(u))return '';
  const yt=u.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/),ap=u.match(/aparat\.com\/v\/(\w+)/);let b;
  if(/\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(u))b=`<video class=vid controls controlsList="nodownload noplaybackrate" disablePictureInPicture disableRemotePlayback playsinline preload=metadata oncontextmenu="return false" src="${esc(u)}"></video>`;
  else if(yt)b=`<iframe class=vid src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe>`;
  else if(ap)b=`<iframe class=vid src="https://www.aparat.com/video/video/embed/videohash/${ap[1]}/vt/frame" allowfullscreen></iframe>`;
  else b=`<a class="btn bl" style="display:block;text-align:center;text-decoration:none" href="${esc(u)}" target=_blank rel=noopener>▶ مشاهده ویدیو</a>`;
  return `<p><span class=tag>${esc(v.k)}</span> <b>${esc(v.t)}</b></p>${b}`;
}
function openTopic(i){
  const t=cur.topics[i],p=cur.pr[t.id]||{},a=p.answers||{};sel={};
  A.innerHTML=hdr(`جلسه ${fa(i+1)}: ${esc(t.title)}`,`openCourse('${cur.id}')`)+
  ((t.videos||[]).length?`<div class=card><h3>🎬 ویدیوهای جلسه</h3>${t.videos.map(vidHtml).join('')}</div>`:'')+
  exs(t).map((x,k)=>`<div class=card><h3>📝 تمرین ${fa(k+1)}</h3><p>${esc(x)}</p>
  ${T()?'':`<textarea id=ans${k} rows=3 placeholder="پاسخ شما">${esc(a[k]?.text||'')}</textarea>
  <button class="btn or" onclick="doneEx(${i},${k})">${a[k]?.done?'✅ انجام شد (ویرایش)':'تمرین را انجام دادم'}</button>`}</div>`).join('')+
  (t.quiz?.length?`<div class=card><h3>❓ کویز</h3>${t.quiz.map((q,k)=>`<p><b>${fa(k+1)}. ${esc(q.q)}</b></p>
  ${q.o.map((o,j)=>`<label class=opt id=o${k}_${j} onclick="${T()?'':`pick(${k},${j})`}">${esc(o)}</label>`).join('')}`).join('')}
  ${T()?'':`<button class=btn onclick="grade(${i})">ثبت پاسخ‌ها</button><p id=sc style="font-weight:900"></p>`}</div>`:'');
}
function pick(k,j){sel[k]=j;document.querySelectorAll(`[id^=o${k}_]`).forEach(e=>e.classList.remove('on'));$(`#o${k}_${j}`).classList.add('on')}
async function saveP(i,patch){
  const t=cur.topics[i];
  const{error}=await sb.from('progress').upsert({user_id:me.uid,topic_id:t.id,course_id:cur.id,updated_at:new Date().toISOString(),...patch},{onConflict:'user_id,topic_id'});
  if(error)alert('خطا: '+error.message);else cur.pr[t.id]={...(cur.pr[t.id]||{}),...patch};
}
async function doneEx(i,k){
  const t=cur.topics[i],a={...(cur.pr[t.id]?.answers||{})};
  a[k]={done:true,text:$('#ans'+k).value};
  await saveP(i,{answers:a,done:exs(t).every((_,j)=>a[j]?.done)});openTopic(i);
}
async function grade(i){
  const qz=cur.topics[i].quiz;let ok=0;
  qz.forEach((q,k)=>{if(sel[k]==q.a)ok++;$(`#o${k}_${q.a}`).classList.add('ok');if(sel[k]!=null&&sel[k]!=q.a)$(`#o${k}_${sel[k]}`).classList.add('no')});
  const p=Math.round(ok/qz.length*100);$('#sc').textContent=`نمره شما: ${fa(p)}٪ 🎉`;
  await saveP(i,{quiz_score:p});
}
async function monitor(){
  const total=cur.topics.reduce((s,t)=>s+exs(t).length,0)||1;
  const en=await sb.from('enrollments').select('user_id').eq('course_id',cur.id),ids=(en.data||[]).map(x=>x.user_id);
  const[s,g]=ids.length?await Promise.all([sb.from('profiles').select('*').in('id',ids),sb.from('progress').select('*').eq('course_id',cur.id)]):[{data:[]},{data:[]}];
  A.innerHTML=hdr('مانیتورینگ: '+esc(cur.title),`openCourse('${cur.id}')`)+
  ((s.data||[]).map(u=>{const ps=(g.data||[]).filter(p=>p.user_id==u.id),
   done=cur.topics.reduce((s,t)=>s+nDone(t,ps.find(p=>p.topic_id==t.id)),0),
   qs=ps.filter(p=>p.quiz_score!=null).map(p=>p.quiz_score),avg=qs.length?Math.round(qs.reduce((a,b)=>a+b,0)/qs.length):0;
   return `<div class="card"><div class=row><img class=logo style="border-radius:50%;flex:none" src="${u.avatar||'logo.svg'}"><div style="flex:4"><h3>${esc(u.full_name)}</h3><a class=muted href="tel:${esc(u.phone)}">${esc(u.phone)}</a></div></div>
   <p class=muted>تمرین‌ها: ${fa(done)} از ${fa(total)}</p><div class=bar><i style="width:${Math.min(100,done/total*100)}%"></i></div>
   <p class=muted>میانگین کویز: ${fa(avg)}٪ (${fa(qs.length)} کویز)</p></div>`}).join('')||'<div class=card>هنوز کسی با کد وارد این دوره نشده</div>');
}
