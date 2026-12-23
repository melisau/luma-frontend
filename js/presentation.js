/* Optional paper stationery and event-owner photo exhibitions. */
window.LumaPresentation={
  confirmations:{appearance:false,colors:false},
  defaults:{event_type:'wedding',font:'classic',look:'',stickers:'none',age:null,car:'racer',trip:'ship',opening_hand:'gloved',paper_style:'none',paper_texture:'cotton',paper_color:'#F5F0E6',paper_text:'#354634',paper_target:'details',photo_layout:'stacked',photo_columns:2,section_transition:'none',transition_target:'all',transition_color:'#F5F0E6',opening_background_color:'',opening_text_color:'',button_radius:null},
  init(){
    const panel=document.createElement('section');panel.className='editor-panel presentation-panel';
    const options=values=>Object.entries(values).map(([value,label])=>`<option value="${value}">${label}</option>`).join('');
    panel.innerHTML=`<div class="editor-panel-head"><span>✧</span><div><h2>Kâğıt ve fotoğraf sergisi</h2><p>Davetiye bilgileri ve size ait fotoğraflar için isteğe bağlı görünüm.</p></div></div><div class="content-fields"><label class="editor-field"><span>Bilgi kâğıdının kesimi</span><select data-presentation="paper_style">${options({none:'Kâğıt kullanma',straight:'Düz kesim',arch:'Kemer kesim',wave:'Dalgalı kenarlar',deckle:'El yapımı · Doğal kenarlar',ticket:'Dekoratif · Oyuklu kesim'})}</select></label><label class="editor-field"><span>Kâğıt dokusu</span><select data-presentation="paper_texture">${options({cotton:'Pamuklu sanat kâğıdı',floral:'Çiçek kabartmalı'})}</select></label><label class="editor-field"><span>Kâğıdın kullanılacağı alan</span><select data-presentation="paper_target">${options({details:'Etkinlik detayları',hero:'Kapaktaki davetiye bilgileri',all:'Kapak, hikâye ve detaylar'})}</select></label><label class="editor-field"><span>Kâğıt rengi · HEX</span><input data-presentation="paper_color" pattern="#[0-9a-fA-F]{6}" maxlength="7"></label><label class="editor-field"><span>Kâğıt üzerindeki yazı rengi · HEX</span><input data-presentation="paper_text" pattern="#[0-9a-fA-F]{6}" maxlength="7"></label><label class="editor-field"><span>Fotoğraf sergisi</span><select data-presentation="photo_layout">${options({hidden:'Fotoğraf sergisini gösterme',stacked:'Tek tek · Dikey',grid:'Yan yana · Çerçeve sergisi',asymmetric:'Asimetrik · Küçük–büyük / büyük–küçük'})}</select></label><label class="editor-field"><span>Sergide sütun sayısı</span><select data-presentation="photo_columns"><option value="2">2 sütun</option><option value="3">3 sütun</option><option value="4">4 sütun · Mobilde de yan yana</option></select></label><div class="editor-field"><span>İlk zarf ekranı arka planı</span><div class="color-code-row"><input id="openingBackgroundPicker" type="color" value="#17352B" aria-label="Zarf dışındaki zemin rengi, renk seçici"><input data-presentation="opening_background_color" class="color-hex-input" pattern="#[0-9a-fA-F]{6}" maxlength="7" placeholder="Varsayılan" aria-label="Zarf dışındaki zemin rengi, HEX kodu (boş: varsayılan)"></div></div><div class="editor-field"><span>İlk zarf ekranı yazı rengi</span><div class="color-code-row"><input id="openingTextPicker" type="color" value="#E0C998" aria-label="Zarfın üstündeki yazıların rengi, renk seçici"><input data-presentation="opening_text_color" class="color-hex-input" pattern="#[0-9a-fA-F]{6}" maxlength="7" placeholder="Varsayılan" aria-label="Zarfın üstündeki yazıların rengi, HEX kodu (boş: varsayılan)"></div></div><label class="editor-field"><span>Bölüm geçiş dokusu</span><select data-presentation="section_transition">${options({none:'Geçiş dokusu kullanma',torn:'Yırtık kâğıt',wave:'Dalgalı kâğıt'})}</select></label><label class="editor-field"><span>Geçişin kullanılacağı alan</span><select data-presentation="transition_target">${options({all:'Tüm bölüm araları',hero:'Kapaktan sonra',story:'Hikâyeden sonra',details:'Detaylardan sonra',memories:'Anı bölümünden önce',exhibition:'Sergiden sonra'})}</select></label><label class="editor-field"><span>Geçiş kâğıdının rengi · HEX</span><input data-presentation="transition_color" pattern="#[0-9a-fA-F]{6}" maxlength="7"></label></div><p class="visual-help">Sergiye eklemek istediğiniz fotoğrafları “Görsel katmanlar ve fotoğraflar” alanında aynı bölüme yerleştirin. Her fotoğrafın çerçevesini ayrı seçebilir, çerçevesiz bırakabilir veya fotoğrafı kaldırabilirsiniz.</p><div class="paper-sample invitation-paper"><p>Bir davetiniz var.</p><small>Kâğıt görünümü önizlemesi</small></div>`;
    document.querySelector('.visual-editor').after(panel);
    LumaVisualLayers.attachExhibition(panel);
    panel.querySelectorAll('[data-presentation]').forEach(input=>input.addEventListener('input',()=>this.preview()));
    const backdrop=document.querySelector('[data-presentation=opening_background_color]');document.getElementById('envelope_color')?.closest('.editor-field')?.after(backdrop.closest('.editor-field'));
    document.getElementById('openingBackgroundPicker').oninput=e=>{backdrop.value=e.target.value.toUpperCase();this.preview()};
    // The text above the envelope sits right next to the envelope colour, so both are picked together.
    const openingText=document.querySelector('[data-presentation=opening_text_color]');document.getElementById('envelope_color')?.closest('.editor-field')?.after(openingText.closest('.editor-field'));
    document.getElementById('openingTextPicker').oninput=e=>{openingText.value=e.target.value.toUpperCase();this.preview()};
    const buttonField=document.createElement('label');buttonField.className='editor-field';
    buttonField.innerHTML='<span>Davetiyedeki düğmelerin köşeleri</span><select id="buttonRadiusPreset"><option value="">Varsayılan</option><option value="0">Keskin · 0 px</option><option value="8">Hafif yuvarlak · 8 px</option><option value="16">Yuvarlak · 16 px</option><option value="999">Kapsül</option><option value="custom">Özel değer</option></select><input type="number" data-presentation="button_radius" min="0" max="999" step="1" placeholder="Özel değer (px) · boş: varsayılan" aria-label="Buton köşe yarıçapı, piksel">';
    // Button shape belongs to the invitation (stage 2), not to the envelope.
    const colorGrid=document.querySelector('.invitation-colors-panel .invitation-color-grid');if(colorGrid)colorGrid.after(buttonField);else document.getElementById('openingStyle').closest('.editor-field').after(buttonField);
    const radius=buttonField.querySelector('input'),preset=buttonField.querySelector('select');
    preset.onchange=()=>{if(preset.value==='custom'){radius.focus();return}radius.value=preset.value;this.preview()};
    radius.oninput=()=>this.preview();
    const handField=document.createElement('label');handField.className='editor-field';
    handField.innerHTML='<span>Kurdeleyi açan eller</span><select data-presentation="opening_hand"><option value="gloved">Klasik · Beyaz eldivenli</option><option value="witch" hidden>Cadı elleri (eski seçim)</option></select>';
    document.querySelector('.envelope-customization').appendChild(handField);
    handField.querySelector('select').oninput=()=>this.preview();
    // The age on the candles, the balloons and the car: next to the name it is otherwise read from.
    const ageField=document.createElement('label');ageField.className='editor-field age-field';
    ageField.innerHTML='<span>Yaş (isteğe bağlı)</span><input type="number" data-presentation="age" min="1" max="120" step="1" inputmode="numeric" placeholder="Boşsa isimdeki yaş kullanılır">';
    document.getElementById('contentCoupleNames').closest('.editor-field').after(ageField);
    ageField.querySelector('input').oninput=()=>this.preview();
    // The race can be driven by different cars, shown in the colour that is chosen.
    const carField=document.createElement('div');carField.className='editor-field car-field';
    carField.innerHTML=`<span id="carFieldLabel">Araba çeşidi</span><input type="hidden" data-presentation="car"><div class="car-choices" role="group" aria-labelledby="carFieldLabel">${Object.entries(window.LumaBirthday?.CARS||{}).map(([key,label])=>`<button type="button" data-car="${key}" aria-pressed="false"><img alt="" width="60" height="120"><b>${label}</b></button>`).join('')}</div>`;
    document.querySelector('.envelope-customization').prepend(carField);
    carField.addEventListener('click',event=>{const button=event.target.closest('[data-car]');if(!button)return;carField.querySelector('input').value=button.dataset.car;this.preview()});
    // One trip theme, five kinds of trip.
    const tripField=document.createElement('label');tripField.className='editor-field trip-field hidden';
    tripField.innerHTML=`<span>Gezi çeşidi</span><select data-presentation="trip">${options(Object.fromEntries(Object.entries(window.LumaParty?.TRIPS||{ship:['Gemi turu']}).map(([key,names])=>[key,names[0]])))}</select>`;
    document.querySelector('.envelope-customization').prepend(tripField);
    tripField.querySelector('select').oninput=()=>this.preview();
    document.getElementById('paper_color')?.addEventListener('input',()=>this.syncCars());
    document.getElementById('openingStyle').addEventListener('change',()=>this.preview());
    this.fillEditor({});
  },
  fillEditor(settings={}){const data={...this.defaults,...settings};this.confirmations={appearance:settings.appearance_confirmed===true,colors:settings.colors_confirmed===true};document.querySelectorAll('[data-presentation]').forEach(input=>input.value=data[input.dataset.presentation]);this.preview();window.LumaInvitationProgress?.render();window.LumaLooks?.render()},
  readEditor(){return {...Object.fromEntries([...document.querySelectorAll('[data-presentation]')].map(input=>[input.dataset.presentation,input.dataset.presentation==='photo_columns'?Number(input.value):input.dataset.presentation==='age'?(Number(input.value)>=1?Math.min(120,Math.floor(Number(input.value))):null):input.dataset.presentation==='button_radius'?(input.value===''?null:Math.min(999,Math.max(0,Number(input.value)))):input.value])),editor_saved:true,appearance_confirmed:this.confirmations.appearance,colors_confirmed:this.confirmations.colors}},
  decorate(target,data){target.dataset.paper=data.paper_style;target.dataset.paperTexture=data.paper_texture;target.style.setProperty('--paper-color',/^#[0-9a-f]{6}$/i.test(data.paper_color)?data.paper_color:this.defaults.paper_color);target.style.setProperty('--paper-ink',/^#[0-9a-f]{6}$/i.test(data.paper_text)?data.paper_text:this.defaults.paper_text)},
  preview(){const data=this.readEditor();const preset=document.getElementById('buttonRadiusPreset');const radius=data.button_radius===null?'':String(data.button_radius);preset.value=['','0','8','16','999'].includes(radius)?radius:'custom';document.getElementById('openingBackgroundPicker').value=/^#[0-9a-f]{6}$/i.test(data.opening_background_color||'')?data.opening_background_color:'#17352B';document.getElementById('openingTextPicker').value=/^#[0-9a-f]{6}$/i.test(data.opening_text_color||'')?data.opening_text_color:'#E0C998';const sample=document.querySelector('.paper-sample');this.decorate(sample,data);sample.classList.toggle('hidden',data.paper_style==='none');
    const openingEnabled=document.getElementById('openingStyle').value==='envelope';
    this.syncOpeningFields();this.syncCars();
    document.querySelector('.trip-field').classList.toggle('hidden',!window.LumaScenes?.EDITOR?.[document.getElementById('openingStyle').value]?.trips);
    document.querySelector('.age-field').classList.toggle('hidden',!window.LumaScenes?.EDITOR?.[document.getElementById('openingStyle').value]?.age);
    for(const key of ['opening_background_color','opening_text_color'])document.querySelector(`[data-presentation=${key}]`).closest('.editor-field').classList.toggle('hidden',!openingEnabled);
    for(const key of ['paper_texture','paper_target','paper_color','paper_text'])document.querySelector(`[data-presentation=${key}]`).closest('.editor-field').classList.toggle('hidden',data.paper_style==='none');
    for(const key of ['transition_target','transition_color'])document.querySelector(`[data-presentation=${key}]`).closest('.editor-field').classList.toggle('hidden',data.section_transition==='none');
    const columns=document.querySelector('[data-presentation=photo_columns]');columns.disabled=data.photo_layout!=='grid';columns.closest('.editor-field').classList.toggle('hidden',data.photo_layout!=='grid');
    window.LumaEditorPreview?.schedule()},
  syncCars(){
    const field=document.querySelector('.car-field'),shown=Boolean(window.LumaScenes?.EDITOR?.[document.getElementById('openingStyle').value]?.cars);
    field.classList.toggle('hidden',!shown);if(!shown)return;
    const chosen=field.querySelector('input').value||'racer',color=document.getElementById('paper_color')?.value;
    for(const button of field.querySelectorAll('[data-car]')){button.setAttribute('aria-pressed',String(button.dataset.car===chosen));const src=window.LumaBirthday.carImage(button.dataset.car,color),image=button.querySelector('img');if(image.getAttribute('src')!==src)image.src=src}
  },
  // Each opening shows only the settings it uses; the paper colour is named after what it paints.
  syncOpeningFields(){
    const style=document.getElementById('openingStyle').value,theme=window.LumaScenes?.EDITOR?.[style],envelope=style==='envelope';
    const fields=document.querySelector('.envelope-customization'),note=document.querySelector('.opening-description');
    fields.classList.toggle('hidden',!envelope&&!theme);note.classList.toggle('hidden',!envelope&&!theme);
    if(fields.dataset.opening===style||(!envelope&&!theme))return;
    fields.dataset.opening=style;
    const field=id=>document.getElementById(id)?.closest('.editor-field');
    for(const id of ['envelope_color','ribbon_color'])field(id)?.classList.toggle('hidden',Boolean(theme)&&!theme.fields.includes(id));
    document.querySelector('[data-presentation=opening_hand]')?.closest('.editor-field').classList.toggle('hidden',Boolean(theme));
    field('seal_motif')?.classList.toggle('hidden',Boolean(window.LumaScenes?.THEMES&&Object.values(LumaScenes.THEMES).some(item=>item.editor===theme)&&theme));
    const label=field('paper_color')?.querySelector('span');if(label)label.textContent=theme?theme.paper:'Kurdeleli kapak rengi';
    note.textContent=theme?theme.note:'Bu ayarlar yalnızca “Mühürlü Zarf” açılışında görünür. İlk zarfı ve kurdeleli kapağı mobil önizlemeden inceleyebilirsiniz.';
  },
  apply(settings={}){
    const data={...this.defaults,...settings};this.current=data;
    const invitationEl=document.getElementById('invitation');if(invitationEl)invitationEl.dataset.font=['classic','modern','script','clean'].includes(data.font)?data.font:'classic';
    for(const el of [document.getElementById('invitation'),document.getElementById('modal')]){if(!el)continue;if(data.button_radius!==null&&Number.isFinite(Number(data.button_radius))){el.dataset.buttonRadius='custom';el.style.setProperty('--invite-button-radius',Math.min(999,Math.max(0,Number(data.button_radius)))+'px')}else{delete el.dataset.buttonRadius;el.style.removeProperty('--invite-button-radius')}}
    document.querySelectorAll('#invitation .invitation-paper').forEach(el=>{el.classList.remove('invitation-paper');delete el.dataset.paper;delete el.dataset.paperTexture;el.style.removeProperty('--paper-color');el.style.removeProperty('--paper-ink')});
    if(data.paper_style!=='none'){
      const selectors={details:'#details,.logistics-section',hero:'.hero-copy',all:'.hero-copy,#story,#details,.logistics-section'};
      document.querySelectorAll('#invitation '+selectors[data.paper_target].split(',').join(',#invitation ')).forEach(el=>{el.classList.add('invitation-paper');this.decorate(el,data)});
    }
    document.querySelectorAll('.visual-slot').forEach(slot=>{slot.dataset.layout=data.photo_layout;slot.dataset.columns=data.photo_columns;slot.style.setProperty('--exhibition-columns',data.photo_columns)});
    document.querySelectorAll('.section-paper-transition').forEach(el=>el.remove());
    if(data.section_transition!=='none'){const selectors={all:'#invitation > .invite-section,#inviteHero,#invitation > .invite-countdown',hero:'#inviteHero',story:'#story',details:'#details',memories:'#memories',exhibition:'.visual-slot'};document.querySelectorAll(selectors[data.transition_target]).forEach(section=>{if(section.classList.contains('hidden')||getComputedStyle(section).display==='none')return;const edge=document.createElement('div');edge.className='section-paper-transition';edge.dataset.cut=data.section_transition;edge.setAttribute('aria-hidden','true');edge.style.setProperty('--transition-paper',data.transition_color);if(data.transition_target==='memories')section.before(edge);else section.after(edge)})}

  }
};
