(function(){
  'use strict';
  // 每關的課本對照圖：依課本概念重新繪製，供沒有課本的學生使用。
  const F={
    streams:[['1-1','四種架構：看指令和資料各有幾筆','7-1 節，p.179–180（對應圖7-1～7-3）','SISD 是一個指令處理一筆資料。SIMD 是同一個指令同時處理多筆資料，常用在影像與編解碼。MISD 是多個指令處理同一筆資料，幾乎沒有商品採用。MIMD 是多個指令各自處理不同資料。']],
    dependency:[['2-1','七項運算的先後關係','7-1 節，p.180（對應圖7-4）','箭頭表示「要先等這個結果」。同一層的工作彼此不相依，可以同時做；下一層要等上一層完成。'],['2-2','單核心與四核心的時脈比較','7-1 節，p.181（對應表7-1）','這個範例中，單核心要 7 個時脈，四核心只要 3 個。時脈 2、3 有核心閒置，所以不會剛好快四倍。']],
    coupling:[['3-1','緊耦合：共用一個記憶體','7-1 節，p.182（對應圖7-6）','每顆核心有自己的 Cache，但共用一條匯流排和一個記憶體。記憶體一次只能給一顆核心使用，由仲裁器決定順序。'],['3-2','鬆耦合：各有自己的記憶體','7-1 節，p.182（對應圖7-5）','每個處理器有自己的記憶體、作業系統和程式，透過鏈結互相傳送資料。']],
    dispatch:[['4-1','AMP：有主從分工','7-1 節，p.183','由一個主核心負責主要任務，其他核心做特定工作，例如影音解碼或處理中斷。圖中工作數量只是示意。'],['4-2','SMP：地位平等','7-1 節，p.183','每顆核心的權限相同，由同一個作業系統分配工作。核心太多時，仍會爭用匯流排。圖中工作數量只是示意。']],
    bridges:[['5-1','傳統南北橋架構','7-1 節，p.183–184（對應圖7-7）','北橋連接 CPU、記憶體和 AGP 顯示介面等高速元件；南橋連接硬碟、USB、鍵盤、滑鼠等較慢的周邊。']],
    offload:[['6-1','三種處理器的分工','7-2 節，p.184–186（對應圖7-8、7-9）','程式中運算密集的部分約占 5%，交給 GPU；其餘依序執行的主要程式由 CPU 處理。手機也會用小型處理器收集感測資料。'],['6-2','為什麼單核心會讓畫面停格','7-2 節，p.186','照範例條件計算，只處理畫面每秒就需要約 10.6 億個週期，超過 1 GHz 單核心每秒的 10 億個週期。']],
    cluster:[['7-1','SW26010：一顆處理器有 260 核心','7-2 節，p.187（對應圖7-10）','一顆處理器分成 4 個核心組。每組有 1 個主核心 MPE，加上 8×8 共 64 個運算核心 CPE。'],['7-2','從處理器組成整套系統','7-2 節，p.188–189（對應圖7-11～7-15）','每個機架層有 256 顆處理器，每個機櫃有 4 個機架層，整套系統有 40 個機櫃。'],['7-3','臺灣案例：台灣杉二號','7-2 節，p.190（對應圖7-16、7-17）','由國家高速網路與計算中心建置，以大量 GPU 支援 AI 與科學運算。數字是課本收錄的規格。']]
  };
  const $=q=>document.querySelector(q),src=n=>'assets/fig/'+n+'.svg';
  const box=$('#figurePanel'),list=$('#figureList'),dialog=$('#figureDialog');
  let items=[],at=0;
  function show(i){
    at=(i+items.length)%items.length;const [n,title,page,text]=items[at];
    $('#figureTitle').textContent=title;$('#figureImage').src=src(n);$('#figureImage').alt=title+'。'+text;
    $('#figurePage').textContent='課本第7章 '+page;$('#figureText').textContent=text;
    $('#figureCount').textContent=(at+1)+' / '+items.length;$('#figureNav').hidden=items.length<2;
    $('#figureScroll').scrollLeft=0;if(!dialog.open)dialog.showModal();
  }
  function set(id){
    items=F[id]||[];box.hidden=!items.length;if(dialog.open)dialog.close();
    list.innerHTML=items.map(([n,title,page,text],i)=>`<figure><button type="button" data-figure="${i}" aria-label="放大：${title}"><img src="${src(n)}" alt="" loading="lazy"><span>放大 ＋</span></button><figcaption><b>${title}</b><p>${text}</p><small>課本第7章 ${page}</small></figcaption></figure>`).join('');
    list.dataset.count=items.length;
    list.querySelectorAll('button').forEach(b=>b.onclick=()=>show(Number(b.dataset.figure)));
  }
  $('#figureBtn').onclick=()=>{if(items.length)show(0);};
  $('#figurePrev').onclick=()=>show(at-1);$('#figureNext').onclick=()=>show(at+1);$('#closeFigure').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  window.CH7Figures={set,data:F};
})();
