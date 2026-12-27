'use strict'
const $ = (selector,scope=document)=>scope.querySelector(selector)
const $$ = (selector,scope=document)=>[...scope.querySelectorAll(selector)]
const menu = $('#menu')
const burger = $('.hamburger')
burger.addEventListener('click',()=>{
  menu.showModal()
  burger.setAttribute('aria-expanded','true')
})
menu.addEventListener('close',()=>burger.setAttribute('aria-expanded','false'))
for(const dlg of $$('dialog')) {
  $('.close',dlg).addEventListener('click',()=>dlg.close())
  dlg.addEventListener('click',e=>{
    const b=dlg.getBoundingClientRect()
    if(e.target===dlg && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) dlg.close()
  })
}
const clamp=(value,min,max)=>Math.min(max,Math.max(min,value))

// Convert the marked point in the photo into a position after object-fit: cover.
function projected(img,point){
  const area=img.getBoundingClientRect()
  const style=getComputedStyle(img)
  const [ax,ay]=style.objectPosition.split(' ').map(x=>parseFloat(x)/100)
  const w=img.naturalWidth||Number(img.getAttribute('width'))||881
  const h=img.naturalHeight||Number(img.getAttribute('height'))||437
  const scale=Math.max(area.width/w,area.height/h)
  return [(area.width-w*scale)*ax+w*scale*point[2]/100,(area.height-h*scale)*ay+h*scale*point[3]/100]
}
const marker=$('.point')
if(marker){
  const frames=$$('[data-frame]'), selectors=$$('[data-select]')
  function moveMarker(){
    const image=$('[data-frame].current img'), parent=$('.hero-inner')
    const [x,y]=projected(image,photos[marker.dataset.photo])
    const rect=parent.getBoundingClientRect()
    const mobile=matchMedia('(max-width: 760px)').matches
    const targetX=clamp(x-rect.left,rect.width*(mobile?.1:.61),rect.width-32)
    const targetY=clamp(y+image.parentElement.getBoundingClientRect().top-rect.top,mobile?100:128,mobile?$('.hero-art').offsetHeight-72:$('.frames').offsetTop-54)
    marker.style.left=targetX+'px'
    marker.style.top=targetY+'px'
    marker.classList.toggle('reverse',targetX+$('.focus-label').offsetWidth+44>rect.width)
  }
  for(const option of selectors)option.addEventListener('click',()=>{
    const id=option.dataset.select
    for(const slide of frames){
      slide.classList.toggle('current',slide.dataset.frame===id)
      slide.setAttribute('aria-hidden',slide.dataset.frame!==id)
    }
    for(const btn of selectors)btn.setAttribute('aria-pressed',btn===option)
    marker.dataset.photo=id
    $('.focus-label').textContent=photos[id][4]
    moveMarker()
  })
  // The photo may still be easing to its final scale after selection.
  for(const fig of frames){
    fig.addEventListener('transitionend',moveMarker)
    $('img',fig).addEventListener('load',moveMarker)
    $('img',fig).addEventListener('animationend',moveMarker)
  }
  moveMarker()
  new ResizeObserver(moveMarker).observe($('.hero-inner'))
}
const dialog=$('#mercek')
if(dialog){
  const stage=$('.inspect'),pic=$('#subject'),lens=$('.lens'), enlargement=$('img',lens), range=$('#power')
  let px=.5,py=.5
  function showLens(){
    if(!dialog.open)return
    const r=lens.offsetWidth/2,w=stage.clientWidth,h=stage.clientHeight,z=Number(range.value)
    if(!w||!h)return
    // Keep the round window visible even at the very edges of the photograph.
    const cx=clamp(px*w,r+6,w-r-6), cy=clamp(py*h,r+6,h-r-6)
    lens.style.left=cx+'px'
    lens.style.top=cy+'px'
    enlargement.style.width=(w*z)+'px'
    enlargement.style.height=(h*z)+'px'
    enlargement.style.left=clamp(r-px*w*z,2*r-w*z,0)+'px'
    enlargement.style.top=clamp(r-py*h*z,2*r-h*z,0)+'px'
    $('#powerLabel').textContent=z.toLocaleString('tr')+'×'
  }
  function move(x,y){
    px=clamp(x,0,1)
    py=clamp(y,0,1)
    showLens()
  }
  function point(e){
    const bounds=stage.getBoundingClientRect()
    move((e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height)
  }
  for(const button of $$('[data-photo]'))button.addEventListener('click',()=>{
    const id=button.dataset.photo,entry=photos[id]
    pic.alt=entry[1]
    pic.width=['sack','labels','machine','roll'].includes(id)?762:881
    pic.height=pic.getAttribute('width')==='762'?506:437
    pic.src=enlargement.src='assets/'+id+'.webp'
    $('#lens-title').textContent=entry[4]
    $('#lens-info').textContent=entry[5]
    range.value=2
    stage.style.aspectRatio=pic.getAttribute('width')+'/'+pic.getAttribute('height')
    dialog.showModal()
    dialog.scrollTop=0
    const prepare=()=>{
      if(!dialog.open)return
      const [x,y]=projected(pic,entry)
      move(x/stage.clientWidth,y/stage.clientHeight)
    }
    pic.onload=prepare
    prepare()
  })
  range.addEventListener('input',showLens)
  stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);point(e)})
  stage.addEventListener('pointermove',point)
  stage.addEventListener('keydown',e=>{
    const offset={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
    if(offset){e.preventDefault();move(px+offset[0]*.045,py+offset[1]*.045)}
  })
  new ResizeObserver(showLens).observe(stage)
}
const previews=$$('[data-picture]')
function preview(shot){
  previews.forEach(fig=>fig.classList.toggle('current',fig.dataset.picture===shot))
}
if(previews.length)for(const a of $$('.collection .row')){
  a.addEventListener('mouseenter',()=>preview(a.dataset.shot))
  a.addEventListener('focus',()=>preview(a.dataset.shot))
}
if($('.categories')){
  function category(){
    const group=['ribon','etiket'].includes(location.hash.slice(1))?location.hash.slice(1):'hepsi'
    $$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===group))
    $$('.collection .row').forEach((row,i)=>row.hidden=group!=='hepsi'&&group!==products[i].group.toLowerCase())
    preview($('.collection .row:not([hidden])').dataset.shot)
  }
  for(const btn of $$('[data-filter]'))btn.addEventListener('click',()=>{
    if(btn.dataset.filter!==location.hash.slice(1))location.hash=btn.dataset.filter
  })
  window.addEventListener('hashchange',category)
  category()
}

if($('#guide-form')){
  const form=$('#guide-form'),result=$('#result')
  const sets=[
    {label:'Ne seçmek istiyorsunuz?',options:['Etiket','Ribon','Henüz bilmiyorum']},
    {label:'Etiket nasıl sabitlenecek?',options:['Dikişle çuvala','Yapışkanla yüzeye','Henüz belli değil']},
    {label:'Yazıcınız nasıl baskı yapıyor?',options:['Termal transfer','Doğrudan termal','Bilmiyorum']},
    {label:'Baskı yüzeyi nedir?',options:['Kâğıt','Sentetik film','Bilmiyorum']},
    {label:'Baskı neye maruz kalacak?',options:['Kısa kullanım ve az temas','Sık sürtünme','Isı veya kimyasal teması']},
    {label:'Neyi iyileştirmek istiyorsunuz?',options:['Kalkan etiket kenarını','Silinen baskıyı','Dikiş altında kalan kodu']}
  ]
  let answers=[]
  function ask(index,focus=false){
    const {label,options}=sets[index]
    const field=document.createElement('fieldset')
    field.dataset.step=index
    field.innerHTML='<legend>'+label+'</legend>'+options.map((o,j)=>'<button type="button" aria-pressed="false" data-answer="'+j+'">'+o+'</button>').join('')
    form.append(field)
    if(focus)$('button',field).focus({preventScroll:true})
  }
  function show(text,ids=[],photo='press'){
    result.innerHTML='<figure><img src="assets/'+photo+'.webp" alt="'+photos[photo][1]+'"></figure><div class="choice"><h2>'+(ids.length?'İnceleyebileceğiniz ürünler':'Seçim için ipucu')+'</h2><p>'+text+'</p>'+ids.map(i=>'<a class="choice-link" href="'+products[i].slug+'.html">'+products[i].name+'<span aria-hidden="true">↗</span></a>').join('')+'</div>'
  }
  function reset(){
    form.innerHTML=''
    answers=[]
    ask(0)
    show('Etiket yerinden ayrılıyorsa yüzey ve sabitleme biçimine, yazı siliniyorsa baskı yöntemine bakın.')
  }
  const sewn=()=>show('Dikiş payını ve katlandıktan sonra kalan alanı işaretleyin. Baskı için yazıcınızla uyumlu malzemeyi ayrıca belirleyin.',[3],'sack')
  const sticky=()=>show('Etiketin yapışacağı yüzeyi, yapıştırıldığı sıcaklığı ve söküldüğünde iz kalıp kalmaması gerektiğini belirtin.',[4],'edge')
  form.addEventListener('click',e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    if(btn.id==='reset'){reset();$('button',form).focus();return}
    const section=btn.parentElement,index=Number(section.dataset.step),which=Number(btn.dataset.answer)
    while(section.nextElementSibling)section.nextElementSibling.remove()
    $$('button',section).forEach(b=>b.setAttribute('aria-pressed',b===btn))
    answers[index]=which
    if(index===0){
      ask([1,2,5][which])
      show(['Sabitleme biçimi etiketi belirler. Ön yüzün baskı yöntemine uyumunu da kontrol edin.','Önce cihazın ribon kullanıp kullanmadığını kontrol edin. Her iki yöntemi destekleyen cihazlarda etkin ayara bakın.','Sorunun ne zaman başladığını ve etiketin son okunacağı yeri not edin.'][which])
    }else if(index===1){
      if(which===0)sewn()
      else if(which===1)sticky()
      else show('Kapatma dikişine girecek bir etiket ile düz yüzeye yapıştırılacak bir etiketin malzeme gereksinimleri farklıdır.',[3,4],'labels')
    }else if(index===2){
      if(which===0){
        ask(3)
        show('Ribon, mürekkebi ısı yardımıyla etikete aktarır. Baskının geleceği etiket malzemesini seçin.',[],'machine')
      }else if(which===1){
        show('Doğrudan termal baskıda ribon gerekmez. Isıya duyarlı bir etiket gerekir. Sabitleme biçimine göre ilgili etiketin bu baskıya uygunluğunu kontrol edin.',[4,3],'labels')
      }else show('Kılavuzda “thermal transfer” ribonlu, “direct thermal” ise ribonsuz baskıyı belirtir. Yöntemi doğruladıktan sonra seçiminizi güncelleyin.')
    }else if(index===3){
      ask(4)
      show('Malzemeyi ve varsa üst kaplama bilgisini kutu etiketinden kontrol edin. Temasın sıklığını ve süresini ayrı tarif edin.',[],'roll')
    }else if(index===4){
      if(which===2)show(answers[3]===0?'Kaplamasız kâğıtta Resin aktarımı zayıf kalabilir. Önce kabul edilen kaplamayı ve yüzey değişikliği gerekip gerekmediğini teyit edin.':'Resin formülünün yüzey uyumunu ve kullanım koşullarını teknik föyden kontrol edin. Her formül her kimyasala dayanmaz.',[2],'machine')
      else if(answers[3]===1)show('Sentetik filmin üst kaplamasına uygun formülleri doğrulayın. Gerçek yazıcı hızında iki örneğin okunmasını karşılaştırın.',[1,2],'black')
      else if(answers[3]===2)show('Önce etiketin kâğıt mı, film mi olduğunu doğrulayın. Uyumlu bir yüzeyde Wax Resin değerlendirilebilir. Kâğıtta az temas için Wax ile de karşılaştırın.',which===1?[1]:[0,1],'roll')
      else if(which===1)show('Kâğıdın kaplamasını kontrol edin. Taşıma sonunda iz oluşuyorsa Wax Resin örneğini kullandığınız ribonla karşılaştırın.',[1],'black')
      else show('Az temas gören kâğıt etikette Wax ile başlayın. Kodu ilk baskıda ve son okuma noktasında deneyin.',[0],'roll')
    }else if(index===5){
      if(which===0)sticky()
      else if(which===2)sewn()
      else {ask(2);show('Silinmeyi incelemek için yazıcının baskı yöntemiyle başlayın.')}
    }
    form.insertAdjacentHTML('beforeend','<button type="button" class="text-btn" id="reset">Seçimleri sıfırla</button>')
    const last=section.nextElementSibling
    if(last.tagName!=='FIELDSET' && matchMedia('(max-width: 760px)').matches)result.scrollIntoView({block:'nearest'})
  })
  reset()
}

if($('#editor')){
  const form=$('#editor'),field=form.elements,items=$('#items'),output=$('#output'),statusBox=$('#status'),feedback=$('#copied'),txt=$('#txt')
  const storeKey='ribontek-mercek-teklif-v1'
  let lines=[],editing=-1,dirty=false,stored=true
  const getProduct=id=>products.find(p=>p.slug===id)
  const linkProduct=getProduct(new URLSearchParams(location.search).get('urun'))
  try{
    const raw=JSON.parse(localStorage.getItem(storeKey)||'[]')
    if(Array.isArray(raw))lines=raw.filter(x=>x&&['product','code','amount','note'].every(key=>typeof x[key]==='string')&&(getProduct(x.product)||x.code||x.note))
  }catch{stored=false}
  function save(){
    try{localStorage.setItem(storeKey,JSON.stringify(lines))}catch{stored=false}
  }
  function addText(tag,parent,text){
    const node=document.createElement(tag)
    node.textContent=text
    parent.append(node)
    return node
  }
  function details(row){
    return [row.code&&'Ürün kodu: '+row.code,row.amount&&'Miktar: '+row.amount,row.note&&'Açıklama: '+row.note].filter(Boolean)
  }
  function name(row){return getProduct(row.product)?.name||'Ürün talebi'}
  function render(message=''){
    items.replaceChildren()
    output.hidden=true
    feedback.textContent=''
    statusBox.textContent=message+(!stored?' Tarayıcı yerel kayda izin vermiyor. Sayfayı kapatmadan taslağı indirin.':'')
    if(!lines.length)addText('p',items,'Henüz ürün eklenmedi. Bir ürün seçebilir, ürün kodu yazabilir veya ihtiyacınızı tarif edebilirsiniz.')
    lines.forEach((row,i)=>{
      const item=document.createElement('article')
      items.append(item)
      addText('h3',item,name(row))
      for(const text of details(row))addText('p',item,text)
      const actions=document.createElement('div')
      actions.className='actions'
      item.append(actions)
      for(const action of ['Düzenle','Kaldır']){
        const button=addText('button',actions,action)
        button.className='text-btn'
        button.setAttribute('aria-label',action+' • '+(i+1)+'. kalem, '+name(row))
        button.addEventListener('click',()=>{
          if(action==='Kaldır'){
            lines.splice(i,1)
            if(editing===i)clearForm()
            else if(editing>i)editing--
            save()
            render('Kalem kaldırıldı.')
            const remaining=$$('article',items)
            if(remaining.length)$('button',remaining[Math.min(i,remaining.length-1)]).focus()
            else field.product.focus()
          }else{
            if(dirty && editing!==i){fail('Önce formdaki değişiklikleri kaydedin veya vazgeçin.');return}
            editing=i
            for(const key of Object.keys(row))if(['product','code','amount','note'].includes(key))field[key].value=row[key]
            hint()
            updateForm()
            output.hidden=true
            field.product.focus()
          }
        })
      }
    })
    $('#prepare').hidden=!lines.length
  }
  function hint(){
    $('#hint').textContent=getProduct(field.product.value)?.request||'Yalnızca bildiğiniz alanları doldurun.'
  }
  function updateForm(){
    $('#editor-title').textContent=editing===-1?'Ürün ekleyin':'Kalemi düzenleyin'
    $('[data-qa=add] span').textContent=editing===-1?'Kalem ekle':'Değişikliği kaydet'
    $('#cancel').hidden=editing===-1&&!dirty
    $('#validation').textContent=''
  }
  function clearForm(){
    form.reset()
    editing=-1
    dirty=false
    hint()
    updateForm()
  }
  function fail(text){
    $('#validation').textContent=text
    field.code.focus()
  }
  function compose(){
    return ['Merhaba,','','Aşağıdaki ürünler için uygunluk bilgisi ve teklif rica ederiz.','',lines.map((line,i)=>[(i+1)+'. '+name(line),...details(line)].join('\n')).join('\n\n'),'','Teşekkürler.'].join('\n')
  }
  field.product.value=linkProduct?.slug||''
  hint()
  render()
  form.addEventListener('input',()=>{dirty=true;hint();updateForm();output.hidden=true})
  form.addEventListener('submit',e=>{
    e.preventDefault()
    const row=Object.fromEntries(['product','code','amount','note'].map(key=>[key,field[key].value.trim()]))
    if(!(row.product||row.code||row.note)){fail('Ürün seçin, kod yazın veya kullanım ihtiyacınızı belirtin.');return}
    const isEdit=editing!==-1
    if(isEdit)lines[editing]=row
    else lines.push(row)
    clearForm()
    save()
    render(isEdit?'Değişiklik kaydedildi.':'Kalem eklendi.')
    if(matchMedia('(max-width: 760px)').matches)$('#prepare').scrollIntoView({block:'nearest'})
  })
  $('#cancel').addEventListener('click',()=>{clearForm();field.product.focus()})
  $('#prepare').addEventListener('click',()=>{
    if(dirty||editing!==-1){fail('Önce formdaki değişiklikleri kaydedin veya vazgeçin.');return}
    if(!lines.length)return
    statusBox.textContent='Talep metni hazır. Henüz gönderilmedi.'
    txt.value=compose()
    output.hidden=false
    feedback.textContent=''
    txt.focus({preventScroll:true})
    output.scrollIntoView({block:'nearest'})
  })
  $('#copy').addEventListener('click',async()=>{
    let copied=false
    try{await navigator.clipboard.writeText(txt.value);copied=true}
    catch{
      txt.focus()
      txt.select()
      try{copied=document.execCommand('copy')}catch{}
    }
    feedback.textContent=copied?'Talep metni kopyalandı.':'Metin seçildi. Cihazınızın kopyalama komutunu kullanın.'
  })
  $('#save').addEventListener('click',()=>{
    const file=new Blob(['\uFEFF',txt.value.replaceAll('\n','\r\n')],{type:'text/plain;charset=utf-8'})
    const link=document.createElement('a')
    link.download='RibonTek-teklif-talebi.txt'
    link.href=URL.createObjectURL(file)
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
    feedback.textContent='TXT dosyası için indirme başlatıldı.'
  })
}
