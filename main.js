const $ = id => document.getElementById(id);
const {levels, cells, directions, fixed} = Garden;
const pad = n => String(n).padStart(2, '0');
const get = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('sproutworks.' + key)) ?? fallback; }
  catch { return fallback; }
};
function save(key, value) {
  try { localStorage.setItem('sproutworks.' + key, JSON.stringify(value)); } catch {}
}
const cream='#f9e9c5', gold='#ffcf61', ink='#1d3a29';
function makeIcon(name) {
  const el=document.createElement('canvas');
  if(name==='arrow'||name==='fork'){
    const icon=Art.pipeIcon(name==='fork');
    icon.setAttribute('aria-hidden','true');
    return icon;
  }
  el.width=el.height=12;
  el.setAttribute('aria-hidden','true');
  const c=el.getContext('2d');
  function r(x,y,w,h,color=cream) {
    c.fillStyle=color;c.fillRect(x,y,w,h);
  }
  const pix=(rows,colors)=>rows.split('/').forEach((line,y)=>[...line].forEach((ch,x)=>{
    if(colors[ch])r(x,y,1,1,colors[ch]);
  }));
  const a=(dir,x,y,color,size=4)=>{
    c.save();c.translate(x,y);c.rotate(dir*Math.PI/2);
    for(let i=0;i<size;i++)r(-i-1,-size+i,i*2+2,1,color);
    r(-1,0,2,size,color);
    c.restore();
  };
  switch(name){
    case 'logo': case 'seed':
      pix('.......ggggg/......ghhhgg/gggg.gghhgg./ghhhgggggg../.gghhgl...../..gggll...../.....l....../.....l....../...yyyyyy.../..yytbybty../..tttttttt../...oooooo...', {g:'#8edb54',h:'#d1fa74',l:'#5da845',y:'#ffce60',t:'#e08a40',b:'#352138',o:'#97513c'});break;
    case 'grid':
      for(const x of [1,7])for(const y of [1,7])r(x,y,4,4);break;
    case 'sound':case 'mute':
      r(1,4,3,4);r(3,3,1,6);r(4,2,1,8);r(5,1,1,10);
      if(name==='sound'){r(7,4,1,4);r(9,2,1,2);r(10,4,1,4);r(9,8,1,2);}
      else{for(let i=0;i<4;i++){r(7+i,4+i,1,1);r(10-i,4+i,1,1);}}break;
    case 'help':r(4,1,4,2);r(2,2,2,2);r(8,2,2,3);r(7,5,2,1);r(5,6,3,1);r(5,7,2,1);r(5,9,2,2);break;
    case 'left':case 'right':
      for(let j=0;j<5;j++){const x=name==='left'?7-j:3+j;r(x,j+1,2,2);r(x,9-j,2,2);}break;
    case 'erase':
      pix('....../......xxx/.....xxxxx/....xxxxxxx/...xxxxxxxo/..hoooooxo/.hhhhoooo/.hhhhhoo/..hhhhho/...hhho/....ooooooo',{x:'#ff99a1',o:'#c96680',h:'#ffdfbd'});break;
    case 'rotate':
      c.translate(12,0);c.scale(-1,1);
      pix('..../..x..xxxx/..xxxxxxxx/..xxx...xxx/..xxxx...xx/..........x/.xx......xx/.xx......xx/..xx....xx/...xxxxxxx/....xxxx',{x:gold});break;
    case 'undo':a(3,4,5,cream,4);r(7,4,3,2);r(9,5,2,4);r(4,9,6,1);r(4,10,5,1);break;
    case 'reset':
      pix('..../..x..xxxx/..xxxxxxxx/..xxx...xxx/..xxxx...xx/..........x/.xx......xx/.xx......xx/..xx....xx/...xxxxxxx/....xxxx',{x:cream});break;
    case 'step':case 'play':
      for(let j=0;j<5;j++)r(name==='step'?1:3,j+1,2*j+1,10-2*j,name==='step'?cream:ink);
      if(name==='step')r(10,1,2,10);break;
    case 'pause':r(2,1,3,10,ink);r(7,1,3,10,ink);break;
    case 'mouse':case 'mouseR':
      pix('....xxxx/...x....x/..x......x/..x......x/..x......x/..xxxxxxxx/..x......x/..x......x/..x......x/...x....x/....xxxx',{x:'#dcd3e5'});
      r(name==='mouse'?3:6,2,3,3,'#e6dbed');break;
    case 'bulb':
      pix('....xxxx/...x....x/..x......x/..x......x/..x......x/...x....x/....x..x/....xxxx/..../....xxxx/.....xx',{x:gold});break;
    case 'close':for(let i=0;i<8;i++){r(1+i,1+i,2,2);r(8-i,1+i,2,2);}break;
    case 'flower':
      pix('....ppp/...phhhp/.ppphhhppp/.phpyyyphp/.phpyyyphp/.ppphhhppp/...phhhp/....ppp./.ggg.g.ggg/..ggggggg/....ggg',{p:'#f76594',h:'#ffb8cb',y:gold,g:'#a1dc62'});break;
    case 'rock':
      pix('..../...gggggg/..glllllgg/.gggggllgg/.ghghhgggt/.hhhhhtttt/.hhhttttttt/.hhtttttttt/.ttttttddd/..ddddddd',{g:'#78a452',l:'#bad663',h:'#b1aabe',t:'#77708e',d:'#514759'});break;
    case 'bud':
      pix('.....pp/...pphhpp/..phhhhhhp/..phhpphhp/.phpppppphp/.hppplllpph/..ppllllpp/...pplhpp/.....gg/...gggggg',{p:'#c485ff',h:'#ffdbff',l:'#9c66c9',g:'#9ad061'});break;
    case 'pool':
      pix('..../..../...bbbbbb/..bhhhhhhb/.bhhbbbbhhb/.bhbbllbbhb/.bhhbbbbhhb/..bhhhhhhb/...bbbbbb',{h:'#82f6ff',b:'#779df8',l:'#413d91'});break;
    case 'edit':for(let i=0;i<7;i++)r(8-i,1+i,3,3,gold);r(1,9,2,2,gold);break;
    case 'share':a(0,6,4,gold,4);r(1,6,1,5,gold);r(10,6,1,5,gold);r(1,10,10,1,gold);break;
  }
  return el;
}
function icons(root=document) {
  root.querySelectorAll('[data-icon]').forEach(el=>el.replaceChildren(makeIcon(el.dataset.icon)));
}
icons();
for(let i=0;i<62;i++) {
  const dot=document.createElement('i');
  dot.style.cssText='left:'+Math.random()*100+'%;top:'+(Math.random()*72+27)+'%;animation-delay:-'+Math.random()*9+'s;animation-duration:'+(4+Math.random()*7)+'s';
  $('dust').append(dot);
}

let sound=get('sound',true), audio;
function updateSound() {
  $('sound').replaceChildren(makeIcon(sound?'sound':'mute'));
  $('sound').title=sound?'Mute sound':'Enable sound';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function chime(index=0, volume=.05, duration=.22, delay=0) {
  if(!sound)return;
  try {
    audio ??= new AudioContext();
    if(audio.state==='suspended') audio.resume();
    const start=audio.currentTime+delay;
    const osc=audio.createOscillator(), gain=audio.createGain();
    osc.type='sine';
    osc.frequency.value=[261.63,329.63,392,440,523.25,659.25,784,880,1046.5][index%9];
    gain.gain.setValueAtTime(.0001,start);
    gain.gain.exponentialRampToValueAtTime(volume,start+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+duration+.03);
  } catch {}
}
$('sound').onclick=()=>{sound=!sound;save('sound',sound);updateSound();chime(4);};
updateSound();

let level, index=0, state, tools={}, historyStack=[], selected=0, hover=-1, hint=-1;
let running=false, editing=false, brush='seed', keyboard=false, timer, messageTimer;
let lastTick=-Infinity;
let particles=[], completed=new Set(get('completed',[]));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch=matchMedia('(pointer:coarse)').matches;
const active=()=>state.tick>0;
const workshop=()=>index===-1;
const exhausted=()=>!state.tips.length && !state.won;
const amount=t=>(t===4?level.forks:level.arrows)-Object.values(tools).filter(v=>(t===4)===(v===4)).length;
function message(text, ms=2600) {
  clearTimeout(messageTimer);
  $('message').textContent=text;
  $('message').hidden=!text;
  if(text)messageTimer=setTimeout(()=>{$('message').hidden=true;},ms);
}
function burst(p,colors,n=12) {
  if(reduced)return;
  for(let i=0;i<n;i++)particles.push({
    x:Art.x(p),y:Art.y(p),dx:(Math.random()-.5)*54,dy:-Math.random()*42-4,
    color:colors[i%colors.length],life:520+Math.random()*520,born:performance.now(),star:i%4===0
  });
}
function stop() {
  running=false;
  clearTimeout(timer);
}
function rewind() {
  stop();cancelPress();picked=-1;inspected=-1;transferTime=-Infinity;
  lastTick=-Infinity;state=Garden.initial(level);particles=[];message('');hint=-1;
}
const ERASE=-1;
let picked=-1, inspected=-1, plan, aim=null, transferTime=-Infinity;
function updatePlan() {
  plan=Garden.simulate(level,tools);
}
function focusCell() {
  if(hover>=0)return fixed(level,hover)?hover:-1;
  return inspected;
}
function describe(p) {
  if(p<0)return '';
  if(level.buds.includes(p)) {
    if(state.triggers[p])return 'Awake! The green checks show which tiles woke this bud.';
    const count=Math.min(2,Garden.contacts(active()?state:plan,p).length);
    const prefix=active()?'Bud':'Preview';
    return prefix+' · '+count+'/2 sides · '+['Touch two sides with vines.','Touch one more side.','This bud is ready to open.'][count];
  }
  if(level.gates.includes(p)) {
    const pair=plan.transfer;
    if(!pair)return 'Enter a portal to grow from its twin in the same direction.';
    const where=pair.from===p?'enters here and exits':'exits here';
    return 'The vine '+where+' heading '+directions[pair.dir]+'.';
  }
  if(p in level.seeds)return 'Sprout · Grows '+directions[level.seeds[p]]+'.';
  if(level.flowers.includes(p))return level.buds.length?'Reach every flower and wake every bud to finish.':'Reach every pink flower to finish.';
  if(level.rocks.includes(p))return 'Turn the vine before it reaches this tile.';
  return '';
}
function updateInstruction() {
  const p=focusCell();
  let line='';
  const pipe=picked in tools && tools[picked]!==4;
  $('rotate').hidden=editing || active() || !pipe || selected===ERASE;
  if(editing) {
    line=({seed:'Tap a sprout again to turn it.',flower:'Every pink flower needs a vine.',rock:'Rocks block vines.',bud:'Two marked neighbors wake a bud.',pool:'Place a pair of portals.',erase:'Choose a tile to remove it.'})[brush];
  }else if(active())line='Reset growth to edit. Your pieces stay in place.';
  else if(selected===ERASE)line='Choose a piece to remove it. Pick a tool to build again.';
  else if(hover>=0 && level.buds.some(q=>Garden.neighbors[q].includes(hover)) && !fixed(level,hover) && !(hover in tools)){
    line='A vine on this tile counts toward the nearby bud.';
  }
  else if(hover in tools && tools[hover]===4)line='Fork · One vine enters. Three grow out.';
  else if(hover in tools){
    const next=(tools[hover]+1)%4;
    line=(touch?'Tap':'Click')+' to turn '+directions[next]+' · Drag to aim';
  }
  else if(pipe) {
    const blocked=plan.entrances[picked]!==undefined && (plan.entrances[picked]+2)%4===tools[picked];
    if(blocked)line='The pipe points back. Turn it.';
    else if(plan.entrances[picked]===undefined)line='The vine misses this pipe.';
    else line=(touch?'Tap':'Click')+' again or drag to aim.';
  }else if(level.buds.length && hover<0 && !Object.keys(tools).length){
    line=touch?'Tap a purple bud to preview your route.':'Hover over a purple bud to preview your route.';
  }else if(selected===4 || tools[picked]===4)line='A fork sends vines forward, left and right.';
  else line=touch?'Tap to place a pipe. Tap again to rotate.':'Click to place a pipe. Click again to rotate.';
  $('instruction').textContent=editing?line:describe(p)||line;
}
function toolUI(id,n) {
  const btn=$(id);
  btn.hidden=n===4?!level.forks:!level.arrows;
  const left=amount(n);
  btn.querySelector('b').textContent=left;
  btn.setAttribute('aria-label',(n===4?'Fork':'Pipe')+', '+left+' left');
  btn.setAttribute('aria-pressed',selected===n);
}
function ui() {
  const win=state.won;
  const placed=Object.keys(tools).length;
  const buds=level.buds.filter(p=>state.filled.has(p)).length;
  const flowersLeft=level.flowers.length-state.blooms;
  const asleep=level.buds.length-buds;
  $('number').textContent=workshop()?(editing?'WORKSHOP':'PLAYTEST'):'LEVEL '+pad(index+1);
  document.querySelector('h1').textContent=win?(index===levels.length-1?'Garden Complete!':'In Bloom!'):level.name;
  $('prev').hidden=$('next').hidden=workshop();
  $('prev').disabled=index<=0;
  $('next').disabled=index>=levels.length-1;
  let note=level.note;
  if(editing)note='Add a sprout and a flower, then press Play to test your garden.';
  else if(win)note='Garden complete in '+state.tick+' steps with '+placed+(placed===1?' piece.':' pieces.');
  else if(exhausted()){
    if(asleep)note=asleep+(asleep===1?' bud is':' buds are')+' still asleep. Fill two marked tiles beside each bud.';
    else if(!placed)note='The vine grew straight ahead. Reset growth to place a guide.';
    else note='Growth stopped with '+flowersLeft+(flowersLeft===1?' flower':' flowers')+' left. Reset growth to try a new route.';
  }else if(active())note=(running?'Growing':'Paused')+' · Step '+state.tick;
  $('note').textContent=note;
  $('controls').hidden=editing;
  $('palette').hidden=!editing;
  $('edit').hidden=!workshop()||editing;
  $('share').hidden=!workshop();
  $('hint').hidden=workshop()||win||running;
  $('clear-pieces').hidden=editing||active()||!placed;
  updateInstruction();
  if(editing){
    for(const b of $('palette').querySelectorAll('[data-brush]'))b.setAttribute('aria-pressed',brush===b.dataset.brush);
    return;
  }
  toolUI('arrow',0);toolUI('fork',4);
  $('erase').setAttribute('aria-pressed',selected===ERASE);
  $('undo').disabled=!historyStack.length;
  $('build').classList.toggle('inactive',active());
  $('build').inert=active();
  $('playback').hidden=!active();
  $('reset').disabled=!active();
  $('progress').textContent=state.blooms+'/'+level.flowers.length+(level.flowers.length===1?' flower':' flowers')+(level.buds.length?' · '+buds+'/'+level.buds.length+(level.buds.length===1?' bud':' buds'):'');
  $('step').disabled=win||exhausted();
  const next=win&&!workshop();
  const label=next?(index===levels.length-1?'Levels':'Next level'):running?'Pause':active()&&!exhausted()&&!win?'Resume':active()?'Replay':'Grow';
  if($('grow').textContent!==label) $('grow').replaceChildren(makeIcon(running?'pause':'play'),document.createTextNode(label));
  $('grow').title=label+' (Space)';
}
function load(n, custom=null, edit=false) {
  index=n;level=custom || levels[n];editing=edit;
  if(!workshop())save('level',index);
  if(location.hash && (!workshop() || edit))window.history.replaceState(null,'',location.pathname);
  tools=workshop()?{}:get('draft.'+index,{});
  historyStack=[];hover=-1;fading=-1;keyboard=false;selected=level.arrows?0:4;
  rewind();updatePlan();Art.background(level);ui();
}
function choose(t) {
  if(active()||editing)return;
  if(t!==ERASE && !level[t===4?'forks':'arrows'])return;
  message('');picked=-1;inspected=-1;hint=-1;
  selected=t;chime(t===4?4:2);ui();
}
function record() {
  historyStack.push({...tools});
}
function commitEdit(p) {
  if(!workshop())save('draft.'+index,tools);
  picked=p;inspected=-1;hint=-1;
  message('');updatePlan();ui();
}
function place(p,erase=false,dir=null) {
  if(p<0)return;
  if(editing){paint(p,erase||brush==='erase');return;}
  if(fixed(level,p)){
    inspected=inspected===p?-1:p;
    if(!active())picked=-1;
    message('');ui();return;
  }
  if(active()){
    inspected=-1;
    message('Press Reset growth to edit your route.');
    updateInstruction();return;
  }
  const old=tools[p];
  if(erase || selected===ERASE){
    if(old===undefined){
      if(!erase)message('Select a pipe or fork to remove it.');
      return;
    }
    record();delete tools[p];chime(0);
    if(!Object.keys(tools).length || selected!==ERASE)selected=old===4?4:0;
    commitEdit(-1);return;
  }
  if(old===4){
    picked=p;inspected=-1;hint=-1;ui();
    message('Forks turn automatically. Choose Remove to take this one out.');
    return;
  }
  if(old!==undefined){
    const next=dir ?? (old+1)%4;
    if(next!==old){record();tools[p]=next;chime(next+2);}
  }else {
    if(amount(selected)<=0){
      message('No '+(selected===4?'forks':'pipes')+' left. Choose Remove to move one.');
      return;
    }
    record();tools[p]=dir ?? selected;chime(3);burst(p,['#ffdf7e','#fffbda'],4);
  }
  commitEdit(p);
}
function undo(){
  if(editing||active()||!historyStack.length)return;
  tools=historyStack.pop();
  if(selected===ERASE)selected=level.arrows?0:4;
  chime(1);commitEdit(-1);
}
function reset(){
  if(editing||!active())return;
  rewind();chime(0);ui();
}
function clearPieces(){
  if(editing||active()||!Object.keys(tools).length)return;
  record();tools={};selected=level.arrows?0:4;
  chime(0);commitEdit(-1);
}
function tick() {
  if(editing||state.won||exhausted())return;
  lastTick=performance.now();
  state=Garden.advance(level,tools,state);
  if(state.transfer?.tick===state.tick)transferTime=lastTick;
  if(state.fresh.length)chime((state.tick+1)%5,.028,.25);
  for(const p of state.fresh) {
    if(level.flowers.includes(p)||level.buds.includes(p)||level.gates.includes(p)){
      chime(6,.065,.5);
      burst(p,['#ffdc6d','#ff91c0','#fff8dc','#a6ff87'],22);
    } else burst(p,['#dffa8b','#b5f477'],3);
  }
  if(state.won){
    stop();
    if(!workshop()){
      completed.add(index);save('completed',[...completed]);save('draft.'+index,{});
    }
    [2,4,5,6,8].forEach((n,i)=>chime(n,.07,.62,i*.095));
    for(const p of state.filled)if(Math.random()<.55)burst(p,['#fbe290','#ffd398','#ff8daf','#cbff75'],9);
  }else if(exhausted()){
    stop();chime(1,.05,.35);chime(0,.05,.4,.14);
  }
  ui();
  const delay=state.woken.length || state.transfer?.tick===state.tick ? 500 : 300;
  if(running)timer=setTimeout(tick,delay);
}
function step(){
  if(editing||state.won||exhausted())return;
  stop();cancelPress();message('');hint=-1;tick();
}
function grow() {
  if(editing)return;
  if(state.won&&!workshop()){
    if(index===levels.length-1)openLevels();
    else load(index+1);
    return;
  }
  if(running){stop();ui();return;}
  if(exhausted()||state.won)rewind();
  cancelPress();message('');hint=-1;running=true;tick();
}
function reveal() {
  if(editing||workshop()||state.won)return;
  if(active())rewind();
  picked=-1;inspected=-1;
  const entries=level.order.map(p=>[p,level.solution[p]]);
  const next=entries.find(([p,t])=>tools[p]!==t);
  const surplus=Object.keys(tools).find(p=>!(p in level.solution));
  if(next) {
    const [p,t]=next;
    hint=+p;selected=t===4?4:0;
    const needsSpace=amount(selected)===0 && (tools[p]===undefined || (tools[p]===4)!==(t===4));
    if(tools[p]!==undefined && (tools[p]===4)!==(t===4)){
      selected=ERASE;message('Remove the highlighted piece first.',5500);
    }else if(needsSpace){
      selected=ERASE;
      hint=Number(Object.keys(tools).find(k=>(tools[k]===4)===(t===4)&&(!(k in level.solution)||(level.solution[k]===4)!==(t===4))));
      message('Remove this piece to free it up.',5500);
    } else message(t===4?'Place a fork here.':'Point the pipe '+directions[t]+' here.',5500);
  } else if(surplus!==undefined){hint=+surplus;selected=ERASE;message('Remove this extra piece.');}
  else {hint=-1;message('The pieces are ready. Press Grow!');}
  ui();
}
$('hint').onclick=reveal;
$('prev').onclick=()=>load(index-1);
$('next').onclick=()=>load(index+1);
$('undo').onclick=undo;
$('grow').onclick=grow;
$('step').onclick=step;
$('reset').onclick=reset;
$('rotate').onclick=()=>place(picked);
$('clear-pieces').onclick=clearPieces;
$('erase').onclick=()=>choose(selected===ERASE?(level.arrows?0:4):ERASE);
$('arrow').onclick=()=>choose(0);
$('fork').onclick=()=>choose(4);

const board=$('board');
let press=null, fading=-1, hoverStart=-Infinity;
function cancelPress() {
  clearTimeout(press?.timer);
  press=null;aim=null;
}
function setHover(p) {
  if(hover===p)return;
  fading=hover;hover=p;hoverStart=performance.now();
  updateInstruction();
}
function aimPipe(e) {
  if(!press?.canAim)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(Math.hypot(dx,dy)<9){
    aim=null;
    return;
  }
  clearTimeout(press.timer);
  const dir=Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
  aim={p:press.cell,dir};
}
board.addEventListener('pointermove',e=>{
  const p=Art.hit(e);
  if(press && press.id!==e.pointerId)return;
  if(press && !press.canAim && p!==press.cell)cancelPress();
  aimPipe(e);
  if(e.pointerType!=='touch'){keyboard=false;setHover(aim?aim.p:p);}
  const actionable=p>=0 && (!active() || fixed(level,p));
  board.style.cursor=aim?'grabbing':actionable?'pointer':'default';
});
board.addEventListener('pointerleave',()=>{if(!keyboard)setHover(-1);});
board.addEventListener('pointercancel',()=>{
  cancelPress();setHover(-1);
});
board.addEventListener('pointerdown',e=>{
  if(e.isPrimary===false || (e.button!==0 && e.button!==2))return;
  const p=Art.hit(e);
  if(p<0)return;
  e.preventDefault();
  cancelPress();
  if(e.pointerType==='touch')setHover(-1);
  board.setPointerCapture?.(e.pointerId);
  const erase=e.button===2||e.ctrlKey;
  const canAim=!editing && !active() && selected!==ERASE && !erase && !fixed(level,p) &&
    (p in tools ? tools[p]!==4 : selected===0 && amount(0)>0);
  press={cell:p,erase,canAim,id:e.pointerId,x:e.clientX,y:e.clientY};
  if(e.pointerType!=='mouse' && !active() && (editing || p in tools)){
    press.timer=setTimeout(()=>{cancelPress();place(p,true);},500);
  }
});
board.addEventListener('pointerup',e=>{
  if(!press || press.id!==e.pointerId)return;
  aimPipe(e);
  const release=Art.hit(e);
  const target=press, direction=aim?.dir;
  cancelPress();
  if(e.pointerType!=='touch')setHover(release);
  if(direction!==undefined)board.style.cursor=release<0?'default':'pointer';
  if(direction!==undefined)place(target.cell,false,direction);
  else if(release===target.cell)place(target.cell,target.erase);
});
board.addEventListener('contextmenu',e=>e.preventDefault());
board.addEventListener('focus',()=>{keyboard=true;setHover(hover<0?38:hover);});
board.addEventListener('blur',()=>{keyboard=false;setHover(-1);});

const dialog=$('modal');
function modal(title, html) {
  if(running){stop();ui();}
  $('dialogTitle').textContent=title;
  $('content').innerHTML=html;
  icons($('content'));
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$('close').onclick=()=>dialog.close();
dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<box.left||e.clientY<box.top||e.clientX>box.right||e.clientY>box.bottom))dialog.close();
};
function openLevels() {
  modal('Choose a level',
    '<div class="level-grid">'+levels.map((l,i)=>'<button class="'+(completed.has(i)?'done ':'')+(index===i?'current':'')+'" data-index="'+i+'" aria-label="'+pad(i+1)+' '+l.name+'" title="'+l.name+'">'+pad(i+1)+'</button>').join('')+
    '</div><p>'+completed.size+' of '+levels.length+' gardens in bloom</p><div class="row"><button class="green" id="create"><span data-icon="seed"></span>Garden workshop</button></div><p>Build your own puzzle and share a playable link.</p>');
  for(const btn of $('content').querySelectorAll('[data-index]'))btn.onclick=()=>{
    const n=Number(btn.dataset.index);
    dialog.close();if(n!==index)load(n);
  };
  $('create').onclick=()=>{dialog.close();brush='seed';load(-1,decode(get('design',''))||blank(),true);};
}
function openHelp(){
  modal('How to play',`
    <p>Guide the green sprouts to <strong>every pink flower</strong>. Wake every purple bud, too.</p>
    <ul>
      <li><strong>Pipe</strong> · Click to place it. Click again to rotate, or drag toward the exit you want. The inlet connects itself. A red cross means the pipe points back into the vine.</li>
      <li><strong>Fork</strong> · One vine goes in. Three grow out, straight ahead and to either side. The fork turns to fit the incoming vine.</li>
      <li><strong>Remove</strong> · Select Remove, then choose a piece. You can also right-click or press and hold it.</li>
      <li><strong>Grow</strong> starts the garden. <strong>Step</strong> advances one tile. Rocks, flowers, other vines and the edge stop a branch. Tips that meet both stop.</li>
      <li><strong>Reset growth</strong> returns to building with your pieces in place. <strong>Clear all</strong> puts every piece back in your supply. Undo reverses the last edit.</li>
      <li><strong>Purple buds</strong> · Run vines alongside the bud. One vine can wrap around a corner and touch two sides. Sprouts and awake buds count too. Hover or tap to preview your route. At 2/2 the bud opens and grows vines from every free side.</li>
      <li><strong>Portals</strong> · A vine enters one blue ring and grows from its twin in the same direction. Each pair works once.</li>
    </ul>
    <p><strong>Space</strong> Grow / pause &nbsp; <strong>S</strong> Step &nbsp; <strong>R</strong> Reset growth<br><strong>1 / 2</strong> Pipe / fork &nbsp; <strong>E</strong> Remove &nbsp; <strong>Z</strong> Undo &nbsp; <strong>H</strong> Hint</p>
    <div class="row"><button class="green" id="got">Got it</button></div>`);
  $('got').onclick=()=>dialog.close();
}
$('levels').onclick=openLevels;
$('help').onclick=openHelp;
document.addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
  const key=e.key.toLowerCase();
  if(e.repeat&&!key.startsWith('arrow'))return;
  if(key.startsWith('arrow')){
    e.preventDefault();
    board.focus({preventScroll:true});
    keyboard=true;
    const next=Garden.neighbors[hover<0?38:hover][directions.indexOf(key.slice(5))];
    if(next>=0)setHover(next);
  }else if(key==='enter'&&keyboard){e.preventDefault();place(hover);}
  else if((key==='delete'||key==='backspace')&&hover>=0){e.preventDefault();place(hover,true);}
  else if(key==='?')openHelp();
  else if(key==='escape'){
    cancelPress();inspected=-1;picked=-1;hint=-1;message('');
    if(selected===ERASE)selected=level.arrows?0:4;
    ui();
  }
  else if(!editing) {
    const action={' ':grow,s:step,r:reset,z:undo,e:()=>$('erase').click(),'1':()=>choose(0),'2':()=>choose(4),h:()=>{if(!workshop())reveal();}}[key];
    if(action){e.preventDefault();action();}
  }
});

function blank() {
  return {name:'Wild Garden',note:'Reach every flower and wake every purple bud.',seeds:{},rocks:[],flowers:[],buds:[],gates:[],arrows:12,forks:6};
}
function encode(l) {
  return cells.map(p=>p in l.seeds?'urdl'[l.seeds[p]]:l.rocks.includes(p)?'x':l.flowers.includes(p)?'f':l.buds.includes(p)?'b':l.gates.includes(p)?'g':'.').join('');
}
function decode(str) {
  if(typeof str!=='string'||!(/^[urdlxfbg.]{77}$/).test(str))return null;
  const l=blank();
  [...str].forEach((s,p)=>{
    const key={x:'rocks',f:'flowers',b:'buds',g:'gates'}[s];
    if(key)l[key].push(p);
    else if('urdl'.includes(s))l.seeds[p]='urdl'.indexOf(s);
  });
  return l.gates.length<=2?l:null;
}
function valid(l) {
  return Object.keys(l.seeds).length>0 && l.flowers.length>0 && l.gates.length!==1;
}
function paint(p,erase) {
  const old=level.seeds[p];
  if(!erase && brush==='pool' && !level.gates.includes(p) && level.gates.length===2){
    message('Remove one of the two portals first.');return;
  }
  delete level.seeds[p];
  for(const k of ['rocks','flowers','buds','gates'])level[k]=level[k].filter(i=>i!==p);
  if(!erase){
    if(brush==='seed')level.seeds[p]=old===undefined?1:(old+1)%4;
    else level[{rock:'rocks',flower:'flowers',bud:'buds',pool:'gates'}[brush]].push(p);
  }
  chime(erase?0:2);save('design',encode(level));rewind();updatePlan();Art.background(level);ui();
}
function validateDesign() {
  if(!valid(level)){
    message(level.gates.length===1?'Place a second portal to make a pair.':'Place at least one sprout and one flower.');
    return false;
  }
  return true;
}
for(const [k,label] of Object.entries({seed:'Sprout',flower:'Flower',rock:'Rock',bud:'Bud',pool:'Portal',erase:'Remove'})){
  const btn=document.createElement('button');
  btn.dataset.brush=k;btn.title=label;btn.setAttribute('aria-label',label);
  btn.append(makeIcon(k));btn.onclick=()=>{brush=k;ui();};
  $('palette').append(btn);
}
$('palette').insertAdjacentHTML('beforeend','<button id="clear">Clear</button><button id="test" class="green">Play</button>');
$('test').onclick=()=>{if(validateDesign())load(-1,level);};
$('clear').onclick=()=>{
  modal('Clear the garden?', '<p>This will remove every tile from your design.</p><div class="row"><button id="confirm">Clear garden</button><button class="green" id="cancel">Keep</button></div>');
  $('confirm').onclick=()=>{dialog.close();load(-1,blank(),true);save('design',encode(level));};
  $('cancel').onclick=()=>dialog.close();
};
$('edit').onclick=()=>load(-1,level,true);
$('share').onclick=async()=>{
  if(!validateDesign())return;
  const url=location.origin+location.pathname+'#garden='+encode(level);
  modal('Share your garden','<p>This link contains the puzzle layout. Open it in a browser that can reach this game server.</p><input readonly id="url" aria-label="Garden link"><div class="row"><button class="green" id="copy">Copy link</button></div>');
  $('url').value=url;
  $('url').select();
  $('copy').onclick=async()=>{
    try {await navigator.clipboard.writeText(url);$('copy').textContent='Copied!';}
    catch {$('url').select();$('copy').textContent='Select and copy the link';}
  };
};
function start() {
  const shared=decode(location.hash.split('#garden=')[1]);
  const last=get('level',0);
  if(shared&&valid(shared))load(-1,shared);
  else load(Number.isInteger(last)&&levels[last]?last:0);
}
start();
window.addEventListener('hashchange',start);
let lastFrame=-100;
function draw(time) {
  if(time-lastFrame>=30){
    lastFrame=time;
    particles=particles.filter(p=>time<p.born+p.life);
    const phase=Math.min(1,Math.max(0,(time-lastTick)/195));
    const progress=reduced?1:phase*phase*(3-2*phase);
    const portalPhase=reduced?1:Math.min(1,(time-transferTime)/530);
    const tool=editing? (brush==='erase'?ERASE:null) : (selected===ERASE || amount(selected)>0 ? selected:null);
    const age=Math.max(0,time-hoverStart);
    const hoverStrength=reduced?1:1-Math.pow(1-Math.min(1,age/130),3);
    const fade=reduced?0:Math.max(0,1-age/120);
    Art.draw({level,state,tools,hover,hint,progress,selected:tool,plan,picked,aim,focus:focusCell(),portalPhase,
      hoverStrength,fading,fade,
      editing,particles,time:reduced?1000:time,showPreview:!active()});
  }
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
