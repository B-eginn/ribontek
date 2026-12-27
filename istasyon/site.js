const products=[{"slug":"wax","name":"Wax Ribon","request":"Yazıcı modeli, kâğıt türü, ribon eni ve metrajı, göbek iç çapı, mürekkepli yüzün yönü, gereken rulo adedi ve etiketin kullanım süresi.","fast":"Kısa süre kullanılan, az sürtünen kâğıt etiketler."},{"slug":"wax-resin","name":"Wax Resin Ribon","request":"Yazıcı modeli ve biliniyorsa kafa tipi, etiket kaplaması, temas şekli, baskı hızı, mevcut rulo bilgileri, istenen miktar ve varsa silinme örneği.","fast":"Taşıma sırasında sık temas gören kâğıt veya uyumlu film etiketler."},{"slug":"resin","name":"Resin Ribon","request":"Yazıcı, yüzey ve kaplama kodu, temas edilen maddenin adı, sıcaklık aralığı, temas süresi ve sıklığı, beklenen ömür, rulo bilgileri ve miktar.","fast":"Aşınma, ısı veya belirli kimyasallarla temas eden uyumlu yüzeyler."},{"slug":"cuval","name":"Yapışkansız çuval etiketi","request":"Çuval malzemesi, kapatma biçimi, etiket ölçüsü, dikiş kenarı ve payı, net baskı alanı, yazıcı, besleme biçimi, ortam ve toplam etiket adedi.","fast":"Yem veya tarım çuvalının ağzı kapatılırken dikişe alınan etiketler."},{"slug":"bos-etiket","name":"Yapışkanlı baskısız etiket","request":"Net en ve boy, etiketler arası boşluk, taşıyıcı eni, göbek ve rulo dış çapı, etiket adedi, yazıcı, ambalaj yüzeyi, uygulama ve kullanım sıcaklıkları, sökme beklentisi.","fast":"Üzerine sonradan bilgi basılıp koliye, rafa veya ürüne yapıştırılan etiketler."}],icons={"home":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 10 12 2l9 8v11h-6V14H9v7H3Z\"/></svg>","compass":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M10 10l7-3-3 7-7 3Z\"/></svg>","contact":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M2 4h20v16H2ZM2 5l10 8L22 5\"/></svg>","ask":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 3h18v15H9l-6 4ZM9 8a3 3 0 1 1 5 2c-1 1-2 1-2 2m0 3v.1\"/></svg>","go":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M4 12h16m-7-7 7 7-7 7\"/></svg>","up":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M5 19 19 5M6 5h13v13\"/></svg>","menu":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 7H21M3 17H21\"/></svg>","cross":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M5 5L19 19M5 19 19 5\"/></svg>","plus":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M4 12H20M12 4V20\"/></svg>","pause":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M8 6v12m8-12v12\"/></svg>","play":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M6 4 19 12 6 20Z\"/></svg>","file":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M14 2H4v20h16V8Zm0 0v6h6M8 12h8m-8 4h6\"/></svg>","tag":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M2 3h10l10 10-9 9L2 11ZM9 8a1 1 0 1 0-2 0 1 1 0 0 0 2 0\"/></svg>","scan":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4m4-9v8m3-8v8m4-8v8m3-8v8\"/></svg>","print":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6Zm11-2h1\"/></svg>","info":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20m0 10v5m0-10v.5\"/></svg>","box":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M2 6.5 12 2l10 4.5V17l-10 5-10-5ZM2 6.5l10 5 10-5M12 11.5V22m-5-18 10 5v4\"/></svg>","stack":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5\"/></svg>","fold":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M21 12V3H3v18h9l9-9Zm0 0h-9v9M7 7h9M7 10h2\"/></svg>","edit":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"m4 15-1 6 6-1 12-12-5-5ZM13 6l5 5\"/></svg>","trash":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7\"/></svg>","save":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5\"/></svg>","copy":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M8 8h13v13H8zM3 16V3h13\"/></svg>","back":"<svg class=\"icon\" aria-hidden=\"true\" viewBox=\"0 0 24 24\"><path d=\"M20 12H4m7-7-7 7 7 7\"/></svg>"};
'use strict';
const $=q=>document.querySelector(q),$$=q=>Array.from(document.querySelectorAll(q));
const menu=$('[data-qa="menu"]');
function toggleNav(on){
 menu.setAttribute('aria-expanded',String(on));$('#nav').classList.toggle('open',on);if(on)$('#nav a').focus({preventScroll:true});
}
menu.onclick=()=>toggleNav(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggleNav(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggleNav(false)});
$('header').addEventListener('focusout',e=>{if(e.relatedTarget&&!$('header').contains(e.relatedTarget))toggleNav(false)});
if($('.scene')){
 const scene=$('.scene'),tag=$('.tagline strong'),pause=$('#pause'),steps=$$('.controls button[data-stage]'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let running=!motion.matches,phase=0,was=-1,prev=0,active=true;
 const txt=['Yazıcı ribon<br>kullanıyor mu?','Etiket yüzeye<br>tutunuyor mu?','Barkod hâlâ<br>okunuyor mu?'];
 const ease=t=>{t=Math.min(1,Math.max(t,0));return t*t*(3-2*t)};
 function render(){
  const n=Math.floor(phase),t=phase-n;
  if(was!==n){was=n;scene.dataset.stage=n;tag.innerHTML=txt[n];steps.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)))}
  const u=n===0?76*(1-ease(t*1.28)):n===1?-98*ease((t-.54)*2.18):-98+174*ease((t-.6)*2.5);
  $('#cargo').setAttribute('transform','translate('+(.89*u).toFixed(2)+' '+(-.425*u).toFixed(2)+')');
  const press=n===1?18*(ease(t*5)-ease((t-.32)*5)):0;
  $('#press').setAttribute('transform','translate(0 '+press.toFixed(2)+')');
  $('#newlabel').style.opacity=(phase>1.16&&phase<2.8)?1:0;
  $('#beam').style.opacity=n===2?1-ease((t-.54)*5):0;
  $('#beam').setAttribute('transform','translate(0 '+(71-48*Math.cos(t*19)).toFixed(2)+')');
 }
 function tick(now){if(!running||!active)return;if(prev)phase=(phase+Math.min(100,now-prev)/4200)%3;prev=now;render();requestAnimationFrame(tick)}
 function state(on){const changed=on!==running;running=on;prev=0;pause.classList.toggle('paused',!on);pause.setAttribute('aria-label',on?'Animasyonu durdur':'Animasyonu oynat');if(changed&&on&&active)requestAnimationFrame(tick)}
 pause.onclick=()=>state(!running);
 steps.forEach((b,n)=>b.onclick=()=>{state(false);phase=[.56,1.26,2.08][n];render()});
 const dialog=$('#explain');
 const details=[
  ['Baskı','Kılavuzda baskı yöntemine bakın. Doğrudan termal baskıda ısıya duyarlı etiket kullanılır, ribon gerekmez. Termal transferde yazıcı mürekkebi ribondan etikete aktarır. Her iki yöntemi destekleyen bir yazıcıda etkin ayarı da kontrol edin.','rehber','Baskı yöntemini seç'],
  ['Yapıştırma','Etiketin bir köşesi kalkıyorsa ambalajın dokusunu ve yapıştırma anındaki sıcaklığı kaydedin. Aynı yüzeyi depolama sonrasında tekrar inceleyin. İlk tutunma ile kullanım sırasındaki tutunma farklı olabilir.','bos-etiket','Etiket uyumunu incele'],
  ['Okuma','Örnek bir barkodu paketleme öncesinde ve son aktarmadan sonra aynı okuyucuyla okutun. İlk okuma netken sonuncusu başarısızsa sürtünme, nem ve temas koşullarını kaydedin.','sevkiyat','Sevkiyat örneğine bak']
 ];
 let resume=false;
 $('#checkpoint').onclick=()=>{
  resume=running;state(false);
  const [title,text,path,cta]=details[was];
  dialog.querySelector('.over').textContent=title;
  dialog.querySelector('h2').textContent=txt[was].replace('<br>',' ');
  dialog.querySelector('p').textContent=text;
  const link=dialog.querySelector('a');link.href=path+'.html';link.innerHTML=cta+icons.go;
  dialog.showModal();
 };
 $('#dismiss').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>state(resume));
 motion.addEventListener('change',e=>{if(e.matches)state(false)});
 new IntersectionObserver(entries=>{const shown=entries[0].isIntersecting;if(shown&&!active&&running){prev=0;requestAnimationFrame(tick)}active=shown}).observe(scene);
 state(running);render();if(running)requestAnimationFrame(tick);
}
$$('[data-group]').forEach(b=>b.onclick=()=>{$$('[data-group]').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-category]').forEach(x=>x.hidden=b.dataset.group!=='Tümü'&&b.dataset.group!==x.dataset.category)});
if($('#step')){
 const questions={
   start:['Yazıcınız hangi yöntemle çalışıyor?','İki yöntemi de destekliyorsa cihazda etkin olan baskı ayarına bakın.','machine',[['Doğrudan termal','Isıya duyarlı etiket, ribonsuz baskı','direct'],['Termal transfer','Mürekkebi taşıyan ribonlu sistem','transfer'],['Emin değilim','Önce yazıcı ayarını kontrol edeceğim','unknown']]],
   direct:['Etiket nasıl sabitleniyor?','Doğrudan termal baskıda ribon gerekmez. Isıya duyarlı malzemenin ışık ve sıcaklık altındaki okunma süresini kontrol edin.','labels',[['Yapıştırılıyor','Koli, raf veya ambalaj',4],['Çuvala dikiliyor','Kapatma dikişine giriyor',3]]],
   transfer:['Hangi malzemeyi arıyorsunuz?','Mürekkep uyumu için baskı yüzeyine, sabitleme için etiketin nereye takıldığına bakın.','roll',[['Ribon','Baskı kalitesi veya dayanım','surface'],['Yapışkanlı etiket','Yüzeye tutunma ve ölçü',4],['Yapışkansız etiket','Çuvala dikişle sabitleme',3]]],
   unknown:['Baskı yöntemini doğrulayın','Kılavuzda “Direct Thermal” ifadesi doğrudan termal, “Thermal Transfer” ise ribonlu baskıdır. Yazıcı iki yöntemi destekliyorsa geçerli ayarı kontrol edin.','press',[['Doğrudan termal','Ribonsuz','direct'],['Termal transfer','Ribonlu','transfer'],['Şimdilik etiket seç','Baskı yöntemini sonra doğrulayacağım','attach']]],
   attach:['Etiket nasıl sabitleniyor?','Baskı yöntemi henüz bilinmiyor. Malzeme seçimini kesinleştirmeden yazıcı ayarını doğrulayın.','edge',[['Yapıştırılıyor','Koli, raf veya ambalaj',4],['Dikiliyor','Çuval ağzı',3]]],
   surface:['Hangi yüzeye basıyorsunuz?','Mürekkebin aktarılacağı ön yüzü seçin. Üreticinin baskı için uygun bulduğu malzemeyi kontrol edin.','edge',[['Kâğıt','Kaplamalı veya kaplamasız','paper'],['Sentetik film','PP, PE veya polyester','film'],['Malzeme bilinmiyor','Önce yüzeyi belirleyin','check']]],
   check:['Yüzey bilgisini bulun','Etiketin kutu kodunu veya teknik föyünü kontrol edin. Bunlar yoksa yazıcı modelinizi ve etiketin kullanım yerini talebinize ekleyebilirsiniz.','edge',[['Kâğıt','Kaplamayı ayrıca kontrol edin','paper'],['Sentetik film','Yazıcı uyumunu kontrol edin','film']]],
   paper:['Baskı ne kadar temas görüyor?','Etiketin ilk baskıdan son okumaya kadar karşılaştığı koşulları düşünün.','box',[['Kısa süre, az sürtünme','Örneğin aynı gün sevkiyat',0],['Sık sürtünme','Aktarma veya istif',1],['Isı ya da kimyasal temas','Kaplama kontrolü gerekli','coating']]],
   verify:['Önce etiket yüzeyini doğrulayın','Kaplama bilgisi olmadan yoğun ısıya veya kimyasal temasa uygun bir ribon belirlenemez. Etiketin nasıl tutturulduğunu seçin ve ürün sayfasındaki malzeme özelliklerini kontrol edin.','labels',[['Yapıştırılıyor','Yüzey ve kaplama kontrolü',4],['Çuvala dikiliyor','Dikiş ve kaplama kontrolü',3]]],
   coating:['Kâğıtta uygun kaplama var mı?','Yoğun temas koşullarında kaplamasız kâğıtta aktarım zayıf kalabilir. Malzeme teknik föyünü kontrol edin.','edge',[['Reçine baskısına uygun','Kaplama uyumu doğrulandı',2],['Yok veya bilmiyorum','Etiket yüzeyini yeniden değerlendirin','verify']]],
   film:['Baskı neye maruz kalacak?','Filmin üst kaplamasını ve mürekkep uyumunu mutlaka doğrulayın.','black',[['Günlük temas','Elleçleme ve sürtünme',1],['Zorlu koşullar','Aşınma, ısı veya kimyasal temas',2]]]
 };
 const route=['start'],panel=$('#step');
 function show(focus=true){
  const id=route.at(-1),prod=typeof id==='number'?products[id]:null,q=questions[id];
  const caption=route.includes('direct')?'Doğrudan termal baskıya uygun, ısıya duyarlı bir yüzey isteyin. Bu yöntemde ribon kullanılmaz.':route.includes('attach')?'Yazıcının baskı yöntemini doğruladıktan sonra malzeme uyumunu sorun.':'Uyumu gerçek kullanım koşullarında bir örnek üzerinde doğrulayın.';
  $('#stepimage img').src='media/'+(prod?['roll','black','machine','sack','labels'][id]:q[2])+'.webp';
  panel.innerHTML=(route.length>1?'<div class="stepnav"><button class="text" id="goback">'+icons.back+' Geri</button><button id="reset">Başa dön</button></div>':'')+
   (prod?'<span class="eyebrow">İncelenecek ürün</span><h2>'+prod.name+'</h2><p>'+prod.fast+'</p><p>'+caption+'</p><a class="btn" id="result" href="'+prod.slug+'.html">Ürünü incele '+icons.go+'</a>':'<h2>'+q[0]+'</h2><p>'+q[1]+'</p>'+q[3].map(([k,s,v],n)=>'<button class="option" data-value="'+v+'"><span>'+k+'<small>'+s+'</small></span>'+icons.go+'</button>').join('')+(id==='check'?'<a class="text" href="teklif.html">Kodla teklif hazırla '+icons.go+'</a>':''));
  if($('#goback')){$('#goback').onclick=()=>{route.pop();show()};$('#reset').onclick=()=>{route.length=1;show()}}
  $$('.option').forEach((b,n)=>b.onclick=()=>{route.push(q[3][n][2]);show()});
  if(focus){panel.focus({preventScroll:true});if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'})}
 }
 show(false);
}
if($('#form')){
 const form=$('#form'),fields=form.elements,sel=fields.product,msg=$('#message'),preview=$('#preview'),draft=$('#draft'),extra=$('#extra'),items=[];
 const find=k=>products.find(p=>p.slug===k),title=o=>find(o.product)?.name||o.code||'Özel talep';
 let editing=-1,dirty=false;
 const fillHint=()=>{$('#hint').textContent=find(sel.value)?.request||''};
 const resetPreview=()=>{preview.hidden=true;$('#status').textContent=''};
 const clear=()=>{form.reset();editing=-1;dirty=false;sel.value='';fillHint();$('#cancel').hidden=true;$('#formtitle').textContent='Ürün ekle';$('[data-qa=add] span').textContent='Kalem ekle';msg.textContent=''};
 const keys={code:'Kod veya marka',quantity:'Miktar',size:'Ölçü',printer:'Yazıcı',notes:'Açıklama'};
 const values=o=>Object.keys(keys).filter(k=>o[k]&&(k!=='code'||o.product)).map(k=>keys[k]+' · '+o[k]).join('\n');
 sel.value=find(new URLSearchParams(location.search).get('urun'))?.slug||'';fillHint();
 sel.onchange=fillHint;form.oninput=()=>{dirty=true;resetPreview();msg.textContent=''};extra.oninput=resetPreview;
 function draw(){
   resetPreview();$('#lines').textContent=items.length?'':'Henüz kalem eklenmedi.';
   items.forEach((o,k)=>{
     const line=document.createElement('div');line.className='lineitem';line.innerHTML='<h3></h3><p></p><div class="actions"><button type="button">'+icons.edit+' Düzenle</button><button type="button">'+icons.trash+' Sil</button></div>';
     line.querySelector('h3').textContent=(k+1)+'. '+title(o);line.querySelector('p').textContent=values(o);
     const [edit,del]=line.querySelectorAll('button');
     edit.onclick=()=>{if(dirty){msg.textContent='Önce formdaki değişikliği kaydedin veya iptal edin.';$('#cancel').hidden=false;msg.scrollIntoView({block:'center'});return}editing=k;for(const key of Object.keys(o))fields[key].value=o[key];fillHint();msg.textContent='';$('#formtitle').textContent=(k+1)+'. kalemi düzenle';$('[data-qa=add] span').textContent='Kaydet';$('#cancel').hidden=false;resetPreview();sel.focus()};
     del.onclick=()=>{if(editing===k)clear();if(editing>k){editing--;$('#formtitle').textContent=(editing+1)+'. kalemi düzenle'}items.splice(k,1);draw();msg.textContent='Kalem silindi.'};
     $('#lines').append(line);
   });
 }
 function commit(){
  const obj=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  if(!obj.product&&!obj.code&&!obj.notes){msg.textContent='Ürün seçin, kod girin veya uygulamayı tarif edin.';fields.code.focus();return false}
  const updated=editing>=0;if(updated)items[editing]=obj;else items.push(obj);clear();draw();msg.textContent=updated?'Değişiklik kaydedildi.':'Kalem eklendi.';return true
 }
 $('#cancel').onclick=clear;form.onsubmit=e=>{e.preventDefault();commit()};draw();
 $('[data-qa=prepare]').onclick=()=>{
   if((editing>=0||dirty||!items.length)&&!commit())return;
   draft.value=['Merhaba,','Aşağıdaki kalemler için uygunluk bilgisi ve teklif rica ederim.',...items.map((o,k)=>[(k+1)+'. '+title(o),values(o)].filter(Boolean).join('\n')),extra.value.trim()&&'Genel not · '+extra.value.trim(),'Teşekkürler.'].filter(Boolean).join('\n\n');
   preview.hidden=false;draft.focus();preview.scrollIntoView({block:'nearest'})
 };
 $('#copy').onclick=async()=>{let copied=false;try{await navigator.clipboard.writeText(draft.value);copied=true}catch{draft.select();try{copied=document.execCommand('copy')}catch{}}$('#status').textContent=copied?'Metin kopyalandı.':'Seçili metni cihazınızın kopyalama komutuyla kopyalayın.'};
 $('[data-qa=save]').onclick=()=>{const el=document.createElement('a');el.href=URL.createObjectURL(new Blob(['\uFEFF',draft.value],{type:'text/plain;charset=utf-8'}));el.download='RibonTek-talep.txt';el.click();setTimeout(()=>URL.revokeObjectURL(el.href),2000)};
}
if($('.pin18')){
 const tip=$('#tip18');
 $('.pin18').onclick=()=>tip.showModal();
 $('#tip18 button').onclick=()=>tip.close();
 tip.onclick=e=>{if(e.target===tip){const r=tip.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)tip.close()}};
}
$$('.catalog').forEach(section=>{
 const preview=section.querySelector('.plateArt img');
 const src=preview.getAttribute('src'),alt=preview.alt;
 function swap(row){
   const file=row?'media/'+row.getAttribute('href').replace('.html','.svg'):src;
   if(file===preview.getAttribute('src'))return;
   preview.src=file;preview.alt=row?row.querySelector('h3').textContent+' çizimi':alt;
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)preview.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
 }
 section.querySelectorAll('.row').forEach(row=>{
   row.onmouseenter=()=>swap(row);
   row.onfocus=()=>swap(row);
 });
 section.onmouseleave=()=>swap(section.querySelector('.row:focus-visible'));
 section.onfocusout=e=>{if(!section.contains(e.relatedTarget))swap(null)};
});

