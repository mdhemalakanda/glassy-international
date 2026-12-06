/* Glassy International — main.js: shared helpers, reveal, header, footer data, cards */
(function(){
  "use strict";
  var cfg = window.GI_CONFIG || {};
  function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function catBySlug(s){ return (window.GI_CATEGORIES||[]).find(function(c){return c.slug===s;}); }
  function prodBySlug(s){ return (window.GI_PRODUCTS||[]).find(function(p){return p.slug===s;}); }
  window.GI = { esc:esc, catBySlug:catBySlug, prodBySlug:prodBySlug,
    catName:function(s){ var c=catBySlug(s); return c?c.name:s; } };

  // Header scroll state
  var header=document.querySelector(".site-header");
  function onScroll(){ if(header) header.classList.toggle("scrolled", window.scrollY>10); }
  window.addEventListener("scroll", onScroll, {passive:true}); onScroll();

  // Reveal on scroll
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("visible"); io.unobserve(e.target); } });
  },{threshold:.12}) : null;
  document.querySelectorAll(".reveal").forEach(function(el){ if(io) io.observe(el); else el.classList.add("visible"); });

  // Fill contact details + footer year + owner block
  document.querySelectorAll("[data-gi-email]").forEach(function(el){ el.textContent=cfg.contact.email; el.href="mailto:"+cfg.contact.email; });
  document.querySelectorAll("[data-gi-phone]").forEach(function(el){ el.textContent=cfg.contact.phone; el.href="tel:"+cfg.contact.phone.replace(/[^+0-9]/g,""); });
  document.querySelectorAll("[data-gi-address]").forEach(function(el){ el.textContent=cfg.contact.address; });
  document.querySelectorAll("[data-gi-hours]").forEach(function(el){ el.textContent=cfg.contact.hours; });
  document.querySelectorAll("[data-gi-owner-name]").forEach(function(el){ el.textContent=cfg.owner.name; });
  document.querySelectorAll("[data-gi-owner-role]").forEach(function(el){ el.textContent=cfg.owner.designation; });
  document.querySelectorAll("[data-gi-owner-msg]").forEach(function(el){ el.textContent=cfg.owner.message; });
  document.querySelectorAll("[data-gi-owner-photo]").forEach(function(el){ if(cfg.owner.photo){ el.src=cfg.owner.photo; el.alt=cfg.owner.photoAlt; } else if(el.closest("figure")){ el.closest("figure").style.display="none"; } });
  document.querySelectorAll("[data-gi-year]").forEach(function(el){ el.textContent=new Date().getFullYear(); });
  // WhatsApp links: hide if not configured
  document.querySelectorAll("[data-gi-whatsapp]").forEach(function(el){
    if(cfg.contact.whatsapp){ el.href="https://wa.me/"+cfg.contact.whatsapp; el.style.display=""; }
    else { el.style.display="none"; }
  });
  // Social links: hide if empty
  [["facebook","data-gi-fb"],["instagram","data-gi-ig"],["linkedin","data-gi-li"]].forEach(function(pair){
    document.querySelectorAll("["+pair[1]+"]").forEach(function(el){
      var u=cfg.social[pair[0]]; if(u){ el.href=u; } else { el.style.display="none"; }
    });
  });

  // Render category cards into [data-render-categories]
  // Unimart-style: rounded tile, image-led, title + real product count, hover overlay button.
  function catCard(c){
    var count=(window.GI_PRODUCTS||[]).filter(function(p){return p.category===c.slug;}).length;
    return '<a class="cat-card reveal visible" href="category.html?slug='+esc(c.slug)+'">'
      +'<span class="cat-media"><img src="'+esc(c.image)+'" alt="'+esc(c.name)+' — textile and garment category" loading="lazy" width="1200" height="900">'
      +'<span class="card-overlay"><span class="overlay-btn">View Category</span></span></span>'
      +'<div class="card-body"><span class="card-label">'+esc(c.type==="fabric"?"Fabric & Material":"Garment")+'</span>'
      +'<h3>'+esc(c.name)+'</h3><p>'+esc(c.short)+'</p><span class="cat-count">'+count+' product'+(count===1?"":"s")+'</span></div></a>';
  }
  document.querySelectorAll("[data-render-categories]").forEach(function(el){
    var list=(window.GI_CATEGORIES||[]).slice().sort(function(a,b){return a.order-b.order;});
    if(el.getAttribute("data-render-categories")==="featured") list=list.filter(function(c){return c.featured;});
    if(el.getAttribute("data-render-categories")==="fabric") list=list.filter(function(c){return c.type==="fabric";});
    if(el.getAttribute("data-render-categories")==="garment") list=list.filter(function(c){return c.type==="garment";});
    el.innerHTML=list.map(catCard).join("");
  });
  // Footer category links
  document.querySelectorAll("[data-footer-cats]").forEach(function(el){
    el.innerHTML=(window.GI_CATEGORIES||[]).slice(0,6).map(function(c){
      return '<li><a href="category.html?slug='+esc(c.slug)+'">'+esc(c.name)+'</a></li>'; }).join("");
  });
  // Render product cards into [data-render-products]
  // Unimart-style: white rounded card, 4:5 image, hover overlay "View Details",
  // category label above name, short description, "Enquire" link. No price, no cart.
  function prodCard(p){
    var cat=catBySlug(p.category);
    return '<article class="product-card reveal visible">'
      +'<a class="product-media" href="product.html?slug='+esc(p.slug)+'">'
      +'<img src="'+esc(p.images[0])+'" alt="'+esc(p.name)+'" loading="lazy" width="1200" height="1500">'
      +'<span class="card-overlay"><span class="overlay-btn">View Details</span></span></a>'
      +'<div class="card-body"><span class="card-label">'+esc(cat?cat.name:p.category)+'</span>'
      +'<h3><a href="product.html?slug='+esc(p.slug)+'">'+esc(p.name)+'</a></h3><p>'+esc(p.short)+'</p>'
      +'<a class="enquire-link" href="contact.html?product='+esc(p.slug)+'">Enquire →</a></div></article>';
  }

  // ---- Shared pagination (12 per page) ----
  // paginate({grid, list, pageSize, countEl, pagerEl, showCount, renderItem})
  // Returns {setList, goTo, getPage}. Count reads "Showing 1–12 of 100 products".
  // Page resets to 1 whenever setList is called (filters/tabs/search/category change).
  function paginate(opts){
    var grid=opts.grid; if(!grid) return {setList:function(){},goTo:function(){},getPage:function(){return 1;}};
    var pageSize=opts.pageSize||12;
    var renderItem=opts.renderItem||prodCard;
    var list=opts.list||[];
    var page=1;
    var countEl=opts.countEl||null;
    if(!countEl && opts.showCount!==false){
      countEl=document.createElement("p");
      countEl.className="pagination-count";
      grid.parentNode.insertBefore(countEl, grid.nextSibling);
    }
    var pagerEl=opts.pagerEl||null;
    if(!pagerEl){
      pagerEl=document.createElement("nav");
      pagerEl.className="pagination";
      pagerEl.setAttribute("aria-label","Product pages");
      grid.parentNode.insertBefore(pagerEl, (countEl||grid).nextSibling);
    }
    function pages(){ return Math.max(1, Math.ceil(list.length/pageSize)); }
    function render(){
      var total=list.length, totalPages=pages();
      if(page>totalPages) page=totalPages; if(page<1) page=1;
      var start=total? (page-1)*pageSize+1 : 0;
      var end=Math.min(total, page*pageSize);
      grid.innerHTML=list.slice(start-1,end).map(renderItem).join("");
      if(countEl) countEl.textContent= total? ("Showing "+start+"–"+end+" of "+total+" product"+(total===1?"":"s")) : "No products found.";
      // Pager: Prev, windowed page numbers, Next
      pagerEl.innerHTML="";
      if(totalPages<=1){ pagerEl.style.display="none"; return; }
      pagerEl.style.display="";
      var nums=[], i;
      if(totalPages<=9){ for(i=1;i<=totalPages;i++) nums.push(i); }
      else {
        nums.push(1);
        if(page>3) nums.push("…");
        for(i=Math.max(2,page-1); i<=Math.min(totalPages-1,page+1); i++) nums.push(i);
        if(page<totalPages-2) nums.push("…");
        nums.push(totalPages);
      }
      function btn(label, target, opts2){
        var b=document.createElement("button");
        b.type="button"; b.className="page-btn"; b.textContent=label;
        if(opts2&&opts2.current){ b.classList.add("current"); b.setAttribute("aria-current","page"); }
        if(opts2&&opts2.disabled){ b.disabled=true; }
        if(opts2&&opts2.ariaLabel){ b.setAttribute("aria-label",opts2.ariaLabel); }
        b.addEventListener("click",function(){ goTo(target); });
        return b;
      }
      pagerEl.appendChild(btn("‹ Prev", page-1, {disabled: page===1, ariaLabel:"Previous page"}));
      nums.forEach(function(n){
        if(n==="…"){ var s=document.createElement("span"); s.className="page-ellipsis"; s.textContent="…"; pagerEl.appendChild(s); }
        else pagerEl.appendChild(btn(String(n), n, {current: n===page, ariaLabel:"Page "+n}));
      });
      pagerEl.appendChild(btn("Next ›", page+1, {disabled: page===totalPages, ariaLabel:"Next page"}));
    }
    function goTo(n){
      var totalPages=pages();
      page=Math.max(1, Math.min(totalPages, n));
      render();
      try{ if(grid.scrollIntoView) grid.scrollIntoView({behavior:"smooth", block:"start"}); }catch(e){}
    }
    function setList(newList, reset){
      list=newList||[];
      if(reset!==false) page=1;
      render();
    }
    render();
    return {setList:setList, goTo:goTo, getPage:function(){return page;}};
  }
  window.GI.paginate=paginate;
  window.GI.prodCard=prodCard;
  document.querySelectorAll("[data-render-products]").forEach(function(el){
    var kind=el.getAttribute("data-render-products");
    if(kind==="featured"){
      var feat=(window.GI_PRODUCTS||[]).filter(function(p){return p.featured;});
      var limit=parseInt(el.getAttribute("data-limit")||"0",10); if(limit) feat=feat.slice(0,limit);
      el.innerHTML=feat.map(prodCard).join("");
      return;
    }
    if(kind==="all"){
      var all=(window.GI_PRODUCTS||[]).slice().sort(function(a,b){return a.name.localeCompare(b.name);});
      paginate({grid:el, list:all, pageSize:12});
      return;
    }
    if(kind==="search"){
      var q=(new URLSearchParams(window.location.search).get("q")||"").trim();
      var head=document.querySelector("[data-search-heading]");
      if(!q){ el.style.display="none"; if(head) head.style.display="none"; return; }
      var ql=q.toLowerCase();
      var hits=(window.GI_PRODUCTS||[]).filter(function(p){
        var c=catBySlug(p.category);
        return p.name.toLowerCase().indexOf(ql)>-1 || (p.short||"").toLowerCase().indexOf(ql)>-1
          || (c&&c.name.toLowerCase().indexOf(ql)>-1);
      }).sort(function(a,b){return a.name.localeCompare(b.name);});
      el.style.display="";
      if(head){ head.style.display=""; head.textContent='Search results for "'+q+'" — '+hits.length+' product'+(hits.length===1?"":"s"); }
      paginate({grid:el, list:hits, pageSize:12});
      return;
    }
    el.innerHTML=(window.GI_PRODUCTS||[]).map(prodCard).join("");
  });

  // Tabbed featured products: All / Fabrics / Garments (client-side filter)
  var featuredGrid=document.getElementById("featured-products");
  var tabs=document.querySelectorAll("[data-tab]");
  if(featuredGrid && tabs.length){
    tabs.forEach(function(tab){
      tab.addEventListener("click",function(){
        tabs.forEach(function(t){ t.classList.remove("active"); t.setAttribute("aria-selected","false"); });
        tab.classList.add("active"); tab.setAttribute("aria-selected","true");
        var kind=tab.getAttribute("data-tab");
        var list=(window.GI_PRODUCTS||[]).filter(function(p){return p.featured;});
        if(kind==="fabric"||kind==="garment"){
          list=list.filter(function(p){ var c=catBySlug(p.category); return c && c.type===kind; });
        }
        featuredGrid.innerHTML=list.length? list.slice(0,8).map(prodCard).join("")
          : '<p class="form-note">No featured products in this group yet.</p>';
      });
    });
  }

  // Recommended videos (homepage): rendered from GI_CONFIG.video.recommended.
  // Play buttons open the accessible video modal. No fake durations.
  document.querySelectorAll("[data-render-videos]").forEach(function(el){
    var list=((cfg.video||{}).recommended)||[];
    el.innerHTML=list.map(function(v,i){
      return '<article class="video-rec-card reveal visible">'
        +'<div class="video-rec-media"><img src="'+esc(v.poster)+'" alt="'+esc(v.title)+' — video poster" loading="lazy" width="1200" height="800">'
        +'<button class="play-btn" type="button" data-open-video data-video-index="'+i+'" aria-label="Play video: '+esc(v.title)+'">▶</button></div>'
        +'<div class="card-body"><span class="card-label">'+esc(v.topic)+'</span>'
        +'<h3>'+esc(v.title)+'</h3><p>'+esc(v.description)+'</p>'
        +'<button class="view-link" type="button" data-open-video data-video-index="'+i+'" aria-label="Watch video: '+esc(v.title)+'">Watch video →</button></div></article>';
    }).join("");
  });

  // Testimonials (homepage): rendered from GI_TESTIMONIALS.
  document.querySelectorAll("[data-render-testimonials]").forEach(function(el){
    var list=window.GI_TESTIMONIALS||[];
    el.innerHTML=list.map(function(t){
      var stars="★★★★★".slice(0, t.stars||5);
      return '<figure class="testi-card reveal visible">'
        +'<span class="testi-quote" aria-hidden="true">“</span>'
        +'<span class="testi-stars" role="img" aria-label="'+(t.stars||5)+' out of 5 stars">'+stars+'</span>'
        +'<blockquote><p>'+esc(t.quote)+'</p></blockquote>'
        +'<figcaption><strong>'+esc(t.name)+'</strong><span>'+esc(t.role)+'</span></figcaption></figure>';
    }).join("");
  });

  // Back-to-top button + mobile bottom-nav "Top" buttons
  var btt=document.getElementById("back-to-top");
  function onScrollBtt(){ if(btt) btt.classList.toggle("visible", window.scrollY>600); }
  window.addEventListener("scroll", onScrollBtt, {passive:true}); onScrollBtt();
  function scrollTop(){ window.scrollTo({top:0,behavior:"smooth"}); }
  if(btt) btt.addEventListener("click",scrollTop);
  document.querySelectorAll("[data-back-top]").forEach(function(b){ b.addEventListener("click",scrollTop); });

  // Mobile bottom-nav Search: reveal header search and focus it
  document.querySelectorAll("[data-mobile-search]").forEach(function(b){
    b.addEventListener("click",function(){
      var h=document.querySelector(".site-header");
      if(h) h.classList.add("search-open");
      scrollTop();
      var input=document.querySelector(".search-box input");
      if(input) setTimeout(function(){ input.focus(); },350);
    });
  });
})();
