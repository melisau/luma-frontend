// Seal letters: one initial per person ("Selin Kaya & Emre Yılmaz" -> "SE"); one person -> first name
// and surname ("Melisa Uyar" -> "MU"). "ve"/"ile"/"and" only split as whole words, never inside a name.
function sealInitials(name){
  const initial=word=>(Array.from(word.trim())[0]||'').toLocaleUpperCase('tr-TR');
  const people=String(name||'').split(/\s*(?:&|\+|,|\s(?:ve|ile|and)\s)\s*/i).map(part=>part.trim()).filter(Boolean);
  if(people.length>=2)return people.slice(0,2).map(person=>initial(person.split(/\s+/)[0])).join('');
  return (people[0]||'').split(/\s+/).filter(Boolean).slice(0,2).map(initial).join('');
}
window.LumaEnvelope={
  timer:null,layer:null,envelopeTexture:'linen',
  defaults:{envelope_color:'#25463B',seal_color:'#C9AA78',paper_color:'#fffdf7',ribbon_color:'#718CA2',envelope_texture:'linen',envelope_pattern:'plain',seal_motif:'original'},
  // Texture and pattern have no control (the photographic envelope covers them); saved values are kept.
  readEditor(){return Object.fromEntries(Object.entries(this.defaults).map(([key,value])=>[key,key==='envelope_texture'?this.envelopeTexture:key==='envelope_pattern'?(this.envelopePattern||value):document.getElementById(key)?.value||value]));},
  // The seal is a photograph: its colour setting only colours the initials, so it shows only then.
  // (The envelope pattern was dropped from the editor: the photographic envelope covers it.)
  syncSealColorField(){const motif=document.getElementById('seal_motif'),field=document.getElementById('seal_color')?.closest?.('.editor-field');if(field)field.classList.toggle('hidden',motif?.value!=='monogram');},
  fillEditor(settings){this.envelopeTexture=['smooth','linen','grain'].includes(settings?.envelope_texture)?settings.envelope_texture:this.defaults.envelope_texture;this.envelopePattern=['plain','pinstripe','botanical','floral_cut'].includes(settings?.envelope_pattern)?settings.envelope_pattern:'plain';for(const [key,value] of Object.entries(this.defaults)){const input=document.getElementById(key);if(input){const saved=settings[key]||value;input.value=key==='seal_motif'?(saved==='monogram'?'monogram':'original'):key==='envelope_pattern'&&!['plain','pinstripe','botanical','floral_cut'].includes(saved)?'plain':saved;window.LumaInvitationColors?.syncHex(input);}};this.syncSealColorField();},
  laceArtwork(){
    let stitches='';
    for(let i=0;i<32;i++){
      const x=6+i*12.5,y=8+Math.min(x,400-x)*.72;
      stitches+=`<g transform="translate(${x} ${y}) rotate(${x<200?36:-36})"><path d="M-6 0Q-5 9 0 10Q5 9 6 0M-5 0Q-4 6 0 7Q4 6 5 0"/><path d="M-4 1L0 6L4 1M-2 0L0 3L2 0" stroke-width=".35"/><ellipse cx="0" cy="-2" rx="2" ry="3.5"/><ellipse cx="-2.6" cy="-4" rx="2.4" ry="1.4" transform="rotate(35 -2.6 -4)"/><ellipse cx="2.6" cy="-4" rx="2.4" ry="1.4" transform="rotate(-35 2.6 -4)"/><circle cy="11.5" r=".65"/></g>`;
    }
    return `<svg class="lace-art" viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".65" stroke-linecap="round" stroke-linejoin="round">${stitches}<path d="M0 6L200 150L400 6M0 8L200 152L400 8" stroke-width=".5"/><path d="M0 4L200 148L400 4" stroke-width=".35" stroke-dasharray=".6 1.5"/></g></svg>`;
  },
  applyAppearance(layer,settings,name){
    const options={...this.defaults,...settings};
    for(const [key,variable] of [['envelope_color','--paper'],['seal_color','--wax'],['paper_color','--card'],['ribbon_color','--ribbon']]){
      const value=/^#[0-9a-f]{6}$/i.test(options[key])?options[key]:this.defaults[key];
      layer.style.setProperty(variable,value);
    }
    const card=options.paper_color;
    const rgb=/^#[0-9a-f]{6}$/i.test(card)?[1,3,5].map(i=>parseInt(card.slice(i,i+2),16)):[255,253,247];
    layer.style.setProperty('--card-ink',rgb[0]*.299+rgb[1]*.587+rgb[2]*.114<145?'#f5eee2':'#403c35');
    layer.dataset.texture=options.envelope_texture;
    layer.dataset.pattern=options.envelope_pattern;
    if(options.envelope_pattern==='lace'){for(const selector of ['.envelope-flap','.envelope-pocket']){const part=layer.querySelector(selector);if(part)part.innerHTML=this.laceArtwork();}}
    const seal=layer.querySelector('.wax-seal');if(!seal)return;
    layer.querySelector('.wax-seal>span').textContent=options.seal_motif==='monogram'?sealInitials(name):'';
    seal.dataset.motif=options.seal_motif==='monogram'?'monogram':'original';
  },
  close(){window.LumaCeremony?.close();window.LumaScenes?.close();clearTimeout(this.timer);this.layer?.remove();this.layer=null;document.documentElement.classList.remove('envelope-locked');const invitation=document.getElementById('invitation');if(invitation)invitation.inert=false;},
  show(options){
    const {name,date,appearance,onOpen}=options;
    if(window.LumaCeremony&&window.gsap&&window.ScrollTrigger)return window.LumaCeremony.show(this,options);
    this.close();
    const invitation=document.getElementById('invitation');
    invitation.inert=true;
    document.documentElement.classList.add('envelope-locked');
    const layer=document.createElement('section');this.layer=layer;
    layer.className='envelope-intro';layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label','Davetiyeniz hazır');
    layer.innerHTML='<div class="envelope-heading"><span>SİZİN İÇİN, SEVGİYLE</span><h1>Bir davetiniz var.</h1><p>Bazı anlar, birlikte güzel.</p></div><button type="button" class="envelope-touch" aria-label="Mührü aç ve davetiyeyi görüntüle"><span class="envelope-body"><span class="envelope-letter"><span class="letter-kicker">BİRLİKTE KUTLAYALIM</span><strong class="letter-names"></strong><span class="letter-date"></span><span class="letter-flower">❦</span></span><span class="envelope-pocket"></span><span class="envelope-flap"></span><span class="wax-seal"><span>❦</span></span></span></button><p class="envelope-hint" aria-live="polite">Açmak için mühüre dokunun</p>';
    this.applyAppearance(layer,appearance,name);
    layer.querySelector('.letter-names').textContent=name;
    layer.querySelector('.letter-date').textContent=date&&!Number.isNaN(new Date(date).getTime())?new Date(date).toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}):'';
    const finish=()=>{this.close();const heading=invitation.querySelector('h1');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}};
    let opened=false;
    const open=()=>{if(opened)return;opened=true;onOpen?.();if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}layer.classList.add('is-opening');layer.querySelector('.envelope-touch').disabled=true;layer.querySelector('.envelope-hint').textContent='Davetiyeniz açılıyor…';this.timer=setTimeout(finish,3600)};
    layer.querySelector('.envelope-touch').onclick=e=>{if(e.detail===0||e.target.closest('.wax-seal'))open()};
    layer.onkeydown=e=>{if(['Tab','Escape','PageDown','PageUp','Home','End','ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();e.stopPropagation();}};
    document.body.appendChild(layer);layer.querySelector('.envelope-touch').focus();
  }
};

document.getElementById('seal_motif')?.addEventListener('change',()=>window.LumaEnvelope.syncSealColorField());
