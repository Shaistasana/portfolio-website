{
const $=s=>document.querySelector(s), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* Hero: Shaista speaks, and the sound of it turns the photo into the cartoon.
   The photo is an ordinary image underneath, so if anything here fails, the photo simply stays. */
const fig=$('#fig'),hero=$('.hero'),cv=$('#wave'),g=cv.getContext('2d'),rings=$('#rings'),q=rings.getContext('2d'),flip=$('#flip');
const pic=n=>{const i=new Image;i.src=`assets/${n}.webp`;return i},art=['toon','say-1','say-2','blink'].map(pic);
let ready=false;const decoded=Promise.all(art.map(i=>i.decode())).then(()=>{ready=true});
const MOUTH=[.524,.296],spot=[null,[.45378,.2721,.14076,.07065],[.45378,.2721,.14076,.07065],[.41807,.1779,.19328,.0471]];
let W=0,H=0,k=1,cartoon=false,wave=null,next=null,face=0,talkTill=0,blinkAt=0,running=false,seen=true,touched=false;
function fit(){if(!fig.clientWidth)return;W=fig.clientWidth;H=fig.clientHeight;k=Math.min(devicePixelRatio||1,1600/W,2);cv.width=Math.round(W*k);cv.height=Math.round(H*k);faces.length=0;rings.width=hero.clientWidth;rings.height=hero.clientHeight;paint(performance.now())}
/* a circle with the jitter of a sound wave */
function voice(c,x,y,r,t){const n=150,a=Math.min(r*.1,W*.05);for(let i=0;i<=n;i++){const o=i/n*Math.PI*2,
  m=r+a*(.6*Math.sin(o*13+t*5)+.4*Math.sin(o*29-t*8))*(.5+.5*Math.sin(o*3+t*2));c[i?'lineTo':'moveTo'](x+Math.cos(o)*m,y+Math.sin(o)*m)}c.closePath()}
const faces=[];
function drawn(n){
  if(!faces[n]){const c=document.createElement('canvas'),x=c.getContext('2d');c.width=cv.width;c.height=cv.height;x.drawImage(art[0],0,0,c.width,c.height);
    if(n){const s=spot[n];x.drawImage(art[n],s[0]*c.width,s[1]*c.height,s[2]*c.width,s[3]*c.height)}faces[n]=c}
  return faces[n]}
function draw(){g.drawImage(drawn(face),0,0,W,H)}
function paint(now){
  g.setTransform(k,0,0,k,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);q.clearRect(0,0,rings.width,rings.height);
  if(!wave){if(cartoon)draw();return}
  if(wave.t===null)wave.t=now; /* the clock starts with the first frame we draw */
  const p=Math.max(0,Math.min(1,(now-wave.t)/1700)),far=Math.hypot(Math.max(wave.x,W-wave.x),Math.max(wave.y,H-wave.y))*1.12,r=far*(1-Math.pow(1-p,1.7)),t=now/1000,d=W*.085;
  g.beginPath();voice(g,wave.x,wave.y,r,t);for(let i=1;i<4;i++){voice(g,wave.x,wave.y,r+d*i-d*.18*(4-i)*p,t+i);voice(g,wave.x,wave.y,r+d*i+d*.12*(4-i),t+i)}
  if(!wave.to)g.rect(0,0,W,H);
  g.fill('evenodd');g.globalCompositeOperation='source-in';draw();
  /* the edge of the sound, kept inside the figure */
  g.globalCompositeOperation='source-over';g.strokeStyle='#fff6ec';g.lineJoin='round';for(let i=0;i<4;i++){g.lineWidth=W*(.013-.0025*i);g.beginPath();voice(g,wave.x,wave.y,r+d*i,t+i);g.stroke()}
  g.globalCompositeOperation='destination-in';g.drawImage(drawn(0),0,0,W,H);
  const a=fig.getBoundingClientRect(),b=hero.getBoundingClientRect();q.strokeStyle='#fff6ec';
  for(let i=0;i<5;i++){q.globalAlpha=Math.max(0,1-p)*(1-i*.17);q.lineWidth=Math.max(1,W*.009-i);q.beginPath();voice(q,wave.x+a.left-b.left,wave.y+a.top-b.top,r+d*(i+.5),t+i);q.stroke()}
  if(p===1){cartoon=wave.to;wave=null;label();if(next!==null){const n=next;next=null;if(n.to!==cartoon)speak(n.x,n.y,n.to)}paint(now)}
}
function label(){flip.textContent=cartoon?'Back to the photo':'Turn me into a cartoon'}
function speak(x,y,to){
  if(!ready){decoded.then(()=>speak(x,y,to),()=>{});return}
  if(calm){cartoon=to;label();paint(0);return}
  if(wave){next=wave.to===to?null:{x,y,to};return}
  if(to===cartoon)return;
  const now=performance.now();wave={x,y,to,t:null};talkTill=now+(to?3400:0);blinkAt=now+4600;if(!running){running=true;requestAnimationFrame(tick)}
}
function tick(now){
  if(!seen){running=false;return}
  const was=face;face=now<talkTill?[1,2,0,2,1,0][Math.floor(now/115)%6]:cartoon&&now>blinkAt?3:0;
  if(now>blinkAt+140)blinkAt=now+2400+Math.random()*3000;
  if(wave||face!==was)paint(now);
  if(wave||cartoon||next)requestAnimationFrame(tick);else running=false;
}
const at=e=>{const r=fig.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},mouth=()=>[MOUTH[0]*W,MOUTH[1]*H];
const going=()=>next?next.to:wave?wave.to:cartoon;
fig.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){touched=true;speak(...at(e),true)}});
fig.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')speak(...mouth(),false)});
fig.addEventListener('click',e=>{touched=true;speak(...at(e),!going())});
flip.hidden=false;flip.addEventListener('click',()=>{touched=true;speak(...mouth(),!going())});
new ResizeObserver(fit).observe(fig);fit();
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen&&!running&&(wave||cartoon)){running=true;requestAnimationFrame(tick)}}).observe(hero);
/* say hello once, then wait for the visitor */
if(!calm){setTimeout(()=>{if(!touched)speak(...mouth(),true)},1100);setTimeout(()=>{if(!touched)speak(...mouth(),false)},7200)}

/* Every cartoon blinks now and then */
if(!calm)for(const id of['#boothToon','#talkToon']){const el=$(id);(function again(){setTimeout(()=>{el.classList.add('blink');setTimeout(()=>{el.classList.remove('blink');again()},140)},2200+Math.random()*3200)})()}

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
/* who is asking, and why the words change with the place */
const from=[b=>b,b=>`${b}, writing to its followers`,()=>'Message request',()=>'A very short story'];
const why=['People scroll past ads, so this opens like a friend talking, in everyday Urdu. It ends the way friends talk too, and gives people something to tag, answer or share.',
 'People here want to learn something from you. So it tells one true-sounding moment from the work, in plain English, and lets the reader find the lesson.',
 'One person, one clear offer, one easy way to say yes. It shows that you know who they are, and it asks for very little of their time.',
 'No offer and no logo. People remember how a story felt, and then they remember who told it.'];
let biz='A chai dhaba',v=0,timer;
const line=$('#line'),out=$('#out'),booth=$('#boothToon'),live=$('#live');
function say(){
  clearInterval(timer);booth.classList.remove('say-a','say-o');
  const t=lines[biz][v];out.dataset.place=v;$('#from').textContent=from[v](biz);$('#why').textContent=why[v];line.lang=v===0?'ur-Latn':'en';live.lang=line.lang;live.textContent=t;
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

/* The street: whatever you pick in the form, all of Kohat hears about it */
const news={video:'Someone wants a video made!',brand:'Someone’s brand needs help!',content:'Someone needs a writer!',social:'Someone’s page needs running!',leads:'Someone needs more clients!',offer:'Someone has an opportunity!',hello:'Someone just said hi!'};
const chain=[[88.5,45,'Did you hear?'],[75,16,0],[58,42,'Really? Who are they asking?'],[38.5,50,'Shaista, of course.'],[22.5,49,'Then everyone will know by tonight.'],[8,41,'I already knew.']];
const town=$('#town'),gossip=$('#gossip');let beats=[];
const says=chain.map(([x,y])=>{const p=document.createElement('p');p.style.cssText=`left:${x}%;top:${y}%`;gossip.append(p);return p});
function tell(key){
  beats.forEach(clearTimeout);beats=[];says.forEach((p,i)=>{p.classList.remove('on');p.textContent=chain[i][2]||news[key]});
  if(calm){says.forEach(p=>p.classList.add('on'));return}
  const t=$('#talkToon');[0,130,260,390,520,650].forEach((m,i)=>beats.push(setTimeout(()=>{t.classList.toggle('say-a',i%2===0&&i<5);t.classList.toggle('say-o',i%2===1&&i<5)},m)));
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
