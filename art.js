const Art = (() => {
  const {width, cells, neighbors} = Garden;
  const tile = 32, left = 20, top = 20, w = 392, h = 272;
  const canvas = document.querySelector('#board');
  const c = canvas.getContext('2d');
  const base = document.createElement('canvas');
  canvas.width = base.width = w;
  canvas.height = base.height = h;
  let pen = c, seed;
  function random(n) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 4294967296 * n);
  }
  const x = i => left + tile * (i % width) + 16;
  const y = i => top + tile * Math.floor(i / width) + 16;
  function rect(x, y, w, h, color) {
    pen.fillStyle = color;
    pen.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function bevel(x,y,w,h,r,color) {
    rect(x+r,y,w-2*r,h,color);
    rect(x,y+r,w,h-2*r,color);
    if (r >= 3) rect(x+1,y+1,w-2,h-2,color);
  }
  function glow(x, y, size, color) {
    const grad = pen.createRadialGradient(x,y,0,x,y,size);
    grad.addColorStop(0,color);
    grad.addColorStop(1,'transparent');
    rect(x-size,y-size,size*2,size*2,grad);
  }
  function sprite(rows, palette) {
    const lines = rows.trim().split('\n');
    const half = Math.floor(Math.max(...lines.map(l => l.length))/2);
    return (cx,cy,colors={}) => {
      lines.forEach((line,j)=>{
        for (let i=0; i<line.length; i++) {
          const k = line[i];
          if (k!=='.') rect(cx-half+i,cy-Math.floor(lines.length/2)+j,1,1,colors[k] || palette[k]);
        }
      });
    };
  }
  const green = {o:'#182132',d:'#225344',m:'#42834b',l:'#7bbf48',g:'#b3ec57',h:'#edff89',w:'#ffffd1',b:'#2a1c31',p:'#fa9072',s:'#6cac40'};
  const sprout = sprite(`
..............oooooo....
.............omlllho....
...oooooo...omlgghho....
...ohhhgloo.olgggloo....
...olgghggoolgglloo.....
....oollggldlmmoo.......
......ooomggdoo.........
.........oogoo..........
.......ooogggooo........
.....ooghhhhhhggoo......
....oghhwwhhhhggglo.....
...oghwwwhhhgggggglo....
...ohwwhhggggggggglo....
..oghwhgggggggggggglo...
..ohhhgggbbgggggbbglo...
..ohhggggbbgggggbbglo...
..oggggggbbgggggbbglo...
..olgggppgggbbbgggpgo...
...olggggggggggggglo....
...omllgggggggggllmo....
....oomlllllllllmmo.....
......oddmmmmmmddo......
......olldooooollo......
.......oo......oo.......
`,green);
  const bloom = sprite(`
.........oooooo..........
........opphhhpo.........
.......ophhwwwppo........
....oooophhhhhhpoooo.....
...ophhpplhhhhllphhpo....
..ohwwhhplpppplphwwhpo...
..ohhhhhhpoooopphhhhpo...
..ophhhpoyyyyyoohhhpplo..
..olpppoywwyyyyoppppllo..
...ollpoyyybybyopplloo...
....ooppoyyyyyopppoo.....
....ohhppooooopphhlo.....
...ohwhhppplppphhhplo....
...ophhhpplolpphhhplo....
...oppppplo.olppppllo....
....ollllo..oolllllo.....
.....oooo.mo..ooooo......
..ooooo..ogo...oooooo....
..ohgglooogo.oolgglho....
..olgggmlogoomlgggglo....
...omllgmlgomlggllmo.....
....oomlllglgllmmoo......
......ooomggmmoo.........
.........ooooo...........
`,{o:'#401f3c',p:'#ff7898',h:'#ffadbc',w:'#fff0bc',b:'#6a3740',y:'#ffe071',l:'#df497a',m:'#47894d',g:'#a1df56'});
  const leaves = sprite(`
..ooo...........oooo..
.ohhloo.......oolhho..
.olgghlo..o..olgghlo..
..olgggloomoolggglo...
..oomlllglmlggllmoo...
....oomlllglllmoo.....
......oodmlmdoo.......
.........ooo..........
`,green);
  const rock = sprite(`
.........oooooooo..........
.......oommmmmmmmoo........
......omlglgghgglmmo.......
.....olgggghggggglgmo......
....omglhgglgllgglmloo.....
...omllglmmmlmlmlmmoro.....
...odmllmrrrmdldrrrtto.....
..orrdmmrrrrrdrrrrrttuo....
..owrrdrrrwwrrrtrrtttuo....
.owwrrrrwwrrrrrtrttttuo....
.owrrrwwrrrrrrttttttuuko...
.orrwrrrrrrrtttttttuuuko...
.orrrrrrrrrttttttuuuuuuko..
orrrrrrrrttttttuuuuuukkko..
orrrttrrttttttuuuuukkkkko..
ottttttttttuuuuuukkkkkkko..
.ouuuutttuuuuukkkkkkkkkoo..
..ookuuuuukkkkkkkkkkkoo....
....ooooooooooooooooo......
`,{...green,o:'#1b192f',d:'#294046',m:'#456747',l:'#739543',g:'#93bb55',h:'#cae96b',w:'#aca3b4',r:'#89839d',t:'#67647f',u:'#494760',k:'#343047'});
  const bud = sprite(`
.........oo.........
........ohpo........
.......ohhhpo.......
....o.ohwlhhpo.o....
...ohoolwllhloolo...
...ohlolllpllolpo...
..ohhlpoppppolllpo..
..olllpoppppolllpo..
..olpppooppoolllpo..
...oppplloolllppo...
....oppplllppppo....
.....ooppppppoo.....
.......oooooo.......
`,{o:'#281840',p:'#8851bd',h:'#ecc0ff',l:'#bb79f0',w:'#fff4ff'});
  const leafShape=sprite(`
....ooooo
..oohhhlo
.olhggllo
olggglmo.
olgglmo..
omllmo...
ooooo....
`,green);
  function leaf(a,b,f,tone=0) {
    const colors=[['#23363a','#3e7345','#75ac47','#b2d35a'],['#243537','#326047','#579548','#88b34b'],['#23393c','#518041','#96ba48','#d9dc68']][tone];
    pen.save();
    pen.translate(a,b+1);pen.scale(f,1);
    leafShape(4,-3,{o:colors[0],m:colors[1],l:colors[2],g:colors[2],h:colors[3]});
    pen.restore();
  }
  function floret(a,b,type) {
    const colors=[['#d2456c','#ff8191','#ffddb0'],['#d77833','#ffbd47','#fff6b2'],['#924890','#f78fc1','#ffebbe']];
    const [dark,mid,light]=colors[type];
    bevel(a-3,b-2,7,6,2,'#40243c');
    bevel(a-3,b-3,7,6,2,dark);
    bevel(a-2,b-3,5,5,1,mid);
    rect(a-3,b-2,2,2,mid);rect(a+1,b-2,2,1,light);
    rect(a-1,b-1,2,2,light);
  }
  function tuft(a,b,shade) {
    const dark = shade ? '#39354e' : '#283940';
    const mid = shade ? '#514960' : '#537847';
    const light = shade ? '#61566b' : '#8dad54';
    rect(a-4,b,8,2,dark);
    for(let i=0;i<3;i++) {
      const v=a+(i-1)*3, u=b-1-random(3);
      rect(v,u,2,b-u+1,mid);
      rect(v+i-1,u-1,2,2,light);
    }
  }
  function decorate() {
    for (const [a,b,f] of [[14,20,1],[376,20,-1],[14,249,1],[376,249,-1]]) {
      const upper=b<100;
      const len = upper? 49+random(22): 28+random(16);
      for(let i=0;i<len;i+=2) {
        const u=a+f*i, v=b-6+random(4);
        rect(u-2,v,6,5,'#233439');
        if(random(3))leaf(u,v,random(2)?1:-1,random(3));
      }
      for(let i=0;i<(upper?22:16);i++){
        const u=a+random(11)-5, v=b-7+random(upper?37:22);
        leaf(u,v,random(2)?1:-1,random(3));
      }
      for(let i=0;i<(upper?3:2);i++){
        const length = upper ? 28+random(50) : 10+random(12);
        for(let j=0;j<length;j++){
          const u=a-i*f*3+Math.round(2*Math.sin(j*.22)), v=b+j;
          rect(u,v,2,1,'#1e3334');rect(u,v,1,1,'#537f40');
          if(j%7===1)leaf(u,v,(j%2?1:-1),random(2));
        }
      }
      floret(a+4*f,b-7,random(2));floret(a+16*f,b-4,2);
      floret(a-3*f,b+5,1);
    }
    for(const [a,b,n] of [[81,248,13],[300,246,9],[344,249,18],[238,16,9],[119,15,6]]) {
      for(let i=0;i<n;i++) {
        const u=a+Math.round(2*Math.sin(i*.4));
        rect(u,b+i,2,1,'#315438');
        if(i%5===0)leaf(u,b+i,(i%2?1:-1),random(3));
      }
    }
  }
  function background(level) {
    pen = base.getContext('2d');
    pen.clearRect(0,0,w,h);
    seed = 821;
    bevel(10,13,372,244,5,'#160f25');
    bevel(11,12,370,243,4,'#382338');
    bevel(12,11,368,241,4,'#694153');
    bevel(12,10,368,240,4,'#261a30');
    bevel(13,11,366,238,3,'#a5695b');
    bevel(14,12,364,235,3,'#69414a');
    bevel(14,13,364,234,3,'#845253');
    for(let i=0;i<130;i++) {
      const a=15+random(348);
      rect(a,[12,14,15,245,247,251][random(6)],2+random(12),1,random(2)?'#b3765f':'#573244');
    }
    bevel(16,16,360,231,2,'#452839');
    bevel(17,17,358,230,2,'#211a33');
    rect(19,19,354,226,'#181529');
    for (const i of cells){
      const a=x(i)-16, b=y(i)-16;
      const color=['#413c57','#423d58','#443e59','#403b55','#433e59'][random(5)];
      bevel(a,b,31,31,1,'#2e293f');
      bevel(a,b,31,29,1,'#57516b');
      bevel(a,b+1,31,28,1,color);
      if(random(3)===1)rect(a+random(19)+3,b,random(7)+2,1,'#615973');
      for(let k=0;k<random(5);k++) {
        const u=a+3+random(23), v=b+3+random(22);
        rect(u,v,random(3)+1,1,'#39354e');
        if(random(2))rect(u,v+1,2,1,'#4c4661');
      }
      if(random(10)===2)tuft(a+8+random(14),b+11+random(14),true);
    }
    for(const i of level.rocks) {
      const a=x(i),b=y(i);
      bevel(a-14,b+5,28,8,3,'#292339');
      pen.save();
      pen.translate(a,b+1);
      if(random(2))pen.scale(-1,1);
      rock(0,0);
      pen.restore();
      if(random(3)) tuft(a+(random(2)?9:-10),b+10,false);
      if(random(2)) {
        bevel(a+5,b+7,8,6,1,'#262139');
        bevel(a+6,b+7,6,4,1,'#71697f'); rect(a+7,b+7,3,1,'#9b8f9f');
      }
    }
    decorate();
    pen = c;
  }
  const vectors = [[0,-1],[1,0],[0,1],[-1,0]];
  function arrow(a,b,dir,small=false,color='#ffd464') {
    pen.save();pen.translate(a,b);pen.rotate(dir*Math.PI/2);
    const size=small?4:7;
    for (let i=0;i<size;i++){
      rect(-i,-size+i,2*i+1,1,color);
    }
    if(!small)rect(-2,-1,5,8,color);
    else rect(-1,-1,3,4,color);
    pen.restore();
  }
  const brass = ['#2e1d31','#94502d','#cd7939','#f8b751','#fff29e','#693524'];
  const copper = ['#142039','#226077','#2c8c99','#48ced0','#b6fff0','#153a52'];
  function oriented(a,b,d,fn) {
    pen.save();
    pen.translate(a,b);
    pen.rotate(d*Math.PI/2);
    fn();
    pen.restore();
  }
  // The socket follows the approaching vine. Only the gold outlet is player-controlled.
  function pipe(a,b,type,incoming,lit=false,faint=false) {
    const split=type===4;
    const inlet=((incoming ?? (split?0:type))+2)%4;
    const outlets=split ? [0,1,2,3].filter(d=>d!==inlet) : [type];
    const blocked=type===inlet;
    const ports=blocked?[inlet]:[inlet,...outlets];
    const [edge,shade,mid,light,shine,bore]=split?copper:brass;
    pen.save();
    if(faint)pen.globalAlpha*=.73;
    bevel(a-8,b-7,17,18,4,'#211b31');
    for(const d of ports)oriented(a,b,d,()=>{
      rect(-6,-14,13,13,edge);
      rect(-5,-13,11,12,shade);
      rect(-4,-13,8,12,mid);
      rect(-3,-13,5,12,light);
      rect(-3,-13,2,12,shine);
      bevel(-8,-14,17,6,1,edge);
      rect(-7,-13,15,4,shade);
      rect(-6,-13,11,3,light);
      rect(-5,-13,3,3,shine);
      rect(-6,-12,13,1,mid);
    });
    bevel(a-8,b-8,17,17,3,edge);
    bevel(a-7,b-7,15,15,3,shade);
    bevel(a-7,b-7,14,13,3,mid);
    bevel(a-6,b-7,12,11,3,light);
    rect(a-4,b-7,7,1,shine);
    for(const d of ports)oriented(a,b,d,()=>{
      rect(-3,-11,7,11,bore);
      rect(-2,-11,5,11,lit?'#acf15a':split?'#285568':'#633330');
      if(!lit)rect(-1,-11,2,10,split?'#65d9de':'#de904a');
      if(lit)rect(-1,-11,2,11,'#efff99');
    });
    bevel(a-5,b-5,11,11,2,bore);
    bevel(a-4,b-4,9,9,2,lit?'#b0eb58':edge);
    if(blocked) {
      for(let k=-3;k<4;k++){
        rect(a+k-1,b+k,3,1,'#ff866e');
        rect(a+k-1,b-k,3,1,'#ff866e');
      }
    } else if(split) {
      bevel(a-2,b-2,5,5,1,lit?'#f5ffab':'#a1ffef');
    } else arrow(a,b,type,true,lit?'#294c28':'#fff5a0');
    for(const d of outlets)oriented(a,b,d,()=>{
      for(let i=0;i<4;i++)rect(-i-1,-16+i,i*2+3,1,edge);
      for(let i=0;i<4;i++)rect(-i,-15+i,i*2+1,1,blocked?'#ff866e':split?'#a9ffeb':'#fff68c');
    });
    pen.restore();
  }
  function showFlow(level,tools,p,type,incoming,time) {
    if(incoming===undefined)return;
    const inlet=(incoming+2)%4;
    if(type===inlet)return;
    for(let d=0;d<4;d++) {
      if(type!==4 && d!==inlet && d!==type)continue;
      const [dx,dy]=vectors[d];
      const sign=d===inlet?-1:1;
      const color=d===inlet?'#d8fb88':type===4?'#90fff0':'#ffdf83';
      let q=p;
      for(let step=1;step<=3;step++){
        q=neighbors[q][d];
        if(q<0 || Garden.fixed(level,q) || q in tools)break;
        for(let j=-1;j<=1;j++){
          const offset=step*32+j*9;
          const k=(time/170-sign*(step*3+j));
          pen.globalAlpha=(.6+.28*Math.cos(k))*(1-(step-1)*.25);
          rect(x(p)+dx*offset-1,y(p)+dy*offset-1,2,2,color);
        }
      }
    }
    pen.globalAlpha=1;
  }
  function pipeIcon(split) {
    const icon=document.createElement('canvas');
    icon.width=icon.height=32;
    const old=pen;
    pen=icon.getContext('2d');
    pipe(16,16,split?4:1,0);
    pen=old;
    return icon;
  }
  function portal(a,b,dir,exit,live,time) {
    glow(a,b,21,live?'#73e6ffa8':'#428afa66');
    oriented(a,b,dir??0,()=>{
      // The mouth faces the incoming stem on one end and the outgoing tip on the other.
      const side=exit?-1:1;
      const wave=Math.floor(time/150)%4;
      bevel(-13,-6,27,14,5,'#161b3d');
      bevel(-12,-5,25,12,4,'#5965aa');
      bevel(-11,-4,23,10,4,'#263677');
      for(let i=-10;i<=10;i++){
        const radius=Math.round(Math.sqrt(1-i*i/110)*6);
        rect(i,-radius,1,radius*2+1,live?'#b3ffff':'#879eff');
        rect(i,1-radius,1,radius*2,live?'#58dcff':'#389bff');
        if(radius>2)rect(i,2-radius,1,radius*2-3,live?'#307ce1':'#343290');
      }
      for(const s of [-1,1]){
        bevel(s*11-2,-4,5,9,1,'#242140');
        rect(s*11-1,-3,3,6,'#7985d5');
        rect(s*11-1,-2,3,2,'#c9edff');
      }
      for(let j=0;j<4;j++) {
        const t=(j+wave)%4;
        rect(-7+4*j,side*(2-t),2,1,live?'#fffbc7':'#93eeff');
      }
      if(dir!==undefined){
        for(let i=-3;i<=3;i++)rect(i,side*12+Math.abs(i)-2,1,2,live?'#fcffca':'#9becff');
        if(live)rect(-1,side*8,3,4,'#cafc9e');
      }
    });
  }
  function portalTrail(pair,phase) {
    const a=x(pair.from),b=y(pair.from),dx=x(pair.to)-a,dy=y(pair.to)-b;
    const count=Math.max(3,Math.ceil(Math.hypot(dx,dy)/6));
    for(let i=1;i<count;i++) {
      const t=i/count;
      const px=a+dx*t,py=b+dy*t-15*Math.sin(t*Math.PI);
      const active=Math.abs(phase-t)<.11;
      if(active)star(px,py,'#dcfcff',2);
      else rect(px,py,2,2,'#88dfffad');
    }
  }
  const openBud=sprite(`
........oo.oo........
.......ohhohho.......
..oooo.ohhhhho.oooo..
.ohhhhoohppphoohhhho.
.ohppphohplphohpppho.
..olpphoyyyyyohppplo.
...olpoywwyyyooplo...
....ooywwyyyyyyoo....
..oohhoyyyyyyyohhoo..
.ohppphoyyyyyohpppho.
.ohpplloohwhoollppho.
..ollooohphphooollo..
...oo..ohpppho..oo...
........olllo........
.........ooo.........
`,{o:'#3b2057',p:'#ba6cf4',l:'#8851ba',h:'#fbd6ff',y:'#ffcb44',w:'#fffcad'});
  const digits=[
    ['111','101','101','101','111'],
    ['010','110','010','010','111'],
    ['111','001','111','100','111'],
    ['001','001','010','100','100']
  ];
  function budCount(a,b,count) {
    const ready=count>=2;
    const ink=ready?'#daffa3':'#fff1ff';
    bevel(a-10,b-4,21,9,2,ready?'#6ebd62':'#b981dd');
    bevel(a-9,b-3,19,7,1,ready?'#214034':'#301e48');
    for(const [i,value] of [Math.min(count,2),3,2].entries()) {
      digits[value].forEach((row,j)=>{
        for(let k=0;k<3;k++)if(row[k]==='1')rect(a-6+i*5+k,b-2+j,1,1,ink);
      });
    }
  }
  function budSprite(p,state,preview,focus,progress) {
    const a=x(p),b=y(p);
    const selected=focus===p;
    const awake=state.filled.has(p);
    const count=Garden.contacts(selected?preview:state,p).length;
    const opening=state.woken.includes(p);
    glow(a,b,20,awake?'#eaaaef80':'#af5bfd50');
    if(awake && (!opening || progress>.6)){
      openBud(a,b-2);
    }else{
      bud(a,b-3);
    }
    if(selected) {
      budCount(a,b+10,count);
    }else if(!awake){
      for(let j=0;j<2;j++){
        bevel(a-6+j*7,b+6,6,6,1,'#261933');
        bevel(a-5+j*7,b+7,4,4,1,j<count?'#c4ed8b':'#986fb4');
      }
    }
  }
  function budMarkers(level,state,focus) {
    const inspecting=level.buds.includes(focus);
    for(const p of level.buds) {
      if(inspecting && p!==focus)continue;
      const selected=p===focus;
      const awake=state.triggers[p];
      if(awake && !selected && !state.woken.includes(p))continue;
      const reached=Garden.contacts(state,p);
      for(const [d,q] of neighbors[p].entries()) {
        if(q<0 || level.rocks.includes(q))continue;
        const on=reached.includes(q);
        if(awake && !on)continue;
        if(!selected && !on && level.buds.includes(q))continue;
        const color=on?'#b7ed8b':'#d5a0ff';
        if(selected || level.buds.length===1 || on) {
          pen.globalAlpha=selected ? .17 : .065;
          rect(x(q)-15,y(q)-15,29,29,color);
          pen.globalAlpha=selected?1:.45;
          frame(x(q),y(q),color);
          pen.globalAlpha=1;
        }
        const [dx,dy]=vectors[d];
        const a=x(p)+dx*17,b=y(p)+dy*17;
        if(on){
          bevel(a-3,b-3,7,7,2,'#21313b');
          bevel(a-2,b-2,5,5,1,color);
          rect(a-1,b,1,1,'#234434');rect(a,b+1,1,1,'#234434');
          rect(a+1,b-1,1,2,'#234434');
        }else{
          bevel(a-2,b-2,5,5,1,'#372443');
          rect(a-1,b-1,3,3,selected?color:'#ae85c9');
          rect(a,b,1,1,'#51395b');
        }
      }
    }
  }
  function hoverTint(level,tools,p,selected,editing,showPreview) {
    if(showPreview && selected===-1 && (p in tools || editing))return '#ff909e';
    if(level.buds.includes(p))return '#e5b5ff';
    if(level.gates.includes(p))return '#8bdfff';
    if(level.flowers.includes(p))return '#ffb0c9';
    if(p in level.seeds)return '#d0f880';
    if(level.rocks.includes(p) || !showPreview)return '#d5cde4';
    if((tools[p]??selected)===4)return '#87f6e2';
    if(p in tools || selected===0)return '#ffdc86';
    return '#e3d6ef';
  }
  function hoverTile(p,color,strength) {
    pen.globalAlpha=strength*.12;
    bevel(x(p)-16,y(p)-16,31,30,2,color);
    pen.globalAlpha=1;
  }
  function turnCue(a,b,current,incoming) {
    const blocked=(current+1)%4===(incoming+2)%4;
    const color=blocked?'#ffa29a':'#ffe291';
    oriented(a,b,current,()=>{
      const arc=[[5,-13],[7,-13],[9,-12],[10,-11],[11,-10],[12,-9],[12,-7]];
      for(const [u,v] of arc)rect(u-1,v-1,4,4,'#392435');
      for(const [u,v] of arc)rect(u,v,2,2,color);
      for(let i=0;i<4;i++)rect(12-i,-2-i,2*i+2,1,'#392435');
      for(let i=0;i<3;i++)rect(12-i,-3-i,2*i+2,1,color);
    });
  }
  function vine(a,b,links,i) {
    for(const [r,col] of [[5,'#1c3032'],[4,'#40723b'],[3,'#84b946'],[1,'#cee75c']]) {
      bevel(a-r,b-r,r*2+1,r*2+1,1,col);
      for(let d=0;d<4;d++){
        if(!(links & (1<<d)))continue;
        const [dx,dy]=vectors[d];
        if(dx)rect(a+Math.min(dx,0)*16,b-r,17,2*r+1,col);
        else rect(a-r,b+Math.min(dy,0)*16,2*r+1,17,col);
      }
    }
    if (links===10 || links===5) {
      pen.save();pen.translate(a,b);pen.rotate(links===5?Math.PI/2:0);
      if (i%2)pen.scale(1,-1);
      leaf(1,-3,1,2);
      pen.rotate(Math.PI);
      leaf(2,-3,1,0);
      pen.restore();
    }
  }
  function growingTip(p,d,progress){
    const length=Math.round(progress*32);
    pen.save();
    pen.translate(x(p),y(p));
    pen.rotate(d*Math.PI/2);
    for(const [r,col] of [[5,'#1c3032'],[4,'#40723b'],[3,'#84b946'],[1,'#cee75c']]){
      rect(-r,-length,2*r+1,length+1,col);
      bevel(-r,-length-r,2*r+1,2*r+1,1,col);
    }
    leaf(0,-length+1,1,2);
    pen.restore();
  }
  function star(a,b,color,size) {
    rect(a-size,b,size*2+1,1,color);rect(a,b-size,1,size*2+1,color);
  }
  function draw({level, tools, state, hover, selected, hint, time, particles, editing, showPreview, progress=1, plan=state, focus=-1, picked=-1, aim=null, portalPhase=1, hoverStrength=1, fading=-1, fade=0}) {
    c.clearRect(0,0,w,h);c.drawImage(base,0,0);
    const wave = Math.sin(time/340);
    const inspecting=level.buds.includes(focus);
    const forecast=inspecting && showPreview && !editing;
    const budState=forecast?plan:state;
    const tint=hoverTint(level,tools,hover,selected,editing,showPreview);
    if(fading>=0 && fade>0)hoverTile(fading,hoverTint(level,tools,fading,selected,editing,showPreview),fade);
    if(hover>=0 && !aim)hoverTile(hover,tint,hoverStrength);
    if(showPreview && !editing) {
      for(const [p,d] of state.tips) {
        const [dx,dy] = vectors[d];
        for(let j=1;j<=3;j++) {
          const px=x(p)+dx*(12+j*5),py=y(p)+dy*(12+j*5);
          const target=neighbors[p][d];
          if(target<0 || level.rocks.includes(target) || (target in tools && j>1))break;
          rect(px-1,py-1,2,2,'rgba(223,247,129,'+(.5+.3*Math.cos(time/200-j))+')');
        }
      }
    }
    if(showPreview && !editing && selected!==-1 && !inspecting){
      const p=aim?.p ?? (hover in tools ? hover : picked);
      if(p>=0)showFlow(level,tools,p,aim?.dir ?? tools[p],plan.entrances[p],time);
    }
    const growing = progress<1 ? new Set(state.fresh) : null;
    for (const p of state.filled) {
      if(!state.links[p] || growing?.has(p))continue;
      let links = state.links[p];
      if(growing)for (let d=0;d<4;d++) {
        if((links & (1<<d)) && growing.has(neighbors[p][d])){
          links &= ~(1<<d);
          growingTip(p,d,progress);
        }
      }
      if(links)vine(x(p),y(p),links,p);
    }
    for(const [key,t] of Object.entries(tools)) {
      const p=Number(key);
      if(aim?.p===p)continue;
      const live=state.filled.has(p) && (!growing?.has(p) || progress>.6);
      pipe(x(p),y(p),t,plan.entrances[p],live);
    }
    if(aim)pipe(x(aim.p),y(aim.p),aim.dir,plan.entrances[aim.p]);
    const pair=plan.transfer;
    for(const p of level.gates) {
      const live=state.filled.has(p) && (p!==pair?.to || portalPhase>.8);
      portal(x(p),y(p),pair?.dir,pair?.to===p,live,time);
    }
    if(!pair && level.gates.includes(focus) && level.gates.length===2){
      const other=level.gates.find(g=>g!==focus);
      frame(x(other),y(other),'#86efff');
    }
    if(pair && (level.gates.includes(focus)||portalPhase<1)) {
      portalTrail(pair,portalPhase<1?portalPhase:(time%1400)/1400);
    }
    for(const p of level.buds) {
      budSprite(p,state,budState,focus,progress);
    }
    for(const p of level.flowers) {
      const a=x(p),b=y(p),lit=state.filled.has(p)&&!growing?.has(p);
      glow(a,b,30+wave*3,lit?'#ffcd68e6':'#ff689786');
      bevel(a-11,b+8,22,5,2,'#28213a');
      const bob=Math.round(Math.sin(time/450+p));
      bloom(a,b-2+bob,lit?{p:'#ffab53',h:'#ffe983',l:'#ff7c35',w:'#ffffcf'}:{});
      leaves(a,b+9);
      for(let j=0;j<3;j++) {
        const angle=j*2.1+p;
        const s=Math.round(1.3+Math.sin(time*.004+j*3));
        if(s)star(a+Math.cos(angle)*15,b+Math.sin(angle)*13-3,'#fff6b5',s);
      }
    }
    for (const [p,d] of Object.entries(level.seeds)) {
      const a=x(p),b=y(p),[dx,dy]=vectors[d];
      glow(a,b,24,'#a8e63f55');
      bevel(a-12,b+8,24,6,2,'#28213a');
      const bob=Math.round(Math.sin(time/360))-(state.won?Math.round(3*Math.abs(Math.sin(time/200))):0);
      sprout(a,b-2+bob);
      if (time%4100<140) {
        rect(a-3,b+1+bob,2,2,'#b3ec57');rect(a+3,b+1+bob,2,2,'#b3ec57');
      }
      if(!state.tick) {
        const dist=15+Math.round(wave);
        arrow(a+dist*dx,b+dist*dy,d,true,'#ffdf72');
      }
    }
    if(picked>=0 && hover<0 && showPreview && !inspecting)frame(x(picked),y(picked),'#ffd665');
    if(hover>=0 && !aim) {
      const a=x(hover),b=y(hover);
      const erase=showPreview && selected===-1;
      const empty=!(hover in tools) && !Garden.fixed(level,hover);
      if(showPreview && !editing && empty && selected!==null && !erase) {
        pen.globalAlpha=.42+.48*hoverStrength;
        pipe(a,b,selected,plan.entrances[hover],false,true);
        pen.globalAlpha=1;
      }
      if(erase && (hover in tools || editing && Garden.fixed(level,hover))) {
        bevel(a-15,b-15,30,30,2,'#ec4a614d');
      }
      pen.globalAlpha=.55+.35*hoverStrength;
      frame(a,b,tint);
      pen.globalAlpha=1;
    }
    budMarkers(level,budState,focus);
    if(showPreview && !editing && !aim && selected!==-1 && tools[hover]<4) {
      turnCue(x(hover),y(hover),tools[hover],plan.entrances[hover]);
    }
    if(hint>=0)frame(x(hint),y(hint),'#ffcf62');
    for (const p of particles) {
      const age=(time-p.born)/p.life;
      if(age<0||age>=1)continue;
      const a=p.x+p.dx*age, b=p.y+p.dy*age+age*age*24;
      c.globalAlpha=1-age;
      if(p.star)star(a,b,p.color,age<.5?2:1);
      else rect(a,b,2,2,p.color);
    }
    c.globalAlpha=1;
  }
  function frame(a,b,color) {
    for (const dx of [-1,1])for(const dy of [-1,1]) {
      rect(a+dx*14,b+dy*14,-dx*6,-dy*1,color);
      rect(a+dx*14,b+dy*14,-dx*1,-dy*6,color);
    }
  }
  function hit(e) {
    const box=canvas.getBoundingClientRect();
    const i=Math.floor(((e.clientX-box.left)*w/box.width-left)/tile);
    const j=Math.floor(((e.clientY-box.top)*h/box.height-top)/tile);
    return i<0||i>=width||j<0||j>=7?-1:i+width*j;
  }
  return {background,draw,hit,x,y,pipeIcon};
})();
