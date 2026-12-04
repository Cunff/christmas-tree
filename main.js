import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { startHandTracking } from "./gesture.js";

const canvas=document.querySelector("#scene");
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x061219,.035);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,100);
camera.position.set(0,1.3,11.8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.AmbientLight(0x9ebdc4,1.05));
const warm=new THREE.PointLight(0xffd58a,3.4,22);warm.position.set(3,5,4);scene.add(warm);
const cool=new THREE.PointLight(0x398acb,2.4,20);cool.position.set(-4,1,-3);scene.add(cool);

const COUNT=28000, positions=new Float32Array(COUNT*3), randoms=new Float32Array(COUNT);
const targets=new Float32Array(COUNT*3), scatter=new Float32Array(COUNT*3);
for(let i=0;i<COUNT;i++){
  const t=i/COUNT, y=-2.35+t*4.75, radius=(1-t)*1.95+.035;
  const a=t*Math.PI*2*18+Math.random()*.22, r=radius*(.65+Math.random()*.35);
  targets[i*3]=Math.cos(a)*r;targets[i*3+1]=y;targets[i*3+2]=Math.sin(a)*r;
  const u=Math.random()*2-1, phi=Math.random()*Math.PI*2, rr=2.2+Math.random()*4.8;
  scatter[i*3]=Math.sqrt(1-u*u)*Math.cos(phi)*rr;
  scatter[i*3+1]=u*rr*.78;scatter[i*3+2]=Math.sqrt(1-u*u)*Math.sin(phi)*rr;
  positions[i*3]=targets[i*3];positions[i*3+1]=targets[i*3+1];positions[i*3+2]=targets[i*3+2];
  randoms[i]=Math.random();
}
const geometry=new THREE.BufferGeometry();
geometry.setAttribute("position",new THREE.BufferAttribute(positions,3));
geometry.setAttribute("aTarget",new THREE.BufferAttribute(targets,3));
geometry.setAttribute("aScatter",new THREE.BufferAttribute(scatter,3));
geometry.setAttribute("aRandom",new THREE.BufferAttribute(randoms,1));
const material=new THREE.ShaderMaterial({
  uniforms:{uTime:{value:0},uSpread:{value:0},uPixelRatio:{value:Math.min(devicePixelRatio,2)}},
  vertexShader:`attribute vec3 aTarget;attribute vec3 aScatter;attribute float aRandom;
  uniform float uTime,uSpread,uPixelRatio; varying float vGlow;
  void main(){vec3 p=mix(aTarget,aScatter,uSpread);
  p.x+=sin(uTime*.8+aRandom*18.)*.018;p.y+=cos(uTime*.6+aRandom*22.)*.018;
  vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  gl_PointSize=(1.2+aRandom*2.5)*uPixelRatio*(10./max(1.,-mv.z));vGlow=.55+.45*sin(uTime*2.+aRandom*35.);}`,
  fragmentShader:`varying float vGlow;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);
  if(d>.5)discard;float halo=smoothstep(.5,0.,d);vec3 c=mix(vec3(.20,.72,.56),vec3(1.,.82,.48),vGlow);
  gl_FragColor=vec4(c,halo*(.65+.35*vGlow));}`,
  transparent:true,depthWrite:false,blending:THREE.AdditiveBlending
});
const particles=new THREE.Points(geometry,material);scene.add(particles);
const tree=new THREE.Group();scene.add(tree);
const coneMat=new THREE.MeshStandardMaterial({color:0x07553e,roughness:.72,metalness:.08});
for(let i=0;i<5;i++){const cone=new THREE.Mesh(new THREE.ConeGeometry(1.8-i*.29,1.42,48),coneMat);cone.position.y=-1.7+i*.75;tree.add(cone)}
const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18,.25,.72,18),new THREE.MeshStandardMaterial({color:0x704326}));trunk.position.y=-2.35;tree.add(trunk);
const ornaments=[];
const mats=[new THREE.MeshStandardMaterial({color:0xffd36d,metalness:.75,roughness:.2,emissive:0x75450a}),
 new THREE.MeshStandardMaterial({color:0xc52f45,metalness:.55,roughness:.25}),
 new THREE.MeshStandardMaterial({color:0xeaf4e9,metalness:.4,roughness:.18})];
for(let i=0;i<170;i++){const t=Math.random(),y=-2.15+t*4.2,r=(1-t)*1.78+.1,a=Math.random()*Math.PI*2;
 const m=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.035,12,10),mats[i%3]);
 m.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(m);ornaments.push(m)}
const star=new THREE.Mesh(new THREE.IcosahedronGeometry(.27,1),new THREE.MeshBasicMaterial({color:0xffe6a0}));
star.position.y=2.65;tree.add(star);const starGlow=new THREE.PointLight(0xffd27a,2.8,5);starGlow.position.copy(star.position);tree.add(starGlow);
const garland=new THREE.Group();tree.add(garland);
for(let j=0;j<3;j++){const pts=[];for(let k=0;k<=220;k++){const t=k/220,y=-2.1+t*4.4,r=(1-t)*1.8+.12,a=t*Math.PI*2*3.3+j*2.1;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}
 garland.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:j===1?0xf2d18a:0x80cbb5,transparent:true,opacity:.7})))}

const snowN=1600,snowPos=new Float32Array(snowN*3),snowSpeed=[];
for(let i=0;i<snowN;i++){snowPos[i*3]=(Math.random()-.5)*22;snowPos[i*3+1]=Math.random()*13-5;snowPos[i*3+2]=(Math.random()-.5)*15;snowSpeed[i]=.006+Math.random()*.018}
const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute("position",new THREE.BufferAttribute(snowPos,3));
const snow=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xeaf5ff,size:.035,transparent:true,opacity:.8}));scene.add(snow);

let spread=0,targetSpread=0,rotation=0,rotationX=0,autoSpin=true,dragging=false,lastX=0,lastY=0,okCooldown=0,clean=false,stopCamera=null;
canvas.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener("pointermove",e=>{if(!dragging)return;rotation+=(e.clientX-lastX)*.006;rotationX+=(e.clientY-lastY)*.002;rotationX=THREE.MathUtils.clamp(rotationX,-.35,.35);lastX=e.clientX;lastY=e.clientY});
canvas.addEventListener("pointerup",()=>dragging=false);canvas.addEventListener("pointercancel",()=>dragging=false);
addEventListener("wheel",e=>{camera.position.z=THREE.MathUtils.clamp(camera.position.z+e.deltaY*.006,7,17)},{passive:true});
const toastEl=document.querySelector("#toast");let toastTimer;
function toast(s){toastEl.textContent=s;toastEl.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove("show"),2300)}
const statusEl=document.querySelector("#gestureStatus");
function gestureName(g){return ({fist:"Đã nhận diện: nắm tay — gom cây",open:"Đã nhận diện: xòe tay — bung hạt",move:"Đang theo dõi chuyển động bàn tay",ok:"Đã nhận diện: OK — gửi lời chúc"})[g]||"Đang theo dõi bàn tay"}
document.querySelector("#cameraBtn").addEventListener("click",async()=>{
 const btn=document.querySelector("#cameraBtn"),video=document.querySelector("#camera");
 if(stopCamera){stopCamera();stopCamera=null;video.style.display="none";btn.querySelector("span").textContent="Bật camera";statusEl.textContent="Đã tắt camera";toast("Đã tắt camera");return}
 if(!navigator.mediaDevices?.getUserMedia){toast("Trình duyệt không hỗ trợ camera");return}
 try{btn.querySelector("span").textContent="Đang tải...";
  stopCamera=await startHandTracking(video,({gesture,x})=>{
   if(gesture==="fist")targetSpread=0;
   if(gesture==="open")targetSpread=.92;
   if(gesture==="ok"&&performance.now()>okCooldown){okCooldown=performance.now()+2600;wishBurst();toast("Một điều ước đang bay lên ✨")}
   rotation+=(.5-x)*.012;
  },g=>statusEl.textContent=gestureName(g));
  video.style.display="block";btn.querySelector("span").textContent="Tắt camera";toast("Camera đã sẵn sàng — hãy đưa tay vào khung hình");
 }catch(err){console.error(err);btn.querySelector("span").textContent="Bật camera";toast("Không mở được camera. Hãy cấp quyền và dùng HTTPS.");statusEl.textContent="Camera chưa được bật"}
});
function wishBurst(){targetSpread=.78;setTimeout(()=>targetSpread=0,1700);document.querySelector("#wishLine").textContent="May every wish find its way to you ✦"}
document.querySelector("#galleryBtn").addEventListener("click",()=>document.querySelector("#photoInput").click());
document.querySelector("#photoInput").addEventListener("change",e=>{
 const layer=document.querySelector("#photoLayer");[...e.target.files].slice(0,10).forEach((f,i)=>{
  const url=URL.createObjectURL(f),img=document.createElement("img");img.src=url;img.className="memory-photo";img.alt="Ảnh kỷ niệm";
  const angle=i/10*Math.PI*2;img.style.left=`calc(50% + ${Math.cos(angle)*Math.min(innerWidth*.31,340)}px)`;img.style.top=`calc(49% + ${Math.sin(angle)*Math.min(innerHeight*.27,210)}px)`;img.style.animationDelay=`${i*.22}s`;
  img.addEventListener("click",()=>{img.style.transform="scale(1.8)";img.style.zIndex=4;setTimeout(()=>{img.style.transform="";img.style.zIndex=""},2200)});layer.appendChild(img)});
 if(e.target.files.length)toast("Đã treo ảnh kỷ niệm lên khung hình");e.target.value="";
});
const dialog=document.querySelector("#wishDialog");
document.querySelector("#wishBtn").addEventListener("click",()=>dialog.showModal());
document.querySelector("#saveWish").addEventListener("click",()=>{const v=document.querySelector("#wishInput").value.trim();if(v)document.querySelector("#wishLine").textContent=v});
document.querySelector("#fullscreenBtn").addEventListener("click",()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()});
document.querySelector("#cleanBtn").addEventListener("click",()=>{clean=!clean;document.querySelector("#app").classList.toggle("clean",clean);document.querySelector("#cleanBtn span").textContent=clean?"Hiện giao diện":"Ẩn giao diện"});
addEventListener("keydown",e=>{if(e.key.toLowerCase()==="p"){clean=!clean;document.querySelector("#app").classList.toggle("clean",clean)}if(e.key==="Escape"&&clean){clean=false;document.querySelector("#app").classList.remove("clean")}});

const clock=new THREE.Clock();
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime();
 spread=THREE.MathUtils.damp(spread,targetSpread,2.7,clock.getDelta());
 material.uniforms.uTime.value=t;material.uniforms.uSpread.value=spread;
 if(autoSpin&&!dragging)rotation+=.0018;
 tree.rotation.y=rotation;tree.rotation.x=rotationX;particles.rotation.y=rotation*.42;particles.rotation.x=rotationX*.6;
 star.rotation.y=t*.7;star.rotation.z=Math.sin(t*1.7)*.13;star.scale.setScalar(1+Math.sin(t*3)*.08);
 const p=snow.geometry.attributes.position.array;
 for(let i=0;i<snowN;i++){const k=i*3;p[k+1]-=snowSpeed[i];p[k]+=(Math.sin(t+i)*.0007);if(p[k+1]<-5){p[k+1]=8;p[k]=(Math.random()-.5)*22}}
 snow.geometry.attributes.position.needsUpdate=true;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2))});

// ===== CHRISTMAS SETTINGS =====

const settingsBtn = document.createElement("button");
settingsBtn.className = "tool";
settingsBtn.innerHTML = "⚙ <span>Cài đặt</span>";
document.querySelector(".toolbar").appendChild(settingsBtn);

const settings = document.createElement("dialog");
settings.className = "modal";
settings.innerHTML = `
  <div style="display:grid;gap:16px">
    <button class="close" id="closeSettings">×</button>
    <h2 style="color:#f1d99a">⚙ Cài đặt</h2>

    <label>Màu sắc hiệu ứng</label>
    <select id="treeColor">
      <option value="0">Vàng kim</option>
      <option value="80">Xanh ngọc</option>
      <option value="160">Xanh băng</option>
      <option value="260">Hồng tím</option>
    </select>

    <label>Kích thước cây thông</label>
    <input id="treeSize" type="range"
      min="0.6" max="1.25" step="0.05" value="1">

    <label>Độ sáng</label>
    <input id="treeBrightness" type="range"
      min="0.2" max="1.5" step="0.05" value="1">

    <label>
      <input id="enableSnow" type="checkbox" checked>
      Hiệu ứng tuyết rơi
    </label>

    <label>
      <input id="enableSpin" type="checkbox" checked>
      Tự động xoay cây thông
    </label>

    <label>Nhạc nền</label>
    <input id="musicUpload" type="file" accept="audio/*">
    <audio id="backgroundMusic" loop controls
      style="width:100%"></audio>

    <label>Âm lượng</label>
    <input id="musicVolume" type="range"
      min="0" max="1" step="0.01" value="0.5">

    <button class="action" id="resetSettings">
      Khôi phục mặc định
    </button>

    <button class="action" id="saveSettings">
      Hoàn tất
    </button>
  </div>
`;

document.body.appendChild(settings);

const getSetting = id => document.getElementById(id);

settingsBtn.onclick = () => settings.showModal();

getSetting("closeSettings").onclick =
  () => settings.close();

getSetting("saveSettings").onclick =
  () => settings.close();

function applySettings() {
  const scale = Number(getSetting("treeSize").value);
  const brightness = getSetting("treeBrightness").value;
  const hue = getSetting("treeColor").value;

  tree.scale.setScalar(scale);
  particles.scale.setScalar(scale);

  snow.visible = getSetting("enableSnow").checked;
  autoSpin = getSetting("enableSpin").checked;

  canvas.style.filter =
    `brightness(${brightness}) hue-rotate(${hue}deg)`;

  getSetting("backgroundMusic").volume =
    Number(getSetting("musicVolume").value);
}

settings.addEventListener("input", applySettings);

let musicURL;

getSetting("musicUpload").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;

  if (musicURL) URL.revokeObjectURL(musicURL);

  musicURL = URL.createObjectURL(file);
  const audio = getSetting("backgroundMusic");

  audio.src = musicURL;
  audio.volume = Number(getSetting("musicVolume").value);
  audio.play().catch(() => {});
};

getSetting("resetSettings").onclick = () => {
  getSetting("treeColor").value = 0;
  getSetting("treeSize").value = 1;
  getSetting("treeBrightness").value = 1;
  getSetting("enableSnow").checked = true;
  getSetting("enableSpin").checked = true;
  getSetting("musicVolume").value = 0.5;

  applySettings();
};

applySettings();

// ===== MAGIC PARTICLE CHRISTMAS TREE =====

// Ẩn cây thông dạng khối
tree.children.forEach(object => {
  if (object !== star && object !== starGlow) {
    object.visible = false;
  }
});

// Tạo 60.000 hạt bụi ánh sáng
const dustCount = 60000;
const dustPosition = new Float32Array(dustCount * 3);
const dustScatter = new Float32Array(dustCount * 3);
const dustRandom = new Float32Array(dustCount);

for (let i = 0; i < dustCount; i++) {
  const t = Math.random();
  const angle = Math.random() * Math.PI * 2;
  const radius = (1 - t) * 2.1;
  const r = radius * Math.sqrt(Math.random());

  dustPosition[i * 3] = Math.cos(angle) * r;
  dustPosition[i * 3 + 1] = t * 4.8 - 2.35;
  dustPosition[i * 3 + 2] = Math.sin(angle) * r;

  dustScatter[i * 3] = (Math.random() - 0.5) * 14;
  dustScatter[i * 3 + 1] = (Math.random() - 0.5) * 10;
  dustScatter[i * 3 + 2] = (Math.random() - 0.5) * 14;

  dustRandom[i] = Math.random();
}

const dustGeometry = new THREE.BufferGeometry();

dustGeometry.setAttribute(
  "position",
  new THREE.BufferAttribute(dustPosition, 3)
);

dustGeometry.setAttribute(
  "aScatter",
  new THREE.BufferAttribute(dustScatter, 3)
);

dustGeometry.setAttribute(
  "aRandom",
  new THREE.BufferAttribute(dustRandom, 1)
);

const dustMaterial = new THREE.ShaderMaterial({
  uniforms: {
    uTime: { value: 0 },
    uSpread: { value: 0 },
    uPixelRatio: {
      value: Math.min(devicePixelRatio, 2)
    }
  },

  vertexShader: `
    attribute vec3 aScatter;
    attribute float aRandom;

    uniform float uTime;
    uniform float uSpread;
    uniform float uPixelRatio;

    varying float vSparkle;
    varying float vRandom;

    void main() {
      vec3 p = mix(position, aScatter, uSpread);

      float phase = aRandom * 60.0;

      p.x += sin(uTime * 0.7 + phase) * 0.035;
      p.y += cos(uTime * 0.5 + phase) * 0.045;
      p.z += sin(uTime * 0.6 + phase) * 0.035;

      vSparkle = pow(
        0.5 + 0.5 * sin(uTime * 2.5 + phase),
        3.0
      );

      vRandom = aRandom;

      vec4 mv = modelViewMatrix * vec4(p, 1.0);

      gl_Position = projectionMatrix * mv;

      gl_PointSize =
        (1.0 + aRandom * 2.8 + vSparkle * 3.0)
        * uPixelRatio
        * (9.0 / max(1.0, -mv.z));
    }
  `,

  fragmentShader: `
    varying float vSparkle;
    varying float vRandom;

    void main() {
      float d = length(gl_PointCoord - 0.5);

      if (d > 0.5) discard;

      float halo = exp(-d * d * 22.0);
      float core = exp(-d * d * 100.0);

      vec3 gold = vec3(1.0, 0.66, 0.18);
      vec3 champagne = vec3(1.0, 0.90, 0.62);
      vec3 white = vec3(1.0, 0.98, 0.90);

      vec3 color = mix(gold, champagne, vRandom);
      color = mix(color, white, vSparkle);

      float alpha =
        (halo * 0.35 + core * 0.65)
        * (0.35 + vSparkle * 0.65);

      gl_FragColor = vec4(color, alpha);
    }
  `,

  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending
});

// Thay thế hệ thống hạt cũ
particles.geometry.dispose();
particles.material.dispose();

particles.geometry = dustGeometry;
particles.material = dustMaterial;
particles.frustumCulled = false;

// Đồng bộ chuyển động và cử chỉ tay
let previousDustTime = performance.now();
let dustSpread = 0;

function animateMagicDust(now) {
  const dt = Math.min(
    (now - previousDustTime) / 1000,
    0.1
  );

  previousDustTime = now;

  dustSpread = THREE.MathUtils.damp(
    dustSpread,
    targetSpread,
    3,
    dt
  );

  dustMaterial.uniforms.uTime.value = now / 1000;
  dustMaterial.uniforms.uSpread.value = dustSpread;

  requestAnimationFrame(animateMagicDust);
}

requestAnimationFrame(animateMagicDust);

// Tạo ngôi sao vàng năm cánh
const magicStarShape = new THREE.Shape();

for (let i = 0; i < 10; i++) {
  const angle = Math.PI / 2 + i * Math.PI / 5;
  const r = i % 2 === 0 ? 0.35 : 0.15;

  const x = Math.cos(angle) * r;
  const y = Math.sin(angle) * r;

  if (i === 0) magicStarShape.moveTo(x, y);
  else magicStarShape.lineTo(x, y);
}

magicStarShape.closePath();

star.geometry.dispose();

star.geometry = new THREE.ExtrudeGeometry(
  magicStarShape,
  {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 3
  }
);

star.material = new THREE.MeshBasicMaterial({
  color: 0xffe6a0
});

star.position.y = 2.7;

// ===== LUXURY CHRISTMAS LIGHTS =====

const luxuryLights = new THREE.Group();
tree.add(luxuryLights);

const glowingBalls = [];

const lightColors = [
  0xffd36a,
  0xff334f,
  0x48ffbb,
  0xfff4d8
];

// Tạo kết cấu quầng sáng
const glowCanvas = document.createElement("canvas");
glowCanvas.width = 128;
glowCanvas.height = 128;

const glowCtx = glowCanvas.getContext("2d");

const gradient = glowCtx.createRadialGradient(
  64, 64, 0,
  64, 64, 64
);

gradient.addColorStop(0, "rgba(255,255,255,1)");
gradient.addColorStop(0.2, "rgba(255,255,255,0.7)");
gradient.addColorStop(0.5, "rgba(255,255,255,0.15)");
gradient.addColorStop(1, "rgba(255,255,255,0)");

glowCtx.fillStyle = gradient;
glowCtx.fillRect(0, 0, 128, 128);

const glowTexture = new THREE.CanvasTexture(
  glowCanvas
);

const ballGeometry = new THREE.SphereGeometry(
  1, 20, 16
);

// ===== 120 QUẢ CẦU PHÁT SÁNG =====

for (let i = 0; i < 120; i++) {

  const height = 0.04 + Math.random() * 0.86;
  const angle = i * 2.39996;
  const radius = (1 - height) * 2.1 + 0.05;

  const y = height * 4.8 - 2.35;

  const color = lightColors[i % lightColors.length];

  const ballSize = 0.045 + Math.random() * 0.055;

  const ballMaterial = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 1.3,
    metalness: 0.45,
    roughness: 0.2
  });

  const ball = new THREE.Mesh(
    ballGeometry,
    ballMaterial
  );

  ball.scale.setScalar(ballSize);

  const holder = new THREE.Group();

  holder.add(ball);

  // Quầng sáng quanh quả cầu
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: color,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  glow.scale.set(
    ballSize * 7,
    ballSize * 7,
    1
  );

  holder.add(glow);

  const home = new THREE.Vector3(
    Math.cos(angle) * radius,
    y,
    Math.sin(angle) * radius
  );

  holder.position.copy(home);

  luxuryLights.add(holder);

  glowingBalls.push({
    holder,
    ball,
    glow,
    home,
    angle,
    phase: Math.random() * Math.PI * 2
  });

}

// ===== DẢI DÂY ĐÈN XOẮN ỐC =====

const spiralGroup = new THREE.Group();

tree.add(spiralGroup);

const spiralPoints = [];
const spiralTurns = 6;
const spiralSegments = 1400;

for (let i = 0; i <= spiralSegments; i++) {

  const t = i / spiralSegments;

  const angle = t * Math.PI * 2 * spiralTurns;

  const radius = (1 - t) * 2.15 + 0.06;

  spiralPoints.push(
    new THREE.Vector3(
      Math.cos(angle) * radius,
      -2.3 + t * 4.7,
      Math.sin(angle) * radius
    )
  );

}

const spiralCurve = new THREE.CatmullRomCurve3(
  spiralPoints
);

// Dây sáng chính
const spiralGeometry = new THREE.TubeGeometry(
  spiralCurve,
  1400,
  0.018,
  8,
  false
);

const spiralMaterial = new THREE.MeshBasicMaterial({
  color: 0xffd77a,
  transparent: true,
  opacity: 0.95
});

const spiralWire = new THREE.Mesh(
  spiralGeometry,
  spiralMaterial
);

spiralGroup.add(spiralWire);

// Quầng sáng mềm bao quanh dây
const spiralHalo = new THREE.Mesh(
  new THREE.TubeGeometry(
    spiralCurve,
    1400,
    0.045,
    8,
    false
  ),
  new THREE.MeshBasicMaterial({
    color: 0xffbd42,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
);

spiralGroup.add(spiralHalo);

// ===== HẠT SÁNG CHẠY DỌC DÂY =====

const runningLights = [];

for (let i = 0; i < 100; i++) {

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffe7a0,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  sprite.scale.set(0.16, 0.16, 1);

  spiralGroup.add(sprite);

  runningLights.push(sprite);

}

// ===== CHUYỂN ĐỘNG ÁNH SÁNG =====

let luxuryPreviousTime = performance.now();
let luxurySpread = 0;

function animateLuxuryLights(now) {

  const time = now / 1000;

  const dt = Math.min(
    (now - luxuryPreviousTime) / 1000,
    0.1
  );

  luxuryPreviousTime = now;

  luxurySpread = THREE.MathUtils.damp(
    luxurySpread,
    targetSpread,
    3,
    dt
  );

  glowingBalls.forEach((item, i) => {

    const pulse = 0.5 + 0.5 * Math.sin(
      time * 2 + item.phase
    );

    item.ball.material.emissiveIntensity =
      0.7 + pulse * 1.8;

    item.glow.material.opacity =
      0.35 + pulse * 0.55;

    const angle = item.angle + time * 0.12;

    const radius = 3 + (i % 5) * 0.35;

    const floating = new THREE.Vector3(
      Math.cos(angle) * radius,
      item.home.y + Math.sin(time + i) * 0.5,
      Math.sin(angle) * radius
    );

    item.holder.position.copy(item.home).lerp(
      floating,
      luxurySpread
    );

  });

  // Làm mờ dây khi cây bung tỏa
  spiralMaterial.opacity =
    0.95 * (1 - luxurySpread);

  spiralHalo.material.opacity =
    0.12 * (1 - luxurySpread);

  runningLights.forEach((light, i) => {

    const t = (
      i / runningLights.length + time * 0.07
    ) % 1;

    light.position.copy(
      spiralCurve.getPointAt(t)
    );

    light.material.opacity =
      (0.6 + Math.sin(time * 3 + i) * 0.3)
      * (1 - luxurySpread);

  });

  requestAnimationFrame(animateLuxuryLights);

}

requestAnimationFrame(animateLuxuryLights);

// ===== LUXURY CHRISTMAS LIGHTS =====

const luxuryLights = new THREE.Group();
tree.add(luxuryLights);

const glowingBalls = [];

const lightColors = [
  0xffd36a,
  0xff334f,
  0x48ffbb,
  0xfff4d8
];

// Tạo kết cấu quầng sáng
const glowCanvas = document.createElement("canvas");
glowCanvas.width = 128;
glowCanvas.height = 128;

const glowCtx = glowCanvas.getContext("2d");

const gradient = glowCtx.createRadialGradient(
  64, 64, 0,
  64, 64, 64
);

gradient.addColorStop(0, "rgba(255,255,255,1)");
gradient.addColorStop(0.2, "rgba(255,255,255,0.7)");
gradient.addColorStop(0.5, "rgba(255,255,255,0.15)");
gradient.addColorStop(1, "rgba(255,255,255,0)");

glowCtx.fillStyle = gradient;
glowCtx.fillRect(0, 0, 128, 128);

const glowTexture = new THREE.CanvasTexture(
  glowCanvas
);

const ballGeometry = new THREE.SphereGeometry(
  1, 20, 16
);

// ===== 120 QUẢ CẦU PHÁT SÁNG =====

for (let i = 0; i < 120; i++) {

  const height = 0.04 + Math.random() * 0.86;
  const angle = i * 2.39996;
  const radius = (1 - height) * 2.1 + 0.05;

  const y = height * 4.8 - 2.35;

  const color = lightColors[i % lightColors.length];

  const ballSize = 0.045 + Math.random() * 0.055;

  const ballMaterial = new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 1.3,
    metalness: 0.45,
    roughness: 0.2
  });

  const ball = new THREE.Mesh(
    ballGeometry,
    ballMaterial
  );

  ball.scale.setScalar(ballSize);

  const holder = new THREE.Group();

  holder.add(ball);

  // Quầng sáng quanh quả cầu
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: color,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  glow.scale.set(
    ballSize * 7,
    ballSize * 7,
    1
  );

  holder.add(glow);

  const home = new THREE.Vector3(
    Math.cos(angle) * radius,
    y,
    Math.sin(angle) * radius
  );

  holder.position.copy(home);

  luxuryLights.add(holder);

  glowingBalls.push({
    holder,
    ball,
    glow,
    home,
    angle,
    phase: Math.random() * Math.PI * 2
  });

}

// ===== DẢI DÂY ĐÈN XOẮN ỐC =====

const spiralGroup = new THREE.Group();

tree.add(spiralGroup);

const spiralPoints = [];
const spiralTurns = 6;
const spiralSegments = 1400;

for (let i = 0; i <= spiralSegments; i++) {

  const t = i / spiralSegments;

  const angle = t * Math.PI * 2 * spiralTurns;

  const radius = (1 - t) * 2.15 + 0.06;

  spiralPoints.push(
    new THREE.Vector3(
      Math.cos(angle) * radius,
      -2.3 + t * 4.7,
      Math.sin(angle) * radius
    )
  );

}

const spiralCurve = new THREE.CatmullRomCurve3(
  spiralPoints
);

// Dây sáng chính
const spiralGeometry = new THREE.TubeGeometry(
  spiralCurve,
  1400,
  0.018,
  8,
  false
);

const spiralMaterial = new THREE.MeshBasicMaterial({
  color: 0xffd77a,
  transparent: true,
  opacity: 0.95
});

const spiralWire = new THREE.Mesh(
  spiralGeometry,
  spiralMaterial
);

spiralGroup.add(spiralWire);

// Quầng sáng mềm bao quanh dây
const spiralHalo = new THREE.Mesh(
  new THREE.TubeGeometry(
    spiralCurve,
    1400,
    0.045,
    8,
    false
  ),
  new THREE.MeshBasicMaterial({
    color: 0xffbd42,
    transparent: true,
    opacity: 0.12,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  })
);

spiralGroup.add(spiralHalo);

// ===== HẠT SÁNG CHẠY DỌC DÂY =====

const runningLights = [];

for (let i = 0; i < 100; i++) {

  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffe7a0,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );

  sprite.scale.set(0.16, 0.16, 1);

  spiralGroup.add(sprite);

  runningLights.push(sprite);

}

// ===== CHUYỂN ĐỘNG ÁNH SÁNG =====

let luxuryPreviousTime = performance.now();
let luxurySpread = 0;

function animateLuxuryLights(now) {

  const time = now / 1000;

  const dt = Math.min(
    (now - luxuryPreviousTime) / 1000,
    0.1
  );

  luxuryPreviousTime = now;

  luxurySpread = THREE.MathUtils.damp(
    luxurySpread,
    targetSpread,
    3,
    dt
  );

  glowingBalls.forEach((item, i) => {

    const pulse = 0.5 + 0.5 * Math.sin(
      time * 2 + item.phase
    );

    item.ball.material.emissiveIntensity =
      0.7 + pulse * 1.8;

    item.glow.material.opacity =
      0.35 + pulse * 0.55;

    const angle = item.angle + time * 0.12;

    const radius = 3 + (i % 5) * 0.35;

    const floating = new THREE.Vector3(
      Math.cos(angle) * radius,
      item.home.y + Math.sin(time + i) * 0.5,
      Math.sin(angle) * radius
    );

    item.holder.position.copy(item.home).lerp(
      floating,
      luxurySpread
    );

  });

  // Làm mờ dây khi cây bung tỏa
  spiralMaterial.opacity =
    0.95 * (1 - luxurySpread);

  spiralHalo.material.opacity =
    0.12 * (1 - luxurySpread);

  runningLights.forEach((light, i) => {

    const t = (
      i / runningLights.length + time * 0.07
    ) % 1;

    light.position.copy(
      spiralCurve.getPointAt(t)
    );

    light.material.opacity =
      (0.6 + Math.sin(time * 3 + i) * 0.3)
      * (1 - luxurySpread);

  });

  requestAnimationFrame(animateLuxuryLights);

}

requestAnimationFrame(animateLuxuryLights);
