// 分鏡資料：時間單位為秒。cues 是字幕，labels 是漫畫標籤（x、y 為圖片百分比）。
window.CH8={
shots:[
{id:'01',type:'video',title:'溫室停擺',cues:[{t:0,who:'',text:'深夜，校園溫室。'},{t:3.2,who:'小晴',text:'糟了！自動澆水停了！'}]},
{id:'02',type:'video',title:'大腦不見了',cues:[{t:0,who:'',text:'李老師檢查控制箱……'},{t:2.8,who:'李老師',text:'大腦不見了。'},{t:4.5,who:'李老師',text:'想救幼苗，先認識四種系統。'}]},
{id:'03',type:'comic',title:'微處理器',who:'旁白',text:'微處理器有控制器、暫存器和 ALU，負責運算。',alt:'打開的晶片裡有藍、綠、橘三個區域',labels:[{x:37.5,y:53,at:0.2,text:'控制器',c:'blue'},{x:57.5,y:46,at:0.42,text:'暫存器',c:'green'},{x:52.5,y:70,at:0.585,text:'ALU',c:'orange'}],caption:'微處理器 Microprocessor'},
{id:'04',type:'comic',title:'微控制器',who:'旁白',text:'再加上 ROM、RAM 和 I/O，就是微控制器 MCU。',alt:'一顆晶片裡有藍色核心與紫、黃、紅三個區塊',labels:[{x:50,y:50,at:.02,text:'微處理器',c:'blue'},{x:39,y:31,at:0.13,text:'ROM',c:'purple'},{x:39,y:69,at:0.29,text:'RAM',c:'yellow'},{x:61,y:69,at:0.455,text:'I/O',c:'red'}],caption:'微控制器 MCU'},
{id:'05',type:'comic',title:'微電腦',who:'旁白',text:'加上鍵盤、顯示器就是微電腦，拿來澆水太大材小用。',alt:'小宇抱著大筆電，看著一株小幼苗',labels:[{x:55,y:67,at:0.09,text:'鍵盤',c:'blue'},{x:61,y:45,at:0.2,text:'顯示器',c:'blue'}],caption:'微電腦 Microcomputer',then:'quiz'},
{id:'06',type:'video',title:'裝上 Arduino',cues:[{t:0,who:'',text:'小宇把新的控制板裝進控制箱。'},{t:3.5,who:'小宇',text:'板子上的 ATmega328 就是 MCU，試試看！'}]},
{id:'07',type:'comic',title:'嵌入式系統',who:'旁白',text:'MCU 加上輸入、輸出裝置和程式，就是嵌入式系統。',alt:'土壤濕度感測器、控制板、繼電器與水泵由左到右相連',labels:[{x:17,y:90,at:0.22,text:'輸入：土壤濕度感測器',c:'green'},{x:41,y:90,at:0.04,text:'MCU＋程式',c:'blue'},{x:62,y:90,at:0.42,text:'繼電器',c:'purple'},{x:87,y:90,at:0.37,text:'輸出：水泵',c:'red'}],caption:'嵌入式系統 Embedded System'},
{id:'08',type:'video',title:'新的線索',cues:[{t:0,who:'',text:'水霧重新灑下。'},{t:1.4,who:'李老師',text:'成功了！'},{t:2.4,who:'李老師',text:'不過……是誰拿走了晶片？'}],then:'ending'}
],
quiz:{q:'溫室只需要讀取土壤濕度、控制水泵。控制箱該裝哪一種？',options:[
{t:'微處理器',ok:false,f:'它會運算，但缺少記憶體和 I/O，不能直接連接感測器和水泵控制電路。再想想！'},
{t:'微控制器 MCU',ok:true,f:'正確！運算、記憶體和 I/O 都在同一顆晶片裡，最適合這個任務。'},
{t:'微電腦',ok:false,f:'做得到，但體積、耗電和成本都偏高，用來澆水太大材小用。再想想！'}]},
match:[
{n:'微處理器',d:'內含控制器、暫存器和 ALU，負責控制與運算'},
{n:'微控制器',d:'一顆晶片裡整合微處理器、ROM、RAM 和 I/O'},
{n:'微電腦',d:'再搭配鍵盤和顯示器，功能如同一般電腦'},
{n:'嵌入式系統',d:'MCU 加上輸入、輸出裝置和程式，執行特定功能'}],
parts:[{n:'控制器',z:0},{n:'暫存器',z:0},{n:'ALU',z:0},{n:'ROM',z:1},{n:'RAM',z:1},{n:'I/O',z:1}]
};
