async function proof(password){
 const bytes=s=>new TextEncoder().encode(s);
 const key=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveBits']);
 const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes('296d8f23a3905cba4adb1fdf083ecbe5'),iterations:600000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')
}
export function start({api,page,main,el,url,paint,imageURL,clean,edits,collection,version,bios,photos,error}){
 const sheet=el('link');sheet.rel='stylesheet';sheet.href='/editor.css?v=2';document.head.append(sheet);
 const dlg=el('dialog','panel');document.body.append(dlg);
 const home=page==='index'?'/':'/'+page;
 let key='',dirty=false,live=false,preview=false,writing=false,baseline=JSON.stringify(edits);
 const button=(label,action,cls='')=>{let b=el('button',cls,label);b.type='button';b.onclick=action;return b};
 const close=()=>dlg.close();
 const msg=el('p','notice');msg.setAttribute('role','status');
 const cancel=button('Cancel',()=>{location.href=home});
 const input=el('input');input.type='password';input.name='password';input.autocomplete='current-password';input.placeholder='Editor password';input.required=true;input.setAttribute('aria-label','Editor password');
 const form=el('form'),sign=el('button','dark','Edit this page');
 form.append(el('h2','','SImps site editor'),el('p','','Sign in to edit the page you’re viewing.'),input,msg,cancel,sign);
 dlg.append(form);dlg.showModal();input.focus();
 if(error){msg.textContent=error;sign.disabled=true;cancel.textContent='Back to site'}
 form.onsubmit=async e=>{
  e.preventDefault();sign.disabled=true;msg.textContent='Signing in…';
  try{const attempt=await proof(input.value);input.value='';const r=await api({action:'login',key:attempt});if(!r.ok)throw Error('Could not sign in.');key=attempt;close();begin()}
  catch(e){msg.textContent=e.message;input.focus()}finally{sign.disabled=false}
 };
 dlg.addEventListener('cancel',()=>{if(!live)location.href=home});
 const draftKey='simps-draft:'+page;
 const saveDraft=()=>{try{if(!dirty)localStorage.removeItem(draftKey);else localStorage.setItem(draftKey,JSON.stringify({version,edits}))}catch{}};
 const bar=el('div','tools'),state=el('span','state');state.setAttribute('role','status');
 const publish=button('Publish',async()=>{
  if(writing||!dirty)return;
  writing=true;publish.disabled=true;state.textContent='Publishing…';main.inert=true;bar.inert=true;
  try{const r=await api({action:'publish',key,edits,version});if(!r.ok)throw Error('Unable to publish.');
   version=r.version;baseline=JSON.stringify(edits);dirty=false;saveDraft();state.textContent='Published';
  }catch(e){state.textContent='Unsaved';alert(e.message)}finally{main.inert=false;bar.inert=false;writing=false;publish.disabled=!dirty}
 },'dark');
 publish.disabled=true;
 function mark(){dirty=JSON.stringify(edits)!==baseline;saveDraft();publish.disabled=!dirty;state.textContent=dirty?'Unsaved changes':'No changes'}
 const previewBtn=button('Preview',()=>{preview=!preview;previewBtn.textContent=preview?'Edit':'Preview';render()});
 const discard=button('Discard',()=>{if(!dirty||!confirm('Discard all unpublished changes on this page?'))return;Object.keys(edits).forEach(k=>delete edits[k]);Object.assign(edits,JSON.parse(baseline));render();mark()});
 function render(){
  const open=[...main.querySelectorAll('details')].map(x=>x.open);paint();main.querySelectorAll('details').forEach((x,i)=>x.open=!!open[i]);
  document.body.classList.toggle('editing',!preview);
  if(preview)return;
  main.querySelectorAll('[data-extra]').forEach(x=>{
   const item=edits.extra.find(e=>e.id===x.dataset.extra);
   x.append(button(item.top?'Move to bottom':'Move to top',()=>{item.top=!item.top;render();mark()},'add'),
   button('Remove section',()=>{if(!confirm('Remove this section?'))return;edits.extra=edits.extra.filter(e=>e!==item);delete edits[item.id];render();mark()},'add'))
  });
  main.querySelectorAll('[data-text]').forEach(x=>{
   const open=button('Format text',()=>richPanel(x),'format');x.before(open);
  });
  main.querySelectorAll('[data-text],[data-plain]').forEach(x=>{
   x.contentEditable=x.dataset.plain?'plaintext-only':'true';x.spellcheck=true;
   x.oninput=()=>{if(x.dataset.plain)edits[x.dataset.plain]=x.innerText;else{let safe=el('div');safe.append(...clean(x.innerHTML));edits[x.dataset.text]=safe.innerHTML}mark()};
   x.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
   x.ondrop=e=>e.preventDefault()
  });
  main.querySelectorAll('[data-collection]').forEach(x=>{let b=button(x.dataset.kind==='grid'?'+ Add member':'+ Add slide',()=>photoPanel(null,x),'add');const sort=button('Reorder',()=>sortPanel(x),'add');x.after(b,sort)});
  const tools=el('div','extra-tools');
  tools.append(button('+ Text section',()=>{let id='extra-'+crypto.randomUUID();(edits.extra??=[]).push({kind:'text',id});render();mark();main.querySelector('[data-extra="'+id+'"]').scrollIntoView({block:'center'})},'add'),button('+ Photo section',()=>photoPanel(null,null),'add'));main.append(tools);
 }
 function begin(){
  live=true;dlg.replaceChildren();document.body.prepend(bar);
  const act=(name,cmd)=>{let b=button(name,()=>document.execCommand(cmd));b.onmousedown=e=>e.preventDefault();return b};
  const link=button('Link',()=>{const s=getSelection();if(!s.rangeCount||!s.toString()||!s.anchorNode.parentElement.closest('[data-text]')){alert('Select the words you want to link.');return}
   const dest=prompt('Enter a link starting with https://, / or mailto:. Leave blank to remove.');if(dest===null)return;
   if(!dest)document.execCommand('unlink');else if(/^(https:\/\/|\/[^/]|mailto:)/.test(dest)&&url(dest))document.execCommand('createLink',false,url(dest));else alert('Use https://, / or mailto:.')});
  link.onmousedown=e=>e.preventDefault();
  bar.append(el('strong','','SImps'),state,act('Bold','bold'),act('Italic','italic'),link,act('Undo','undo'),discard,previewBtn,publish,button('Exit',()=>{location.href=home}));
  try{const saved=JSON.parse(localStorage.getItem(draftKey));if(saved&&saved.version===version&&confirm('Restore your unpublished changes from this browser?')){Object.assign(edits,saved.edits);mark()}}catch{}
  render();if(!dirty)state.textContent='Click text or photos';
  main.addEventListener('click',e=>{
   if(preview)return;
   const img=e.target.closest('img[data-img]')||e.target.closest('.grid button')?.querySelector('img');
   if(img){e.preventDefault();e.stopPropagation();photoPanel(img,img.closest('[data-collection]'))}
   else if(e.target.closest('a')){e.preventDefault();e.stopPropagation()}
  },true);
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
 }
  const libs={};
 function loadLib(path){
  return libs[path]??=new Promise((ok,no)=>{const script=el('script');script.src='https://cdn.jsdelivr.net/npm/'+path;script.onload=ok;script.onerror=()=>{delete libs[path];no(Error('Could not load this tool. You can still edit directly on the page.'))};document.head.append(script)})
 }
 async function richPanel(target){
  const outer=el('div','wide'),editor=el('div'),note=el('p','notice','Loading editor…'),apply=el('button','dark','Apply');
  apply.disabled=true;outer.append(el('h2','','Format text'),editor,note,button('Cancel',close),apply);dlg.replaceChildren(outer);dlg.showModal();
  try{
   if(!document.querySelector('#quill-theme')){const style=el('link');style.id='quill-theme';style.rel='stylesheet';style.href='https://cdn.jsdelivr.net/npm/quill@2.0.3/dist/quill.snow.css';document.head.append(style)}
   await loadLib('quill@2.0.3/dist/quill.js');if(!outer.isConnected)return;
   const q=new window.Quill(editor,{theme:'snow',formats:['header','bold','italic','underline','strike','link','list','align','blockquote'],modules:{toolbar:[[{header:[1,2,3,false]}],['bold','italic','underline','strike'],[{align:[]}],[{list:'ordered'},{list:'bullet'}],['blockquote','link','clean']],history:{userOnly:true}}});
   q.clipboard.dangerouslyPasteHTML(target.innerHTML,'silent');q.history.clear();
   note.replaceChildren(button('Undo',()=>q.history.undo()),button('Redo',()=>q.history.redo()));
   apply.disabled=false;apply.onclick=()=>{
    const safe=el('div');safe.append(...clean(q.getSemanticHTML()));edits[target.dataset.text]=safe.innerHTML;target.replaceChildren(...safe.childNodes);close();mark()
   }
  }catch(e){note.textContent=e.message}
 }
 async function sortPanel(group){
  const id=group.dataset.collection,items=edits[id+'-list']||collection(id),panel=el('div','wide'),cards=el('div','sort-cards'),info=el('p','','Drag photos into order, or use the arrow buttons.');
  items.forEach(([src,name],i)=>{
   const card=el('div','sort-card'),img=el('img');img.src=photos[src]?'/'+photos[src]:imageURL(src);img.alt=name||'';img.draggable=false;card.dataset.i=i;
   const up=button('←',()=>{if(card.previousElementSibling)card.previousElementSibling.before(card)});
   const down=button('→',()=>{if(card.nextElementSibling)card.nextElementSibling.after(card)});
   up.setAttribute('aria-label','Move earlier');down.setAttribute('aria-label','Move later');card.append(img,el('span','',name||'Slide '+(i+1)),up,down);cards.append(card)
  });
  panel.append(el('h2','',group.dataset.kind==='grid'?'Reorder members':'Reorder slideshow'),info,cards,button('Cancel',close),button('Apply',()=>{edits[id+'-list']=[...cards.children].map(c=>items[Number(c.dataset.i)]);close();render();mark()},'dark'));dlg.replaceChildren(panel);dlg.showModal();
  try{await loadLib('sortablejs@1.15.6/Sortable.min.js');if(cards.isConnected)window.Sortable.create(cards,{animation:140,handle:'img',ghostClass:'moving',delay:100,delayOnTouchOnly:true})}catch{info.textContent='Use the arrows to change the order.'}
 }

 function photoPanel(img,group){
  const id=img?.dataset.img,groupId=group?.dataset.collection,idx=img&&group?Number(id.split('-img').pop()):-1;
  const photo=el('img','thumb'),link=el('input'),alt=el('input'),file=el('input'),notice=el('p','notice'),sheet=el('form');
  file.type='file';file.accept='image/png,image/jpeg,image/webp';link.placeholder='https://… or /photos/example.webp';alt.value=img?.alt||'';alt.placeholder='Photo description';
  const bio=el('textarea');bio.value=img?.dataset.bio||'';bio.rows=3;bio.placeholder='Shown when someone opens the headshot';
  let chosen=img?.getAttribute('src')||'';if(chosen)photo.src=chosen;
  const groupList=()=>{let list=structuredClone(edits[groupId+'-list']||collection(groupId));
   return list.map((item,i)=>{let k=groupId+'-img'+i;let patch=edits[k];if(patch){item=[patch.url,patch.alt,null,null];delete edits[k]}return item})};
  const finish=()=>{close();render();mark()};
  const apply=el('button','dark','Apply');
  file.onchange=async()=>{
   const f=file.files[0];if(!f)return;
   apply.disabled=true;
   try{const bmp=await createImageBitmap(f),c=el('canvas'),k=Math.min(1,1200/Math.max(bmp.width,bmp.height));c.width=Math.round(bmp.width*k);c.height=Math.round(bmp.height*k);c.getContext('2d').drawImage(bmp,0,0,c.width,c.height);bmp.close();
    let value=c.toDataURL('image/webp',.78);if(value.length>135000)value=c.toDataURL('image/webp',.53);
    if(value.length>140000)throw Error('Large photo. Upload it to GitHub and paste its public URL.');
    chosen=value;photo.src=chosen;link.value='';notice.textContent='Ready to apply.'
   }catch(e){notice.textContent=e.message}finally{apply.disabled=false}
  };
  const field=(text,control)=>{let l=el('label','',text);l.append(control);return l};
  sheet.append(el('h2','',img?'Edit photo':'Add photo'),photo,field(group?.dataset.kind==='grid'?'Member name':'Alt text',alt));if(group?.dataset.kind==='grid')sheet.append(field('Bio',bio));sheet.append(field('Choose a small photo',file),field('Or enter a photo URL',link),notice);
  if(group&&img){
   const move=by=>{let list=groupList();let [item]=list.splice(idx,1);list.splice(idx+by,0,item);edits[groupId+'-list']=list;finish()};
   if(idx>0)sheet.append(button('Move earlier',()=>move(-1)));
   const len=group.querySelectorAll('img').length;
   if(idx<len-1)sheet.append(button('Move later',()=>move(1)));
   if(len>1)sheet.append(button('Remove',()=>{if(confirm('Remove this photo from the page?')){let list=groupList();list.splice(idx,1);edits[groupId+'-list']=list;finish()}}))
  }
  sheet.append(button('Cancel',close),apply);
  sheet.onsubmit=e=>{e.preventDefault();let src=imageURL(link.value.trim()||chosen);if(!src){notice.textContent='Please choose a photo or provide an HTTPS URL.';return}
   if(group){if(group.dataset.kind==='grid'&&!alt.value.trim()){notice.textContent='Enter a member name.';return}
    let list=groupList();list[idx<0?list.length:idx]=[src,alt.value.trim(),null,null,bio.value];edits[groupId+'-list']=list}
   else if(!img){const id='extra-'+crypto.randomUUID();(edits.extra??=[]).push({id,kind:'photo',src,alt:alt.value.trim()})}
   else edits[id]={url:src,alt:alt.value.trim()};
   finish()};
  dlg.replaceChildren(sheet);dlg.showModal()
 }
}
