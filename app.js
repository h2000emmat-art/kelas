const sb=supabase.createClient(SB_URL,SB_KEY);
const $=s=>document.querySelector(s),A=$('#app');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const em=u=>u.trim().toLowerCase()+'@kelas.app';
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
let me=null,courses=[],mode='login',cur=null,sel={},logoData='';
const T=()=>me.role=='teacher';

async function boot(){const{data:{session}}=await sb.auth.getSession();session?loadMe(session.user.id):authView()}
async function loadMe(uid){
  const{data}=await sb.from('profiles').select('*').eq('id',uid).single();
  me={uid,name:data?.full_name,phone:data?.phone,role:data?.role||'student'};home();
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
function hdr(t,back){return `<div class=top>${back?`<button class="btn or sm" onclick="${back}">‹</button>`:`<img src="logo.svg">`}<h2>${t}</h2>
${!back?`<button class="btn sm" onclick="logout()">خروج</button>`:''}</div>`}
async function load(){
  const[c,t]=await Promise.all([sb.from('courses').select('*').order('created_at',{ascending:false}),sb.from('topics').select('*').order('position')]);
  courses=(c.data||[]).map(x=>({...x,topics:(t.data||[]).filter(y=>y.course_id==x.id)}));
}
async function home(){
  await load();$('#nav').innerHTML='';
  A.innerHTML=hdr(`سلام ${esc(me.name||'استاد')} 👋`)+
  (T()?`<button class="btn or" onclick="courseForm()">＋ دوره جدید</button>`:'')+
  (courses.map(c=>`<div class="card tap row" onclick="openCourse('${c.id}')">
   <img class=logo src="${c.logo||'logo.svg'}"><div style="flex:3"><h3>${esc(c.title)}</h3>
   <span class=tag>${fa(c.topics.length)} جلسه</span></div></div>`).join('')||'<div class=card>هنوز دوره‌ای نیست</div>');
}
function modal(h){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div>${h}</div>`;
  m.onclick=e=>e.target==m&&m.remove();document.body.appendChild(m);return m}
function courseForm(){
  logoData='';
  const m=modal(`<h3>دوره جدید</h3><input id=ct placeholder="نام دوره">
  <label class=muted>لوگوی دوره</label><input type=file id=cl accept="image/*">
  <button class=btn id=cs>ذخیره</button>`);
  m.querySelector('#cl').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();
    r.onload=()=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=c.height=256;
    const x=c.getContext('2d'),s=Math.min(i.width,i.height);x.drawImage(i,(i.width-s)/2,(i.height-s)/2,s,s,0,0,256,256);
    logoData=c.toDataURL('image/jpeg',.8)};i.src=r.result};r.readAsDataURL(f)};
  m.querySelector('#cs').onclick=async()=>{const t=m.querySelector('#ct').value.trim();if(!t)return;
    const{error}=await sb.from('courses').insert({title:t,logo:logoData||null});
    if(error)return alert('خطا: '+error.message);m.remove();home()}
}
async function openCourse(id){
  cur=courses.find(c=>c.id==id);const ts=cur.topics;
  const pr={};
  if(!T()){const{data}=await sb.from('progress').select('*').eq('user_id',me.uid).eq('course_id',id);(data||[]).forEach(p=>pr[p.topic_id]=p)}
  cur.pr=pr;
  $('#nav').innerHTML=T()?`<div class=nav><div><button class="btn bl" onclick="monitor()">📊 مانیتورینگ</button><button class=btn onclick="topicForm()">＋ جلسه</button></div></div>`:'';
  A.innerHTML=hdr(esc(cur.title),'home()')+ts.map((t,i)=>{const p=pr[t.id]||{};return `<div class="card tap row" onclick="openTopic(${i})">
  <div style="flex:none;width:46px;height:46px;border-radius:15px;background:var(--pur);color:#fff;display:grid;place-items:center;font-weight:900;box-shadow:0 5px 0 #4443c9">${fa(i+1)}</div>
  <div style="flex:4"><h3>${esc(t.title)}</h3>${!T()?`<span class=tag>${p.done?'✅ تمرین':'⏳ تمرین'}</span> <span class=tag>${p.quiz_score!=null?'🏆 '+fa(p.quiz_score)+'٪':(t.quiz?.length?'❓ کویز':'')}</span>`:''}</div>
  ${T()?`<button class="btn sm or" style="flex:none" onclick="event.stopPropagation();topicForm(${i})">✎</button>`:''}</div>`}).join('')||'<div class=card>هنوز جلسه‌ای اضافه نشده</div>';
}
function topicForm(i){
  const t=i!=null?cur.topics[i]:{title:'',exercise:'',quiz:[]};
  const qh=(q={q:'',o:['','','',''],a:0})=>{const g='r'+Math.random().toString(36).slice(2);
   return `<div class=q><input class=qq placeholder="سؤال" value="${esc(q.q)}">
  ${q.o.map((o,k)=>`<div class=row><input type=radio name=${g} class=ra ${q.a==k?'checked':''} style="flex:none;width:24px"><input class=qo placeholder="گزینه ${fa(k+1)}" value="${esc(o)}"></div>`).join('')}</div>`};
  const m=modal(`<h3>${i!=null?'ویرایش':'افزودن'} جلسه</h3><input id=tt placeholder="موضوع جلسه" value="${esc(t.title)}">
  <textarea id=te rows=3 placeholder="تمرین جلسه">${esc(t.exercise)}</textarea><h3>کویز <span class=muted>(گزینهٔ درست را علامت بزنید)</span></h3><div id=qs>${(t.quiz||[]).map(qh).join('')}</div>
  <button class="btn bl" id=aq>＋ سؤال</button><button class=btn id=sv>ذخیره</button>
  ${i!=null?'<button class="btn or" id=dl>حذف جلسه</button>':''}`);
  m.querySelector('#aq').onclick=()=>m.querySelector('#qs').insertAdjacentHTML('beforeend',qh());
  const done=async r=>{if(r.error)return alert('خطا: '+r.error.message);m.remove();await home();openCourse(cur.id)};
  m.querySelector('#sv').onclick=()=>{
    const quiz=[...m.querySelectorAll('.q')].map(q=>{const r=[...q.querySelectorAll('.ra')];
      return{q:q.querySelector('.qq').value.trim(),o:[...q.querySelectorAll('.qo')].map(x=>x.value.trim()),a:Math.max(0,r.findIndex(x=>x.checked))}}).filter(q=>q.q);
    const n={title:m.querySelector('#tt').value.trim(),exercise:m.querySelector('#te').value.trim(),quiz};
    if(!n.title)return;
    (i!=null?sb.from('topics').update(n).eq('id',t.id):sb.from('topics').insert({...n,course_id:cur.id,position:cur.topics.length})).then(done)};
  if(i!=null)m.querySelector('#dl').onclick=()=>confirm('حذف شود؟')&&sb.from('topics').delete().eq('id',t.id).then(done);
}
function openTopic(i){
  const t=cur.topics[i],p=cur.pr[t.id]||{};sel={};
  A.innerHTML=hdr(`جلسه ${fa(i+1)}: ${esc(t.title)}`,`openCourse('${cur.id}')`)+
  `<div class=card><h3>📝 تمرین</h3><p>${esc(t.exercise)||'—'}</p>
  ${T()?'':`<textarea id=ans rows=3 placeholder="پاسخ شما">${esc(p.answer||'')}</textarea>
  <button class="btn or" onclick="doneEx(${i})">${p.done?'✅ انجام شد (ویرایش)':'تمرین را انجام دادم'}</button>`}</div>`+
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
async function doneEx(i){await saveP(i,{done:true,answer:$('#ans').value});openTopic(i)}
async function grade(i){
  const qz=cur.topics[i].quiz;let ok=0;
  qz.forEach((q,k)=>{if(sel[k]==q.a)ok++;$(`#o${k}_${q.a}`).classList.add('ok');if(sel[k]!=null&&sel[k]!=q.a)$(`#o${k}_${sel[k]}`).classList.add('no')});
  const p=Math.round(ok/qz.length*100);$('#sc').textContent=`نمره شما: ${fa(p)}٪ 🎉`;
  await saveP(i,{quiz_score:p});
}
async function monitor(){
  const n=cur.topics.length||1;
  const[s,g]=await Promise.all([sb.from('profiles').select('*').eq('role','student'),sb.from('progress').select('*').eq('course_id',cur.id)]);
  A.innerHTML=hdr('مانیتورینگ: '+esc(cur.title),`openCourse('${cur.id}')`)+
  ((s.data||[]).map(u=>{const ps=(g.data||[]).filter(p=>p.user_id==u.id),done=ps.filter(p=>p.done).length,qs=ps.filter(p=>p.quiz_score!=null).map(p=>p.quiz_score),
   avg=qs.length?Math.round(qs.reduce((a,b)=>a+b,0)/qs.length):0;
   return `<div class=card><h3>${esc(u.full_name)}</h3><a class=muted href="tel:${esc(u.phone)}">${esc(u.phone)}</a>
   <p class=muted>تمرین‌ها: ${fa(done)} از ${fa(n)}</p><div class=bar><i style="width:${done/n*100}%"></i></div>
   <p class=muted>میانگین کویز: ${fa(avg)}٪ (${fa(qs.length)} کویز)</p></div>`}).join('')||'<div class=card>هنوز شرکت‌کننده‌ای ثبت‌نام نکرده</div>');
}
