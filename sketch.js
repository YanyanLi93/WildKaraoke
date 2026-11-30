let screenId = 0, mic;
let card, titleEl, subtitleEl, footerHint, splashCover;
let consentBlock, consentBtns;
let animalAudioEl = null;

// Page 2 — library
let menuHeader, gallery;

// Page 3 — player
let playerHeader, backBtn, micHint;
let playerWrap;
let iframeEl = null;
let currentSong = null;

// 录音相关
let recorder, soundFile;
let isRecording = false;

// 视频结束后的弹窗
let endModal, changeSongBtn, saveRecBtn;

/* 固定四首歌（带封面 + 对应 YouTube KTV 视频 ID） */
const staticSongs = [
  {
    id: "billie_jean",
    title: "Billie Jean",
    artist: "Michael Jackson & Dolphin",
    cover: "mj.jpg",
    mp4: "mj.mp4",
    animalAudio: "dolphin1.wav" 
  },
  {
    id: "i_will_always_love_you",
    title: "I Will Always Love You",
    artist: "Whitney Houston & Peacock", 
    cover: "wh.jpg",
    mp4: "wh.mp4",
    animalAudio: "peacock.wav" 
  },
  {
    id: "just_the_way_you_are",
    title: "Just The Way You Are",
    artist: "Bruno Mars & Whale",
    cover: "bm.jpg",
    mp4: "bm.mp4",
    animalAudio: "whale.wav" 
  },
  {
    id: "shake_it_off",
    title: "Shake It Off",
    artist: "Taylor Swift & Elephant",
    cover: "ts.jpg",
    mp4: "ts.mp4",
    animalAudio: "elephant.mp3" 
  }
];


function setup(){
  createCanvas(windowWidth, windowHeight);
  buildUI();
  show(0);
}

function draw(){ clear(); }
function windowResized(){ resizeCanvas(windowWidth, windowHeight); }


/* ---------------- UI 构建 ---------------- */
function buildUI(){
  // 主卡片
  card = createDiv().addClass("card");
  titleEl = createElement("h1","Wildlife Karaoke").parent(card);
  subtitleEl = createDiv("").addClass("subtitle").parent(card);
  createDiv().addClass("hr").parent(card);

  // Splash 页
  footerHint = createDiv("Click anywhere to continue").addClass("footer-hint");
  splashCover = createButton("").id("splash-cover").mousePressed(()=>show(1));

  // 第 1 页：麦克风授权
  consentBlock = createDiv(
    `<div class='h2'>Microphone Consent</div>
     <div class='note'>This project needs temporary access to your microphone.<br/>
     Your voice will <strong>not</strong> be automatically saved or uploaded publicly, but you can choose to save the recording if you think you are a superstar singer.<br/>
     Do you consent to being recorded during interaction?</div>`
  ).addClass("hidden").parent(card);

  consentBtns = createDiv().addClass("row hidden").parent(card);
  // 注意：这里只是进入曲库，不在这里启动麦克风
  createButton("I don’t mind — continue").addClass("app").parent(consentBtns)
    .mousePressed(()=>{ show(2); });
  createButton("I mind — go back").addClass("app").parent(consentBtns)
    .mousePressed(()=> show(0));

  // 第 2 页：曲库（固定四首）
  menuHeader = createDiv("Choose a song to start singing:")
    .addClass("h2 hidden")
    .parent(card);

  gallery = createDiv().addClass("gallery hidden").parent(card);

  // 第 3 页：全屏 KTV 播放
  playerHeader = createDiv().addClass("player-header hidden").parent(card);
  backBtn = createButton("← Back to library")
    .addClass("back-btn")
    .parent(playerHeader)
    .mousePressed(()=> goBackToLibrary());

  // 提示文案先保持原样（不影响逻辑）
  micHint = createDiv("Touch the mic and the blue wire to start singing and recording.")
    .addClass("mic-hint")
    .parent(playerHeader);

  playerWrap = createDiv().addClass("player-wrap hidden").parent(card);

  // ====== 视频结束后的模态框 ======
  endModal = createDiv().addClass("end-modal hidden").parent(card);
  
  // 包裹标题和按钮的容器，用于整体居中并保持内容不分离
  const endModalContent = createDiv().addClass("end-modal-content").parent(endModal);
  
  createDiv("You're done singing! What would you like to do?")
    .addClass("end-modal-title")
    .parent(endModalContent);

  const endRow = createDiv().addClass("row").parent(endModalContent);

  changeSongBtn = createButton("Choose another song")
    .addClass("app")
    .parent(endRow)
    .mousePressed(() => {
      hideEndModal();
      goBackToLibrary();
    });

  saveRecBtn = createButton("Save recording")
    .addClass("app")
    .parent(endRow)
    .mousePressed(() => {
      // 只有 soundFile 有数据才尝试保存
      // 这里的 soundFile.buffer 是检查录音数据的核心
      if (soundFile && soundFile.buffer && soundFile.buffer.length > 0) {
        try {
          // 触发浏览器下载
          saveSound(soundFile, "wildlife_karaoke.wav");
          console.log("Recording saved.");
        } catch (e) {
          console.warn("保存录音失败，请确认已引入 p5.sound：", e);
        }
      } else {
        alert("Recording data is empty or corrupted. Please try singing again. (Ensure microphone access was granted and you sang for a few seconds)");
      }
      hideEndModal();
      goBackToLibrary();
    });
    // ====== 视频结束后的模态框 (修改结束) ======
}

/* ---------------- 页面切换 ---------------- */
function show(n){
  screenId = n;

  // 隐藏所有区域
  [
    footerHint, splashCover,
    consentBlock, consentBtns,
    menuHeader, gallery,
    playerHeader, playerWrap,
    endModal
  ].forEach(el => el?.addClass("hidden"));

  card.removeClass("show");
  card.removeClass("full");

  if(n === 0){
    setTitle("Sing with wildlifes like Elephant, whale and dolphin.");
    footerHint.removeClass("hidden");
    splashCover.removeClass("hidden");
  } else if(n === 1){
    setTitle("We’ll need your microphone for live interaction.");
    consentBlock.removeClass("hidden");
    consentBtns.removeClass("hidden");
  } else if(n === 2){
    // 第 3 个页面：曲库
    setTitle("");
    menuHeader.removeClass("hidden");
    gallery.removeClass("hidden");

    if(!gallery.elt.hasChildNodes()){
      renderStaticSongs();
    }
  } else if(n === 3){
    // 第 4 个页面：全屏 KTV 播放
    setTitle("");
    card.addClass("full");
    playerHeader.removeClass("hidden");
    playerWrap.removeClass("hidden");
  }

  card.addClass("show");
}

function setTitle(sub){
  titleEl.html("Wildlife Karaoke");
  subtitleEl.html(sub);
}

/* ---------------- 弹窗显示/隐藏 ---------------- */
function showEndModal() {
  // ✅ 在弹窗出现时停止录音（你要的行为）
  stopRecordingAndMic();

  if (endModal) {
    endModal.removeClass("hidden");
  }
}

function hideEndModal() {
  if (endModal) {
    endModal.addClass("hidden");
  }
}

/* ---------------- 麦克风 / 录音 ---------------- */

/* 开始录音（使用 p5.SoundRecorder + p5.SoundFile） */
function startMicAndRecord() {
  if (!mic) {
    mic = new p5.AudioIn();
  }
  
  // 确保在录音开始前，soundFile 是新的
  soundFile = new p5.SoundFile(); 

  try {
    mic.start(() => {
      console.log("Mic started (in callback)");

      if (!recorder) {
        recorder = new p5.SoundRecorder();
      }
      
      recorder.setInput(mic);
      recorder.record(soundFile);
      isRecording = true;
      console.log("Recording started");
    });
  } catch (e) {
    console.warn("Mic start failed (initial call):", e);
  }
}

/* 结束录音并停止麦克风 */
function stopRecordingAndMic() {
  // 1. 停止录音
  if (isRecording && recorder) {
    try {
      // p5.soundRecorder.stop() 会将数据写入 soundFile
      recorder.stop(); 
      isRecording = false;
      console.log("Recording stopped");
      
      // 额外的调试检查
      if (soundFile && soundFile.buffer && soundFile.buffer.length > 0) {
          console.log("SUCCESS: soundFile has recorded data, buffer length:", soundFile.buffer.length);
      } else {
          console.warn("FAILURE: soundFile buffer is empty after stopping recording.");
      }

    } catch (e) {
      console.warn("Recorder stop failed:", e);
    }
  }

  // 2. 停止麦克风
  // 检查 mic 是否已启动，并停止（保持你原来的写法）
  if (mic && mic.isStarted) { 
    try {
      mic.stop();
      console.log("Mic stopped");
    } catch (e) {
      console.warn("Mic stop failed:", e);
    }
  }
}


/* ---------------- 第 3 页：固定曲库 ---------------- */
function renderStaticSongs(){
  gallery.html("");

  staticSongs.forEach(song => {
    const cardEl = createDiv().addClass("song-card").parent(gallery);

    createImg(song.cover, song.title)
      .addClass("cover")
      .parent(cardEl);

    // 如果没有 artist，就只显示歌名
    let label = escapeHtml(song.title);
    if (song.artist && song.artist.trim() !== "") {
      label += " — " + escapeHtml(song.artist);
    }

    createDiv(label)
      .addClass("song-title")
      .parent(cardEl);

    cardEl.mousePressed(()=> openKtv(song));
  });
}


/* ---------------- 第 4 页：KTV 播放 ---------------- */
function openKtv(song){
  currentSong = song;
  show(3);

  playerWrap.html("");

  createDiv(`<strong>${escapeHtml(song.title)}</strong>${song.artist ? " — " + escapeHtml(song.artist) : ""}`)
    .addClass("player-title")
    .parent(playerWrap);

  // 用 HTML5 video 播放本地 mp4
  const video = createElement('video')
    .addClass("mv-frame")
    .attribute("controls", true)
    .attribute("autoplay", true)
    .attribute("playsinline", true)
    .parent(playerWrap);

  if (song.mp4) {
    video.attribute("src", song.mp4);
  }
  
  // 🌟 确保 p5.sound Audio Context 处于运行状态 🌟
  // 这必须在用户交互（点击歌卡）后立即执行，以规避浏览器策略。
  if (getAudioContext().state !== 'running') {
    getAudioContext().resume().then(() => {
      console.log('Audio Context successfully resumed on song click.');
    }).catch(e => console.error("Failed to resume Audio Context:", e));
  }

  // ✅ 视频播放完毕事件：不再这里 stop，而是只弹出窗口，
  // 真正的 stop 放到 showEndModal() 里统一处理
  video.elt.addEventListener('ended', () => {
    console.log("Video ended");

    // 停掉动物音轨
    if (animalAudioEl) {
      animalAudioEl.stop();
      animalAudioEl = null;
    }

    // 只负责显示弹窗，停止录音交给 showEndModal
    showEndModal();
  });

  // 先停掉上一首的动物声
  if (animalAudioEl) {
    animalAudioEl.stop();
    animalAudioEl = null;
  }

  // 如果这首歌配置了动物合唱轨，就启动
  if (song.animalAudio) {
    animalAudioEl = createAudio(song.animalAudio);
    animalAudioEl.loop();
    animalAudioEl.volume(0.8);   // 声音小一点，别压过人声
  }
}


function goBackToLibrary(){
  // 停掉当前的视频（如果存在）
  const vid = select('video');
  if (vid) {
    vid.elt.pause();
    vid.attribute("src", "");
    vid.remove();
  }

  // 停掉动物音轨
  if (animalAudioEl) {
    animalAudioEl.stop();
    animalAudioEl = null;
  }

  // 确保在返回时停止录音和麦克风
  stopRecordingAndMic(); 

  // 确保弹窗隐藏
  hideEndModal();

  show(2);
}


/* ---------------- 工具函数 ---------------- */
function escapeHtml(s){
  return (s||"").replace(/[&<>"']/g, c=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  }[c]));
}

/* ---------------- 键盘事件：按空格开始录音，**不再因松开而停止** ---------------- */

function keyPressed() {
  // 空格按下并且当前没有在录音
  if (key === ' ' && !isRecording) {
    // 确保 AudioContext 运行
    if (getAudioContext().state !== 'running') {
      getAudioContext().resume().catch(e => {
        console.error('AudioContext resume failed:', e);
      });
    }
    console.log("Space down → Start recording");
    startMicAndRecord();
  }
}

function keyReleased() {
  // 现在空格抬起不再停止录音，只打印一下方便你在 console 里看
  if (key === ' ') {
    console.log("Space up (recording will keep going until the modal appears)");
  }
}
