(()=>{'use strict';
const $=s=>document.querySelector(s),D=window.CH8,KEY='microprocessor-ch8-ep2-v1';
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
  if(!o.ok){save();quiz(o.f,'bad');return;}rec.quiz.done=true;save();el.innerHTML=`<h2>${o.t}</h2><p class="good" role="status">${o.f}</p><button class="primary" id="goOn">修好它，繼續看 →</button>`;$('#goOn').onclick=()=>go(i+1,true);});}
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
  $('#check').onclick=()=>{tries++;const n=Object.keys(put).filter(k=>put[k]===+k).length,ok=n===4;rec.match={done:ok||!!rec.match?.done,tries};save();draw(true);status(ok?'四層全部配對正確！可以挑戰進階。':`答對 ${n} 題，紅色的再調整一下。`,ok?'good':'bad');};};draw();}
function build(){let sel=null,put={},order=shuffle(D.parts.map((_,k)=>k)),tries=rec.build?.tries||0;
 const draw=chk=>{const z=n=>`<button class="zone" data-z="${n}"><em>${D.match[n].n}</em>${order.filter(k=>put[k]===n).map(k=>`<i class="${chk?(D.parts[k].z===n?'ok':'no'):''}">${D.parts[k].n}</i>`).join('')}</button>`;
  panel.innerHTML=`<p class="hint">把八個項目放進正確的一層。先點項目，再點要放的那一層。</p><div class="chips">${order.filter(k=>put[k]==null).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${sel===k}">${D.parts[k].n}</button>`).join('')}</div><div class="chipbox"><h3>智慧農場四層架構</h3><div class="zones">${z(3)}${z(2)}${z(1)}${z(0)}</div></div><div class="row" style="margin-top:16px;justify-content:flex-start"><button class="primary" id="check" ${Object.keys(put).length<D.parts.length?'disabled':''}>檢查答案</button><button id="clear">全部拿出來</button></div>`;
  panel.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{sel=sel===+b.dataset.c?null:+b.dataset.c;draw();});
  panel.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{if(sel==null){status('請先點一個項目。');return;}put[sel]=+b.dataset.z;sel=null;status('');draw();});
  $('#clear').onclick=()=>{put={};sel=null;status('');draw();};
  $('#check').onclick=()=>{tries++;const wrong=order.filter(k=>put[k]!==D.parts[k].z),ok=!wrong.length;rec.build={done:ok||!!rec.build?.done,tries};save();draw(true);if(ok)status('四層都放對了！資料由下往上送，命令再由上往下回到水閥。','good');else{status(`有 ${wrong.length} 個放錯，請看紅色項目。按「全部拿出來」可以重放。`,'bad');}};};draw();}
const LAYERS=[['phy','實體層要用哪些電路和機構？'],['sen','感知層要用哪些感測器？'],['net','網路層用什麼方式傳資料？'],['app','應用層分析什麼、做出什麼回應？']];
function transfer(){const r=rec.transfer||{};panel.innerHTML=`<p class="hint">新任務：替我們學校設計一座智慧農場。寫出每一層要用什麼。</p><div class="form"><label>農場的位置和作物<input type="text" id="f_place" maxlength="60"></label>${LAYERS.map(([k,t])=>`<label>${t}<input type="text" id="f_${k}" maxlength="120"></label>`).join('')}<button class="primary" id="submit">完成，對照參考答案</button><div id="ref"></div></div>`;
 const ks=['place',...LAYERS.map(l=>l[0])],el=k=>$('#f_'+k);
 ks.forEach(k=>{el(k).value=r[k]||'';el(k).addEventListener('input',()=>{rec.transfer={...(rec.transfer||{}),[k]:el(k).value};save();});});
 const ref=()=>{const c=rec.transfer.checks||[];$('#ref').innerHTML=`<div class="answer"><b>參考答案（以頂樓菜園為例）</b><br>實體層：控制板、繼電器、水泵和水管。<br>感知層：土壤濕度、溫濕度和光照感測器。<br>網路層：用 Wi-Fi 把資料傳上雲端。<br>應用層：平台分析濕度變化，太乾就送出澆水命令，並通知手機。<br><b>自己檢查：</b>${['感測器放在感知層，水泵或水閥放在實體層','網路層寫出資料怎麼傳上雲端','應用層寫出分析什麼，也寫出回應的動作'].map((t,k)=>`<label><input type="checkbox" data-k="${k}" ${c.includes(k)?'checked':''}>${t}</label>`).join('')}</div>`;$('#ref').querySelectorAll('input').forEach(x=>x.onchange=()=>{rec.transfer.checks=[...$('#ref').querySelectorAll('input:checked')].map(e=>+e.dataset.k);save();});};
 if(r.done)ref();
 $('#submit').onclick=()=>{const v=Object.fromEntries(ks.map(k=>[k,el(k).value.trim()]));if(ks.some(k=>!v[k])){status('五個欄位都要填寫。','bad');return;}rec.transfer={...v,done:true,checks:rec.transfer?.checks||[]};save();ref();status('已記錄。請對照參考答案，勾選你做到的項目。','good');};}
const tabs=[match,build,transfer];document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',x===b));status('');tabs[+b.dataset.tab]();});
const report=()=>({course:'2050 的求救訊號（第8章 第二集）',exportedAt:new Date().toISOString(),completed:TASKS.filter(k=>rec[k]?.done).length,total:4,records:rec});
$('#download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report(),null,2)],{type:'application/json'}));a.download='第8章_2050的求救訊號_學習紀錄.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);};
if(/claude/.test(location.hostname)||window.claude)$('#download').hidden=true;
$('#copy').onclick=async e=>{const t=JSON.stringify(report(),null,2);try{await navigator.clipboard.writeText(t);e.target.textContent='已複製';setTimeout(()=>{e.target.textContent='複製紀錄';},2500);}catch{const b=$('#copyBox');b.hidden=false;b.value=t;b.focus();b.select();}};
let armed=0;$('#reset').onclick=e=>{if(!armed){armed=1;e.target.textContent='再按一次確認清除';setTimeout(()=>{armed=0;e.target.textContent='清除重來';},4000);return;}rec={};save();armed=0;e.target.textContent='清除重來';document.querySelector('[data-tab="0"]').click();};
progress();dots();video.poster='assets/video/01.jpg';$('#prev').disabled=true;match();requestAnimationFrame(frame);
window.__ch8={go,state:()=>({i,playing,useClock,finished})};
})();
