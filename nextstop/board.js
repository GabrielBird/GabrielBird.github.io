// The departures board: live job counts per country from the app's own feed, with cities flipping through.
{
const CITIES={
us:['New York','Los Angeles','Chicago','Houston','Dallas','San Francisco','Seattle','Boston','Austin','Atlanta'],
gb:['London','Birmingham','Manchester','Leeds','Glasgow','Liverpool','Bristol','Edinburgh','Sheffield','Newcastle'],
de:['Berlin','Hamburg','Munich','Cologne','Frankfurt','Stuttgart','Dusseldorf','Leipzig','Dortmund','Essen'],
ca:['Toronto','Montreal','Vancouver','Calgary','Edmonton','Ottawa','Winnipeg','Quebec City','Hamilton','Waterloo'],
fr:['Paris','Marseille','Lyon','Toulouse','Nice','Nantes','Strasbourg','Montpellier','Bordeaux','Lille'],
nl:['Amsterdam','Rotterdam','The Hague','Utrecht','Eindhoven','Groningen','Tilburg','Almere','Breda','Nijmegen'],
ie:['Dublin','Cork','Limerick','Galway','Waterford','Drogheda','Dundalk','Swords','Bray','Navan'],
in:['Bengaluru','Mumbai','Delhi','Hyderabad','Chennai','Pune','Kolkata','Ahmedabad','Gurugram','Noida'],
es:['Madrid','Barcelona','Valencia','Seville','Zaragoza','Malaga','Murcia','Palma','Bilbao','Alicante'],
au:['Sydney','Melbourne','Brisbane','Perth','Adelaide','Gold Coast','Canberra','Newcastle','Hobart','Darwin']};
const CHARS=' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

function flaps(cls,n){
  const el=document.createElement('span');
  el.className='flaps '+cls;el.setAttribute('aria-hidden','true');
  for(let i=0;i<n;i++)el.append(document.createElement('i'));
  return el;
}
function show(el,text,right){
  const n=el.children.length,t=text.toUpperCase().slice(0,n),to=right?t.padStart(n):t.padEnd(n);
  clearInterval(el.timer);
  if(still||document.hidden){[...el.children].forEach((c,i)=>c.textContent=to[i]);return}
  let step=0;
  el.timer=setInterval(()=>{
    step++;let busy=false;
    [...el.children].forEach((c,i)=>{
      const left=4+i-step;
      if(left<=0){if(c.textContent!==to[i])c.textContent=to[i]}
      else{busy=true;if(c.textContent!==to[i])c.textContent=CHARS[(CHARS.indexOf(to[i])-left+CHARS.length*2)%CHARS.length]}
    });
    if(!busy)clearInterval(el.timer);
  },45);
}

const rows=[...document.querySelectorAll('#rows li')].map(li=>{
  const name=li.textContent,label=document.createElement('span');
  label.className='sr';label.textContent=name;
  const r={c:li.dataset.c,name,label,at:0,country:flaps('',14),city:flaps('cities',15),jobs:flaps('jobs',5)};
  li.replaceChildren(r.country,r.city,r.jobs,label);
  show(r.country,name);show(r.city,CITIES[r.c][0]);
  return r;
});

fetch('https://gabrielbird.github.io/jobbo-data/v1/meta.json').then(r=>r.ok?r.json():Promise.reject()).then(m=>{
  let total=0;
  for(const r of rows){
    const n=Number(m.countries[r.c]);if(!n)continue;
    total+=n;show(r.jobs,String(n),true);r.label.textContent=r.name+': '+n+' jobs';
  }
  if(!total)return;
  const when=new Date(m.generated*1000).toLocaleString('en-GB',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
  document.getElementById('stamp').textContent=total.toLocaleString('en-GB')+' jobs on the board, remote ones included. Updated '+when+'.';
}).catch(()=>{});

let turn=0;
if(!still)setInterval(()=>{
  if(document.hidden)return;
  const r=rows[turn++*3%rows.length],list=CITIES[r.c];
  r.at=(r.at+1)%list.length;show(r.city,list[r.at]);
},2200);
}
