const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const em=u=>u.trim().toLowerCase()+'@kelas.app';
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
let me=null,courses=[],mode='login',cur=null,sel={},flush=[],mon=null,cnt={};
const T=()=>me.role=='teacher';
const exs=t=>(t.exercises?.length?t.exercises:(t.exercise?[t.exercise]:[])).map(x=>typeof x=='string'?{t:x,type:'note'}:x);
const isEmb=u=>/youtube\.com|youtu\.be|aparat\.com/i.test(u||'');
const okUrl=u=>!u||/^https?:\/\//i.test(u);
const imgSrc=u=>`src="${esc(u||'logo.svg')}" onerror="this.onerror=null;this.src='logo.svg'"`;
async function leave(){const p=flush.map(f=>{try{return f()}catch(e){}});flush=[];await Promise.all(p)}

async function boot(){const{data:{session}}=await sb.auth.getSession();session?loadMe(session.user.id):authView()}
async function loadMe(uid){
  const{data}=await sb.from('profiles').select('*').eq('id',uid).single();
  me={uid,name:data?.full_name,phone:data?.phone,role:data?.role||'student',avatar:data?.avatar};await home();pendingImage();
}
async function logout(){await leave();await sb.auth.signOut();me=null;authView()}
boot();

function authView(){
  $('#nav').innerHTML='';
  A.innerHTML=`<img class="hero" src="hero.svg"><div class="card">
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
function hdr(t,back){return back?`<button class=back onclick="${back}">→ بازگشت</button><div class=top><h2>${t}</h2></div>`:
  `<div class=top><img ${imgSrc(T()?me.avatar:null)} ${T()?'onclick="profileForm()"':''}><h2>${t}</h2><button class="btn sm" onclick="logout()">خروج</button></div>`}
async function load(){
  const[c,t]=await Promise.all([sb.from('courses').select('*').order('created_at',{ascending:false}),sb.from('topics').select('*').order('position')]);
  courses=(c.data||[]).map(x=>({...x,topics:(t.data||[]).filter(y=>y.course_id==x.id)}));
  cnt={};if(T()){const e=await sb.from('enrollments').select('course_id');(e.data||[]).forEach(x=>cnt[x.course_id]=(cnt[x.course_id]||0)+1)}
}
async function home(){
  await leave();await load();$('#nav').innerHTML='';
  A.innerHTML=hdr(`سلام ${esc(me.name||'استاد')} 👋`)+
  (T()?`<button class="btn or" onclick="courseForm()">＋ دوره جدید</button><button class="btn bl" onclick="profileForm()">📷 عکس پروفایل من (لینک)</button>`:`<button class="btn or" onclick="joinForm()">🔑 ورود به دوره با کد</button>`)+
  (courses.map(c=>`<div class="card tap row" onclick="openCourse('${c.id}')">
   <img class=logo ${imgSrc(c.logo)}><div style="flex:3"><h3>${esc(c.title)}</h3>
   <span class=tag>${fa(c.topics.length)} جلسه</span> ${T()?`<span class=tag>👥 ${fa(cnt[c.id]||0)} نفر</span> <span class=tag dir=ltr>🔑 ${esc(c.code)}</span>`:''}</div>
   ${T()?`<button class="btn sm or" style="flex:none" onclick="event.stopPropagation();courseForm('${c.id}')">✎</button>`:''}</div>`).join('')||`<div class=card>${T()?'هنوز دوره‌ای نساخته‌اید':'هنوز وارد دوره‌ای نشده‌اید. کد دوره را از مدرس بگیرید و دکمهٔ بالا را بزنید.'}</div>`);
}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}</div>`;
  m.onclick=e=>e.target==m&&m.remove();document.body.appendChild(m);return m}
let busy=false;
function imgBox(){return `<div class=row style="margin:6px 0"><button type=button class="btn bl sm" data-pick=g>🖼 گالری</button><button type=button class="btn bl sm" data-pick=f>📁 فایل‌ها</button><button type=button class="btn bl sm" data-pick=c>📷 دوربین</button></div>
<p class=muted style="margin:4px 0">اگر دکمه‌های بالا پنجره باز نکردند، یکی از این سه راه:</p>
<div class=row style="margin:6px 0"><button type=button class="btn or sm" data-act=cam>🎥 دوربین داخل اپ</button><button type=button class="btn or sm" data-act=mk>🎨 ساخت لوگو</button><button type=button class="btn or sm" data-act=gh>🐙 گیت‌هاب</button></div>
<div class=row style="margin:6px 0"><button type=button class="btn or sm" data-act=pg>📄 صفحهٔ آپلود جدا (پیشنهادی)</button></div>
<input type=file data-in=g accept="image/*" class=hid><input type=file data-in=f class=hid><input type=file data-in=c accept="image/*" capture=environment class=hid><p id=st class=muted></p>`}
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
  m.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>m.querySelector(`[data-in=${b.dataset.pick}]`).click());
  m.querySelectorAll('[data-in]').forEach(i=>i.onchange=e=>{const f=e.target.files[0];if(f)imgPick(f,256,cb,st)});
  const done=d=>{cb(d);st.textContent='✅ تصویر آماده است؛ ذخیره را بزنید'};
  m.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>(b.dataset.act=='pg'?()=>{location.href='upload.html'}:({cam:camSheet,mk:logoMaker,gh:ghSheet})[b.dataset.act])(done));
}
function camSheet(cb){
  let stream=null,face='user';
  const m2=modal(`<h3>دوربین</h3><video id=cv playsinline autoplay muted style="width:100%;border-radius:18px;background:#000"></video><p id=ce class=muted></p>
  <button class=btn id=cx>📸 عکس بگیر</button><button class="btn bl" id=cf>🔄 تعویض دوربین</button>`);
  const stop=()=>stream&&stream.getTracks().forEach(t=>t.stop()),close=()=>{stop();m2.remove()};
  m2.onclick=e=>e.target==m2&&close();
  const start=async()=>{try{stop();stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:face},audio:false});m2.querySelector('#cv').srcObject=stream;m2.querySelector('#ce').textContent=''}
    catch(e){m2.querySelector('#ce').textContent='❌ دوربین باز نشد ('+(e.name||'')+'). در تنظیمات Chrome برای این سایت اجازهٔ دوربین را بدهید.'}};
  m2.querySelector('#cf').onclick=()=>{face=face=='user'?'environment':'user';start()};
  m2.querySelector('#cx').onclick=()=>{const v=m2.querySelector('#cv');if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=c.height=256;
    const q=Math.min(v.videoWidth,v.videoHeight);c.getContext('2d').drawImage(v,(v.videoWidth-q)/2,(v.videoHeight-q)/2,q,q,0,0,256,256);cb(c.toDataURL('image/jpeg',.82));close()};
  start();
}
function logoMaker(cb){
  let col='#3F6FE0';const cols=['#3F6FE0','#6564FF','#FFB52E','#1fa971','#e0556a','#2a4fb8'];
  const m2=modal(`<h3>ساخت لوگو</h3><div style="text-align:center"><canvas id=lc width=256 height=256 style="width:140px;height:140px;border-radius:30px"></canvas></div>
  <input id=lt placeholder="حرف یا ایموجی (حداکثر ۳)" maxlength=6 value="ک"><div class=row style="margin:8px 0">${cols.map(c=>`<button type=button data-c="${c}" style="flex:none;width:38px;height:38px;border-radius:50%;border:3px solid #fff;background:${c};box-shadow:0 3px 8px rgba(0,0,0,.3)"></button>`).join('')}</div>
  <button class=btn id=lu>استفاده از این لوگو</button>`);
  const cv=m2.querySelector('#lc'),x=cv.getContext('2d'),inp=m2.querySelector('#lt');
  const draw=async()=>{try{await document.fonts.load('900 100px C')}catch(e){}
    x.fillStyle=col;x.fillRect(0,0,256,256);const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,256,256);
    const t=inp.value.trim()||'ک';x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font=`900 ${[...t].length>2?78:108}px C,sans-serif`;x.fillText(t,128,136)};
  inp.oninput=draw;m2.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{col=b.dataset.c;draw()});
  m2.querySelector('#lu').onclick=()=>{cb(cv.toDataURL('image/jpeg',.85));m2.remove()};draw();
}
function ghSheet(cb){
  const owner=location.hostname.split('.')[0],repo=location.pathname.split('/')[1]||'',base=location.origin+(repo?'/'+repo:'')+'/';
  const m2=modal(`<h3>آپلود عکس با گیت‌هاب</h3><ol><li>دکمهٔ زیر را بزنید تا صفحهٔ آپلود گیت‌هاب باز شود.</li><li>عکس را انتخاب کنید و <b>Commit changes</b> را بزنید.</li><li>نام دقیق فایل (مثل <span dir=ltr>me.jpg</span>) را اینجا بنویسید و برگردید.</li></ol>
  <a class="btn bl" style="display:block;text-align:center;text-decoration:none" href="https://github.com/${owner}/${repo}/upload/main">باز کردن صفحهٔ آپلود گیت‌هاب</a>
  <p class=muted dir=ltr style="word-break:break-all">https://github.com/${owner}/${repo}/upload/main</p><button class="btn or" id=gc>کپی لینک (و باز کردن دستی در مرورگر)</button>
  <input id=gn dir=ltr placeholder="me.jpg"><button class=btn id=gu>ثبت لینک</button><p class=muted>۱ تا ۲ دقیقه بعد از آپلود، عکس نمایش داده می‌شود.</p>`);
  m2.querySelector('#gc').onclick=()=>navigator.clipboard.writeText(`https://github.com/${owner}/${repo}/upload/main`).then(()=>alert('لینک کپی شد'),()=>alert('کپی نشد؛ لینک را دستی بنویسید'));
  m2.querySelector('#gu').onclick=()=>{const n=m2.querySelector('#gn').value.trim();if(!n)return;cb(base+encodeURIComponent(n));m2.remove()};
}
function profileForm(){
  let data=null;busy=false;
  const m=modal(`<h3>عکس پروفایل مدرس</h3><div style="text-align:center"><img id=pp class=logo style="width:110px;height:110px;border-radius:30px" ${imgSrc(me.avatar)}></div>
  ${imgBox()}<p class=muted>یا لینک عکس را بنویسید:</p><input id=pu dir=ltr placeholder="https://..." value="${esc(/^https?:/.test(me.avatar||'')?me.avatar:'')}"><button class=btn id=ps>ذخیره</button>`);
  const pu=m.querySelector('#pu');
  wireImg(m,d=>{data=d;m.querySelector('#pp').src=d});
  pu.oninput=()=>{data=null;m.querySelector('#pp').src=pu.value.trim()||'logo.svg'};
  m.querySelector('#ps').onclick=async()=>{if(busy)return;const v=data||pu.value.trim();if(!data&&!okUrl(v))return alert('لینک باید با https:// شروع شود');
    const{error}=await sb.from('profiles').update({avatar:v||null}).eq('id',me.uid);
    if(error)return alert('خطا: '+error.message);me.avatar=v||null;m.remove();home()};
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
  const c=id?courses.find(x=>x.id==id):null;let data=null;busy=false;
  const m=modal(`<h3>${c?'ویرایش دوره':'دوره جدید'}</h3><input id=ct placeholder="نام دوره" value="${esc(c?.title||'')}">
  <div style="text-align:center"><img id=lp class=logo style="width:90px;height:90px" ${imgSrc(c?.logo)}></div>
  ${imgBox()}<p class=muted>یا لینک لوگو را بنویسید:</p><input id=cl dir=ltr placeholder="https://..." value="${esc(/^https?:/.test(c?.logo||'')?c.logo:'')}">
  <button class=btn id=cs>${c?'ذخیره تغییرات':'ساخت دوره و کد ورود'}</button>${c?'<button class="btn or" id=cd>🗑 حذف دوره</button>':''}`);
  const cl=m.querySelector('#cl');
  wireImg(m,d=>{data=d;m.querySelector('#lp').src=d});
  cl.oninput=()=>{data=null;m.querySelector('#lp').src=cl.value.trim()||'logo.svg'};
  m.querySelector('#cs').onclick=async()=>{if(busy)return;const t=m.querySelector('#ct').value.trim();if(!t)return;
    const l=data||cl.value.trim()||(c&&!cl.value.trim()&&!data?c.logo:'');
    if(!data&&cl.value.trim()&&!okUrl(l))return alert('لینک باید با https:// شروع شود');
    const p={title:t,logo:l||null};
    const{error}=await(c?sb.from('courses').update(p).eq('id',c.id):sb.from('courses').insert(p));
    if(error)return alert('خطا: '+error.message);m.remove();home()};
  if(c)m.querySelector('#cd').onclick=async()=>{if(!confirm('این دوره با همهٔ جلسه‌ها و اطلاعات شاگردان حذف شود؟'))return;
    const{error}=await sb.from('courses').delete().eq('id',c.id);if(error)return alert('خطا: '+error.message);m.remove();home()};
}
function copyCode(){navigator.clipboard.writeText(cur.code).then(()=>alert('کد کپی شد: '+cur.code),()=>alert('کد دوره: '+cur.code))}
async function openCourse(id){
  await leave();
  cur=courses.find(c=>c.id==id);const ts=cur.topics,pr={};let ti=null,n=0;
  if(!T()){const{data}=await sb.from('progress').select('*').eq('user_id',me.uid).eq('course_id',id);(data||[]).forEach(p=>pr[p.topic_id]=p);
    if(cur.owner){const r=await sb.rpc('teacher_info',{u:cur.owner});ti=r.data?.[0]}}
  else{const r=await sb.from('enrollments').select('*',{count:'exact',head:true}).eq('course_id',id);n=r.count||0}
  cur.pr=pr;
  $('#nav').innerHTML=T()?`<div class=nav><div><button class="btn bl" onclick="monitor()">📊 مانیتورینگ</button><button class=btn onclick="topicForm()">＋ جلسه</button></div></div>`:'';
  A.innerHTML=hdr(esc(cur.title),'home()')+
  (T()?`<div class="card row"><div><span class=muted>کد ورود شاگردان</span><div class=code>${esc(cur.code)}</div><span class=tag>👥 ${fa(n)} شرکت‌کننده</span></div><button class="btn sm or" style="flex:none" onclick="copyCode()">کپی</button></div>`:
  ti?`<div class="card row"><img class=logo style="border-radius:50%" ${imgSrc(ti.avatar)}><div style="flex:3"><span class=muted>مدرس</span><h3>${esc(ti.full_name)}</h3></div></div>`:'')+
  (ts.map((t,i)=>{const p=pr[t.id]||{},tot=exs(t).length,d=nDone(t,p);return `<div class="card tap row" onclick="openTopic(${i})">
  <div style="flex:none;width:46px;height:46px;border-radius:15px;background:var(--pur);color:#fff;display:grid;place-items:center;font-weight:900;box-shadow:0 5px 0 #4443c9">${fa(i+1)}</div>
  <div style="flex:4"><h3>${esc(t.title)}</h3>${!T()?`${tot?`<span class=tag>${d==tot?'✅':'⏳'} تمرین ${fa(d)}/${fa(tot)}</span> `:''}<span class=tag>${p.quiz_score!=null?'🏆 '+fa(p.quiz_score)+'٪':(t.quiz?.length?'❓ کویز':'')}</span>${(t.videos||[]).length?' <span class=tag>🎬</span>':''}`:''}</div>
  ${T()?`<button class="btn sm or" style="flex:none" onclick="event.stopPropagation();topicForm(${i})">✎</button>`:''}</div>`}).join('')||'<div class=card>هنوز جلسه‌ای اضافه نشده</div>');
}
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
  await leave();
  const t=cur.topics[i];sel={};
  A.innerHTML=hdr(`جلسه ${fa(i+1)}: ${esc(t.title)}`,`openCourse('${cur.id}')`)+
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
  await leave();$('#nav').innerHTML='';
  const en=await sb.from('enrollments').select('user_id').eq('course_id',cur.id),ids=(en.data||[]).map(x=>x.user_id);
  const[s,g]=ids.length?await Promise.all([sb.from('profiles').select('*').in('id',ids),sb.from('progress').select('*').eq('course_id',cur.id)]):[{data:[]},{data:[]}];
  mon={users:s.data||[],prog:g.data||[]};
  const rows=mon.users.map(u=>({u,st:statsOf(mon.prog.filter(p=>p.user_id==u.id))}));
  const rk=[...rows].sort((a,b)=>(b.st.qavg??-1)-(a.st.qavg??-1)||(b.st.tickD+b.st.noteD)-(a.st.tickD+a.st.noteD));
  A.innerHTML=hdr('مانیتورینگ: '+esc(cur.title),`openCourse('${cur.id}')`)+
  `<div class=card><h3>👥 ${fa(rows.length)} شرکت‌کننده در این دوره</h3></div>`+
  (rows.length?`<div class=card><h3>🏆 رده‌بندی بهترین شاگردان</h3>${rk.map((r,j)=>`<div class=rank onclick="studentDetail('${r.u.id}')"><b>${['🥇','🥈','🥉'][j]||fa(j+1)}</b><div style="flex:1">${esc(r.u.full_name)}</div><span class=tag>${r.st.qavg==null?'بدون کویز':'٪'+fa(r.st.qavg)}</span></div>`).join('')}</div>`:'')+
  (rows.map(r=>`<div class="card tap" onclick="studentDetail('${r.u.id}')"><h3>${esc(r.u.full_name)}</h3><a class=muted href="tel:${esc(r.u.phone)}" onclick="event.stopPropagation()">${esc(r.u.phone)}</a>${sumHtml(r.st)}<span class=muted>برای دیدن جزئیات و یادداشت‌ها بزنید ›</span></div>`).join('')||'<div class=card>هنوز کسی با کد وارد این دوره نشده</div>');
}
function studentDetail(uid){
  const u=mon.users.find(x=>x.id==uid),ps=mon.prog.filter(p=>p.user_id==uid),st=statsOf(ps);
  A.innerHTML=hdr(esc(u.full_name),'monitor()')+`<div class=card><a class=muted href="tel:${esc(u.phone)}">${esc(u.phone)}</a>${sumHtml(st)}</div>`+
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
  el.innerHTML=(standalone()||hide)?'':`<div class=ibn><span>📲 «کلاس من» را روی گوشی نصب کنید</span><button class="btn sm or" onclick="doInstall()">نصب</button><button class=x onclick="ibClose()">✕</button></div>`;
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
    if(!T())return alert('فقط مدرس می‌تواند عکس پروفایل و لوگوی دوره را تنظیم کند');
    const m=modal(`<h3>این عکس برای کجا باشد؟</h3><div style="text-align:center"><img class=logo style="width:110px;height:110px;border-radius:30px" src="${d}"></div>
    <button class=btn id=sa>📷 عکس پروفایل من</button>${courses.map(c=>`<button class="btn bl" data-c="${c.id}">لوگوی «${esc(c.title)}»</button>`).join('')}`);
    m.querySelector('#sa').onclick=async()=>{const{error}=await sb.from('profiles').update({avatar:d}).eq('id',me.uid);
      if(error)return alert('خطا: '+error.message);me.avatar=d;m.remove();home()};
    m.querySelectorAll('[data-c]').forEach(b=>b.onclick=async()=>{const{error}=await sb.from('courses').update({logo:d}).eq('id',b.dataset.c);
      if(error)return alert('خطا: '+error.message);m.remove();home()});
  }catch(e){}
}
