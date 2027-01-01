// Each pair of brackets delimits one fraction or one radicand. The brackets
// may be nested, as in [2√[3]/5] or √[[a/b]].
function mathNode(tag, ...children) {
  const node = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
  node.append(...children);
  return node;
}

function endOfGroup(text,start) {
  let depth=0, slash=-1;
  for(let i=start;i<text.length;i++) {
    if(text[i]==='[') depth++;
    if(text[i]==='/' && depth===1) slash=i;
    if(text[i]===']' && --depth===0) return {end:i,slash};
  }
  return null;
}

function formula(text) {
  const parts=[];
  let start=0;
  const plain=end=>{
    if(end>start) parts.push(text.slice(start,end));
  };
  for(let i=0;i<text.length;i++) {
    let item;
    if(text[i]==='√' && text[i+1]!=='[') {
      const value=text.slice(i+1).match(/^(?:\d+(?:,\d+)?|[a-zA-Zα-ωπ])/u)?.[0];
      if(!value)continue;
      plain(i);
      item=mathNode('msqrt', mathNode('mtext',value));
      i+=value.length;
    } else if(text[i]==='[' || text.startsWith('√[',i)) {
      const root=text[i]==='√';
      const group=endOfGroup(text,i+Number(root));
      if(!group || (!root && group.slash<0)) continue;
      plain(i);
      const {end,slash}=group;
      item=root ? mathNode('msqrt',row(text.slice(i+2,end))) :
        mathNode('mfrac',row(text.slice(i+1,slash)),row(text.slice(slash+1,end)));
      i=end;
    } else continue;
    parts.push(item);
    start=i+1;
  }
  plain(text.length);
  return parts;
}

function row(text) {
  const parts=formula(text).map(part=>typeof part==='string'?mathNode('mtext',part):part);
  // The drawing pad turns radicals into text for PNG. Keep each fraction
  // operand in its own element even when it consists of just one radical.
  return mathNode('mrow',...parts);
}

export function appendText(node, text) {
  for(const part of formula(text)) {
    if(typeof part==='string')node.append(part);
    else {
      const math=mathNode('math',part);
      math.setAttribute('displaystyle','true');
      node.append(math);
    }
  }
}

export function searchable(text) {
  return text.replace(/[[\]]/gu,'').toLowerCase().replaceAll('ё', 'е').replace(/\s+/gu, '');
}
