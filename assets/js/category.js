/* Glassy International — category.js: archive page from ?slug= */
(function(){
  "use strict";
  var params=new URLSearchParams(window.location.search);
  var slug=params.get("slug")||"";
  var wrap=document.getElementById("category-page"); if(!wrap) return;
  var cat=window.GI.catBySlug(slug);
  var titleEl=document.getElementById("cat-title"), descEl=document.getElementById("cat-desc"),
      bannerEl=document.getElementById("cat-banner"), crumbEl=document.getElementById("cat-crumb"),
      grid=document.getElementById("cat-products"), countEl=document.getElementById("cat-count"),
      emptyEl=document.getElementById("cat-empty"), filtersEl=document.getElementById("cat-filters");
  if(!cat){
    document.title="Category not found — Glassy International";
    wrap.innerHTML='<div class="empty-state"><h2>Category not found</h2><p>We could not find a category with that link. It may have been renamed or removed.</p><p><a class="btn" href="categories.html">Browse all categories</a></p></div>';
    return;
  }
  document.title=cat.name+" — Glassy International";
  var meta=document.querySelector('meta[name="description"]'); if(meta) meta.setAttribute("content",cat.short);
  if(titleEl) titleEl.textContent=cat.name;
  if(descEl) descEl.textContent=cat.full;
  if(crumbEl) crumbEl.textContent=cat.name;
  if(bannerEl){ bannerEl.src=cat.image; bannerEl.alt=cat.name; }
  var products=(window.GI_PRODUCTS||[]).filter(function(p){return p.category===slug;});
  // Build real filters only from attributes present in this category's products
  function uniq(key){ var s={}; products.forEach(function(p){ var v=p.specs&&p.specs[key]; if(v) s[v]=1; }); return Object.keys(s); }
  function buildSelect(id,label,values){
    if(!values.length) return "";
    return '<div><label for="'+id+'">'+label+'</label><select id="'+id+'"><option value="">All</option>'
      +values.map(function(v){return '<option value="'+window.GI.esc(v)+'">'+window.GI.esc(v)+'</option>';}).join("")+'</select></div>';
  }
  var gsmVals=uniq("GSM"), compVals=uniq("Composition"), constrVals=uniq("Fabric Construction");
  if(filtersEl){
    filtersEl.innerHTML=buildSelect("f-gsm","GSM",gsmVals)+buildSelect("f-comp","Composition",compVals)+buildSelect("f-constr","Construction",constrVals)
      +'<div><label for="f-sort">Sort</label><select id="f-sort"><option value="name">Name A–Z</option><option value="name-desc">Name Z–A</option></select></div>';
    if(!gsmVals.length&&!compVals.length&&!constrVals.length) filtersEl.style.display="none";
  }
  // Paginated archive (12 per page). Page resets to 1 whenever filters change.
  var pager=document.getElementById("cat-pager");
  var paginator=window.GI.paginate({grid:grid, list:products, pageSize:12, countEl:countEl, pagerEl:pager});
  function render(){
    var gsm=(document.getElementById("f-gsm")||{}).value||"",
        comp=(document.getElementById("f-comp")||{}).value||"",
        constr=(document.getElementById("f-constr")||{}).value||"",
        sort=(document.getElementById("f-sort")||{}).value||"name";
    var list=products.filter(function(p){
      return (!gsm||(p.specs&&p.specs["GSM"]===gsm)) && (!comp||(p.specs&&p.specs["Composition"]===comp)) && (!constr||(p.specs&&p.specs["Fabric Construction"]===constr));
    });
    list.sort(function(a,b){ return sort==="name-desc"? b.name.localeCompare(a.name) : a.name.localeCompare(b.name); });
    if(!list.length){ emptyEl.style.display="block"; grid.innerHTML=""; if(pager) pager.style.display="none"; if(countEl) countEl.textContent="No products found."; }
    else { emptyEl.style.display="none"; paginator.setList(list); }
  }
  if(filtersEl) filtersEl.addEventListener("change",render);
  render();
})();
