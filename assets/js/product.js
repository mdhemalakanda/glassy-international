/* Glassy International — product.js: detail page from ?slug= */
(function(){
  "use strict";
  var params=new URLSearchParams(window.location.search);
  var slug=params.get("slug")||"";
  var wrap=document.getElementById("product-page"); if(!wrap) return;
  var p=window.GI.prodBySlug(slug);
  if(!p){
    document.title="Product not found — Glassy International";
    wrap.innerHTML='<div class="empty-state"><h2>Product not found</h2><p>We could not find a product with that link. It may have been renamed or removed.</p><p><a class="btn" href="categories.html">Browse all categories</a></p></div>';
    return;
  }
  var cat=window.GI.catBySlug(p.category);
  document.title=p.name+" — Glassy International";
  var meta=document.querySelector('meta[name="description"]'); if(meta) meta.setAttribute("content",p.short);
  function set(id,txt){ var el=document.getElementById(id); if(el) el.textContent=txt; }
  set("p-name",p.name); set("p-short",p.short); set("p-full",p.full);
  set("p-cat",cat?cat.name:p.category); set("p-crumb",p.name);
  var catLink=document.getElementById("p-cat-link"); if(catLink&&cat){ catLink.href="category.html?slug="+encodeURIComponent(cat.slug); catLink.textContent=cat.name; }
  var main=document.getElementById("p-main-img"); if(main){ main.src=p.images[0]; main.alt=p.name; }
  var thumbs=document.getElementById("p-thumbs");
  if(thumbs){
    thumbs.innerHTML=p.images.map(function(src,i){
      return '<button type="button" class="'+(i===0?"active":"")+'" aria-label="View image '+(i+1)+' of '+p.name+'"><img src="'+window.GI.esc(src)+'" alt="'+window.GI.esc(p.name)+' — image '+(i+1)+'" loading="lazy" width="84" height="84"></button>';
    }).join("");
    thumbs.querySelectorAll("button").forEach(function(btn,i){
      btn.addEventListener("click",function(){
        main.src=p.images[i];
        thumbs.querySelectorAll("button").forEach(function(b){b.classList.remove("active");});
        btn.classList.add("active");
      });
    });
  }
  // Specs — only non-empty rows
  var specEl=document.getElementById("p-specs");
  if(specEl){
    var rows=Object.keys(p.specs||{}).filter(function(k){return p.specs[k];});
    specEl.innerHTML=rows.length
      ? '<table class="spec-table"><tbody>'+rows.map(function(k){return '<tr><th scope="row">'+window.GI.esc(k)+'</th><td>'+window.GI.esc(p.specs[k])+'</td></tr>';}).join("")+'</tbody></table>'
      : '<p class="form-note">Detailed specifications for this product are available on request — please contact us.</p>';
  }
  // Inquiry CTAs
  var contactUrl="contact.html?product="+encodeURIComponent(p.slug);
  document.querySelectorAll("[data-contact-product]").forEach(function(a){ a.href=contactUrl; });
  var mail=document.getElementById("p-mailto");
  if(mail){ mail.href="mailto:"+window.GI_CONFIG.contact.email+"?subject="+encodeURIComponent("Enquiry: "+p.name)+"&body="+encodeURIComponent("Hello Glassy International,\n\nI would like more information about: "+p.name+" ("+p.slug+")\n\nMy requirements:\n"); }
  var wa=document.getElementById("p-whatsapp");
  if(wa){ if(window.GI_CONFIG.contact.whatsapp){ wa.href="https://wa.me/"+window.GI_CONFIG.contact.whatsapp+"?text="+encodeURIComponent("Hello Glassy International, I would like more information about "+p.name+"."); wa.style.display=""; } else wa.style.display="none"; }
  // Related products: the product's listed related items first, then every
  // other product in the same category. Never cap at 3 — show all of them
  // when there are 12 or fewer, paginate (12 per page) only above 12.
  var relEl=document.getElementById("p-related");
  if(relEl){
    var seen={}; seen[p.slug]=true;
    var rel=[];
    (p.related||[]).map(window.GI.prodBySlug).filter(Boolean).forEach(function(x){
      if(!seen[x.slug]){ seen[x.slug]=true; rel.push(x); }
    });
    (window.GI_PRODUCTS||[]).filter(function(x){return x.category===p.category && !seen[x.slug];}).forEach(function(x){
      seen[x.slug]=true; rel.push(x);
    });
    if(!rel.length){ relEl.innerHTML='<p class="form-note">No related products listed yet.</p>'; }
    else if(rel.length>12){ window.GI.paginate({grid:relEl, list:rel, pageSize:12, showCount:false}); }
    else { relEl.innerHTML=rel.map(window.GI.prodCard).join(""); }
  }
})();
