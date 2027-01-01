/* هوية SOHAG — الوشوش وحالاتها
   الصور مأخوذة من المرجع المعتمد في docs/character-references (Bible + Index) ومقصوصة على الوش.
   الهيكل الثابت في كل وش: S و G في الدنين، و h هي المناخير.
   كل وش له وظيفة واحدة، والوش بيتستخدم كحالة. */
const SOHAG=(()=>{
const BASE="faces/";

/* الوشوش: الملف + الوظيفة. مفيش وش بيتكرر في وظيفتين. */
const FACES={
  guide:{file:"guide",name:"العمّ صاحب العمامة",job:"بيرد على أسئلة الناس — الوش الأساسي للعلامة"},
  craft:{file:"craft",name:"الست بالطرح",job:"الحرفيين والخدمات"},
  food:{file:"food",name:"البنت",job:"الأكل والمطاعم"},
  elder:{file:"elder",name:"العمّ الكبير",job:"المستشفيات والصيدليات"},
  grandma:{file:"grandma",name:"الست الكبيرة",job:"المستشفيات والصيدليات"}
};

/* الحالات: الوش بيقول إيه بيحصل، مش صورة ثابتة */
const STATES={
  idle:{file:"guide",label:"مستني"},
  think:{file:"guide-think",label:"بيدوّر"},
  found:{file:"guide-found",label:"لقى"},
  empty:{file:"guide-empty",label:"مفيش نتيجة"},
  error:{file:"guide-error",label:"حصلت مشكلة"}
};

const url=(f,s)=>BASE+f+(s?`-${s}`:"")+".png";

function face(id,state,size,cls){
  const f=(FACES[id]||FACES.guide).file;
  const st=state&&state!=="idle"&&STATES[state]?STATES[state].file:null;
  const file=st?`${f==="guide"?st:f}`:f; /* الحالات مرسومة للدليل بس لحد ما تيجي أوراق تعبيرات لباقي الوشوش */
  const s=size?` width="${size}" height="${size}"`:"";
  return `<img class="shg-face${cls?" "+cls:""}" src="${url(file)}" data-face="${id}" data-state="${state||"idle"}"${s} alt="${(FACES[id]||FACES.guide).name}" loading="lazy" decoding="async">`;
}

/* العلامة: وش واحد أساسي + الاسم بالحروف جنبه. الوش ما بيتهجاش الاسم. */
function mark(size){
  return `<span class="shg-mark">${face("guide","idle",size||32)}<b>SHG AI</b></span>`;
}

/* وظيفة الوش: بترجع الوش المخصص للنوع، أو الدليل لو النوع لسه من غير وش */
function forKind(kind){
  if(kind==="restaurants")return "food";
  if(kind==="health"||kind==="pharmacy")return "elder";
  if(kind==="services"||kind==="crafts"||kind==="other")return "craft";
  return "guide";
}

return {face,mark,forKind,faces:Object.keys(FACES),states:Object.keys(STATES),FACES,STATES};
})();
