// The source title measures 516 px at a 1280 px viewport.
const wordmark=document.querySelector('.logo');
function fitTitle(){
 if(!wordmark)return;
 wordmark.style.transform='';
 if(document.documentElement.classList.contains('wf-active'))return;
 const bounds=document.createRange();bounds.selectNodeContents(wordmark);
 const target=window.innerWidth>1030?Math.min(600,window.innerWidth*516/1280):Math.min(window.innerWidth*.77,445);
 const actual=bounds.getBoundingClientRect().width;
 if(actual>0)wordmark.style.transform='scaleX('+Math.min(1.08,target/actual)+')';
}
document.fonts.ready.then(fitTitle);
window.addEventListener('resize',fitTitle);
document.fonts.addEventListener('loadingdone',fitTitle);
new MutationObserver(fitTitle).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
