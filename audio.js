// Unlock on a real input event. Wasm supplies the same embedded clips as native.
const clips = [];
let context, master, current, desired, muted = false, quiet = false;
function unlock() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
    clips.forEach(decode);
  }
  if (context.state === 'suspended') context.resume();
}
for (const event of ['pointerdown', 'keydown', 'touchend']) {
  window.addEventListener(event,unlock,{capture:true,passive:true});
}
async function decode(data,i) {
  try {
    clips[i]=await context.decodeAudioData(data);
    if(i===desired) updateTheme();
  } catch(e) {console.warn('Could not decode game audio',i,e);}
}
window.arena_load=(i,bytes)=>{
  clips[i]=bytes.slice().buffer;
  if(context) decode(clips[i],i);
};
function play(i,volume,rate,loop) {
  const node=context.createBufferSource(), gain=context.createGain();
  node.buffer=clips[i];
  node.playbackRate.value=rate;
  node.loop=loop;
  gain.gain.value=volume;
  node.connect(gain).connect(master);
  node.start();
  return {node,gain:gain.gain,i};
}
function updateTheme(){
  if(!context)return;
  master.gain.setTargetAtTime(muted?0:1,context.currentTime,.015);
  if (!(clips[desired] instanceof AudioBuffer))return;
  if (current?.i!==desired){
    if(current){
      current.gain.setTargetAtTime(0,context.currentTime,.07);
      current.node.stop(context.currentTime+.4);
    }
    current=play(desired,0,1,true);
  }
  current.gain.setTargetAtTime(quiet ? .085 : .28,context.currentTime,.09);
}
window.arena_state=(track,mute,paused)=>{
  desired=track;muted=mute;quiet=paused;
  updateTheme();
};
window.arena_fx=(i,gain,rate)=>{
  if(context && !muted && clips[i] instanceof AudioBuffer)play(i,gain,rate,false);
};
