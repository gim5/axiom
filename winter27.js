// Урок 3. Серия испытаний Бернулли.
;(() => {
 const unit = document.querySelector('#unit-3')
 const host = document.createElement('div')
 const root = host.attachShadow({mode:'open'})
 const ids = ['','-theory','-examples','-lights','-practice','-work','-homework'].map(x=>'lesson-3'+x)
 const titles = ['Фабрика','Ёлка','Конвейер','Гирлянда','Практика','Лотерея','ДЗ']
 unit.dataset.routes=ids.join(' ')
 const scenes=[
  '<path fill="#cf7584" d="M10 51V27L27 14l16 13v24M41 51V32h14v19"/><path fill="#9778dd" d="M42 31V10h8l2 21"/><path stroke="white" stroke-width="5" d="M6 29l21-17 18 16m-3-18h9M6 52h52"/><path stroke="#ffdc70" stroke-width="6" d="M18 32v7m10-7v7m8 3v7m12-13v6"/>',
  '<path fill="#38b69c" d="M32 9L17 29h7L12 41h8L7 53h50L44 41h8L40 29h7Z"/><path stroke="#eaffff" stroke-width="3" d="M18 28q14 6 28 0M13 40q19 7 38 0"/><path fill="#ffdb67" d="M32 2l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/><circle cx="27" cy="36" r="3" fill="#ff707f"/><circle cx="38" cy="47" r="3" fill="#ffda77"/>',
  '<rect x="4" y="41" rx="6" width="56" height="13" fill="#a8dafa"/><path stroke="#3b4075" stroke-dasharray="1 9" stroke-width="6" d="M12 47h43"/><path fill="#f35f81" d="M12 17h27v22H12z"/><path fill="#82e6d6" d="M41 23h14v16H41z"/><path stroke="#ffdf84" stroke-width="5" d="M25 17v21M11 22h28M25 16q-20-15-9-6l9 6q14-18 10-7Z"/>',
  '<path stroke="#ffdd89" stroke-width="3" d="M4 13Q32 37 60 13M12 19v8m20-1v9m20-16v8"/>'+['#ff7790','#ffda66','#84ebd9'].map((c,j)=>'<ellipse cx="'+(12+j*20)+'" cy="'+(j===1?44:35)+'" rx="8" ry="11" fill="'+c+'"/><circle cx="'+(10+j*20)+'" cy="'+(j===1?40:31)+'" r="2.6" fill="white"/>').join(''),
  '<rect x="10" y="9" width="35" height="47" rx="5" fill="#bba4ff"/><path fill="#fff5df" d="M16 12h26v40H16Z"/><path stroke="#7874b3" stroke-width="3" d="M21 21h15m-15 8h12m-12 8h7"/><path fill="#ffc352" d="M32 48l2-11 19-20 7 7-20 21Z"/><path stroke="#ff8097" stroke-width="6" d="M54 19l4 4"/>',
  '<g transform="rotate(-20 32 32)"><path fill="#ffd47a" d="M5 15h54v11a6 6 0 0 0 0 12v11H5V38a6 6 0 0 0 0-12Z"/><path stroke="#97465d" stroke-dasharray="3 4" stroke-width="2" d="M44 16v32"/><path fill="#cc4162" d="M26 19l4 9 10 1-8 7 2 9-8-5-9 5 2-9-7-7 10-1Z"/></g>'
 ]
 scenes.push('<path fill="#fbe6ab" d="M12 6h40v52H12z"/><path stroke="#db3259" stroke-width="5" d="M18 7v50"/><path stroke="#233767" stroke-width="3" d="M26 20h18M26 30h18M26 40h10"/>')
 const nav = i => '<a href="#'+ids[i]+'"><svg aria-hidden="true" viewBox="0 0 64 64" stroke-linecap="round" fill="none">'+scenes[i]+'</svg>'+titles[i]+'</a>'
 const fraction=(a,b)=>'<math><mfrac><mn>'+a+'</mn><mn>'+b+'</mn></mfrac></math>'
 const seq = word=>[...word].map(c=>'<b class="'+(c==='У'?'u':c==='Н'?'miss':'')+'">'+c+'</b>').join('')
 const panel = (i,html) => '<section hidden data-stage="'+i+'">'+html+'<footer>'+(i?nav(i-1):'')+(i<6?nav(i+1):'')+'</footer></section>'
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
 section:not([data-stage="6"]) footer a:last-child{margin-left:auto} footer a:first-child:before{content:"←"} section[data-stage="0"] footer a:before{content:none} section:not([data-stage="6"]) footer a:last-child:after{content:"→"} footer{justify-content:space-between}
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
 nav{display:grid;grid-template-columns:repeat(7,1fr);gap:0;margin:6px 0 12px;border-radius:22px;background:#0b1536cc;border:1px solid #bddcff40;padding:8px 0}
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
 </style><nav aria-label="Новогодняя серия">${ids.map((_,i)=>nav(i)).join('')}</nav>
 ${panel(0,`<article class="mission"><div><h1>Операция «Новый год»</h1><p>Фабрика Деда Мороза готовит подарки. Впереди проверка упаковки, гирлянды и лотерея.</p><p><strong>Ваша миссия:</strong> рассчитать вероятности для серии испытаний, выбрать лучшее условие выигрыша и отправить сани.</p></div><div class="mission-art"><div class="deadline">40 минут до отправления</div>${giftLegend}</div></article>
 <article><h2>Разминка. Первый успех</h2>Автомат ставит печать на коробку с вероятностью 0,6. Попытки независимы. Автомат работает до первой удачи.
 ${form('1) Какова вероятность неудачи?',.4,'Вычти вероятность успеха из единицы.')}
 ${form('2) Какова вероятность поставить печать с третьей попытки?',.096,'Сначала две неудачи, затем успех.')}
 ${form('3) Какова вероятность, что потребуется больше двух попыток?',.16,'Достаточно знать результаты первых двух попыток.')}
 <div class="bridge"><b>Теперь проверяем всю партию из пяти коробок, не останавливая автомат.</b> Первая печать на третьей: ${seq('ННУ??')}. На следующем этапе составим карту всех возможных последовательностей.</div></article>`)}
 ${panel(1,`<article><h2>Ёлка испытаний</h2>Составим карту возможных результатов проверки. Один путь от звезды до нижнего яруса – одна последовательность исходов.</article>
 <div class="night"><label>Коробок <input id="depth" type="range" min="1" max="3" value="2"> <b id="n"></b></label><div id="tree"></div><div class="row" id="paths"></div><p id="count"></p></div>
 <article class="notes"><h2>В тетрадь. Серия испытаний Бернулли</h2>
 <p><i>n</i> независимых испытаний. В каждом два исхода с постоянными вероятностями.</p>
 <p>Успех (У) — <i>p</i>, неудача (Н) — <b>q = 1 − p</b>.</p>
 Число последовательностей <b>N = 2<sup>n</sup></b>.</article>
 <article><h2>Обсудим устно</h2>Почему с каждой новой коробкой число путей удваивается?
 ${fold('Разбор','Каждый путь можно продолжить двумя способами — У или Н. Один полный путь задаёт элементарный исход серии. Например, УН и НУ — разные исходы. При p = 0,5 все пути равновероятны.')}
 <p>Сколько путей для четырёх коробок? Для семи? Сколько коробок проверили, если путей 32?</p>
 ${fold('Сверка','16, 128 и 5 соответственно.')}</article>`)}
 
 ${panel(2,`<div class="night"><h2>Проверка упаковки</h2><label class="chance-control">p <input id="chance" type="range" min="1" max="9" value="8"> <b id="pq"></b></label><div class="belt" id="boxes"></div>${giftLegend}
 <div id="math" class="math" aria-live="polite"></div><div class="row"><button id="run">Новая партия</button><button id="swap">Изменить порядок</button></div></div>
 <article class="notes"><h2>В тетрадь. Вероятность одной последовательности</h2>
 <i>k</i> успехов, <i>n − k</i> неудач.
 <div class="math">P = p<sup>k</sup> · q<sup>n − k</sup></div>
 </article>
 <article><h2>Обсудим устно</h2>Нажмите «Изменить порядок». Почему вероятность осталась прежней?
 ${fold('Разбор','Испытания независимы, поэтому вероятности отдельных исходов перемножаем. При перестановке меняется только порядок множителей. Сколько бы раз мы ни переставляли У и Н, число множителей p и q остаётся прежним.')}
 <p>А если число успехов изменится? При p = 0,8 для трёх коробок получаем</p>
 <div class="math">${seq('УУУ')} – 0,8³ = 0,512<br>${seq('ННН')} – 0,2³ = 0,008</div>Все восемь путей равновероятны только при p = 0,5.</article>
 <article><h2>Практика</h2>Для № 1–3 запишите только выражения через p и q. Для № 4–6 назовите их устно.
 <div class="tasks">${['УУН','НУНН','УНУНУ','ННННН','УУУУ','НУУННУ'].map((w,i)=>'<span>'+(i+1)+') '+seq(w)+'</span>').join('')}</div>
 ${fold('Сверка','1) p²q　 2) pq³　 3) p³q²　 4) q⁵　 5) p⁴　 6) p³q³')}</article>`)}
 ${panel(3,`<article><h2>Проверка гирлянды</h2>Упаковка проверена. Лампочки загораются независимо, каждая с вероятностью 0,8. Сравним три условия для трёх лампочек.</article>
 <article class="notes"><h2>В тетрадь. Вероятность события</h2>
 Сложите вероятности всех подходящих последовательностей.
 <p><b>Три лампочки</b><br>Только первые две — p²q<br>Первые две — p²<br>Ровно две — 3p²q</p></article>
 <article class="discussion"><h2>Обсудим устно</h2>Какое условие допускает три горящие лампочки? В каком случае вторая лампочка может не гореть?
 ${fold('Разбор трёх условий',`<p>Полные последовательности несовместны, поэтому их вероятности складываем.</p>
 <p>Горят <b>только первые две</b> – ${seq('УУН')}. Один путь, P = p²q.</p>
 <p>Горят <b>первые две</b> – ${seq('УУ?')}. Подходят ${seq('УУУ')} и ${seq('УУН')}. Складываем вероятности несовместных исходов.</p>
 <div class="math">p³ + p²q = p²(p + q) = p²</div>
 <p>Горят <b>ровно две</b> – ${seq('УУН')}, ${seq('УНУ')}, ${seq('НУУ')}. Каждый путь даёт p²q, всего 3p²q.</p>
 Знак «?» означает, что допустимы оба исхода. Такая позиция даёт множитель p + q = 1.`)} </article>
 <div class="night"><div class="row"><button id="size">Пять лампочек</button><button id="only">Только 1-я и 2-я</button><button id="any">1-я и 2-я</button><button id="two">Ровно две</button></div>
 <p id="mode" aria-live="polite"></p><div class="wire" id="wire"></div>Нажмите на лампочку, чтобы изменить исход.<br>У – горит　 Н – не горит　 ? – любой исход
 <div id="lightResult" class="math" aria-live="polite"></div><button id="list">Показать последовательности</button><div id="words"></div></div>
 <article>${fold('Найди ошибку','Для пяти лампочек подходят 10 путей с двумя успехами. Ученик разделил 10 на 32. Объясните ошибку.'+fold('Сверка','При p = 0,8 пути неравновероятны. Складываем вероятности десяти подходящих путей. Получаем 10p²q³ = 0,0512.'))}</article>`)}
 ${panel(4,`<article><h2>Решите устно</h2>1) У гирлянды 64 возможные последовательности. Сколько в ней лампочек?
 ${form('Число лампочек',6,'Какую степень двойки нужно взять?')}</article>
 <article><h2>Вместе с классом</h2>2) В мешке три красных и пять золотых шаров. Четыре раза наугад достают по шару, каждый раз возвращая его и перемешивая шары. Найдите вероятность достать красный шар только в первый, третий и четвёртый раз.
 ${fold('Разбор','Успех – красный шар. После возврата состав прежний.<div class="math">p = '+fraction(3,8)+', q = '+fraction(5,8)+'<br>'+seq('УНУУ')+'　 P = p³q = '+fraction(135,4096)+'</div>')}</article>
 <article><h2>Самостоятельно</h2>3) В снежном тире у игрока пять независимых бросков. Вероятность попадания при каждом броске равна 0,7. Найдите вероятность попасть только при втором и четвёртом бросках.
 ${fold('Сверка',seq('НУНУН')+'　 P = 0,7² · 0,3³ = 0,01323')}</article>
 <article>4) Каждая из трёх лампочек независимо загорается с вероятностью 0,6. Запишите подходящие последовательности и найдите вероятность каждого события.
 ${form('а) Горят только первые две.',.144,'Третья обязательно погасла.')}
 ${form('б) Горят первые две, третья любая.',.36,'У третьей два допустимых исхода.')}
 ${form('в) Горят ровно две.',.432,'На скольких местах может быть погасшая лампочка?')}
 </article>
 <article><h2>Проверь себя</h2>Автомат независимо проверяет четыре коробки. Вероятность печати на каждой равна 0,6.
 <p>1) Сколько всего последовательностей?</p><p>2) Найдите вероятность ${seq('НУУН')}.</p><p>3) Найдите вероятность того, что печать есть на первых двух коробках, а остальные исходы любые.</p>
 ${fold('Сверка','1) 16　 2) p²q² = 0,0576　 3) p² = 0,36')}</article>
 <article>${fold('Дополнительно','Автомат независимо упаковывает четыре подарка с вероятностью успеха 0,9 для каждого. Найдите вероятности трёх событий – все упакованы успешно, ни один не упакован успешно, ошибка только в последнем подарке.'+fold('Сверка','0,6561　 0,0001　 0,0729')+'<p>На складе три золотые и две синие ленты. Достают две подряд без возвращения. Можно ли применить формулу для серии испытаний Бернулли? Объясните ответ.</p>'+fold('Сверка','Нет. Состав лент меняется. Вероятность достать золотую ленту второй зависит от цвета первой.'))}</article>`)}
 ${panel(5,`<article><h2>Лотерея перед отправлением</h2>Подарки готовы! Разыграем виртуальный приз для класса. В мешке один золотой и три серебряных шара. Трижды достаём шар наугад с возвращением и перемешиванием. Золотой шар – успех. p = ${fraction(1,4)}, q = ${fraction(3,4)}.
 <p class="bridge">Выигрыш – выполнение выбранного условия за три извлечения. Приз одинаковый для всех условий. <b>Рассчитайте четыре вероятности и выберите условие с наибольшей вероятностью выигрыша.</b> Выбор нужно сделать до извлечения первого шара.</p>
 <div id="rules"></div>${fold('Сверить вероятности','1) УНН　 pq² = '+fraction(9,64)+'<br>2) У??　 p = '+fraction(16,64)+'<br>3) УНН, НУН, ННУ　 3pq² = '+fraction(27,64)+'<br>4) Все пути, кроме ННН　 1 − q³ = '+fraction(37,64)+'<p>Четвёртое правило выгоднее. Даже при таком выборе можно проиграть.</p>')}</article>
 <div class="night lottery-game"><div><div id="draws" class="balls" aria-label="Результаты трёх извлечений"></div><div style="text-align:center;font-size:.85em">У – золотой, Н – серебряный</div></div><div><p id="result" aria-live="polite"></p><div class="row"><button id="draw">Достать шар</button><button id="reset" class="soft">Новый розыгрыш</button></div></div></div>
 <article><h2>Обсудим устно</h2>В каком единственном случае мы ни разу не достанем золотой шар?
 ${fold('Разбор','Все три раза выпадет серебряный шар. Вероятность этого события равна q³. Для n независимых испытаний вероятность всех неудач равна q<sup>n</sup>. Вычтем её из единицы.')}</article>
 <article class="notes"><h2>В тетрадь. Хотя бы один успех</h2>
 <div class="math">P(хотя бы один успех) = 1 − q<sup>n</sup></div></article>
 <article><h2>Последняя партия</h2>Вернёмся на фабрику. Первая печать на третьей коробке – ${seq('ННУ??')}. У двух свободных позиций четыре продолжения. Их суммарный вклад даёт множитель (p + q)² = 1.
 <div class="math">P = q²p = 0,4² · 0,6 = 0,096</div>
 На следующем уроке узнаем, как посчитать варианты для восьми горящих лампочек из двадцати без полного перебора.</article>
 <article class="final-call"><div><h2>Всё готово к отправлению!</h2><p>В санях остались три подарка с пожеланиями для вас.</p></div><button id="send">Открыть новогодний финал →</button></article>
 <div id="end" hidden><div class="finale" id="finale"><div class="finale-scene" aria-hidden="true"></div><div class="fireworks" id="fireworks" aria-hidden="true"></div><h2 id="final-title">Подарок на удачу</h2><p id="final-copy">Выберите коробку и откройте своё пожелание на 2027 год.</p><div id="wish-choices" class="wish-choices">${[1,2,3].map(i=>`<button data-wish="${i-1}" aria-label="Открыть подарок ${i}" aria-pressed="false">${revealGift(i-1)}</button>`).join('')}</div><p id="wish-text" aria-live="polite"></p><p id="prize" hidden>Приз для всего класса! На каникулах домашнего задания нет.</p><div class="finale-actions"><button id="replay" hidden class="soft">Новый розыгрыш</button></div></div></div>`)}
 ${panel(6,`<article><h2>Домашнее задание на каникулы</h2>Выполните в тетради к первому уроку после каникул. Запишите решения. Во второй задаче выпишите все подходящие последовательности.
 <details><summary>Конспект урока</summary><div id="memo"></div></details></article>
 <article><h2>1. Новогодняя почта</h2>Сортировщик независимо читает адрес на каждой из шести открыток с вероятностью 0,8.
 <p>а) Сколько последовательностей успехов и неудач возможно?</p><p>б) Найдите вероятность того, что автомат не прочитал только второй и пятый адреса.</p></article>
 <article><h2>2. Фонари на катке</h2>Три фонаря включаются независимо, каждый с вероятностью 0,7. Найдите вероятность каждого события.
 <p>а) Горят только первый и третий фонари.</p><p>б) Горят первый и третий, состояние второго любое.</p><p>в) Горят ровно два фонаря.</p></article>
 <article><h2>3. Рождественский мешок</h2>В мешке два золотых шара и три синих. Трижды достают наугад по шару, каждый раз возвращая его и перемешивая шары. Найдите вероятность достать золотой шар хотя бы один раз. Объясните, почему без возвращения вероятность успеха при следующем извлечении зависит от предыдущего результата.</article>
 <article>${fold('Сверка ответов','1) а) 64, б) 0,016384.<br>2) а) 0,147, б) 0,49, в) 0,441.<br>3) 0,784. Если первым вынули золотой шар, остаётся один золотой из четырёх. Если синий – два из четырёх.')}</article>`)}
`
 for(const note of root.querySelectorAll('.notes')) $('memo').append(note.cloneNode(true))
 const answerKey='axiom.bernoulli.3.winter.answers.v1'
 const forms=Array.from(root.querySelectorAll('form'))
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
  $('n').textContent=n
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
  $('count').textContent='Путей '+2**n+'. Выбран путь '+chosen.slice(0,n)
 }
 $('depth').oninput=tree
 for(const id of ['paths','tree']) $(id).onclick=e=>{
  const w=e.target.closest('[data-w]')?.dataset.w
  if(w){chosen=w+chosen.slice(w.length);tree();if(id==='paths') $('paths').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
 }
 tree()
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let batch='УНУУН'
 function conveyor(animate=false){
  const p=$('chance').value/10
  $('pq').textContent='= '+num(p)+'　q = '+num(1-p)
  $('boxes').innerHTML=[...batch].map(c=>'<div class="'+(c==='У'?'good':'bad')+'">'+gift(c)+c+'<br>'+(c==='У'?'p':'q')+'</div>').join('')
  if(animate&&!motion.matches) Array.from($('boxes').children).forEach((el,i)=>el.animate([{transform:'translateX(-140%)',opacity:0},{transform:'none',opacity:1}],{duration:420,delay:i*100,fill:'backwards'}))
  $('math').innerHTML=[...batch].map(c=>c==='У'?'p':'q').join(' · ')+' = '+prob(batch)+'<br>n = 5, k = '+k(batch)+', n − k = '+(5-k(batch))+'<br>'+[...batch].map(c=>num(c==='У'?p:1-p)).join(' · ')+' = '+num(mass(batch,p))
  $('swap').disabled=[0,5].includes(k(batch))
 }
 $('run').onclick=()=>{batch=Array.from({length:5},()=>Math.random()<$('chance').value/10?'У':'Н').join('');conveyor(true)}
 $('swap').onclick=()=>{batch=batch.slice(1)+batch[0];conveyor(true)}
 $('chance').oninput=()=>conveyor()
 conveyor()
 function lights(pattern,exact=false,mode=''){
  for(const id of ['only','any','two']) $(id).setAttribute('aria-pressed',String(mode===id))
  $('mode').textContent=mode?$(mode).textContent:'Свой вариант'

  const words=all(pattern.length).filter(w=>exact?k(w)===2:[...pattern].every((c,i)=>c==='?'||c===w[i]))
  $('wire').innerHTML=[...pattern].map((c,i)=>'<button data-c="'+c+'" aria-label="Лампочка '+(i+1)+', '+c+'">'+c+'</button>').join('')
  Array.from($('wire').children).forEach((el,i)=>el.onclick=()=>{
   lights(pattern.slice(0,i)+({'У':'Н','Н':'?','?':'У'})[pattern[i]]+pattern.slice(i+1))
   $('wire').children[i].focus({preventScroll:true})
  })
  $('lightResult').innerHTML=(exact?'Один из вариантов показан выше.<br>':'')+'Число путей – '+words.length+'<br>P = '+(exact?words.length+' · ':'')+prob(pattern)+' = '+num(words.reduce((sum,w)=>sum+mass(w,.8),0))
  $('words').textContent=words.join(', ')
  $('words').hidden=true
  $('list').textContent='Показать последовательности'
 }
 $('list').onclick=()=>{const out=$('words');out.hidden=!out.hidden;$('list').textContent=out.hidden?'Показать последовательности':'Скрыть последовательности'}
 let five=false
 $('size').onclick=()=>{
  five=!five
  $('size').textContent=five?'Три лампочки':'Пять лампочек'
  $('only').textContent=five?'Только 1-я и 3-я':'Только 1-я и 2-я'
  $('any').textContent=five?'1-я и 3-я':'1-я и 2-я'
  $('only').click()
 }
 $('only').onclick=()=>lights(five?'УНУНН':'УУН',false,'only')
 $('any').onclick=()=>lights(five?'У?У??':'УУ?',false,'any')
 $('two').onclick=()=>lights(five?'УНУНН':'УУН',true,'two')
 $('only').click()
 forms.forEach(f=>{
  const out=f.querySelector('output')
  f.oninput=()=>{out.textContent='';keepAnswers()}
  f.onsubmit=e=>{
   e.preventDefault()
   const raw=f.querySelector('input').value.trim().replace(',','.').replace(/\s*\/\s*/g,'/').replace(/\s+%$/,'%')
   const [a,b=1]=raw.replace(/%$/,'').split('/').map(Number)
   const valid=/^(?:\d+|\d*\.\d+)(?:\/\d+|%)?$/.test(raw)&&b>0
   const value=a/b/(raw.endsWith('%')?100:1)
   const ok=valid&&Math.abs(value-Number(f.dataset.answer))<1e-10
   out.style.color=ok?'#93ffd8':'#ffb8c5'
   const target=Number(f.dataset.answer)
   const hint=target===0.144&&value===0.36?'Учтите, что третья лампочка не горит.':
    target===0.432&&value===0.144?'Это вероятность одной последовательности. Сколько таких последовательностей?':
    target===0.16&&value===0.096?'Третий исход может быть любым.':out.dataset.hint
   out.textContent=!raw?'Введи ответ.':!valid?'Проверьте запись числа или дроби.':ok?'Верно!':hint
  }
 })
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
  if(!choice) $('result').textContent='Выберите условие выигрыша выше.'
  else if(draws.length===3) $('result').textContent=(wins(+choice.value,draws)?'Выигрыш! Условие выполнено.':'В этот раз условие не выполнено.')+' Результат: '+draws+'.'
  else $('result').textContent='Ваше условие: '+rules[+choice.value]+'.'
 }
 $('rules').onchange=lottery
 $('draw').onclick=()=>{if(draws.length<3&&root.querySelector('[name=rule]:checked')){draws+=Math.random()<.25?'У':'Н';lottery()}}
 $('reset').onclick=()=>{draws='';root.querySelectorAll('[name=rule]').forEach(x=>x.checked=false);lottery()}
 lottery()
 const wishes=[
  'Пусть в 2027 году вероятность успеха будет равна 1, а единственной неудачей окажется попытка сосчитать все ваши победы!',
  'Пусть в 2027 году вероятность успеха будет равна 1. Тогда сколько бы испытаний ни выпало, в вашей серии будут одни «У»!',
  'Пусть в 2027 году вероятность успеха будет равна 1, а вероятность услышать «Достаём двойные листочки» — нулю!'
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
  $('finale').classList.remove('launch');$('fireworks').replaceChildren();$('final-title').textContent='Подарок на удачу';$('final-copy').textContent='Выберите один подарок на весь класс. В одном из трёх — каникулы без домашнего задания!'
  $('wish-text').textContent='';$('wish-choices').hidden=false;Array.from($('wish-choices').children).forEach(b=>b.setAttribute('aria-pressed','false'));$('replay').hidden=true
 }
 resetFinale()
 $('send').onclick=()=>{
  $('end').hidden=false;const preview=new Image();preview.src='assets/winter27-finale.webp';$('send').hidden=true;$('end').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'});$('wish-choices').firstElementChild.focus({preventScroll:true})
 }
 $('wish-choices').onclick=e=>{
  const button=e.target.closest('[data-wish]');if(!button||$('wish-choices').querySelector('[aria-pressed=true]'))return
  Array.from($('wish-choices').children).forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  const index=Number(button.dataset.wish)
  opening=setTimeout(()=>{
   $('finale').classList.add('launch')
   $('final-title').textContent='С Новым 2027 годом!'
   $('final-copy').textContent=''
   $('wish-text').textContent=wishes[index]
   $('prize').hidden=index!==prizeIndex
   $('wish-choices').hidden=true;$('replay').hidden=false;fireworks()
   $('replay').focus({preventScroll:true})
   $('end').scrollIntoView({block:'center',behavior:motion.matches?'instant':'smooth'})
  },motion.matches?0:340)
 }
 $('replay').onclick=()=>{resetFinale();$('wish-choices').firstElementChild.focus({preventScroll:true})}
 function sync(){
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
  forms.forEach(f=>{f.reset();f.querySelector('output').textContent=''})
  keepAnswers()
  root.querySelectorAll('details').forEach(d=>d.open=false)
  $('chance').value=8;batch='УНУУН';conveyor()
  $('depth').value=2;chosen='УНУ';tree()
  five=true;$('size').click()
  root.querySelectorAll('[name=rule]').forEach(x=>x.checked=false)
  $('reset').click();resetFinale();$('send').hidden=false;$('end').hidden=true
  location.hash='lesson-3'
  window.scrollTo(0,0)
 }
 heading.append(picker,resetLesson)
 style.textContent+=`
 #winter-lessons,#winter-reset{display:none}
 body:has(#unit-3:not([hidden])) #winter-reset{display:grid;place-items:center;background:#18214c;color:#ffdf94;border:1px solid #aebfe688;font-size:25px;border-radius:12px;width:44px;height:44px;min-height:44px;padding:0;cursor:pointer}
 body:has(#unit-3:not([hidden])) #course .toolbar{display:none!important}
 body:has(#unit-3:not([hidden])) #course .lesson-heading{display:flex;align-items:center;gap:10px;margin:2px 0 8px;justify-content:start}
 body:has(#unit-3:not([hidden])) #course .lesson-heading h1{font-size:clamp(18px,2vw,27px);margin:0}
 body:has(#unit-3:not([hidden])) #winter-lessons{display:block;background:#18214c;border:1px solid #aebfe688;color:#ffdf94;font:700 16px var(--sans);padding:8px;border-radius:12px}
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
 addEventListener('hashchange',sync)
 route()
 sync()
})()
