const diagnostics = new URLSearchParams(location.search).get('quality') === '1'
  ? document.createElement('div') : null
if (diagnostics) {
  diagnostics.style.cssText = 'position:fixed;top:2%;left:2%;z-index:9999;background:#000d;color:white;padding:.6em;font:600 clamp(15px,2.2vmin,50px)/1.5 sans-serif;white-space:pre-line;pointer-events:none'
  document.body.append(diagnostics)
}
function showQuality(label) {
  if (!diagnostics) return
  const frame = document.getElementById('yt')
  const size = frame ? '\n播放器 ' + frame.clientWidth + ' × ' + frame.clientHeight + ' CSS px' : ''
  diagnostics.textContent = 'YouTube  ' + label + size +
    '\n網頁 ' + innerWidth + ' × ' + innerHeight + ' CSS px　DPR ' + devicePixelRatio
}
const qualityLabels = {
  tiny:'144p', small:'240p', medium:'360p', large:'480p',
  hd720:'720p', hd1080:'1080p FHD', hd1440:'1440p', hd2160:'2160p 4K'
}
const $=q=>document.querySelector(q)
const main=$('main'), media=$('#media'),zoom=$('#zoom')
$('#lineup').innerHTML=products.map((p,i)=>'<button type="button"><img alt="'+p.zh+'" src="'+(i+1)+'.png"></button>').join('')
const lids=Array.from(document.querySelectorAll('#lineup img'))
let current=-1,revision=0,player,notice
const backButton=document.createElement('button')
backButton.id='home'
backButton.textContent='‹ 返回首頁'
backButton.hidden=true
document.body.append(backButton)
backButton.onclick=()=>{if(current>=0)leave()}
lids.forEach((img,i)=>img.parentElement.onclick=()=>{
  if(current===-1&&!zoom.childElementCount)openItem(i,true)
})
function later(fn,ms){
  const id=revision
  setTimeout(()=>{if(id===revision)fn()},ms)
}
function stop(){
  revision++
  $('aside').hidden=true
  if(player){player.destroy();player=null}
  const v=$('video')
  if(v)v.pause()
  media.replaceChildren()
  media.className=''
  showQuality('等待影片')
}
function movie(src,cm,done){
  const id=revision
  let last=Date.now(), started=false
  const finish=()=>{if(id===revision)done()}
  const playing=()=>{
    if(id!==revision)return
    started=true;last=Date.now();media.classList.add('play')
  }
  function check(){
    if(Date.now()-last>settings.videoTimeout*1000)return finish()
    later(check,500)
  }
  if(!src)return finish()
  if(cm)media.className='cm'
  check()
  if(!/^[\w-]{11}$/.test(src)){
    const v=document.createElement('video')
    v.playsInline=true;v.onended=v.onerror=finish
    v.onplaying=playing;v.ontimeupdate=()=>{if(!v.paused)last=Date.now()}
    media.append(v);v.src=src;v.play().catch(finish)
    return
  }
  if(location.protocol==='file:')return finish()
  function connect(){
    if(!window.YT?.Player)return later(connect,150)
    media.innerHTML='<div id="yt"></div>'
    let pos=-1
    let quality='尚未回報'
    player=new YT.Player('yt',{videoId:src,playerVars:{controls:0,playsinline:1,disablekb:1,rel:0,origin:location.origin},
      events:{
        onReady:e=>{if(id===revision){e.target.unMute();e.target.playVideo()}},
        onPlaybackQualityChange:e=>{
          if(id!==revision || !diagnostics)return
          quality=qualityLabels[e.data] || e.data || '尚未回報'
          showQuality(quality)
        },
        onError:finish,
        onStateChange:e=>{if(e.data===1)playing();if(e.data===0)finish()}
      }})
    function monitor(){
      showQuality(quality)
      const t=player?.getCurrentTime?.()
      if(started&&t>pos){pos=t;last=Date.now()}
      later(monitor,500)
    }
    later(monitor,500)
  }
  connect()
}
if(location.protocol!=='file:'){
 const script=document.createElement('script')
 script.src='https://www.youtube.com/iframe_api';document.head.append(script)
}
function idle(){
  backButton.hidden=true;stop();current=-1;main.className='';main.replaceChildren();zoom.replaceChildren()
  later(()=>movie(settings.cm,true,idle),settings.slideSeconds*1000)
}
function pose(i){
  const r=lids[i].getBoundingClientRect()
  return 'translate('+(r.x+r.width/2-innerWidth/2)+'px,'+(r.y+r.height/2-innerHeight/2)+'px) scale('+r.width/(1.55*Math.max(innerWidth,innerHeight))+')'
}
function leave(){
  backButton.hidden=true
  stop();main.className=''
  const i=current;current=-1
  zoom.lastElementChild?.animate([{transform:'none'},{transform:pose(i)}],{duration:440,easing:'ease-in-out',fill:'forwards'})
  later(idle,445)
}
function gallery(i){
  const p=products[i]
  const photos=Array.from({length:5},(_,j)=>'<img src="'+(j?'assets/'+(i+1)+'-'+(j+1):i+1)+'.jpg">').join('')
  const bars=p.scores.map((s,j)=>'<div class="meter" style="--score:'+s*10+'%">'+['造型力','光澤度'][j]+'<b>'+s+'</b><div><i></i></div></div>').join('')
  const hair=p.lengths.map((on,j)=>'<span class="'+(on?'on':'')+'">'+['極短髮','短髮','中短髮','中長髮'][j]+'</span>').join('')
  main.style.setProperty('--color',p.color)
  main.innerHTML=`<section><figure><div id="photo">${photos}<span></span></div><div id="thumbs">${photos}</div><img id="pack" src="assets/${i+1}-pack.png"></figure>
  <article><small>${i<4?'Renewal':'New!'}</small>${p.en}<div><h1>${p.zh}</h1><em>${p.size}</em></div>
  <strong>${p.tag}</strong><div class="metrics"><div>${bars}</div><div>● 適用髮長<div class="lengths">${hair}</div></div></div>
  <div class="tips">● 適用對象${p.tips.map(s=>'<p>'+s+'</p>').join('')}</div></article></section>`
  show(0)
}
function show(j){
  document.querySelectorAll('#photo img,#thumbs img').forEach((img,k)=>img.classList.toggle('on',k%5===j))
  $('#photo span').textContent=j===1?'Before':'After'
}
function openItem(i,tapped=false){
  backButton.hidden=!tapped
  const entryDuration=tapped?1200:800
  const previous=current,change=previous>=0&&main.classList.contains('active')&&previous!==i
  stop();current=i
  const lid=lids[i].cloneNode()
  if(change){
    zoom.append(lid)
    lid.animate([{opacity:0},{opacity:1}],320)
    later(()=>zoom.replaceChildren(lid),330)
    const dir=i>previous?1:-1
    const old=$('section')
    gallery(i)
    old.style.pointerEvents='none';main.append(old)
    old.animate([{transform:'none'},{transform:'translateX('+(-105*dir)+'vw)'}],{duration:600,fill:'forwards'})
    $('section').animate([{transform:'translateX('+(105*dir)+'vw)'},{transform:'none'}],{duration:600,easing:'ease-out'})
    later(()=>old.remove(),610)
  }else if(previous!==i||!main.classList.contains('active')){
    main.className='';zoom.replaceChildren(lid);gallery(i)
    const start=pose(i)
    lid.animate([{transform:start+' rotate(0deg)',easing:'cubic-bezier(.2,.85,.35,1.3)'},{transform:start+' rotate(-34deg) scale(.6)',offset:.5,easing:'cubic-bezier(.22,.8,.36,1.08)'},{transform:'translate(0px,0px) scale(1) rotate(34deg) scale(1)'}],{duration:entryDuration,fill:'forwards'})
    later(()=>main.className='active',entryDuration-220)
  }else{
    zoom.replaceChildren(lid);gallery(i)
  }
  const delay=change?620:previous===i?900:entryDuration+160
  for(let j=1;j<5;j++)later(()=>show(j),delay+j*settings.photoSeconds*1000)
  later(()=>movie(settings.tutorials[i]??products[i].video,false,leave),delay+5*settings.photoSeconds*1000)
}
let buffer='',lastKey=0
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(Date.now()-lastKey>1500)buffer=''
  lastKey=Date.now()
  if(e.key==='Enter'||e.key==='Tab'){
    e.preventDefault()
    const code=buffer;buffer=''
    if(!code)return
    let i=settings.codes.findIndex(a=>a.includes(code))
    if(i<0&&settings.demo&&/^100[1-6]$/.test(code))i=Number(code)-1001
    if(i>=0)openItem(i)
    else{clearTimeout(notice);$('aside').hidden=false;notice=setTimeout(()=>$('aside').hidden=true,1800)}
  }else if(e.key.length===1)buffer=(buffer+e.key).slice(-64)
})
idle()
