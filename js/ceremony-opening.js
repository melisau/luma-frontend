/* Invitation opening: one tap breaks the seal, the card rises out of the envelope, the bow unties and
   the doors open. GSAP and ScrollTrigger are bundled locally. */
window.LumaCeremony={
  // The landing page shows the same opening in English; the invitation itself is Turkish.
  labels:{
    tr:{dialog:'Davetiyeyi aç',envelope:'Mühürlü zarf',cover:'Kurdeleli davetiye kapağı',forYou:'SİZİN İÇİN, SEVGİYLE',together:'BİRLİKTE KUTLAYALIM',heading:'Bir davetiniz var.',seal:'Mührü aç ve davetiyeyi görüntüle',bow:'Fiyongu çöz ve davetiyeyi aç',tapSeal:'Mühüre dokunun veya yukarı kaydırın',tapBow:'Fiyonka dokunun veya kaydırmaya devam edin',opening:'Davetiyeniz açılıyor…',fallbackName:'Birlikte güzel bir gün',dear:'Sevgili',locale:'tr-TR'},
    en:{dialog:'Open the invitation',envelope:'Sealed envelope',cover:'Ribbon-tied invitation cover',forYou:'WITH LOVE, FOR YOU',together:'LET’S CELEBRATE',heading:'You’re invited.',seal:'Break the seal and view the invitation',bow:'Untie the bow and open the invitation',tapSeal:'Tap the seal or swipe up',tapBow:'Tap the bow or keep swiping',opening:'Opening your invitation…',fallbackName:'A beautiful day together',dear:'Dear',locale:'en-GB'}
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
    // Continuous satin paths keep the knot and held ends connected throughout the pull.
    const tailClosed='M485 215 C450 300 355 455 250 580 L240 535 L185 535 C315 390 400 280 460 215 Z';
    const tailPulled='M485 215 C390 280 225 410 70 600 L60 555 L5 555 C205 350 365 250 460 215 Z';
    const loopClosed='M490 215 C430 100 285 5 200 45 C155 80 160 180 245 220 C330 255 435 225 490 215 Z';
    const loopLoose='M490 215 C410 180 300 175 200 190 C160 193 165 215 245 225 C335 236 435 225 490 215 Z';
    const satin=(id,content,fold="")=>`<svg viewBox="0 0 1000 667" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="satin-light"/><stop offset=".28" class="satin-base"/><stop offset=".5" class="satin-light"/><stop offset=".7" class="satin-base"/><stop offset="1" class="satin-shade"/></linearGradient><pattern id="${id}-weave" width="800" height="800" patternUnits="userSpaceOnUse"><image href="/assets/images/opening/satin-texture.webp" width="800" height="800" preserveAspectRatio="xMidYMid slice"/></pattern></defs><g fill="url(#${id})" stroke="color-mix(in srgb,var(--ribbon),white 28%)" stroke-width="1.5">${content}</g><g fill="url(#${id}-weave)" opacity=".75" style="mix-blend-mode:luminosity">${content}</g>${fold}</svg>`;
    const tail=(side,id,d)=>satin(id,`<g ${side==='right'?'transform="translate(1000 0) scale(-1 1)"':''}><path class="ribbon-strip" d="${d}"/></g>`);
    const bow=satin('satin-knot',`<path class="bow-loop bow-loop-left" d="${loopClosed}"/><g transform="translate(1000 0) scale(-1 1)"><path class="bow-loop bow-loop-right" d="${loopClosed}"/></g><path class="bow-center" d="M465 174 Q500 164 535 174 Q526 211 535 244 Q500 255 465 244 Q474 209 465 174Z"/>`, `<defs><clipPath id="bow-fold-clip"><path class="bow-loop" d="${loopClosed}"/></clipPath></defs><g class="bow-fold"><g clip-path="url(#bow-fold-clip)"><path d="M160 170 C255 235 385 254 490 215 C378 211 290 179 160 170Z" fill="#071b2b" opacity=".38"/><path d="M185 170 C265 225 386 244 480 217" fill="none" stroke="#fff" stroke-width="3" opacity=".38"/></g><g transform="translate(1000 0) scale(-1 1)" clip-path="url(#bow-fold-clip)"><path d="M160 170 C255 235 385 254 490 215 C378 211 290 179 160 170Z" fill="#071b2b" opacity=".38"/><path d="M185 170 C265 225 386 244 480 217" fill="none" stroke="#fff" stroke-width="3" opacity=".38"/></g></g>`);
    const door=side=>`<div class="gatefold-door gatefold-${side}"><div class="door-ribbon"></div><div class="door-tail door-tail-${side} ribbon-art">${tail(side,'satin-door-'+side,tailPulled)}</div></div>`;
    layer.innerHTML=`<div class="opening-track"><div class="opening-scene">
      <section class="opening-stage s2-stage" aria-label="${l.cover}">
        <div class="gatefold-card"><div class="gatefold-inside"><span>${l.forYou}</span><strong class="opening-name"></strong><p class="opening-date"></p></div>
          ${door('left')}${door('right')}
          <div class="s2-plaque"><span>${l.together}</span><strong class="opening-name"></strong></div>
          <button class="s2-bow bow-knot ribbon-art" type="button" aria-label="${l.bow}" tabindex="-1">${bow}</button>
          <div class="ribbon-tail ribbon-tail-left ribbon-art">${tail('left','satin-tail-left',tailClosed)}</div><div class="ribbon-pull ribbon-pull-left"><div class="opening-hand opening-hand-left"></div></div>
          <div class="ribbon-tail ribbon-tail-right ribbon-art">${tail('right','satin-tail-right',tailClosed)}</div><div class="ribbon-pull ribbon-pull-right"><div class="opening-hand opening-hand-right"></div></div>
        </div>
      </section>
      <section class="opening-stage s1-stage" aria-label="${l.envelope}">
        <canvas class="opening-sparkles" aria-hidden="true"></canvas>
        <header class="s1-heading"><p class="opening-date"></p><span>❦</span><p class="opening-guest" hidden></p><h1>${l.heading}</h1><p class="opening-name"></p></header>
        <div class="s1-stationery"><div class="s1-envelope"><div class="s1-flap"></div><div class="s1-folds"></div>
          <span class="s1-glow" aria-hidden="true"></span>
          <button class="s1-seal wax-seal ceremonial-seal" type="button" aria-label="${l.seal}"><span>❦</span></button>
        </div></div>
      </section>
      <p class="opening-instruction" aria-live="polite">${l.tapSeal}</p>
    </div></div>`;
    LumaEnvelope.applyAppearance(layer,appearance,name);
    layer.dataset.hand=window.LumaPresentation?.current?.opening_hand==='witch'?'witch':'gloved';
    layer.dataset.font=window.LumaPresentation?.current?.font||'classic';
    const backdropColor=window.LumaPresentation?.current?.opening_background_color;
    if(/^#[0-9a-f]{6}$/i.test(backdropColor||""))layer.querySelector(".s1-stage").style.background=backdropColor;
    // Owner-chosen colour for "Bir davetiniz var.", the date, the names and the first hint.
    const textColor=window.LumaPresentation?.current?.opening_text_color;
    if(/^#[0-9a-f]{6}$/i.test(textColor||"")){layer.style.setProperty("--opening-text",textColor);layer.querySelector(".s1-stage").style.color=textColor}
    const openingBackground=window.LumaVisualLayers?.openingBackground;
    if(openingBackground){const src=LumaEventData.coverFullUrl(openingBackground.src);layer.querySelectorAll('.opening-stage').forEach(stage=>{stage.style.backgroundImage=`url(${JSON.stringify(src)})`;stage.style.backgroundPosition='center';stage.style.backgroundSize=openingBackground.background_fit==='repeat'?'420px auto':openingBackground.background_fit||'cover';stage.style.backgroundRepeat=openingBackground.background_fit==='repeat'?'repeat':'no-repeat'})}

    layer.querySelectorAll('.opening-name').forEach(el=>el.textContent=name||l.fallbackName);
    const greeting=this.guestGreeting(guestName,lang),guest=layer.querySelector('.opening-guest');if(greeting){guest.textContent=greeting;guest.hidden=false}
    const parsed=new Date(date);const dateText=givenDateText||(date&&!Number.isNaN(parsed.getTime())?parsed.toLocaleDateString(l.locale,{day:'numeric',month:'long',year:'numeric'}):'');
    layer.querySelectorAll('.opening-date').forEach(el=>el.textContent=dateText);
    layer.ribbonGeometry={tailClosed,tailPulled,loopClosed,loopLoose};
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
    const {tailClosed,tailPulled,loopClosed,loopLoose}=layer.ribbonGeometry;
    document.body.appendChild(layer);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s1=layer.querySelector('.s1-seal'),s2=layer.querySelector('.s2-bow'),hint=layer.querySelector('.opening-instruction');
    let begun=false,finished=false,currentStage=1,furthestProgress=0,revealing=false,advancing=false;
    const begin=()=>{if(!begun){begun=true;this.pulse?.kill();hint.textContent=l.opening;onOpen?.();}};
    const finish=()=>{
      if(finished)return;finished=true;owner.close();
      if(onFinish){onFinish();return;}
      const heading=invitation?.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    };
    const q=selector=>layer.querySelector(selector);
    gsap.set(q('.s2-stage'),{autoAlpha:0});
    gsap.set(layer.querySelectorAll('.door-tail'),{autoAlpha:0});
    // The hands take the ribbon only once the card has risen out of the envelope.
    gsap.set(layer.querySelectorAll('.ribbon-pull'),{autoAlpha:0});
    this.timeline=gsap.timeline({paused:true});
    this.timeline
      .to(s1,{scale:reduced?1:.8,autoAlpha:0,duration:.35},0)
      .to(q('.s1-glow'),{autoAlpha:0,duration:.3},0)
      .to(q('.s1-flap'),{rotationX:reduced?0:-170,autoAlpha:reduced?0:1,duration:.8,ease:'power2.inOut'},.2)
      .to(q('.s1-envelope'),{y:reduced?0:'14vh',scale:reduced?1:.96,autoAlpha:0,duration:.75,ease:'power2.in'},.85)
      .to(q('.s1-heading'),{autoAlpha:0,duration:.65},.55)
      .to(q('.s1-stage'),{autoAlpha:0,duration:.65},1)
      .to(q('.s2-stage'),{autoAlpha:1,duration:.6,ease:'power2.out'},.95)
      // The ribboned card rises out of the opened envelope and settles in front of the guest.
      .fromTo(q('.gatefold-card'),{y:reduced?0:'26vh',scale:reduced?1:.5},{y:0,scale:1,duration:1.05,ease:'power3.out'},.95)
      .to(layer.querySelectorAll('.ribbon-pull'),{autoAlpha:1,duration:.4},1.75)
      .addLabel('gatefold',1.7)
      .addLabel('pullRibbon',2.15)
      .to(q('.ribbon-pull-left'),{xPercent:reduced?0:-18,yPercent:reduced?0:3,duration:1.2,ease:'sine.inOut'},2.15)
      .to(q('.ribbon-pull-right'),{xPercent:reduced?0:18,yPercent:reduced?0:3,duration:1.2,ease:'sine.inOut'},2.15)
      .to(layer.querySelectorAll('.ribbon-tail .ribbon-strip'),{attr:{d:reduced?tailClosed:tailPulled},duration:1.2,ease:'sine.inOut'},2.15)
      .to(layer.querySelectorAll('.bow-loop'),{attr:{d:reduced?loopClosed:loopLoose},duration:.9,ease:'sine.inOut'},2.3)
      .to(layer.querySelectorAll('.bow-loop,.bow-fold'),{autoAlpha:0,duration:.35},2.95)
      .to(layer.querySelectorAll('.bow-center'),{scaleX:reduced?1:.7,autoAlpha:0,transformOrigin:'50% 50%',duration:.45,ease:'sine.inOut'},2.85)
      .to(q('.s2-bow'),{autoAlpha:0,duration:.15},3.25)
      .addLabel('releaseRibbon',3.4)
      .set(layer.querySelectorAll('.door-tail'),{autoAlpha:1},3.4)
      .set(layer.querySelectorAll('.ribbon-tail'),{autoAlpha:0},3.4)
      .to(q('.opening-hand-left'),{xPercent:reduced?0:-140,yPercent:reduced?0:35,autoAlpha:0,duration:.7,ease:'power2.inOut'},3.5)
      .to(q('.opening-hand-right'),{xPercent:reduced?0:140,yPercent:reduced?0:35,autoAlpha:0,duration:.7,ease:'power2.inOut'},3.5)
      .to(q('.s2-plaque'),{autoAlpha:0,duration:.5},3.65)
      .addLabel('openDoors',4.15)
      .to(q('.gatefold-left'),{rotationY:reduced?0:-110,autoAlpha:reduced?0:1,duration:1.5,ease:'power2.inOut'},4.15)
      .to(q('.gatefold-right'),{rotationY:reduced?0:110,autoAlpha:reduced?0:1,duration:1.5,ease:'power2.inOut'},4.15)
      .to(q('.opening-instruction'),{autoAlpha:0,duration:.5},4.3)
      .call(()=>{if(!reduced&&invitation){invitation.classList.add('just-opened');setTimeout(()=>invitation.classList.remove('just-opened'),3200)}},null,5.5)
      .to(layer,{autoAlpha:0,duration:.65},5.65);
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
        if(stage!==currentStage){currentStage=stage;s1.tabIndex=stage===1?0:-1;s2.tabIndex=stage===2?0:-1;hint.style.color=stage===1?'var(--opening-text,#E0C998)':'var(--card-ink)';hint.style.textShadow=stage===1?'0 1px 5px #0005':'none';hint.textContent=advancing?l.opening:stage===1?l.tapSeal:l.tapBow;if(stage===2){this.stopSparkles?.();this.stopSparkles=null}(stage===1?s1:s2).focus({preventScroll:true});}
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
    // One tap plays the whole opening (about five seconds). A second tap does not restart it; Escape skips ahead.
    const fullDuration=4.9;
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
