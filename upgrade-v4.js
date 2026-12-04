
/* ===== CHRISTMAS V4.0 ===== */

.eyebrow,
#wishLine,
.bottom-note {
  display: none !important;
}

#v4Intro {
  position: fixed;
  inset: 0;
  z-index: 30000;
  display: grid;
  place-items: center;
  background: radial-gradient(
    ellipse at center,
    #183b32,
    #030b10 75%
  );
  color: #ffe5ad;
  text-align: center;
  transition: opacity 1.2s,
              visibility 1.2s;
}

#v4Intro.finished {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}

.v4-star {
  font-size: 85px;
  color: #ffe3a0;
  animation: v4Glow 2s infinite alternate;
}

@keyframes v4Glow {
  from {
    transform: scale(.85);
    filter: drop-shadow(0 0 12px gold);
  }
  to {
    transform: scale(1.1);
    filter: drop-shadow(0 0 40px gold);
  }
}

#v4Intro h1 {
  font: 42px Georgia, serif;
}

.v4-button {
  padding: 12px 22px;
  border: 1px solid #d9bb7c;
  border-radius: 24px;
  background: #142b27;
  color: #ffe6b4;
  cursor: pointer;
}

#v4Gift {
  position: fixed;
  left: 50%;
  bottom: 9%;
  transform: translateX(-50%);
  z-index: 8;
  width: 100px;
  height: 100px;
  border: 0;
  background: transparent;
  cursor: pointer;
  filter: drop-shadow(0 0 18px #ffcc6655);
  animation: v4GiftFloat 3s ease-in-out infinite;
}

@keyframes v4GiftFloat {
  50% {
    transform: translate(-50%, -8px);
  }
}

.v4-box {
  position: absolute;
  width: 74px;
  height: 55px;
  left: 13px;
  bottom: 8px;
  background: linear-gradient(
    120deg, #a41e35, #5e0c1b
  );
  border-radius: 4px;
}

.v4-lid {
  position: absolute;
  width: 84px;
  height: 18px;
  left: 8px;
  bottom: 58px;
  background: #bc3046;
  border-radius: 3px;
  transition: transform .7s ease;
}

.v4-box::after,
.v4-lid::after {
  content: "";
  position: absolute;
  left: 42%;
  width: 16%;
  height: 100%;
  background: #e9c36d;
}

.v4-bow {
  position: absolute;
  bottom: 76px;
  left: 35px;
  font-size: 27px;
  transition: transform .7s ease;
}

#v4Gift.open .v4-lid,
#v4Gift.open .v4-bow {
  transform: translateY(-65px) rotate(-25deg);
}

.v4-dialog {
  width: min(420px, 88vw);
  padding: 28px;
  border: 1px solid #c7a96c;
  border-radius: 18px;
  background: #0d201e;
  color: #ffe6b4;
  box-shadow: 0 0 60px #e5bc6444;
  text-align: center;
}

.v4-dialog::backdrop {
  background: #000a;
  backdrop-filter: blur(7px);
}

.v4-dialog input,
.v4-dialog textarea {
  box-sizing: border-box;
  width: 100%;
  margin: 8px 0;
  padding: 12px;
  background: #091513;
  color: #fff2d4;
  border: 1px solid #a38c59;
  border-radius: 8px;
}

#v4IntroProgress {
  width: 200px;
  height: 4px;
  margin: 20px auto;
  background: #ffffff22;
  border-radius: 8px;
  overflow: hidden;
}

#v4IntroBar {
  width: 0%;
  height: 100%;
  background: #ffe0a0;
  transition: width .2s;
}

@media (max-width: 700px) {
  .toolbar {
    max-width: calc(100vw - 24px);
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
  }

  .toolbar .tool {
    font-size: 11px;
    padding: 8px;
  }

  #v4Gift {
    scale: .75;
    bottom: 6%;
  }

  #v4Intro h1 {
    font-size: 30px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .v4-star,
  #v4Gift {
    animation: none;
  }

  #v4Intro {
    transition: none;
  }
}

// ===== FIX SLIDESHOW BUTTON V4.0.1 =====

(() => {

  if (document.getElementById("v4Slideshow")) {
    return;
  }

  const button = document.createElement("button");

  button.id = "v4Slideshow";
  button.textContent = "▶ Trình chiếu";

  button.style.cssText = `
    position: fixed;
    bottom: 90px;
    right: 20px;
    z-index: 999;
    padding: 12px 20px;
    border: 1px solid #d9bb7c;
    border-radius: 25px;
    background: rgba(10, 30, 25, .9);
    color: #ffe6b4;
    font-size: 14px;
    cursor: pointer;
    box-shadow: 0 0 15px #ffd47733;
    backdrop-filter: blur(8px);
  `;

  document.body.appendChild(button);

  let timer = null;
  let index = 0;
  let photos = [];

  function stopSlideshow() {

    clearInterval(timer);
    timer = null;

    button.textContent = "▶ Trình chiếu";

    document.getElementById("memoryZoomOverlay")
      ?.classList.remove("active");
  }

  function nextPhoto() {

    const overlay = document.getElementById(
      "memoryZoomOverlay"
    );

    const image = document.getElementById(
      "memoryZoomImage"
    );

    if (!overlay || !image) {
      stopSlideshow();
      return;
    }

    overlay.classList.remove("active");

    image.src = photos[index % photos.length];

    index++;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {

        if (timer !== null) {
          overlay.classList.add("active");
        }

      });
    });
  }

  button.onclick = () => {

    if (timer !== null) {
      stopSlideshow();
      return;
    }

    if (
      typeof window.getChristmasPhotos !== "function"
    ) {
      alert("Chưa kết nối hệ thống ảnh trong main.js");
      return;
    }

    photos = window.getChristmasPhotos();

    if (!photos.length) {
      alert("Hãy tải ảnh lên cây thông trước!");
      return;
    }

    index = 0;

    button.textContent = "■ Dừng trình chiếu";

    timer = setInterval(nextPhoto, 6500);

    nextPhoto();
  };

  document.getElementById("memoryZoomClose")
    ?.addEventListener("click", stopSlideshow);

  document.getElementById("memoryZoomOverlay")
    ?.addEventListener("click", e => {

      if (e.target.id === "memoryZoomOverlay") {
        stopSlideshow();
      }

    });

  document.addEventListener("keydown", e => {

    if (e.key === "Escape" && timer !== null) {
      stopSlideshow();
    }

  });

})();
