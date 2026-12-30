// نغمة هادية متولّدة بالكود: أرضية ربابة وفوقها ناي، مقام بياتي. مفيش تسجيلات
let AC,out,tuneT;
const SCALE=[293.66,320.24,349.23,392,440,466.16,523.25,587.33];
function voice(f,type,at,dur,vol,cut,vib){const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter();
 o.type=type;o.frequency.value=f;l.type="lowpass";l.frequency.value=cut;
 if(vib){const v=AC.createOscillator(),d=AC.createGain();v.frequency.value=5;d.gain.value=f*.008;v.connect(d).connect(o.frequency);v.start(at);v.stop(at+dur)}
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+dur*.3);g.gain.linearRampToValueAtTime(0,at+dur);
 o.connect(l).connect(g).connect(out);o.start(at);o.stop(at+dur)}
function breath(at,dur){const b=AC.createBuffer(1,AC.sampleRate*dur,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type="bandpass";f.frequency.value=1800;
 g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.008,at+dur*.3);g.gain.linearRampToValueAtTime(0,at+dur);s.connect(f).connect(g).connect(out);s.start(at)}
function playTune(){stopTune();try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();AC.resume()}catch{return false}
 out=AC.createGain();out.gain.value=.7;out.connect(AC.destination);let n=3;
 (function phrase(){let at=AC.currentTime+.1;voice(SCALE[0]/2,"sawtooth",at,7,.05,600);voice(SCALE[4]/2,"sawtooth",at,7,.025,600);
  for(let i=0;i<4;i++){n=Math.max(0,Math.min(7,n+[-2,-1,-1,1,1,2][Math.random()*6|0]));if(i==3)n=0;
   const d=i==3?2.4:1.1+Math.random()*.6;voice(SCALE[n],"triangle",at,d,.12,2200,true);breath(at,d);at+=d*.92}
  tuneT=setTimeout(phrase,6600)})();return true}
function stopTune(){clearTimeout(tuneT);if(!out)return;const o=out;out=null;o.gain.setTargetAtTime(0,AC.currentTime,.15);setTimeout(()=>o.disconnect(),800)}
