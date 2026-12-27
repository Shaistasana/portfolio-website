{
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Hero: a speech bubble that shows the cartoon behind the photo */
const fig=$('#fig'),lens=$('#lens'),world=$('#world'),toon=$('#heroToon'),hero=$('.hero');
let at={x:.75,y:.27},to={x:.75,y:.27},last=performance.now()+1800,seen=true;
function place(){
  const W=fig.clientWidth,H=fig.clientHeight,w=lens.offsetWidth,h=lens.offsetHeight,x=at.x*W-w/2,y=at.y*H-h*.42;
  lens.style.transform=`translate(${x}px,${y}px)`;
  world.style.cssText=`left:0;top:0;width:${W*3}px;height:${H*2}px;transform:translate(${-x-W}px,${-y-H/2}px)`;
  toon.style.cssText=`position:absolute;left:${W}px;top:${H/2}px;width:${W}px;height:${H}px;inset:auto;left:${W}px;top:${H/2}px`;
}
function aim(e){const r=fig.getBoundingClientRect();to={x:Math.max(.02,Math.min(1.02,(e.clientX-r.left)/r.width)),y:Math.max(.12,Math.min(.9,(e.clientY-r.top)/r.height))};last=performance.now();if(calm){at={...to};place()}}
hero.addEventListener('pointermove',e=>{const r=fig.getBoundingClientRect();if(e.clientX<r.right+60)aim(e)});
fig.addEventListener('pointerdown',aim);
function tick(t){
  if(!seen)return;
  if(t-last>2600){const p=t/2600;to={x:.53+.22*Math.cos(p),y:.36+.14*Math.sin(p*.63)}}
  at.x+=(to.x-at.x)*.09;at.y+=(to.y-at.y)*.09;place();requestAnimationFrame(tick);
}
new IntersectionObserver(([e])=>{const was=seen;seen=e.isIntersecting;if(seen&&!was&&!calm)requestAnimationFrame(tick)}).observe(hero);
new ResizeObserver(place).observe(fig);
place();if(!calm)requestAnimationFrame(tick);

/* Every cartoon blinks now and then */
if(!calm)for(const id of['#heroToon','#boothToon','#talkToon']){const el=$(id);(function again(){setTimeout(()=>{el.classList.add('blink');setTimeout(()=>{el.classList.remove('blink');again()},140)},2200+Math.random()*3200)})()}

/* One business, four voices */
const voices=['TikTok','LinkedIn','First message','Short story'];
const lines={
'A chai dhaba':['Bhai, chai to har koi banata hai. Lekin yahan log chai peene nahi, dil halka karne aate hain. Kis dost ko le kar aa rahe ho?',
 'Our busiest table has never ordered food. Four students, four cups of chai, three hours. We could ask them to leave. Instead, we added a second table.',
 'Hi Ahmed, your office is two minutes from our dhaba. Could we send ten cups of chai on Monday morning, free? If nobody asks for more, I won’t write again.',
 'He still ordered two cups. The boy at the counter had stopped asking who the second one was for.'],
'A ride app':['Rickshaw wale se bargain karte karte class nikal gayi? App kholo, kiraya pehle dekho, aur aaram se baitho.',
 'We asked students why they were late. Most of them didn’t say traffic. They said they were still arguing about the fare. So we made the price the first thing you see.',
 'Hi Dr. Khan, students at your gate wait for a ride every afternoon. Could we set up one pickup point there for a week and share what we learn with you?',
 'The driver knew the way to her house. It was the first time she noticed that the road had always been this short.'],
'A home bakery':['Ammi ne kaha tha, “Cake bana kar kya karogi?” Ammi, aaj ka order dekh lein. Phir baat karte hain.',
 'My first oven could bake one cake at a time. So I learned to say, “It will be ready on Thursday.” Being honest about time brought me more customers than any discount.',
 'Hi Sara, I saw your café doesn’t have a dessert on the menu yet. Can I drop off a small box tomorrow? Try it with your team, and tell me honestly.',
 'She wrote the wrong name on the cake on purpose. It was the only way to make him call.'],
'A software company':['POV: tumhari team aaj bhi Excel mein copy paste kar rahi hai, aur office ka printer tum sab se zyada kaam kar raha hai.',
 'A client asked us to build a dashboard. We asked who would open it. After a long silence, we built one short email instead. They read it every morning.',
 'Hi Daniel, your team is hiring two people for data entry. Before you do, can I show you which part of that job software could finish by itself? Fifteen minutes is enough.',
 'The program did everything she used to do. It just never looked out of the window at four o’clock.']};
let biz='A chai dhaba',v=0,timer;
const line=$('#line'),out=$('#out'),booth=$('#boothToon'),live=$('#live');
function say(){
  clearInterval(timer);booth.classList.remove('say-a','say-o');
  const t=lines[biz][v];out.classList.toggle('tale',v===3);line.lang=v===0?'ur-Latn':'en';live.lang=line.lang;live.textContent=t;
  if(calm){line.textContent=t;return}
  const words=t.split(' ');let i=0;line.textContent='';line.setAttribute('aria-hidden','true');
  timer=setInterval(()=>{line.textContent=words.slice(0,++i).join(' ');booth.classList.toggle('say-a',i%3===1);booth.classList.toggle('say-o',i%3===2);
    if(i>=words.length){clearInterval(timer);booth.classList.remove('say-a','say-o')}},95);
}
function chips(box,items,on,pick){
  const all=items.map((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-pressed',i===on);
    b.onclick=()=>{all.forEach(x=>x.setAttribute('aria-pressed',x===b));pick(i)};box.append(b);return b});return all;
}
const kinds=Object.keys(lines);
chips($('#biz'),kinds,0,i=>{biz=kinds[i];say()});chips($('#voice'),voices,0,i=>{v=i;say()});

/* Contact: write the first line for them, then copy it and open Instagram */
const topics={video:['A brand video','Hi Shaista! I have a brand and I’d like you to make a video about it. Here is what we do: '],
 brand:['My brand','Hi Shaista! I need help with how my brand looks and sounds. Right now, it is '],
 content:['Content','Hi Shaista! I need someone to write content for '],
 leads:['Finding clients','Hi Shaista! I need more clients. We sell '],
 hello:['Just saying hi','Hi Shaista! I saw your website and wanted to say ']};
const msg=$('#msg'),keys=Object.keys(topics),told=$('#told'),talk=$('#talkToon');let ours=msg.value;
const tb=chips($('#topics'),keys.map(k=>topics[k][0]),0,i=>{if(msg.value===ours||!msg.value.trim())msg.value=ours=topics[keys[i]][1];
  if(!calm){talk.classList.add('say-a');setTimeout(()=>talk.classList.remove('say-a'),380)}});
document.querySelectorAll('[data-topic]').forEach(a=>a.addEventListener('click',()=>tb[keys.indexOf(a.dataset.topic)].click()));
$('#form').addEventListener('submit',async e=>{e.preventDefault();
  let ok=true;try{await navigator.clipboard.writeText(msg.value)}catch{ok=false;msg.select()}
  told.textContent=ok?'Copied. Paste it into the Instagram chat and press send.':'Copy the selected message, then paste it into the Instagram chat.';
  if(ok)setTimeout(()=>{location.href='https://ig.me/m/shaistayaps'},1100);
});
}
