// MediaPipe Tasks Vision hand tracking. Camera frames are processed locally in the browser.
const VISION_VERSION = "0.10.14";
const WASM_ROOT = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`;
const MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

export async function startHandTracking(video, onGesture, onStatus) {
  const { FilesetResolver, HandLandmarker } = await import(
    `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}`
  );
  const vision = await FilesetResolver.forVisionTasks(WASM_ROOT);
  const landmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
    runningMode: "VIDEO", numHands: 1,
    minHandDetectionConfidence: .55, minHandPresenceConfidence: .5,
    minTrackingConfidence: .5
  });
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false
  });
  video.srcObject = stream;
  await video.play();
  let active = true, lastVideoTime = -1, lastGesture = "", lastSent = 0;
  const fingerUp = (p, tip, pip) => Math.hypot(p[tip].x-p[0].x,p[tip].y-p[0].y) <
                                      Math.hypot(p[pip].x-p[0].x,p[pip].y-p[0].y);
  function loop(){
    if(!active) return;
    if(video.currentTime !== lastVideoTime){
      lastVideoTime = video.currentTime;
      const result = landmarker.detectForVideo(video, performance.now());
      const p = result.landmarks?.[0];
      if(p){
        const index=fingerUp(p,8,6), middle=fingerUp(p,12,10),
              ring=fingerUp(p,16,14), pinky=fingerUp(p,20,18);
        const extended=[index,middle,ring,pinky].filter(Boolean).length;
        const thumbDistance=Math.hypot(p[4].x-p[8].x,p[4].y-p[8].y);
        let gesture="move";
        if(thumbDistance<.055 && middle && ring && pinky) gesture="ok";
        else if(extended<=1) gesture="fist";
        else if(extended>=3) gesture="open";
        const now=performance.now();
        if(gesture!==lastGesture || now-lastSent>100){
          onGesture({gesture,x:p[9].x,y:p[9].y,hand:p});
          if(gesture!==lastGesture){onStatus?.(gesture);lastGesture=gesture}
          lastSent=now;
        }
      }
    }
    requestAnimationFrame(loop);
  }
  loop();
  return ()=>{active=false;stream.getTracks().forEach(t=>t.stop());landmarker.close();video.srcObject=null};
}
