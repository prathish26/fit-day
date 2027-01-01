// All calculations and safety rules. No page code here, so they can be tested.
export const ACT=[['sit','Mostly sitting',1.2],['light','Light: some walking or standing',1.375],['mid','Active: exercise 3 to 5 days a week',1.55],['high','Very active: hard work or sport most days',1.725]];
export const COND=[['dm','Diabetes treated with insulin or tablets'],['ht','Heart disease, stroke, or chest pain'],['kd','Kidney disease'],['pg','Pregnant or breastfeeding'],['ed','An eating disorder, now or before'],['ot','Another serious illness, or a recent operation']];
export const KCAL_KG=7700,bmi=(w,h)=>w/(h/100)**2,atBmi=(b,h)=>b*(h/100)**2,r10=x=>Math.round(x/10)*10;
// WHO classes, with the 23 action point for Asian people
export const bmiText=b=>b<18.5?'underweight':b<23?'healthy weight':b<25?'a little above the healthy range for Asian people':b<30?'overweight':'obesity';
// Mifflin-St Jeor, 1990
export const rest=p=>10*p.weight+6.25*p.height-5*p.age+(p.sex==='m'?5:-161);
export const spend=p=>p.measured||rest(p)*ACT.find(a=>a[0]===p.activity)[2];
export function gate(p){const has=c=>(p.cond||[]).includes(c),b=bmi(p.weight,p.height);
  if(has('ed'))return{mode:'none',why:['Counting calories can do harm after an eating disorder, so this app shows no calorie numbers to you. Please talk to a doctor or a counsellor you trust about food and weight.']};
  if(p.age<18)return{mode:'none',why:['You are still growing, so this app gives no calorie target below 18. Regular meals, sleep and an hour of active play or sport a day are the plan. If weight is a worry, see a doctor together with a parent.']};
  const why=[],out=[];
  if(has('pg'))out.push('Do not diet to lose weight while pregnant or breastfeeding. Your doctor or midwife will tell you how much to eat, and you may need more than the number shown here.');
  if(b<18.5)out.push('Your weight is below the healthy range, so this app does not plan weight loss. If you lost weight without trying, please see a doctor.');
  else if(p.goal==='lose'&&p.goalWeight&&bmi(p.goalWeight,p.height)<18.5)out.push(`Your goal weight is below the healthy range for your height. Choose ${Math.ceil(atBmi(18.5,p.height))} kg or more.`);
  if(!p.doctor){if(has('dm'))why.push('Eating less while taking diabetes medicine can make your blood sugar fall too low.');if(has('ht'))why.push('With heart disease, ask your doctor about exercise and weight loss first.');if(has('kd'))why.push('With kidney disease, protein and fluids need your doctor’s advice.');if(has('ot'))why.push('With a serious illness or a recent operation, ask your doctor first.');if(p.age>=70)why.push('From 70 on, losing weight can also cost muscle. Ask your doctor first.')}
  if(out.length)return{mode:'hold',why:out.concat(why),can:false};if(why.length)return{mode:'hold',why,can:true};return{mode:'ok',why:[]}}
export function plan(p){const g=gate(p),b=bmi(p.weight,p.height);if(g.mode==='none')return{...g,bmi:b};
  const s=spend(p),low=p.sex==='m'?1500:1200;let t=s,pace=0,goal=g.mode==='ok'?p.goal:(b<18.5&&!(p.cond||[]).length?'gain':'keep');
  if(goal==='lose'&&p.goalWeight&&p.weight<=p.goalWeight)goal='keep';
  if(goal==='lose'){const cut=Math.min(p.pace==='slow'?250:500,s*.2);t=Math.max(s-cut,low);if(t>=s){t=s}pace=(s-t)*7/KCAL_KG}
  if(goal==='gain')t=s+300;
  const ref=Math.min(p.weight,atBmi(25,p.height)),kd=(p.cond||[]).includes('kd'),protein=kd?null:Math.round(ref*(goal==='keep'?1:1.2)/5)*5;
  return{...g,bmi:b,goal,kcal:r10(t),spend:r10(s),pace,protein,proteinHigh:kd?null:Math.round(ref*1.6/5)*5,fat:kd?null:Math.round(t*.28/9/5)*5,carbs:kd?null:Math.round((t*.72-protein*4)/4/5)*5,weeks:goal==='lose'&&p.goalWeight&&pace>.02?Math.ceil((p.weight-p.goalWeight)/pace):null}}
// ---- days and weight trend. Days are 'YYYY-MM-DD' in local time.
export const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const num=d=>{const[y,m,x]=d.split('-').map(Number);return Math.round(Date.UTC(y,m-1,x)/864e5)};
export const shift=(d,n)=>new Date((num(d)+n)*864e5).toISOString().slice(0,10);
export function trend(ws){let t=null,l=null;return[...ws].sort((a,b)=>num(a.d)-num(b.d)).map(x=>{const n=num(x.d);t=t==null?x.kg:t+(x.kg-t)*(1-.8**Math.max(1,n-l));l=n;return{...x,t}})}
export function slope(ws,today,span=28){const a=ws.filter(x=>num(today)-num(x.d)<=span&&num(today)>=num(x.d));if(a.length<4)return null;const X=a.map(x=>num(x.d)),n=a.length,mx=X.reduce((s,x)=>s+x,0)/n,my=a.reduce((s,x)=>s+x.kg,0)/n,d=X.reduce((s,x)=>s+(x-mx)**2,0);if(Math.max(...X)-Math.min(...X)<13)return null;return X.reduce((s,x,i)=>s+(x-mx)*(a[i].kg-my),0)/d}
export const sum=(es,k='kcal')=>es.reduce((s,e)=>s+(e[k]||0)*e.q,0);
// What the body really uses, from two weeks or more of food and weight. Offered, never applied silently.
export function measure(p,days,ws,today){const k=slope(ws,today);if(k==null)return null;const t=[];for(let i=1;i<=28;i++){const e=days[shift(today,-i)]?.food;if(e&&e.length>=3&&sum(e)>=800)t.push(sum(e))}if(t.length<10)return null;
  const f=rest(p)*ACT.find(a=>a[0]===p.activity)[2],m=t.reduce((a,b)=>a+b,0)/t.length-k*KCAL_KG;return r10(Math.min(f*1.2,Math.max(f*.8,(f+m)/2)))}
export function warnings(p,ws,today){const k=slope(ws,today),o=[];if(k!=null&&-k*7>p.weight*.01)o.push('You are losing more than 1% of your weight a week. That is too fast: eat a little more. If you are not trying to lose weight, please see a doctor.');return o}
// ---- week of meals: [food, portions, smallest, largest, step]
const B=[[['idli',3,2,6,1],['sambar',1],['chutney',.5]],[['pesarattu',2,1,4,1],['tomatochutney',1]],[['oats',1],['banana',1]],[['dosa',2,1,4,1],['sambar',1]],[['adai',2,1,3,1],['curd',.5]],[['upma',1,.5,1.5,.5],['sambar',.5]],[['idli',3,2,6,1],['sambar',1],['tomatochutney',1]]];
const L=[['rice',1,.5,2.5,.5]],V=['poriyal','keerai','cabbage','aviyal','poriyal','keerai','cabbage'],S=[['sundal',.5],['guava',1],['buttermilk',1],['papaya',1],['peanuts',.5],['sprouts',.5],['orange',1]];
const P={veg:[['sprouts','moongdal'],['soya','dal'],['paneerplain','channa'],['sprouts','dal'],['soya','moongdal'],['paneerplain','dal'],['channa','moongdal']],egg:[['boiledegg','moongdal'],['eggcurry','dal'],['omelette','channa'],['boiledegg','dal'],['soya','eggcurry'],['boiledegg','moongdal'],['omelette','dal']],non:[['fishcurry','dal'],['chickencurry','moongdal'],['boiledegg','chickengrill'],['prawn','dal'],['chickengrill','channa'],['fishcurry','eggcurry'],['chickencurry','dal']]};
export function dayPlan(i,food,kcal,protein,pref){i=((i%7)+7)%7;const pr=P[pref][i],two=x=>x==='boiledegg'||x==='paneerplain'?[x,2,1,3,1]:[x,1,.5,2,.5];
  const m={Breakfast:B[i].map(x=>[...x]),Lunch:[...L.map(x=>[...x]),['rasam',1],[V[i],1],two(pr[0])],Snack:[[...S[i]]],Dinner:[['chapati',2,1,5,1],two(pr[1]),['salad',1]]};if(pref==='non'||pref==='egg')m.Lunch[1]=['sambar',1];if(i%2)m.Lunch.push(['curd',.5,0,1,.5]);
  for(const a of Object.values(m))for(const x of a)if(x.length===2)x.push(x[1]>=1?.5:0,x[1]>=1?1.5:1,.5);const all=Object.values(m).flat(),f=x=>food(x[0]),K=()=>all.reduce((s,x)=>s+f(x).kcal*x[1],0),R=()=>all.reduce((s,x)=>s+f(x).p*x[1],0),flex=all.filter(x=>x.length>2);
  for(let n=0;n<60;n++){const d=kcal-K();if(Math.abs(d)<50)break;const need=R()<protein;let best=null;for(const x of flex){const to=x[1]+Math.sign(d)*x[4];if(to<x[2]||to>x[3])continue;const nd=Math.abs(d-Math.sign(d)*x[4]*f(x).kcal);if(nd>=Math.abs(d))continue;const dens=f(x).p/f(x).kcal,pos=(x[1]-x[2])/(x[3]-x[2]||1);const sc=(d>0?(need?dens*14:dens*3)-pos:(need?-dens*14:-dens*6)+pos)-nd/2000;if(!best||sc>best.sc)best={sc,x,to}}if(!best)break;best.x[1]=best.to}
  return{meals:Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v.filter(x=>x[1]>0).map(x=>({id:x[0],q:x[1]}))])),kcal:Math.round(K()),p:Math.round(R())}}
// ---- exercise
export const MOVES={squat:['Chair squat','Sit back to a chair, touch it and stand up. Knees follow the toes.'],push:['Push-up on a wall or table','Body straight, lower the chest slowly. A lower table is harder, the floor hardest.'],row:['Bag row','Lean forward with a flat back, pull a loaded bag to your waist. Both sides.'],bridge:['Hip bridge','Lie on your back, knees bent, lift the hips and squeeze for one second.'],step:['Step-up','Step onto a firm stair and down again, holding a rail if you need it. Both legs.'],press:['Bottle press','Press two filled bottles from the shoulders to overhead.'],plank:['Plank','On elbows and knees, later on the toes. Keep breathing.'],calf:['Calf raise','Hold a wall, rise onto the toes, lower slowly.']};
export function exercise(p,week){const c=p.cond||[],soft=(!p.doctor&&(c.includes('ht')||c.includes('ot')))||c.includes('pg'),w=Math.min(12,Math.max(1,week)),walk=p.age<18?60:Math.min(45,({sit:15,light:20,mid:30,high:30})[p.activity]+Math.floor((w-1)/2)*5),sets=w<3?2:3,reps=8+((w-1)%4)*2,hold=15+w*5;
  if(soft)return{soft:true,walk:Math.min(walk,15),days:[]};const A=['squat','push','bridge','plank'],Z=['step','row','press','calf'],d=(n,m)=>({n,moves:m.map(x=>[x,x==='plank'?`${sets} × ${hold} seconds`:`${sets} × ${reps}`])});
  const D=[d('Strength A',A),null,d('Strength B',Z),null,w>4?d(w%2?'Strength A':'Strength B',w%2?A:Z):null,null,null];return{soft:false,walk,days:D.map((x,i)=>({strength:x,walk:i<5||i===5?walk:0}))}}
// ---- saved data
export const blank=()=>({v:1,profile:null,days:{},weights:[],waist:[],foods:[],start:null});
export function check(x){if(!x||x.v!==1||typeof x.days!=='object'||!Array.isArray(x.weights))throw Error('This is not a backup from this app.');const n=(v,a,b)=>{v=Number(v);if(!(v>=a&&v<=b))throw Error('A number in this backup is not possible.');return v},D=/^\d{4}-\d\d-\d\d$/,o=blank(),dd=d=>{if(!D.test(d))throw Error('A date in this backup is wrong.');return d};
  const food=e=>({n:String(e.n).slice(0,80),q:n(e.q,0,100),kcal:n(e.kcal,0,5000),p:n(e.p||0,0,500),c:n(e.c||0,0,900),f:n(e.f||0,0,500),...(e.t?{t:n(e.t,0,9e15)}:{}),...(e.id?{id:String(e.id).slice(0,40)}:{}),...(e.m?{m:String(e.m).slice(0,20)}:{}),...(e.por?{por:String(e.por).slice(0,40)}:{})});
  for(const[k,v]of Object.entries(x.days))o.days[dd(k)]={food:(v.food||[]).map(food),water:n(v.water||0,0,60),steps:n(v.steps||0,0,2e5),sleep:n(v.sleep||0,0,24),walk:!!v.walk,strength:!!v.strength,pelvic:n(v.pelvic||0,0,99),stretch:n(v.stretch||0,0,99)};
  o.weights=x.weights.map(w=>({d:dd(w.d),kg:n(w.kg,20,400)}));o.waist=(x.waist||[]).map(w=>({d:dd(w.d),cm:n(w.cm,30,250)}));o.foods=(x.foods||[]).map(f=>({...food({...f,q:1}),id:String(f.id).slice(0,40)}));o.start=x.start?dd(x.start):null;if(x.remind&&typeof x.remind==='object'){o.remind={};for(const k of['Breakfast','Lunch','Snack','Dinner','Weight'])o.remind[k]=/^([01]\d|2[0-3]):[0-5]\d$/.test(x.remind[k])?x.remind[k]:''}
  const p=x.profile;if(p)o.profile={age:n(p.age,10,110),sex:p.sex==='m'?'m':'f',height:n(p.height,100,250),weight:n(p.weight,20,400),goal:['lose','keep','gain'].includes(p.goal)?p.goal:'keep',goalWeight:p.goalWeight?n(p.goalWeight,20,400):null,pace:p.pace==='slow'?'slow':'mid',activity:ACT.some(a=>a[0]===p.activity)?p.activity:'sit',pref:['veg','egg','non'].includes(p.pref)?p.pref:'veg',cond:(p.cond||[]).filter(c=>COND.some(k=>k[0]===c)),doctor:!!p.doctor,men:!!p.men,measured:p.measured?n(p.measured,800,6000):null};return o}
