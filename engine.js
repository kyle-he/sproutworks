const Garden = (() => {
  const width = 11, height = 7, size = width * height;
  const directions = ['up', 'right', 'down', 'left'];
  const cells = Array.from({length: size}, (_, i) => i);
  const neighbors = cells.map(i => [
    i >= width ? i - width : -1,
    i % width < 10 ? i + 1 : -1,
    i < size - width ? i + width : -1,
    i % width > 0 ? i - 1 : -1
  ]);
  const points = s => s ? s.split(' ').map(p => parseInt(p[0], 16) + width * Number(p[1])) : [];
  const pieces = s => Object.fromEntries(s ? s.split(' ').map(p => [points(p)[0], '^>v<f'.indexOf(p[2])]) : []);
  function level(name, note, seeds, flowers, rocks, answer, buds = '', gates = '') {
    const solution = pieces(answer);
    const tools = Object.values(solution);
    return {name, note, seeds: pieces(seeds), flowers: points(flowers), rocks: points(rocks),
      buds: points(buds), gates: points(gates), solution, order: points(answer),
      arrows: tools.filter(t => t !== 4).length, forks: tools.filter(t => t === 4).length};
  }

  const levels = [
    level('First Bloom', 'Use pipes to guide the sprout to the pink flower.', '14>', '91',
      '21 31 32 74 75 85', '54^ 51>'),
    level('Around the Bend', 'Vines stop at rocks and can’t cross themselves.', '11>', '85',
      '51 52 53 54 55 24 25 73 83 90', '31v 36> 86^'),
    level('Switchback', 'Use the gaps in the stone walls.', '15^', '95',
      '03 13 23 42 43 44 45 46 70 71 72 73 74 81 93', '14> 34^ 31> 61v 65>'),
    level('Fast Friends', 'Both sprouts grow at the same time. Reach both flowers.', '03> a3<', '82 14',
      '20 21 51 55 85 86 04 a2', '33v 34< 73^ 72>'),
    level('The Great Divide', 'A fork splits one vine into three. Reach both flowers.', '15>', '51 95',
      '21 22 23 74 73 83 36 80', '55f'),
    level('Three Wishes', 'Each flower stops the vine that reaches it.', '13>', '81 93 25',
      '11 32 54 72 74 75 76 90 46', '43f 41> 45<'),
    level('Crown of Leaves', 'Build a second branch from the first.', '05>', '20 62 96 90',
      '11 13 33 53 63 83 84 86 44 46', '25f 22f 75f 70> 95v'),
    level('No Loose Ends', 'When two tips meet, both stop growing.', '03> a3<', '41 65 05 a1',
      '00 12 34 32 51 52 53 54 55 74 72 94 a6', '23f 21> 25< 83f 81> 85<'),
    level('Wake Up', 'Bend a vine around the bud. Touch two sides to wake it.', '05>', '91',
      '11 21 23 33 32 63 73 83 84 65 66', '55^ 54< 41>', '44'),
    level('Company', 'When two sides light up, the bud grows vines from its open sides.', '01> a5<', '05 a1 50',
      '21 22 24 40 46 60 66 84 82 85', '11v 13> 95^ 93< 51f 55<', '53'),
    level('Propagation', 'Each open bud can help wake the bud beside it.', '05>', '10 90 96',
      '13 12 32 36 46 52 73 74 84 85', '25f 20< 60> 75v 76>', '34 44 54 64'),
    level('After the Rain', 'Wake both buds and reach all four flowers.', '06> a0<', '01 a5 50 56',
      '02 12 24 41 51 52 53 54 55 65 82 94 a4', '46^ 43< 23^ 22> 31f 30> 60v 63> 83v 84< 75f 76<', '32 74'),
    level('Through the Mist', 'Vines travel between blue portals and keep going in the same direction.', '15>', '94',
      '40 41 42 43 44 45 46 24 63 73 83 93 a3', '35^ 61< 51v 54>', '', '32 62'),
    level('Skipping Stones', 'The portals can carry just one vine.', '03>', '20 26 91 95',
      '11 15 40 41 42 43 44 45 46 72 74 73 83 93', '23f 63f 61> 65>', '', '33 53'),
    level('Downstream', 'A portal touched by a vine counts toward waking a bud.', '06>', '50 91 a6',
      '30 31 32 33 34 35 40 45 62 73 83 93 75 85', '26f 66f 51f', '54', '23 55'),
    level('Entangled', 'Make room for the branches that grow last.', '03> a3<', '30 36 70 76 52 54',
      '21 25 32 34 41 45 61 65 72 74 81 85', '13f 93f 10> 16> 90< 96<', '53'),
    level('Chain Reaction', 'Start a chain of buds across the garden.', '06>', '00 40 60 a0 a6',
      '01 13 31 51 53 71 93 a1 86', '16^ 15> 25f 20< 84^ 80> 95v 96>', '34 44 54 64 74'),
    level('Evergreen', 'Wake both buds and reach all six flowers with one sprout.', '06>', '00 50 a0 05 a5 96',
      '12 32 34 43 63 65 72 92', '26f 25f 51f 01^ 80> 86f 85f', '54 84', '23 83')
  ];

  function initial(level) {
    const links = Array(size).fill(0);
    const filled = Object.keys(level.seeds).map(Number);
    const tips = filled.map(i => [i, level.seeds[i]]);
    return {filled: new Set(filled), links, tips, entrances:{}, triggers:{}, tick: 0, blooms: 0, fresh: [], woken: [], won: false};
  }

  // Compute all arrivals from the previous generation before activating buds.
  function advance(level, tools, previous) {
    const filled = new Set(previous.filled);
    const links = previous.links.slice(), tips = [], fresh = [], woken = [];
    const arrivals = new Map();
    const entrances = {...previous.entrances};
    const triggers = {...previous.triggers};
    let transfer = previous.transfer;
    let blooms = previous.blooms;
    for (const [from, dir] of previous.tips) {
      const to = neighbors[from][dir];
      if (to < 0 || previous.filled.has(to) || level.rocks.includes(to) || level.buds.includes(to)) continue;
      links[from] |= 1 << dir;
      links[to] |= 1 << ((dir + 2) % 4);
      if (!arrivals.has(to)) arrivals.set(to, []);
      arrivals.get(to).push(dir);
    }
    function fill(p) {
      filled.add(p);
      fresh.push(p);
    }
    for (const [p, incoming] of arrivals) {
      fill(p);
      if (level.flowers.includes(p)) {
        blooms++;
        continue;
      }
      if (incoming.length > 1) continue;
      const dir = incoming[0];
      entrances[p] = dir;
      if (level.gates.includes(p)) {
        const other = level.gates.find(g => g !== p);
        if (other !== undefined && !arrivals.has(other) && !filled.has(other)) {
          fill(other);
          entrances[other] = dir;
          transfer = {from:p, to:other, dir, tick:previous.tick+1};
          tips.push([other, dir]);
        }
      } else if (tools[p] === 4) {
        for (const turn of [0, 1, 3]) tips.push([p, (dir + turn) % 4]);
      } else {
        tips.push([p, tools[p] ?? dir]);
      }
    }
    for (const p of level.buds) {
      if (filled.has(p)) continue;
      const touching = neighbors[p].filter(n => filled.has(n));
      if (touching.length >= 2) {
        woken.push(p);
        triggers[p] = touching;
      }
    }
    for (const p of woken) {
      fill(p);
      for (let dir = 0; dir < 4; dir++) tips.push([p, dir]);
    }
    return {filled, links, tips, entrances, triggers, transfer, tick: previous.tick + 1, blooms, fresh, woken, won: blooms === level.flowers.length && blooms > 0 && level.buds.every(p => filled.has(p))};
  }

  function simulate(level, tools) {
    let state = initial(level);
    while (!state.won && state.tips.length && state.tick <= size) state = advance(level, tools, state);
    return state;
  }

  // Keep the original contacts after the bud itself starts filling adjacent tiles.
  function contacts(state,p) {
    return state.triggers[p] ?? neighbors[p].filter(q=>state.filled.has(q));
  }

  function fixed(level, p) {
    return p in level.seeds || ['rocks', 'buds', 'gates', 'flowers'].some(k => level[k].includes(p));
  }
  return {levels, initial, advance, simulate, width, height, size, cells, neighbors, contacts, fixed, directions};
})();
