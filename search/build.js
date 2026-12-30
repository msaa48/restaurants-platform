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
 out.push({t,n:d.name,k:d.kind||"",a:d.address||"",p:d.phone||"",w:d.whatsapp||"",h:d.hours||"",v:d.delivery||"",x:[d.about,info].join(" ").slice(0,300),i:items,u:`https://msaa48.github.io/demos/${t}/${s}/`})}
fs.writeFileSync(__dirname+"/index.json",JSON.stringify(out.map(({p,w,u,...o})=>o)));
const c={};out.forEach(o=>c[o.t]=(c[o.t]||0)+1);console.log(c,out.reduce((a,o)=>a+o.i.length,0),"items",out.filter(o=>o.a).length,"with address",out.filter(o=>o.p).length,"with phone");
console.log(out.slice(0,3).map(o=>[o.n,o.k,o.a,o.h,o.v,o.i[0]]))
