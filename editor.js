async function proof(password){
 const bytes=s=>new TextEncoder().encode(s);
 const key=await crypto.subtle.importKey('raw',bytes(password),'PBKDF2',false,['deriveBits']);
 const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:bytes('296d8f23a3905cba4adb1fdf083ecbe5'),iterations:600000,hash:'SHA-256'},key,256);
 return Array.from(new Uint8Array(raw),n=>n.toString(16).padStart(2,'0')).join('')
}
export function start({api,page,main,el,url,paint,imageURL,clean,edits,collection,version,error}){
 const sheet=el('link');sheet.rel='stylesheet';sheet.href='/editor.css';document.head.append(sheet);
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
 const bar=el('div','tools'),state=el('span','state');state.setAttribute('role','status');
 const publish=button('Publish',async()=>{
  if(writing||!dirty)return;
  writing=true;publish.disabled=true;state.textContent='Publishing…';main.inert=true;bar.inert=true;
  try{const r=await api({action:'publish',key,edits,version});if(!r.ok)throw Error('Unable to publish.');
   version=r.version;baseline=JSON.stringify(edits);dirty=false;state.textContent='Published';
  }catch(e){state.textContent='Unsaved';alert(e.message)}finally{main.inert=false;bar.inert=false;writing=false;publish.disabled=!dirty}
 },'dark');
 publish.disabled=true;
 function mark(){dirty=JSON.stringify(edits)!==baseline;publish.disabled=!dirty;state.textContent=dirty?'Unsaved changes':'No changes'}
 const previewBtn=button('Preview',()=>{preview=!preview;previewBtn.textContent=preview?'Edit':'Preview';render()});
 const discard=button('Discard',()=>{if(!dirty||!confirm('Discard all unpublished changes on this page?'))return;Object.keys(edits).forEach(k=>delete edits[k]);Object.assign(edits,JSON.parse(baseline));render();mark()});
 function render(){
  const open=[...main.querySelectorAll('details')].map(x=>x.open);paint();main.querySelectorAll('details').forEach((x,i)=>x.open=!!open[i]);
  document.body.classList.toggle('editing',!preview);
  if(preview)return;
  main.querySelectorAll('[data-text],[data-plain]').forEach(x=>{
   x.contentEditable=x.dataset.plain?'plaintext-only':'true';x.spellcheck=true;
   x.oninput=()=>{if(x.dataset.plain)edits[x.dataset.plain]=x.innerText;else{let safe=el('div');safe.append(...clean(x.innerHTML));edits[x.dataset.text]=safe.innerHTML}mark()};
   x.onpaste=e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData.getData('text/plain'))};
   x.ondrop=e=>e.preventDefault()
  });
  main.querySelectorAll('[data-collection]').forEach(x=>{let b=button(x.dataset.kind==='grid'?'+ Add member':'+ Add slide',()=>photoPanel(null,x),'add');x.after(b)});
 }
 function begin(){
  live=true;dlg.replaceChildren();document.body.prepend(bar);
  const act=(name,cmd)=>{let b=button(name,()=>document.execCommand(cmd));b.onmousedown=e=>e.preventDefault();return b};
  const link=button('Link',()=>{const s=getSelection();if(!s.rangeCount||!s.toString()||!s.anchorNode.parentElement.closest('[data-text]')){alert('Select the words you want to link.');return}
   const dest=prompt('Enter a link starting with https://, / or mailto:. Leave blank to remove.');if(dest===null)return;
   if(!dest)document.execCommand('unlink');else if(/^(https:\/\/|\/[^/]|mailto:)/.test(dest)&&url(dest))document.execCommand('createLink',false,url(dest));else alert('Use https://, / or mailto:.')});
  link.onmousedown=e=>e.preventDefault();
  bar.append(el('strong','','SImps'),state,act('Bold','bold'),act('Italic','italic'),link,act('Undo','undo'),discard,previewBtn,publish,button('Exit',()=>{location.href=home}));
  render();state.textContent='Click text or photos';
  main.addEventListener('click',e=>{
   if(preview)return;
   const img=e.target.closest('img[data-img]')||e.target.closest('.grid button')?.querySelector('img');
   if(img){e.preventDefault();e.stopPropagation();photoPanel(img,img.closest('[data-collection]'))}
   else if(e.target.closest('a')){e.preventDefault();e.stopPropagation()}
  },true);
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
 }
 function photoPanel(img,group){
  const id=img?.dataset.img,groupId=group?.dataset.collection,idx=img&&group?Number(id.split('-img').pop()):-1;
  const photo=el('img','thumb'),link=el('input'),alt=el('input'),file=el('input'),notice=el('p','notice'),sheet=el('form');
  file.type='file';file.accept='image/png,image/jpeg,image/webp';link.placeholder='https://… or /photos/example.webp';alt.value=img?.alt||'';alt.placeholder='Photo description';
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
  sheet.append(el('h2','',img?'Edit photo':'Add photo'),photo,field(group?.dataset.kind==='grid'?'Member name':'Alt text',alt),field('Choose a small photo',file),field('Or enter a photo URL',link),notice);
  if(group&&img){
   const move=by=>{let list=groupList();let [item]=list.splice(idx,1);list.splice(idx+by,0,item);edits[groupId+'-list']=list;finish()};
   if(idx>0)sheet.append(button('Move earlier',()=>move(-1)));
   const len=group.querySelectorAll('img').length;
   if(idx<len-1)sheet.append(button('Move later',()=>move(1)));
   if(len>1)sheet.append(button('Remove',()=>{if(confirm('Remove this photo from the page?')){let list=groupList();list.splice(idx,1);edits[groupId+'-list']=list;finish()}}))
  }
  sheet.append(button('Cancel',close),apply);
  sheet.onsubmit=e=>{e.preventDefault();let src=imageURL(link.value.trim()||chosen);if(!src){notice.textContent='Please choose a photo or provide an HTTPS URL.';return}
   if(group){let list=groupList();list[idx<0?list.length:idx]=[src,alt.value.trim(),null,null];edits[groupId+'-list']=list}
   else edits[id]={url:src,alt:alt.value.trim()};
   finish()};
  dlg.replaceChildren(sheet);dlg.showModal()
 }
}
