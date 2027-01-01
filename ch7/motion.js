/* 角色動畫與每關開場。影片缺少或關閉「動態」時，自動退回原本的靜態圖。 */
window.CH7Motion=(function(){
  'use strict';
  const $=s=>document.querySelector(s),who=['teacher','learner'],node={},shown={},dead={};
  const path=n=>'assets/motion/'+n+'.mp4';
  let enabled=true,held=false,stage=null;
  who.forEach(w=>{node[w]=$('#'+w+'Motion');
    node[w].addEventListener('error',()=>{dead[w+'-'+shown[w]]=true;node[w].classList.remove('live');});
    node[w].addEventListener('loadeddata',()=>node[w].classList.add('live'));});
  function put(w,state,file){
    if(!enabled||dead[w+'-'+state]){node[w].classList.remove('live');node[w].pause();shown[w]=null;return;}
    // 第6、7關老師用同一場景的動畫；思考與聆聽共用
    if(room&&w==='teacher'&&!file){file='teacher-'+(state==='talk'?'talk':'listen')+'-b';state+='-b';}
    if(shown[w]===state){if(!held&&node[w].paused)node[w].play().catch(()=>{});return;}
    shown[w]=state;node[w].src=path(file||w+'-'+state);if(!held)node[w].play().catch(()=>{});
  }
  // 每句錄音有對應的嘴部影片（assets/motion/say），播放位置跟著錄音走
  let line=null;
  function say(key,w){line={key,w};if(dead[w+'-'+key])line=null;who.forEach(x=>{node[x].loop=!(line&&x===w);});if(line)put(w,key,'say/'+key);else put(w,'talk');}
  function sync(t){if(!line||held)return;const v=node[line.w];if(dead[line.w+'-'+line.key]){say(line.key,line.w);return;}
    if(shown[line.w]!==line.key||v.readyState<2||v.seeking||t>=v.duration-.05)return;
    const gap=t-v.currentTime;if(Math.abs(gap)>.15){v.currentTime=t+.03;v.playbackRate=1;}else v.playbackRate=Math.abs(gap)>.03?1+gap:1;
    if(v.paused)v.play().catch(()=>{});}
  let room=false;
  function scene(index){room=index>=5;$('#teacherImage').src=room?'assets/mentor-b.png':'assets/mentor.png';}
  function set(mode,speaker){line=null;who.forEach(w=>{node[w].loop=true;node[w].playbackRate=1;});who.forEach(w=>put(w,mode==='talk'?(w===speaker?'talk':'listen'):mode));}
  function hold(v){held=v;who.forEach(w=>{if(!shown[w])return;v?node[w].pause():node[w].play().catch(()=>{});});if(stage){const f=stage.querySelector('video');v?f.pause():f.play().catch(()=>{});}}
  function enable(v){enabled=v;if(!v)who.forEach(w=>{node[w].pause();node[w].classList.remove('live');shown[w]=null;});}
  function open(index,title,text,volume,done){
    if(!enabled||dead['open'+index])return false;
    close();stage=document.createElement('div');stage.className='opening';stage.innerHTML='<video playsinline></video><div class="opening-text"><b></b></div>';
    stage.querySelector('b').textContent=title;
    const f=stage.querySelector('video');f.volume=volume;f.muted=!volume;f.src=path('m'+index+'-open');
    f.addEventListener('ended',done);f.addEventListener('error',()=>{dead['open'+index]=true;done();});
    $('.comic-grid').append(stage);f.play().catch(()=>{f.muted=true;f.play().catch(done);});return true;
  }
  function close(){if(stage){stage.querySelector('video').pause();stage.remove();stage=null;}}
  return {scene,set,say,sync,hold,enable,open,close,state:()=>({...shown,opening:!!stage,held,lag:line?node[line.w].currentTime:null})};
})();
