// يبني index.json من داتا ريبو الديموهات: node search/build.js <مسار demos>
const fs=require("fs"),path=require("path"),R=process.argv[2],out=[];
for(const t of ["restaurants","education","realestate"])for(const s of fs.readdirSync(path.join(R,t))){
 if(["demo","shared","core","server"].includes(s))continue;
 const j=path.join(R,t,s,"data.json"),c=path.join(R,t,s,"site.js");let d;
 try{d=fs.existsSync(j)?JSON.parse(fs.readFileSync(j)):new Function(fs.readFileSync(c,"utf8")+";return SITE")()}catch{continue}
 if(!d.name||d.sample||/^0100+$/.test(d.phone||""))continue;
 const items=t=="restaurants"?(d.sections||[]).flatMap(x=>x.items.map(i=>[i.name,+i.price||0,x.name])):
  t=="education"?(d.courses||[]).map(i=>[i.name||i.title||"",0,""]):(d.projects||[]).map(i=>[i.name,0,i.tagline||""]);
 const info=Array.isArray(d.info)?d.info.map(x=>Object.values(x).join(" ")).join(" "):"";
 out.push({t,c:d.city||(/الرياض/.test(d.address)?"الرياض":"سوهاج"),n:d.name,k:d.kind||"",a:d.address||"",p:d.phone||"",w:d.whatsapp||"",h:d.hours||"",v:d.delivery||"",x:[d.about,info].join(" ").slice(0,300),i:items,u:`https://msaa48.github.io/demos/${t}/${s}/`})}
// الطلب من خلالنا: مفيش أرقام ولا روابط محلات في الملف المنشور
const D="[0-9٠-٩]",P=`(?:(?:\\+?20|0|٠)[1١][0125٠١٢٥](?:[ -]?${D}){8}|(?:0|٠)(?:93|٩٣)[ -]?${D}{7})`,L=`${P}(?:\\s*[\\/—،,-]\\s*${P})*`;
const scrub=s=>String(s).replace(new RegExp(`\\s*\\(\\s*${L}\\s*\\)`,"g"),"").replace(new RegExp(`\\s*(?:للاستفسار:?|التليفون|تليفون|للتواصل:?|واتساب:?|—)?\\s*${L}`,"g"),"").replace(/\s*(?:فيسبوك )?(?:https?:\/\/)?(?:www\.)?facebook\.co\S*/g,"").trim();
for(const o of out)for(const k of ["a","v","x","h"])o[k]=scrub(o[k]);
fs.writeFileSync(__dirname+"/index.json",JSON.stringify(out.map(({p,w,u,...o})=>o)));
const c={};out.forEach(o=>c[o.t]=(c[o.t]||0)+1);console.log(c,out.reduce((a,o)=>a+o.i.length,0),"items",out.filter(o=>o.a).length,"with address",out.filter(o=>o.p).length,"with phone");
console.log(out.slice(0,3).map(o=>[o.n,o.k,o.a,o.h,o.v,o.i[0]]))
