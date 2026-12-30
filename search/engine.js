// المحرك: الـAI بيشوف السؤال بس، والبحث كله هنا
const AI="https://vwscbifnzrntkmkzsnco.supabase.co/functions/v1/shg-parse",$=i=>document.getElementById(i);
const N=s=>String(s||"").replace(/[\u064B-\u0652ـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).toLowerCase();
const SYN=[["فراخ","دجاج","فرخه"],["لحمه","لحوم","كباب","كفته"],["سمك","اسماك","سي فود","جمبري"],["حلويات","احلي","مسكر","مسكره","مسكرات","تحليه","جاتوه","تورت","كنافه","بسبوسه","رز بلبن","ارز بلبن","وافل","ايس كريم","قشطوطه"],["ساندوتش","سندوتش"],["فول","طعميه","فلافل"],["انجليزي","english","لغات"],["المانيه","الماني","deutsch"],["برمجه","كمبيوتر"],["شقه","شقق","عقار","كمبوند","فيلا"]].map(g=>g.map(N));
const TYPE={restaurants:/مطعم|مطاعم|اكل|وجبه|اكله|جعان|غدا|عشا|فطار/,education:/سنتر|سناتر|مركز|كورس|درس|دروس|تعليم|اكاديمي/,realestate:/عقار|شقه|شقق|فيلا|كمبوند/};
const AREAS=["الزهراء","الثقافة","الجمهورية","سوهاج الجديدة","الشرق","أخميم","النيل","المحطة","الكوامل","التحرير","أسيوط","العارف","الجلاء","الكورنيش"];
const STOP=new Set("بعد قبل غدا الغدا عشا العشا نفسي ابغي محتاج حاجات عايز عاوز عايزه فين في من على علي حد تحت اقل ارخص حاجه حلو كويس احسن سوهاج جنيه ج ممكن لو سمحت اكل مطعم مطاعم سنتر مركز كورس دروس بكام عندك فيه او و مع ب طب قارن الاول التاني بالتاني".split(" "));
let DB=[],ctx={words:[]},last=[];
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
function parse(q){const s=N(q),m=s.match(/(\d+)/),area=AREAS.find(a=>s.includes(N(a)));
 const type=Object.keys(TYPE).find(k=>TYPE[k].test(s));
 const words=s.replace(area?N(area):"\0","").split(/[^\p{L}a-z]+/u).filter(w=>w.length>1&&!STOP.has(w)&&!(type&&TYPE[type].test(w)&&type!="realestate")).map(w=>w.replace(/^(وال|بال|ال)/,""));
 return{type,area,max:m?+m[1]:0,cheap:/ارخص|رخيص/.test(s),compare:/قارن|مقارنه|الفرق/.test(s),words}}
async function ai(q){try{const r=await fetch(AI,{method:"POST",body:JSON.stringify({q}),signal:AbortSignal.timeout(9000)});const j=await r.json();return j.ok?j.f:null}catch{return null}}
const has=(t,w)=>(SYN.find(g=>g.includes(w))||[w]).some(x=>t.includes(x));
function search(f,any){const res=[];for(const o of DB){
 if(f.type&&o.t!=f.type)continue;if(f.area&&!N(o.a).includes(N(f.area)))continue;
 let sc=0,hit=[],all=true;
 for(const w of f.words){const items=o.i.filter(i=>has(N(i[0]+" "+i[2]),w)),head=has(N(o.n+" "+o.k),w),body=has(N(o.x),w);
  if(!items.length&&!head&&!body){if(any)continue;all=false;break}sc+=(head?6:0)+(items.length?3:0)+(body?1:0);hit.push(...items)}
 if(!all||any&&!sc)continue;hit=[...new Set(hit.length?hit:o.i)];
 if(f.max){hit=hit.filter(i=>i[1]&&i[1]<=f.max);if(!hit.length)continue}
 if(f.cheap){hit=hit.filter(i=>i[1]).sort((a,b)=>a[1]-b[1]);if(!hit.length)continue}
 res.push({o,hit,sc:sc+(o.a?1:0)+(o.h?1:0),min:Math.min(...hit.map(i=>i[1]||1e9))})}
 if(!res.length&&!any&&f.words.length>1)return search(f,true);
 return res.sort((a,b)=>f.cheap?a.min-b.min:b.sc-a.sc)}
function card({o,hit}){const a=el("article");a.append(el("h2",o.n),el("small",o.a||"العنوان لسه مش متسجل"));if(o.h)a.append(el("small",o.h));
 const u=el("ul");for(const i of hit.slice(0,3)){const l=el("li");l.append(el("span",i[0]),el("u"));if(i[1])l.append(el("b",i[1]+" ج"));u.append(l)}a.append(u);
 const d=el("div",null,"act"),link=(t,h,c)=>{const x=el("a",t,"b "+(c||""));x.href=h;d.append(x)};
 if(o.p)link("اتصل","tel:"+o.p);if(o.w)link("واتساب","https://wa.me/"+o.w.replace(/\D/g,""),"g");link("الصفحة كاملة",o.u,"g");a.append(d);return a}
function compare(){const[a,b]=last,t=el("table"),row=(k,f)=>{const r=el("tr");r.append(el("th",k),el("td",f(a)),el("td",f(b)));t.append(r)};
 row("المكان",x=>x.o.n);row("العنوان",x=>x.o.a||"—");row("أقل سعر",x=>x.min<1e9?x.min+" ج":"—");row("المواعيد",x=>x.o.h||"—");row("التوصيل",x=>x.o.v||"—");return t}
async function run(q){if(!q.trim())return;const R=$("r"),local=parse(q);
 if(local.compare){R.replaceChildren(last.length>1?compare():"");$("say").textContent=last.length>1?"دي الفروق بين أول نتيجتين.":"دوّر الأول، وبعدين قولّي قارن.";return}
 $("say").textContent="بدوّر…";const g=await ai(q);let f=local;
 if(g)f={...local,type:g.type||local.type,area:local.area,max:+g.max||local.max,words:(g.words||[]).map(w=>N(w).replace(/^ال/,"")).filter(w=>!STOP.has(w))};
 // متابعة: «طب أرخص» تكمّل على البحث اللي فات
 if(!f.words.length&&!f.type&&(f.cheap||f.max||f.area))f={...ctx,cheap:f.cheap||ctx.cheap,max:f.max||ctx.max,area:f.area||ctx.area};
 let res=search(f,g&&g.alt);if(!res.length&&g){res=search(local);f=local}ctx=f;last=res.slice(0,8);
 $("say").textContent=res.length?`لقيت ${res.length} مكان${f.area?" في "+f.area:""}${res.length>8?"، ودول أنسب 8":""}.`:"لسه معندناش ده. جرّب كلمة أبسط أو من غير المنطقة.";
 $("say").textContent+=g?" (فهم السؤال: AI)":" (فهم السؤال: محرك محلي)";
 R.replaceChildren(...last.map(card))}
$("f").onsubmit=e=>{e.preventDefault();run($("q").value)};
for(const t of["كشري","فراخ تحت 150","أرخص بيتزا","كورس انجليزي","عقارات"]){const b=el("button",t);b.onclick=()=>{$("q").value=t;run(t)};$("c").append(b)}
fetch("index.json").then(r=>r.json()).then(d=>{DB=d;$("say").textContent=`${d.length} مكان في الدليل دلوقتي.`});
