/* ===== دفتر ذكريات الغمرة — guest side ===== */
(function(){
const API_URL='https://rhjpblazeuksqzlhdomn.supabase.co', PKEY='sb_publishable_aXvh7LsChsFkF_7cirPDpA_cUMgtYWs';
const $m=s=>document.querySelector(s);
const escH=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function call(fn,body){const r=await fetch(API_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:PKEY,'Content-Type':'application/json'},body:JSON.stringify(body||{})});
  const j=await r.json().catch(()=>null);if(!r.ok)throw new Error((j&&j.message)||('http '+r.status));return j}
const LIKES=[['hosp','☕','الضيافة'],['zaffa','🥁','الزفة'],['dinner','🍽️','العشاء'],['design','💌','الدعوة والتصميم'],['bride','👑','طلّة العروس'],['mood','🎶','الأجواء']];
const CUPT=['','جميلة','حلوة مرة','رائعة','فوق الوصف','ليلة لا تُنسى 🤍'];
const CUP='<svg viewBox="0 0 48 48" aria-hidden="true"><path class="fill" d="M10 18h24l-2.6 15.5A6 6 0 0 1 25.5 38.5h-7a6 6 0 0 1-5.9-5Z"/><path d="M10 18h24l-2.6 15.5A6 6 0 0 1 25.5 38.5h-7a6 6 0 0 1-5.9-5Z M34 21h3a4 4 0 0 1 0 8h-4.2" fill="none" stroke="#5a0a0e" stroke-width="2.2" stroke-linejoin="round"/><path d="M8 42h28" stroke="#b8924f" stroke-width="2.2" stroke-linecap="round"/><path d="M18 8c-2 2.5 2 4 0 6.5M24 7c-2 2.5 2 4 0 6.5" fill="none" stroke="#b8924f" stroke-width="1.8" stroke-linecap="round"/></svg>';

let S=null; // state
function state(dev,knownName){return {dev,name:knownName||'',likes:new Set(),cups:0,blessing:'',memory:'',wish:'',step:0,uploads:[],audio:null,sealed:false,saved:false}}

window.memInit=async function(opts){
  const dev=opts.dev,host=opts.mount;
  let hello=null;try{hello=await call('mem_hello',{p_device:dev})}catch(e){}
  const knownName=(hello&&hello.name)||opts.name||'';
  S=state(dev,knownName);
  if(hello&&hello.mine){const m=hello.mine;S.name=m.name||S.name;(m.likes||[]).forEach(k=>S.likes.add(k));S.cups=m.cups||0;S.blessing=m.blessing||'';S.memory=m.memory||'';S.sealed=!!m.has_wish;S.saved=true}
  const first=(S.name||'').trim();
  const hi=document.createElement('p');hi.className='mem-hello';
  hi.textContent=first?('حياكِ الله يا '+first+' 🤍 نوّرتِ غمرتنا'):'حياكم الله 🤍 نوّرتم غمرتنا';
  const cta=document.createElement('div');cta.className='mem-cta';
  cta.innerHTML=`<div class="mem-icons" aria-hidden="true"><span>☕</span><span>💌</span><span>🎙️</span><span>📷</span><span>🔒</span></div>
    <h3>اتركي أثراً لدانة</h3>
    <p>${S.saved?'وصلت كلماتكِ لأم العروسة 🤍<br>تقدرين تضيفين صوراً أو تعدّلين ما كتبتِ.':'مباركتكِ، أجمل ذكرى من الليلة، صوتكِ وصوركِ…<br>تصل لأم العروسة وحدها، وتُجمع في كتاب ذكريات لدانة.'}</p>
    <button class="mem-go" type="button">${S.saved?'تعديل وإضافة':'ابدئي'} ✨</button>`;
  host.insertAdjacentElement('afterend',cta);host.insertAdjacentElement('afterend',hi);
  cta.querySelector('.mem-go').onclick=open;
};

/* ---------- sheet ---------- */
const STEPS=['name','likes','words','voice','media','wish','done'];
let ov=null;
function open(){if(ov)return;ov=document.createElement('div');ov.className='mem-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
  ov.innerHTML=`<div class="mem-sheet"><div class="mem-top"><button class="mem-x" type="button" aria-label="إغلاق">×</button><div class="mem-dots">${STEPS.slice(0,6).map(()=>'<i></i>').join('')}</div><div style="width:38px"></div></div>
    <div class="mem-body"></div><div class="mem-foot"><button class="mem-back" type="button">رجوع</button><button class="mem-next" type="button">التالي</button></div></div>`;
  document.body.appendChild(ov);document.body.style.overflow='hidden';requestAnimationFrame(()=>ov.classList.add('on'));
  ov.querySelector('.mem-x').onclick=close;ov.querySelector('.mem-back').onclick=()=>go(S.step-1);ov.querySelector('.mem-next').onclick=next;
  S.step=0;render()}
function close(){if(!ov)return;stopRec(true);ov.classList.remove('on');document.body.style.overflow='';const o=ov;ov=null;setTimeout(()=>o.remove(),300)}
function go(i){if(i<0)return;collect();S.step=i;render()}
function collect(){const v=id=>{const e=ov&&ov.querySelector('#'+id);return e?e.value:null};
  const n=v('memName');if(n!=null)S.name=n.trim();const b=v('memBless');if(b!=null)S.blessing=b;const m=v('memMem');if(m!=null)S.memory=m;const w=v('memWish');if(w!=null)S.wish=w}
async function next(){collect();const st=STEPS[S.step];
  if(st==='name'&&S.name.length<2){shake('#memName');return}
  if(st==='words'&&!S.blessing.trim()&&!S.memory.trim()){shake('#memBless');return}
  if(st==='wish'){await send();return}
  go(S.step+1)}
function shake(sel){const e=ov.querySelector(sel);if(!e)return;e.focus();e.animate([{transform:'translateX(0)'},{transform:'translateX(8px)'},{transform:'translateX(-8px)'},{transform:'translateX(0)'}],{duration:300})}
function render(){const body=ov.querySelector('.mem-body'),st=STEPS[S.step];
  ov.querySelectorAll('.mem-dots i').forEach((d,i)=>{d.className=i===S.step?'on':i<S.step?'done':''});
  const back=ov.querySelector('.mem-back'),nx=ov.querySelector('.mem-next');back.style.visibility=S.step===0||st==='done'?'hidden':'visible';
  nx.disabled=false;nx.textContent=st==='wish'?'إرسال لأم العروسة 🤍':st==='done'?'إغلاق':'التالي';
  ov.querySelector('.mem-foot').style.display='flex';
  let h='';
  if(st==='name')h=`<h2>${S.name?'أهلاً يا '+escH(S.name)+' 🌸':'أهلاً بكِ 🌸'}</h2><p class="sub">خمس خطوات قصيرة، كل ما تكتبينه يصل لأم العروسة وحدها.</p>
    <label for="memName">اسمكِ كما تحبين أن يظهر في كتاب دانة</label><input id="memName" maxlength="60" value="${escH(S.name)}" placeholder="مثال: أم محمد" autocomplete="name">`;
  if(st==='likes')h=`<h2>ماذا أعجبكِ؟</h2><p class="sub">اختاري ما شئتِ</p><div class="mem-likes">${LIKES.map(([k,e,t])=>`<button type="button" class="mem-like${S.likes.has(k)?' on':''}" data-k="${k}"><span class="e">${e}</span><span class="t">${t}</span></button>`).join('')}</div>
    <label style="text-align:center;margin-top:22px">كم فنجان تعطين الليلة؟</label><div class="mem-cups">${[1,2,3,4,5].map(i=>`<button type="button" class="mem-cup${i<=S.cups?' on':''}" data-c="${i}" aria-label="${i}">${CUP}</button>`).join('')}</div><p class="mem-cupt">${CUPT[S.cups]||''}</p>`;
  if(st==='words')h=`<h2>كلمة لدانة</h2><p class="sub">مباركتكِ ودعاؤكِ، وأجمل ذكرى بقيت معكِ من الليلة</p>
    <label for="memBless">مباركتكِ لدانة</label><textarea id="memBless" maxlength="2000" placeholder="ألف مبروك يا دانة…">${escH(S.blessing)}</textarea>
    <label for="memMem">ذكرى أو لحظة لا تُنسى (اختياري)</label><textarea id="memMem" maxlength="2000" placeholder="أجمل لحظة كانت…">${escH(S.memory)}</textarea>`;
  if(st==='voice')h=`<h2>مباركة بصوتكِ</h2><p class="sub">سجّلي دعاءً أو مباركة، حتى دقيقة واحدة</p><div class="mem-rec" id="memRec"></div><button class="mem-skip" type="button" data-skip>تخطي</button>`;
  if(st==='media')h=`<h2>صوركِ من الليلة</h2><p class="sub">لقطاتكِ ومقاطعكِ تُجمع في ألبوم الغمرة</p>
    <label class="mem-pick" for="memFiles"><b>📷 اختاري صوراً أو مقاطع</b><span>تصل لأم العروسة فقط ولا يراها أحد غيرها · حتى 30 ملفاً</span></label>
    <input id="memFiles" type="file" accept="image/*,video/*" multiple hidden><div class="mem-thumbs" id="memThumbs"></div><button class="mem-skip" type="button" data-skip>تخطي</button>`;
  if(st==='wish')h=`<h2>أمنية مختومة</h2><p class="sub">اكتبي أمنية لدانة تُختم ولا تُفتح إلا في يوم تختاره أم العروسة… ربما يوم زفافها</p>
    <div class="mem-env${S.sealed?' sealed':''}" id="memEnv"><div class="bd"></div><div class="fl"></div><div class="seal">د</div></div>
    ${S.sealed?'<p class="mem-note">أمنيتكِ مختومة 🔒 وإذا كتبتِ أمنية جديدة تحل محلها.</p>':''}
    <label for="memWish">أمنيتكِ (اختياري)</label><textarea id="memWish" maxlength="2000" placeholder="أتمنى لكِ يا دانة…">${escH(S.wish)}</textarea>`;
  if(st==='done')h=`<div class="mem-done"><div class="big">🤍</div><h2>وصلت كلماتكِ</h2><p class="sub">شكراً لكِ يا ${escH(S.name)}، ستُحفظ في كتاب ذكريات دانة.</p></div>`;
  body.innerHTML='<div class="mem-step">'+h+'</div>';body.scrollTop=0;
  body.querySelectorAll('[data-skip]').forEach(b=>b.onclick=()=>go(S.step+1));
  if(st==='likes'){body.querySelectorAll('.mem-like').forEach(b=>b.onclick=()=>{const k=b.dataset.k;S.likes.has(k)?S.likes.delete(k):S.likes.add(k);b.classList.toggle('on')});
    body.querySelectorAll('.mem-cup').forEach(b=>b.onclick=()=>{S.cups=+b.dataset.c;body.querySelectorAll('.mem-cup').forEach(x=>x.classList.toggle('on',+x.dataset.c<=S.cups));body.querySelector('.mem-cupt').textContent=CUPT[S.cups]})}
  if(st==='voice')voiceUI();
  if(st==='media'){body.querySelector('#memFiles').onchange=e=>{[...e.target.files].forEach(addFile);e.target.value=''};drawThumbs()}
  if(st==='wish'){const t=body.querySelector('#memWish');t.oninput=()=>{if(t.value.trim()&&S.sealed){S.sealed=false;body.querySelector('#memEnv').classList.remove('sealed')}}}
  if(st==='done'){ov.querySelector('.mem-next').onclick=close;petals()}else ov.querySelector('.mem-next').onclick=next}

/* ---------- uploads ---------- */
function upload(blob,ext,kind,onProg){return new Promise((res,rej)=>{
  const path='g/'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10)+'.'+ext;
  const x=new XMLHttpRequest();x.open('POST',API_URL+'/storage/v1/object/memories/'+path);x.setRequestHeader('apikey',PKEY);
  x.setRequestHeader('Content-Type',(blob.type||'application/octet-stream').split(';')[0]);
  x.upload.onprogress=e=>{if(e.lengthComputable&&onProg)onProg(e.loaded/e.total)};
  x.onload=async()=>{if(x.status>=200&&x.status<300){try{const r=await call('mem_add_media',{p_device:S.dev,p_path:path,p_kind:kind});r.ok?res(path):rej(new Error(r.err))}catch(e){rej(e)}}else rej(new Error('http '+x.status))};
  x.onerror=()=>rej(new Error('net'));x.send(blob)})}
async function shrink(file){if(!/^image\//.test(file.type)||/gif$/.test(file.type))return file;
  try{const bmp=await createImageBitmap(file);const m=1800,sc=Math.min(1,m/Math.max(bmp.width,bmp.height));
    const c=document.createElement('canvas');c.width=Math.round(bmp.width*sc);c.height=Math.round(bmp.height*sc);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);
    return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.86))}catch(e){return file}}
function addFile(f){const isV=/^video\//.test(f.type);const u={url:URL.createObjectURL(f),video:isV,p:0,state:'up',err:''};
  if(S.uploads.filter(x=>x.state!=='err').length>=30){u.state='err';u.err='الحد 30 ملفاً'}
  else if(f.size>50*1024*1024&&isV){u.state='err';u.err='المقطع أكبر من 50 ميجا'}
  S.uploads.push(u);drawThumbs();if(u.state==='err')return;
  u.job=(async()=>{try{const b=isV?f:await shrink(f);const ext=isV?((f.name.split('.').pop()||'mp4').toLowerCase().slice(0,5)):'jpg';
      await upload(b,ext,isV?'video':'image',p=>{u.p=p;drawThumbs()});u.state='ok'}catch(e){u.state='err';u.err='لم يُرفع'}drawThumbs()})()}
function drawThumbs(){const box=ov&&ov.querySelector('#memThumbs');if(!box)return;
  box.innerHTML=S.uploads.map(u=>`<div class="mem-th">${u.video?`<video src="${u.url}" muted playsinline></video><span class="vid">▶</span>`:`<img src="${u.url}" alt="">`}
    ${u.state==='up'?`<div class="bar"><i style="width:${Math.round(u.p*100)}%"></i></div>`:''}${u.state==='ok'?'<span class="ok">✓</span>':''}${u.state==='err'?`<div class="err">${u.err}</div>`:''}</div>`).join('')}

/* ---------- voice ---------- */
let rec=null,chunks=[],tStart=0,timer=null,an=null,actx=null,stream=null;
function voiceUI(){const box=ov.querySelector('#memRec');if(!box)return;
  if(!window.MediaRecorder||!navigator.mediaDevices){box.innerHTML='<p class="mem-note">التسجيل غير متاح في هذا المتصفح. افتحي الرابط من سفاري أو كروم.</p>';return}
  const a=S.audio;
  box.innerHTML=`<button class="mem-recbtn${rec?' live':''}" type="button" aria-label="تسجيل">${rec?'■':'🎙️'}</button><div class="mem-wave">${'<i></i>'.repeat(24)}</div><div class="mem-time">${rec?'0:00':a?'تم التسجيل ✓':'اضغطي للتسجيل'}</div>
    ${a&&!rec?`<audio controls src="${a.url}"></audio><p class="mem-note">${a.state==='ok'?'وصل صوتكِ 🤍':a.state==='up'?'جارٍ الإرسال…':'لم يُرسل، سجّلي مرة أخرى'}</p>`:''}`;
  box.querySelector('.mem-recbtn').onclick=()=>rec?stopRec(false):startRec()}
async function startRec(){try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){const t=ov.querySelector('.mem-time');if(t)t.textContent='اسمحي بالوصول للميكروفون';return}
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  rec=new MediaRecorder(stream,type?{mimeType:type}:undefined);chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  rec.onstop=onRecStop;rec.start(250);tStart=Date.now();voiceUI();
  try{actx=new (window.AudioContext||window.webkitAudioContext)();const src=actx.createMediaStreamSource(stream);an=actx.createAnalyser();an.fftSize=64;src.connect(an)}catch(e){an=null}
  timer=setInterval(()=>{const s=Math.floor((Date.now()-tStart)/1000);const t=ov&&ov.querySelector('.mem-time');if(t)t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
    if(an&&ov){const d=new Uint8Array(an.frequencyBinCount);an.getByteFrequencyData(d);ov.querySelectorAll('.mem-wave i').forEach((b,i)=>b.style.height=(6+(d[i%d.length]/255)*30)+'px')}
    if(s>=60)stopRec(false)},120)}
let discard=false;
function stopRec(drop){if(!rec)return;discard=drop;clearInterval(timer);try{rec.stop()}catch(e){}try{stream.getTracks().forEach(t=>t.stop())}catch(e){}try{actx&&actx.close()}catch(e){}}
function onRecStop(){const r=rec;rec=null;if(discard||!chunks.length){discard=false;if(ov)voiceUI();return}
  const type=(r.mimeType||'audio/mp4').split(';')[0];const blob=new Blob(chunks,{type});const ext=type.includes('webm')?'webm':type.includes('ogg')?'ogg':'m4a';
  S.audio={url:URL.createObjectURL(blob),state:'up'};voiceUI();
  S.audio.job=upload(blob,ext,'audio').then(()=>{S.audio.state='ok';if(ov&&STEPS[S.step]==='voice')voiceUI()}).catch(()=>{S.audio.state='err';if(ov&&STEPS[S.step]==='voice')voiceUI()})}

/* ---------- send ---------- */
async function send(){const nx=ov.querySelector('.mem-next');nx.disabled=true;nx.textContent='جارٍ الإرسال…';
  const sealing=S.wish.trim()&&!S.sealed;
  if(sealing){const env=ov.querySelector('#memEnv');env.classList.add('sealed');await new Promise(r=>setTimeout(r,900))}
  try{const jobs=S.uploads.filter(u=>u.job).map(u=>u.job);if(S.audio&&S.audio.job)jobs.push(S.audio.job.catch(()=>{}));
    if(jobs.length){nx.textContent='جارٍ إرسال الصور…';await Promise.all(jobs)}
    const r=await call('mem_save',{p_device:S.dev,p_name:S.name,p_likes:[...S.likes],p_cups:S.cups||null,p_blessing:S.blessing,p_memory:S.memory,p_wish:S.wish.trim()||null});
    if(!r.ok)throw new Error(r.err);if(S.wish.trim()){S.sealed=true;S.wish=''}S.saved=true;
    const cta=document.querySelector('.mem-cta');if(cta){cta.querySelector('p').innerHTML='وصلت كلماتكِ لأم العروسة 🤍<br>تقدرين تضيفين صوراً أو تعدّلين ما كتبتِ.';cta.querySelector('.mem-go').textContent='تعديل وإضافة ✨'}
    S.uploads=S.uploads.filter(u=>u.state!=='ok');S.step=STEPS.indexOf('done');render()}
  catch(e){nx.disabled=false;nx.textContent='إعادة المحاولة';if(sealing){const env=ov.querySelector('#memEnv');env&&env.classList.remove('sealed')}}}
function petals(){const em=['🤍','🌸','✨','🤍'];for(let i=0;i<26;i++){const p=document.createElement('span');p.className='mem-petal';p.textContent=em[i%em.length];
  p.style.left=Math.random()*100+'vw';p.style.animationDuration=(3+Math.random()*3)+'s';p.style.animationDelay=(Math.random()*1.2)+'s';p.style.fontSize=(16+Math.random()*16)+'px';
  document.body.appendChild(p);setTimeout(()=>p.remove(),7500)}}
})();
