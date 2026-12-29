import {bios} from '/original.js';
const service='https://script.google.com/macros/s/AKfycbw2xj36M3keEnUTwHtgxgbeu-Z878rtFiey88hyT6Xl-2c8S2HN0mol_BqxSME6XlQgdw/exec';
const $=s=>document.querySelector(s), main=$('#page');
const page=new URLSearchParams(location.search).get('page')||'index';
const home=!document.body.classList.contains('sub');
function inside(link){
 if(!link||link.startsWith('#'))return link;
 const dest=new URL(link,location.origin);
 if(dest.origin===location.origin&&/^\/[a-z0-9-]*$/.test(dest.pathname))return './'+(dest.pathname==='/'?'':'?page='+dest.pathname.slice(1))+dest.hash;
 return link
}
const el=(tag,cls='',text='')=>{let n=document.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
const url=v=>{try{const u=new URL(v,location.origin);if(u.hostname==='www.stanfordimprovisors.com')return u.pathname+u.search+u.hash;return ['https:','mailto:'].includes(u.protocol)?u.href:''}catch{return ''}};
function imageURL(s){return typeof s==='string'&&(/^(https:\/\/|\/photos\/|data:image\/(webp|jpeg|png);base64,)/i.test(s))?s:''}
function clean(html){
 const t=document.createElement('template');t.innerHTML=html;
 function clone(n){
  if(n.nodeType===3)return document.createTextNode(n.nodeValue);
  if(!/^(P|DIV|BR|A|EM|I|B|STRONG|SPAN|H1|H2|H3|UL|OL|LI|U|S|BLOCKQUOTE)$/.test(n.nodeName))return document.createTextNode(n.textContent);
  let x=el(n.localName);
  if(n.nodeName==='A'&&n.getAttribute('href')){x.href=inside(url(n.getAttribute('href')));if(n.target==='_blank'){x.target='_blank';x.rel='noopener noreferrer'}}
  if(n.style.textAlign)x.style.textAlign=n.style.textAlign;
  for(const a of ['center','right','justify'])if(n.classList.contains('ql-align-'+a))x.style.textAlign=a;
  if(n.nodeName==='LI'&&n.getAttribute('data-list')==='bullet')x.style.listStyleType='disc';
  if(n.style.listStyleType==='disc')x.style.listStyleType='disc';
  if(n.style.textDecoration.includes('underline'))x.style.textDecoration='underline';
  x.append(...Array.from(n.childNodes,clone));return x
 }
 return Array.from(t.content.childNodes,clone)
}
async function api(payload){
 const res=await fetch(service+(payload?'':'?page='+encodeURIComponent(page)),{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',signal:AbortSignal.timeout(20000),...(payload?{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...payload,page})}:{})});
 if(!res.ok)throw Error('Editor service unavailable. Try again.');
 let d;try{d=await res.json()}catch{throw Error('The editor could not connect to Google. Please reload.')}
 if(d.error)throw Error(d.error);return d
}
$('#menu').onclick=e=>{let b=e.currentTarget;b.setAttribute('aria-expanded',b.getAttribute('aria-expanded')==='true'?'false':'true');b.textContent=b.textContent==='Menu'?'Close':'Menu'};
document.querySelectorAll('nav a').forEach(a=>{const target=new URL(a.href).searchParams.get('page');if(target===page||target==='past-shows'&&/^(past-shows-|spr-|fall-|win-)/.test(page))a.setAttribute('aria-current','page');a.addEventListener('click',()=>{$('#menu').setAttribute('aria-expanded','false');$('#menu').textContent='Menu'})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('#menu').setAttribute('aria-expanded','false');$('#menu').textContent='Menu'}});
const viewer=$('#viewer');
function zoom(img){let full=viewer.querySelector('img');full.src=img.src;full.alt=img.alt;const note=viewer.querySelector('div');note.replaceChildren();
 if(img.closest('.grid')){note.append(el('strong','',img.alt));if(img.dataset.bio)note.append(el('p','',img.dataset.bio))}
 viewer.showModal()}
viewer.onclick=()=>viewer.close();
function booking(){
 const form=el('form','booking'), fields=['First Name','Last Name','Email Address','What is your event? Will this be a performance or workshop?','Range of Dates and Times','Location','Estimate of how many attendees','Any other details, questions, or concerns?'];
 fields.forEach((f,i)=>{let label=el('label','',f+(i===7?' (optional)':' (required)')),input=el(i===7||i===3?'textarea':'input');if(i===2)input.type='email';input.required=i!==7;input.name='field'+i;input.maxLength=700;label.append(input);form.append(label)});
 const btn=el('button','primary','Open email draft'),copy=el('button','copyit','Copy request');copy.type='button';form.append(btn,copy);
 const text=()=>fields.map((f,i)=>f+'\n'+(form.elements['field'+i].value||'None')).join('\n\n');
 copy.onclick=async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(text());copy.textContent='Copied. Paste it into an email to us.'}catch{copy.textContent='Copying is blocked here. Use the email draft.'}};
 const info=el('small','','No email app on this computer? Copy your request and send it to '),mail=el('a','','simpsbooking@gmail.com');mail.href='mailto:simpsbooking@gmail.com';info.append(mail,'.');form.append(info);
 form.onsubmit=e=>{e.preventDefault();const body=text();location.href=mail.href+'?subject=SImps%20booking%20request&body='+encodeURIComponent(body)};return form
}
let photos,source,edits={},version=0;
function textBlock(value,id){let d=el('div','rich');d.dataset.text=id;d.append(...clean(edits[id]??value));return d}
function display(b,id){
 let type=b.type,d=el('div',type);
 if(type==='section')d=el('section');
 if(type==='col'){if(!b.w)return document.createDocumentFragment();d.style.setProperty('--w',b.w)}
 if(b.items){b.items.forEach((child,i)=>d.append(display(child,id+'-'+i)));return d}
 if(type==='text')return textBlock(b.html,id);
 if(type==='booking')return booking();
 if(type==='faq'){b.qs.forEach(([title,content],i)=>{let row=el('details'),key=id+'-q'+i,head=el('summary','',edits[key]??title);head.dataset.plain=key;row.append(head,textBlock(content,id+'-a'+i));d.append(row)});return d}
 if(!b.images)return d;
 const reel=type==='strip'||type==='stacked',rack=reel?el('div','track '+type):d;
 if(reel){d.className='reel';d.append(rack)}
 let list=b.images;
 if(type==='grid'||type==='strip'){d.dataset.collection=id;d.dataset.kind=type;list=edits[id+'-list']||list}
 list.forEach(([src,alt,dims,href,bio],i)=>{
  const key=id+'-img'+i, change=edits[key]||{},img=el('img');
  img.dataset.img=key;img.alt=change.alt??alt??'';img.decoding='async';
  img.loading=i<2&&type==='strip'?'eager':'lazy';
  if(i===0&&type==='strip')img.fetchPriority='high';
  const [w,h]=(dims||'').split('x').map(Number);
  if(w&&h&&!change.url){img.width=w;img.height=h;img.style.setProperty('--natural',w+'px')}
  img.src=imageURL(change.url)|| (photos[src]?'/'+photos[src]:imageURL(src));
  if(type==='instagram'){let a=el('a');a.href=url(href||b.url);a.append(img);rack.append(a)}
  else if(type==='season'){let a=el('a','season '+b.side);a.href=inside(url(b.url));let note=el('div','',edits[key+'-title']??b.title),year=el('span','',note.textContent);year.dataset.plain=key+'-title';note.replaceChildren(year,el('b','','See more'));a.append(img,note);d=a}
  else if(type==='grid'){img.dataset.bio=bio??bios[photos[src]||src.replace(/^\//,'')]??'';
  let card=el('button');card.type='button';card.setAttribute('aria-label',img.alt);card.append(img,el('span','',img.alt));card.onclick=()=>zoom(img);rack.append(card)}
  else if(reel){img.onclick=()=>zoom(img);rack.append(img)}
  else{let box=el(b.url?'a':'button','photo');if(b.url){box.href=inside(url(b.url));box.setAttribute('aria-label',img.alt||b.url.replaceAll('-',' ').slice(1))}else{box.setAttribute('aria-label',img.alt||'View full size');box.onclick=()=>zoom(img)}box.append(img);rack.append(box)}
 });
 if(reel&&list.length>1){
  let pos=0,meter=el('div','meter','1 / '+list.length);
  function go(n){pos=(n+list.length)%list.length;rack.scrollTo({left:rack.children[pos].offsetLeft});meter.textContent=(pos+1)+' / '+list.length}
  rack.addEventListener('scrollend',()=>{let nearest=0;for(let i=1;i<list.length;i++)if(Math.abs(rack.scrollLeft-rack.children[i].offsetLeft)<Math.abs(rack.scrollLeft-rack.children[nearest].offsetLeft))nearest=i;pos=nearest;meter.textContent=(pos+1)+' / '+list.length});
  for(const step of [-1,1]){let b=el('button','arrow '+(step<0?'prev':'next'),step<0?'‹':'›');b.setAttribute('aria-label',step<0?'Previous Slide':'Next Slide');b.onclick=()=>go(pos+step);d.append(b)}
  if(type==='stacked')d.append(meter);
 }
 return d
}
function paint(){
 main.replaceChildren(...source.sections.map((s,i)=>display(s,'s'+i)));
 for(const item of edits.extra||[]){
  const wrap=el('section','extra');wrap.dataset.extra=item.id;
  if(item.kind==='text')wrap.append(textBlock('<h2>New section</h2><p>Write here.</p>',item.id));
  else if(item.kind==='photo'){const im=el('img');im.dataset.img=item.id;im.src=imageURL(edits[item.id]?.url||item.src);im.alt=edits[item.id]?.alt||item.alt||'';wrap.append(im)}
  if(item.top)main.prepend(wrap);else main.append(wrap)
 }
 if(page==='fall-22-filmprov-noir'){const f=el('iframe','film');f.title='Filmprov Noir playlist';f.src='https://www.youtube-nocookie.com/embed/videoseries?list=PLayti2SdTKY2YCtxgplntTGslpF4uDFeK';f.loading='lazy';f.allowFullscreen=true;main.append(f)}
}
function collection(key){let block={items:source.sections};for(const n of key.slice(1).split('-'))block=block.items[Number(n)];return block.images}

const items=['A 24-hour aquarium.','A haunted car wash.','A sauna on Mars.','A very quiet rave.','A failed magic school.','A bar for bees.','An underwater DMV.','The last Blockbuster.','A pirate dentist’s office.','A wedding at CoHo.','A dining hall at 3 a.m.','An IKEA with no exits.','A fountain on campus.','A very small opera house.','A divorced dad convention.','A vampire blood drive.','A suburban moon base.','A dog’s quinceañera.'];
if(home){
 let last=0;
 $('#shuffle').onclick=()=>{let n=(last+1+Math.floor(Math.random()*(items.length-1)))%items.length;last=n;
 const strong=$('#suggestion');strong.textContent=items[n];if(!matchMedia('(prefers-reduced-motion: reduce)').matches)strong.animate([{transform:'translateY(5px) rotate(-2deg)',opacity:.2},{transform:'none',opacity:1}],{duration:240})};
}
function refresh(){
 if(!home){
  paint();
  if(page==='hire-us'){const h=main.querySelector('h1');if(h?.textContent.trim()==='Hire Us')h.textContent='Book us';document.title='Book us — The SImps'}
  const back=el('a','back','← Back to the SImps');back.href='./';
  if(/^(fall-|win-|spr-)/.test(page)){back.textContent='← All seasons';back.href='?page=past-shows'}
  main.append(back);
  return
 }
 const holder=$('.headshots'),roster=display(source.sections[2].items[0].items[0].items[1],'s2-0-0-1');
 holder.classList.add('grid');holder.replaceChildren(...roster.childNodes);
 const about=textBlock(source.sections[1].items[0].items[1].items[0].html,'s1-0-1-0');
 const intro=about.querySelector('p');
 if(edits['s1-0-1-0']!==undefined&&intro) $('.copy').replaceChildren(...intro.cloneNode(true).childNodes);
 const history=$('#history');history.replaceChildren();
 if(edits['s1-0-1-0']!==undefined){history.append(...Array.from(about.querySelectorAll('p,ul,h1,h2,blockquote')).slice(1))}
 else{
  history.append(el('p','','Patricia Ryan Madson founded the Stanford Improvisors in 1991. We study, teach, and perform improv at Stanford and around the Bay Area.'),
  el('p','','Some of us play characters. Others improvise the score or the lights. It all happens in the same room, at the same time, with you.'))
 }
 const updates=$('#updates');updates.replaceChildren();
 for(const item of edits.extra||[]){if(item.kind==='text')updates.append(textBlock('',item.id));if(item.kind==='photo'){const img=el('img');img.alt=edits[item.id]?.alt||item.alt||'';img.src=imageURL(edits[item.id]?.url||item.src);updates.append(img)}}
}
async function boot(){
 if(!/^[a-z0-9-]+$/.test(page)){location.replace('./');return}
 const remote=api().catch(()=>null);
 const [pages,map]=await Promise.all(['pages','photos'].map(s=>fetch('/'+s+'.json').then(r=>r.json())));
 photos=map;source=Object.hasOwn(pages,page)?pages[page]:null;
 if(!source){main.replaceChildren(el('p','loading','Page not found. Choose a page from the menu.'));return}
 $('#edit').href=home?'/edit.html':'/'+page+'?edit';
 if(!home)document.title=source.title;
 refresh();
 if(home&&location.hash){const dest=document.getElementById(location.hash.slice(1));dest?.scrollIntoView({behavior:'instant'})}
 const latest=await remote;
 if(latest&&latest.edits&&Object.keys(latest.edits).length){edits=latest.edits;refresh()}
}
boot().catch(()=>{const dest=home?$('.headshots'):main;const fallback=el('a','plain','Open the original site ↗');fallback.href='/';dest.replaceChildren(fallback)});
