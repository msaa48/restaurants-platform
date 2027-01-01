// المحرك: الـAI بيشوف السؤال بس، والبحث كله هنا
const AI="https://vwscbifnzrntkmkzsnco.supabase.co/functions/v1/shg-parse-test",PLACES="https://vwscbifnzrntkmkzsnco.supabase.co/functions/v1/shg-places",$=i=>document.getElementById(i);
// أنشطة الناس: بتظهر بتنبيه لحد ما تتأكد
const ADD="https://vwscbifnzrntkmkzsnco.supabase.co/functions/v1/shg-add";
async function added(){try{const r=await fetch(ADD,{method:"POST",body:JSON.stringify({action:"list"}),signal:AbortSignal.timeout(6000)}),j=await r.json();
 return j.rows.map(r=>({t:r.type,c:r.city,n:r.name,k:r.kind,a:r.address,h:"",v:"",x:"",nv:!r.verified,i:r.items.split("\n").map(s=>s.trim()).filter(Boolean).map(s=>[s,0,""])}))}catch{return[]}}
// نشاط من النوع «other» من إضافات الناس
function others(need){const w=N(need).split(" ").map(x=>x.replace(/^ال/,"")).filter(x=>x.length>2&&!["دكتور","محل","مركز"].includes(x));
 return DB.filter(o=>o.t=="other"&&w.some(x=>has(N(o.n+" "+o.k+" "+o.i.map(i=>i[0]).join(" ")),x))).sort((a,b)=>!!a.nv-!!b.nv).slice(0,4)}
const N=s=>String(s||"").replace(/[\u064B-\u0652ـ]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").replace(/[٠-٩]/g,d=>d.charCodeAt(0)-1632).toLowerCase();
const SYN=[["فراخ","دجاج","فرخه"],["لحمه","لحوم","كباب","كفته"],["سمك","اسماك","سي فود","جمبري"],["حلويات","احلي","مسكر","مسكره","مسكرات","تحليه","جاتوه","تورت","كنافه","بسبوسه","رز بلبن","ارز بلبن","وافل","ايس كريم","قشطوطه","وافلز"],["ساندوتش","سندوتش"],["رز","ارز"],["فول","طعميه","فلافل"],["انجليزي","english","لغات"],["المانيه","الماني","deutsch"],["برمجه","كمبيوتر"],["شقه","شقق","عقار","كمبوند","فيلا"]].map(g=>g.map(N));
const TYPE={restaurants:/مطعم|مطاعم|اكل|وجبه|اكله|جعان|جوعان|طبخ|غدا|عشا|فطار/,education:/سنتر|سناتر|مركز|كورس|درس|دروس|تعليم|اكاديمي/,realestate:/عقار|شقه|شقق|فيلا|كمبوند/};
const AREAS=["الزهراء","الثقافة","الجمهورية","سوهاج الجديدة","الشرق","أخميم","النيل","المحطة","الكوامل","التحرير","أسيوط","العارف","الجلاء","الكورنيش"];
const STOP=new Set("بعد قبل غدا الغدا عشا العشا نفسي ابغي محتاج حاجات عايز عاوز عايزه فين في من على علي حد تحت اقل ارخص حاجه حلو كويس احسن سوهاج جنيه ج ممكن لو سمحت اكل مطعم مطاعم سنتر مركز كورس دروس بكام عندك فيه او و عاوزه اطلب اطلبلي هات عندكم مع ب طب قارن الاول التاني بالتاني".split(" "));
// المدينة الحالية: البيانات كلها محفوظة، والمعروض مدينة التطبيق بس
const CITY="سوهاج";
let DB=[],ctx={words:[]},last=[];
const el=(t,x,c)=>{const e=document.createElement(t);if(x!=null)e.textContent=x;if(c)e.className=c;return e};
// كلمات الطلب العامة مش كلمات بحث (ومعاها واو العطف)
const clean=(ws,type)=>ws.filter(w=>!STOP.has(w)&&!STOP.has(w.replace(/^و/,""))&&!(type&&type!="realestate"&&TYPE[type].test(w)));
function parse(q){const s=N(q),m=s.match(/(\d+)/),area=AREAS.find(a=>s.includes(N(a)));
 const type=Object.keys(TYPE).find(k=>TYPE[k].test(s));
 const words=clean(s.replace(area?N(area):"\0","").split(/[^\p{L}a-z]+/u).filter(w=>w.length>1),type).map(w=>w.replace(/^(وال|بال|ال)/,""));
 return{type,area,max:m?+m[1]:0,cheap:/ارخص|رخيص/.test(s),compare:/قارن|مقارنه|الفرق/.test(s),words}}
async function ai(q,extra){try{const r=await fetch(AI,{method:"POST",body:JSON.stringify({q,...extra}),signal:AbortSignal.timeout(9000)});const j=await r.json();return j.ok?j.f:null}catch{return null}}
// مطابقة بالكلمة مش بالحروف: «لبس» ما تطلعش من «البسلة»
const word=x=>new RegExp("(?<!\\p{L})و?(?:لل|ل|[بفك]?(?:ال)?)"+x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"(?:ه|ات|يات|ين|يه|ي|ا)?(?!\\p{L})","u");
const has=(t,w)=>(SYN.find(g=>g.includes(w))||[w]).some(x=>word(x).test(t));
function search(f,any){const res=[];for(const o of DB){
 if(f.type&&o.t!=f.type)continue;if(f.area&&!N(o.a).includes(N(f.area)))continue;
 let sc=0,hit=[],all=true;
 for(const w of f.words){const items=o.i.filter(i=>has(N(i[0]+" "+i[2]),w)),head=has(N(o.n+" "+o.k),w),body=has(N(o.x),w);
  if(!items.length&&!head&&!body){if(any)continue;all=false;break}sc+=(head?6:0)+(items.length?3:0)+(body?1:0);hit.push(...items)}
 if(!all||any&&!sc)continue;hit=[...new Set(hit.length?hit:o.i)];
 if(f.max){hit=hit.filter(i=>i[1]&&i[1]<=f.max);if(!hit.length)continue}
 if(f.cheap){hit=hit.filter(i=>i[1]).sort((a,b)=>a[1]-b[1]);if(!hit.length)continue}
 res.push({o,hit,sc:sc+(o.a?1:0)+(o.h?1:0)-(o.nv?2:0),min:Math.min(...hit.map(i=>i[1]||1e9))})}
 if(!res.length&&!any&&f.words.length>1)return Object.assign(search(f,true),{loose:true});
 return res.sort((a,b)=>f.cheap?a.min-b.min:b.sc-a.sc)}
// رقم واتساب الشركة بصيغة 20XXXXXXXXXX
const WA="201024976797";
// شخصية الدليل (من تصميمنا) وعبارات الانتظار
const FACE='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="15" fill="#c68a5c"/><path d="M8 19Q9 4 24 4T40 19Q24 11 8 19Z" fill="#f4f1e8" stroke="#b9b4a5"/><g class="eye" fill="#1c1c1c"><circle cx="18" cy="25" r="2"/><circle cx="30" cy="25" r="2"/></g><path d="M14 32q5-4 10 0q5-4 10 0q-5 6-10 2q-5 4-10-2Z" fill="#2b1d16"/></svg>';
const WAIT=["ثانية يا أبو عمو…","بقلّب في سوهاج حتة حتة…","بسأل عمك اللي عارف كل حاجة…","حاضر من عينيا…","استنى، الشاي على النار…","بلف على الشوارع…"];
// القاعدة: المطعم يعرض أرخص وجباته وساندوتشاته، من غير إضافات ومشروبات وصواني
const SIDE=/زياده|حشو|حواف|فرايز|فريت|^بطاطس(?! كريب)|^(ارز|رز) (?!بلبن)/;
const MEAL=/رغيف|وجب|ساندوتش|سندوتش|ساندويتش|سندويتش|برجر|برغر|شاورما|كريب|بيتزا|فطيره|حواوشي|كشري|(ربع|نص) (فرخه|فراخ|دجاج|كفته)/;
const EXTRA=/^(اضاف|اكسترا|زياده|صوص|كومبو)|\|.*(اضاف|صوص|مشروب|عصير|عصاير|مقبلات|سلطات)/,BIG=/صنيه|صينيه|صواني|عيله|عائلي|لمه/;
function cheapest(items,words){const by=a=>[...a].sort((x,y)=>(x[1]||1e9)-(y[1]||1e9)),key=i=>N(i[0])+"|"+N(i[2]);
 if(words.some(w=>BIG.test(w)))return by(items);
 const ok=items.filter(i=>!EXTRA.test(key(i))&&!SIDE.test(N(i[0]))&&!BIG.test(key(i))),meals=ok.filter(i=>MEAL.test(key(i)));
 return by(meals.length?meals:ok.length?ok:items)}
function card({o,hit}){if(o.t=="restaurants")hit=cheapest(hit,ctx.words||[]);const a=el("div",null,"place"),br=(o.a||"").split("|");
 a.append(el("h2",o.n),el("small",br[0].replace("الفرع الرئيسي:","").trim()+(br.length>1?" · وفروع تانية":"")||"العنوان لسه مش متسجل"));
 if(o.nv){const r=el("a","بلّغ");r.href="https://wa.me/"+WA+"?text="+encodeURIComponent("بلاغ عن نشاط في SHG AI: "+o.n);r.target="_blank";const n=el("small","⚠️ لسه ما اتأكدناش من النشاط ده · ","warn");n.append(r);a.append(n)}
 if(hit.length){const u=el("ul");for(const i of hit.slice(0,3)){const l=el("li");l.append(el("span",i[0]));if(i[1])l.append(el("b",i[1]+" ج"));u.append(l)}a.append(u)}
 const b=el(WA?"a":"button","اطلب عن طريقنا","order");
 if(WA){b.href="https://wa.me/"+WA+"?text="+encodeURIComponent("طلب من SHG AI — عايز أطلب من "+o.n);b.target="_blank"}else b.onclick=()=>b.textContent="الطلب هيتفعّل قريب";
 a.append(b);return a}
// نشاط مش في الداتا المحلية: نسأل اللوحة، والطلب بيتسجل هناك
async function places(need){try{const r=await fetch(PLACES,{method:"POST",body:JSON.stringify({need}),signal:AbortSignal.timeout(9000)}),j=await r.json();return j.ok&&Array.isArray(j.places)?j.places:null}catch{return null}}
function place(p){const a=el("div",null,"place");a.append(el("h2",p.name+(p.featured?" · مميز":"")),el("small",[p.area,p.address,p.hours].filter(Boolean).join(" — ")));
 if(p.items.length){const u=el("ul");for(const i of p.items){const l=el("li");l.append(el("span",i));u.append(l)}a.append(u)}
 if(p.offers)a.append(el("small",p.offers));
 const b=el("a","اطلب عن طريقنا","order");b.href="https://wa.me/"+WA+"?text="+encodeURIComponent("طلب من SHG AI — عايز "+p.name);b.target="_blank";a.append(b);return a}
// «عاوز أضيف سباك» طلب إضافة مش بحث
const ADDQ=/(?:^|\s)(?:ا[ضظ]يف|اسجل)(?:\s|$)|^(?:ضيف|سجل)(?:\s|$)/;
function addLink(kind,text){const a=el("a",text,"order soft");a.href="add.html"+(kind?"?kind="+encodeURIComponent(kind):"");return a}
function compare(){const d=el("div");for(const x of last.slice(0,2))d.append(card(x));return d}
let busy=false;const said=[];
// المقدمة: ترحيب، وبعدين مناغشة، وبعدين شاعر، وبعدين حكيم. تلف طول ما هو مستني
const HELLO=["عايز إيه من سوهاج؟","أنا مستنيك أهه… قول ومتتكسفش","مالك ساكت إكده يا واد عمي؟","اكتب يا بوي، هو أني هعضّك؟","جعان ولا عيّان ولا بتدوّر على درس؟ انطق","والنبي لتقول، ده أني قاعدلك من صباحية ربنا","إنت مكسوف مني؟ ده أني قُلّة، مش حماتك","طب اشرب بُق ميّه وفكّر على مهلك",
"طيب اسمع مني بيتين على ما تفتكر…","يا قاعد ساكت ولا سائل\nالقُلّة ملّت من السكات\nقول اللي في بالك يا عاقل\nده العمر ساعات ورا ساعات","يا نيل يا جاري على سوهاج\nسلّم على أهل البلد\nواللي في قلبه سؤال محتاج\nيسأل، ما يتكسفش من حد",
"ومن حِكَم جدودنا…","اللي يسأل ما يتوهش","الصبر مفتاح الفرج… بس إنت زوّدتها","في التأني السلامة، بس مش للدرجة دي يا بوي","اللي ما يقولش آه، ما حدش يقول له سلامتك","على قد لحافك مد رجليك… وقول ميزانيتك وأني أظبطك",
"خلاص يا سيدي، أني قاعد. وقت ما تعوزني اكتب"];
let h=0,timer2;
// شكل القلة حسب الكلام
const shape=t=>/بيتين|\n/.test(t)?"rab":/حِكَم|اللي |الصبر|التأني|لحافك/.test(t)?"wise":/اشرب|شاي/.test(t)?"tea":"";
function morph(k){const v=$("qulla");if((v.dataset.s||"")==k)return;v.dataset.s=k;const g=v.querySelector(".s-q").parentNode;g.animate([{transform:"scale(.3) rotate(-25deg)"},{transform:"scale(1.15)"},{transform:"none"}],500)}
// الكلام بيظهر كلمة كلمة (مش حرف حرف عشان العربي ما يتقطعش)
function show(t){const l=$("line"),rows=t.split("\n");let n=0;l.textContent="";l.className=rows.length>1?"poem":"";
 for(const r of rows){const s=el("span");for(const w of r.split(" ")){const b=el("b",w);b.style.animationDelay=n++*.09+"s";s.append(b," ")}l.append(s)}}
function say(t,wait){$("line").classList.add("out");timer2=setTimeout(()=>{show(t);morph(shape(t));timer2=setTimeout(hello,wait)},350)}
function hello(){if($("hello").hidden)return;
 if($("q").value||document.hidden){timer2=setTimeout(hello,1500);return}
 const t=HELLO[h];h++;if(h==HELLO.length){h=2;$("hush").hidden=false}
 say(t,h==1?2000:t.includes("\n")?7000:3800)}
// «اسكت»: ينام لحد ما المقطع يخلص ويرجع يناغشه. لو المقطع اتوقف، يصحى بعد 20 ثانية
const BACK=["خلصت سكات؟ أني ما أقدرش أقعد ساكت أكتر من إكده","وحشتك صح؟ قول ما تتكسفش","أني صحيت يا بوي… ها، لقيت الكلام؟","سكتّ أهه زي ما قلت، وإنت برضك ما نطقتش!"];
$("hush").onclick=()=>{clearTimeout(timer2);$("hush").hidden=true;show("طيب يا سيدي… سكتّ");morph("sleep");$("mute").hidden=!playTune();
 timer2=setTimeout(wake,120000)};
function wake(){clearTimeout(timer2);quiet();$("hush").hidden=false;say(BACK[Math.random()*BACK.length|0],4500)}
tune.onended=wake;
function cut(){if($("mute").hidden)return;quiet();clearTimeout(timer2);timer2=setTimeout(wake,20000)}
// النغمة تقف بزرارها، ومع الكتابة، ولما الصفحة تستخبى
function quiet(){stopTune();$("mute").hidden=true}
$("mute").onclick=cut;$("q").addEventListener("input",cut);document.addEventListener("visibilitychange",()=>{if(document.hidden)cut()});
// موجات هادية وهي نايمة: أعلى في النص وأهدى في الأطراف
for(let i=0;i<31;i++){const b=el("i");b.style.setProperty("--h",(.2+.8*Math.sin(Math.PI*(i+1)/32)*(.65+.35*Math.sin(i*.9))).toFixed(2));b.style.animationDelay=-(i*.17)+"s";$("waves").append(b)}
timer2=setTimeout(hello,900);
async function run(q){q=q.trim();if(!q||busy||!DB.length)return;busy=true;quiet();$("hello").hidden=$("chips").hidden=true;$("q").value="";
 const C=$("chat"),me=el("p",q,"me"),w=el("div",null,"wait"),t=el("span");w.innerHTML=FACE;w.append(t);C.append(me,w);me.scrollIntoView({behavior:"smooth"});
 let n=Math.random()*WAIT.length|0;const tick=()=>t.textContent=WAIT[n++%WAIT.length];tick();const timer=setInterval(tick,1300);
 const out=el("div");
 try{const local=parse(q),slow=new Promise(r=>setTimeout(r,900));
  const s=N(q);
  if(ADDQ.test(s)){await slow;const kind=s.split(ADDQ).pop().trim().slice(0,40);out.append(el("p","ماشي يا غالي، ضيفه من هنا:"),addLink(kind,"أضف نشاط"))}
  else if(local.compare){await slow;out.append(el("p",last.length>1?"دول أول اتنين جنب بعض:":"دوّر الأول، وبعدين قولّي قارن."));if(last.length>1)out.append(compare())}
  else{let g=await ai(q,{ctx:{type:ctx.type,words:ctx.words,area:ctx.area,max:ctx.max},history:said.slice(-4)});await slow;said.push(q);
   // اللي طالب أكل أو درس أو شقة ياخد نتايج، حتى لو الـAI حسبها دردشة
   if(g?.action=="chat"&&local.type)g=null;
   if(/طبخ/.test(N(q)))out.append(el("p","أني ما بطبخش يا غالي، بس أعرف مين يطبخلك."));
   if(g?.action=="chat")out.append(el("p",g.reply||"قول يا كبير، عايز إيه؟"));
   else if(g?.action=="pick")out.append(last[g.n-1]?card(last[g.n-1]):el("p","أنهي واحد تقصد؟"));
   else if(g?.action=="compare")out.append(last.length>1?compare():el("p","دوّر الأول، وبعدين أقارنلك."));
   else if(g?.type=="other"&&g.need){const found=await places(g.need),mine=others(g.need);
    if(found?.length||mine.length)out.append(el("p",g.reply||"دول اللي عندنا:"),...(found||[]).map(place),...mine.map(o=>card({o,hit:o.i})));
    else out.append(el("p",found?"سلامتك يا غالي… لسه معنديش "+g.need+" متسجل، وسجّلت طلبك.":"ماعرفتش أدوّر دلوقتي، جرّب كمان شوية."),addLink(g.need,"تعرف "+g.need+"؟ ضيفه"));ctx={words:[]};last=[]}
   else{let f=local;
    if(g)f={type:g.type||local.type,max:g.max,cheap:g.cheap||local.cheap,area:AREAS.find(x=>g.area&&N(g.area).includes(N(x)))||local.area,words:clean(g.words.map(x=>N(x).replace(/^ال/,"")),g.type||local.type)};
    else if(!f.words.length&&!f.type&&(f.cheap||f.max||f.area))f={...ctx,cheap:f.cheap||ctx.cheap,max:f.max||ctx.max,area:f.area||ctx.area};
    let res=search(f,g&&g.alt);if(!res.length&&g){res=search(local);f=local}ctx=f;last=res.slice(0,4);
    if(res.length)out.append(el("p",res.loose?"مالقتش طلبك بالظبط، دي أقرب حاجة:":g?.reply||"دول أنسب حاجة لقيتها:"),...last.map(card));
    // مفيش نتيجة: نسأل اللوحة، وهي بتسجل الطلب
    else{const found=f.words.length?await places(f.words.join(" ")):null;
     if(found?.length)out.append(el("p","دول اللي عندنا:"),...found.map(place));
     else if(found===null)out.append(el("p","مش قادر أوصل لقاعدة بيانات الأنشطة دلوقتي. جرّب تاني بعد شوية."));else out.append(el("p","ملقتش نتيجة مسجلة للطلب ده. ممكن تضيف النشاط لو تعرفه."),addLink(f.words.join(" "),"أضف نشاط"))}}}
 }finally{clearInterval(timer);w.replaceWith(out);busy=false}}
for(const b of $("chips").children)b.onclick=()=>run(b.textContent);
$("f").onsubmit=e=>{e.preventDefault();run($("q").value)};
const here=d=>d.filter(o=>(o.c||"سوهاج")==CITY);
fetch("index.json?v=2").then(r=>r.json()).then(d=>{DB=here(d);added().then(x=>DB=DB.concat(here(x)))});
