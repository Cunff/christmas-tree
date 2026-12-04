const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.hash.slice(1));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const embedded = ios && (!/Safari\//.test(navigator.userAgent) || /FBAN|FBAV|Zalo|Instagram|MicroMessenger/.test(navigator.userAgent));
const intro = document.createElement('section');
intro.id = 'v5Intro';
intro.innerHTML = '<div class="v5star">✦</div><small>A CHRISTMAS WISH</small><h1>Merry Christmas</h1><p id="v5Recipient"></p><p id="v5Safari" hidden>Để dùng camera, hãy mở liên kết bằng Safari.</p><button id="v5Copy" hidden>Sao chép liên kết</button><button id="v5Enter">Bước vào đêm Giáng Sinh</button><p id="v5Status" role="status"></p>';
document.body.append(intro);
$('v5Recipient').textContent = params.get('to') ? 'Dành tặng ' + params.get('to') : 'Một đêm đông kỳ diệu';
$('v5Safari').hidden = $('v5Copy').hidden = !embedded;
$('v5Copy').onclick = async () => {try {await navigator.clipboard.writeText(location.href); $('v5Status').textContent='Đã sao chép';} catch { $('v5Status').textContent='Hãy sao chép địa chỉ từ menu trình duyệt.';}};
$('v5Enter').onclick = () => {intro.remove(); $('backgroundMusic')?.play().catch(()=>{});};
const gift = $('v4ReceiveGift');
if (gift) {
 gift.firstElementChild.innerHTML='<span class="v5box"><i></i><b></b><em>✦</em></span>';
 gift.addEventListener('click',()=>{gift.classList.add('v5opening');}, {capture:true,once:true});
}
const seal = document.querySelector('.magic-seal'); if(seal) seal.textContent='❄';
const aurora = document.createElement('div'); aurora.id='v5Aurora'; document.body.prepend(aurora);
const toolbar=document.querySelector('.toolbar');
const quality=document.createElement('button'); quality.className='tool'; quality.textContent='Đồ họa: tự động'; toolbar?.append(quality);
let mode=0; try {mode=Number(localStorage.getItem('christmasQuality'))===1?1:0;} catch {}
function apply(){quality.textContent=mode?'Đồ họa: nhẹ':'Đồ họa: tự động'; document.body.classList.toggle('v5lite',!!mode); window.christmasQuality?.(!!mode);}
quality.onclick=()=>{mode=1-mode;try{localStorage.setItem('christmasQuality',String(mode));}catch{} apply();}; apply();
// Optional public assets, explicitly configured by the owner.
try {
 const response=await fetch('./gift-data.json');
 if(response.ok){const data=await response.json(); const files=[];
 for(const path of (Array.isArray(data.photos)?data.photos:[]).slice(0,30)){
  try{const url=new URL(path,location.href);if(url.origin!==location.origin)continue;const r=await fetch(url);if(!r.ok)continue;const b=await r.blob();if(b.type.startsWith('image/'))files.push(new File([b],url.pathname.split('/').pop(),{type:b.type}));}catch{}
 }
 if(files.length){const input=$('photoInput');const transfer=new DataTransfer();files.forEach(f=>transfer.items.add(f));input.files=transfer.files;input.dispatchEvent(new Event('change'));}
 if(typeof data.music==='string' && data.music){const url=new URL(data.music,location.href);if(url.origin===location.origin){$('backgroundMusic').src=url.href;}}
 }
} catch(e){console.warn('V5 assets:',e);}
