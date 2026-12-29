const bands = [...document.querySelectorAll('.band')];
const panel = document.querySelector('dialog');
const title = panel.querySelector('h2');
const photo = panel.querySelector('.photo');
const headings = ['SHOWS','STANFORD WORKSHOPS','HIRE US','SIMPS'];
const photos = ['mouth','hand','phone','mouth'];

function highlight(band){
  bands.forEach(link => link.classList.toggle('active',link === band));
}
bands.forEach((band,index)=>{
  // Pointer movement instead of CSS hover avoids switching panels under a stationary pointer.
  band.addEventListener('pointermove',event=>{
    if(event.pointerType === 'mouse' && !panel.open) highlight(band);
  });
  band.addEventListener('focus',()=>{
    if (band.matches(':focus-visible')) highlight(band);
  });
  band.addEventListener('keydown',event=>{
    const offset = {ArrowDown:1,ArrowUp:-1}[event.key];
    if(offset){
      event.preventDefault();
      bands[(index+offset+bands.length)%bands.length].focus();
    }
    if(event.key===' '){event.preventDefault();band.click()}
  });
  let previewOnly=false;
  band.addEventListener('pointerdown',event=>{
    previewOnly=event.pointerType==='touch' && !band.classList.contains('active') && !event.target.closest('.arrow');
  });
  band.addEventListener('click',event=>{
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    highlight(band);
    if(previewOnly && event.detail){previewOnly=false;return}
    history.pushState({detail:true},'',band.hash);
    renderRoute();
  });
});
function renderRoute(){
  const links=[...bands,document.querySelector(".since")];const index=links.findIndex(b=>b.hash===location.hash);
  if(index<0){
    if(panel.open) panel.close();
    return;
  }
  const band=links[index];
  const section=band.hash.slice(1);
  if (index<3) highlight(band);
  panel.className=section;
  panel.querySelectorAll('section').forEach(el=>el.hidden=el.id!=='info-'+section);
  photo.className='photo '+photos[index];
  title.setAttribute('aria-label',headings[index]);
  title.innerHTML=(index===1 && matchMedia('(max-aspect-ratio:1/1)').matches) ?
    headings[index].split(' ').map(lettering).join('') : lettering(headings[index]);
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
}
function closeDetail(){
  if(history.state?.detail){history.back()}
  else{history.replaceState(null,'',location.pathname+location.search);renderRoute()}
}
panel.addEventListener('cancel',event=>{event.preventDefault();closeDetail()});
panel.querySelector('#back').addEventListener('click',closeDetail);
addEventListener('hashchange',renderRoute);
matchMedia('(max-aspect-ratio:1/1)').addEventListener('change',renderRoute);
renderRoute();
