// Урок 3. Серия испытаний Бернулли.
;(() => {
 const unit = document.querySelector('#unit-3')
 const host = document.createElement('div')
 const root = host.attachShadow({mode:'open'})
 const ids = ['','-theory','-examples','-lights','-workshop','-practice','-work','-homework'].map(x=>'lesson-3'+x)
 const titles = ['Фабрика','Ёлка','Конвейер','Гирлянда','Мастерская','Практика','Лотерея','ДЗ']
 unit.dataset.routes=ids.join(' ')
 const scenes=[
  '<path fill="#cf7584" d="M10 51V27L27 14l16 13v24M41 51V32h14v19"/><path fill="#9778dd" d="M42 31V10h8l2 21"/><path stroke="white" stroke-width="5" d="M6 29l21-17 18 16m-3-18h9M6 52h52"/><path stroke="#ffdc70" stroke-width="6" d="M18 32v7m10-7v7m8 3v7m12-13v6"/>',
  '<path fill="#38b69c" d="M32 9L17 29h7L12 41h8L7 53h50L44 41h8L40 29h7Z"/><path stroke="#eaffff" stroke-width="3" d="M18 28q14 6 28 0M13 40q19 7 38 0"/><path fill="#ffdb67" d="M32 2l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/><circle cx="27" cy="36" r="3" fill="#ff707f"/><circle cx="38" cy="47" r="3" fill="#ffda77"/>',
  '<rect x="4" y="41" rx="6" width="56" height="13" fill="#a8dafa"/><path stroke="#3b4075" stroke-dasharray="1 9" stroke-width="6" d="M12 47h43"/><path fill="#f35f81" d="M12 17h27v22H12z"/><path fill="#82e6d6" d="M41 23h14v16H41z"/><path stroke="#ffdf84" stroke-width="5" d="M25 17v21M11 22h28M25 16q-20-15-9-6l9 6q14-18 10-7Z"/>',
  '<path stroke="#ffdd89" stroke-width="3" d="M4 13Q32 37 60 13M12 19v8m20-1v9m20-16v8"/>'+['#ff7790','#ffda66','#84ebd9'].map((c,j)=>'<ellipse cx="'+(12+j*20)+'" cy="'+(j===1?44:35)+'" rx="8" ry="11" fill="'+c+'"/><circle cx="'+(10+j*20)+'" cy="'+(j===1?40:31)+'" r="2.6" fill="white"/>').join(''),
  '<path fill="#f3bd71" d="M5 31h54v24H5z"/><path stroke="#b899ff" stroke-width="6" d="M21 31V19h22v12"/><path stroke="#693768" stroke-width="4" d="M5 41h54"/><rect x="27" y="35" width="10" height="12" rx="2" fill="#fff3b0"/><path stroke="#78e6de" stroke-width="5" d="M12 30L8 13m41 17 6-20"/>',
  '<rect x="10" y="9" width="35" height="47" rx="5" fill="#bba4ff"/><path fill="#fff5df" d="M16 12h26v40H16Z"/><path stroke="#7874b3" stroke-width="3" d="M21 21h15m-15 8h12m-12 8h7"/><path fill="#ffc352" d="M32 48l2-11 19-20 7 7-20 21Z"/><path stroke="#ff8097" stroke-width="6" d="M54 19l4 4"/>',
  '<g transform="rotate(-20 32 32)"><path fill="#ffd47a" d="M5 15h54v11a6 6 0 0 0 0 12v11H5V38a6 6 0 0 0 0-12Z"/><path stroke="#97465d" stroke-dasharray="3 4" stroke-width="2" d="M44 16v32"/><path fill="#cc4162" d="M26 19l4 9 10 1-8 7 2 9-8-5-9 5 2-9-7-7 10-1Z"/></g>'
 ]
 scenes.push('<path fill="#fbe6ab" d="M12 6h40v52H12z"/><path stroke="#db3259" stroke-width="5" d="M18 7v50"/><path stroke="#233767" stroke-width="3" d="M26 20h18M26 30h18M26 40h10"/>')
 const nav = i => '<a href="#'+ids[i]+'"><svg aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" fill="none">'+scenes[i]+'</svg>'+titles[i]+'</a>'
 const fraction=(a,b)=>'<math><mfrac><mn>'+a+'</mn><mn>'+b+'</mn></mfrac></math>'
 const seq = word=>[...word].map(c=>'<b class="'+(c==='У'?'u':c==='Н'?'miss':'')+'">'+c+'</b>').join('')
 const panel = (i,html) => '<section hidden data-stage="'+i+'">'+html+'<footer>'+(i?nav(i-1):'')+(i<ids.length-1?nav(i+1):'')+'</footer></section>'
 const $ = id=>root.getElementById(id)
 const num = x=>String(+x.toFixed(9)).replace('.',',')
 const fold = (label,html)=>'<details><summary>'+label+'</summary>'+html+'</details>'
 const box = '<svg aria-hidden="true" viewBox="0 0 100 90"><path fill="#9562f2" d="M12 32H88V84H12Z"/><path fill="#593ca9" d="M68 32H88V84H68Z"/><path fill="#caa4ff" d="M6 22H94V39H6Z"/><path fill="#ffcf67" d="M42 22H58V84H42Z"/><path d="M50 22Q14 19 29 6Q40 0 50 22Q60 0 71 6Q86 19 50 22" fill="none" stroke="#ffcf67" stroke-width="6"/></svg>'
 // The stamp belongs to the outcome, not the position on the conveyor.
 const gift = outcome => box.replace('</svg>',outcome==='У' ? '<g class="stamp"><circle cx="72" cy="61" r="17" fill="#075e4e" stroke="#c5ffcf" stroke-width="2.5"/><path d="M64 61l5 5 10-12" stroke="#e8fff3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/></g></svg>' : '</svg>')
 const revealGift=i=>{
 const [light,mid,dark]=[['#fc8890','#b52648','#570d31'],['#7de6d2','#108579','#07364c'],['#a6aeff','#5044ac','#241b65']][i]
 return `<svg aria-hidden="true" viewBox="0 0 140 144"><defs>
 <linearGradient id="wrap${i}" x2="1" y2=".6"><stop stop-color="${light}"/><stop offset=".42" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/></linearGradient>
 <linearGradient id="gold${i}"><stop stop-color="#b4651d"/><stop offset=".28" stop-color="#ffe9a7"/><stop offset=".5" stop-color="#fffad4"/><stop offset=".8" stop-color="#eba142"/><stop offset="1" stop-color="#a35116"/></linearGradient>
 <pattern id="stars${i}" width="27" height="27" patternUnits="userSpaceOnUse"><path fill="#fff1ba" d="M8 3l1 5 5 1-5 1-1 5-1-5-5-1 5-1Z"/><circle cx="21" cy="21" r="1.5" fill="#fff"/></pattern></defs>
 <ellipse cx="70" cy="133" rx="63" ry="7" fill="#0005"/>
 <g stroke="#ffe0a2" stroke-width="1.3" fill="url(#wrap${i})"><rect x="17" y="58" width="106" height="73" rx="6"/><rect x="17" y="58" width="106" height="73" rx="6" fill="url(#stars${i})" opacity=".8"/>
 <path fill="url(#gold${i})" d="M58 60h24v71H58z"/><path stroke="none" fill="#220c3855" d="M17 66h106v12H17z"/>
 <g class="gift-lid"><path fill="url(#gold${i})" fill-rule="evenodd" d="M70 46C-20 50 24 -34 70 35C116 -34 160 50 70 46M60 36Q32 5 30 27Q32 37 60 36M80 36Q108 5 110 27Q108 37 80 36"/>
 <rect x="10" y="43" width="120" height="25" rx="5"/><path fill="url(#gold${i})" d="M56 43h28v25H56z"/><circle cx="70" cy="39" r="11" fill="url(#gold${i})"/></g></g></svg>`
 }
 const giftLegend='<div class="gift-legend"><span>'+gift('У')+'<b class="good">У</b> – с печатью</span><span>'+gift('Н')+'<b class="bad">Н</b> – без печати</span></div>'
 const form = (title,answer,hint)=>'<form data-answer="'+answer+'"><label>'+title+' <input autocomplete="off" placeholder="Ответ" maxlength="32"></label><button>Проверить</button><output aria-live="polite" data-hint="'+hint+'"></output></form>'
 root.innerHTML = `<style>
 :host{display:block;color:#242345;font:500 clamp(17px,1.4vw,22px)/1.5 Manrope,Arial,sans-serif}
 *{box-sizing:border-box}
 [hidden]{display:none!important}
 nav,footer,.row,form{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
 nav{margin:12px 0;gap:5px}
 button,a,summary{font:inherit;font-weight:700;cursor:pointer}
 button,a{display:inline-block;padding:10px 16px;border:0;border-radius:14px;background:#6041ce;color:white;text-decoration:none;font-size:.92em;min-height:44px}
 nav a,.soft{background:#eeebff;color:#493690}
 button:disabled{opacity:.55;cursor:default}
 nav a[aria-current],a:hover,button:hover{background:#41289b;color:white}
 footer{justify-content:flex-end;margin-top:16px}
 section:not([data-stage="7"]) footer a:last-child{margin-left:auto} footer a:first-child:before{content:"←"} section[data-stage="0"] footer a:before{content:none} section:not([data-stage="7"]) footer a:last-child:after{content:"→"} footer{justify-content:space-between}
 article,.hero,.night{border-radius:24px;padding:clamp(16px,2.4vw,36px);margin:14px 0;background:white;box-shadow:0 6px 26px #30356c11;border:1px solid #e0e2f5}
 .hero,.night{color:#fff;background:#151848;position:relative;overflow:hidden}
 .hero{background:linear-gradient(90deg,#101139f5,#191849b0 46%,transparent 80%),url("assets/winter27.webp") center/cover;min-height:clamp(320px,29vw,490px);display:flex;align-items:center}
 .hero>div{max-width:52%;z-index:1}
 .hero:before{content:"";position:absolute;inset:-120px 0 0;pointer-events:none;background:radial-gradient(circle,#fff 1px,transparent 2px) 0 0/83px 97px,radial-gradient(circle,#fffc 1px,transparent 1.6px) 0 0/61px 65px;animation:snow 8s linear infinite}
 @keyframes snow{to{transform:translateY(97px)}}
 h1,h2,p{margin:0 0 .65em}
 h1{font-size:clamp(30px,3.8vw,60px);line-height:1.08;letter-spacing:-.04em;margin:.35em 0}
 small{color:#ffdc93;font-size:14px;font-weight:800;letter-spacing:.1em}
 .hero button,.night button{background:#ffcf77;color:#241843}
 .night h2{color:#ffdc94;font-size:1.28em;margin:0 0 8px}
 .night{background:radial-gradient(ellipse at bottom,#364289,#14163d);text-align:center}
 .row{justify-content:center}
 summary{color:#5138ab;padding:10px 0}
 details,form{margin-top:14px;border-top:1px solid #e4e6f4;padding-top:10px}
 input{font:inherit;max-width:100%;width:8em;border:1px solid #9a99ba;border-radius:10px;padding:9px;accent-color:#6242ce}
 input[type=range]{width:12em;padding:0;vertical-align:middle}
 output{display:block;font-weight:700}
 output:empty{display:none}
 .math{font-size:1.18em;text-align:center;padding:12px 0;font-weight:700}
 .tree{display:block;width:min(100%,550px);margin:auto}
 .tree g{cursor:pointer}
 .belt{display:flex;justify-content:space-evenly;border-bottom:9px double #989de3;margin:20px auto;max-width:700px}
 .belt div{width:17%;padding-bottom:8px;font-weight:bold}
 .belt svg{display:block;width:100%}
 .belt .good svg,.gift-legend .good svg{filter:drop-shadow(0 3px 7px #65e8c733)}
 .belt .bad svg{opacity:.82}
 .bad{color:#ffadb9}.good{color:#80ffd3}
 .wire{display:flex;justify-content:space-around;max-width:640px;margin:36px auto 28px;border-top:4px solid #aeb8db;border-radius:40%}
 .wire button{position:relative;margin-top:20px;border-radius:50%;width:clamp(42px,11vw,76px);height:auto;aspect-ratio:1;padding:0;font-size:1.3em;background:radial-gradient(circle at 35% 25%,#fff,#ffda62 40%,#ec981d);box-shadow:0 0 27px #ffcd56aa}
 .wire button:before{content:"";position:absolute;width:38%;height:20px;bottom:98%;left:31%;background:repeating-linear-gradient(#d09a49 0 3px,#ffe0ab 3px 6px);border-radius:5px}
 .wire button[data-c="Н"]{background:#522845;border:2px solid #ff8da2;box-shadow:none;color:white}
 .wire button[data-c="?"]{background:#363766;border:2px dashed #b6c4ff;color:white;box-shadow:none}
 .balls{display:flex;gap:14px;justify-content:center;margin:24px 0}
 .balls b{display:grid;place-items:center;width:52px;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 20%,white,#c8dcff 60%,#7587c8);color:#262447}
 .balls .win{background:radial-gradient(circle at 30% 20%,#fff,#ffc445 60%,#cc7315)}

 @media(max-width:680px){.hero{background-image:linear-gradient(0deg,#101139 4%,#101139de 56%,transparent 95%),url("assets/winter27.webp");background-position:76% top;align-items:end;padding-top:145px}.hero>div{max-width:100%}nav a{font-size:15px;padding:9px}}
 @media(prefers-reduced-motion:reduce){*,:before{animation:none!important}}
 :host{color:#f5f7ff}
 nav a,.soft{color:#eef2ff;background:#152253e8;border:1px solid #aebfe668}
 nav a[aria-current],nav a:hover,button:not(.wire button):hover,footer a,footer button{color:#201939;background:linear-gradient(120deg,#ffeac1,#ffc566);box-shadow:0 3px 22px #ffc96135}
 .hero{border:none;background:none;box-shadow:none;padding:clamp(26px,5vh,80px) 0;min-height:clamp(320px,54svh,740px);text-shadow:0 3px 18px #090b29}
 .hero:before{display:none}
 .hero>div{max-width:min(55%,630px)}
 .hero h1{color:#fff7e7;font-size:clamp(42px,5.1vw,80px);letter-spacing:-.05em}
 .hero p{font-size:1.08em;line-height:1.55;text-wrap:pretty}
 article,.night{background:linear-gradient(125deg,#142354f5,#201a49ee);border:1px solid #c1d9ff59;box-shadow:0 14px 42px #05092150;backdrop-filter:blur(14px)}
 article h2,summary,.math{color:#ffdc94}
 details,form{border-color:#dbe4ff40}
 button{background:#6550c5}
 input:not([type=radio],[type=range]){background:#f3f6ff;color:#141539}
 input{accent-color:#ffc55b}
 :focus-visible{outline:3px solid #ffdb82;outline-offset:3px}
 @media(max-width:680px){
 .hero{min-height:56svh;align-items:end;padding:0 0 12px}
 .hero>div{max-width:100%;padding:16px;background:linear-gradient(100deg,#101338ef,#101338b8);border-radius:20px}
 .hero h1{font-size:clamp(32px,8vw,46px)}
 .hero p{font-size:16px}
 nav{display:grid;grid-template-columns:repeat(3,1fr);text-align:center}
 nav a{padding:10px 0;font-size:14px}
 }
 nav{display:grid;grid-template-columns:repeat(8,1fr);gap:0;margin:6px 0 12px;border-radius:22px;background:#0b1536cc;border:1px solid #bddcff40;padding:8px 0}
 nav a,nav a:hover,nav a[aria-current]{position:relative;display:grid;justify-items:center;gap:3px;background:none;border:none;box-shadow:none;padding:0;color:white;font-size:clamp(14px,1.3vw,19px)}
 nav a:not(:last-child):after{content:"";position:absolute;top:31px;left:calc(50% + 37px);width:calc(100% - 74px);border-top:3px dotted #fbd48cb5}
 nav svg{width:62px;padding:4px;border-radius:50%;background:radial-gradient(circle at 30% 15%,#4c548f,#152141);border:1px solid #adbdea;transition:transform .2s}
 nav a:is([aria-current],:hover){color:#ffdc91}
 nav a:is([aria-current],:hover) svg{border-color:#ffda80;box-shadow:0 0 15px #ffb13b69,inset 0 0 10px #ffc56155;transform:translateY(-2px)}
 footer a{color:#ffdc91;display:flex;align-items:center;gap:10px;background:#192456;border:1px solid #ffdb86}
 footer a:hover{color:white;background:#443474} footer svg{width:38px}
 article,.night{padding:clamp(15px,1.6vw,24px);margin:10px 0}
 article h2{font-size:1.28em;margin-bottom:6px}
 form{margin-top:8px;padding-top:8px}
 @media(max-width:680px){
 nav{grid-template-columns:repeat(3,1fr);row-gap:6px}
 nav svg{width:42px}
 nav a:not(:last-child):after{top:21px;left:calc(50% + 24px);width:calc(100% - 48px)}
 
 nav a{font-size:13px}
 }
 @media(prefers-reduced-motion:no-preference){section:not([hidden]){animation:arrive .24s ease-out} @keyframes arrive{from{opacity:.6;transform:translateY(6px)}}}
 .tasks{display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px;margin:12px 0}
 .tasks span{white-space:nowrap} .u{color:#86efba}.miss{color:#ffa3b2}
 .math{overflow-wrap:anywhere} .row button[aria-pressed=true]{outline:3px solid #ffdc94}
 @media(max-width:780px){nav{grid-template-columns:repeat(4,minmax(0,1fr));row-gap:8px} nav a:nth-child(4):after{display:none} nav a,nav a:hover,nav a[aria-current]{font-size:clamp(11px,3vw,15px);padding-inline:0}}
 .notes{border-left:4px solid #ffdb86}
 nav svg{width:44px} nav a:not(:last-child):after{top:22px}
 nav{padding:4px 0;margin:4px 0 6px}
 .belt{max-width:min(560px,68vh);margin:8px auto}
 .belt div{padding-bottom:3px}
 .math{padding:5px 0}
 .tree{max-height:38vh}
 #mode{color:#ffdc94;font-weight:bold;margin:10px 0}
 .wire{margin:15px auto}
 section[data-stage="3"]{display:flex;flex-direction:column}
 section[data-stage="3"] .night{order:1}
 section[data-stage="3"] .discussion{order:2}
 section[data-stage="3"] .notes{order:3}
 section[data-stage="3"] article:last-of-type:not(.notes),section[data-stage="3"] footer{order:3}
 @media(min-width:900px){
 section[data-stage="1"],section[data-stage="2"]{display:grid;grid-template-columns:1.2fr 1fr;gap:12px;align-items:start}
 section:is([data-stage="1"],[data-stage="2"])>*{grid-column:1/-1;margin:0;min-width:0}
 section:is([data-stage="1"],[data-stage="2"]) .night{grid-column:1}
 section:is([data-stage="1"],[data-stage="2"]) .notes{grid-column:2}
 }
 @media(max-width:780px){
 nav svg{width:30px;padding:1px} nav a:not(:last-child):after{display:none}
 nav{row-gap:4px} nav a,nav a:hover,nav a[aria-current]{font-size:clamp(12px,3.55vw,15px)}
 footer a{padding:7px;gap:4px;font-size:14px}footer svg{width:24px}
 .wire button{width:clamp(38px,11vw,62px)}
 .math{font-size:1.05em}
 }
 @media(max-height:800px) and (min-width:781px){
 nav svg{width:36px}nav a:not(:last-child):after{top:18px}
 article,.night{padding:12px 16px;margin:6px 0}
 :host{line-height:1.36}
 }
 .mission{position:relative;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(210px,1fr);align-items:center;gap:18px;padding:clamp(20px,2.1vw,30px);background:linear-gradient(100deg,#10173eed 5%,#181e4bdd 54%,#12183e80),url("assets/winter27.webp") 75% 55%/cover;border-color:#e8c984a0}
 .mission h1{font-size:clamp(30px,4vw,55px);color:#fff3ce;margin:0 0 10px;letter-spacing:-.03em}
 .mission p{max-width:44ch;margin:0 0 10px;font-size:1.04em}
 .mission strong{color:#ffdc94}.mission-art{display:grid;justify-items:center;gap:12px;min-width:0}
 .mission-art .deadline{font-size:clamp(18px,2.4vw,28px);font-weight:800;text-align:center;color:#ffdf91;text-shadow:0 2px 12px #02061b}
 .gift-legend{display:flex;justify-content:center;align-items:center;gap:clamp(10px,2vw,24px);flex-wrap:wrap;font-size:.84em}
 .gift-legend span{display:flex;align-items:center;gap:7px;white-space:nowrap}
 .chance-control{display:flex;align-items:center;justify-content:center;gap:6px;max-width:100%}.chance-control input{min-width:60px;width:clamp(75px,32vw,12em);flex:0 1 12em}.chance-control b{white-space:nowrap}
 .gift-legend svg{width:37px;flex-shrink:0}.mission-art .gift-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;max-width:320px;width:100%;text-align:center}
 .mission-art .gift-legend span{display:block;white-space:normal;font-size:.92em;line-height:1.25}.mission-art .gift-legend svg{width:100%;max-width:100px;display:block;margin:0 auto 5px;filter:drop-shadow(0 7px 10px #02042680)}
 .mission-art .gift-legend b{display:inline}.stage-lead{color:#ffdc94;font-weight:750;margin:0 0 4px}.bridge{margin-top:14px;padding-top:12px;border-top:1px solid #dbe4ff40}
 .rule-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}
 .rule-card{display:flex;align-items:center;gap:12px;min-height:62px;padding:12px 14px;border:1px solid #b0bde866;border-radius:14px;background:#111b43;cursor:pointer;text-align:left;line-height:1.35}
 .rule-card:has(input:checked){border-color:#ffda8b;background:#29365f;box-shadow:inset 0 0 0 1px #ffda8b;color:#ffebbb}
 .rule-card:has(input:disabled){cursor:default}.rule-card input{width:21px;height:21px;flex-shrink:0;margin:0}.rule-card span{min-width:0}
 .lottery-game{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;align-items:center;text-align:left}
 .lottery-game .balls{margin:8px 0;gap:clamp(10px,2vw,24px)}.balls b{width:clamp(50px,8vw,95px);font-size:1.4em;box-shadow:0 6px 16px #02051b77,inset 0 0 7px #fff5}
 .balls b.pending{background:#1b244d;color:#b8c5ed;box-shadow:none;border:2px dashed #8290c5}.lottery-game #result{margin:0 0 10px;min-height:2.8em}.lottery-game .row{justify-content:flex-start}
 .final-call{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}.final-call p{margin:0}.final-call button{background:linear-gradient(120deg,#ffeac1,#ffc566);color:#201939;box-shadow:0 3px 22px #ffc96135}
 #end{margin-top:16px}.finale{position:relative;isolation:isolate;overflow:hidden;min-height:clamp(400px,45vw,680px);border:1px solid #e8c984a0;border-radius:24px;padding:clamp(18px,3vw,46px);display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-start;background:#0b1536;text-align:left}
 .finale-scene{position:absolute;inset:0;z-index:-3;background:url("assets/winter27.webp") 70% center/cover no-repeat;transform:scale(1.02)}
 .finale.launch .finale-scene{background-image:url("assets/winter27-finale.webp");background-position:center}
 .finale:before{content:"";position:absolute;inset:0;z-index:-2;background:linear-gradient(0deg,#080e2df5 0%,#10173cc4 24%,transparent 65%),linear-gradient(90deg,#090f2c99,transparent 65%)}
 .finale.launch .finale-scene{animation:cinematic 1.35s ease-out both}
 .finale h2{color:#ffebc5;font-size:clamp(30px,4vw,58px);letter-spacing:-.04em;line-height:1.1;margin:0 0 8px;text-shadow:0 3px 16px #050b29}.finale p{font-size:clamp(16px,1.5vw,25px);max-width:34ch;margin:0 0 12px}.finale button{background:#ffdf91;color:#241843}
 #finale{align-items:center;text-align:center;justify-content:center}
 #finale:not(.launch):before{background:radial-gradient(ellipse,#091537eb,#09153755)}
 #finale.launch{justify-content:flex-end;padding-top:clamp(170px,24vw,350px)}
 #finale.launch:before{background:linear-gradient(transparent 30%,#06102bdd 69%,#060d23)}
 #finale p{max-width:48ch;margin:6px auto;line-height:1.35}
 .wish-choices{display:flex;justify-content:center;width:100%;gap:4%;margin:24px auto}
 #wish-choices button{width:min(30%,170px);min-width:0;padding:0;background:none;border:none;box-shadow:none;filter:drop-shadow(0 6px 12px #040722aa);transition:transform .25s}
 .wish-choices svg{display:block;width:100%;overflow:visible}
 .wish-choices .gift-lid{transition:transform .3s;transform-origin:center}
 #wish-choices button:is(:hover,:focus-visible){transform:translateY(-7px);filter:drop-shadow(0 0 14px #ffe29199)}
 #wish-choices button[aria-pressed=true] .gift-lid{transform:translateY(-26px) rotate(-12deg)}
 #finale #prize{border-radius:16px;background:linear-gradient(115deg,#ffd789,#fff1bc,#ffc569);color:#39210f;font-weight:800;padding:10px 18px;margin:10px auto}
 #finale [hidden]{display:none}
 @keyframes cinematic{from{transform:translate(75%,-8%) scale(.72);opacity:0}to{transform:scale(1.02);opacity:1}}
 #wish-text{min-height:1.5em;color:#ffebc5;font-weight:750}.finale .fireworks{position:absolute;inset:0;pointer-events:none;z-index:-1;overflow:hidden}.spark{position:absolute;width:5px;height:5px; border-radius:50%;background:var(--c);box-shadow:0 0 9px var(--c);opacity:0;animation:burst 1.55s cubic-bezier(.08,.58,.29,.98) var(--delay) both}@keyframes burst{0%{opacity:0;transform:translate(0,0) scale(.5)}12%{opacity:1}72%{opacity:.9}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.3)}}
 .finale-actions{display:flex;gap:10px;flex-wrap:wrap}.finale-actions .soft{background:#192456;color:#ffdc91}
 @media(max-width:680px){.mission{grid-template-columns:1fr;padding:20px;gap:12px}.mission-art{gap:4px}.mission-art .gift-legend{max-width:230px;gap:8px}.mission-art .gift-legend svg{max-width:62px}.rule-grid,.lottery-game{grid-template-columns:1fr;gap:8px}.rule-card{min-height:52px;padding:10px}.finale{min-height:480px;padding:18px}.finale-scene{background-position:62% center}.finale.launch .finale-scene{background-size:100% auto;background-position:center top;background-color:#080e2d}.finale:before{background:linear-gradient(0deg,#080e2dfc 0%,#10173ccf 34%,transparent 77%)}.finale.launch:before{background:linear-gradient(0deg,#080e2d 0%,#080e2d 55%,transparent 87%)}.lottery-game .row{justify-content:center}.lottery-game #result{text-align:center}}
 @media(prefers-reduced-motion:reduce){.finale.launch .finale-scene,.spark{animation:none!important}.wish-choices button,.wish-choices .gift-lid{transition:none!important}}
 [hidden]{display:none!important}
 section>article,section>.night{padding:20px 24px;margin:14px 0;background-color:#151d46f5}
 section>article:not(.mission):not(.notes) h2{color:#fff6e5}
 section>article h2,.night h2{margin:0 0 12px;line-height:1.24;overflow-wrap:anywhere}
 section>article.talk{border-left:4px solid #88cfff}
 section>article.do{border-left:4px solid #af98ff}
 section>.notes{border:1px solid #e6bc6c;border-left:4px solid #ffdb86;background:#211e43}
 .notes .math, #math,#lightResult{font-size:1.35em;padding:12px 0;color:#ffe4a0}
 li+li{margin-top:8px}
 nav a[aria-current] svg{outline:2px solid #ffdf95;box-shadow:0 0 14px #ffcf7855}
 nav a[aria-current]{color:#ffe49e;text-decoration:underline;text-underline-offset:4px}
 footer a:first-child:not(:only-child),section[data-stage="7"] footer a,.night button[aria-pressed=false],.night button.soft{background:#1b2956;color:#ffecbf;border:1px solid #afbde1;box-shadow:none}
 .night button[aria-pressed=true]:not([data-c]){box-shadow:0 0 0 2px #fff3cc}
 section form{display:grid;grid-template-columns:minmax(0,1fr) 8em auto;gap:8px 12px}
 section form label{display:block}
 section form output{grid-column:1/-1}
 output:empty{display:none}
 input[aria-invalid=true]{outline:3px solid #ff95a8}
 input[aria-invalid=false]{outline:3px solid #58dbb3}
 input[aria-invalid]:focus-visible{outline-offset:4px}
 .pairs,.events{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
 .events{grid-template-columns:repeat(3,1fr)}
 #chance{height:44px;width:min(45%,270px)}
 #pq{white-space:pre;font-size:1.15em;color:#ffe4a0}
 #wire{margin-bottom:40px}
 #wire button{min-width:44px}
 #wire button:after{content:attr(data-num);position:absolute;top:105%;left:0;width:100%;font-size:16px;color:#fff}
 #wire button[data-c="?"]{border:2px dashed #bceaff;background:#294a77;color:white;box-shadow:0 0 12px #61adff60}
 #words{display:grid;grid-template-columns:repeat(auto-fit,minmax(6em,1fr));gap:10px;margin-top:12px}
 #variants{margin:10px 0}
 table{width:100%;border-collapse:collapse;text-align:left}
 td,th{padding:8px 4px;border-bottom:1px solid #ffffff38}
 #memo .notes{border:0;border-bottom:1px solid #ffffff44;box-shadow:none;background:none;padding:14px 0;border-radius:0}
 #memo h2{font-size:1.12em}
 .final-call{display:block;text-align:center}
 #wish-choices b{display:inline-block;color:#fff4ce;font-size:22px}
 #certainty{color:#ffdc91;font-weight:bold}
 @media(prefers-reduced-motion:no-preference){
 #wish-choices:has([aria-pressed=true]) button[aria-pressed=false]{opacity:.18;transition:opacity .4s}
 #wish-choices button[aria-pressed=true]{transform:translateX(var(--shift,0)) scale(1.12);transition:transform .65s;filter:drop-shadow(0 0 20px gold)}
 #wish-choices button:first-child{--shift:113%}#wish-choices button:last-child{--shift:-113%}
 #wish-choices button[aria-pressed=true] .gift-lid{transition-delay:.45s}
 .balls b:not(.pending){animation:popIn .32s ease-out}
 @keyframes popIn{from{transform:translateY(-15px);opacity:0}}
 }
 @media(min-width:900px){
 section:is([data-stage="1"],[data-stage="2"]) .night{grid-row:span 2}
 section:is([data-stage="1"],[data-stage="2"]) .talk{grid-column:2}
 :host-context(:fullscreen) section{font-size:1.15em}
 }
 @media(max-width:780px){
 nav{grid-template-columns:repeat(8,1fr);row-gap:8px}
 nav a{grid-column:span 2}

 section>article,section>.night{padding:16px;margin:12px 0}
 section form{grid-template-columns:minmax(0,1fr) auto;gap:10px}
 section form label{grid-column:1/-1;display:block}
 section form input{width:100%;min-width:0}
 section form button{grid-column:2;padding:8px 12px}
 .events{grid-template-columns:1fr}
 .mission h1{font-size:1.55em}
 .mission{gap:4px;padding:16px}
 .pairs{font-size:.92em}
 .math{overflow-wrap:anywhere}
 }
 .night .zoom-card{background:#243660;color:#e3ecff}
 #levels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #levels button{padding:7px 3px;height:100%}
 .zoom-card{float:right;display:grid;place-items:center;width:44px;height:44px;padding:0;margin:-6px -6px 4px 8px;background:#243660;color:#e3ecff;border:1px solid #ffffff36}
 .zoom-card svg{width:20px;height:20px}
 dialog{width:min(1120px,96vw);max-width:96vw;max-height:94dvh;padding:14px;background:#101735;color:white;border:1px solid #ffdc94;border-radius:22px;font:inherit;overscroll-behavior:contain}
 dialog::backdrop{background:#050a20ef}
 dialog .zoom-card{display:none}
 dialog>header{position:sticky;top:-14px;z-index:5;display:flex;gap:8px;align-items:center;background:#101735;padding:8px 0}
 dialog>header button{padding:8px 14px}
 dialog>header span{flex:1}
 dialog>article,dialog>.night{font-size:clamp(17px,2.1vw,32px);line-height:1.55;padding:clamp(14px,3vw,42px);background:#192449;color:white}
 dialog .notes .math{font-size:1.55em}
 dialog h2{overflow-wrap:anywhere}
 dialog form label{display:block}
 dialog form input{max-width:100%}
 @media(max-width:680px){
 dialog{padding:8px}
 dialog>header{top:-8px}
 dialog>header button{padding:6px 10px}
 .zoom-card{margin:-5px -5px 2px 6px}
 #levels button{font-size:14px}
 #levels{clear:both;padding-top:6px}
 #wire button{min-width:42px}
 .night:has(#levels)>.zoom-card{margin-bottom:0}
 #wire{gap:4px}
 #wire button{flex-shrink:0}
 }
 nav a{min-width:0}
 @media(min-width:781px) and (max-width:1080px){nav a,nav a:hover,nav a[aria-current]{font-size:1.32vw}}
 @media(max-width:420px){nav a,nav a:hover,nav a[aria-current]{font-size:2.95vw}}
 #bench button{min-width:0;width:min(11vw,66px)}
 #found{margin:12px auto;letter-spacing:.08em}
 #found span,#pathList span{white-space:nowrap}
 #mirror button:disabled{opacity:1;cursor:default}
 @media(max-width:520px){section[data-stage="1"] table :is(th,td){padding:4px 2px;font-size:.84em}}

 .notes summary{color:#ffdc91;font-weight:750}
 #calc{overflow-wrap:anywhere}
 section[data-stage="2"] .night{grid-row:auto}
 section[data-stage="2"] .notes{grid-column:1/-1}
  </style><nav aria-label="Новогодняя серия">${ids.map((_,i)=>nav(i)).join('')}</nav>
 ${panel(0,`<article class="mission"><div><h1>Операция «Новый год»</h1><p>Скоро сани Деда Мороза отправятся в путь. На фабрике автомат ставит на коробки праздничную печать, но иногда даёт сбой.</p><b>Насколько надёжно работает автомат?</b></div><div class="mission-art">${giftLegend}</div></article>
 <article><h2>Разминка. Первый успех</h2>Автомат ставит печать на коробку с вероятностью 0,6. Попытки независимы. Автомат работает до первой удачи.
 ${form('1) Какова вероятность неудачи?',.4,'Вычтите вероятность успеха из единицы.')}
 ${form('2) Какова вероятность поставить печать с третьей попытки?',.096,'Сначала две неудачи, затем успех.')}
 ${form('3) Какова вероятность, что потребуется больше двух попыток?',.16,'Достаточно знать результаты первых двух попыток.')}
 </article><article><h2>Новый режим работы</h2>Теперь на конвейере пять коробок. Автомат обрабатывает каждую ровно один раз независимо от результатов предыдущих попыток. Сколько разных последовательностей получится?</article>`)}
 ${panel(1,`<article><h2>Ёлка испытаний</h2>Начнём с двух коробок. Коробка получает печать (У) или остаётся без неё (Н). Запишите все последовательности. Добавьте третью коробку. Как изменится число путей? Вернитесь к партии из пяти коробок.</article>
 <div class="night"><h2>Число коробок</h2><div class="row" id="levels" aria-label="Количество коробок" role="group">${[1,2,3].map(n=>`<button>${n} ${n===1?"коробка":"коробки"}</button>`).join("")}</div><input hidden id="depth" value="2"><div id="tree"></div><details><summary>Сверить пути</summary><div class="row" id="paths"></div><p id="count"></p></details></div>
 <article class="notes"><h2>В тетрадь. Определение</h2>
 <b>Серией испытаний Бернулли</b> называют последовательность из <i>n</i> независимых испытаний с двумя исходами – успехом и неудачей. Вероятность успеха одинакова во всех испытаниях.
 <p><i>p</i> – вероятность успеха (У).<br><b>q = 1 − p</b> – вероятность неудачи (Н).</p></article>
 <article class="notes"><h2>В тетрадь. Число элементарных событий</h2>Каждая последовательность результатов – одно элементарное событие серии. Число таких последовательностей для <i>n</i> испытаний<div class="math">N = 2<sup>n</sup></div></article>
 <article><h2>Обсудим устно</h2>Почему с каждой новой коробкой число путей удваивается?
 ${fold('Разбор','Каждый путь можно продолжить двумя способами – У или Н. Один полный путь задаёт элементарный исход серии. Например, УН и НУ – разные исходы. При p = 0,5 все пути равновероятны.<table><tr><th>Испытания</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>n</td></tr><tr><th>Пути</th><td>2</td><td>4</td><td>8</td><td>16</td><td>32</td><td>2<sup>n</sup></td></tr></table>')}
 <ol><li>Сколько путей для четырёх коробок?</li><li>А для семи?</li><li>Сколько коробок проверили, если путей 32?</li></ol>
 ${fold('Сверка','16, 128 и 5 соответственно.')}</article>`)}
 
 ${panel(2,`<article><h2>Проверка упаковки</h2>На фабрике установили новый автомат. Он ставит печать на каждую из пяти коробок независимо от остальных с вероятностью 0,8. Какова вероятность того, что печать получат только первая, третья и четвёртая коробки?</article>
 <div class="night"><h2>Партия из пяти коробок</h2><div id="pq"></div><div class="row"><button id="minus" aria-label="Уменьшить вероятность">−</button><input aria-label="Вероятность успеха" id="chance" type="range" min="1" max="9" value="8"><button id="plus" aria-label="Увеличить вероятность">+</button></div><div class="belt" id="boxes"></div>
 <details id="beltSolve"><summary>Разбор</summary>Испытания независимы. Перемножим вероятности исходов в порядке следования коробок.<div id="calc" class="math"></div><div id="math" class="math" aria-live="polite"></div>
 <div class="row"><button id="run">Новая партия</button><button id="swap" class="soft">Изменить порядок</button><button id="original" class="soft">К условию</button></div><div id="same"></div></details></div>

 <article class="talk"><h2>Обсудим устно</h2>Откройте разбор и нажмите «Изменить порядок». Почему вероятность осталась прежней?
 ${fold('Разбор','Испытания независимы, поэтому вероятности отдельных исходов перемножаем. При перестановке меняется только порядок множителей. Сколько бы раз мы ни переставляли У и Н, число множителей p и q остаётся прежним.')}
 <p>А если число успехов изменится? Сравните два исхода для трёх коробок при выбранном p.</p>
 <details><summary>Сравнить</summary><div class="math" id="contrast"></div>Все восемь путей равновероятны только при p = 0,5.</details></article>
 <article class="notes"><details><summary>В тетрадь. Вероятность одной последовательности</summary><p>Если в заданной последовательности из <i>n</i> испытаний Бернулли <i>k</i> успехов и <i>n − k</i> неудач, то её вероятность равна</p>
 <div class="math">P = p<sup>k</sup> · q<sup>n − k</sup></div>В одной серии последовательности с одинаковым числом успехов равновероятны.</details></article>
 <article><h2>Практика</h2>Запишите вероятность каждой последовательности через p и q.
 <div class="pairs">${["В тетради","Устно"].map((t,j)=>`<div><b>${t}</b>${["УУН","НУНН","УНУНУ","ННННН","УУУУ","НУУННУ"].slice(j*3,j*3+3).map((w,i)=>`<p>${1+i+j*3}) ${seq(w)} <span hidden> = ${["p²q","pq³","p³q²","q⁵","p⁴","p³q³"][i+j*3]}</span></p>`).join("")}</div>`).join("")}</div>
 <button id="verify" aria-expanded="false">Показать ответы</button></article>`)}
 ${panel(3,`<article><h2>Проверка гирлянды</h2>Подарки упакованы. Мастер проверяет гирлянду для саней. Каждая из трёх лампочек загорается независимо от остальных с вероятностью 0,8. Помощники Деда Мороза предложили три условия успешной проверки.<ol><li>Горят только первая и вторая лампочки.</li><li>Горят первая и вторая. Состояние третьей не важно.</li><li>Горят ровно две лампочки из трёх.</li></ol>Для каждого условия выпишите подходящие пути и найдите вероятность успешной проверки.</article>
 <div class="night"><div class="row"><button id="three">3 лампочки</button><button id="size">5 лампочек</button></div><p>Какие лампочки горят?</p><div class="events"><button id="only">Только первые две</button><button id="any">Первые две, остальные любые</button><button id="two">Ровно две</button></div>
 <p id="mode" aria-live="polite"></p><div class="wire" id="wire"></div>Нажмите на лампочку, чтобы изменить условие.<br>У – горит, Н – не горит, ? – любой исход<details id="lightSolve"><summary>Разбор</summary><div id="variants" class="row"><button id="prev" aria-label="Предыдущий вариант">←</button><span id="variant"></span><button id="next" aria-label="Следующий вариант">→</button></div>
 <div id="words"></div><div id="lightResult" class="math" aria-live="polite"></div></details></div>
 <article class="discussion"><h2>Три лампочки. Обсудим устно</h2><ol><li>Когда могут гореть все три лампочки?</li><li>Когда вторая может не гореть?</li><li>Что меняет слово «только»?</li><li>Откуда в третьем случае появляется множитель 3?</li></ol>
 ${fold('Разбор трёх условий',`<p>Полные последовательности несовместны, поэтому их вероятности складываем.</p>
 <p>Горят <b>только первые две</b> – ${seq('УУН')}. Один путь, P = p²q.</p>
 <p>Горят <b>первые две</b> – ${seq('УУ?')}. Подходят ${seq('УУУ')} и ${seq('УУН')}. Складываем вероятности несовместных исходов.</p>
 <div class="math">p³ + p²q = p²(p + q) = p²</div>
 <p>Горят <b>ровно две</b> – ${seq('УУН')}, ${seq('УНУ')}, ${seq('НУУ')}. Каждый путь даёт p²q, всего p²q + p²q + p²q = 3p²q.</p>
 Знак «?» означает, что допустимы оба исхода. Такая позиция даёт множитель p + q = 1.`)} </article>
 <article class="notes"><details><summary>В тетрадь. Вероятность события</summary>
 <p>Вероятность события равна сумме вероятностей всех благоприятных для него элементарных событий.</p>Если каждая из <i>m</i> благоприятных последовательностей содержит ровно <i>k</i> успехов в серии из <i>n</i> испытаний Бернулли, то<div class="math">P(A) = m · p<sup>k</sup> · q<sup>n − k</sup></div><i>m</i> – число благоприятных последовательностей.</details></article>

 `)}
 ${panel(4,`<article><h2>Мастерская. Большая гирлянда</h2>Для узора на санях должны гореть ровно две лампочки из пяти. Сколько разных узоров можно получить? Сначала найдите все узоры для четырёх лампочек, затем для пяти.</article>
 <div class="night"><h2>Соберите все узоры</h2><div class="row"><button id="fourBulbs">4 лампочки</button><button id="fiveBulbs">5 лампочек</button></div>
 Включите две лампочки и сохраните узор. Меняйте их расположение, пока не найдёте все варианты.
 <div class="wire" id="bench"></div><div class="row"><button id="addPath">Добавить</button><button id="checkPaths" class="soft">Проверить набор</button><button id="clearPaths" class="soft">Очистить</button></div>
 <p id="pathStatus" role="status"></p><div id="found" class="row"></div>
 <details id="pathKey"><summary>Сверка</summary><div id="pathList"></div></details></div>
 <article><h2>Пять лампочек</h2>Как убедиться, что ни один узор не пропущен? Найдите вероятность того, что загорятся ровно две лампочки, если каждая загорается независимо с вероятностью 0,8.
 ${fold('Разбор','Зафиксируем номер первой горящей лампочки слева. Вторую выбираем только правее неё.<table><tr><th>Первая</th><th>Вторая</th><th>Путей</th></tr><tr><td>1</td><td>2, 3, 4, 5</td><td>4</td></tr><tr><td>2</td><td>3, 4, 5</td><td>3</td></tr><tr><td>3</td><td>4, 5</td><td>2</td></tr><tr><td>4</td><td>5</td><td>1</td></tr></table><div class="math">4 + 3 + 2 + 1 = 10<br>P = 10 · p²q³ = 0,0512</div>Почему нельзя делить 10 на 32?'+fold('Объяснение','При p = 0,8 у разных путей могут быть разные вероятности. Например, УУУУУ вероятнее ННННН.'))}</article>
 <article><h2>Самостоятельно</h2>Найдите число последовательностей перебором. Сколько путей подходит в каждом случае?<ol><li>Один успех из пяти.</li><li>Четыре из пяти.</li><li>Два из шести.</li><li>Четыре из шести.</li><li>Три из шести.</li></ol>
 ${fold('Сверка','1) 5　 2) 5　 3) 15　 4) 15　 5) 20<p>В последнем случае сгруппируйте пути по месту первого успеха. Получится 10 + 6 + 3 + 1 = 20.</p>')}
 <h3>Почему ответы в заданиях 3 и 4 совпадают?</h3>Замените каждый успех неудачей и наоборот.<div class="wire" id="mirror"></div><button id="invert">Поменять У и Н</button>
 ${fold('Объяснение','Каждому пути с двумя успехами соответствует ровно один путь с четырьмя. Повторная замена возвращает исходный путь.')}</article>
 <article><h2>Главная ёлка</h2>На ёлке 20 лампочек. По рисунку должны гореть ровно 8. Как посчитать все варианты без полного перебора? К этому вопросу вернёмся на следующем уроке.</article>`)}
 ${panel(5,`<article><h2>Задача 1. Устно</h2>У гирлянды 64 возможные последовательности. Сколько в ней лампочек?
 ${form('Число лампочек',6,'Какую степень двойки нужно взять?')}</article>
 <article><h2>Задача 2. Вместе с классом</h2>В мешке три красных и пять золотых шаров. Четыре раза наугад достают по шару, каждый раз возвращая его и перемешивая шары.<p>Найдите вероятность достать красный шар <b>только в первый, третий и четвёртый раз</b>.</p>
 ${fold('Разбор','Успех – красный шар. После возврата состав прежний.<div class="math">p = '+fraction(3,8)+', q = '+fraction(5,8)+'<br>'+seq('УНУУ')+'　 P = p³q = '+fraction(135,4096)+'</div>')}</article>
 <article><h2>Задача 3. Решите самостоятельно</h2>В снежном тире у игрока пять независимых бросков. Вероятность попадания при каждом броске равна 0,7. Найдите вероятность попасть только при втором и четвёртом бросках.
 ${fold('Сверка',seq('НУНУН')+'<br>P = 0,7² · 0,3³ = 0,01323')}</article>
 <article><h2>Задача 4. Сигнальные огни</h2>На воротах фабрики четыре огня. Каждый независимо загорается с вероятностью 0,6. Сани получают разрешение на выезд тогда и только тогда, когда горят ровно три огня. Выпишите подходящие последовательности.
 ${form('а) Сколько путей подходит?',4,'Выберите место единственного погасшего огня.')}
 ${form('б) Какова вероятность одного такого пути?',.0864,'Перемножьте три вероятности успеха и одну вероятность неудачи.')}
 ${form('в) Какова вероятность получить разрешение?',.3456,'Сложите вероятности всех подходящих путей.')}
 </article>
 <article><details><summary>Проверьте себя</summary>Первый автомат независимо проверяет четыре коробки. Вероятность печати на каждой равна 0,6.
 <p>1) Сколько всего последовательностей?</p><p>2) Найдите вероятность ${seq('НУУН')}.</p><p>3) Найдите вероятность того, что печать есть на первых двух коробках, а остальные исходы любые.</p>
 ${fold('Сверка','1) 16<br>2) p²q² = 0,0576<br>3) p² = 0,36')}</details></article>
 <article>${fold('Дополнительно','<h3>Упаковка подарков</h3>Автомат независимо упаковывает четыре подарка с вероятностью успеха 0,9 для каждого. Найдите вероятности трёх событий – все упакованы успешно, ни один не упакован успешно, ошибка только в последнем подарке.'+fold('Сверка','0,6561　 0,0001　 0,0729')+'<h3>Новогодние ленты</h3><p>На складе три золотые и две синие ленты. Достают две подряд без возвращения. Можно ли применить формулу для серии испытаний Бернулли? Объясните ответ.</p>'+fold('Сверка','Нет. Состав лент меняется. Вероятность достать золотую ленту второй зависит от цвета первой.'))}</article>`)}
 ${panel(6,`<article><h2>Лотерея перед отправлением</h2>В мешке один золотой и три серебряных шара. Трижды достаём шар наугад с возвращением и перемешиванием. Золотой шар – успех. p = ${fraction(1,4)}, q = ${fraction(3,4)}.<p>Дед Мороз добавил четвёртое правило. Теперь для выигрыша достаточно хотя бы один раз вытянуть золотой шар. Какова вероятность такого выигрыша?</p>
 <p><b>Какое условие даёт наибольшую вероятность выигрыша?</b> Рассчитайте вероятности и выберите условие до первого извлечения.</p>
 <div id="rules"></div>${fold('Сверить вероятности','1) УНН　 pq² = '+fraction(9,64)+'<br>2) У??　 p = '+fraction(16,64)+'<br>3) УНН, НУН, ННУ　 3pq² = '+fraction(27,64)+'<br>4) Все пути, кроме ННН　 1 − q³ = '+fraction(37,64)+'<p>Четвёртое правило выгоднее. Даже при таком выборе можно проиграть.</p>')}</article>
 <div class="night lottery-game"><div><div id="draws" class="balls" aria-label="Результаты трёх извлечений"></div><div style="text-align:center;font-size:.85em">У – золотой, Н – серебряный</div></div><div><p id="result" aria-live="polite"></p><div class="row"><button id="draw">Достать шар</button><button id="reset" class="soft">Сыграть ещё раз</button></div></div></div><article><h2>Обсудим устно</h2>Гарантирует ли выбор самого вероятного события выигрыш?</article>
 <article><h2>Четвёртое правило</h2>Какая последовательность означает, что золотой шар не выпал ни разу? Как через вероятность проигрыша найти вероятность выигрыша?
 ${fold('Разбор','Все три раза выпадет серебряный шар. Вероятность этого события равна q³. Поэтому P = 1 − q³ = '+fraction(37,64)+'. Для n независимых испытаний вероятность всех неудач равна q<sup>n</sup>. Вычтем её из единицы.')}</article>
 <article class="notes"><h2>В тетрадь. Хотя бы один успех</h2>Вероятность хотя бы одного успеха в серии из <i>n</i> испытаний Бернулли с вероятностью неудачи <i>q</i> равна
 <div class="math">P = 1 − q<sup>n</sup></div></article>
 <article><details><summary>Последняя партия</summary>Вернёмся к первому автомату. Он обрабатывает пять коробок независимо друг от друга. Какова вероятность, что первая печать появится на третьей коробке, если p = 0,6? Почему результаты последних двух проверок не важны?<details><summary>Показать решение</summary>${seq('ННУ??')}. У двух свободных позиций четыре продолжения. Их суммарный вклад даёт множитель (p + q)² = 1.
 <div class="math">P = q²p = 0,4² · 0,6 = 0,096</div></details></details>
 </article>
 <article class="final-call"><div><h2>Миссия выполнена!</h2><p>В санях остались три подарка с пожеланиями для вас.</p></div><button id="send">Выбрать подарок</button></article>
 <div id="end" hidden><div class="finale" id="finale"><div class="finale-scene" aria-hidden="true"></div><div class="fireworks" id="fireworks" aria-hidden="true"></div><h2 id="final-title">Подарок на удачу</h2><p id="final-copy">Выберите коробку и откройте своё пожелание на 2027 год.</p><div id="wish-choices" class="wish-choices">${[1,2,3].map(i=>`<button data-wish="${i-1}" aria-label="Открыть подарок ${i}" aria-pressed="false">${revealGift(i-1)}<b>${i}</b></button>`).join('')}</div><p id="wish-text" aria-live="polite"></p><p id="prize" hidden>Приз для всего класса! На каникулах домашнего задания нет.</p><p id="certainty" hidden>P(успех) = 1</p></div></div>`)}
 ${panel(7,`<article><details><summary>Конспект урока</summary><div id="memo"></div></details></article>
 <article id="assignment"><h2>Домашнее задание на каникулы</h2>Запишите решения в тетради к первому уроку после каникул. Во второй задаче выпишите все подходящие последовательности.</article><article id="holiday" hidden><h2>Поздравляем, 9Б!</h2>Вы выиграли каникулы без домашнего задания. Отдыхайте и набирайтесь сил! <p><button id="optional" aria-expanded="false">Задания для желающих</button></p></article>

 <article><h2>1. Новогодняя почта</h2>Сортировщик независимо читает адрес на каждой из шести открыток с вероятностью 0,8.
 <p>а) Сколько последовательностей успехов и неудач возможно?</p><p>б) Найдите вероятность того, что автомат не прочитал только второй и пятый адреса.</p></article>
 <article><h2>2. Фонари на катке</h2>Три фонаря включаются независимо, каждый с вероятностью 0,7. Найдите вероятность каждого события.
 <p>а) Горят <b>только первый и третий</b> фонари.</p><p>б) Горят первый и третий, состояние второго любое.</p><p>в) Горят <b>ровно два</b> фонаря.</p></article>
 <article><h2>3. Рождественский мешок</h2>В мешке два золотых шара и три синих. Трижды достают наугад по шару, каждый раз возвращая его и перемешивая шары.<p>а) Найдите вероятность достать золотой шар хотя бы один раз.</p><p>б) Объясните, почему без возвращения вероятность успеха при следующем извлечении зависит от предыдущего результата.</p></article>
 <article><h2>4. Праздничная иллюминация</h2>Гирлянда состоит из шести лампочек. Сколькими способами можно включить ровно указанное число лампочек?<p>а) Одну.　 б) Две.　 в) Четыре.　 г) Пять.</p>Объясните, почему некоторые ответы совпадают.</article>
 <article>${fold('Сверка ответов','<table><tr><th>№</th><th>а</th><th>б</th><th>в</th></tr><tr><td>1</td><td>64</td><td>0,016384</td><td>–</td></tr><tr><td>2</td><td>0,147</td><td>0,49</td><td>0,441</td></tr></table><p>3. а) 0,784.</p>б) Если первым вынули золотой шар, остаётся один золотой из четырёх. Если синий – два из четырёх.<p>4. а) 6　 б) 15　 в) 15　 г) 6.</p>Если поменять состояния всех лампочек на противоположные, каждый узор с одной горящей лампочкой перейдёт в узор с пятью, а с двумя – в узор с четырьмя. Такая замена обратима.')}</article>`)}
`
 for(const note of root.querySelectorAll('.notes')) $('memo').append(note.cloneNode(true))
 for(const d of $('memo').querySelectorAll('details')){
  const h=document.createElement('h2')
  h.textContent=d.querySelector('summary').textContent
  d.querySelector('summary').replaceWith(h)
  d.replaceWith(...d.childNodes)
 }
 for(const h of $('memo').querySelectorAll('h2')) h.textContent=h.textContent.replace('В тетрадь. ','')
 const answerKey='axiom.bernoulli.3.winter.answers.v1'
 const forms=Array.from(root.querySelectorAll('form'))
 const stateKey=answerKey+'.state'
 let state={}
 try{state=JSON.parse(sessionStorage.getItem(stateKey))||{}}catch{}
 // The final three inputs now belong to a different practice problem.
 if(!state.signalTask){
  try{
   const previous=JSON.parse(sessionStorage.getItem(answerKey)||'[]')
   sessionStorage.setItem(answerKey,JSON.stringify(previous.slice(0,4)))
  }catch{}
  state.checked=state.checked?.slice(0,4)
  state.signalTask=true
 }
 function save(patch){
  Object.assign(state,patch)
  try{sessionStorage.setItem(stateKey,JSON.stringify(state))}catch{}
 }
 function rememberChecks(){save({checked:forms.map(f=>!!f.querySelector('output').textContent)})}
 forms.forEach(f=>{
  const label=f.querySelector('label')
  label.after(label.querySelector('input'))
 })
 function keepAnswers(){
  try{sessionStorage.setItem(answerKey,JSON.stringify(forms.map(f=>f.querySelector('input').value)))}catch{}
 }
 try{
  const saved=JSON.parse(sessionStorage.getItem(answerKey)||'[]')
  forms.forEach((f,i)=>{if(typeof saved[i]==='string')f.querySelector('input').value=saved[i]})
 }catch{}
 const all = n=>Array.from({length:2**n},(_,i)=>i.toString(2).padStart(n,'0').replaceAll('0','У').replaceAll('1','Н'))
 const k = w=>w.split('У').length-1
 const power = (x,n)=>n===0?'':n===1?x:x+'<sup>'+n+'</sup>'
 const prob = w=>[power('p',k(w)),power('q',w.split('Н').length-1)].filter(Boolean).join(' · ')||'1'
 const mass = (w,p)=>p**k(w)*(1-p)**(w.length-k(w))
 let chosen='УНУ'
 function tree(){
  const n=+$('depth').value

  let edges='',nodes=''
  for(let i=1;i<=n;i++) all(i).forEach((w,j)=>{
   const x=(j+.5)*480/2**i,y=32+72*i,px=(Math.floor(j/2)+.5)*960/2**i
   const active=chosen.startsWith(w),c=w.at(-1)
   if(i===n) nodes+='<g transform="translate('+(x-19)+' '+(y+28)+') scale(.38)">'+box.slice(box.indexOf('>')+1,-6)+'</g>'
   edges+='<path d="M'+px+' '+(y-72)+'L'+x+' '+y+'" stroke="'+(active?'#ffda78':'#679aaf')+'" stroke-width="'+(active?6:3)+'"/>'
   nodes+='<g data-w="'+w+'" transform="translate('+x+' '+y+')"><circle r="23" fill="'+(c==='У'?'#08705d':'#ad254d')+'" stroke="'+(active?'#ffdf89':'#fff')+'" stroke-width="3"/><text y="9" fill="white" text-anchor="middle" font-size="26">'+c+'</text></g>'
  })
  $('tree').innerHTML='<svg class="tree" viewBox="0 0 480 '+(102+n*72)+'" aria-label="Дерево испытаний">'+edges+nodes+'<path fill="#ffda78" d="M240 4l8 18 21 2-16 14 5 20-18-11-18 11 5-20-16-14 21-2z"/></svg>'
  $('paths').innerHTML=all(n).map(w=>'<button data-w="'+w+'" aria-pressed="'+chosen.startsWith(w)+'">'+w+'</button>').join('')
  Array.from($('levels').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===n)))
  $('count').innerHTML='Число путей N = 2<sup>'+n+'</sup> = '+2**n+'<br>Выбран путь '+chosen.slice(0,n)
  save({n,chosen})
 }
 $('levels').onclick=e=>{
  const i=Array.from($('levels').children).indexOf(e.target)
  if(i<0)return
  $('depth').value=i+1;tree()
  if(!motion.matches)$('tree').animate([{opacity:.4},{opacity:1}],300)
 }
 for(const id of ['paths','tree']) $(id).onclick=e=>{
  const w=e.target.closest('[data-w]')?.dataset.w
  if(w){chosen=w+chosen.slice(w.length);tree();if(id==='paths') $('paths').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }
 $('depth').value=state.n||2;chosen=state.chosen||chosen;tree()
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let batch='УНУУН'
 function conveyor(animate=false){
  const p=$('chance').value/10
  $('pq').textContent='p = '+num(p)+'    q = '+num(1-p)
  $('minus').disabled=p===.1;$('plus').disabled=p===.9
  $('contrast').innerHTML=seq('УУУ')+' – '+num(p)+'³ = '+num(p**3)+'<br>'+seq('ННН')+' – '+num(1-p)+'³ = '+num((1-p)**3)
  save({batch,chance:$('chance').value})
  $('boxes').innerHTML=[...batch].map(c=>'<div class="'+(c==='У'?'good':'bad')+'">'+gift(c)+c+'<br>'+(c==='У'?'p':'q')+'</div>').join('')
  if(animate&&!motion.matches) Array.from($('boxes').children).forEach((el,i)=>el.animate([{transform:'translateX(-140%)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:i*100,fill:'backwards'}))
  $('math').innerHTML='n = 5, k = '+k(batch)+', n − k = '+(5-k(batch))+'<br>P = '+prob(batch)+' = '+num(mass(batch,p))
  $('calc').innerHTML='P = '+[...batch].map(c=>c==='У'?'<b class="u">p</b>':'<b class="miss">q</b>').join(' · ')+' = '+prob(batch)+'<br>'+[...batch].map(c=>num(c==='У'?p:1-p)).join(' · ')
  $('swap').disabled=[0,5].includes(k(batch))
  $('same').textContent=$('swap').disabled?'Все исходы одинаковы. Перестановка ничего не изменит.':''
 }
 $('original').onclick=()=>{$('chance').value=8;batch='УНУУН';conveyor()}
 $('run').onclick=()=>{batch=Array.from({length:5},()=>Math.random()<$('chance').value/10?'У':'Н').join('');conveyor(true)}
 $('swap').onclick=()=>{
  const options=all(5).filter(w=>w!==batch&&k(w)===k(batch))
  const old=batch
  batch=options[Math.floor(Math.random()*options.length)]
  conveyor()
  if(!motion.matches){
   const positions=[...old]
   Array.from($('boxes').children).forEach((el,i)=>{
    const j=positions.indexOf(batch[i]);positions[j]=''
    el.animate([{transform:'translateX('+100*(j-i)+'%)'},{transform:'none'}],450)
   })
  }
 }
 $('minus').onclick=()=>{$('chance').stepDown();conveyor()}
 $('plus').onclick=()=>{$('chance').stepUp();conveyor()}
 $('verify').onclick=()=>{
  const show=$('verify').getAttribute('aria-expanded')!=='true'
  root.querySelectorAll('.pairs p>span[hidden],.pairs p>span[data-answer]').forEach(x=>{x.dataset.answer='';x.hidden=!show})
  $('verify').setAttribute('aria-expanded',String(show));$('verify').textContent=show?'Скрыть ответы':'Показать ответы'
 }
 $('chance').oninput=()=>conveyor()
 batch=state.batch||batch;$('chance').value=state.chance||8;conveyor()
 function lights(pattern,exact=false,mode=''){
  for(const id of ['only','any','two']) $(id).setAttribute('aria-pressed',String(mode===id))
  $('mode').textContent=mode?'':'Вы изменили условие. Выберите событие выше, чтобы вернуться.'
  if(mode!==state.light?.mode||pattern.length!==state.light?.pattern.length||!mode)$('lightSolve').open=false
  $('size').setAttribute('aria-pressed',String(pattern.length===5));$('three').setAttribute('aria-pressed',String(pattern.length===3))
  save({light:{pattern,exact,mode}})

  const words=all(pattern.length).filter(w=>exact?k(w)===2:[...pattern].every((c,i)=>c==='?'||c===w[i]))
  $('wire').innerHTML=[...pattern].map((c,i)=>'<button data-num="'+(i+1)+'" data-c="'+c+'" aria-label="Лампочка '+(i+1)+', '+c+'">'+c+'</button>').join('')
  Array.from($('wire').children).forEach((el,i)=>el.onclick=()=>{
   lights(pattern.slice(0,i)+({'У':'Н','Н':'?','?':'У'})[pattern[i]]+pattern.slice(i+1))
   $('wire').children[i].focus({preventScroll:true})
  })
  $('variants').hidden=!exact
  const i=words.indexOf(pattern)
  $('variant').textContent='Вариант '+(i+1)+' из '+words.length
  $('prev').onclick=()=>lights(words[(i+words.length-1)%words.length],true,'two')
  $('next').onclick=()=>lights(words[(i+1)%words.length],true,'two')
  const sum=words.length<=3&&words.length>1?words.map(prob).join(' + ')+' = ':''
  $('lightResult').innerHTML='Подходящих путей – '+words.length+'<br>P = '+sum+(exact?words.length+' · ':'')+prob(pattern)+' = '+num(words.reduce((sum,w)=>sum+mass(w,.8),0))
  $('words').innerHTML=words.map(w=>'<b>'+seq(w)+'</b>').join('')

 }

 let five=false
 function resizeWire(value){five=value;$(root.querySelector('.events [aria-pressed=true]')?.id||'only').click()}
 $('size').onclick=()=>resizeWire(true)
 $('three').onclick=()=>resizeWire(false)

 // Сохраняем наборы для двух гирлянд по отдельности.
 function freshWorkshop(){
  return {n:4,patterns:{4:'НННН',5:'ННННН'},sets:{4:[],5:[]},mirror:'УННУНН'}
 }
 let workshop=state.workshop||freshWorkshop()
 function paintMirror(){
  $('mirror').innerHTML=[...workshop.mirror].map(c=>'<button disabled data-c="'+c+'">'+c+'</button>').join('')
  save({workshop})
 }
 $('invert').onclick=()=>{
  workshop.mirror=[...workshop.mirror].map(c=>c==='У'?'Н':'У').join('')
  paintMirror()
 }
 function paintBench(message=''){
  const {n,patterns,sets}=workshop
  const paths=all(n).filter(w=>k(w)===2)
  $('fourBulbs').setAttribute('aria-pressed',String(n===4))
  $('fiveBulbs').setAttribute('aria-pressed',String(n===5))
  $('bench').innerHTML=[...patterns[n]].map((c,i)=>'<button data-c="'+c+'" aria-pressed="'+(c==='У')+'" aria-label="Лампочка '+(i+1)+'">'+c+'</button>').join('')
  const display=words=>words.map(w=>'<span>'+seq(w)+'</span>').join(' ')
  $('found').innerHTML=display(sets[n])
  $('pathStatus').textContent=message||'Собрано узоров – '+sets[n].length
  $('checkPaths').disabled=!sets[n].length
  $('pathKey').open=false
  $('pathKey').hidden=!sets[n].length
  $('pathList').innerHTML='Всего '+paths.length+'<div class="row">'+display(paths)+'</div>'
  save({workshop})
 }
 $('bench').onclick=e=>{
  const i=Array.from($('bench').children).indexOf(e.target)
  if(i<0)return
  const {n,patterns}=workshop,w=patterns[n]
  patterns[n]=w.slice(0,i)+(w[i]==='У'?'Н':'У')+w.slice(i+1)
  paintBench()
  $('bench').children[i].focus({preventScroll:true})
 }
 $('addPath').onclick=()=>{
  const {n,patterns,sets}=workshop,w=patterns[n]
  if(k(w)!==2)return paintBench('Оставьте включёнными ровно две лампочки.')
  if(sets[n].includes(w))return paintBench('Такой узор уже есть. Переместите одну из горящих лампочек.')
  sets[n].push(w)
  paintBench()
 }
 $('checkPaths').onclick=()=>{
  const {n,sets}=workshop
  paintBench(sets[n].length===all(n).filter(w=>k(w)===2).length?'Верно! Найдены все узоры.':'Есть ещё варианты. Перебирайте вторую лампочку справа от первой.')
 }
 $('clearPaths').onclick=()=>{
  const n=workshop.n
  workshop.sets[n]=[]
  workshop.patterns[n]='Н'.repeat(n)
  paintBench()
 }
 $('fourBulbs').onclick=()=>{workshop.n=4;paintBench()}
 $('fiveBulbs').onclick=()=>{workshop.n=5;paintBench()}
 paintBench()
 paintMirror()

 $('only').onclick=()=>lights(five?'УУННН':'УУН',false,'only')
 $('any').onclick=()=>lights(five?'УУ???':'УУ?',false,'any')
 $('two').onclick=()=>lights(five?'УУННН':'УУН',true,'two')
 if(state.light){const {pattern,exact,mode}=state.light;five=pattern.length===5;lights(pattern,exact,mode)}else $('only').click()
 forms.forEach((f,i)=>{
  const out=f.querySelector('output')
  const field=f.querySelector('input'), count=['4','6'].includes(f.dataset.answer)
  field.inputMode=count?'numeric':'text'
  field.id='entry-'+i
  out.id='feedback-'+i
  field.setAttribute('aria-describedby',out.id)
  field.placeholder=count?'Число':'Ответ'
  f.querySelector('label').htmlFor=field.id
  f.oninput=()=>{out.textContent='';field.removeAttribute('aria-invalid');keepAnswers();rememberChecks()}
  f.onsubmit=e=>{
   e.preventDefault()
   const raw=f.querySelector('input').value.trim().replace(',','.').replace(/\s*\/\s*/g,'/').replace(/\s+%$/,'%')
   const [a,b=1]=raw.replace(/%$/,'').split('/').map(Number)

   const value=a/b/(raw.endsWith('%')?100:1)
   const valid=count?/^[1-9]\d*$/.test(raw):/^(?:\d+|\d*\.\d+)(?:\/\d+|%)?$/.test(raw)&&b>0&&value<=1
   const ok=valid&&Math.abs(value-Number(f.dataset.answer))<1e-10
   out.style.color=ok?'#93ffd8':'#ffb8c5'
   const target=Number(f.dataset.answer)

   const hint=target===0.16&&value===0.096?'Третий исход может быть любым.':out.dataset.hint
   field.setAttribute('aria-invalid',String(!ok))
   out.textContent=!raw?'Введите ответ.':!valid?(count?'Введите натуральное число без знака процента.':'Введите вероятность от 0 до 1, дробь или процент от 0 до 100%.'):ok?'✓ Верно!':'Пока неверно. '+hint
   rememberChecks()
  }
 })
 const checked=state.checked||[]
 forms.forEach((f,i)=>{if(checked[i])f.dispatchEvent(new Event("submit",{cancelable:true}))})
 const rules=['Золотой только при первом извлечении','Золотой при первом извлечении, остальные любые','Ровно один золотой за три извлечения','Хотя бы один золотой за три извлечения']
 const wins=(rule,word)=>word.length===3&&[word==='УНН',word.startsWith('У'),k(word)===1,k(word)>0][rule]===true
 $('rules').className='rule-grid'
 $('rules').innerHTML=rules.map((s,i)=>'<label class="rule-card"><input type="radio" name="rule" value="'+i+'"><span><b>'+(i+1)+')</b> '+s+'</span></label>').join('')
 let draws=''
 function lottery(){
  const choice=root.querySelector('[name=rule]:checked')
  root.querySelectorAll('[name=rule]').forEach(x=>x.disabled=!!draws)
  $('draws').innerHTML=[...draws.padEnd(3,'?')].map((c,i)=>'<b class="'+(c==='У'?'win':c==='?'?'pending':'')+'" aria-label="Извлечение '+(i+1)+': '+({'У':'золотой','Н':'серебряный','?':'ещё не сделано'}[c])+'">'+c+'</b>').join('')
  $('draw').disabled=!choice||draws.length===3
  $('draw').textContent=draws.length===3?'Розыгрыш завершён':'Достать '+['первый','второй','третий'][draws.length]+' шар'
  $('reset').disabled=!choice&&!draws
  $('reset').hidden=!draws;$('draw').hidden=draws.length===3
  const solution=$('rules').nextElementSibling
  solution.hidden=!choice
  if(!choice)solution.open=false
  save({draws,rule:choice?.value})
  if(!choice) $('result').textContent='Выберите условие выигрыша выше.'
  else if(draws.length===3) $('result').textContent=(wins(+choice.value,draws)?'Выигрыш! Условие выполнено.':'В этот раз условие не выполнено.')+' Результат: '+draws+'.'
  else $('result').textContent='Ваше условие: '+rules[+choice.value]+'.'
 }
 $('rules').onchange=lottery
 $('draw').onclick=()=>{if(draws.length<3&&root.querySelector('[name=rule]:checked')){draws+=Math.random()<.25?'У':'Н';lottery()}}
 $('reset').onclick=()=>{draws='';root.querySelectorAll('[name=rule]').forEach(x=>x.checked=false);lottery()}
 if(state.rule!=null){
  root.querySelectorAll('[name=rule]')[Number(state.rule)].checked=true
  draws=state.draws||''
 }
 lottery()
 const wishes=[
  'Пусть в 2027 году вероятность успеха будет равна 1, а каждое новое испытание поможет открыть в себе талант!',
  'Пусть в 2027 году вероятность успеха будет равна 1. Тогда сколько бы испытаний ни выпало, в вашей серии будут одни «У»!',
  'Пусть в 2027 году вероятность успеха будет равна 1. Желаю вам смелости сделать первую попытку и друзей, с которыми приятно разделить победу!'
 ]
 let prizeIndex,opening
 function fireworks(){
  const colors=['#ffda80','#fda1b7','#90f4ff','#c6a9ff','#fff3bd']
  const centers=[[72,18],[36,25],[85,42],[13,33],[58,9]]
  $('fireworks').replaceChildren()
  if(motion.matches)return
  centers.forEach(([x,y],burst)=>{
   for(let j=0;j<24;j++){
    const spark=document.createElement('i'),angle=j*2*Math.PI/24,radius=45+Math.random()*65
    spark.className='spark'
    for(const [key,value] of Object.entries({left:x+'%',top:y+'%','--dx':Math.cos(angle)*radius+'px','--dy':Math.sin(angle)*radius+'px','--c':colors[(burst+j)%colors.length],'--delay':burst*.32+'s'})) spark.style.setProperty(key,value)
    $('fireworks').append(spark)
   }
  })
 }
 function resetFinale(){
  clearTimeout(opening)
  prizeIndex=Math.floor(Math.random()*3)
  $('prize').hidden=true
  $('finale').classList.remove('launch');$('fireworks').replaceChildren();$('final-title').textContent='Последнее испытание';$('final-copy').textContent='В одном из трёх подарков – каникулы без домашнего задания. Какова вероятность выбрать его? Решение принимаем всем классом.'
  $('wish-text').textContent='';$('wish-choices').hidden=false;Array.from($('wish-choices').children).forEach(b=>b.setAttribute('aria-pressed','false'));$('certainty').hidden=true;home(false)
 }
 const extras=Array.from(root.querySelectorAll('section[data-stage="7"] > article')).slice(3)
 function home(won){
  $('holiday').hidden=!won
  $('assignment').hidden=won
  $('optional').setAttribute('aria-expanded','false')
  $('optional').textContent='Задания для желающих'
  extras.forEach(x=>x.hidden=won)
  root.querySelectorAll('a[href="#lesson-3-homework"]').forEach(x=>x.lastChild.textContent=won?'Каникулы':'ДЗ')
 }
 $('optional').onclick=()=>{
  const show=$('optional').getAttribute('aria-expanded')!=='true'
  $('optional').setAttribute('aria-expanded',String(show))
  $('optional').textContent=show?'Скрыть задания':'Задания для желающих'
  extras.forEach(x=>x.hidden=!show)
 }
 resetFinale()
 $('send').onclick=()=>{
  $('end').hidden=false;const preview=new Image();preview.src='assets/winter27-finale.webp';$('send').closest('article').hidden=true;$('end').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});$('wish-choices').firstElementChild.focus({preventScroll:true})
 }
 $('wish-choices').onclick=e=>{
  const button=e.target.closest('[data-wish]');if(!button||$('wish-choices').querySelector('[aria-pressed=true]'))return
  Array.from($('wish-choices').children).forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  const index=Number(button.dataset.wish)
  const won=index===prizeIndex
  save({gift:{index,won}})
  opening=setTimeout(()=>finish(index,won,true),motion.matches?0:1050)
 }
 function finish(index,won,animate){
   $('end').hidden=false
   $('send').closest('article').hidden=true
   home(won)
   $('finale').classList.add('launch')
   $('final-title').textContent='С Новым 2027 годом!'
   $('final-copy').textContent=''
   $('wish-text').textContent=wishes[index]
   $('prize').hidden=!won
   $('certainty').hidden=false
   $('wish-choices').hidden=true
   if(!animate)return
   fireworks()
   $('final-title').tabIndex=-1;$('final-title').focus({preventScroll:true})
   $('end').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})

 }
 if(state.gift)finish(state.gift.index,state.gift.won,false)
 for(const card of root.querySelectorAll('section>article')){
  const title=card.querySelector('h2')?.textContent||''
  if(title.startsWith('Обсудим'))card.classList.add('talk')
  if(/^(Практика|Задача|Проверьте|Разминка)/.test(title))card.classList.add('do')
 }
 // Показываем саму карточку, сохраняя её обработчики и текущие ответы.
 const viewer=document.createElement('dialog')
 viewer.setAttribute('aria-label','Показ карточек')
 viewer.innerHTML='<header><button id="beforeCard" aria-label="Предыдущая карточка">←</button><span id="position"></span><button id="afterCard" aria-label="Следующая карточка">→</button><button id="closeCard">Закрыть</button></header>'
 root.append(viewer)
 let deck=[],current,anchor,origin
 function restoreCard(){
  if(anchor){anchor.replaceWith(current);anchor=null}
 }
 function present(i){
  if(!deck[i])return
  restoreCard()
  current=deck[i]
  anchor=document.createComment('карточка')
  current.replaceWith(anchor)
  viewer.append(current)
  $('position').textContent=(i+1)+' из '+deck.length
  $('beforeCard').disabled=i===0
  $('afterCard').disabled=i===deck.length-1
  if(!viewer.open)viewer.showModal()
  viewer.scrollTop=0
  $('closeCard').focus({preventScroll:true})
 }
 function dismiss(){
  restoreCard()
  viewer.close()
  origin?.focus({preventScroll:true})
 }
 $('closeCard').onclick=dismiss
 viewer.oncancel=e=>{e.preventDefault();dismiss()}
 $('beforeCard').onclick=()=>present(deck.indexOf(current)-1)
 $('afterCard').onclick=()=>present(deck.indexOf(current)+1)
 viewer.addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea,summary')||e.altKey||e.ctrlKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault();present(deck.indexOf(current)+(e.key==='ArrowRight'?1:-1))
  }
 })
 for(const section of root.querySelectorAll('section[data-stage]')){
  const cards=[...section.children].filter(x=>x.matches('article,.night')&&!x.matches('.mission,.final-call,#holiday,#assignment')&&!x.querySelector('#memo'))
  for(const card of cards){
   const zoom=document.createElement('button')
   zoom.className='zoom-card'
   zoom.title='Развернуть карточку'
   zoom.setAttribute('aria-label',zoom.title+' – '+(card.querySelector('h2,summary')?.textContent||'Модель'))
   zoom.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>'
   if(card.matches('.lottery-game'))zoom.style.gridColumn='1/-1'
   card.prepend(zoom)
   zoom.onclick=()=>{
    origin=zoom
    deck=cards.filter(x=>!x.hidden&&!x.hasAttribute("data-off")).sort((a,b)=>parseInt(getComputedStyle(a).order)-parseInt(getComputedStyle(b).order))
    present(deck.indexOf(card))
   }
  }
 }
 function sync(){
  if(viewer.open)dismiss()
  const i=ids.indexOf(location.hash.slice(1))
  root.querySelectorAll('section').forEach((s,j)=>s.hidden=i!==j)
  root.querySelectorAll('nav a').forEach((a,j)=>j===i?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
 }
 unit.append(host)
 host.id='winter-27'
 const style=document.createElement('style')
 style.textContent='#course #unit-3 > :not(#winter-27){display:none!important} :root:fullscreen body:has(#unit-3:not([hidden])) #course .toolbar{display:none!important} body:has(#unit-3:not([hidden])){background:linear-gradient(145deg,#eef6ff,#f7f3ff)}'
 // One continuous landscape behind the page and the fullscreen controls.
 const sky=document.createElement('div')
 sky.id='winter-sky'
 sky.setAttribute('aria-hidden','true')
 const bulbs=Array.from({length:42},(_,i)=>{
  const x=20+i*40, y=8+34*Math.abs(Math.sin(Math.PI*x/420))
  const color=['#ffd271','#ff969e','#9ce9ff','#ffe492'][i%4]
  return '<g transform="translate('+x+' '+y+')"><path stroke="#b48b52" stroke-width="5" d="M0 0v9"/><ellipse cy="14" rx="4" ry="7" fill="'+color+'" style="filter:drop-shadow(0 0 7px '+color+')"/></g>'
 }).join('')
 sky.innerHTML='<svg width="100%" height="68" viewBox="0 0 1680 68" preserveAspectRatio="none"><path d="M0 8q210 68 420 0q210 68 420 0q210 68 420 0q210 68 420 0" fill="none" stroke="#997a50" stroke-width="2"/>'+bulbs+'</svg>'
 for(const side of ['left','right']){
  const ornament=document.createElement('div')
  ornament.className='baubles'
  ornament.style[side]='1.2vw'
  ornament.innerHTML='<i></i><i></i>'
  sky.append(ornament)
 }
 document.body.prepend(sky)
 style.textContent+=`
 #winter-sky{display:none}
 body:has(#unit-3:not([hidden])){background:#101334!important;isolation:isolate}
 body:has(#unit-3:not([hidden])) #winter-sky{
  display:block;position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:-1;
  background:linear-gradient(90deg,#090f32dd,#0a1039aa 44%,transparent 72%),linear-gradient(#0b1034 0%,#11173a00 48%),url("assets/winter27.webp") 62% bottom/cover no-repeat
 }
 #winter-sky:before,#winter-sky:after{content:"";position:absolute;inset:-240px 0 0;
 background:radial-gradient(circle at 22px 40px,#fffc 1px,transparent 2px),radial-gradient(circle at 119px 179px,#fff8 1.5px,transparent 2.5px),radial-gradient(circle at 177px 94px,#fff9 1px,transparent 2px);
 background-size:217px 240px;animation:winterDrift 18s linear infinite}
 #winter-sky:after{background-size:317px 240px;animation-duration:30s;opacity:.65}
 @keyframes winterDrift{to{transform:translateY(240px)}}
 #winter-sky svg{position:absolute;top:0;left:0}
 body:has(#unit-3:not([hidden]))>header{background:#090e30c9;border-bottom:1px solid #ffc96c55}
 body:has(#unit-3:not([hidden]))>header .bar{min-height:64px}
 body:has(#unit-3:not([hidden])):not(:fullscreen) #winter-sky svg{top:var(--bar-height,0px)}
 #winter-sky .baubles{position:absolute;top:0;display:flex;gap:1vw}
 #winter-sky .baubles:last-child{flex-direction:row-reverse}
 #winter-sky i{position:relative;width:3vw;height:26vh;border-left:1px solid #fed38e;margin-left:1.6vw}
 #winter-sky i:after{content:"";position:absolute;width:3.3vw;aspect-ratio:1;border-radius:50%;bottom:-3vw;left:-1.67vw;background:radial-gradient(circle at 30% 23%,#fff,#ffda7e 14%,#b66021 59%,#693320 74%,#ffdc84);box-shadow:0 0 24px #ffd37645}
 #winter-sky i+i{height:18vh}
 #winter-sky i+i:after{filter:hue-rotate(210deg);transform:scale(.75)}
 body:has(#unit-3:not([hidden])) #course{margin-top:0;padding-top:58px;color:#fff;--blue:#ffda8b}
 body:has(#unit-3:not([hidden])) #course .back{color:#d8e6ff;text-shadow:0 2px 6px #101032}
 body:has(#unit-3:not([hidden])) #course .lesson-heading{margin:8px 0 12px}
 body:has(#unit-3:not([hidden])) #course .lesson-heading h1{font-size:clamp(23px,2.4vw,36px);color:#fff;text-shadow:0 2px 10px #0e113c}
 body:has(#unit-3:not([hidden])) #course .toolbar{margin-bottom:12px;padding-bottom:12px;border-color:#fff3}
 body:has(#unit-3:not([hidden])) #course .toolbar a,body:has(#unit-3:not([hidden])) #course .lesson-screen{background:#121c49db;color:#eef6ff;border:1px solid #becffe62;padding:8px 14px}
 body:has(#unit-3:not([hidden])) #course .lesson-screen{padding:0}
 body:has(#unit-3:not([hidden])) #course .toolbar a:is([aria-current],:hover){background:#443474;color:#ffe5aa;border-color:#ffdb8d}
 @media(max-width:1450px){#winter-sky .baubles{display:none}}
 @media(max-width:680px){
 body:has(#unit-3:not([hidden])) #course .toolbar{grid-template-columns:repeat(5,1fr);gap:4px}
 body:has(#unit-3:not([hidden])) #course .toolbar a{font-size:13px;padding:4px 1px;line-height:1.15}
 body:has(#unit-3:not([hidden])) #winter-sky{background-position:72% bottom}
 }
 @media(prefers-reduced-motion:reduce){#winter-sky:before,#winter-sky:after{animation:none}}
 `
 const header=document.querySelector('body>header')
 const alignLights=()=>sky.style.setProperty('--bar-height',header.offsetHeight+'px')
 new ResizeObserver(alignLights).observe(header)
 alignLights()
 const heading=document.querySelector('#course .lesson-heading')
 const picker=document.createElement('select')
 picker.id='winter-lessons'
 picker.setAttribute('aria-label','Испытания Бернулли. Выбор урока')
 for(const a of document.querySelectorAll('#course .toolbar a')) picker.add(new Option(a.textContent,a.hash))
 picker.value='#lesson-3'
 picker.onchange=()=>{location.hash=picker.value;picker.value='#lesson-3'}
 const resetLesson=document.createElement('button')
 resetLesson.id='winter-reset'
 resetLesson.type='button'
 resetLesson.textContent='↻'
 resetLesson.title='Начать урок заново'
 resetLesson.setAttribute('aria-label',resetLesson.title)
 resetLesson.onclick=()=>{
  if(!confirm('Сбросить ответы и модели третьего урока?'))return
  state={signalTask:true};save({});forms.forEach(f=>{f.reset();f.querySelector('output').textContent='';f.querySelector('input').removeAttribute('aria-invalid')})
  keepAnswers()
  root.querySelectorAll('details').forEach(d=>d.open=false)
  $('chance').value=8;batch='УНУУН';conveyor()
  workshop=freshWorkshop();paintBench();paintMirror()
  $('depth').value=2;chosen='УНУ';tree()
  five=false;$('only').click();if($('verify').getAttribute('aria-expanded')==='true')$('verify').click()
  if(root.querySelector('#end'))$('end').hidden=true
  root.querySelectorAll('[name=rule]').forEach(x=>x.checked=false)
  draws='';lottery();resetFinale();$('send').closest('article').hidden=false;$('end').hidden=true
  unit.dispatchEvent(new Event('bernoulli-reset'))
  window.scrollTo(0,0)
 }
 heading.append(picker,resetLesson)
 style.textContent+=`
 #winter-lessons,#winter-reset{display:none}
 body:has(#unit-3:not([hidden])) #winter-reset{display:grid;place-items:center;background:#18214c;color:#ffdf94;border:1px solid #aebfe688;font-size:25px;border-radius:12px;width:44px;height:44px;min-height:44px;padding:0;cursor:pointer}
 body:has(#unit-3:not([hidden])) #course .toolbar{display:none!important}
 body:has(#unit-3:not([hidden])) #course .lesson-heading{display:flex;align-items:center;gap:10px;margin:2px 0 8px;justify-content:start}
 body:has(#unit-3:not([hidden])) #course .lesson-heading h1{font-size:clamp(18px,2vw,27px);margin:0}
 body:has(#unit-3:not([hidden])) #winter-lessons{min-height:44px;display:block;background:#18214c;border:1px solid #aebfe688;color:#ffdf94;font:700 16px var(--sans);padding:8px;border-radius:12px}
 body:has(#unit-3:not([hidden])) #course .lesson-heading .screen-tools{margin-left:auto}
 body:has(#unit-3:not([hidden])) #course .back{font-size:15px}
 body:has(#unit-3:not([hidden])) #course{padding-top:46px}
 #winter-sky svg{height:68px;transform:scaleY(.61);transform-origin:top}
 :root:fullscreen body #course #winter-lessons{display:none}
 @media(max-width:680px){body:has(#unit-3:not([hidden])) #course .lesson-heading{flex-wrap:wrap}body:has(#unit-3:not([hidden])) #course .lesson-heading h1{width:100%}}
 `
 style.textContent+=`
 body:has(#unit-3:not([hidden])) #course{padding-top:10px}
 body:has(#unit-3:not([hidden])) #course .back{float:left;margin:0 20px 0 0;min-height:44px;display:inline-flex;align-items:center}
 body:has(#unit-3:not([hidden])) #course .lesson-heading{margin:0;min-height:44px}
 #winter-sky svg{transform:scaleY(.28)}
 #unit-3{clear:both}
 @media(max-width:850px){
 body:has(#unit-3:not([hidden]))>header{display:none}
 body:has(#unit-3:not([hidden])) #course .back{font-size:0;margin-right:6px;width:44px;justify-content:center}
 body:has(#unit-3:not([hidden])) #course .back:before{content:'←';font-size:24px}
 body:has(#unit-3:not([hidden])) #course .lesson-heading h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 }
 :root:fullscreen body:has(#unit-3:not([hidden])) #course{padding-top:0}
 :root:fullscreen body:has(#unit-3:not([hidden])) #course :is(.back,h1,#winter-lessons,#winter-reset){display:none}
 :root:fullscreen body:has(#unit-3:not([hidden])) #course:has(.screen-size[aria-pressed=true]) #unit-3{zoom:1}
 :root:fullscreen #winter-sky svg{top:0}
 `
 document.head.append(style)
 unit.addEventListener('bernoulli-stage',sync)
 addEventListener('hashchange',sync)
 route()
 sync()
})()
