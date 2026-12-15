export function islandAudio() {
  let ctx: AudioContext | undefined, main: GainNode | undefined;
  let wind: GainNode | undefined, air: BiquadFilterNode | undefined;
  let enabled=false, muted=false;
  function start() {
    ctx=new AudioContext();
    main=ctx.createGain();
    main.gain.value=.6;
    main.connect(ctx.destination);
    const buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
    const noise=buffer.getChannelData(0);
    for (let i=0;i<noise.length;i++) noise[i]=Math.random()*2-1;
    const source=ctx.createBufferSource();
    source.buffer=buffer;
    source.loop=true;
    wind=ctx.createGain();
    wind.gain.value=0;
    air=ctx.createBiquadFilter();
    air.type='lowpass';
    air.Q.value=.5;
    source.connect(air).connect(wind).connect(main);
    source.start();
  }
  function note(hz: number, to: number, duration: number, volume: number, delay=0, type: OscillatorType='sine') {
    if (!ctx || !main || !enabled || muted) return;
    const at=ctx.currentTime+delay;
    const voice=ctx.createOscillator(), gain=ctx.createGain();
    voice.type=type;
    voice.frequency.setValueAtTime(hz,at);
    voice.frequency.exponentialRampToValueAtTime(to,at+duration);
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(volume,at+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    voice.connect(gain).connect(main);
    voice.start(at);
    voice.stop(at+duration+.01);
  }
  return {
    toggle() {
      try {
        if (!ctx) start();
        enabled=!enabled;
        main!.gain.value=enabled?.6:0;
        if (enabled) {
          void ctx!.resume().catch(()=>{});
          note(523,524,.32,.095); note(784,783,.42,.095,.088);
        } else void ctx!.suspend().catch(()=>{});
        return enabled;
      } catch { return false; }
    },
    pause(value: boolean) {
      muted=value;
      if (!ctx || !enabled) return;
      if (value) void ctx.suspend().catch(()=>{});
      else void ctx.resume().catch(()=>{});
    },
    step(wood: boolean, land=false) {
      const hz=(wood?298:139)*(1+Math.random()*.13);
      note(hz,hz*.48,wood?.14:.094,land?.19:.085,0,'triangle');
      if (land) note(180,59,.24,.15);
    },
    jump() { note(316,721,.21,.079); },
    beacon() {
      for (const [hz,delay] of [[392,.16],[587,.64],[784,1.18]]) {
        note(hz,hz*.998,1.64,.083,delay);
        note(hz*2.01,hz*2,.65,.023,delay);
      }
    },
    launch() { note(294,880,.68,.084); note(587,1174,.53,.054,.14); },
    wind(speed: number, lift: number) {
      if (!enabled || !ctx || !wind || !air) return;
      wind.gain.setTargetAtTime(lift*(.038+speed*.012),ctx.currentTime,.13);
      air.frequency.setTargetAtTime(324+speed*87,ctx.currentTime,.16);
    },
    chime(index: number, complete: boolean) {
      const root=[523,587,659,784][index%4];
      (complete?[392,523,659,784,988,1047,1568]:[root,root*1.5,root*2]).forEach((frequency,i)=>{
        note(frequency,frequency*.999,.76,.09,i*.112);
        note(frequency*2,frequency*2,.28,.022,i*.112);
      });
    },
    whistle(reply: boolean) {
      note(reply?1140:790,reply?810:1230,.17,.052);
      note(reply?850:1210,reply?1270:968,.23,.048,.148);
    },
    plank(index: number) {
      const hz=[330,392,440,523,587,659,784,880,1047][index];
      note(hz,hz,.71,.104);
      note(hz*2.005,hz*2,.22,.027,0,'triangle');
    },
    peep() { note(644,345,.125,.068,0,'triangle'); note(605,332,.145,.052,.155,'triangle'); },
    rustle() {
      for (let i=0;i<5;i++) note(255+i*67,167,.116,.04,.085*i,'triangle');
    },
    plop() { note(375,724,.135,.066); },
    shutter() { note(1024,145,.06,.073,0,'triangle'); note(524,93,.07,.097,.065,'triangle'); },
    dispose() { if (ctx) void ctx.close().catch(()=>{}); },
  };
}
