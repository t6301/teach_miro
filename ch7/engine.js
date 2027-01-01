(function (root) {
  'use strict';
  const streamTypes = { '1-1':'SISD', '1-4':'SIMD', '4-1':'MISD', '4-4':'MIMD' };
  const streamTickets = [
    {name:'像素加亮', detail:'同一個加亮指令，處理四筆不同像素。', instruction:1, data:4, values:[12,20,35,40]},
    {name:'獨立工作併行', detail:'四個不同指令，分別處理各自的資料。', instruction:4, data:4, values:[4,8,12,16]},
    {name:'單筆資料驗算', detail:'一個指令處理一筆資料。', instruction:1, data:1, values:[8]},
    {name:'分類模型演示', detail:'同一筆資料，送往多個不同指令的處理單元。', instruction:4, data:1, values:[6]}
  ];
  const operations = [
    {id:'A', label:'4 × 2', deps:[], value:8},
    {id:'B', label:'20 ÷ 4', deps:[], value:5},
    {id:'C', label:'−(2 × 3)', deps:[], value:-6},
    {id:'D', label:'6 ÷ 3', deps:[], value:2},
    {id:'E', label:'A + B', deps:['A','B'], value:13},
    {id:'F', label:'C + D', deps:['C','D'], value:-4},
    {id:'G', label:'E + F', deps:['E','F'], value:9}
  ];
  function createSchedule(){return {clock:0, done:{}, history:[]};}
  function runClock(state, assignments){
    const entries=Object.entries(assignments).filter(([,v])=>v!==''&&v!==null&&v!==undefined);
    if(!entries.length)return {ok:false,message:'先把可執行工作分配到核心，再推進時脈。'};
    const cores=new Set();
    for(const [id, core] of entries){
      const op=operations.find(o=>o.id===id);
      if(!op||state.done[id]!==undefined)return {ok:false,message:'這個工作已完成或不存在。'};
      const c=Number(core);
      if(!Number.isInteger(c)||c<0||c>3)return {ok:false,message:'請選擇 CORE 0～3。'};
      if(cores.has(c))return {ok:false,message:'同一個時脈，一顆核心只能執行一項工作。'};
      cores.add(c);
      if(op.deps.some(d=>state.done[d]===undefined))return {ok:false,message:id+' 還在等 '+op.deps.join('、')+' 的前一時脈結果。'};
    }
    state.clock++;
    const executed=entries.map(([id, core])=>{
      const op=operations.find(o=>o.id===id);state.done[id]=op.value;return {id,core:Number(core),value:op.value};
    });
    state.history.push({clock:state.clock,executed});
    return {ok:true,finished:state.done.G!==undefined,result:state.done.G};
  }
  const dispatchJobs = [
    {name:'主程式 A',kind:'main',duration:4}, {name:'主程式 B',kind:'main',duration:4},
    {name:'主程式 C',kind:'main',duration:4}, {name:'主程式 D',kind:'main',duration:4},
    {name:'影像 A',kind:'video',duration:2}, {name:'影像 B',kind:'video',duration:2},
    {name:'I/O 服務',kind:'io',duration:2}, {name:'感測服務',kind:'sensor',duration:2}
  ];
  const ampRoles={main:0,video:1,io:2,sensor:3};
  function dispatch(mode, assignments){
    if(assignments.length!==dispatchJobs.length)return {ok:false,message:'八項工作都要分配。'};
    const loads=[0,0,0,0];
    for(let i=0;i<dispatchJobs.length;i++){
      const c=assignments[i];
      if(c===''||c===null||c===undefined||!Number.isInteger(Number(c))||Number(c)<0||Number(c)>3)return {ok:false,message:'八項工作都要選擇核心。'};
      if(mode==='AMP'&&Number(c)!==ampRoles[dispatchJobs[i].kind])return {ok:false,message:'AMP 分工限制：這項工作不屬於 CORE '+c+' 的指定任務。'};
      loads[Number(c)]+=dispatchJobs[i].duration;
    }
    return {ok:true,loads,total:loads.reduce((a,b)=>a+b,0),longest:Math.max(...loads)};
  }
  function arbitrate(pending, selected){
    if(selected.length!==1)return {ok:false,message:selected.length?'發生競爭：同一時段只能授權一顆核心。':'先選擇一個待處理請求。'};
    if(!pending.includes(Number(selected[0])))return {ok:false,message:'這顆核心已完成讀取，請改選待處理請求。'};
    return {ok:true,pending:pending.filter(c=>c!==Number(selected[0]))};
  }
  const bridgeJobs=[{name:'CPU',target:'north'},{name:'記憶體',target:'north'},{name:'AGP 顯示介面',target:'north'},{name:'USB',target:'south'},{name:'鍵盤',target:'south'},{name:'SATA／IDE 硬碟',target:'south'}];
  const offloadJobs=[{name:'主程式流程',target:'CPU'},{name:'遊戲路徑判斷',target:'CPU'},{name:'大量像素著色',target:'GPU'},{name:'影像重疊',target:'GPU'},{name:'感測資料收集',target:'SENSOR'}];
  function frameCost(){const pixels=4096*2160;return {pixels,perFrame:pixels*4,perSecond:pixels*4*30,budget:1000000000};}
  function cluster(groups, rows, columns, cabinets, layers, processors){
    const perGroup=1+rows*columns;
    const perProcessor=groups*perGroup;
    const processorCount=cabinets*layers*processors;
    return {cpePerGroup:rows*columns,perGroup,perProcessor,processorCount,cores:perProcessor*processorCount};
  }
  const api={streamTypes,streamTickets,operations,createSchedule,runClock,dispatchJobs,ampRoles,dispatch,arbitrate,bridgeJobs,offloadJobs,frameCost,cluster};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.CH7Engine=api;
})(typeof window!=='undefined'?window:globalThis);
