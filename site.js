{
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Hero: hovering the picture sweeps in a second scene, clockwise, like the hand of a clock.
   It shows the same hero with the cartoon. Nothing in the drawing moves. The photo is always underneath. */
const hero=$('.hero'),fig=$('#fig'),flip=$('#flip'),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const masks=CSS.supports('mask-image','conic-gradient(#000,#0000)')||CSS.supports('-webkit-mask-image','conic-gradient(#000,#0000)');
const scene=document.createElement('div');scene.className='scene';scene.setAttribute('aria-hidden','true');scene.inert=true;
scene.append(hero.querySelector('nav').cloneNode(true),hero.querySelector('.stage').cloneNode(true));
scene.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
{const h=scene.querySelector('h1'),d=document.createElement('div');d.className='name';d.innerHTML=h.innerHTML;h.replaceWith(d);
 const i=scene.querySelector('.fig img');i.src='assets/toon.webp';i.alt=''}
hero.append(scene);
/* the visible part of the sweep runs from angle a to angle b */
let a=0,b=0,want=false,moving=false,before=0;const words=()=>{const t=want?'Back to the photo':'Turn me into a cartoon';flip.textContent=t;scene.querySelector('.flip').textContent=t};
scene.querySelector('.flip').hidden=false;
function sweep(){
  scene.style.visibility=b>a?'visible':'hidden';
  const f=fig.getBoundingClientRect(),h=hero.getBoundingClientRect(),m=b-a>=360?'none':`conic-gradient(from 0deg at ${f.left-h.left+f.width*.505}px ${f.top-h.top+f.height*.42}px,#0000 ${a}deg,#000 ${a+.3}deg ${b}deg,#0000 ${b+.3}deg)`;
  scene.style.webkitMaskImage=scene.style.maskImage=m;
}
function turn(now){
  const d=Math.min(90,now-before)*.52;before=now;
  if(want){if(a>0&&b>=360){a=Math.max(0,a-d)}else b=Math.min(360,b+d)}
  else if(b>=360)a=Math.min(360,a+d);else b=Math.max(0,b-d);
  if(!want&&(a>=360||b<=0))a=b=0;
  sweep();
  if(want?(a>0||b<360):b>0)requestAnimationFrame(turn);else moving=false;
}
function show(on){
  if(want===on)return;want=on;words();
  if(calm||!masks){a=0;b=on?360:0;sweep();return}
  if(!moving){moving=true;requestAnimationFrame(t=>{before=t;turn(t)})}
}
const drawing=scene.querySelector('.fig img').decode().catch(()=>{});
fig.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')drawing.then(()=>{if(fig.matches(':hover'))show(true)})});
fig.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')show(false)});
let touch=false;fig.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
fig.addEventListener('click',()=>{if(touch)drawing.then(()=>show(!want))});
flip.hidden=false;flip.addEventListener('click',()=>drawing.then(()=>show(!want)));
addEventListener('resize',()=>{if(b>a)sweep()});

/* Services: scrolling down sends them clockwise around Shaista, scrolling up sends them back */
const serve=$('.serve'),planets=[...document.querySelectorAll('.planet')],facts=[...serve.querySelectorAll('li')],orbit=$('#orbit');let drawnAt=-1;
function spin(){
  const on=!calm&&innerHeight>=600;if(serve.classList.contains('spin')!==on){serve.classList.toggle('spin',on);drawnAt=-1}
  if(!on)return;
  const r=serve.getBoundingClientRect();if(r.bottom<-200||r.top>innerHeight+200)return;
  const n=planets.length,f=clamp(-r.top/(r.height-innerHeight),0,1)*(n-1),i=Math.floor(f),t=clamp((f-i-.2)/.6,0,1),at=i+t*t*(3-2*t);
  if(at===drawnAt)return;drawnAt=at;
  const W=orbit.clientWidth,H=orbit.clientHeight,small=W<520,X=W*(small?.36:.39),Y=H*(small?.13:.15);
  planets.forEach((p,k)=>{const o=Math.PI/2+(k-at)*2*Math.PI/n*-1,y=Math.sin(o),size=.74+.26*(y+1)/2;
    p.style.transform=`translate(-50%,-50%) translate(${Math.cos(o)*X}px,${y*Y}px) scale(${size})`;p.style.zIndex=y>-.15?5:2});
  facts.forEach((e,k)=>e.classList.toggle('on',k===Math.round(at)));planets.forEach((e,k)=>e.setAttribute('aria-pressed',k===Math.round(at)));
}
planets.forEach((p,k)=>p.addEventListener('click',()=>scrollTo({top:scrollY+serve.getBoundingClientRect().top+k/(planets.length-1)*(serve.offsetHeight-innerHeight)+1,behavior:'smooth'})));
let due=false;const later=()=>{if(!due){due=true;requestAnimationFrame(()=>{due=false;spin()})}};
addEventListener('scroll',later,{passive:true});addEventListener('resize',()=>{drawnAt=-1;later()});spin();

/* One business, four voices */
const voices=['TikTok','LinkedIn','First message','Short story'];
const lines={
'A café':['Yaar, coffee to har jagah milti hai. Lekin yahan log coffee peene nahi, dil halka karne aate hain. Kis dost ko le kar aa rahe ho?',
 'Our busiest table orders the least. Four students, four coffees, three hours. We could ask them to leave. Instead, we added a second table.',
 'Hi Ahmed, your office is two minutes from our café. Could we send ten coffees on Monday morning, free? If nobody asks for more, I won’t write again.',
 'He still ordered two coffees. The barista had stopped asking who the second one was for.'],
'A ride app':['Fare par bargain karte karte class nikal gayi? App kholo, kiraya pehle dekho, aur aaram se baitho.',
 'We asked students why they were late. Most of them didn’t say traffic. They said they were still arguing about the fare. So we made the price the first thing you see.',
 'Hi Dr. Khan, students at your gate wait for a ride every afternoon. Could we set up one pickup point there for a week and share what we learn with you?',
 'The driver knew the way to her house. It was the first time she noticed that the road had always been this short.'],
'A fashion label':['Ammi ne kaha, “Itna mehnga jora?” Phir Ammi ne pehen kar dekha. Ab woh jora Ammi ka hai.',
 'We made forty dresses this season, not four hundred. The same three people cut, stitched and checked each one. When customers ask why it costs more, we introduce them.',
 'Hi Sara, I saw that your store opens in spring. Could I bring three pieces from our new collection for your team to see and feel? Fifteen minutes, and no pressure to order.',
 'She wore her mother’s shawl to the interview. Nobody asked about it. She still felt that she had not walked in alone.'],
'A software company':['POV: tumhari team aaj bhi Excel mein copy paste kar rahi hai, aur office ka printer tum sab se zyada kaam kar raha hai.',
 'A client asked us to build a dashboard. We asked who would open it. After a long silence, we built one short email instead. They read it every morning.',
 'Hi Daniel, your team is hiring two people for data entry. Before you do, can I show you which part of that job software could finish by itself? Fifteen minutes is enough.',
 'The program did everything she used to do. It just never looked out of the window at four o’clock.']};
/* who is asking, and why the words change with the place */
const from=[b=>b,b=>`${b}, writing to its followers`,()=>'Message request',()=>'A very short story'];
const why=['People scroll past ads, so this opens like a friend talking, in everyday Urdu. It ends the way friends talk too, and gives people something to tag, answer or share.',
 'People here want to learn something from you. So it tells one true-sounding moment from the work, in plain English, and lets the reader find the lesson.',
 'One person, one clear offer, one easy way to say yes. It shows that you know who they are, and it asks for very little of their time.',
 'No offer and no logo. People remember how a story felt, and then they remember who told it.'];
let biz='A café',v=0,timer;
const line=$('#line'),out=$('#out'),live=$('#live');
function say(){
  clearInterval(timer);
  const t=lines[biz][v];out.dataset.place=v;$('#from').textContent=from[v](biz);$('#why').textContent=why[v];line.lang=v===0?'ur-Latn':'en';live.lang=line.lang;live.textContent=t;
  if(calm){line.textContent=t;return}
  const words=t.split(' ');let i=0;line.textContent='';line.setAttribute('aria-hidden','true');
  timer=setInterval(()=>{line.textContent=words.slice(0,++i).join(' ');
    if(i>=words.length)clearInterval(timer)},95);
}
function chips(box,items,on,pick){
  const all=items.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',i===on);
    b.onclick=()=>{all.forEach(x=>x.setAttribute('aria-pressed',x===b));pick(i)};box.append(b);return b});return all;
}
const kinds=Object.keys(lines);
chips($('#biz'),kinds,0,i=>{biz=kinds[i];say()});chips($('#voice'),voices,0,i=>{v=i;say()});

/* The street: whatever you pick in the form, all of Kohat hears about it */
const news={video:'Someone wants a video made!',brand:'Someone’s brand needs help!',content:'Someone needs a writer!',social:'Someone’s page needs running!',leads:'Someone needs more clients!',offer:'Someone has an opportunity!',hello:'Someone just said hi!'};
const chain=[[88.5,45,'Did you hear?'],[75,16,0],[58,42,'Really? Who are they asking?'],[38.5,50,'Shaista, of course.'],[22.5,49,'Then everyone will know by tonight.'],[8,41,'I already knew.']];
const town=$('#town'),gossip=$('#gossip');let beats=[];
const says=chain.map(([x,y])=>{const p=document.createElement('p');p.style.cssText=`left:${x}%;top:${y}%`;gossip.append(p);return p});
function tell(key){
  beats.forEach(clearTimeout);beats=[];says.forEach((p,i)=>{p.classList.remove('on');p.textContent=chain[i][2]||news[key]});
  if(calm){says.forEach(p=>p.classList.add('on'));return}
  says.forEach((p,i)=>{beats.push(setTimeout(()=>{p.classList.add('on');if(town.scrollWidth>town.clientWidth+4)town.scrollTo({left:chain[i][0]/100*town.scrollWidth-town.clientWidth/2,behavior:'smooth'})},700+i*1150))});
}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();tell(keys[tb.findIndex(b=>b.getAttribute('aria-pressed')==='true')])}},{threshold:.45}).observe(town);

/* Contact: write the first line for them, then copy it and open Instagram */
const topics={video:['A brand video','Hi Shaista! I have a brand and I’d like you to make a video about it. Here is what we do: '],
 brand:['My brand','Hi Shaista! I need help with how my brand looks and sounds. Right now, it is '],
 content:['Content','Hi Shaista! I need someone to write content for '],
 social:['Social media management','Hi Shaista! I’d like you to run my social media. My pages are '],
 leads:['Finding clients','Hi Shaista! I need more clients. We sell '],
 offer:['An opportunity or collaboration','Hi Shaista! I have an opportunity I think would suit you. It is '],
 hello:['Just saying hi','Hi Shaista! I saw your website and wanted to say ']};
const msg=$('#msg'),keys=Object.keys(topics),told=$('#told');let ours=msg.value;
const tb=chips($('#topics'),keys.map(k=>topics[k][0]),0,i=>{if(msg.value===ours||!msg.value.trim())msg.value=ours=topics[keys[i]][1];
  tell(keys[i])});
document.querySelectorAll('[data-topic]').forEach(a=>a.addEventListener('click',()=>tb[keys.indexOf(a.dataset.topic)].click()));
$('#form').addEventListener('submit',async e=>{e.preventDefault();
  let ok=true;try{await navigator.clipboard.writeText(msg.value)}catch{ok=false;msg.select()}
  told.textContent=ok?'Copied. Paste it into the Instagram chat and press send.':'Copy the selected message, then paste it into the Instagram chat.';
  if(ok)setTimeout(()=>{location.href='https://ig.me/m/shaistayaps'},1100);
});
}
