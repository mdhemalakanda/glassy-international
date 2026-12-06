/* Glassy International — navigation.js: off-canvas mobile menu + search */
(function(){
  "use strict";
  var toggle=document.querySelector(".nav-toggle");
  var nav=document.getElementById("main-nav");
  var backdrop=document.getElementById("nav-backdrop");
  function closeNav(){
    if(!nav) return;
    nav.classList.remove("open");
    document.body.classList.remove("nav-open");
    if(backdrop) backdrop.hidden=true;
    if(toggle){ toggle.setAttribute("aria-expanded","false"); toggle.textContent="☰"; }
  }
  if(toggle && nav){
    toggle.addEventListener("click",function(){
      var open=nav.classList.toggle("open");
      document.body.classList.toggle("nav-open",open);
      if(backdrop) backdrop.hidden=!open;
      toggle.setAttribute("aria-expanded", open?"true":"false");
      toggle.textContent=open?"✕":"☰";
    });
    nav.addEventListener("click",function(e){ if(e.target.tagName==="A") closeNav(); });
    if(backdrop) backdrop.addEventListener("click",closeNav);
    document.addEventListener("keydown",function(e){ if(e.key==="Escape" && nav.classList.contains("open")){ closeNav(); toggle.focus(); } });
  }
  // Search: go to the Products page with ?q= — results are listed there,
  // paginated 12 per page (see main.js "search" rendering).
  document.querySelectorAll("[data-search-form]").forEach(function(form){
    form.addEventListener("submit",function(e){
      e.preventDefault();
      var q=(form.querySelector("input[type=search],input")||{}).value||"";
      q=q.trim(); if(!q) return;
      window.location.href="categories.html?q="+encodeURIComponent(q);
    });
  });
  // Active nav link
  var path=window.location.pathname.split("/").pop()||"index.html";
  document.querySelectorAll(".main-nav a").forEach(function(a){
    var href=a.getAttribute("href");
    if(href===path || (path===""&&href==="index.html")) a.classList.add("active");
    if(path==="category.html"&&href==="categories.html") a.classList.add("active");
    if(path==="product.html"&&href==="categories.html") a.classList.add("active");
  });
})();
