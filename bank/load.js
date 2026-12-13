import { prototypes } from './prototypes.js';
import { byRounds } from './rounds.js';

// These classic scripts are shared with the stand-alone trainers.
function script(src) {
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script');
    tag.onload = resolve;
    tag.onerror = reject;
    tag.src = src;
    document.head.append(tag);
  });
}

const cache = new Map();
export function load(number, classic = script) {
  if (!cache.has(number)) cache.set(number, read(number, classic).catch(error => {
    cache.delete(number);
    throw error;
  }));
  return cache.get(number);
}

async function read(number, classic) {
  let blocks, source;
  if (number === 11) {
    if (typeof graphCollections === 'undefined') await classic('oge11/bank.js');
    if (typeof lineFormula === 'undefined') await classic('oge11/linear.js');
    source = Object.values(graphCollections).flatMap(pack => pack.tasks);
  } else if (number === 19) {
    await classic('oge19/bank.js');
    source = oge19Bank;
  } else if ([15,16,17].includes(number)) {
    if (number === 17) blocks = (await import('../oge17/bank.js')).default;
    else {
      await classic('oge' + number + '/bank.js');
      blocks = number === 15 ? oge15Bank : oge16Bank;
    }
    source = blocks.flatMap(block => block.topics.flatMap(topic => topic.tasks));
  } else source = (await import('./tasks' + number + '.js')).default;
  const groups = number >= 21 ? source : prototypes(number, source, blocks);
  return { groups, tasks: byRounds(groups), blocks, source };
}
