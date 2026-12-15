import { useEffect, useRef } from "react";

// Boot soundtrack only. The Command Center theme and voice announcements
// are managed separately so one audio stream cannot replace another.
export function useBootMusic(entered) {
 const intro=useRef(null);
 const introContext=useRef(null);
 const introBytes=useRef(null);
 const introGain=useRef(null);
 const introActive=useRef(false);
 useEffect(()=>{
   if(entered)return;
   // Preload the existing soundtrack while the opening animation plays.
   if(!introBytes.current)introBytes.current=fetch("/sounds/voice/Intro.mp3").then(r=>{if(!r.ok)throw Error("Intro unavailable");return r.arrayBuffer();}).catch(()=>null);
 },[entered]);
 const stopMusic=()=>{
   introActive.current=false;
   intro.current?.pause();
   if(introContext.current){const ctx=introContext.current,gain=introGain.current;introContext.current=null;introGain.current=null;if(gain&&ctx.state==="running"){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setValueAtTime(gain.gain.value,ctx.currentTime);gain.gain.linearRampToValueAtTime(0,ctx.currentTime+.14);setTimeout(()=>ctx.close().catch(()=>{}),160);}else ctx.close().catch(()=>{});}
 };
 const startMusic=()=>{
   if(introActive.current)return;
   introActive.current=true;
   const url="/sounds/voice/Intro.mp3";
   const fallback=()=>{
     if(!introActive.current)return;
     const audio=new Audio(url);audio.loop=true;audio.volume=.55;intro.current=audio;
     audio.play().catch(error=>console.error("Boot soundtrack playback failed",error));
   };
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context){fallback();return;}
   try{
     const ctx=new Context();introContext.current=ctx;
     ctx.resume().then(async()=>{
       let bytes=await introBytes.current;
       if(!bytes){const response=await fetch(url);if(!response.ok)throw Error("Intro audio unavailable");bytes=await response.arrayBuffer();}
       return ctx.decodeAudioData(bytes.slice(0));
     }).then(buffer=>{
       if(!introActive.current||introContext.current!==ctx)return;
       // Measured from the original 9.984s Intro.mp3: skip its quiet lead-in
       // and join two musically similar positions 8.76 seconds apart.
       const sr=buffer.sampleRate;
       const first=Math.round(.75*sr);
       const length=Math.round(8.76*sr);
       const fade=Math.round(.35*sr);
       if(first+length+fade>buffer.length)throw Error("Unexpected intro source length");
       const loop=ctx.createBuffer(buffer.numberOfChannels,length,sr);
       // Compute weights once, not for every channel/sample in the whole track.
       const incoming=new Float32Array(fade),outgoing=new Float32Array(fade);
       for(let i=0;i<fade;i++){const angle=i/Math.max(1,fade-1)*Math.PI/2;incoming[i]=Math.sin(angle);outgoing[i]=Math.cos(angle);}
       for(let ch=0;ch<buffer.numberOfChannels;ch++){
         const input=buffer.getChannelData(ch),output=loop.getChannelData(ch);
         output.set(input.subarray(first,first+length));
         for(let i=0;i<fade;i++)output[i]=input[first+length+i]*outgoing[i]+input[first+i]*incoming[i];
       }
       const source=ctx.createBufferSource();source.buffer=loop;source.loop=true;
       const gain=ctx.createGain();introGain.current=gain;
       gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(.55,ctx.currentTime+.12);
       source.connect(gain);gain.connect(ctx.destination);
       // Play the decoded loop continuously on the audio clock, independently of rendering.
       source.start(0,fade/sr);
     }).catch(error=>{console.warn("Gapless audio unavailable",error);fallback();});
   }catch{fallback();}
 };
 return { startMusic, stopMusic };
}
