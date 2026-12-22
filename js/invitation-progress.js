/* Invitation checklist: saved progress comes from the event, never from browser storage. */
window.LumaInvitationProgress={
  keys:['appearance','colors','date','details'],
  init(){
    this.dirty={};
    const form=document.getElementById('inviteEditorForm');
    form.addEventListener('input',event=>this.handleEdit(event));form.addEventListener('change',event=>this.handleEdit(event));
    document.getElementById('contentTheme').addEventListener('change',()=>{LumaPresentation.confirmations.colors=false;this.dirty.colors=true;this.render()});
    document.getElementById('resetInvitationColors').addEventListener('click',()=>{LumaPresentation.confirmations.colors=false;this.dirty.colors=true;this.render()});
    this.render();
  },
  handleEdit(event){
    if(event.target.closest('.opening-style-panel')){LumaPresentation.confirmations.appearance=false;this.dirty.appearance=true}
    if(event.target.closest('.invitation-colors-panel')){LumaPresentation.confirmations.colors=false;this.dirty.colors=true}
    if(event.target.id==='eventDateInput')this.dirty.date=true;
    if(['contentCoupleNames','contentVenue','contentLocation'].includes(event.target.id))this.dirty.details=true;
    this.render();
  },
  markSaved(){this.dirty={};this.render()},
  state(inv,meta){
    const presentation=inv?.presentation||{},saved=presentation.editor_saved===true,date=inv?.event_date;
    const appearance=saved&&(presentation.appearance_confirmed===true||inv.opening_style&&inv.opening_style!=='classic'||presentation.paper_style&&presentation.paper_style!=='none'||presentation.button_radius!=null);
    const colors=saved&&(presentation.colors_confirmed===true||inv.design_theme&&inv.design_theme!=='romantic'||Object.keys(inv.palette||{}).length>0);
    return {appearance:Boolean(appearance),colors:Boolean(colors),date:Boolean(saved&&date&&!Number.isNaN(new Date(date).getTime())),details:Boolean(saved&&(inv?.name||'').trim()&&((inv?.venue||'').trim()||(inv?.city||'').trim()))};
  },
  // The sealed envelope is the default now, so only a change from the loaded opening counts as a choice.
  openingChanged(){const select=document.getElementById('openingStyle');return Boolean(select)&&select.value!==(select.dataset?.loaded||'envelope')},
  draftState(){
    const date=document.getElementById('eventDateInput').value,name=document.getElementById('contentCoupleNames').value.trim(),venue=document.getElementById('contentVenue').value.trim(),city=document.getElementById('contentLocation').value.trim();
    return {appearance:Boolean(LumaPresentation.confirmations.appearance||this.openingChanged()||LumaPresentation.readEditor().paper_style!=='none'||LumaPresentation.readEditor().button_radius!=null),colors:Boolean(LumaPresentation.confirmations.colors||document.getElementById('contentTheme').value!=='romantic'||Object.keys(LumaInvitationColors.readEditor()).length),date:Boolean(date&&!Number.isNaN(new Date(date).getTime())),details:Boolean(name&&(venue||city))};
  },
  displayState(saved,draft,dirty){return Object.fromEntries(this.keys.map(key=>[key,dirty?.[key]?draft[key]:saved[key]]))},
  // "Devam" on a step confirms the choices made there.
  confirm(step){
    const key={look:'colors',opening:'appearance'}[step];if(!key)return;
    LumaPresentation.confirmations[key]=true;this.dirty[key]=true;this.render();
  },
  render(){
    if(!this.dirty)return;
    const freshDraft=typeof guestDraftPending!=='undefined'&&guestDraftPending;
    const inv=freshDraft?null:window.LumaEventData?.cache?.invitation,meta=freshDraft?null:typeof currentEventMeta==='function'?currentEventMeta():null;
    window.LumaEditorSteps?.update(this.displayState(this.state(inv,meta),this.draftState(),this.dirty));
  }
};
