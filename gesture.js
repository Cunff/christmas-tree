// ===== SMART GESTURE CONTROL V2.2 =====

const VISION_VERSION = "0.10.14";

const WASM_ROOT =
  `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`;

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";


export async function startHandTracking(
  video, onGesture, onStatus
) {

  const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" &&
     navigator.maxTouchPoints > 1);

  let stream;
  let landmarker;

  try {

    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("autoplay", "");
    video.muted = true;
    video.autoplay = true;

    // Yeu cau quyen camera truoc

    stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
        width: { ideal: 480 },
        height: { ideal: 360 },
        frameRate: { ideal: 24, max: 30 }
      },
      audio: false
    });

  
video.controls = false;
video.removeAttribute("controls");

video.muted = true;
video.defaultMuted = true;
video.autoplay = true;
video.playsInline = true;

video.disablePictureInPicture = true;
video.disableRemotePlayback = true;

video.setAttribute("playsinline", "");
video.setAttribute("webkit-playsinline", "");
video.setAttribute("autoplay", "");
video.setAttribute("muted", "");


// ===== V4.0.10 IOS INLINE CAMERA =====

video.controls = false;
video.removeAttribute("controls");

video.playsInline = true;
video.muted = true;
video.defaultMuted = true;
video.autoplay = true;

video.setAttribute("playsinline", "true");
video.setAttribute("webkit-playsinline", "true");
video.setAttribute("muted", "");
video.setAttribute("autoplay", "");

video.disablePictureInPicture = true;
video.disableRemotePlayback = true;

video.addEventListener("webkitbeginfullscreen", () => {
  if (video.webkitDisplayingFullscreen) {
    video.webkitExitFullscreen?.();
  }
});

video.srcObject = stream;

video.style.display = "block";

await video.play();

console.log("Camera live:", {
  paused: video.paused,
  readyState: video.readyState,
  width: video.videoWidth,
  height: video.videoHeight
});

    // Tai MediaPipe

    const { FilesetResolver, HandLandmarker } =
      await import(
        `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}`
      );

    const vision =
      await FilesetResolver.forVisionTasks(WASM_ROOT);

    const createTracker = delegate =>
      HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.55,
        minHandPresenceConfidence: 0.5,
        minTrackingConfidence: 0.5
      });

    // iPhone su dung CPU

    try {

      landmarker = await createTracker(
        isIOS ? "CPU" : "GPU"
      );

    } catch (error) {

      if (isIOS) throw error;

      landmarker = await createTracker("CPU");

    }

    console.log("V4.0.6 Camera ready");

  } catch (error) {

    stream?.getTracks().forEach(
      track => track.stop()
    );

    landmarker?.close();

    video.srcObject = null;
    video.style.display = "none";

    throw error;

  }



  let active = true;
  let lastVideoTime = -1;

  let candidate = "move";
  let stable = "move";
  let since = 0;
  let frames = 0;
  let okArmed = true;

  function loop() {
    if (!active) return;

    if (
      video.currentTime !== lastVideoTime &&
      video.readyState >= 2
    ) {
      lastVideoTime = video.currentTime;

      const now = performance.now();

      const result =
        landmarker.detectForVideo(video, now);

      const p = result.landmarks?.[0];

      if (!p) {
        candidate = "move";
        stable = "move";
        frames = 0;
        since = now;
      } else {

        const q = result.worldLandmarks?.[0] || p;

        const d = (a, b) => Math.hypot(
          q[a].x - q[b].x,
          q[a].y - q[b].y,
          (q[a].z || 0) - (q[b].z || 0)
        );

        const palm = Math.max(
          d(0, 9),
          d(5, 17),
          0.000001
        );

        // Kiem tra ngon tay duoi hay co

        const finger = (m, j, k, t) => {

          const straight = d(m, t) / Math.max(
            d(m, j) + d(j, k) + d(k, t),
            0.000001
          );

          const reach =
            (d(0, t) - d(0, j)) / palm;

          if (straight > 0.88 && reach > 0.12) {
            return 1;
          }

          if (straight < 0.78 && reach < 0.12) {
            return -1;
          }

          return 0;
        };

        const f = [
          [5, 6, 7, 8],
          [9, 10, 11, 12],
          [13, 14, 15, 16],
          [17, 18, 19, 20]
        ].map(v => finger(...v));

        const pinch = d(4, 8) / palm;

        let raw = "move";

        // OK: ngon cai cham ngon tro

        if (
          pinch < 0.20 &&
          f[0] !== 1 &&
          f.slice(1).every(v => v === 1)
        ) {
          raw = "ok";
        }

        // Xoe tay: bung toa hat

        else if (
          f.every(v => v === 1) &&
          pinch > 0.45
        ) {
          raw = "open";
        }

        // Nam tay: gom cay thong

        else if (
          f.every(v => v === -1)
        ) {
          raw = "fist";
        }

        // Xac nhan cu chi on dinh

        if (raw !== candidate) {
          candidate = raw;
          since = now;
          frames = 1;
        } else {
          frames++;
        }

        let event = "move";

        const confirmTime =
          raw === "ok" ? 550 : 350;

        if (
          now - since >= confirmTime &&
          frames >= 5
        ) {

          if (raw !== stable) {
            stable = raw;
            onStatus?.(stable);
          }

          // Chi mo thu mot lan moi cu chi OK

          if (raw !== "ok" && pinch > 0.45) {
            okArmed = true;
          }

          if (raw === "ok" && okArmed) {
            event = "ok";
            okArmed = false;
          }

          else if (
            raw === "open" ||
            raw === "fist"
          ) {
            event = raw;
          }
        }

        onGesture({
          gesture: event,
          x: p[9].x,
          y: p[9].y,
          hand: p
        });
      }
    }

    requestAnimationFrame(loop);
  }

  loop();

  return () => {
    active = false;

    stream.getTracks().forEach(
      track => track.stop()
    );

    landmarker.close();
    video.srcObject = null;
  };
}
