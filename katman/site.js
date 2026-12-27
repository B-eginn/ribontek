'use strict'
const opener=document.querySelector('.menu')
const menu=document.querySelector('#nav')
function navOpen(value){opener.setAttribute('aria-expanded',value);menu.classList.toggle('show',value)}
opener.addEventListener('click',()=>navOpen(!menu.classList.contains('show')))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('show')){navOpen(false);opener.focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))navOpen(false)})


const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s))
opener.addEventListener('click',()=>{if(menu.classList.contains('show'))menu.querySelector('a').focus()})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))navOpen(false)})
$$('[data-family]').forEach(button=>button.addEventListener('click',()=>{
 $$('[data-family]').forEach(other=>other.setAttribute('aria-pressed',other===button))
 $$('[data-type]').forEach(row=>row.hidden=!!button.dataset.family&&row.dataset.type!==button.dataset.family)
 $('#filterCount').textContent=$$('[data-type]:not([hidden])').length+' ürün ailesi'
}))
if($('#search')){
 const normalize=t=>t.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{Diacritic}/gu,'').replaceAll('ı','i').trim()
 $('#search').addEventListener('input',e=>{
   const q=normalize(e.target.value)
   $$('details').forEach(d=>d.hidden=!normalize(d.textContent).includes(q))
   let n=$$('details:not([hidden])').length
   $('#status').textContent=n?(q?n+' sonuç':''):'Sonuç bulunamadı. Daha kısa bir ifade deneyin.'
 })
}
const chooser=$('#choose')
if(chooser){
 const result=$('#advice'),initial=result.innerHTML
 const data=[
 ['wax','Wax Ribon'],['wax-resin','Wax Resin Ribon'],['resin','Resin Ribon'],['cuval','Yapışkansız çuval etiketi'],['bos-etiket','Yapışkanlı baskısız etiket'],['sss','Baskı hakkında sorular']
 ]
 const marker=$('.tag').innerHTML.split('</svg>')[0]+'</svg>'
 function choose(){
  const values=[0,1,2,3,4].map(i=>chooser.elements['q'+i].value)
  const [need,fix,method,face,use]=values
  const yesneed=need!=='', glue=need!=='1', ink=need!=='0'
  const visible=[1,yesneed&&glue,yesneed&&(need==='1'||fix!==''),yesneed&&ink&&method==='0',yesneed&&ink&&method==='0'&&face!=='']
  visible.forEach((b,i)=>{$('#q'+i).hidden=!b})
  if(!yesneed){result.innerHTML=initial;return}
  function recommend(label,why,links){
   const arrow=$('.navOffer svg').outerHTML
   result.innerHTML=`<div class="tag">${marker} Önerilen adım</div><h2>${label}</h2><p>${why}</p>${links.map(i=>`<a class="sectorLine" href="${data[i][0]}.html">${data[i][1]}${arrow}</a>`).join('')}`
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)result.animate([{opacity:.58,transform:'translateY(6px)'},{opacity:1,transform:'translateY(0)'}],{duration:290})
  }
  let list=glue?(fix==='1'?[3]:fix==='0'?[4]:[3,4]):[]
  if(glue&&fix==='')return recommend('Nasıl tutunacak?', 'Çuval dikişine alınan etiket ile ambalaja yapıştırılan etiket farklı biçimde hazırlanır.',list)
  if(method==='1')return recommend('Ribon gerekmez','Doğrudan termalde ısıya duyarlı bir yüzey gerekir. Yazıcı ayarınızı ve etiketin yönteme uygunluğunu kontrol edin.',list.length?list:[4,5])
  if(!ink)return recommend(fix==='1'?'Dikiş alanını ölçün':fix==='0'?'Yüzeyi belirleyin':'Sabitlemeyi kontrol edin',(fix==='1'?'Dikiş payı dışında kalan net alanı yazın. ':fix==='0'?'Ambalaj malzemesini ve uygulama sıcaklığını belirtin. ':'Etiketin hangi kenardan veya yüzeyden tutunacağını öğrenin. ')+(method==='0'?'Termal transferde yüzeye uygun bir ribon gerekir.':'Yazıcının baskı yöntemini kontrol edin.'),list)
  if(method!=='0')return recommend('Baskı yöntemini bulun','Cihazınızda etkin yöntem termal transfer ise ribon gerekir. İki yöntemi de destekleyen yazıcılarda etkin ayarı kontrol edin.',[...list,5])
  if(!face||!use||face==='2'||use==='3')return recommend('Yüzey ve temas','Kâğıt, sentetik film ve üst kaplama bilgileri mürekkep aktarımını etkiler. Malzeme kodunu ve beklenen kullanım süresini öğrenin.',list.length?list:[5])
  let id=use==='2'?2:face==='1'||use==='1'?1:0
  let text=['Kısa süreli ve az temas gören kâğıt uygulaması için Wax ile deneme yapın.','Kaplama ve kafa uyumunu kontrol edin. Taşıma sonrasındaki okunurluğu deneme baskısında sınayın.','Resin uyumunu teknik föyde kontrol edin. Yüzeyi ve formülü gerçek temas koşullarında birlikte deneyin.'][id]
  if(face==='0'&&id===2)text='Kaplamasız kâğıtta aktarım zayıf kalabilir. Resin ile uyumlu bir kaplama veya sentetik yüzey gerekip gerekmediğini kontrol edin.'
  recommend(data[id][1],text,[id,...list])
 }
 chooser.addEventListener('change',choose)
 chooser.addEventListener('reset',()=>setTimeout(choose))
 choose()
}
const form=$('#request')
if(form){
 const selected=$('#product'), rows=$('#items'), area=$('#output'), status=$('#message'), box=$('#ready')
 const fields={code:'Ürün kodu veya adı',quantity:'Miktar',size:'Ölçü',model:'Yazıcı',notes:'Kullanım ve ek bilgiler'}
 const name=v=>Array.from(selected.options).find(o=>o.value===v&&v)?.textContent||''
 const product=new URLSearchParams(location.search).get('urun')
 if(name(product))selected.value=product
 const hint=()=>$('#hint').textContent=selected.selectedOptions[0].dataset.help||''
 selected.addEventListener('change',hint);hint()
 const formData=()=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]))
 const localKey='ribonTek.katman.v1'
 let requests=[],editing=-1, draft=null
 try{const data=JSON.parse(localStorage.getItem(localKey));if(Array.isArray(data)&&data.every(i=>i&&typeof i==='object'&&Object.values(i).every(v=>typeof v==='string')))requests=data}catch{}
 const invalidate=()=>{box.hidden=true;area.value='';status.textContent='';$('#formError').textContent=''}
 form.addEventListener('input',invalidate)
 const describe=(d,i)=>[String(i+1)+'. '+(name(d.product)||'Ürün talebi'),...Object.entries(fields).filter(([k])=>d[k]).map(([k,s])=>s+' – '+d[k])].join('\n')
 function clearEdit(){
   editing=-1;form.reset();hint();invalidate()
   $('#add').firstChild.nodeValue='Kalem ekle ';$('#cancel').hidden=true;$('#editTitle').textContent='Ürün bilgileri'
 }
 function render(){
  invalidate()
  try{localStorage.setItem(localKey,JSON.stringify(requests))}catch{}
  rows.replaceChildren()
  if(!requests.length)rows.textContent='Henüz kalem eklemediniz. Eklediğiniz ürünler burada listelenir.'
  requests.forEach((d,i)=>{
   const row=document.createElement('section')
   const info=document.createElement('p')
   info.textContent=describe(d,i);row.append(info)
   const actions=document.createElement('div');actions.className='actions'
   const edit=document.createElement('button'),remove=document.createElement('button')
   edit.textContent='Düzenle';remove.textContent='Kaldır';edit.className=remove.className='subtle'
   edit.addEventListener('click',()=>{
    if(editing===-1)draft=formData()
    editing=i;invalidate()
    Object.keys(formData()).forEach(k=>form.elements[k].value=d[k]||'');hint()
    $('#add').firstChild.nodeValue='Değişikliği kaydet ';$('#cancel').hidden=false;$('#editTitle').textContent=(i+1)+'. kalemi düzenle';form.elements.code.focus()
   })
   remove.addEventListener('click',()=>{
    if(editing===i)cancel()
    else if(editing>i){editing--;$('#editTitle').textContent=(editing+1)+'. kalemi düzenle'}
    requests.splice(i,1);render();status.textContent='Kalem kaldırıldı.'
   })
   actions.append(edit,remove);row.append(actions);rows.append(row)
  })
 }
 function cancel(){
   clearEdit()
   if(draft)Object.keys(draft).forEach(k=>form.elements[k].value=draft[k])
   draft=null;hint()
 }
 $('#cancel').onclick=cancel
 function commit(){
   const d=formData()
   if(!d.code&&!d.product&&!d.notes){
    $('#formError').textContent='Bir ürün türü seçin, kod girin veya kullanımınızı tarif edin.'
    form.elements.code.focus();return false
   }
   if(editing<0)requests.push(d);else requests[editing]=d
   const edited=editing>=0
   cancel();render()
   status.textContent=edited?'Kalem güncellendi.':'Kalem eklendi. Yeni ürün ekleyebilir veya metni hazırlayabilirsiniz.'
   return true
 }
 form.addEventListener('submit',e=>{e.preventDefault();if(commit()&&innerWidth<801)rows.lastElementChild?.scrollIntoView({block:'center'})})
 $('#prepare').onclick=()=>{
   if((!requests.length||editing>=0||Object.values(formData()).some(Boolean))&&!commit())return
   area.value=['Merhaba,','Aşağıdaki ürünler için uygunluk, ölçü ve teklif bilgilerinizi rica ederim.',...requests.map(describe),'Teşekkürler.'].join('\n\n')
   box.hidden=false;status.textContent='Metin hazır. Henüz gönderilmedi.'
   box.scrollIntoView({block:'nearest'})
 }
 $('#copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(area.value);status.textContent='Talep metni kopyalandı.'}
   catch{area.focus();area.select();let success=false;try{success=document.execCommand('copy')}catch{}status.textContent=success?'Talep metni kopyalandı.':'Metin seçildi. Cihazınızın kopyala komutunu kullanın.'}
 }
 $('#save').onclick=()=>{
  const url=URL.createObjectURL(new Blob(['\uFEFF'+area.value],{type:'text/plain;charset=utf-8'})), a=document.createElement('a')
  a.href=url;a.download='RibonTek-Teklif-Talebi.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),15000)
  status.textContent='TXT dosyası hazırlandı.'
 }
 render()
}

