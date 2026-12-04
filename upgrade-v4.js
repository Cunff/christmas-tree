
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
