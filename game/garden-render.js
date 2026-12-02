import { CROPS } from './crop-catalog.js';
import { currentWeather } from './garden-state.js';

const INK = '#163c40';

export function bedScreenPosition(index) {
  return { x: 442 + (index % 4 - Math.floor(index / 4)) * 74, y: 176 + (index % 4 + Math.floor(index / 4)) * 41 };
}

export function bedAtScreenPoint(horizontal, vertical) {
  let nearest = null;
  let bestDistance = Infinity;
  for (let index = 0; index < 16; index++) {
    const point = bedScreenPosition(index);
    const distance = Math.abs(horizontal - point.x) / 66 + Math.abs(vertical - point.y) / 34;
    if (distance <= 1.05 && distance < bestDistance) { nearest = index; bestDistance = distance; }
  }
  return nearest;
}

export class GardenRenderer {
  constructor(canvas, getState) {
    this.canvas = canvas;
    this.context = canvas.getContext('2d');
    this.getState = getState;
    this.effects = [];
    this.hover = null;
    this.avatar = { x: 715, y: 456, targetX: 715, targetY: 456 };
    this.dawn = 0;
    this.lastTime = 0;
  }

  start() {
    const frame = time => {
      const delta = Math.min(.05, (time - this.lastTime) / 1000 || .016);
      this.lastTime = time;
      this.draw(time / 1000, delta);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  respond(result) {
    if (result.index !== undefined) {
      const point = bedScreenPosition(result.index);
      this.avatar.targetX = point.x + 56;
      this.avatar.targetY = point.y + 45;
    }
    if (result.effect) this.effects.push({ kind: result.effect, index: result.index, age: 0, earned: result.earned });
    if (result.dawn) this.dawn = 1;
  }

  polygon(points, fill, stroke = null, width = 2) {
    const context = this.context;
    context.beginPath();
    points.forEach(([horizontal, vertical], index) => index ? context.lineTo(horizontal, vertical) : context.moveTo(horizontal, vertical));
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    if (stroke) { context.strokeStyle = stroke; context.lineWidth = width; context.stroke(); }
  }

  ellipse(horizontal, vertical, radiusX, radiusY, fill, stroke = null, rotation = 0) {
    const context = this.context;
    context.beginPath();
    context.ellipse(horizontal, vertical, radiusX, radiusY, rotation, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill();
    if (stroke) { context.strokeStyle = stroke; context.lineWidth = 2; context.stroke(); }
  }

  line(points, color, width = 2) {
    const context = this.context;
    context.beginPath();
    points.forEach(([horizontal, vertical], index) => index ? context.lineTo(horizontal, vertical) : context.moveTo(horizontal, vertical));
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.stroke();
  }

  text(text, horizontal, vertical, size, color, weight = 'bold', align = 'center') {
    const context = this.context;
    context.font = `${weight} ${size}px Trebuchet MS, sans-serif`;
    context.textAlign = align;
    context.fillStyle = color;
    context.fillText(text, horizontal, vertical);
  }

  draw(time, delta) {
    const state = this.getState();
    this.drawSkyAndTerrace(state, time);
    const drawOrder = state.beds.slice().sort((first, second) => bedScreenPosition(first.index).y - bedScreenPosition(second.index).y);
    for (const bed of drawOrder) this.drawGardenBed(bed, state, time);
    this.avatar.x += (this.avatar.targetX - this.avatar.x) * Math.min(1, delta * 6);
    this.avatar.y += (this.avatar.targetY - this.avatar.y) * Math.min(1, delta * 6);
    this.drawGardener(state, time);
    this.drawParticles(delta, time);
    if (currentWeather(state) === 'rain') this.drawRain(time);
    if (state.ended) this.drawFestivalLights(time);
    if (this.dawn > 0) {
      this.context.fillStyle = `rgba(255,246,211,${this.dawn * .7})`;
      this.context.fillRect(0, 0, 884, 598);
      this.dawn = Math.max(0, this.dawn - delta * .8);
    }
  }

  drawSkyAndTerrace(state, time) {
    const context = this.context;
    const rainy = currentWeather(state) === 'rain';
    const night = state.ended;
    const sky = context.createLinearGradient(0, 0, 0, 598);
    sky.addColorStop(0, night ? '#193e55' : rainy ? '#9bbbc1' : '#e4d3ad');
    sky.addColorStop(.42, night ? '#45696a' : rainy ? '#629694' : '#87b29a');
    sky.addColorStop(1, '#225552');
    context.fillStyle = sky;
    context.fillRect(0, 0, 884, 598);
    this.ellipse(687, 74, 36, 36, night ? '#efedc7' : rainy ? '#bdd0c5' : '#fff0bf');
    if (night) for (let star = 0; star < 32; star++) this.text('✦', (star * 173 + 37) % 884, 12 + (star * 47) % 165, 5 + star % 3, '#e6e4c6');
    this.polygon([[0,220],[90,148],[178,193],[293,130],[373,182],[512,112],[673,189],[786,146],[884,211],[884,340],[0,340]], '#60958b');
    this.polygon([[0,295],[112,203],[220,278],[389,179],[529,261],[695,191],[884,284],[884,422],[0,422]], '#417c77');
    for (let index = 0; index < 5; index++) {
      const horizontal = (index * 214 + time * 3) % 1040 - 90;
      const vertical = 74 + index % 3 * 51;
      this.ellipse(horizontal, vertical, 62, 12, '#f8eed955');
      this.ellipse(horizontal + 28, vertical - 9, 32, 15, '#f8eed955');
    }
    this.polygon([[442,101],[794,301],[442,507],[90,301],[90,343],[442,558],[794,343],[794,301]], '#224d46', INK, 3);
    this.polygon([[90,301],[442,507],[442,541],[90,335]], '#638d70', INK, 2);
    this.polygon([[442,507],[794,301],[794,335],[442,541]], '#385f51', INK, 2);
    this.polygon([[442,101],[794,301],[442,507],[90,301]], '#a4b996', INK, 3);
    for (let index = 0; index < 9; index++) {
      this.line([[138 + index * 38, 324 + index * 22],[488 + index * 32, 122 + index * 18]], '#6c917a55', 1);
    }
    for (let index = 0; index < 11; index++) {
      const horizontal = 168 + index * 54;
      const vertical = 385 + Math.sin(index * 1.2) * 30 + index % 2 * 55;
      this.line([[horizontal, vertical],[horizontal - 3, vertical + 46],[horizontal + 7, vertical + 69]], '#324f43', 3);
      this.ellipse(horizontal + 6, vertical + 30, 13, 6, '#80a476', null, -.4);
      this.ellipse(horizontal - 9, vertical + 47, 12, 6, '#b4c790', null, .4);
    }
    this.drawGreenhouse();
    this.drawDewBarrel();
    this.drawLanternString(state, time);
    this.drawTerraceSign();
    this.drawDecorativePlants(time);
  }

  drawGreenhouse() {
    this.polygon([[724,138],[783,160],[783,238],[724,218]], '#a8c7af', INK);
    this.polygon([[673,159],[724,138],[724,218],[673,239]], '#b8d1b2', INK);
    this.polygon([[673,159],[724,114],[783,160],[724,181]], '#d1dfbdbb', INK, 3);
    this.line([[724,114],[724,181],[724,218]], INK, 2);
    this.line([[698,148],[749,170],[749,226]], '#548b7c', 2);
    this.line([[675,184],[724,202],[783,180]], '#548b7c', 2);
    this.polygon([[690,203],[710,195],[710,226],[690,234]], '#557e68', INK);
    this.text('SEED HOUSE', 728, 252, 8, '#dce8cb');
  }

  drawDewBarrel() {
    this.ellipse(149,353,29,12,'#254e43');
    this.polygon([[123,300],[176,300],[175,346],[124,346]], '#638f85', INK);
    this.ellipse(149,346,25,10,'#4b7b72',INK);
    this.ellipse(149,300,27,11,'#b9d5b4',INK);
    this.ellipse(149,300,20,7,'#80bcca');
    this.line([[124,313],[175,313]],'#204947',3);
    this.line([[124,333],[175,333]],'#204947',3);
    this.text('DEW',149,327,9,'#f0edd0');
    this.text('[R] REFILL',149,371,8,'#e2e9ca');
  }

  drawLanternString(state, time) {
    const context = this.context;
    context.beginPath(); context.moveTo(25,18); context.quadraticCurveTo(450,132,859,24);
    context.strokeStyle = INK; context.lineWidth = 2; context.stroke();
    for (let index = 0; index < 7; index++) {
      const horizontal = 89 + index * 118;
      const vertical = 28 + Math.sin(index / 6 * Math.PI) * 42;
      const sway = Math.sin(time * .8 + index) * 2;
      const lit = index < state.totalDeliveries * 2 + 1 || state.ended;
      this.line([[horizontal,vertical],[horizontal+sway,vertical+17]], INK, 2);
      if (lit) {
        const glow = context.createRadialGradient(horizontal,vertical+29,2,horizontal,vertical+29,34);
        glow.addColorStop(0,'#ffe6a855'); glow.addColorStop(1,'#ffe6a800');
        context.fillStyle=glow;context.fillRect(horizontal-34,vertical-5,68,68);
      }
      this.ellipse(horizontal+sway,vertical+29,10,15,lit?'#f6cb75':'#a9bd93',INK);
      this.line([[horizontal-7+sway,vertical+18],[horizontal+7+sway,vertical+18]],'#795b3d',3);
      this.line([[horizontal+sway,vertical+21],[horizontal+sway,vertical+38]],lit?'#ffeac1':'#d0d8b4',2);
      this.line([[horizontal+sway,vertical+43],[horizontal+sway,vertical+48]],'#a6774a',2);
    }
  }

  drawTerraceSign() {
    this.line([[330,117],[330,137]],INK,3);
    this.line([[528,117],[528,137]],INK,3);
    this.polygon([[323,96],[535,96],[535,121],[323,121]],'#214f48',INK);
    this.text('GROW A LITTLE KINDNESS',429,112,10,'#f5e6b5');
  }

  drawDecorativePlants(time) {
    for (const [horizontal,vertical] of [[74,253],[805,291],[224,464],[612,477]]) {
      this.ellipse(horizontal,vertical+9,21,9,'#264b40');
      this.polygon([[horizontal-16,vertical-2],[horizontal+16,vertical-2],[horizontal+12,vertical+19],[horizontal-12,vertical+19]],'#c88965',INK);
      for (let leaf = 0; leaf < 5; leaf++) {
        const angle = leaf*.75-1.5;
        this.ellipse(horizontal+Math.sin(angle)*13,vertical-12-Math.cos(angle)*13,8,18,'#b7cf9a',INK,angle+Math.sin(time)*.025);
      }
    }
  }

  drawGardenBed(bed, state, time) {
    const {x:horizontal,y:vertical}=bedScreenPosition(bed.index);
    const selected = state.selected === bed.index;
    const hovering = this.hover === bed.index;
    this.ellipse(horizontal,vertical+24,64,24,'#1b403b33');
    this.polygon([[horizontal-66,vertical],[horizontal,vertical+33],[horizontal,vertical+45],[horizontal-66,vertical+12]],'#ae7f59',INK);
    this.polygon([[horizontal,vertical+33],[horizontal+66,vertical],[horizontal+66,vertical+12],[horizontal,vertical+45]],'#8b654c',INK);
    this.polygon([[horizontal,vertical-33],[horizontal+66,vertical],[horizontal,vertical+33],[horizontal-66,vertical]],selected?'#efd592':'#d8b87c',INK,2);
    this.polygon([[horizontal,vertical-25],[horizontal+53,vertical],[horizontal,vertical+25],[horizontal-53,vertical]],bed.moisture>0?'#625446':'#947059');
    if (bed.mulched) for (let straw = 0; straw < 10; straw++) {
      const strawX = horizontal - 36 + straw * 8;
      const strawY = vertical + (straw % 3 - 1) * 8;
      this.line([[strawX - 3, strawY - 2],[strawX + 3, strawY + 2]], '#cdb57a', 1.4);
    }
    for (let crumb=0;crumb<7;crumb++) {
      this.ellipse(horizontal-28+crumb*9,vertical+(crumb%2?8:-6),2,1,bed.moisture>0?'#897360':'#b18a6d');
    }
    if (selected || hovering) {
      const context=this.context;
      context.save();context.setLineDash([6,4]);
      this.polygon([[horizontal,vertical-36],[horizontal+71,vertical],[horizontal,vertical+36],[horizontal-71,vertical]],'#ffffff00',selected?'#fff5ca':'#cbe7c0',3);
      context.restore();
    }
    if (bed.crop) {
      const crop=CROPS[bed.crop];
      this.drawCropSprite(horizontal-20,vertical+1,bed,crop,time,.88);
      this.drawCropSprite(horizontal+19,vertical+5,bed,crop,time,1);
      if (bed.age >= crop.days) {
        const bob=Math.sin(time*2+bed.index)*2;
        this.ellipse(horizontal+46,vertical-18+bob,8,8,'#f6d472',INK);
        this.text('✓',horizontal+46,vertical-15+bob,10,INK);
      } else if (bed.moisture===0 || bed.fertility===0) {
        this.ellipse(horizontal+45,vertical-17,8,8,'#f5a184',INK);
        this.text('!',horizontal+45,vertical-13,11,INK);
      }
    } else {
      this.line([[horizontal-4,vertical],[horizontal+4,vertical]],'#a88c6a',1.5);
      this.line([[horizontal,vertical-4],[horizontal,vertical+4]],'#a88c6a',1.5);
    }
    for (let drop=0;drop<3;drop++) this.ellipse(horizontal+22+drop*7,vertical+24,2.2,3,drop<bed.moisture?'#89d2da':'#715642');
    for (let point=0;point<3;point++) this.ellipse(horizontal-33+point*6,vertical+20,1.8,1.8,point<bed.fertility?'#d9d3a1':'#765e48');
    if (bed.mulched) this.text('✧',horizontal-5,vertical+39,9,'#f3d694');
  }

  drawCropSprite(horizontal,vertical,bed,crop,time,scale) {
    const context=this.context;
    context.save();context.translate(horizontal,vertical);context.scale(scale,scale);
    const progress=Math.min(1,bed.age/crop.days);
    const sway=Math.sin(time*1.3+bed.index)*.7;
    if (progress===0) {
      this.ellipse(0,0,8,4,'#97765b');
      this.line([[0,0],[0,-9]],'#98bb7d',2);
      this.ellipse(-4,-9,5,2.5,'#b8d99c',INK,.4);
      this.ellipse(4,-11,5,2.5,'#98c78a',INK,-.4);
      context.restore();return;
    }
    const height=15+progress*35;
    this.line([[0,0],[sway,-height]],crop.leaf,4);
    this.ellipse(-8,-height*.55,11,5,crop.leaf,INK,.5);
    this.ellipse(8,-height*.72,12,5,'#bdd39a',INK,-.5);
    if (bed.crop==='coral') {
      if (progress>=.5) {
        this.ellipse(0,-5,13+progress*4,12+progress*7,crop.color,INK);
        this.ellipse(-5,-9,5,6,'#ffd5a4');
        this.line([[2,10],[0,15]],'#efd4a7',2);
      }
      for (let leaf=0;leaf<3;leaf++) this.ellipse(-11+leaf*11,-20-progress*10,6,14,leaf===1?'#c7d999':crop.leaf,INK,(leaf-1)*.6);
    } else if (bed.crop==='ribbon') {
      this.line([[-14,5],[-11,-height-9],[13,-height-9],[16,5]],'#bb9771',2);
      this.line([[-12,-height*.7],[14,-height*.7]],'#bb9771',2);
      if (progress>=.5) for (let pod=0;pod<3;pod++) {
        this.ellipse(-10+pod*10,-height*.55+(pod%2)*12,4,12,crop.color,INK,(pod-1)*.2);
        this.line([[-10+pod*10,-height*.55-6+(pod%2)*12],[-10+pod*10,-height*.55+5+(pod%2)*12]],'#cce3b2',1);
      }
      this.ellipse(0,-height-2,10,5,'#b9d5a0',INK,-.3);
    } else if (bed.crop==='moon') {
      if (progress>=.5) for (let flower=0;flower<3;flower++) {
        const flowerX=(flower-1)*13+sway;
        const flowerY=-height+(flower%2)*11;
        this.line([[0,-height*.55],[flowerX,flowerY]],crop.leaf,2);
        this.ellipse(flowerX,flowerY,9,12,crop.color,INK);
        this.ellipse(flowerX,flowerY+5,10,5,'#f6e9cc',INK);
        this.ellipse(flowerX,flowerY+8,2,3,'#edc574');
      }
    } else if (progress>=.34) {
      const flowerY=-height;
      const radius=progress>=1?10:7;
      for (let petal=0;petal<8;petal++) {
        const angle=petal*Math.PI/4;
        this.ellipse(Math.cos(angle)*radius+sway,flowerY+Math.sin(angle)*radius,6,10,crop.color,INK,angle-Math.PI/2);
      }
      this.ellipse(sway,flowerY,9,9,'#825f45',INK);
      this.ellipse(sway-3,flowerY-3,2,2,'#f2da90');
    }
    context.restore();
  }

  drawGardener(state,time) {
    const horizontal=this.avatar.x;
    const vertical=this.avatar.y;
    const walking=Math.abs(horizontal-this.avatar.targetX)>2;
    const bob=walking?Math.sin(time*12)*2:Math.sin(time*2)*.5;
    this.ellipse(horizontal,vertical+9,24,9,'#173f383b');
    this.line([[horizontal-8,vertical-3],[horizontal-9,vertical+7]],INK,7);
    this.line([[horizontal+7,vertical-3],[horizontal+9,vertical+7]],INK,7);
    this.polygon([[horizontal-14,vertical-31+bob],[horizontal+13,vertical-31+bob],[horizontal+16,vertical-2],[horizontal-16,vertical-2]],'#edd3a1',INK);
    this.polygon([[horizontal-9,vertical-25+bob],[horizontal+8,vertical-25+bob],[horizontal+11,vertical-3],[horizontal-11,vertical-3]],'#467c70',INK);
    this.ellipse(horizontal,vertical-43+bob,13,14,'#f3bf94',INK);
    this.ellipse(horizontal+5,vertical-43+bob,1.5,1.8,INK);
    this.line([[horizontal+3,vertical-37+bob],[horizontal+7,vertical-37+bob]],'#9c664e',1);
    this.ellipse(horizontal-1,vertical-54+bob,18,5,'#e1b76b',INK);
    this.ellipse(horizontal-2,vertical-60+bob,11,9,'#e8c682',INK);
    this.line([[horizontal-14,vertical-25],[horizontal-21,vertical-14]],'#f0bd90',6);
    this.line([[horizontal+14,vertical-25],[horizontal+23,vertical-17]],'#f0bd90',6);
    this.drawWateringCan(horizontal+32,vertical-13,time,state.tool==='water');
  }

  drawWateringCan(horizontal,vertical,time,active) {
    this.ellipse(horizontal-10,vertical-12,9,10,'#00000000','#254c47');
    this.polygon([[horizontal-12,vertical-15],[horizontal+12,vertical-15],[horizontal+15,vertical+3],[horizontal-14,vertical+3]],active?'#78c5c7':'#79aaa3',INK);
    this.ellipse(horizontal,vertical-15,12,4,'#abd9ce',INK);
    this.polygon([[horizontal+11,vertical-8],[horizontal+28,vertical-19],[horizontal+32,vertical-14],[horizontal+14,vertical]],'#82c8c7',INK);
    this.ellipse(horizontal+31,vertical-18,5,7,'#d4e4bd',INK,-.55);
    this.line([[horizontal-7,vertical-5],[horizontal+7,vertical-5]],'#cae6d1',2);
  }

  drawParticles(delta,time) {
    for (const effect of this.effects) {
      effect.age+=delta;
      const position=effect.index===undefined?{x:442,y:290}:bedScreenPosition(effect.index);
      const fade=Math.max(0,1-effect.age/1.5);
      this.context.globalAlpha=fade;
      for (let particle=0;particle<9;particle++) {
        const angle=particle*2.4;
        const distance=effect.age*35;
        const horizontal=position.x+Math.cos(angle)*distance;
        const vertical=position.y-20+Math.sin(angle)*distance-effect.age*18;
        if(effect.kind==='water')this.ellipse(horizontal,vertical,2.5,5,'#a1e4e4',null,.3);
        else this.text(effect.kind==='compost'?'◆':'✦',horizontal,vertical,12,effect.kind==='plant'?'#d1edaf':'#ffdd8a');
      }
      if(effect.earned)this.text(`+${effect.earned}`,position.x,position.y-58-effect.age*28,20,'#fff3b0');
      this.context.globalAlpha=1;
    }
    this.effects=this.effects.filter(effect=>effect.age<1.5);
  }

  drawRain(time) {
    for(let drop=0;drop<65;drop++) {
      const horizontal=(drop*137+time*48)%884;
      const vertical=(drop*71+time*230)%598;
      this.line([[horizontal,vertical],[horizontal-5,vertical+12]],'#d0eceb66',1);
    }
  }

  drawFestivalLights(time) {
    for(let light=0;light<20;light++) {
      const horizontal=60+light*40;
      const vertical=340+Math.sin(time*.4+light)*140;
      this.text('✦',horizontal,vertical,8+Math.sin(time+light)*3,'#ffe7a4');
    }
  }
}
