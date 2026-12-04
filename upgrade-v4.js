
// ===== CHRISTMAS V4.0.2 FIX =====

(() => {

  const style = document.createElement("style");

  style.textContent = `

    #v4Slideshow {
      position: fixed;
      right: 20px;
      bottom: 90px;
      z-index: 999;
      padding: 12px 20px;
      border: 1px solid #d9bb7c;
      border-radius: 25px;
      background: #102720;
      color: #ffe6b4;
      cursor: pointer;
      box-shadow: 0 0 20px #ffd47744;
    }

    #v4PhotoOverlay {
      position: fixed;
      inset: 0;
      z-index: 20000;
      display: none;
      align-items: center;
      justify-content: center;
      background: #020b10cc;
      backdrop-filter: blur(8px);
      overflow: hidden;
    }

    #v4PhotoOverlay.active {
      display: flex;
    }

    #v4PhotoImage {
      max-width: 85vw;
      max-height: 78vh;
      object-fit: contain;
      border: 3px solid #dfc18a;
      border-radius: 5px;
      box-shadow: 0 0 50px #ffd47788;
    }

    #v4PhotoClose {
      position: absolute;
      top: 20px;
      right: 20px;
      z-index: 10;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1px solid #dfc18a;
      background: #14232b;
      color: #ffe6b4;
      font-size: 26px;
      cursor: pointer;
    }

    #v4PhotoEffects {
      position: absolute;
      inset: 0;
      pointer-events: none;
      overflow: hidden;
    }

    @media (max-width: 700px) {
      #v4Slideshow {
        right: 12px;
        bottom: 85px;
        font-size: 12px;
      }
    }

  `;

  document.head.appendChild(style);

  const button = document.createElement("button");

  button.id = "v4Slideshow";
  button.textContent = "▶ Trình chiếu";

  document.body.appendChild(button);

  const overlay = document.createElement("div");

  overlay.id = "v4PhotoOverlay";

  overlay.innerHTML = `
    <img id="v4PhotoImage" alt="Ảnh kỷ niệm">
    <div id="v4PhotoEffects"></div>
    <button id="v4PhotoClose">×</button>
  `;

  document.body.appendChild(overlay);

  const image = document.getElementById(
    "v4PhotoImage"
  );

  const effects = document.getElementById(
    "v4PhotoEffects"
  );

  let timer = null;
  let effectTimer = null;
  let photos = [];
  let index = 0;
  let photoAnimation = null;

  const reducedMotion = matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  // ===== CHRISTMAS EFFECTS =====

  function createParticle() {

    if (reducedMotion.matches) return;

    if (effects.children.length >= 55) return;

    const particle = document.createElement("span");

    const symbols = [
      "🎁", "🌿", "❄", "✦", "✧", "✨"
    ];

    particle.textContent = symbols[
      Math.floor(Math.random() * symbols.length)
    ];

    particle.style.cssText = `
      position: absolute;
      top: -60px;
      left: ${Math.random() * 100}%;
      font-size: ${12 + Math.random() * 24}px;
      color: #ffe3a0;
      text-shadow: 0 0 12px #ffd477;
      pointer-events: none;
    `;

    effects.appendChild(particle);

    const animation = particle.animate([

      {
        transform: "translateY(0) rotate(0deg)",
        opacity: 0
      },

      {
        opacity: 1,
        offset: .15
      },

      {
        opacity: .9,
        offset: .8
      },

      {
        transform: `
          translate(
            ${Math.random() * 140 - 70}px,
            ${innerHeight + 120}px
          )
          rotate(${Math.random() * 360 - 180}deg)
        `,
        opacity: 0
      }

    ], {

      duration: 3500 + Math.random() * 3500,
      easing: "linear"

    });

    animation.onfinish = () => particle.remove();
  }

  // ===== SHOW PHOTO =====

  function showPhoto(source) {

    image.src = source;

    overlay.classList.add("active");

    if (photoAnimation) {
      photoAnimation.cancel();
    }

    if (!reducedMotion.matches) {

      photoAnimation = image.animate([

        {
          transform:
            "translateY(-100vh) scale(.25) rotate(-15deg)",
          opacity: 0
        },

        {
          transform:
            "translateY(25px) scale(1.06) rotate(5deg)",
          opacity: 1,
          offset: .65
        },

        {
          transform:
            "translateY(-12px) scale(.98) rotate(-2deg)",
          offset: .85
        },

        {
          transform:
            "translateY(0) scale(1) rotate(0deg)",
          opacity: 1
        }

      ], {

        duration: 1100,
        easing: "ease-out",
        fill: "both"

      });
    }

    if (effectTimer === null) {

      effectTimer = setInterval(
        createParticle, 180
      );

    }
  }

  // ===== SLIDESHOW =====

  function nextPhoto() {

    if (!photos.length) return;

    showPhoto(
      photos[index % photos.length]
    );

    index++;
  }

  function stopSlideshow() {

    clearInterval(timer);
    clearInterval(effectTimer);

    timer = null;
    effectTimer = null;

    if (photoAnimation) {
      photoAnimation.cancel();
      photoAnimation = null;
    }

    effects.replaceChildren();

    overlay.classList.remove("active");

    button.textContent = "▶ Trình chiếu";
  }

  button.onclick = () => {

    if (timer !== null) {
      stopSlideshow();
      return;
    }

    if (
      typeof window.getChristmasPhotos !== "function"
    ) {

      alert("Hệ thống ảnh trong main.js chưa được kết nối.");

      return;
    }

    photos = window.getChristmasPhotos();

    if (!photos.length) {

      alert("Hãy tải ảnh kỷ niệm lên cây trước!");

      return;
    }

    index = 0;

    button.textContent = "■ Dừng trình chiếu";

    nextPhoto();

    timer = setInterval(nextPhoto, 6500);
  };

  document.getElementById("v4PhotoClose")
    .onclick = stopSlideshow;

  overlay.addEventListener("click", e => {

    if (e.target === overlay) {
      stopSlideshow();
    }

  });

  document.addEventListener("keydown", e => {

    if (e.key === "Escape") {
      stopSlideshow();
    }

  });

  console.log("Christmas V4.0.2: Slideshow ready");

})();

// ===== CHRISTMAS GIFT V4.0.4 =====

(() => {

  if (document.getElementById("v4GiftBtn")) return;

  const toolbar = document.querySelector(".toolbar");

  if (!toolbar) return;

  // Tao nut qua tang

  const giftBtn = document.createElement("button");

  giftBtn.id = "v4GiftBtn";
  giftBtn.className = "tool";
  giftBtn.innerHTML = "🎁 <span>Quà tặng</span>";

  toolbar.appendChild(giftBtn);

  // Giao dien tao qua tang

  const giftDialog = document.createElement("dialog");

  giftDialog.id = "v4GiftDialog";
  giftDialog.className = "modal";

  giftDialog.innerHTML = `
    <div style="display:grid;gap:15px">

      <button class="close" id="v4CloseGift">×</button>

      <div style="font-size:55px;text-align:center">
        🎁
      </div>

      <h2 style="color:#f1d99a;text-align:center">
        Món quà Giáng Sinh
      </h2>

      <label>Tên người nhận</label>

      <input id="v4GiftName"
        maxlength="60"
        placeholder="Nhập tên người nhận">

      <label>Lời chúc</label>

      <textarea id="v4GiftWish"
        rows="5"
        maxlength="500"
        placeholder="Nhập lời chúc Giáng Sinh...">
      </textarea>

      <button class="action" id="v4CreateGift">
        🎁 Tạo liên kết quà tặng
      </button>

      <input id="v4GiftLink"
        readonly
        placeholder="Liên kết sẽ xuất hiện tại đây">

      <button class="action" id="v4CopyGift">
        Sao chép liên kết
      </button>

      <button class="action" id="v4PreviewGift">
        Xem thử quà tặng
      </button>

    </div>
  `;

  document.body.appendChild(giftDialog);

  const get = id => document.getElementById(id);

  giftBtn.onclick = () => giftDialog.showModal();

  get("v4CloseGift").onclick =
    () => giftDialog.close();

  // Tao lien ket ca nhan hoa

  get("v4CreateGift").onclick = () => {

    const name = get("v4GiftName").value.trim();
    const wish = get("v4GiftWish").value.trim();

    if (!name || !wish) {
      alert("Hãy nhập tên người nhận và lời chúc!");
      return;
    }

    const url = new URL(location.href);

    url.search = "";

    url.hash = new URLSearchParams({
      gift: "1",
      to: name,
      wish: wish
    }).toString();

    get("v4GiftLink").value = url.href;

  };

  // Sao chep lien ket

  get("v4CopyGift").onclick = async () => {

    const link = get("v4GiftLink").value;

    if (!link) {
      alert("Hãy tạo liên kết trước!");
      return;
    }

    try {

      await navigator.clipboard.writeText(link);

      alert("Đã sao chép liên kết quà tặng!");

    } catch {

      get("v4GiftLink").select();

      alert("Hãy nhấn Ctrl + C để sao chép.");

    }

  };

  get("v4PreviewGift").onclick = () => {

    const link = get("v4GiftLink").value;

    if (!link) {
      alert("Hãy tạo liên kết trước!");
      return;
    }

    window.open(link, "_blank", "noopener");

  };

  // Nhan qua tang tu lien ket

  const params = new URLSearchParams(
    location.hash.slice(1)
  );

  if (params.get("gift") !== "1") return;

  const name = params.get("to") || "Bạn";

  const wish = params.get("wish") ||
    "Chúc bạn Giáng Sinh an lành!";

  // An nut nhan loi chuc cu neu co

  document.getElementById("receiveWish")?.remove();

  const gift = document.createElement("button");

  gift.id = "v4ReceiveGift";

  gift.innerHTML = `
    <div style="font-size:65px">🎁</div>
    <div id="v4GiftRecipient"></div>
    <small>Nhấn để mở quà</small>
  `;

  document.body.appendChild(gift);

  get("v4GiftRecipient").textContent =
    "Món quà dành cho " + name;

  const style = document.createElement("style");

  style.textContent = `

    #v4ReceiveGift {
      position: fixed;
      bottom: 30px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1000;
      padding: 15px 25px;
      max-width: 90vw;
      border: 1px solid #e3c477;
      border-radius: 20px;
      background: rgba(12,32,26,.92);
      color: #ffe3a0;
      box-shadow: 0 0 35px #ffd47755;
      cursor: pointer;
      animation: v4GiftFloat 2s infinite ease-in-out;
    }

    @keyframes v4GiftFloat {

      0%,100% {
        transform: translate(-50%,0);
      }

      50% {
        transform: translate(-50%,-12px);
      }

    }

    #v4GiftDialog input,
    #v4GiftDialog textarea {
      box-sizing: border-box;
      width: 100%;
      padding: 12px;
      background: #102822;
      color: #ffe3a0;
      border: 1px solid #b79a60;
      border-radius: 8px;
    }

    @media (prefers-reduced-motion: reduce) {
      #v4ReceiveGift {
        animation: none;
      }
    }

  `;

  document.head.appendChild(style);

  // Mo hop qua va hien thi thu

  gift.onclick = () => {

    gift.disabled = true;

    const openGift = () => {

      gift.remove();

      const message = "Gửi " + name + ",\n\n" + wish;

      if (typeof window.showChristmasLetter === "function") {

        window.showChristmasLetter(message);

      } else {

        alert(message);

      }

    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      openGift();
      return;
    }

    gift.animate([

      { transform: "translateX(-50%) scale(1)" },

      { transform: "translateX(-50%) scale(1.3) rotate(-8deg)" },

      { transform: "translateX(-50%) scale(1.3) rotate(8deg)" },

      {
        transform: "translateX(-50%) scale(1.8)",
        opacity: 0
      }

    ], {

      duration: 900,
      fill: "forwards"

    });

    setTimeout(openGift, 900);

  };

  console.log("Christmas V4.0.4: Gift ready");

})();

// ===== V4.0.5 MOBILE TOOLBAR FIX =====

(() => {

  const toolbar = document.querySelector(".toolbar");
  const slideshow = document.getElementById("v4Slideshow");

  if (!toolbar || !slideshow) return;

  const mobile = matchMedia("(max-width: 700px)");

  function updateLayout() {

    if (mobile.matches) {

      toolbar.appendChild(slideshow);
      slideshow.classList.add("tool");

    } else {

      document.body.appendChild(slideshow);
      slideshow.classList.remove("tool");

    }

  }

  const style = document.createElement("style");

  style.textContent = `

    @media (max-width: 700px) {

      .toolbar {
        display: flex !important;
        flex-wrap: wrap !important;
        justify-content: center !important;
        align-items: center !important;
        gap: 8px !important;
        box-sizing: border-box;
        width: 100% !important;
        padding: 10px 12px !important;
      }

      .toolbar .tool {
        font-size: 12px !important;
        padding: 9px 12px !important;
        white-space: nowrap;
        flex-shrink: 0;
      }

      #v4Slideshow {
        position: static !important;
        inset: auto !important;
        transform: none !important;
        margin: 0 !important;
        font-size: 12px !important;
        padding: 9px 12px !important;
        box-shadow: none !important;
      }

    }

  `;

  document.head.appendChild(style);

  updateLayout();

  mobile.addEventListener("change", updateLayout);

  console.log("V4.0.5 Mobile toolbar ready");

})();

// ===== V4.0.11 CANVAS LIVE CAMERA =====

(() => {

  const video = document.getElementById("camera");

  if (!video) return;

  if (document.getElementById("liveCameraCanvas")) return;

  const preview = document.createElement("canvas");

  preview.id = "liveCameraCanvas";
  preview.width = 320;
  preview.height = 240;

  document.body.appendChild(preview);

  const ctx = preview.getContext("2d");

  const style = document.createElement("style");

  style.textContent = `

    #camera {
      position: fixed !important;
      width: 1px !important;
      height: 1px !important;
      min-width: 0 !important;
      min-height: 0 !important;
      opacity: 0 !important;
      pointer-events: none !important;
      border: none !important;
    }

    #liveCameraCanvas {
      display: none;
      position: fixed;
      top: 100px;
      right: 15px;
      width: 140px;
      height: 105px;
      border: 1px solid #d9bb7c;
      border-radius: 12px;
      background: #07131a;
      box-shadow: 0 0 15px #ffd47744;
      z-index: 100;
      pointer-events: none;
      transform: scaleX(-1);
    }

    @media (max-width: 700px) {

      #liveCameraCanvas {
        top: calc(90px + env(safe-area-inset-top, 0px));
        right: 10px;
        width: 100px;
        height: 75px;
      }

    }

  `;

  document.head.appendChild(style);

  video.controls = false;
  video.playsInline = true;
  video.muted = true;
  video.defaultMuted = true;
  video.autoplay = true;

  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.removeAttribute("controls");

  video.disablePictureInPicture = true;
  video.disableRemotePlayback = true;

  let lastFrame = 0;

  function renderCamera(now) {

    requestAnimationFrame(renderCamera);

    const stream = video.srcObject;

    const active = stream &&
      stream.getVideoTracks().some(
        track => track.readyState === "live"
      );

    if (!active) {

      preview.style.display = "none";

      return;

    }

    preview.style.display = "block";

    if (video.readyState < 2 || video.paused) return;

    // Gioi han camera preview o 24 FPS

    if (now - lastFrame < 1000 / 24) return;

    lastFrame = now;

    const w = video.videoWidth;
    const h = video.videoHeight;

    if (!w || !h) return;

    const scale = Math.min(
      preview.width / w,
      preview.height / h
    );

    const dw = w * scale;
    const dh = h * scale;

    ctx.fillStyle = "#07131a";

    ctx.fillRect(
      0, 0,
      preview.width,
      preview.height
    );

    ctx.drawImage(
      video,
      (preview.width - dw) / 2,
      (preview.height - dh) / 2,
      dw,
      dh
    );

  }

  requestAnimationFrame(renderCamera);

  console.log("V4.0.11 Canvas Camera ready");

})();
