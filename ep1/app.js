(()=>{'use strict';
const $=s=>document.querySelector(s),D=window.CH8,KEY='microprocessor-ch8-ep1-v1';
const video=$('#video'),audio=$('#audio');
let rec={};try{rec=JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch{}
let i=0,started=false,playing=false,clock=0,last=0,useClock=false,finished=false,token=0;
const TASKS=['quiz','match','build','transfer'];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(rec));}catch{}progress();};
function progress(){const n=TASKS.filter(k=>rec[k]?.done).length;$('#progressText').textContent=n+' / 4';$('#progressBar').style.width=n*25+'%';}
const shot=()=>D.shots[i],media=()=>shot().type==='video'?video:audio;
function dots(){$('#dots').innerHTML=D.shots.map((s,k)=>`<button data-k="${k}" aria-current="${k===i}">${s.id}<small>${s.title}</small></button>`).join('');
 $('#dots').querySelectorAll('button').forEach(b=>b.onclick=()=>{go(+b.dataset.k,true);});}
function say(who,text){$('#speaker').hidden=!who;$('#speaker').textContent=who;$('#line').textContent=text;}
function hideOver(){$('#quiz').hidden=true;$('#ending').hidden=true;$('#bigPlay').hidden=true;}
function setPlay(v){playing=v;$('#play').textContent=v?'暫停':'播放';}
function go(k,auto){token++;video.pause();audio.pause();i=k;clock=0;useClock=false;finished=false;started=true;hideOver();dots();
 const s=shot(),isV=s.type==='video';video.hidden=!isV;$('#comic').hidden=isV;$('#shotBar').style.width='0';
 if(isV){video.poster='assets/video/'+s.id+'.jpg';video.src='assets/video/'+s.id+'.mp4';say(s.cues[0].who,s.cues[0].text);}
 else{$('#comicImg').src='assets/img/'+s.id+'.jpg';$('#comicImg').alt=s.alt;$('#labels').innerHTML=`<div class="caption">${s.caption}</div>`+s.labels.map(l=>`<div class="tag ${l.c}" style="left:${l.x}%;top:${l.y}%">${l.text}</div>`).join('');
  const c=$('#comic');c.classList.remove('move');void c.offsetWidth;c.classList.toggle('move',$('#motion').checked);audio.src='assets/audio/'+s.id+'.mp3';say(s.who,s.text);}
 $('#prev').disabled=i===0;$('#next').disabled=i===D.shots.length-1;auto?play():setPlay(false);}
function play(){if(!started||finished){go(finished?i:0,true);return;}hideOver();setPlay(true);last=performance.now();const t=token,m=media();m.volume=$('#vol').value/100;
 if(!useClock)m.play().catch(e=>{if(t!==token||e.name==='AbortError')return;if(e.name==='NotAllowedError'){setPlay(false);$('#bigPlay').hidden=false;return;}useClock=true;});}
function pause(){media().pause();setPlay(false);}
audio.addEventListener('error',()=>{if(shot().type==='comic')useClock=true;});
video.addEventListener('error',()=>{if(shot().type==='video'&&video.getAttribute('src'))useClock=true;});
function dur(){const m=media();return !useClock&&m.duration>0&&isFinite(m.duration)?m.duration:shot().type==='video'?8:6.5;}
function frame(now){if(playing){const m=media();if(useClock)clock+=(now-last)/1000;else clock=m.currentTime;const d=dur(),r=Math.min(1,clock/d);$('#shotBar').style.width=r*100+'%';const s=shot();
  if(s.type==='video'){const c=[...s.cues].reverse().find(c=>clock>=c.t);if(c&&$('#line').textContent!==c.text)say(c.who,c.text);}
  else document.querySelectorAll('.tag').forEach((el,k)=>el.classList.toggle('on',r>=s.labels[k].at));
  if((!useClock&&m.ended)||(useClock&&clock>=d))end();}
 last=now;requestAnimationFrame(frame);}
function end(){const s=shot(),t=token;finished=true;setPlay(false);document.querySelectorAll('.tag').forEach(el=>el.classList.add('on'));
 setTimeout(()=>{if(t!==token)return;if(s.then==='quiz')quiz();else if(s.then==='ending')$('#ending').hidden=false;else go(i+1,true);},s.type==='comic'?900:250);}
function quiz(msg,cls){const q=D.quiz,el=$('#quiz');el.hidden=false;say('李老師','輪到你判斷了。');
 el.innerHTML=`<h2>${q.q}</h2><div class="row">${q.options.map((o,k)=>`<button data-k="${k}">${o.t}</button>`).join('')}</div><p class="${cls||''}" role="status">${msg||'選一個答案。'}</p>`;
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const o=q.options[+b.dataset.k];if(!rec.quiz?.done){rec.quiz=rec.quiz||{tries:[]};rec.quiz.tries.push(o.t);}
  if(!o.ok){save();quiz(o.f,'bad');return;}rec.quiz.done=true;save();el.innerHTML=`<h2>${o.t}</h2><p class="good" role="status">${o.f}</p><button class="primary" id="goOn">裝上去，繼續看 →</button>`;$('#goOn').onclick=()=>go(i+1,true);});}
$('#bigPlay').onclick=()=>started?play():go(0,true);$('#play').onclick=()=>playing?pause():play();
$('#prev').onclick=()=>go(i-1,true);$('#next').onclick=()=>{if(shot().then==='quiz'&&!rec.quiz?.done){token++;media().pause();setPlay(false);finished=true;hideOver();quiz();}else go(i+1,true);};
$('#vol').oninput=()=>{video.volume=audio.volume=$('#vol').value/100;};$('#motion').onchange=()=>$('#comic').classList.toggle('move',$('#motion').checked);
$('#again').onclick=()=>go(0,true);$('#toPractice').onclick=()=>$('#practice').scrollIntoView({behavior:'smooth'});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});

/* 練習：先點名稱、再點位置，觸控螢幕不必拖曳 */
const shuffle=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(v=>v[1]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function status(t,c){$('#status').textContent=t||'';$('#status').className='status '+(c||'');}
const panel=$('#panel');
function match(){let sel=null,put={},order=shuffle([0,1,2,3]),slots=shuffle([0,1,2,3]);const tries0=rec.match?.tries||0;let tries=tries0;
 const draw=(chk)=>{const used=Object.values(put);panel.innerHTML=`<p class="hint">先點一個名稱，再點它對應的說明。點錯可以再點一次說明，把名稱拿回來。</p><div class="chips">${order.filter(k=>!used.includes(k)).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${sel===k}">${D.match[k].n}</button>`).join('')}</div>${slots.map(k=>`<button class="slot ${chk?(put[k]===k?'ok':'no'):''}" data-s="${k}"><span>${put[k]!=null?D.match[put[k]].n:'？'}</span><span>${D.match[k].d}</span></button>`).join('')}<button class="primary" id="check" ${used.length<4?'disabled':''}>檢查答案</button>`;
  panel.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sel=sel===+b.dataset.c?null:+b.dataset.c;draw();});
  panel.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{const s=+b.dataset.s;if(sel!=null){put[s]=sel;sel=null;}else delete put[s];status('');draw();});
  $('#check').onclick=()=>{tries++;const n=Object.keys(put).filter(k=>put[k]===+k).length,ok=n===4;rec.match={done:ok||!!rec.match?.done,tries};save();draw(true);status(ok?'四種系統全部配對正確！可以挑戰進階。':`答對 ${n} 題，紅色的再調整一下。`,ok?'good':'bad');};};draw();}
function build(){let sel=null,put={},order=shuffle([0,1,2,3,4,5]),tries=rec.build?.tries||0;
 const draw=chk=>{const z=n=>`<button class="zone" data-z="${n}"><em>${n===0?'微處理器':'微處理器以外的部分'}</em>${order.filter(k=>put[k]===n).map(k=>`<i class="${chk?(D.parts[k].z===n?'ok':'no'):''}">${D.parts[k].n}</i>`).join('')}</button>`;
  panel.innerHTML=`<p class="hint">把六個零件裝進一顆 MCU。先點零件，再點要放的區域。</p><div class="chips">${order.filter(k=>put[k]==null).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${sel===k}">${D.parts[k].n}</button>`).join('')}</div><div class="chipbox"><h3>微控制器 MCU（一顆晶片）</h3><div class="zones">${z(0)}${z(1)}</div></div><div class="row" style="margin-top:16px;justify-content:flex-start"><button class="primary" id="check" ${Object.keys(put).length<6?'disabled':''}>檢查答案</button><button id="clear">全部拿出來</button></div>`;
  panel.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sel=sel===+b.dataset.c?null:+b.dataset.c;draw();});
  panel.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{if(sel==null){status('請先點一個零件。');return;}put[sel]=+b.dataset.z;sel=null;status('');draw();});
  $('#clear').onclick=()=>{put={};sel=null;status('');draw();};
  $('#check').onclick=()=>{tries++;const wrong=order.filter(k=>put[k]!==D.parts[k].z),ok=!wrong.length;rec.build={done:ok||!!rec.build?.done,tries};save();draw(true);if(ok)status('組裝完成！微處理器加上 ROM、RAM、I/O，就是一顆 MCU。','good');else{status(`有 ${wrong.length} 個放錯，請看紅色零件。按「全部拿出來」可以重裝。`,'bad');}};};draw();}
function transfer(){const r=rec.transfer||{};panel.innerHTML=`<p class="hint">新任務：設計「教室沒有人時自動關燈」的裝置。選出合適的系統並說明理由。</p><div class="form"><label>我選擇的系統<select id="sys"><option value="">請選擇</option>${D.match.map(m=>`<option>${m.n}</option>`).join('')}</select></label><label>輸入裝置<input type="text" id="inp" maxlength="60"></label><label>輸出裝置<input type="text" id="out" maxlength="60"></label><label>我的理由<textarea id="why" rows="3" maxlength="300"></textarea></label><button class="primary" id="submit">完成，對照參考答案</button><div id="ref"></div></div>`;
 $('#sys').value=r.sys||'';$('#inp').value=r.inp||'';$('#out').value=r.out||'';$('#why').value=r.why||'';
 const ref=()=>{const c=rec.transfer.checks||[];$('#ref').innerHTML=`<div class="answer"><b>參考答案</b><br>嵌入式系統：以 MCU 為核心，輸入用人體感測器，輸出用繼電器控制電燈，並寫入判斷程式。它只執行一項特定功能，用微電腦的體積和成本都偏高。<br><b>自己檢查：</b>${['我選了嵌入式系統，或說明以 MCU 為核心','我寫出合理的輸入和輸出裝置','我的理由提到特定功能、成本或體積'].map((t,k)=>`<label><input type="checkbox" data-k="${k}" ${c.includes(k)?'checked':''}>${t}</label>`).join('')}</div>`;$('#ref').querySelectorAll('input').forEach(x=>x.onchange=()=>{rec.transfer.checks=[...$('#ref').querySelectorAll('input:checked')].map(e=>+e.dataset.k);save();});};
 const f={sys:'#sys',inp:'#inp',out:'#out',why:'#why'};Object.entries(f).forEach(([k,q])=>$(q).addEventListener('input',()=>{rec.transfer={...(rec.transfer||{}),[k]:$(q).value};save();}));
 if(r.done)ref();
 $('#submit').onclick=()=>{const v={sys:$('#sys').value,inp:$('#inp').value.trim(),out:$('#out').value.trim(),why:$('#why').value.trim()};if(!v.sys||!v.inp||!v.out||!v.why){status('四個欄位都要填寫。','bad');return;}rec.transfer={...v,done:true,checks:rec.transfer?.checks||[]};save();ref();status('已記錄。請對照參考答案，勾選你做到的項目。','good');};}
const tabs=[match,build,transfer];document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));status('');tabs[+b.dataset.tab]();});
const report=()=>({course:'消失的大腦（第8章 第一集）',exportedAt:new Date().toISOString(),completed:TASKS.filter(k=>rec[k]?.done).length,total:4,records:rec});
$('#download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));a.download='第8章_消失的大腦_學習紀錄.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
if(/claude/.test(location.hostname)||window.claude)$('#download').hidden=true;
$('#copy').onclick=async e=>{const t=JSON.stringify(report(),null,2);try{await navigator.clipboard.writeText(t);e.target.textContent='已複製';setTimeout(()=>{e.target.textContent='複製紀錄';},2500);}catch{const b=$('#copyBox');b.hidden=false;b.value=t;b.focus();b.select();}};
let armed=0;$('#reset').onclick=e=>{if(!armed){armed=1;e.target.textContent='再按一次確認清除';setTimeout(()=>{armed=0;e.target.textContent='清除重來';},4000);return;}rec={};save();armed=0;e.target.textContent='清除重來';document.querySelector('[data-tab="0"]').click();};
progress();dots();video.poster='assets/video/01.jpg';$('#prev').disabled=true;match();requestAnimationFrame(frame);
window.__ch8={go,state:()=>({i,playing,useClock,finished})};
})();
