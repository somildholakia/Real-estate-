import { mountFloorPreview } from "./floor-preview.js";
import { properties, amenities, tourNotes } from "./catalog.js";
import { restore, persist, median, estimatedPayment, localDate, dateLabel, isDate, makeViewingCalendar } from "./toolkit.js";
const heroFloor=document.getElementById('heroFloor');
if(heroFloor)mountFloorPreview(heroFloor,{inline:true});
const byId=id=>document.getElementById(id);
const filters=byId('filters'),cards=byId('cards'),savedButton=byId('saved'),sort=byId('sort'),detail=byId('detail'),money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}),integer=new Intl.NumberFormat('en-US');
const key='haven-key-saved-v1';
function readSaved(){try{const data=JSON.parse(localStorage.getItem(key));return new Set(Array.isArray(data)?data.filter(id=>properties.some(p=>p.id===id)):[])}catch{return new Set()}}
const saved=readSaved();
const fields=['location','type','price','beds'];
const toolbox=byId('toolbox'), toolContent=byId('toolContent');
const shareParams=new URLSearchParams(location.search), sharedCompare=shareParams.has('compare')?shareParams.get('compare').split(','):null;
const comparisons=new Set((sharedCompare||restore('compares',[],Array.isArray)).filter(id=>properties.some(p=>p.id===id)).slice(0,3));
const privateNotes=new Map(restore('notes',[],Array.isArray).filter(pair=>Array.isArray(pair)&&properties.some(p=>p.id===pair[0])&&typeof pair[1]==='string').map(([id,value])=>[id,value.slice(0,160)]));
let compact=restore('compact',false,v=>typeof v==='boolean');
let savedSearches=restore('searches',[],Array.isArray).filter(v=>v&&typeof v.name==='string'&&typeof v.search==='string').slice(0,8);
const validSlots=new Set(['Weekday morning','Weekday afternoon','Weekend afternoon']);
let agenda=restore('agenda',[],Array.isArray).filter(v=>v&&properties.some(p=>p.id===v.id)&&isDate(v.date)&&validSlots.has(v.slot)).slice(0,12);

function selectValue(field,value){
 const element=field==='order'?sort:filters.elements[field];
 if(typeof value==='string'&&[...element.options].some(o=>o.value===value))element.value=value;else element.selectedIndex=0;
}
function el(type,text,attrs={}){const node=document.createElement(type);if(text)node.textContent=text;for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;}
function notice(id,message){byId(id).textContent=message;}
async function writeShare(url, feedback, label){
 try{await navigator.clipboard.writeText(url.href);if(feedback.isConnected)feedback.textContent=label+' link copied.';}
 catch{if(!feedback.isConnected)return;const address=el('input','',{type:'url',value:url.href,readonly:'','aria-label':'Shareable '+label.toLowerCase()+' address'});feedback.replaceChildren(address);address.focus();address.select();}
}


function restoreFilters(){const query=new URLSearchParams(location.search);for(const field of [...fields,'order']){selectValue(field,query.get(field));}return Object.fromEntries(new FormData(filters));}
function rememberFilters(){const query=new URLSearchParams(location.search);for(const field of fields){if(selected[field])query.set(field,selected[field]);else query.delete(field);}if(sort.value!=='featured')query.set('order',sort.value);else query.delete('order');const search=query.toString();history.replaceState(null,'',location.pathname+(search?'?'+search:'')+location.hash);}
let selected=restoreFilters(),onlySaved=false,opener,noteChanged=false;

function view(){const items=properties.filter(p=>(!onlySaved||saved.has(p.id))&&(!selected.location||selected.location===p.location)&&(!selected.type||selected.type===p.type)&&(!selected.price||p.price<=Number(selected.price))&&(!selected.beds||p.beds>=Number(selected.beds))); if(sort.value==='low')items.sort((a,b)=>a.price-b.price);if(sort.value==='high')items.sort((a,b)=>b.price-a.price);return items}
function render(){const items=view();const segment=fields.filter(key=>selected[key]).map(key=>[...filters.elements[key].options].find(o=>o.value===selected[key])?.textContent).filter(Boolean);byId('reset').hidden=segment.length===0&&sort.value==='featured';byId('pickedFilters').hidden=segment.length===0;byId('pickedFilters').textContent=segment.length?'Filters: '+segment.join(' · '):'';const next=document.createDocumentFragment();byId('compareCount').textContent=String(comparisons.size);cards.classList.toggle('compact',compact);byId('layout').setAttribute('aria-pressed',String(compact));const mid=median(items.map(p=>p.price));byId('market').textContent=mid==null?'No market snapshot for this selection.':'Median asking price: '+money.format(mid)+' · Sample listings only';byId('results').textContent=items.length+' '+(items.length===1?'property':'properties')+(onlySaved?' in your shortlist':' available');byId('listTitle').textContent=onlySaved?'Your saved properties':'Selected properties';byId('empty').hidden=Boolean(items.length);byId('empty').querySelector('p').textContent=onlySaved?'No saved homes match this view. Clear the filters to see the full collection.':'No listings match this selection. Change the filters to see more homes.';savedButton.setAttribute('aria-pressed',String(onlySaved));byId('savedCount').textContent=String(saved.size);
for(const [idx,p] of items.entries()){const f=byId('cardTemplate').content.cloneNode(true), img=f.querySelector('img'), star=f.querySelector('.favorite');img.src='assets/'+p.image;img.alt=p.alt;if(idx===0){img.loading='eager';}f.querySelector('.card').dataset.property=p.id;f.querySelector('.tag').textContent=p.tag;f.querySelector('.card-location').textContent=p.location+' · '+p.type;f.querySelector('h3 a').textContent=p.name;f.querySelector('.metrics').textContent=p.beds+' beds  ·  '+p.baths+' baths  ·  '+integer.format(p.size)+' sq ft';f.querySelector('.price').textContent=money.format(p.price);
if(onlySaved&&privateNotes.has(p.id))f.querySelector('.card-body').append(el('p',privateNotes.get(p.id),{class:'shortlist-note'}));
const choose=f.querySelector('.compare-item');function paintCompare(){const active=comparisons.has(p.id);choose.setAttribute('aria-pressed',String(active));choose.setAttribute('aria-label',(active?'Remove from comparison: ':'Compare ')+p.name);choose.textContent=active?'Comparing':'Compare';}paintCompare();
choose.addEventListener('click',()=>{if(comparisons.has(p.id))comparisons.delete(p.id);else if(comparisons.size<3)comparisons.add(p.id);else{notice('catalogStatus','Comparison is full. Remove a property before adding another.');openTool('compare');return;}persist('compares',[...comparisons]);paintCompare();notice('compareCount',String(comparisons.size));});

updateStar(star,p);star.addEventListener('click',()=>{if(saved.has(p.id)){saved.delete(p.id);}else saved.add(p.id);try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{} if(onlySaved){render();savedButton.focus()}else{updateStar(star,p);byId('savedCount').textContent=String(saved.size)}});
for(const link of f.querySelectorAll('.detail-link')){link.href='#property='+p.id;link.addEventListener('click',()=>{opener=link;if(location.hash===link.hash)openProperty(p);});}next.append(f);}cards.replaceChildren(next);
}
function updateStar(star,p){const on=saved.has(p.id);star.textContent=on?'♥':'♡';star.setAttribute('aria-pressed',String(on));star.setAttribute('aria-label',(on?'Remove ':'Save ')+p.name+(on?' from shortlist':''));}
function openProperty(p){if(detail.open&&detail.dataset.id===p.id)return;detail.dataset.id=p.id;noteChanged=false;
detail.querySelector('#detailContent').innerHTML='<div class="dialog-toolbar"><button class="dialog-close" type="button" aria-label="Close property" autofocus>×</button></div><div class="dialog-top"><img src="assets/'+p.image+'" alt="'+p.alt+'" width="720" height="335"></div><div class="dialog-body"><p class="card-location">'+p.location+' · '+p.type+'</p><h2 id="detailTitle">'+p.name+'</h2><strong class="price">'+money.format(p.price)+'</strong><p class="description">'+p.description+'</p><div class="dialog-facts"><span>'+p.beds+' bedrooms</span><span>'+p.baths+' bathrooms</span><span>'+integer.format(p.size)+' sq ft</span></div><details class="amenity-panel"><summary>Features at a glance</summary><ul>'+amenities[p.id].map(f=>'<li>'+f+'</li>').join('')+'</ul></details><div class="detail-actions"><button class="outline share-link" type="button">Share this property</button><p class="share-feedback" role="status"></p></div><div class="sample-floor"></div><div class="sample-tour"></div><div class="note-panel"></div><form class="dialog-form"><p>This is a fictional listing. Try the enquiry workflow without sending any personal information.</p><div class="enquiry-options"><label>WHAT WOULD YOU LIKE TO DO?<select name="intent" required><option value="">Select an enquiry type</option><option>Request a viewing</option><option>Ask about the property</option><option>Request a property brochure</option></select></label><label>PREFERRED DEMO WINDOW<select name="slot" disabled><option value="">Select a window</option><option>Weekday morning</option><option>Weekday afternoon</option><option>Weekend afternoon</option></select></label><label class="viewing-date" hidden>PROPOSED DATE<input type="date" name="date" disabled></label></div><button type="submit" class="button">Preview enquiry</button><button type="button" class="outline add-to-plan" hidden>Add to viewing plan</button><p class="confirmation" role="status"></p></form></div>';
detail.querySelector('.dialog-close').addEventListener('click',()=>detail.close());const form=detail.querySelector('form'),status=detail.querySelector('.confirmation'), plan=form.querySelector('.add-to-plan'), date=form.elements.date;date.min=localDate();const latest=new Date();latest.setDate(latest.getDate()+120);date.max=localDate(latest);
detail.querySelector('.share-link').addEventListener('click',()=>{const url=new URL(location.href);url.search='';url.hash='property='+p.id;writeShare(url,detail.querySelector('.share-feedback'),'Property');});
if(p.id==='willow-ridge')mountFloorPreview(detail.querySelector('.sample-floor'));
const guide=detail.querySelector('.sample-tour'), ideas=tourNotes[p.id];
if(ideas){const disclosure=el('details','',{class:'amenity-panel'}), summary=el('summary','Neighborhood & viewing notes');disclosure.append(summary);for(const [title,key] of [['Fictional neighborhood','setting'],['Start the sample tour here','focus'],['Worth checking in person','consider']]){const section=el('section','',{class:'tour-item'});section.append(el('h3',title),el('p',ideas[key]));disclosure.append(section);}guide.append(disclosure);}
const note=detail.querySelector('.note-panel'), label=el('label','Private shortlist note'), input=el('textarea','',{maxlength:'160',rows:'2',placeholder:'What would you like to remember?'}), saveNote=el('button','Save private note',{type:'button',class:'outline'}), noteStatus=el('p','',{role:'status'});
input.value=privateNotes.get(p.id)||'';label.append(input);note.append(label,el('p','Up to 160 characters. Stays in this browser; do not enter contact details.'),saveNote,noteStatus);
saveNote.onclick=()=>{noteChanged=true;const value=input.value.trim();if(value){privateNotes.set(p.id,value);saved.add(p.id);try{localStorage.setItem(key,JSON.stringify([...saved]));}catch{}}else privateNotes.delete(p.id);const stored=persist('notes',[...privateNotes]);noteStatus.textContent=value?(stored?'Note added to your shortlist.':'Note saved for this visit only.'):'Note removed.';if(!onlySaved)byId('savedCount').textContent=String(saved.size);};
function invalidate(){status.textContent='';plan.hidden=true;}form.elements.intent.addEventListener('change',()=>{const viewing=form.elements.intent.value==='Request a viewing';form.elements.slot.disabled=!viewing;form.elements.slot.required=viewing;date.disabled=!viewing;date.required=viewing;date.closest('label').hidden=!viewing;if(!viewing){form.elements.slot.value='';date.value='';}invalidate();});form.elements.slot.addEventListener('change',invalidate);date.addEventListener('change',invalidate);
form.addEventListener('submit',e=>{e.preventDefault();const slot=form.elements.slot.value;status.textContent='Demo enquiry prepared for '+p.name+': '+form.elements.intent.value+(slot?' ('+slot+', '+dateLabel(date.value)+')':'')+'. Nothing was sent.';plan.hidden=!slot;});plan.addEventListener('click',()=>{if(!form.reportValidity()||!validSlots.has(form.elements.slot.value))return;const entry={id:p.id,date:date.value,slot:form.elements.slot.value};if(agenda.some(a=>a.id===entry.id&&a.date===entry.date&&a.slot===entry.slot)){status.textContent='That visit is already in your viewing plan.';return;}if(agenda.length>=12){status.textContent='Your viewing plan is full (12 visits). Remove one before adding another.';return;}agenda.push(entry);const stored=persist('agenda',agenda);status.textContent='Added to your viewing plan.'+(stored?'':' Changes will last only for this visit.')+' Nothing was booked.';plan.hidden=true;});if(!detail.open)detail.showModal();
const floor=detail.querySelector('.floor-preview');if(floor&&location.hash==='#property='+p.id&&new URLSearchParams(location.search).get('preview')==='floor'){
 floor.open=true;requestAnimationFrame(()=>{if(detail.open&&floor.isConnected){detail.scrollTop+=floor.getBoundingClientRect().top-detail.getBoundingClientRect().top-52;floor.querySelector('summary').focus({preventScroll:true});}});
}}
function syncHash(){const property=properties.find(p=>location.hash==='#property='+p.id);if(property)openProperty(property);else if(detail.open)detail.close();}
detail.addEventListener('close',()=>{if(detail.open)return;if(location.hash.startsWith('#property=')){const url=new URL(location.href);url.searchParams.delete('preview');url.hash='listings';history.replaceState(null,'',url);}const target=opener?.getAttribute('href'), style=opener?.closest('h3')?'h3 .detail-link':'.card-bottom .detail-link';opener=undefined;
if(noteChanged){if(onlySaved)render();else{const p=properties.find(item=>item.id===detail.dataset.id),card=cards.querySelector('[data-property="'+detail.dataset.id+'"]');if(p&&card)updateStar(card.querySelector('.favorite'),p);byId('savedCount').textContent=String(saved.size);}}
if(target){[...cards.querySelectorAll(style)].find(a=>a.getAttribute('href')===target)?.focus({preventScroll:true});}else if(document.activeElement===document.body){byId('listTitle').focus({preventScroll:true});}});
filters.addEventListener('submit',e=>{e.preventDefault();selected=Object.fromEntries(new FormData(filters));rememberFilters();render();if(matchMedia('(max-width: 555px)').matches){byId('listTitle').focus({preventScroll:true});byId('listTitle').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}});
function clearFilters(){filters.reset();selected={location:'',type:'',price:'',beds:''};onlySaved=false;sort.selectedIndex=0;rememberFilters();render();filters.elements.location.focus();}byId('clear').addEventListener('click',clearFilters);byId('reset').addEventListener('click',clearFilters);
savedButton.addEventListener('click',()=>{onlySaved=!onlySaved;render();byId('listings').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
function openTool(kind){
 const titles={compare:'Compare properties',payment:'Monthly payment estimate',searches:'Saved searches',agenda:'Your viewing plan'};
 byId('toolTitle').textContent=titles[kind];toolContent.replaceChildren();
 if(kind==='compare')showComparison();
 if(kind==='payment')showPayment();
 if(kind==='searches')showSearches();
 if(kind==='agenda')showAgenda();
 if(!toolbox.open)toolbox.showModal();
}
function showComparison(){
 const list=[...comparisons].map(id=>properties.find(p=>p.id===id));
 toolContent.append(el('p','Compare up to three sample homes. Choose Compare on any property card.'));
 if(!list.length)return;
 const share=el('button','Share this comparison',{type:'button',class:'outline'}), shareFeedback=el('p','',{class:'share-feedback',role:'status'});
 share.onclick=()=>{const url=new URL(location.pathname,location.origin);url.searchParams.set('compare',[...comparisons].join(','));shareFeedback.textContent='';writeShare(url,shareFeedback,'Comparison');};toolContent.append(share,shareFeedback);
 const scroll=el('div','',{class:'comparison-scroll',tabindex:'0','aria-label':'Scrollable comparison'});
 const table=el('table'), caption=el('caption','Property feature comparison'), header=el('thead'), h=el('tr');
 h.append(el('th','Attribute',{scope:'col'}));for(const p of list)h.append(el('th',p.name,{scope:'col'}));header.append(h);table.append(caption,header);
 const body=el('tbody');const rows=[['Asking price',p=>money.format(p.price)],['Location',p=>p.location],['Type',p=>p.type],['Beds and baths',p=>p.beds+' / '+p.baths],['Size',p=>integer.format(p.size)+' sq ft'],['Cost per sq ft',p=>money.format(p.price/p.size)]];
 for(const [label,value] of rows){const row=el('tr');row.append(el('th',label,{scope:'row'}));for(const p of list)row.append(el('td',value(p)));body.append(row);}table.append(body);scroll.append(table);toolContent.append(scroll);
 const actions=el('div','',{class:'tool-rows'});for(const p of list){const button=el('button','Remove '+p.name,{type:'button',class:'outline'});button.onclick=()=>{comparisons.delete(p.id);persist('compares',[...comparisons]);render();openTool('compare');toolbox.querySelector('.dialog-close').focus();};actions.append(button);}toolContent.append(actions);
}
function showPayment(){
 toolContent.append(el('p','Illustrative principal and interest only. Excludes tax, insurance, HOA fees, and lender costs. Not a financing quote.'));
 const form=el('form','',{class:'tool-form'});form.innerHTML='<label>Asking price<select name="property"></select></label><label>Down payment (%)<input name="down" type="number" min="0" max="100" step="0.1" value="20" required></label><label>Annual interest (%)<input name="apr" type="number" min="0" max="25" step="0.01" value="6.5" required></label><label>Term (years)<select name="years"><option value="30">30</option><option value="20">20</option><option value="15">15</option><option value="10">10</option></select></label><button type="submit" class="button">Estimate payment</button><output class="payment-result" aria-live="polite"></output>';
 for(const p of properties)form.elements.property.append(el('option',p.name+' · '+money.format(p.price),{value:String(p.price)}));const output=form.querySelector('output');form.addEventListener('input',()=>{output.textContent='';});
 form.addEventListener('submit',e=>{e.preventDefault();const value=estimatedPayment(...['property','down','apr','years'].map(k=>Number(form.elements[k].value)));output.replaceChildren();if(value==null){output.textContent='Enter valid estimate inputs.';return;}const asking=Number(form.elements.property.value),down=Number(form.elements.down.value)/100*asking;output.append(el('strong',money.format(value)+' estimated monthly principal and interest'),el('small',money.format(down)+' down payment · '+money.format(asking-down)+' estimated principal'));});toolContent.append(form);
}
function showSearches(){
 toolContent.append(el('p','Save the filters and sort currently applied. Searches are stored in this browser.'));
 const form=el('form','',{class:'tool-form'}), label=el('label','Search name'), input=el('input','',{required:'',maxlength:'48',name:'name'});label.append(input);form.append(label,el('button','Save this search',{type:'submit',class:'button'}));
 const status=el('p','',{role:'status'}), list=el('ul','',{class:'tool-list'});toolContent.append(form,status,list);
 function display(){list.replaceChildren();if(!savedSearches.length)list.append(el('li','No saved searches yet.'));
 for(const item of savedSearches){const li=el('li'),apply=el('button',item.name,{type:'button',class:'outline'}),remove=el('button','Remove',{type:'button',class:'outline','aria-label':'Remove saved search '+item.name});
 apply.onclick=()=>{const params=new URLSearchParams(item.search);for (const field of [...fields,'order'])selectValue(field,params.get(field));selected=Object.fromEntries(new FormData(filters));onlySaved=false;rememberFilters();render();toolbox.close();byId('listings').scrollIntoView();};
 remove.onclick=()=>{savedSearches=savedSearches.filter(x=>x!==item);persist('searches',savedSearches);display();input.focus();status.textContent='Saved search removed.';};li.append(apply,remove);list.append(li);}}
 form.onsubmit=e=>{e.preventDefault();const name=input.value.trim();if(!name){status.textContent='Enter a short name.';return;}if(savedSearches.some(s=>s.name.toLowerCase()===name.toLowerCase())){status.textContent='A search with this name already exists.';return;}if(savedSearches.length>=8){status.textContent='Remove a saved search before adding another (8 maximum).';return;}savedSearches.push({name,search:location.search});const stored=persist('searches',savedSearches);input.value='';display();status.textContent=stored?'Search saved.':'Saved for this visit only.';};display();
}
function showAgenda(){
 toolContent.append(el('p','A private checklist stored in this browser. Dates are tentative; no bookings or messages are sent.'));
 const list=el('ul','',{class:'tool-list'});toolContent.append(list);
 if(!agenda.length){list.append(el('li','No visits planned. Open a property and preview a viewing enquiry to add one.'));return;}
 const exportButton=el('button','Download viewing calendar',{type:'button',class:'outline'});
 exportButton.onclick=()=>{const entries=agenda.map(entry=>({...entry,name:properties.find(p=>p.id===entry.id).name}));const calendar=makeViewingCalendar(entries),url=URL.createObjectURL(new Blob([calendar],{type:'text/calendar;charset=utf-8'}));const a=el('a','',{href:url,download:'haven-key-tentative-viewings.ics'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);};toolContent.append(exportButton);
 for(const entry of [...agenda].sort((a,b)=>a.date.localeCompare(b.date)||a.slot.localeCompare(b.slot))){const p=properties.find(x=>x.id===entry.id),li=el('li'),name=el('div',p.name),d=el('small',dateLabel(entry.date)+' · '+entry.slot);name.append(d);
 const remove=el('button','Remove',{type:'button',class:'outline','aria-label':'Remove visit to '+p.name});remove.onclick=()=>{agenda=agenda.filter(x=>x!==entry);persist('agenda',agenda);openTool('agenda');toolbox.querySelector('.dialog-close').focus();};li.append(name,remove);list.append(li);}
}
toolbox.querySelector('.dialog-close').onclick=()=>toolbox.close();
for(const kind of ['compare','payment','searches','agenda'])byId(kind).onclick=()=>openTool(kind);
byId('layout').onclick=()=>{compact=!compact;persist('compact',compact);render();};
sort.addEventListener('change',()=>{rememberFilters();render();});window.addEventListener('popstate',()=>{selected=restoreFilters();render();});window.addEventListener('hashchange',syncHash);render();syncHash();
if(sharedCompare&&comparisons.size&&!detail.open){openTool('compare');}

