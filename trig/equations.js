/* Three classroom demonstrations. Angles in the public API are degrees.
   "points" is the current set of intersections, "solutions" is a set of
   distinct arithmetic progressions (one per row on the number line). */
(() => {
  'use strict';
  const blue = '#2563eb';
  const colors = {sin:'#df504b', cos:'#07877c', tg:'#7945ce'};
  const tint = (color,content) => '<span style="color:'+color+'">'+content+'</span>';
  const rad = Math.PI / 180;
  const frac = (a,b) => '<span class="frac"><span>'+a+'</span><span>'+b+'</span></span>';
  const half = frac(1,2), hp = frac('π',2);
  const local = a => String(a).replace('.',',').replace(/-/g,'−');
  const mod = d => d < 0 ? Math.min(359.99999999999994,d + 360) : d >= 360 ? d - 360 : d;
  function gcd(a,b) { return b ? gcd(b,a%b) : a; }
  function pi(d) {
    if (d === 0) return '0';
    const div = gcd(Math.abs(d),180);
    const top = (Math.abs(d) === div ? '' : Math.abs(d)/div) + 'π';
    return (d<0?'−':'') + (div===180 ? top : frac(top,180/div));
  }
  function approx(d) {
    const n = Math.abs(d);
    if (n && n < 0.001) {
      const [m,e] = d.toExponential(2).split('e');
      return local(+m)+'⋅10<sup>'+local(+e)+'</sup>°';
    }
    return local(+d.toFixed(3))+'°';
  }

  // Match exact table values by squaring the rational or radical input.
  // A decimal near √2/2 stays a decimal, not an angle of exactly 45°.
  const table = [
    // numerator², denominator², input shortcut, typesetting, arcsin, arctg
    [0,1,'0','0',0,0],
    [1,4,'1/2',half,30,null],
    [1,3,'√3/3',frac('√3',3),null,30],
    [1,2,'√2/2',frac('√2',2),45,null],
    [3,4,'√3/2',frac('√3',2),60,null],
    [1,1,'1','1',90,45],
    [3,1,'√3','√3',null,60]
  ];
  function term(t) {
    const root = t.startsWith('√');
    if (root) t = t.slice(1);
    if (t[0]==='(' && t.at(-1)===')') t=t.slice(1,-1);
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(t) || t.replace('.','').length>16) return null;
    const power = (t.split('.')[1] || '').length;
    const num = BigInt(t.replace('.','')), den = 10n**BigInt(power);
    const display = t.replace(/^0+(?=\d)/,'').replace(/^\./,'0.').replace(/\.$/,'');
    return {p:root?num:num*num, q:root?den:den*den, v:root?Math.sqrt(+t):+t,
      label:(root?'√':'')+local(display)};
  }
  function constant(raw) {
    if (raw == null || typeof raw !== 'string' && typeof raw !== 'number') return null;
    let str = String(raw).trim().toLowerCase();
    if (str.length>80 || /\d\s+\d/.test(str)) return null;
    str = str.replace(/\s+/g,'').replace(/−/g,'-').replace(/,/g,'.')
      .replace(/sqrt/gi,'√').replace(/⁄/g,'/').replace(/½/g,'1/2');
    const sign = str[0]==='-' ? -1 : 1;
    const parts = str.replace(/^[+-]/,'').split('/');
    if (parts.length>2) return null;
    const n=term(parts[0]), d=term(parts[1]??'1');
    if (!n || !d || !d.p) return null;
    const p = n.p*d.q, q = n.q*d.p;
    const row = table.find(t=>p*BigInt(t[1])===q*BigInt(t[0]));
    let v = row ? Math.sqrt(row[0]/row[1]) : n.v/d.v;
    if (v===1 && p!==q) v=p>q ? 1+Number.EPSILON : 1-Number.EPSILON/2;
    const neg = v && sign<0;
    const label = row ? row[3] : parts.length===1 ? n.label : frac(n.label,d.label);
    return {value:neg?-v:v,label:(neg?'−':'')+label,row,sign};
  }
  function parse(str) { return constant(str)?.value ?? null; }
  function drag(fn,x,y) {
    const tangent = fn==='tg';
    if (tangent && x === 0 && y === 0) return '0';
    const v = tangent ? y / (x || 1e-8) : fn==='cos' ? x : y;
    const w = Math.abs(v);
    for (const t of table) {
      if (t[tangent ? 5 : 4] === null) continue;
      if (Math.abs(w-Math.sqrt(t[0]/t[1])) <= .032) return v<0 && t[0] ? '-'+t[2] : t[2];
    }
    return local(+Math.max(-1e8, Math.min(1e8,v)).toFixed(2)).replace('−','-');
  }

  function solve(fn,c) {
    const {value:a,sign,row} = c, tg = fn==='tg', cos = fn==='cos';
    if (!tg && Math.abs(a)>1) return null;
    const tab = row?.[tg?5:4];
    const exact = tab != null;
    const angle = exact ? (cos ? 90-sign*tab : sign*tab) || 0 :
      (tg ? Math.atan(a) : cos ? Math.acos(a) : Math.asin(a))/rad;
    const principal = tg && Math.abs(angle) >= 90 ? sign*89.99999999999999 : angle;
    const alpha = exact ? pi(principal) : '<i>α</i>';
    const other = cos ? -principal : tg ? principal+180 : 180-principal;
    const points = [mod(principal)];
    if (tg || Math.abs(a)!==1) points.push(mod(other));
    const bases = [principal];
    if (!tg && points.length===2 && a!==0) bases.push(other);
    const period = tg || a===0 ? 180 : 360;
    const series = bases.map((deg,i) => ({
      deg, period, color:colors[fn],
      label:exact ? pi(deg) : i ? (cos?'−':'π − ')+alpha : alpha
    }));
    const turns = points.map((deg,i) => {
      if (exact) return pi(deg);
      const expr = i===0 ? (principal<0 ? '2π + ' : '') + alpha :
        cos ? (principal<0?'−':'2π − ') + alpha :
        tg ? 'π + '+alpha : 'π − '+alpha;
      return expr+' ≈ '+approx(deg);
    });
    return {principal, exact, alpha, turns, series, period, points};
  }

  const ranges = {sin:'[−'+hp+', '+hp+']',cos:'[0, π]',tg:'(−'+hp+', '+hp+')'};
  const axis = {sin:'ординату',cos:'абсциссу'};
  const count = ['Нет точек пересечения','Одна точка касания','Две точки пересечения'];
  const word = {sin:'синуса',cos:'косинуса',tg:'тангенса'};
  function answer(rows) {
    return rows.map(({label,period}) => '<i>x</i> = '+(label==='0'?'':label+' + ')+
      (period===180?'π':'2π')+'<i>n</i>').join('<br>');
  }
  function drawing(fn,c,points,showRange,showMain,hide,branches) {
    const color=colors[fn], a=c.value, tangent=fn==='tg';
    const pt=(d,r=200)=>[r*Math.cos(d*rad),-r*Math.sin(d*rad)];
    const path=(p,col,w,more='')=>'<path d="'+p+'" stroke="'+col+'" stroke-width="'+w+'" '+more+'/>';
    const dot=(x,y,r,fill,col,w)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+col+'" stroke-width="'+w+'"/>';
    const blocked=[];
    function tag(x,y,label,col) {
      blocked.push([x,y]);
      return '<text x="'+x+'" y="'+(y+7)+'" text-anchor="middle" fill="'+col+
        '" font-family="Cambria,Times New Roman,serif" font-size="21" font-style="italic" '+
        'stroke="white" stroke-width="5" stroke-linejoin="round" paint-order="stroke">'+label+'</text>';
    }
    let out = '<g fill="none" stroke-linecap="round" stroke-linejoin="round">';
    const excluded = showRange && tangent;
    if (showRange) {
      const arc=fn==='cos'?'M200 0A200 200 0 0 0 -200 0':'M0 200A200 200 0 0 0 0 -200';
      out+=path(arc,color,18,'opacity=".12"')+path(arc,color,7);
    }
    const edge=250;
    if (tangent) {
      const u=edge/Math.max(1,Math.abs(a));
      out+=path('M'+(-u)+' '+a*u+'L'+u+' '+(-a*u),color,3.2);
    } else if (!branches || a!==0) {
      const v=fn==='cos', t=(v?1:-1)*a*200;
      if (Math.abs(t)<=edge) out+=path(v?'M'+t+' -250V250':'M-250 '+t+'H250',color,3.2);
      else {
        const angle=(v?90:0)+(a<0?180:0);
        out+='<g transform="rotate('+angle+')">'+path('M-100 -220V-246M-108 -238L-100 -246L-92 -238',color,3)+'</g>';
      }
    }
    if (branches) out+=path('M-250 0H250',blue,3.2);
    if (showMain && points.length) {
      const d = points[0] > 180 ? points[0]-360 : points[0];
      out+=path('M0 0L'+pt(d),blue,3.6);
      if (Math.abs(d)>6) {
        const arc='A65 65 0 0 '+(d<0?1:0)+' '+pt(d,65);
        out+='<path d="M0 0H65'+arc+'Z" fill="'+blue+'" opacity=".10"/>';
        out+=path('M65 0'+arc,blue,2.4);
        out+='<g transform="rotate('+(-d)+') scale(1 '+(d<0?1:-1)+')"><path d="M65 4L60 -6H70Z" fill="'+blue+'"/></g>';
        if (!hide && Math.abs(d)>23) out+=tag(...pt(d/2,91),'α',blue);
      }
    }
    const positions = points.map(d=>pt(d));
    if (showRange) {
      for (const d of (fn==='cos'?[0,180]:[90,270])) {
        const [x,y]=pt(d);
        if (!excluded && points.includes(d)) continue;
        out+=dot(x,y,6,excluded?'white':color,color,3);
        blocked.push([x,y]);
      }
    }
    // Place letters away from either axis, the cutting line, and nearby points.
    positions.forEach(([x,y],i)=>{
      const col=branches && points[i]%180===0 ? blue : color;
      const main=showMain && i===0;
      const isNearOpen=excluded && Math.abs(x)<15;
      if (!isNearOpen) {
        if (main) out+=dot(x,y,16,blue+'20',blue,1.4);
        out+=dot(x,y,main?9:8,main?blue:col,'white',3);
      } else {
        // Keep the open endpoint legible at very steep slopes.
        out+=path('M'+x+' '+(y*.83)+'L'+x+' '+(y*.94),main?blue:col,3);
      }
      const d=points[i], label='ABCD'[i];
      const candidates=[0,32,-32,58,-58,88,-88,125,-125,150,-150,180];
      if (hide) return;
      for(const delta of candidates) {
        const [dx,dy]=pt(d+delta,30), u=x+dx, v=y+dy;
        const dist=tangent ? Math.abs(v+a*u)/Math.hypot(1,a) :
          Math.abs(fn==='cos'?u-200*a:v+200*a);
        if (Math.abs(u)<16 || Math.abs(v)<16 || dist<13 || Math.abs(u)>227 || Math.abs(v)>227) continue;
        if ([...positions,...blocked].some(([m,n])=>Math.hypot(u-m,v-n)<24)) continue;
        out+=tag(u,v,label,main?blue:col);
        break;
      }
    });
    return out+'</g>';
  }

  function compound(step,hide) {
    const title='Составные уравнения';
    const goal='Сохранить обе ветви при разложении на множители.';
    const original='2sin² <i>x</i> − sin <i>x</i> = 0';
    const product='sin <i>x</i> (2sin <i>x</i> − 1) = 0';
    const first=tint(blue,'sin <i>x</i> = 0'), second=tint(colors.sin,'sin <i>x</i> = '+half);
    const series = [
      {deg:0,label:'0',period:180,color:blue},
      {deg:30,label:pi(30),period:360,color:colors.sin},
      {deg:150,label:pi(150),period:360,color:colors.sin}
    ];
    const result = answer(series);
    const compact = tint(blue,answer([series[0]])) + ', &nbsp;' + tint(colors.sin,answer(series.slice(1)));
    const note=original+'<br>'+product+'<br>'+first+' или '+second+'<br>'+result+', &nbsp;<i>n</i> ∈ ℤ.';
    const [caption,text,formula] = [
      ['Общий множитель','Оба слагаемых содержат sin <i>x</i>. Вынесем его за скобки.',original],
      ['Произведение равно нулю','Хотя бы один множитель равен нулю. Деление на sin <i>x</i> привело бы к потере корней.',product],
      ['Первый множитель','На оси <i>Ox</i> лежат две точки окружности. Им соответствуют углы 0 и π. Получаем <i>x</i> = π<i>n</i>, <i>n</i> ∈ ℤ.',first],
      ['Второй множитель','Из 2sin <i>x</i> − 1 = 0 получаем вторую прямую. Она даёт углы '+pi(30)+' и '+pi(150)+'.',second],
      ['Четыре точки за оборот','Синие отметки повторяются через π. Каждая из красных точек даёт серию с шагом 2π.',first+' или '+second],
      ['Объединение решений','В каждой серии <i>n</i> ∈ ℤ. Первая серия даёт за один оборот две точки, остальные дают по одной.',compact]
    ][step-1];
    const points = step<3 ? [] : step===3 ? [0,180] : [0,180,30,150];
    const svg = step<3 ? '' : drawing('sin',constant(step===3?'0':'1/2'),points,false,false,hide,true);
    return {title,goal,caption,text,formula:hide?'':formula,note,svg,solutions:step>=5?series:[],points,principal:null};
  }

  function build(id,step,s={}) {
    step=Math.max(1,Math.min(6,Math.floor(+step)||1));
    const hide=!!s.hide;
    if (id==='compound') return compound(step,hide);
    const inverse=id==='inverse', fn=['sin','cos','tg'].includes(s.fn)?s.fn:'sin';
    const c=constant(s.a) || constant('1/2');
    const tg=fn==='tg', cos=fn==='cos', a=c.value;
    const m=solve(fn,c), range=ranges[fn], arc='arc'+fn;
    const title=inverse?'Обратные функции':'Простейшие уравнения';
    const goal=inverse?'Выбрать единственный угол на допустимой дуге.':'Перейти от точек окружности ко всем корням уравнения.';
    const eq=tint(colors[fn],fn+' <i>x</i>')+' = '+c.label;
    const inv=tint(colors[fn],arc)+'('+c.label+')';
    const line=tg?'Поверните прямую <i>y</i> = <i>ax</i> вокруг центра. Её угловой коэффициент равен <i>a</i>.':
      cos?'Переместите вертикальную прямую <i>x</i> = <i>a</i>. У всех её точек одна абсцисса.':
        'Переместите горизонтальную прямую <i>y</i> = <i>a</i>. У всех её точек одна ордината.';
    const ends = tg?'Концы дуги исключены. В этих точках тангенс не определён.':'Оба конца дуги входят в промежуток.';
    const allowed = '<i>α</i> ∈ '+range;
    const definition = fn+' <i>α</i> = <i>a</i>, &nbsp;'+allowed;
    const restriction = tg ? '<i>a</i> ∈ ℝ' : '−1 ≤ <i>a</i> ≤ 1';
    const no = 'Решений нет';
    const noInv = 'Значение не определено';
    const none = 'Значения '+word[fn]+' лежат в отрезке [−1, 1]. Прямая проходит вне окружности.';
    const found = !m ? none : m.points.length===1 ? 'Прямая касается окружности. Обе ветви дают одну и ту же точку.' :
      tg?'Точки диаметрально противоположны. Для перехода между ними достаточно поворота на π.':
      'Точки имеют одинаковую '+axis[fn]+' и симметричны относительно оси <i>O'+(cos?'x':'y')+'</i>.';
    const principal = m ? inv+(m.exact?' = '+m.alpha:' ≈ '+approx(m.principal)) : noInv;
    const alias = m && !m.exact ? '<i>α</i> = '+inv : '';
    const n = '<i>n</i> ∈ ℤ';
    const general = m ? answer(m.series) : no;
    let caption,text,formula;
    const t = m?.turns.map((v,i)=>'<i>x</i>'+(i?'₂':'₁')+' = '+v).join('<br>');
    if (inverse) {
      [caption,text,formula]=[
        ['Какой угол выбрать?','Найдём угол, для которого значение '+word[fn]+' равно <i>a</i>.',eq],
        ['Прямая на чертеже',line,eq],
        [count[m?.points.length||0],found,m?eq:no],
        ['Допустимая дуга','Для '+arc+' выбирают углы из промежутка '+range+'. '+ends,allowed],
        ['Главное значение',m?'Точка A лежит на выделенной дуге. Угол отсчитываем от положительного направления оси <i>Ox</i>.':none,principal],
        ['Определение','При '+restriction+' угол <i>α</i> = '+arc+'(<i>a</i>) однозначно задаётся условиями<br>'+definition+'.',principal]
      ][step-1];
    } else {
      const shown = m?.exact ? '<i>α</i> = '+inv+' = '+m.alpha : alias;
      const repetition = m?.period===180 ?
        (tg?'Тангенс повторяется через π. Обе точки дают одну серию.':'Нули '+word[fn]+' следуют через π. Их можно записать одной серией.') :
        'Каждой точке соответствует серия углов с шагом 2π. На прямой видны повторения за соседние обороты.';
      [caption,text,formula]=[
        ['Построение прямой',line,eq],
        [count[m?.points.length||0],found,m?eq:no],
        ['Один оборот',m?'Берём углы из промежутка [0, 2π).'+(alias?'<br>'+t:''):none,m?alias||t:no],
        ['Главное значение',m?'Для '+arc+' выбираем '+allowed+'. '+ends+(alias?'<br><i>α</i> ≈ '+approx(m.principal):''):none,m?shown:no],
        ['Периодичность',m?repetition: none,m?eq:no],
        ['Общий ответ',m?(alias?alias+'.<br>':'')+'В '+(m.series.length>1?'каждой серии':'этой серии')+' '+n+'.':none,general]
      ][step-1];
    }
    const note=inverse ? '<i>α</i> = '+arc+'(<i>a</i>), &nbsp;'+restriction+'<br>'+definition+'<br>'+principal :
      eq+'<br>'+(alias?alias+'<br>':'')+general+(m?', &nbsp;'+n:'')+'.';
    const points=step>=(inverse?3:2) && m ? m.points : [];
    const showRange=step===4 || inverse && step>=4;
    const svg=inverse && step===1?'':drawing(fn,c,points,showRange,showRange && m,hide,false);
    return {title,goal,caption,text,formula:hide?'':formula,note,svg,solutions:!inverse && step>=5 && m ? m.series:[],
      points,principal:m?.principal??null};
  }

  globalThis.Eq=Object.freeze({build,parse,drag});
})();
