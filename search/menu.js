// قائمة «SHG AI»
const menu=$("menu");
for(const a of menu.querySelectorAll("[data-wa]"))a.href="https://wa.me/"+WA+"?text="+encodeURIComponent(a.dataset.wa);
$("new").onclick=()=>location.reload();
for(const b of menu.querySelectorAll("[data-q]"))b.onclick=()=>{menu.open=false;run(b.dataset.q)};
// تقفل بالضغط برّه
document.addEventListener("click",e=>{if(!menu.contains(e.target))menu.open=false});
