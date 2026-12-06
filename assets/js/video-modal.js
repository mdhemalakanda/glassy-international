/* Glassy International Ltd — video-modal.js: accessible modal, stops video on close.
   Opens the hero video (buttons with data-open-video and no index) or a
   recommended video (buttons with data-open-video + data-video-index). */
(function(){
  "use strict";
  var modal=document.getElementById("video-modal");
  if(!modal) return;
  var video=modal.querySelector("video");
  var note=modal.querySelector(".modal-note");
  var lastFocus=null;
  function openFor(item){
    lastFocus=document.activeElement;
    var src=item.src||"";
    var title=item.title||"";
    if(item.poster){ video.setAttribute("poster", item.poster); }
    if(src){
      video.src=src; video.style.display="";
      if(note) note.textContent=title
        ? title+" — weaving, dyeing and garment making."
        : "Inside the collection — weaving, dyeing and garment making.";
    } else {
      video.removeAttribute("src"); video.style.display="none";
      if(note) note.textContent="Inside the collection — weaving, dyeing and garment making.";
    }
    modal.classList.add("open"); modal.setAttribute("aria-hidden","false");
    document.body.style.overflow="hidden";
    var closeBtn=modal.querySelector(".modal-close"); if(closeBtn) closeBtn.focus();
    if(src){ video.load(); video.play().catch(function(){}); }
  }
  function openHero(){
    var v=(window.GI_CONFIG&&window.GI_CONFIG.video)||{};
    openFor({src:v.src||"", title:v.title||"", poster:v.poster||""});
  }
  function close(){
    modal.classList.remove("open"); modal.setAttribute("aria-hidden","true");
    document.body.style.overflow="";
    if(video){ video.pause(); video.removeAttribute("src"); video.load(); }
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  // Delegated click handling so dynamically rendered video cards work too.
  document.addEventListener("click",function(e){
    var b=e.target.closest? e.target.closest("[data-open-video]") : null;
    if(!b) return;
    var idx=b.getAttribute("data-video-index");
    if(idx!==null && idx!==""){
      var list=(window.GI_CONFIG&&window.GI_CONFIG.video&&window.GI_CONFIG.video.recommended)||[];
      var item=list[parseInt(idx,10)];
      if(item){ openFor(item); return; }
    }
    openHero();
  });
  modal.querySelector(".modal-close").addEventListener("click",close);
  modal.querySelector(".modal-backdrop").addEventListener("click",close);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape" && modal.classList.contains("open")) close(); });
  // Simple focus trap: keep Tab inside modal while open
  modal.addEventListener("keydown",function(e){
    if(e.key!=="Tab") return;
    var f=modal.querySelectorAll("button,video,a[href]"); if(!f.length) return;
    var first=f[0], last=f[f.length-1];
    if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
  });
})();
