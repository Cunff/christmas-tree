import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { startHandTracking } from "./gesture.js?v=4.0.10";

const canvas=document.querySelector("#scene");
const scene=new THREE.Scene(); scene.fog=new THREE.FogExp2(0x061219,.035);
const camera=new THREE.PerspectiveCamera(45,innerWidth/innerHeight,.1,100);
camera.position.set(0,1.3,innerWidth<700?15:11.8);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
scene.add(new THREE.AmbientLight(0x9ebdc4,1.05));
const warm=new THREE.PointLight(0xffd58a,3.4,22);warm.position.set(3,5,4);scene.add(warm);
const cool=new THREE.PointLight(0x398acb,2.4,20);cool.position.set(-4,1,-3);scene.add(cool);

const tree=new THREE.Group();scene.add(tree);
const star=new THREE.Mesh(new THREE.IcosahedronGeometry(.27,1),new THREE.MeshBasicMaterial({color:0xffe6a0}));
star.position.y=2.7;tree.add(star);
const starGlow=new THREE.PointLight(0xffd27a,2.8,5);starGlow.position.copy(star.position);tree.add(starGlow);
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

document.querySelector("#cameraBtn").addEventListener("click", async () => {

  const btn = document.querySelector("#cameraBtn");
  const video = document.querySelector("#camera");
  const label = btn.querySelector("span");

  if (stopCamera) {
    stopCamera();
    stopCamera = null;
    video.style.display = "none";
    label.textContent = "Bật camera";
    statusEl.textContent = "Đã tắt camera";
    toast("Đã tắt camera");
    return;
  }

  if (!navigator.mediaDevices?.getUserMedia) {
    alert("Trình duyệt không hỗ trợ camera");
    return;
  }

  btn.disabled = true;

  try {

    label.textContent = "Đang tải...";

    stopCamera = await startHandTracking(
      video,
      ({ gesture, x }) => {

        if (gesture === "fist") {
          targetSpread = 0;
        }

        if (gesture === "open") {
          targetSpread = .92;
        }

        if (
          gesture === "ok" &&
          performance.now() > okCooldown &&
          !document.querySelector("#magicLetter.active,dialog[open]")
        ) {

          okCooldown = performance.now() + 2600;

          wishBurst();

          window.showChristmasLetter?.(
            document.querySelector("#wishInput").value.trim() ||
            "Chúc bạn Giáng Sinh an lành!"
          );

        }

        rotation += (.5 - x) * .012;

      },
      g => {
        statusEl.textContent = gestureName(g);
      }
    );

    video.style.display = "block";
    label.textContent = "Tắt camera";
    toast("Camera đã sẵn sàng");

  } catch (err) {

    console.error(err);

    label.textContent = "Bật camera";

    statusEl.textContent = "Camera chưa được bật";

    alert("Lỗi camera: " + err.name + "\n" + err.message);

  } finally {

    btn.disabled = false;

  }

});

function wishBurst(){targetSpread=.78;setTimeout(()=>targetSpread=0,1700);document.querySelector("#wishLine").textContent="May every wish find its way to you ✦"}

document.querySelector("#galleryBtn").addEventListener("click", () => {
  document.querySelector("#photoInput").click();
});

const memoryGroup = new THREE.Group();
tree.add(memoryGroup);

const memoryFrames = [];

// ===== HANGING PHOTOS V2.4 =====

function layoutPhotos() {
  const n = memoryFrames.length;
  const rows = Math.min(
    5, Math.max(1, Math.ceil(n / 6))
  );

  memoryFrames.forEach((m, i) => {
    const row = i % rows;
    const slot = Math.floor(i / rows);
    const count = Math.ceil((n - row) / rows);

    const level = rows === 1
      ? 0.46
      : 0.20 + row * 0.60 / (rows - 1);

    const angle =
      Math.PI / 2 +
      slot * 2 * Math.PI / count +
      row * 0.8;

    const radius = (1 - level) * 2.1 + 0.16;

    m.angle = angle;

    m.home.set(
      Math.cos(angle) * radius,
      -2.35 + level * 4.8,
      Math.sin(angle) * radius
    );
  });
}

document.querySelector('#photoInput')
.addEventListener('change', async e => {

  const files = Array.from(e.target.files)
    .filter(f => f.type.startsWith('image/'))
    .slice(0, 30 - memoryFrames.length);

  e.target.value = '';

  for (const file of files) {

    const url = URL.createObjectURL(file);

    try {

      const tex = await new THREE.TextureLoader()
        .loadAsync(url);

      const im = tex.image;
      const ratio = im.width / im.height;

      const w = Math.max(
        1, Math.round(420 * Math.min(1, ratio))
      );

      const h = Math.max(
        1, Math.round(420 * Math.min(1, 1 / ratio))
      );

      const c = document.createElement('canvas');

      c.width = w + 24;
      c.height = h + 100;

      const ctx = c.getContext('2d');

      // Day treo vang
      ctx.strokeStyle = '#e6c481';
      ctx.lineWidth = 5;

      ctx.beginPath();
      ctx.moveTo(c.width / 2, 9);
      ctx.lineTo(c.width * 0.25, 76);
      ctx.lineTo(c.width * 0.75, 76);
      ctx.closePath();
      ctx.stroke();

      // Moc treo
      ctx.beginPath();
      ctx.arc(c.width / 2, 9, 6, 0, Math.PI * 2);
      ctx.stroke();

      // Khung anh
      ctx.fillStyle = '#c6a264';
      ctx.fillRect(0, 76, w + 24, h + 24);

      ctx.fillStyle = '#fff0d2';
      ctx.fillRect(4, 80, w + 16, h + 16);

      ctx.drawImage(im, 12, 88, w, h);

      tex.dispose();

      const map = new THREE.CanvasTexture(c);
      map.colorSpace = THREE.SRGBColorSpace;

      const photo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map,
          transparent: true,
          alphaTest: 0.08,
          depthWrite: true
        })
      );

      // Diem neo cua day treo
      photo.center.set(
        0.5, 1 - 9 / c.height
      );

      const size = 0.43;

      const width =
        size * c.width / Math.max(c.width, c.height);

      const height =
        size * c.height / Math.max(c.width, c.height);

      photo.scale.set(width, height, 1);

      memoryGroup.add(photo);

      memoryFrames.push({
        photo,
        home: new THREE.Vector3(),
        angle: 0,
        width,
        height,
        zoomUntil: 0
      });

    } catch (err) {
      console.error(err);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  layoutPhotos();

  if (files.length) {
    toast('Đã treo ảnh kỷ niệm lên cây thông');
  }
});

const viewer=document.createElement("dialog"); viewer.id="photoViewer";viewer.className="modal";viewer.innerHTML='<button class="close" aria-label="Đóng">×</button><img alt="Ảnh kỷ niệm" style="width:100%;display:block">';document.body.append(viewer);viewer.querySelector("button").onclick=()=>viewer.close();
const dialog=document.querySelector("#wishDialog");
document.querySelector("#wishBtn").addEventListener("click",()=>dialog.showModal());

document.querySelector("#fullscreenBtn").addEventListener("click",()=>{if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()});
document.querySelector("#cleanBtn").addEventListener("click",()=>{clean=!clean;document.querySelector("#app").classList.toggle("clean",clean);document.querySelector("#cleanBtn span").textContent=clean?"Hiện giao diện":"Ẩn giao diện"});
function showInterface(){
  clean=false;
  document.querySelector("#app").classList.remove("clean");
  document.querySelector("#cleanBtn span").textContent="Ẩn giao diện";
}
addEventListener("keydown", e=>{
  if(e.key==="Escape"){showInterface();return;}
  if(e.target.closest?.("input, textarea, select, [contenteditable]") || document.querySelector("dialog[open]") || document.querySelector("#magicLetter.active")) return;
  if(e.key.toLowerCase()==="p" && !e.repeat) document.querySelector("#cleanBtn").click();
});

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

// ===== MAGIC PARTICLE CHRISTMAS TREE =====

// Tạo 60.000 hạt bụi ánh sáng
const dustCount = innerWidth < 700 ? 30000 : 60000;
const dustPosition = new Float32Array(dustCount * 3);
const dustScatter = new Float32Array(dustCount * 3);
const dustRandom = new Float32Array(dustCount);

for (let i = 0; i < dustCount; i++) {
  const t = 1 - Math.cbrt(Math.random());
  const angle = Math.random() * Math.PI * 2;
  const radius = (1 - t) * 2.1;
  const r = radius * (0.45 + 0.55 * Math.sqrt(Math.random()));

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
      vec3 white = vec3(1.0, 0.88, 0.58);

      vec3 color = mix(gold, champagne, vRandom);
      color = mix(color, white, vSparkle * 0.55);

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

const particles=new THREE.Points(dustGeometry,dustMaterial);tree.add(particles);particles.frustumCulled=false;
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

function updateLuxuryLights(time, luxurySpread) {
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

}




// Một vòng lặp hoạt ảnh duy nhất cho toàn bộ cảnh.
const clock=new THREE.Clock();let elapsed=0;
const floatingPhoto=new THREE.Vector3();
const inverseTree=new THREE.Quaternion();

function animate() {

  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);

  elapsed += dt;
  const t = elapsed;

  spread = THREE.MathUtils.damp(
    spread, targetSpread, 3, dt
  );

  dustMaterial.uniforms.uTime.value = t;
  dustMaterial.uniforms.uSpread.value = spread;

  if (autoSpin && !dragging) {
    rotation += dt * 0.108;
  }

  tree.rotation.set(rotationX, rotation, 0);

  tree.getWorldQuaternion(inverseTree).invert();

  star.quaternion.copy(inverseTree)
    .multiply(camera.quaternion);

  star.scale.setScalar(
    1 + Math.sin(t * 3) * 0.06
  );

  updateLuxuryLights(t, spread);

  // Chuyen dong anh ky niem

  memoryFrames.forEach((m, i) => {

    const a = m.angle + t * 0.12;
    const r = 3.2 + (i % 3) * 0.4;

    floatingPhoto.set(
      Math.cos(a) * r,
      m.home.y + Math.sin(t + i) * 0.25,
      Math.sin(a) * r
    );

    m.photo.position.copy(m.home)
      .lerp(floatingPhoto, spread);

    // Dung dua quanh moc treo
    m.photo.material.rotation =
      Math.sin(t * 1.4 + i * 0.7)
      * 0.045 * (1 - spread);

    const scale = 1 + spread * 0.65;

    m.photo.scale.set(
      m.width * scale,
      m.height * scale,
      1
    );

  });

  // Hieu ung tuyet roi

  if (snow.visible) {

    const p =
      snow.geometry.attributes.position.array;

    for (let i = 0; i < snowN; i++) {

      const k = i * 3;

      p[k + 1] -= snowSpeed[i] * dt * 60;

      p[k] +=
        Math.sin(t + i) * 0.0007 * dt * 60;

      if (p[k + 1] < -5) {
        p[k + 1] = 8;
        p[k] = (Math.random() - 0.5) * 22;
      }
    }

    snow.geometry.attributes.position
      .needsUpdate = true;
  }

  renderer.render(scene, camera);
}

addEventListener('resize', () => {

  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  renderer.setPixelRatio(
    Math.min(devicePixelRatio, 2)
  );

  renderer.setSize(innerWidth, innerHeight);

  dustMaterial.uniforms.uPixelRatio.value =
    renderer.getPixelRatio();

});

animate();
// ===== MAGIC CHRISTMAS LETTER =====

(() => {
  if (document.getElementById("magicLetter")) return;

  const style = document.createElement("style");

  style.textContent = `
    #magicLetter {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: none;
      align-items: center;
      justify-content: center;
      background: rgba(2, 10, 15, .78);
      backdrop-filter: blur(7px);
      perspective: 1200px;
    }

    #magicLetter.active {
      display: flex;
      animation: letterFade .6s ease;
    }

    @keyframes letterFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    .magic-envelope {
      position: relative;
      width: min(340px, 85vw);
      height: 220px;
      margin-top: 110px;
      perspective: 1000px;
      background: #a17b40;
      border-radius: 8px;
      box-shadow: 0 0 70px #eac16b55;
      animation: envelopeArrival .8s ease;
    }

    @keyframes envelopeArrival {
      from {
        opacity: 0;
        transform: translateY(100px) scale(.5);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .magic-flap {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        145deg, #ffe4a6, #bd914d
      );
      clip-path: polygon(0 0,100% 0,50% 60%);
      transform-origin: top;
      transition: transform 1s ease;
      z-index: 4;
    }

    .magic-front {
      position: absolute;
      inset: 0;
      background: linear-gradient(
        145deg, #e6c68c, #ac8244
      );
      clip-path: polygon(
        0 0,50% 55%,100% 0,100% 100%,0 100%
      );
      z-index: 2;
    }

    .magic-paper {
      position: absolute;
      left: 5%;
      width: 90%;
      min-height: 200px;
      bottom: 10px;
      padding: 22px;
      box-sizing: border-box;
      border: 2px solid #d7b777;
      border-radius: 8px;
      background: linear-gradient(
        #fff8e5, #f1dfb8
      );
      color: #79562b;
      text-align: center;
      opacity: 0;
      transition: transform 1.3s ease,
                  opacity .7s ease;
      box-shadow: 0 0 35px #ffe0a455;
      z-index: 1;
    }

    .magic-paper h2 {
      font-family: Georgia, serif;
      font-size: 30px;
      margin: 12px 0;
      color: #9b7437;
    }

    #magicMessage {
      font-family: Georgia, serif;
      font-size: 18px;
      line-height: 1.6;
      overflow-wrap: anywhere;
      white-space: pre-wrap;
      max-height: 35vh;
      overflow-y: auto;
    }

    .magic-seal {
      position: absolute;
      top: 49%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: #a93232;
      border: 3px solid #d46a55;
      display: grid;
      place-items: center;
      color: #ffe6ad;
      z-index: 5;
      transition: opacity .4s;
    }

    #magicLetter.open .magic-flap {
      transform: rotateX(180deg);
      z-index: 0;
    }

    #magicLetter.open .magic-seal {
      opacity: 0;
    }

    #magicLetter.open .magic-paper {
      transform: translateY(-145px);
      opacity: 1;
      z-index: 3;
    }

    .letter-spark {
      position: absolute;
      border-radius: 50%;
      background: #ffe3a0;
      box-shadow: 0 0 12px #ffcc66;
      pointer-events: none;
      animation: letterSpark 3s infinite ease-in-out;
    }

    @keyframes letterSpark {
      0%,100% {
        opacity: .1;
        transform: translateY(0);
      }
      50% {
        opacity: 1;
        transform: translateY(-35px);
      }
    }

    #closeMagicLetter {
      position: absolute;
      top: 25px;
      right: 25px;
      border: 1px solid #d9bd80;
      background: #14232b;
      color: #ffe3a0;
      border-radius: 50%;
      width: 42px;
      height: 42px;
      font-size: 24px;
      cursor: pointer;
    }

    #letterCaption {
      position: absolute;
      bottom: 6%;
      color: #f4dba2;
      font-family: Georgia, serif;
      letter-spacing: 3px;
      text-align: center;
    }
  `;

  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "magicLetter";

  overlay.innerHTML = `
    <div class="magic-envelope">
      <div class="magic-paper">
        <div>✦ ❄ ✦</div>
        <h2>Merry Christmas</h2>
        <div id="magicMessage"></div>
        <div style="margin-top:15px">✧ ✧ ✧</div>
      </div>

      <div class="magic-front"></div>
      <div class="magic-flap"></div>
      <div class="magic-seal">✦</div>
    </div>

    <button type="button" id="closeMagicLetter"
      aria-label="Đóng thư">×</button>

    <div id="letterCaption">
      A LITTLE CHRISTMAS MAGIC
    </div>
  `;

  document.body.appendChild(overlay);

  // Tạo hạt ánh sáng xung quanh thư
  for (let i = 0; i < 100; i++) {
    const spark = document.createElement("div");
    spark.className = "letter-spark";

    const size = 1 + Math.random() * 4;

    spark.style.width = size + "px";
    spark.style.height = size + "px";
    spark.style.left = Math.random() * 100 + "%";
    spark.style.top = Math.random() * 100 + "%";
    spark.style.animationDelay =
      Math.random() * 3 + "s";

    overlay.prepend(spark);
  }

  let openingTimer;

  function openMagicLetter(message) {
    clearTimeout(openingTimer);

    const msg = document.getElementById("magicMessage");
    msg.textContent = "";
    clearInterval(window.letterTyping);
    let index = 0; const chars = Array.from(message);
    window.letterTyping = setInterval(() => { if(index >= chars.length) { clearInterval(window.letterTyping); return; } msg.textContent += chars[index++]; }, 45);

    overlay.classList.remove("active", "open");
    void overlay.offsetWidth;
    overlay.classList.add("active");

    openingTimer = setTimeout(() => {
      overlay.classList.add("open");
    }, 1000);
  }

  window.showChristmasLetter = openMagicLetter;
  function closeMagicLetter() {
    clearTimeout(openingTimer);
    clearInterval(window.letterTyping);
    overlay.classList.remove("active", "open");
  }

  document.getElementById("closeMagicLetter")
    .addEventListener("click", closeMagicLetter);

  overlay.addEventListener("click", e => {
    if (e.target === overlay) closeMagicLetter();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMagicLetter();
  });

  // Kích hoạt trực tiếp từ nút gửi, không phụ thuộc returnValue.
  const sendWish = e => {
    e.preventDefault();
    const message = document.getElementById("wishInput").value.trim();
    if (!message) return;
    document.getElementById("wishLine").textContent = message;
    if (dialog.open) dialog.close();
    showInterface();
    openMagicLetter(message);
  };
  document.getElementById("saveWish").addEventListener("click", sendWish);
  dialog.addEventListener("submit", e => {
    if (e.submitter?.id === "saveWish") sendWish(e);
  });
})();

// V2: chia sẻ lời chúc bằng URL fragment, không tải ảnh lên máy chủ.
const shareBtn=document.createElement('button');shareBtn.className='tool';shareBtn.textContent='↗ Chia sẻ';document.querySelector('.toolbar').append(shareBtn);
shareBtn.onclick=async()=>{const message=document.querySelector('#wishInput').value.trim();if(!message){dialog.showModal();return;}const url=new URL(location.href);url.hash=new URLSearchParams({wish:message}).toString();try{await navigator.clipboard.writeText(url.href);toast('Đã sao chép liên kết lời chúc');}catch{prompt('Sao chép liên kết',url.href);}};
const sharedWish=new URLSearchParams(location.hash.slice(1)).get('wish');if(sharedWish){document.querySelector('#wishInput').value=sharedWish.slice(0,120);const receive=document.createElement('button');receive.className='tool primary';receive.id='receiveWish';receive.textContent='✉ Mở quà Giáng Sinh';document.body.append(receive);receive.onclick=()=>{window.showChristmasLetter(sharedWish.slice(0,120));receive.remove();};}
const recover=document.createElement('button');recover.id='recoverUI';recover.className='tool';recover.textContent='Hiện giao diện';document.querySelector('#app').append(recover);recover.onclick=showInterface;
const spreadBtn=document.createElement('button');spreadBtn.className='tool';spreadBtn.textContent='✦ Gom / tỏa';document.querySelector('.toolbar').append(spreadBtn);spreadBtn.onclick=()=>{targetSpread=targetSpread>.5?0:.92;};
const starHaloV2=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTexture,color:0xffd68a,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending}));starHaloV2.position.copy(star.position);starHaloV2.scale.set(1.6,1.6,1);tree.add(starHaloV2);

// ===== INTERACTIVE PHOTO ZOOM V2.5 =====

(() => {

  const photoRaycaster = new THREE.Raycaster();
  const photoPointer = new THREE.Vector2();

  let startX = 0;
  let startY = 0;

  const overlay = document.createElement("div");

  overlay.id = "memoryZoomOverlay";

  overlay.innerHTML = `
    <button id="memoryZoomClose"
      aria-label="Đóng ảnh">×</button>

    <img id="memoryZoomImage"
      alt="Ảnh kỷ niệm">
  `;

  document.body.appendChild(overlay);

  // Giao dien phong to anh

  const style = document.createElement("style");

  style.textContent = `
    #memoryZoomOverlay {
      position: fixed;
      inset: 0;
      z-index: 10000;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 8, 14, .82);
      backdrop-filter: blur(8px);
      opacity: 0;
      visibility: hidden;
      transition: opacity .4s ease,
                  visibility .4s ease;
    }

    #memoryZoomOverlay.active {
      opacity: 1;
      visibility: visible;
    }

    #memoryZoomImage {
      display: block;
      max-width: 85vw;
      max-height: 80vh;
      object-fit: contain;
      border: 3px solid #dfc18a;
      border-radius: 5px;
      box-shadow: 0 0 60px #e9c47755;
      transform: scale(.25);
      transition: transform .55s
        cubic-bezier(.2,.8,.2,1);
    }

    #memoryZoomOverlay.active
    #memoryZoomImage {
      transform: scale(1);
    }

    #memoryZoomClose {
      position: absolute;
      top: 22px;
      right: 22px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid #dfc18a;
      background: #14232b;
      color: #ffe6b0;
      font-size: 28px;
      cursor: pointer;
      z-index: 2;
    }
  `;

  document.head.appendChild(style);

  const zoomImage =
    document.getElementById("memoryZoomImage");

  function closePhotoZoom() {
    overlay.classList.remove("active");
  }

  function openPhotoZoom(photo) {

    const source = photo.material.map.image;

    if (!source) return;

    // Lay anh tu khung treo V2.4
    // Loai bo day treo va vien khung cu

    const imageCanvas =
      document.createElement("canvas");

    imageCanvas.width = source.width - 24;
    imageCanvas.height = source.height - 100;

    if (
      imageCanvas.width <= 0 ||
      imageCanvas.height <= 0
    ) return;

    const ctx = imageCanvas.getContext("2d");

    ctx.drawImage(
      source,
      12, 88,
      imageCanvas.width,
      imageCanvas.height,
      0, 0,
      imageCanvas.width,
      imageCanvas.height
    );

    zoomImage.src =
      imageCanvas.toDataURL("image/png");

    overlay.classList.add("active");
  }

  // Phan biet nhan anh va keo xoay cay

  canvas.addEventListener("pointerdown", e => {
    startX = e.clientX;
    startY = e.clientY;
  });

  canvas.addEventListener("pointerup", e => {

    const moved = Math.hypot(
      e.clientX - startX,
      e.clientY - startY
    );

    if (moved > 8) return;

    const rect = canvas.getBoundingClientRect();

    photoPointer.x =
      ((e.clientX - rect.left) / rect.width) * 2 - 1;

    photoPointer.y =
      -((e.clientY - rect.top) / rect.height) * 2 + 1;

    scene.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);

    photoRaycaster.setFromCamera(
      photoPointer, camera
    );

    const photos = memoryFrames.map(
      m => m.photo
    );

    const hits = photoRaycaster.intersectObjects(
      photos, false
    );

    if (hits.length > 0) {
      openPhotoZoom(hits[0].object);
    }
  });

  // Dong anh khi nhan dau X

  document.getElementById("memoryZoomClose")
    .addEventListener("click", closePhotoZoom);

  // Dong anh khi nhan ben ngoai

  overlay.addEventListener("click", e => {
    if (e.target === overlay) {
      closePhotoZoom();
    }
  });

  // Dong anh bang phim ESC

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closePhotoZoom();
    }
  });

})();

// ===== CHRISTMAS PHOTO MAGIC V2.7 =====

(() => {

  const overlay = document.getElementById(
    "memoryZoomOverlay"
  );

  if (!overlay) return;

  if (document.getElementById("photoMagicEffects")) {
    return;
  }

  const effects = document.createElement("div");

  effects.id = "photoMagicEffects";

  overlay.appendChild(effects);

  // ===== GIAO DIEN HIEU UNG =====

  const style = document.createElement("style");

  style.textContent = `

    #photoMagicEffects {
      position: absolute;
      inset: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: 5;
    }

    #memoryZoomClose {
      z-index: 10 !important;
    }

    #memoryZoomImage {
      position: relative;
      z-index: 2;
    }

    #memoryZoomOverlay.active
    #memoryZoomImage {
      box-shadow:
        0 0 20px #ffe4a0,
        0 0 50px #ffcf6655,
        0 0 100px #ffbc3333;
    }

    .christmas-magic-particle {
      position: absolute;
      top: -70px;
      pointer-events: none;
      user-select: none;
      will-change: transform, opacity;

      animation: christmasMagicFall
        var(--duration) linear forwards;
    }

    .christmas-magic-gift {
      filter: drop-shadow(
        0 0 8px #ffd47788
      );
    }

    .christmas-magic-spark {
      color: #ffe6a0;
      text-shadow:
        0 0 5px #ffffff,
        0 0 12px #ffd36a,
        0 0 24px #ffb938;
    }

    @keyframes christmasMagicFall {

      0% {
        opacity: 0;

        transform:
          translate3d(0, 0, 0)
          rotate(0deg)
          scale(.6);
      }

      12% {
        opacity: 1;
      }

      35% {
        opacity: .5;
      }

      55% {
        opacity: 1;
      }

      80% {
        opacity: .85;
      }

      100% {
        opacity: 0;

        transform:
          translate3d(
            var(--drift),
            calc(100vh + 140px),
            0
          )
          rotate(var(--rotation))
          scale(1);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #photoMagicEffects {
        display: none;
      }
    }

  `;

  document.head.appendChild(style);

  // ===== TAO HAT ANH SANG VA HOP QUA =====

  let magicTimer = null;

  const symbols = [
    "✦", "✧", "❄", "⋆", "✨", "✴"
  ];

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function createMagicParticle(isGift) {

    if (reducedMotion.matches) return;

    // Gioi han so luong de tranh lag

    const maxParticles =
      innerWidth < 700 ? 40 : 90;

    if (
      effects.childElementCount >= maxParticles
    ) return;

    const particle =
      document.createElement("span");

    particle.className =
      "christmas-magic-particle";

    if (isGift) {

      particle.textContent = "🎁";

      particle.classList.add(
        "christmas-magic-gift"
      );

      particle.style.fontSize =
        (22 + Math.random() * 28) + "px";

    } else {

      particle.textContent = symbols[
        Math.floor(
          Math.random() * symbols.length
        )
      ];

      particle.classList.add(
        "christmas-magic-spark"
      );

      particle.style.fontSize =
        (8 + Math.random() * 18) + "px";
    }

    particle.style.left =
      Math.random() * 100 + "%";

    particle.style.setProperty(
      "--duration",
      (3 + Math.random() * 4) + "s"
    );

    particle.style.setProperty(
      "--drift",
      (Math.random() * 180 - 90) + "px"
    );

    particle.style.setProperty(
      "--rotation",
      (Math.random() * 540 - 270) + "deg"
    );

    effects.appendChild(particle);

    particle.addEventListener(
      "animationend",
      () => particle.remove(),
      { once: true }
    );
  }

  // ===== BAT DAU HIEU UNG =====

  function startPhotoMagic() {

    if (magicTimer !== null) return;

    if (reducedMotion.matches) return;

    // Bung hieu ung ngay khi mo anh

    for (let i = 0; i < 24; i++) {

      createMagicParticle(i % 5 === 0);

    }

    // Tao hieu ung roi lien tuc

    magicTimer = setInterval(() => {

      createMagicParticle(false);
      createMagicParticle(false);

      if (Math.random() < 0.35) {

        createMagicParticle(true);

      }

    }, 180);
  }

  // ===== DUNG HIEU UNG KHI DONG ANH =====

  function stopPhotoMagic() {

    clearInterval(magicTimer);

    magicTimer = null;

    effects.replaceChildren();
  }

  // ===== THEO DOI TRANG THAI PHONG TO =====

  const observer = new MutationObserver(() => {

    if (overlay.classList.contains("active")) {

      startPhotoMagic();

    } else {

      stopPhotoMagic();

    }
  });

  observer.observe(overlay, {

    attributes: true,

    attributeFilter: ["class"]

  });

  if (overlay.classList.contains("active")) {
    startPhotoMagic();
  }

})();

// ===== FALLING PHOTO EFFECT V2.6 =====

(() => {
  const fallingStyle =
    document.createElement("style");

  fallingStyle.textContent = `

    #memoryZoomOverlay {
      transition: opacity .65s ease,
                  visibility .65s ease;
    }

    #memoryZoomImage {
      opacity: 0;
      transform: translateY(-110vh)
                 scale(.25)
                 rotate(-15deg);

      transition: transform .65s ease-in-out,
                  opacity .55s ease;
    }

    #memoryZoomOverlay.active
    #memoryZoomImage {
      opacity: 1;
      transform: translateY(0)
                 scale(1)
                 rotate(0deg);

      animation: memoryPhotoFall
                 1.1s ease-out both;
    }

    @keyframes memoryPhotoFall {

      0% {
        opacity: 0;
        transform: translateY(-110vh)
                   scale(.25)
                   rotate(-15deg);
      }

      30% {
        opacity: 1;
        transform: translateY(-45vh)
                   scale(.65)
                   rotate(-8deg);
      }

      65% {
        opacity: 1;
        transform: translateY(25px)
                   scale(1.06)
                   rotate(5deg);
      }

      80% {
        transform: translateY(-14px)
                   scale(.98)
                   rotate(-3deg);
      }

      92% {
        transform: translateY(5px)
                   scale(1.01)
                   rotate(1deg);
      }

      100% {
        opacity: 1;
        transform: translateY(0)
                   scale(1)
                   rotate(0deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #memoryZoomOverlay,
      #memoryZoomImage {
        transition: none;
      }

      #memoryZoomOverlay.active
      #memoryZoomImage {
        animation: none;
      }
    }

  `;

  document.head.appendChild(fallingStyle);

})();

// ===== CHRISTMAS PINE LEAVES V2.8 =====

(() => {

  const overlay = document.getElementById(
    "memoryZoomOverlay"
  );

  const effects = document.getElementById(
    "photoMagicEffects"
  );

  if (!overlay || !effects) return;

  const style = document.createElement("style");

  style.textContent = `

    .christmas-pine-leaf {
      position: absolute;
      top: -100px;
      pointer-events: none;
      user-select: none;

      filter: drop-shadow(
        0 0 5px #48a86855
      );

      will-change: transform, opacity;

      animation: pineLeafFall
        var(--fall-time) linear forwards;
    }

    @keyframes pineLeafFall {

      0% {
        opacity: 0;
        transform:
          translate3d(0, 0, 0)
          rotate(-35deg)
          scale(.7);
      }

      15% {
        opacity: .95;
      }

      35% {
        transform:
          translate3d(35px, 35vh, 0)
          rotate(65deg)
          scale(1);
      }

      65% {
        transform:
          translate3d(-25px, 70vh, 0)
          rotate(-45deg)
          scale(.9);
      }

      85% {
        opacity: .85;
      }

      100% {
        opacity: 0;
        transform:
          translate3d(
            var(--leaf-drift),
            calc(100vh + 160px),
            0
          )
          rotate(var(--leaf-rotation))
          scale(.8);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .christmas-pine-leaf {
        display: none;
      }
    }

  `;

  document.head.appendChild(style);

  // Tao hinh dang nhanh thong xanh

  function createPineSVG() {

    let needles = "";

    const colors = [
      "#174b32",
      "#246b42",
      "#398c53",
      "#65ad70"
    ];

    for (let i = 0; i < 15; i++) {

      const y = 15 + i * 5;
      const width = 7 + i * 1.9;
      const color = colors[i % colors.length];

      needles += `
        <path
          d="M45 ${y + 9}
             L${45 - width} ${y - 10}

             M45 ${y + 9}
             L${45 + width} ${y - 12}"

          stroke="${color}"
          stroke-width="2.8"
          stroke-linecap="round"
          fill="none"
        />
      `;
    }

    return `
      <svg
        viewBox="0 0 90 100"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg">

        <path
          d="M45 98 Q48 55 42 5"
          stroke="#96764c"
          stroke-width="3"
          fill="none"
        />

        ${needles}

      </svg>
    `;
  }

  // Tao la thong roi

  function createPineLeaf() {

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) return;

    if (!overlay.classList.contains("active")) {
      return;
    }

    const maxLeaves =
      innerWidth < 700 ? 8 : 16;

    if (
      effects.querySelectorAll(
        ".christmas-pine-leaf"
      ).length >= maxLeaves
    ) return;

    const leaf = document.createElement("div");

    leaf.className = "christmas-pine-leaf";

    leaf.innerHTML = createPineSVG();

    const size = 25 + Math.random() * 35;

    leaf.style.width = size + "px";
    leaf.style.height = size * 1.2 + "px";

    leaf.style.left =
      Math.random() * 100 + "%";

    leaf.style.setProperty(
      "--fall-time",
      (5 + Math.random() * 4) + "s"
    );

    leaf.style.setProperty(
      "--leaf-drift",
      (Math.random() * 160 - 80) + "px"
    );

    leaf.style.setProperty(
      "--leaf-rotation",
      (Math.random() * 360 - 180) + "deg"
    );

    effects.appendChild(leaf);

    leaf.addEventListener(
      "animationend",
      () => leaf.remove(),
      { once: true }
    );
  }

  // Bat tat hieu ung theo trang thai anh

  let leafTimer = null;

  function startLeaves() {

    if (leafTimer !== null) return;

    for (let i = 0; i < 3; i++) {
      createPineLeaf();
    }

    leafTimer = setInterval(
      createPineLeaf,
      850
    );
  }

  function stopLeaves() {

    clearInterval(leafTimer);
    leafTimer = null;

    effects.querySelectorAll(
      ".christmas-pine-leaf"
    ).forEach(leaf => leaf.remove());
  }

  const observer = new MutationObserver(() => {

    if (overlay.classList.contains("active")) {
      startLeaves();
    } else {
      stopLeaves();
    }

  });

  observer.observe(overlay, {
    attributes: true,
    attributeFilter: ["class"]
  });

  if (overlay.classList.contains("active")) {
    startLeaves();
  }

})();

// ===== V4.0 CHRISTMAS WORLD =====

(() => {

  const world = new THREE.Group();

  scene.add(world);

  // Mat dat phu tuyet

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(18, 64),
    new THREE.MeshStandardMaterial({
      color: 0x819baf,
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -2.65;

  world.add(ground);

  // Anh trang

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(.85, 24, 24),
    new THREE.MeshBasicMaterial({
      color: 0xddeaff,
      fog: false
    })
  );

  moon.position.set(-7, 6, -14);

  world.add(moon);

  // Rung thong phia xa

  const pineMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x123e32,
      roughness: 1
    });

  const snowMaterial =
    new THREE.MeshStandardMaterial({
      color: 0xc9dce5,
      roughness: 1
    });

  const trunkMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x4c3525
    });

  const forestCount =
    innerWidth < 700 ? 12 : 24;

  for (let i = 0; i < forestCount; i++) {

    const pine = new THREE.Group();

    const height = 1.8 + Math.random() * 2.5;

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(.09, .13, .7, 6),
      trunkMaterial
    );

    trunk.position.y = .35;

    pine.add(trunk);

    for (let j = 0; j < 3; j++) {

      const radius = height * (.28 - j * .065);

      const branch = new THREE.Mesh(
        new THREE.ConeGeometry(
          radius, height * .55, 8
        ),
        pineMaterial
      );

      branch.position.y =
        .7 + height * (.22 + j * .22);

      pine.add(branch);

      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(
          radius * .72, height * .4, 8
        ),
        snowMaterial
      );

      snowCap.position.y =
        branch.position.y + height * .09;

      pine.add(snowCap);
    }

    const angle =
      Math.PI + i / forestCount * Math.PI;

    const radius = 7 + Math.random() * 5;

    pine.position.set(
      Math.cos(angle) * radius,
      -2.65,
      Math.sin(angle) * radius
    );

    world.add(pine);
  }

  // Hop qua trang tri duoi goc cay

  const colors = [
    0xa51f35,
    0x175b42,
    0xc69a45
  ];

  const ribbon = new THREE.MeshStandardMaterial({
    color: 0xffd879,
    metalness: .5,
    roughness: .3
  });

  for (let i = 0; i < 8; i++) {

    const box = new THREE.Group();

    const size = .28 + Math.random() * .28;

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(size, size, size),
      new THREE.MeshStandardMaterial({
        color: colors[i % colors.length]
      })
    );

    box.add(body);

    const band1 = new THREE.Mesh(
      new THREE.BoxGeometry(
        size * .18, size + .01, size + .01
      ),
      ribbon
    );

    const band2 = new THREE.Mesh(
      new THREE.BoxGeometry(
        size + .02, size + .02, size * .18
      ),
      ribbon
    );

    box.add(band1, band2);

    const angle = i * Math.PI / 4;

    box.position.set(
      Math.cos(angle) * 2.3,
      -2.65 + size / 2,
      Math.sin(angle) * 2.3
    );

    box.rotation.y = angle;

    world.add(box);
  }

  // Gioi han do phan giai tren dien thoai

  if (innerWidth < 700) {

    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.5)
    );

    dustMaterial.uniforms.uPixelRatio.value =
      renderer.getPixelRatio();
  }

})();

// ===== KET NOI ANH VOI TRINH CHIEU =====

window.getChristmasPhotos = () => {

  return memoryFrames.map(m => {

    const source = m.photo.material.map.image;

    const c = document.createElement("canvas");

    c.width = source.width - 24;
    c.height = source.height - 100;

    c.getContext("2d").drawImage(
      source,
      12, 88,
      c.width, c.height,
      0, 0,
      c.width, c.height
    );

    return c.toDataURL("image/png");

  });
};

// V5 scene and adaptive render resolution
window.christmasQuality = (() => {
  let light=false;
  function update(){renderer.setPixelRatio(Math.min(devicePixelRatio,light?1:(innerWidth<700?1.5:2)));renderer.setSize(innerWidth,innerHeight);dustMaterial.uniforms.uPixelRatio.value=renderer.getPixelRatio();}
  addEventListener('resize',update);
  return value=>{light=value;update();};
})();
const v5Cabin = new THREE.Group();
const v5Mesh=(geometry,color,x,y,z)=>{const m=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color}));m.position.set(x,y,z);v5Cabin.add(m);return m;};
v5Mesh(new THREE.BoxGeometry(2.4,1.5,1.7),0x70482e,0,.75,0);
const v5Roof=v5Mesh(new THREE.ConeGeometry(1.85,1,4),0xdceaf0,0,2,0);v5Roof.rotation.y=Math.PI/4;
v5Mesh(new THREE.BoxGeometry(.45,.9,.05),0x39251b,0,.45,.87);
for(const x of [-.75,.75]){const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({color:0xffd18a}));m.position.set(x,.95,.88);v5Cabin.add(m);}
v5Cabin.position.set(-4.5,-2.65,-4);scene.add(v5Cabin);
