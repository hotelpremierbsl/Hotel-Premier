/* Native scrolling only: never intercept wheel or touch movement. */
(function(w){'use strict';
 const behavior=()=>w.matchMedia?.('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
 function center(control){
  if(!control)return;let track=control.parentElement;
  while(track&&track!==document.body){if(/auto|scroll/.test(getComputedStyle(track).overflowX)&&track.scrollWidth>track.clientWidth+1)break;track=track.parentElement;}
  if(!track||track===document.body)return;
  const rect=control.getBoundingClientRect(),box=track.getBoundingClientRect();
  track.scrollTo({left:track.scrollLeft+rect.left-box.left-(track.clientWidth-rect.width)/2,behavior:behavior()});
 }
 function init(){
  // Resolve refresh/deep-link visibility immediately, before public content hydration.
  // The normal app startup remains responsible for data, forms and navigation state.
  if(!w.app&&w.HotelGuestNetwork){
   const section=w.HotelGuestNetwork.resolve(w.location);
   for(const element of document.querySelectorAll('.section-wrapper,#guest-feedback-section'))element.style.display=element.id===section?'block':'none';
  }
  const header=document.querySelector('.app-header');
  const measure=()=>document.documentElement.style.setProperty('--guest-header-height',(header?.getBoundingClientRect().height||0)+'px');
  measure();if(w.ResizeObserver&&header)new ResizeObserver(measure).observe(header);
 }
 w.HotelGuestScroll={center,behavior};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})(window);
