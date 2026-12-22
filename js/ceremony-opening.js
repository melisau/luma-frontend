/* Invitation opening: one tap and the flap opens on its gold lining with the seal whole on it (a breaking
   seal read as a break-up), the card rises out of the envelope, two hands untie the bow and the doors open onto the cover photo. The envelope and the
   bow are pictures rendered for this project, in grey; the chosen colours are laid over them here. GSAP and ScrollTrigger are bundled locally. */
window.LumaCeremony={
  // The landing page shows the same opening in English; the invitation itself is Turkish.
  labels:{
    tr:{dialog:'Davetiyeyi aç',envelope:'Mühürlü zarf',cover:'Kurdeleli davetiye kapağı',forYou:'SİZİN İÇİN, SEVGİYLE',together:'BİRLİKTE KUTLAYALIM',heading:'Bir davetiniz var.',seal:'Mührü aç ve davetiyeyi görüntüle',bow:'Fiyongu çöz ve davetiyeyi aç',tapSeal:'Mühüre dokunun veya yukarı kaydırın',tapBow:'Fiyonka dokunun veya kaydırmaya devam edin',opening:'Davetiyeniz açılıyor…',fallbackName:'Birlikte güzel bir gün',dear:'Sevgili',locale:'tr-TR'},
    en:{dialog:'Open the invitation',envelope:'Sealed envelope',cover:'Ribbon-tied invitation cover',forYou:'WITH LOVE, FOR YOU',together:'LET’S CELEBRATE',heading:'You’re invited.',seal:'Break the seal and view the invitation',bow:'Untie the bow and open the invitation',tapSeal:'Tap the seal or swipe up',tapBow:'Tap the bow or keep swiping',opening:'Opening your invitation…',fallbackName:'A beautiful day together',dear:'Dear',locale:'en-GB'}
  },
  art:{
    FLAP:22,BOW:26,pictures:{},
    // Where the wax seal is on the flap in each rendered picture, until the flap turns its back to us.
    SEAL:[[0,1,1],[.2,.98,1.02],[.8,.97,1.03],[1.9,.96,1.04],[3.5,.94,1.05],[5.6,.91,1.06],[8.2,.87,1.08],[11.3,.82,1.09],[15.1,.76,1.1],[19.3,.68,1.11],[24,.58,1.11],[29.2,.46,1.12],[34.7,.31,1.12],[40.4,.15,1.12]],
    picture(name){
      if(!this.pictures[name]){this.pictures[name]=new Image();this.pictures[name].src=`/assets/images/opening/letter/${name}.webp`}
      return this.pictures[name];
    },
    name(kind,i){return `${kind}-${String(i).padStart(2,'0')}`},
    load(){
      for(let i=0;i<this.FLAP;i++){this.picture(this.name('flap',i));if(i>1)this.picture(this.name('lining',i))}
      this.picture('front');this.picture('band');
      for(let i=0;i<this.BOW;i++)this.picture(this.name('bow',i));
    },
    ready(image){return Boolean(image?.complete&&image.naturalWidth)},
    // Shading darkens the paper and the satin, so the tint is brighter than the picked colour, as far as it
    // goes without losing its hue.
    tint(color,gain){
      const hex=/^#[0-9a-f]{6}$/i.test(color||'')?color:'#25463B',parts=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
      const scale=Math.min(gain,255/Math.max(1,...parts));
      return parts.map(part=>Math.round(Math.min(255,part*scale+3)));
    },
    // layers: [picture name, colour, brightness, shine]. Waits for every picture, then paints once.
    paint(canvas,layers){
      if(!canvas)return;
      const key=JSON.stringify(layers);canvas.wanted=key;if(canvas.shown===key)return;
      const images=layers.map(([name])=>this.picture(name)),missing=images.find(image=>!this.ready(image));
      if(missing){missing.addEventListener('load',()=>{if(canvas.wanted===key)this.paint(canvas,layers)},{once:true});return}
      canvas.shown=key;
      const w=images[0].naturalWidth,h=images[0].naturalHeight,context=canvas.getContext('2d');
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}else context.clearRect(0,0,w,h);
      const sheet=(this.sheet||=document.createElement('canvas'));if(sheet.width!==w||sheet.height!==h){sheet.width=w;sheet.height=h}
      const pen=sheet.getContext('2d');
      layers.forEach(([,color,gain=1.2,shine=0],index)=>{
        const image=images[index];
        pen.globalCompositeOperation='source-over';pen.clearRect(0,0,w,h);pen.drawImage(image,0,0);
        pen.globalCompositeOperation='multiply';pen.fillStyle=`rgb(${this.tint(color,gain).join(',')})`;pen.fillRect(0,0,w,h);
        if(shine){pen.globalCompositeOperation='screen';pen.globalAlpha=shine;pen.drawImage(image,0,0);pen.globalAlpha=1}
        pen.globalCompositeOperation='destination-in';pen.drawImage(image,0,0);
        context.drawImage(sheet,0,0);
      });
    },
    smooth(t){t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},
    // Where the held end of the left ribbon is, in card widths from the knot. Same path as the rendered pictures.
    ribbonEnd(t){const pull=this.smooth(t/.78),part=this.smooth((t-.8)/.2);return {x:-(.52+.78*pull+.95*part)/2,y:(1.18-.42*pull+.25*part)/2}}
  },
  // The closed envelope and the tied bow.
  paintStart(layer){
    this.paintEnvelope(layer,0,layer.colors);this.paintBow(layer,0,layer.colors);
    this.art.paint(layer.querySelector('.env-pocket'),[['front',layer.colors.paper,1.24]]);
    layer.querySelectorAll('.band-art').forEach(canvas=>this.art.paint(canvas,[['band',layer.colors.ribbon,2.2,.16]]));
  },
  paintEnvelope(layer,step,colors){
    const index=Math.round(Math.min(1,Math.max(0,step))*(this.art.FLAP-1)),layers=[[this.art.name('flap',index),colors.paper,1.24]];
    if(index>1)layers.push([this.art.name('lining',index),colors.lining,1.12]);
    this.art.paint(layer.querySelector('.env-back'),layers);
    // Height in the picture (%), how much of its face still shows, and its size as it comes closer.
    const [lift,face,size]=this.art.SEAL[index]||[0,0,1],ride=layer.querySelector('.seal-ride');
    if(ride){ride.style.top=`${75.5-lift}%`;ride.style.transform=`scale(${size},${(size*face).toFixed(3)})`;ride.style.visibility=face?'':'hidden'}
  },
  // Draws the bow at one moment of the pull and keeps both hands on the ends of the ribbon.
  paintBow(layer,t,colors){
    this.art.paint(layer.querySelector('.bow-art'),[[this.art.name('bow',Math.round(t*(this.art.BOW-1))),colors.ribbon,2.2,.16]]);
    const end=this.art.ribbonEnd(t),card=layer.querySelector('.gatefold-card');
    if(card){card.style.setProperty('--hx',end.x.toFixed(4));card.style.setProperty('--hy',end.y.toFixed(4))}
  },
  // A personal link greets the guest on the envelope: "Ayşe Yılmaz" -> "Sevgili Ayşe,".
  guestGreeting(name,lang='tr'){
    const first=String(name||'').trim().split(/\s+/)[0]||'';
    if(!first)return '';
    return `${(this.labels[lang]||this.labels.tr).dear} ${first},`;
  },
  // Slow gold dust above the envelope. Stops when the tab is hidden and when the envelope is gone.
  sparkles(canvas,color){
    const ctx=canvas?.getContext?.('2d');if(!ctx)return()=>{};
    const ratio=Math.min(2,window.devicePixelRatio||1);
    let raf=0,width=0,height=0,last=0,running=true;
    const dots=Array.from({length:34},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.4,speed:.006+Math.random()*.014,drift:Math.random()*6.28,twinkle:Math.random()*6.28}));
    const resize=()=>{width=canvas.clientWidth;height=canvas.clientHeight;canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)};
    const draw=time=>{
      const dt=Math.min(.05,(time-(last||time))/1000);last=time;
      ctx.clearRect(0,0,width,height);ctx.fillStyle=color;
      for(const dot of dots){
        dot.y-=dot.speed*dt;if(dot.y<-.02){dot.y=1.02;dot.x=Math.random()}
        dot.drift+=dt*.6;dot.twinkle+=dt*1.8;
        ctx.globalAlpha=.18+.32*(.5+.5*Math.sin(dot.twinkle));
        ctx.beginPath();ctx.arc(dot.x*width+Math.sin(dot.drift)*8,dot.y*height,dot.r,0,6.283);ctx.fill();
      }
      ctx.globalAlpha=1;if(running)raf=requestAnimationFrame(draw);
    };
    const visibility=()=>{if(document.hidden){running=false;cancelAnimationFrame(raf)}else if(!running){running=true;last=0;raf=requestAnimationFrame(draw)}};
    resize();window.addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);raf=requestAnimationFrame(draw);
    return()=>{running=false;cancelAnimationFrame(raf);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility)};
  },
  close(){
    this.controller?.abort();this.trigger?.kill();this.scrubTween?.kill();this.timeline?.kill();this.pulse?.kill();this.scrollTween?.kill();this.finishCall?.kill();this.stopSparkles?.();this.stopSparkles=null;
    this.layer?.remove();this.layer=null;this.finishCall=null;this.scrollTween=null;this.trigger=null;this.timeline=null;this.pulse=null;
  },
  buildLayer({name,date,dateText:givenDateText,appearance,lang,guestName}){
    const l=this.labels[lang]||this.labels.tr;
    const layer=document.createElement('section');
    layer.className='luxury-opening';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label',l.dialog);
    const door=side=>`<div class="gatefold-door gatefold-${side}"><span class="door-ribbon"><canvas class="band-art"></canvas></span></div>`;
    const hand=side=>`<div class="ribbon-pull ribbon-pull-${side}"><div class="opening-hand opening-hand-${side}"></div></div>`;
    layer.innerHTML=`<div class="opening-track"><div class="opening-scene">
      <section class="opening-stage s1-stage" aria-label="${l.envelope}">
        <canvas class="opening-sparkles" aria-hidden="true"></canvas>
        <header class="s1-heading"><p class="opening-date"></p><span>❦</span><p class="opening-guest" hidden></p><h1>${l.heading}</h1><p class="opening-name"></p></header>
        <div class="env-box"><canvas class="env-back"></canvas><i class="env-pattern"></i></div>
      </section>
      <section class="opening-stage s2-stage" aria-label="${l.cover}">
        <div class="gatefold-card"><div class="gatefold-inside"><span>${l.forYou}</span><strong class="opening-name"></strong><p class="opening-date"></p></div>
          ${door('left')}${door('right')}
          <div class="s2-plaque"><span>${l.together}</span><strong class="opening-name"></strong></div>
          <button class="s2-bow" type="button" aria-label="${l.bow}" tabindex="-1"></button>
          <canvas class="bow-art" aria-hidden="true"></canvas>
          ${hand('left')}${hand('right')}
        </div>
      </section>
      <section class="opening-stage s1-front"><div class="env-box"><canvas class="env-pocket"></canvas>
        <div class="seal-ride"><span class="s1-glow" aria-hidden="true"></span><button class="s1-seal wax-seal ceremonial-seal" type="button" aria-label="${l.seal}"><span>❦</span></button></div>
      </div></section>
      <p class="opening-instruction" aria-live="polite">${l.tapSeal}</p>
    </div></div>`;
    LumaEnvelope.applyAppearance(layer,appearance,name);
    layer.dataset.hand=window.LumaPresentation?.current?.opening_hand==='witch'?'witch':'gloved';
    layer.dataset.font=window.LumaPresentation?.current?.font||'classic';
    const backdropColor=window.LumaPresentation?.current?.opening_background_color;
    if(/^#[0-9a-f]{6}$/i.test(backdropColor||""))layer.querySelector(".opening-scene").style.background=backdropColor;
    // Owner-chosen colour for "Bir davetiniz var.", the date, the names and the first hint.
    const textColor=window.LumaPresentation?.current?.opening_text_color;
    if(/^#[0-9a-f]{6}$/i.test(textColor||"")){layer.style.setProperty("--opening-text",textColor);layer.querySelector(".s1-stage").style.color=textColor}
    const openingBackground=window.LumaVisualLayers?.openingBackground;
    if(openingBackground){const src=LumaEventData.coverFullUrl(openingBackground.src);[layer.querySelector('.opening-scene')].forEach(stage=>{stage.style.backgroundImage=`url(${JSON.stringify(src)})`;stage.style.backgroundPosition='center';stage.style.backgroundSize=openingBackground.background_fit==='repeat'?'420px auto':openingBackground.background_fit||'cover';stage.style.backgroundRepeat=openingBackground.background_fit==='repeat'?'repeat':'no-repeat'})}

    layer.querySelectorAll('.opening-name').forEach(el=>el.textContent=name||l.fallbackName);
    const greeting=this.guestGreeting(guestName,lang),guest=layer.querySelector('.opening-guest');if(greeting){guest.textContent=greeting;guest.hidden=false}
    const parsed=new Date(date);const dateText=givenDateText||(date&&!Number.isNaN(parsed.getTime())?parsed.toLocaleDateString(l.locale,{day:'numeric',month:'long',year:'numeric'}):'');
    layer.querySelectorAll('.opening-date').forEach(el=>el.textContent=dateText);
    // The doors open onto the invitation's own cover photo.
    const photo=document.getElementById('inviteCoverImage')?.src;
    if(photo){const inside=layer.querySelector('.gatefold-inside');inside.classList.add('has-photo');inside.style.backgroundImage=`url(${JSON.stringify(photo)})`}
    const options={...LumaEnvelope.defaults,...appearance};
    layer.colors={paper:options.envelope_color,lining:options.seal_color,ribbon:options.ribbon_color};
    this.art.load();this.paintStart(layer);
    return layer;
  },
  // onFinish lets a page other than the invitation (the landing demo) take over when the doors open.
  show(owner,{name,date,dateText,appearance,onOpen,onFinish,lang,guestName}){
    owner.close();
    const gsap=window.gsap,ScrollTrigger=window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    const l=this.labels[lang]||this.labels.tr;
    const invitation=document.getElementById('invitation');
    if(invitation)invitation.inert=true;document.documentElement.classList.add('envelope-locked');
    const layer=this.buildLayer({name,date,dateText,appearance,lang,guestName});this.layer=layer;owner.layer=layer;
    document.body.appendChild(layer);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s1=layer.querySelector('.s1-seal'),s2=layer.querySelector('.s2-bow'),hint=layer.querySelector('.opening-instruction');
    let begun=false,finished=false,currentStage=1,furthestProgress=0,revealing=false,advancing=false;
    const begin=()=>{if(!begun){begun=true;this.pulse?.kill();layer.classList.add('is-opening');hint.textContent=l.opening;onOpen?.();}};
    const finish=()=>{
      if(finished)return;finished=true;owner.close();
      if(onFinish){onFinish();return;}
      const heading=invitation?.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    };
    const q=selector=>layer.querySelector(selector);
    gsap.set([q('.s2-stage'),q('.env-pocket')],{autoAlpha:0});
    // The hands take the ribbon only once the card has risen out of the envelope.
    gsap.set(layer.querySelectorAll('.ribbon-pull'),{autoAlpha:0});
    const scene=q('.opening-scene').getBoundingClientRect(),box=q('.env-box').getBoundingClientRect(),card=q('.gatefold-card').getBoundingClientRect();
    // In the pictures the envelope stands 4% above the lower edge; the pocket's V ends 26% above it.
    const bottom=box.bottom-box.height*.043,small=Math.min(1,box.width*.8/card.width);
    const hidden=box.bottom-box.height*.25+card.height*small/2-(card.top+card.height/2);
    const drop=scene.bottom-box.top+40,fill=Math.max(scene.width/card.width,scene.height/card.height)*1.01;
    const flap={step:0},bow={t:0},stage2=q('.s2-stage'),cut={y:scene.bottom-bottom};
    // Whatever is still inside the envelope must not show below it.
    const clip=()=>{stage2.style.clipPath=cut.y<=-scene.height*.4?'none':`inset(-50% -50% ${cut.y}px -50%)`};
    clip();
    this.timeline=gsap.timeline({paused:true});
    if(reduced)this.timeline
      .to([q('.s1-stage'),q('.s1-front')],{autoAlpha:0,duration:.4},.1)
      .call(()=>{stage2.style.clipPath='none'},null,.1)
      .to(stage2,{autoAlpha:1,duration:.4},.4)
      .addLabel('gatefold',1)
      .to(layer.querySelectorAll('.bow-art,.door-ribbon,.s2-plaque,.opening-instruction'),{autoAlpha:0,duration:.4},1.4)
      .to(layer.querySelectorAll('.gatefold-door'),{autoAlpha:0,duration:.5},1.8)
      .to(layer,{autoAlpha:0,duration:.4},2.4);
    else this.timeline
      // The seal is never broken: it warms up under the finger and goes along with the flap in one piece.
      .to(s1,{scale:.93,duration:.14,ease:'sine.out'},0).to(s1,{scale:1,duration:.26,ease:'sine.inOut'},.14)
      .to(q('.s1-glow'),{autoAlpha:1,scale:1.5,duration:.3,ease:'sine.out'},0).to(q('.s1-glow'),{autoAlpha:0,scale:2,duration:.45,ease:'sine.in'},.3)
      .to(q('.env-pattern'),{autoAlpha:0,duration:.3},.3)
      .to(flap,{step:1,duration:1.15,ease:'sine.inOut',onUpdate:()=>this.paintEnvelope(layer,flap.step,layer.colors)},.35)
      .to(q('.s1-heading'),{autoAlpha:0,y:-24,duration:.6,ease:'power1.in'},.55)
      .set([stage2,q('.env-pocket')],{autoAlpha:1},1.5)
      .addLabel('gatefold',1.7)
      // The ribboned card rises out of the pocket while the envelope sinks away below it.
      .fromTo(q('.gatefold-card'),{y:hidden,scale:small},{y:0,scale:1,duration:1.5,ease:'power2.inOut'},1.5)
      .to(layer.querySelectorAll('.env-box'),{y:drop,duration:1.05,ease:'power2.in'},2)
      .to(cut,{y:cut.y-drop,duration:1.05,ease:'power2.in',onUpdate:clip},2)
      .to(layer.querySelectorAll('.ribbon-pull'),{autoAlpha:1,duration:.2},2.65)
      .fromTo(q('.gatefold-card'),{'--away':1},{'--away':0,duration:.85,ease:'power3.out'},2.65)
      .addLabel('pullRibbon',3.5)
      .to(bow,{t:1,duration:1.75,ease:'sine.in',onUpdate:()=>this.paintBow(layer,bow.t,layer.colors)},3.5)
      .to(q('.s2-plaque'),{autoAlpha:0,duration:.45},4.75)
      .to([q('.bow-art'),...layer.querySelectorAll('.ribbon-pull')],{autoAlpha:0,duration:.25},5.1)
      .addLabel('openDoors',5.05)
      .to(q('.gatefold-left'),{rotationY:-118,duration:1.35,ease:'power2.inOut'},5.05)
      .to(q('.gatefold-right'),{rotationY:118,duration:1.35,ease:'power2.inOut'},5.05)
      .to(q('.opening-instruction'),{autoAlpha:0,duration:.4},1.9)
      // The photo behind the doors comes forward until it is the invitation itself.
      .to(q('.gatefold-card'),{scale:fill,duration:1.35,ease:'power2.in'},5.35)
      .call(()=>{if(invitation){invitation.classList.add('just-opened');setTimeout(()=>invitation.classList.remove('just-opened'),3200)}},null,6.45)
      .to(layer,{autoAlpha:0,duration:.5},6.5);
    const range=()=>Math.max(1,layer.scrollHeight-layer.clientHeight);
    const gateProgress=this.timeline.labels.gatefold/this.timeline.duration();
    this.trigger=ScrollTrigger.create({scroller:layer,trigger:layer.querySelector('.opening-track'),start:'top top',end:'bottom bottom',
      onUpdate:self=>{
        if(self.progress<furthestProgress-.005&&currentStage===2&&!revealing){revealing=true;advance();return;}
        furthestProgress=Math.max(furthestProgress,self.progress);
        this.scrubTween?.kill();
        if(reduced)this.timeline.time(furthestProgress*this.timeline.duration());
        else this.scrubTween=gsap.to(this.timeline,{time:furthestProgress*this.timeline.duration(),duration:.35,ease:'power1.out'});
        if(self.progress>.01)begin();
        const stage=furthestProgress>=gateProgress-.015?2:1;
        if(stage!==currentStage){currentStage=stage;s1.tabIndex=stage===1?0:-1;s2.tabIndex=stage===2?0:-1;hint.textContent=advancing?l.opening:stage===1?l.tapSeal:l.tapBow;if(stage===2){this.stopSparkles?.();this.stopSparkles=null}(stage===1?s1:s2).focus({preventScroll:true});}
        if(!advancing&&self.progress>.04&&currentStage===1){advance();}
        else if(!advancing&&currentStage===2&&self.progress>gateProgress+.04){advance();}
        if(furthestProgress>=.999&&!this.finishCall){this.finishCall=gsap.delayedCall(reduced?.01:.45,finish);}
      }
    });
    if(!reduced)this.pulse=gsap.timeline({repeat:-1,repeatDelay:.75})
      .to(s1,{scale:1.055,duration:.24,ease:'sine.out'})
      .to(s1,{scale:1,duration:.22,ease:'sine.inOut'})
      .to(s1,{scale:1.035,duration:.2,ease:'sine.out'})
      .to(s1,{scale:1,duration:.4,ease:'sine.inOut'});
    this.controller=new AbortController();const options={signal:this.controller.signal};
    // One tap plays the whole opening (about seven seconds). A second tap does not restart it; Escape skips ahead.
    const fullDuration=6.6;
    const advance=({skip=false}={})=>{if(finished||(advancing&&!skip))return;advancing=true;begin();this.scrollTween?.kill();if(reduced){layer.scrollTop=range();ScrollTrigger.update();return;}const remaining=Math.max(.05,1-furthestProgress);this.scrollTween=gsap.to(layer,{scrollTop:range(),duration:skip?.8:Math.max(.8,fullDuration*remaining),ease:skip?'power1.out':'none',overwrite:'auto'});};
    s1.addEventListener('click',()=>advance(),options);s2.addEventListener('click',()=>advance(),options);
    let wheelDistance=0,touchY=0,touchHandled=false;
    layer.addEventListener('wheel',event=>{event.preventDefault();if(advancing)return;wheelDistance+=event.deltaY;if(Math.abs(wheelDistance)>=24){wheelDistance=0;advance()}},{...options,passive:false});
    layer.addEventListener('touchstart',event=>{touchY=event.touches[0]?.clientY||0;touchHandled=false},{...options,passive:true});
    layer.addEventListener('touchmove',event=>{event.preventDefault();if(advancing||touchHandled)return;if(Math.abs(touchY-(event.touches[0]?.clientY||touchY))>=24){touchHandled=true;advance()}},{...options,passive:false});
    layer.addEventListener('keydown',event=>{if(event.key==='Tab'){event.preventDefault();(currentStage===1?s1:s2).focus({preventScroll:true});}if(event.key==='Escape'){event.preventDefault();advance({skip:true});}},options);
    if(!reduced)this.stopSparkles=this.sparkles(q('.opening-sparkles'),getComputedStyle(q('.s1-stage')).color);
    ScrollTrigger.refresh();s1.focus({preventScroll:true});
  }
};
