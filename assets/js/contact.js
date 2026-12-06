/* Glassy International — contact.js
   No backend is configured. On valid submit we show an honest success
   state and offer a mailto draft (and WhatsApp if configured). We never
   claim a server submission happened. */
(function(){
  "use strict";
  var form=document.getElementById("contact-form"); if(!form) return;
  // Prefill product from ?product=
  var params=new URLSearchParams(window.location.search);
  var pslug=params.get("product")||"";
  var subject=document.getElementById("cf-subject");
  var contextEl=document.getElementById("inquiry-context");
  if(pslug){
    var prod=window.GI.prodBySlug(pslug);
    var label=prod? prod.name+" ("+prod.slug+")" : pslug;
    if(subject) subject.value="Enquiry: "+label;
    if(contextEl){ contextEl.style.display="block"; contextEl.innerHTML="Enquiring about: <strong>"+window.GI.esc(label)+"</strong> — <a href=\"product.html?slug="+window.GI.esc(pslug)+"\">view product</a>"; }
  }
  function setInvalid(id,bad){ var g=document.getElementById(id); if(g) g.closest(".form-group").classList.toggle("invalid",bad); return !bad; }
  form.addEventListener("submit",function(e){
    e.preventDefault();
    var name=document.getElementById("cf-name").value.trim(),
        email=document.getElementById("cf-email").value.trim(),
        phone=document.getElementById("cf-phone").value.trim(),
        company=document.getElementById("cf-company").value.trim(),
        message=document.getElementById("cf-message").value.trim();
    var ok=true;
    ok=setInvalid("cf-name",name.length<2)&&ok;
    ok=setInvalid("cf-email",!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))&&ok;
    ok=setInvalid("cf-phone",phone.length>0 && phone.replace(/[^0-9+() -]/g,"").length<7)&&ok;
    ok=setInvalid("cf-subject",(subject.value||"").trim().length<2)&&ok;
    ok=setInvalid("cf-message",message.length<10)&&ok;
    var err=document.getElementById("form-error");
    if(!ok){ err.style.display="block"; err.textContent="Please check the highlighted fields and try again."; return; }
    err.style.display="none";
    var body="Name: "+name+"\nEmail: "+email+"\nPhone: "+(phone||"—")+"\nCompany: "+(company||"—")+"\nSubject: "+subject.value.trim()+"\n\nMessage:\n"+message;
    var mailto="mailto:"+window.GI_CONFIG.contact.email+"?subject="+encodeURIComponent(subject.value.trim())+"&body="+encodeURIComponent(body);
    var success=document.getElementById("form-success");
    success.style.display="block";
    success.innerHTML="<strong>Thank you, "+window.GI.esc(name)+".</strong> Your message is ready — no form backend is configured on this site, so nothing has been sent to a server yet. "
      +"Please send it using the button below, which opens your email app with everything pre-filled."
      +"<p style=\"margin-top:14px\"><a class=\"btn btn-gold\" href=\""+mailto+"\">Send via email</a> "
      +(window.GI_CONFIG.contact.whatsapp? "<a class=\"btn btn-outline\" href=\"https://wa.me/"+window.GI_CONFIG.contact.whatsapp+"?text="+encodeURIComponent(body)+"\">Send via WhatsApp</a>":"")
      +"</p><p class=\"form-note\">Or email us directly at <a href=\"mailto:"+window.GI.esc(window.GI_CONFIG.contact.email)+"\">"+window.GI.esc(window.GI_CONFIG.contact.email)+"</a>.</p>";
    success.scrollIntoView({behavior:"smooth",block:"center"});
  });
})();
