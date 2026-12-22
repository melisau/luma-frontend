/* Local mobile composition preview. No uploads or API writes. */
window.LumaEditorPreview={
  init(){
    const form=document.getElementById('inviteEditorForm'),layout=document.createElement('div');layout.className='editor-preview-layout';form.before(layout);layout.appendChild(form);
    const aside=document.createElement('aside');aside.className='editor-mobile-preview';aside.setAttribute('aria-label','Canlı önizleme');
    aside.innerHTML=`<div class="preview-switch" role="group" aria-label="Önizlemede gösterilen"><button type="button" data-preview="closed">Kapalı</button><button type="button" data-preview="open">Açık</button></div><button type="submit" form="inviteEditorForm" class="create-btn preview-save">Kaydet</button><div class="editor-phone"><iframe title="Davetiyenin canlı mobil yerleşim önizlemesi" sandbox="allow-same-origin"></iframe></div><label class="editor-field"><span>GÖSTERİLEN ALAN</span><select id="mobilePreviewSection"><option value="opening-envelope">İlk açılış · Mühürlü zarf</option><option value="opening-gatefold">İkinci açılış · Kurdeleli kapak</option><option value="opening-scene" hidden>Açılış · Kapalı hâli</option><option value="inviteHero" selected>Kapak</option><option value="story">Hikâye</option><option value="inviteCountdown">Geri sayım</option><option value="details">Etkinlik detayları</option><option value="exhibition">Fotoğraf sergisi</option><option value="memories">Anı bölümü</option></select></label>`;
    layout.appendChild(aside);this.frame=aside.querySelector('iframe');
    const fullPreview=document.getElementById('editorFullPreview');if(fullPreview)aside.appendChild(fullPreview);
    aside.querySelectorAll('[data-preview]').forEach(button=>button.onclick=()=>button.dataset.preview==='closed'?this.showClosed(true):this.showClosed(false));
    // The page inside is always 390px wide; it is scaled to whatever width the phone gets.
    const phone=aside.querySelector('.editor-phone');new ResizeObserver(()=>{this.frame.style.transform=`scale(${phone.clientWidth/390})`}).observe(phone);
    const css=[...document.querySelectorAll('link[rel=stylesheet]')].map(link=>`<link rel="stylesheet" href="${link.href.replaceAll('"','&quot;')}">`).join('');
    this.frame.srcdoc=`<!doctype html><html lang="tr"><head><meta name="viewport" content="width=device-width,initial-scale=1">${css}<style>html,body{margin:0;min-width:0;width:390px;height:780px;overflow:hidden}#invitation{display:block!important;position:relative!important;inset:auto!important;width:390px;height:780px;overflow-y:auto;overflow-x:hidden}#closeInvite,#musicBtn,audio{display:none!important}button,[data-modal]{pointer-events:none}.visual-frame{transform:none!important;opacity:1!important;clip-path:none!important}</style></head><body></body></html>`;
    this.frame.onload=()=>{this.ready=true;this.schedule()};
    for(const event of ['input','change'])form.addEventListener(event,e=>{const row=e.target.closest('.visual-editor-row');if(row){const item=LumaVisualLayers.items[Number(row.dataset.index)];if(item){this.focusedPosition=item.position;const section={'hero-background':'inviteHero','hero-foreground':'inviteHero','invitation-background':'inviteHero','sticker-story':'story','story-background':'story','sticker-details':'details','details-background':'details','sticker-memories':'memories','memories-background':'memories','sticker-exhibition':'exhibition','exhibition-background':'exhibition'}[item.position]||(!LumaVisualLayers.isBackground(item)?'exhibition':null);if(section)document.getElementById('mobilePreviewSection').value=section}}this.schedule()});
    document.getElementById('mobilePreviewSection').onchange=()=>{this.following=true;this.render()};
    // Follow what is being edited: envelope settings show the envelope (ribbon and cover colours the
    // ribbon cover), everything else shows the invitation, at the part a colour belongs to.
    for(const event of ['focusin','input'])form.addEventListener(event,e=>{const section=this.sectionFor(e.target);if(section)this.showSection(section)});
    // The phone rests while the full-screen preview is open, and catches up when it closes.
    let wasHidden=true;new MutationObserver(()=>{const hidden=document.getElementById('invitation').classList.contains('hidden');if(hidden&&!wasHidden)this.schedule();wasHidden=hidden}).observe(document.getElementById('invitation'),{attributes:true,attributeFilter:['class']});
    this.observer=new MutationObserver(()=>this.schedule());this.observer.observe(document.getElementById('inviteEditorView'),{attributes:true,attributeFilter:['class']});
  },
  COLOR_SECTIONS:{hero_text:'inviteHero',details_background:'details',memory_background:'memories',memory_text:'memories',badge_background:'memories',badge_text:'memories',button_background:'inviteHero',button_text:'inviteHero',countdown_background:'inviteCountdown',countdown_text:'inviteCountdown',heading:'story',text:'story'},
  sectionFor(target){
    if(!target?.closest||target.closest('.visual-editor-row'))return null;
    const current=document.getElementById('mobilePreviewSection').value;
    if(target.closest('.opening-style-panel')){
      const style=target.id==='openingStyle'?target.value:document.getElementById('openingStyle').value;
      if(window.LumaScenes?.has(style))return 'opening-scene';
      if(target.id==='openingStyle'&&target.value!=='envelope')return 'inviteHero';
      if(style!=='envelope')return null;
      return ['paper_color','paper_color_hex','ribbon_color','ribbon_color_hex'].includes(target.id)||target.matches('[data-presentation=opening_hand]')?'opening-gatefold':'opening-envelope';
    }
    if(target.closest('.invitation-colors-panel')){
      const key=target.dataset.paletteColor||(target.id||'').replace(/^palette_/,'').replace(/_hex$/,'');
      return this.COLOR_SECTIONS[key]||(current.startsWith('opening-')?'inviteHero':null);
    }
    if(target.closest('.editor-panel'))return current.startsWith('opening-')?'inviteHero':null;
    return null;
  },
  closedViews(){
    const style=document.getElementById('openingStyle').value;
    return window.LumaScenes?.has(style)?['opening-scene']:style==='envelope'?['opening-envelope','opening-gatefold']:[];
  },
  // The list offers only the closed views the chosen opening has.
  syncOpeningOptions(){
    window.LumaGatePortrait?.sync();
    const select=document.getElementById('mobilePreviewSection'),available=this.closedViews();
    for(const option of select.options)if(option.value.startsWith('opening-'))option.hidden=!available.includes(option.value);
    if(select.value.startsWith('opening-')&&!available.includes(select.value)){select.value=available[0]||'inviteHero';this.following=true}
  },
  showSection(section){
    const select=document.getElementById('mobilePreviewSection');
    if(select.value===section)return;
    select.value=section;this.following=true;this.render();
  },
  // The closed view is the opening's first screen; the open one returns to the part shown before.
  showClosed(closed){
    const select=document.getElementById('mobilePreviewSection'),first=this.closedViews()[0];
    if(closed){if(first)this.showSection(first);return}
    if(select.value.startsWith('opening-'))this.showSection(this.lastOpen||'inviteHero');
  },
  updateSwitch(){
    const value=document.getElementById('mobilePreviewSection').value,closed=value.startsWith('opening-');
    if(!closed)this.lastOpen=value;
    document.querySelectorAll('.preview-switch [data-preview]').forEach(button=>button.setAttribute('aria-pressed',String((button.dataset.preview==='closed')===closed)));
    const group=document.querySelector('.preview-switch');if(group)group.hidden=!this.closedViews().length;
  },
  schedule(){clearTimeout(this.timer);this.timer=setTimeout(()=>this.render(),120)},
  render(){
    this.syncOpeningOptions();this.updateSwitch();
    if(!this.ready||document.getElementById('inviteEditorView').classList.contains('hidden'))return;
    const original=document.getElementById('invitation');if(!original.classList.contains('hidden'))return;
    const data=invitationContentFromForm();applyInvitationContent(data);
    if(dateInput.value){const date=new Date(dateInput.value);if(!Number.isNaN(date.getTime()))updateDateContent(date)}
    const doc=this.frame.contentDocument,old=doc.getElementById('invitation'),scroll=old?.scrollTop||0,clone=original.cloneNode(true);clone.classList.remove('hidden');clone.removeAttribute('inert');clone.setAttribute('aria-hidden','false');clone.querySelectorAll('audio,#closeInvite,#musicBtn,.background-motion-viewport').forEach(el=>el.remove());
    if(document.body.classList.contains('guest-draft'))clone.querySelectorAll('.rsvp-nav,.hero-rsvp,#calendarBtn,#uploadDisabledNote,#watchSlideshowBtn').forEach(el=>el.remove());
    clone.querySelectorAll('*').forEach(el=>{for(const attribute of [...el.attributes])if(attribute.name.startsWith('on'))el.removeAttribute(attribute.name)});
    const section=document.getElementById('mobilePreviewSection').value;
    this.freeze(clone,original);
    if(section==='opening-scene'){
      const opening=LumaScenes.buildOpening({name:data.names,appearance:LumaEnvelope.readEditor(),lang:data.language});
      this.freeze(opening);opening.removeAttribute('aria-modal');opening.querySelector('button').tabIndex=-1;opening.style.cursor='default';
      doc.body.replaceChildren(clone,opening);this.lastSection=section;this.following=false;return;
    }
    if(section.startsWith('opening-')){
      const opening=LumaCeremony.buildLayer({name:data.names,date:dateInput.value,appearance:LumaEnvelope.readEditor()});
      opening.removeAttribute('aria-modal');opening.querySelector('.opening-instruction').remove();
      const first=section==='opening-envelope';opening.querySelectorAll(first?'.s2-stage,.env-pocket':'.s1-stage,.s1-front').forEach(el=>el.remove());
      opening.style.position='absolute';opening.style.inset='0';opening.style.overflow='hidden';
      opening.querySelector('.opening-track').style.height='100%';opening.querySelector('.opening-scene').style.cssText='position:absolute;inset:0;width:100%;height:100%';
      opening.querySelectorAll('.ribbon-pull').forEach(el=>el.remove());
      this.freeze(opening);doc.body.replaceChildren(clone,opening);this.lastSection=section;this.following=false;return;
    }
    doc.body.replaceChildren(clone);clone.scrollTo({top:scroll,behavior:'instant'});
    if(this.following||this.lastSection!==document.getElementById('mobilePreviewSection').value)this.goToSection();
    window.LumaScenes?.watch(clone);window.LumaLookStickers?.watch(clone);
  },
  // This frame runs no scripts, so a canvas shows nothing in it: a picture of what was painted takes its place.
  freeze(target,source=target){
    const painted=[...source.querySelectorAll('canvas')];
    [...target.querySelectorAll('canvas')].forEach((canvas,index)=>{
      const image=document.createElement('img'),from=painted[index];if(!from.wanted)return;image.alt='';image.className=canvas.className;canvas.replaceWith(image);
      const show=(tries=0)=>{if(from.shown&&from.shown===from.wanted)image.src=from.toDataURL('image/webp');else if(tries<40)setTimeout(()=>show(tries+1),150)};
      show();
    });
  },
  goToSection(){
    if(!this.ready)return;const doc=this.frame.contentDocument,section=document.getElementById('mobilePreviewSection').value,target=section==='exhibition'?(doc.querySelector(`.visual-slot[data-position="${this.focusedPosition}"]`)||doc.querySelector('.visual-slot')):(doc.getElementById(section)?.classList.contains('hidden')?doc.getElementById('details'):doc.getElementById(section));if(!target)return;
    const scroller=doc.getElementById('invitation');
    scroller.scrollTo({top:scroller.scrollTop+target.getBoundingClientRect().top-scroller.getBoundingClientRect().top,behavior:'instant'});
    this.lastSection=section;this.following=false;
  }
};
