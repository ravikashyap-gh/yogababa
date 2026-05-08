// ==========================================
// YogaBaba - COMPLETE JAVASCRIPT LOGIC
// ==========================================

// --- 0. AUTHENTICATION & DATABASE ---
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyChx23mSlKkFnjt5Qxm5QRqAoEtqAYulNc",
  authDomain: "yoga-project-d5cb1.firebaseapp.com",
  projectId: "yoga-project-d5cb1",
  storageBucket: "yoga-project-d5cb1.firebasestorage.app",
  messagingSenderId: "885183348125",
  appId: "1:885183348125:web:89e41361001bc4918e8374"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUserUid = null; 
let currentStreak = 0;
let hasCheckedInToday = false;
const MAX_STREAK = 30; 

onAuthStateChanged(auth, async (user) => {
  const loggedInDashboard = document.getElementById('dashboard-logged-in');
  const loggedOutDashboard = document.getElementById('dashboard-logged-out');

  if (user) {
    currentUserUid = user.uid;
    document.getElementById('user-greeting').innerText = `Namaste, ${user.displayName || 'Yogi'} 🙏`;
    document.getElementById('nav-auth-btn').style.display = 'none'; 
    document.getElementById('logout-btn').style.display = 'inline-block'; 
    loggedInDashboard.style.display = 'flex';
    loggedOutDashboard.style.display = 'none';

    try {
      const userDocRef = doc(db, "users", currentUserUid);
      const docSnap = await getDoc(userDocRef);
      const today = new Date();
      const todayStr = today.toDateString();
      const yesterday = new Date();
      yesterday.setDate(today.getDate() - 1);
      const yesterdayStr = yesterday.toDateString();
      
      if (docSnap.exists()) {
        let data = docSnap.data();
        let lastDateStr = data.lastPracticeDate; 
        if (lastDateStr === todayStr) {
          currentStreak = Math.min(data.streak || 0, MAX_STREAK);
          hasCheckedInToday = true;
        } else if (lastDateStr === yesterdayStr) {
          currentStreak = Math.min((data.streak || 0) + 1, MAX_STREAK);
          hasCheckedInToday = true;
          await setDoc(userDocRef, { streak: currentStreak, lastPracticeDate: todayStr }, { merge: true });
        } else {
          currentStreak = 1;
          hasCheckedInToday = true;
          await setDoc(userDocRef, { streak: currentStreak, lastPracticeDate: todayStr }, { merge: true });
        }
      } else {
        currentStreak = 1;
        hasCheckedInToday = true;
        await setDoc(userDocRef, { streak: currentStreak, lastPracticeDate: todayStr }, { merge: true });
      }
    } catch (error) {
      console.error("Database error:", error);
      currentStreak = 1;
      hasCheckedInToday = true;
    }
    updateDashboardUI(); 

  } else {
    currentUserUid = null;
    currentStreak = 0;
    hasCheckedInToday = false;
    loggedInDashboard.style.display = 'none';
    loggedOutDashboard.style.display = 'flex';
    document.getElementById('user-greeting').innerText = `Namaste, Yogi 🙏`;
    document.getElementById('nav-auth-btn').style.display = 'block'; 
    document.getElementById('logout-btn').style.display = 'none'; 
  }
});

window.toggleAuth = function(type) {
  document.getElementById('login-form').classList.remove('active');
  document.getElementById('signup-form').classList.remove('active');
  if (type === 'login') {
    document.getElementById('login-form').classList.add('active');
    document.getElementById('auth-title').innerText = "Welcome Back";
    document.getElementById('auth-subtitle').innerText = "Sign in to continue your journey.";
  } else {
    document.getElementById('signup-form').classList.add('active');
    document.getElementById('auth-title').innerText = "Join YogaBaba";
    document.getElementById('auth-subtitle').innerText = "Create an account to start your journey.";
  }
}

window.handleAuth = function(event, type) {
  event.preventDefault(); 
  if (type === 'signup') {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-form').querySelector('input[type="email"]').value;
    const password = document.getElementById('signup-form').querySelector('input[type="password"]').value;

    createUserWithEmailAndPassword(auth, email, password)
      .then((userCredential) => updateProfile(userCredential.user, { displayName: name }))
      .then(() => {
        document.getElementById('signup-form').reset();
        window.show('home');
        alert(`Welcome to YogaBaba, ${name}!`);
      }).catch((error) => alert("Error signing up: " + error.message));

  } else if (type === 'login') {
    const email = document.getElementById('login-name').value; 
    const password = document.getElementById('login-form').querySelector('input[type="password"]').value;

    signInWithEmailAndPassword(auth, email, password)
      .then(() => {
        document.getElementById('login-form').reset();
        window.show('home');
      }).catch((error) => alert("Error logging in: " + error.message));
  }
}

window.logout = function() {
  signOut(auth).then(() => window.show('home')).catch((e) => console.error(e));
}

// --- 1. NAVIGATION ROUTING ---
window.show = function(id) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  document.querySelectorAll(".nav-btn").forEach(btn => btn.classList.remove("active"));
  const activeBtn = document.querySelector(`.nav-btn[data-target="${id}"]`);
  if (activeBtn) activeBtn.classList.add("active");
}

// --- 2. DYNAMIC GREETINGS ---
function initHome() {
  const hour = new Date().getHours();
  let greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  document.getElementById("time-greeting").innerText = `${greeting}, Yogi.`;

  const mantras = [
    "I am grounded, centered, and deeply relaxed in this moment.",
    "With every exhale, I release tension. With every inhale, I invite peace.",
    "My body is my temple, and I honor it with mindful movement today."
  ];
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  document.getElementById("home-mantra").innerText = `Daily Mantra: "${mantras[dayOfYear % 3]}"`;
}

// --- 3. DASHBOARD UI ---
function updateDashboardUI() {
  if (!currentUserUid) return;
  document.getElementById("streak-count").innerText = `${currentStreak} / 30 days`;
  document.getElementById("circle").innerText = currentStreak;
  
  const ring = document.getElementById("progress-ring");
  const visualFill = (currentStreak / MAX_STREAK) * 100; 
  ring.style.background = `conic-gradient(var(--primary-color) ${visualFill}%, var(--bg-color) 0)`;
  
  const badge = document.getElementById('log-status');
  if (hasCheckedInToday) {
    if (currentStreak === MAX_STREAK) {
      badge.innerText = "🏆 30-Day Goal Reached!";
    } else {
      badge.innerText = "✓ Practice Auto-Logged Today";
    }
    badge.style.background = "#E8F0EB";
    badge.style.color = "var(--primary-color)";
  }
  renderCalendar();
}

function renderCalendar() {
  const date = new Date();
  const month = date.getMonth();
  const year = date.getFullYear();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  document.getElementById("cal-month").innerText = `${monthNames[month]} ${year}`;

  let html = "";
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="date-cell empty"></div>`;
  }
  for (let i = 1; i <= daysInMonth; i++) {
    let classes = "date-cell";
    if (i === date.getDate()) {
      classes += " today";
      if (hasCheckedInToday) classes += " practiced";
    }
    html += `<div class="${classes}">${i}</div>`;
  }
  document.getElementById("cal-dates").innerHTML = html;
}

// --- 4. GENERATOR ---
window.generate = function() {
  const age = document.getElementById("age").value;
  const time = document.getElementById("time").value;
  
  if (!age || !time) {
    alert("Please enter your age and available time to craft your flow.");
    return;
  }

  const goal = document.getElementById("goal").value;
  const level = document.getElementById("level").value;
  const baseBurn = level.includes("Power") ? 6 : level.includes("Flow") ? 4 : 2.5;
  const caloriesBurned = Math.round(baseBurn * time);

  document.getElementById("plan").innerHTML = `
    <div class="card" style="margin-top: 30px; border-left: 4px solid var(--primary-color); animation: fadeIn 0.5s ease;">
      <h3>Your Custom ${goal} Flow</h3>
      <h2 style="margin: 10px 0; font-family: 'Playfair Display', serif;">${level} Level</h2>
      <div style="display: flex; gap: 20px; margin-bottom: 20px;">
        <div style="background: var(--bg-color); padding: 15px; border-radius: 12px; flex: 1; text-align: center;">
          <strong style="display: block; font-size: 1.5rem; color: var(--text-main);">${time}</strong>
          <span style="font-size: 0.8rem; color: var(--text-muted);">Minutes</span>
        </div>
        <div style="background: var(--bg-color); padding: 15px; border-radius: 12px; flex: 1; text-align: center;">
          <strong style="display: block; font-size: 1.5rem; color: var(--text-main);">${caloriesBurned}</strong>
          <span style="font-size: 0.8rem; color: var(--text-muted);">Est. Calories</span>
        </div>
      </div>
      <p style="color: var(--text-main); font-weight: 500; margin-bottom: 10px;">Recommended Sequence:</p>
      <div style="display: flex; gap: 10px; flex-wrap: wrap;">
        <span style="background: var(--bg-color); padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">Child's Pose (Warmup)</span>
        <span style="background: var(--bg-color); padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">Sun Salutations</span>
        <span style="background: var(--bg-color); padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">Standing Sequence</span>
        <span style="background: var(--bg-color); padding: 5px 15px; border-radius: 20px; font-size: 0.9rem;">Savasana</span>
      </div>
    </div>
  `;
}

// --- 5. YOGA ASANA LIBRARY ---
const poses = [
  { name: "Downward-Facing Dog", sanskrit: "Adho Mukha Svanasana", difficulty: "Beginner", benefits: "Stretches hamstrings, calves, and spine.", steps: "Start on hands and knees, tuck toes, lift hips high and back.", img: "assets/dog.webp" },
  { name: "Tree Pose", sanskrit: "Vrksasana", difficulty: "Beginner", benefits: "Improves balance and focus.", steps: "Shift weight to one leg, place sole of opposite foot on inner thigh or calf.", img: "assets/tree.webp" },
  { name: "Cobra Pose", sanskrit: "Bhujangasana", difficulty: "Beginner", benefits: "Opens the chest and shoulders.", steps: "Lie face down, hands under shoulders, lift chest off the floor.", img: "assets/cobra.webp" },
  { name: "Warrior II", sanskrit: "Virabhadrasana II", difficulty: "Intermediate", benefits: "Stretches hips and shoulders.", steps: "Step feet wide, turn front foot out 90 degrees, bend front knee, extend arms.", img: "assets/warrior2.webp" },
  { name: "Bow Pose", sanskrit: "Dhanurasana", difficulty: "Intermediate", benefits: "Stretches the front of the body.", steps: "Lie on your belly, bend your knees, reach back to grab your ankles, and lift your chest.", img: "assets/bow.webp" },
  { name: "Pigeon Pose", sanskrit: "Eka Pada Rajakapotasana", difficulty: "Intermediate", benefits: "Deeply opens the hips.", steps: "Bring one knee forward behind the wrist, extend opposite leg back, fold forward.", img: "assets/pigeon.webp" },
  { name: "Child's Pose", sanskrit: "Balasana", difficulty: "Beginner", benefits: "Gently stretches the lower back.", steps: "Kneel, sit back on heels, fold torso forward, extend arms out.", img: "assets/child.webp" },
  { name: "Bridge Pose", sanskrit: "Setu Bandhasana", difficulty: "Beginner", benefits: "Stretches the chest, neck, and spine.", steps: "Lie on back, bend knees, feet flat, lift hips toward the ceiling.", img: "assets/bridge.webp" }
];

function loadPoses() {
  let html = "";
  poses.forEach((p, index) => {
    // Basic fallback styling in case images are missing locally
    html += `<div class="detailed-pose hover-route" onclick="window.openModal(${index})">
        <div class="detailed-pose-img" style="background-image: url('${p.img}'); background-color: #E8F0EB;"></div>
        <div class="detailed-pose-content">
          <span class="pose-tag">${p.difficulty}</span>
          <h3>${p.name}</h3>
        </div>
      </div>`;
  });
  document.getElementById("poseGrid").innerHTML = html;
}

window.openModal = function(index) {
  const p = poses[index];
  document.getElementById("modal-body").innerHTML = `
    <div style="width: 100%; height: 280px; background-image: url('${p.img}'); background-size: cover; background-position: center; background-color: #E8F0EB;"></div>
    <div class="modal-info">
      <span class="pose-tag">${p.difficulty}</span>
      <h2>${p.name}</h2>
      <p class="sanskrit">${p.sanskrit}</p>
      <hr style="border: 0; height: 1px; background: #EEE; margin: 15px 0;">
      <p class="pose-detail"><strong>Benefits:</strong> <br>${p.benefits}</p>
      <p class="pose-detail"><strong>How-to:</strong> <br>${p.steps}</p>
    </div>
  `;
  document.getElementById("poseModal").classList.add("show");
}

window.closeModal = function() {
  document.getElementById("poseModal").classList.remove("show");
}

window.onclick = function(event) {
  if (event.target == document.getElementById("poseModal")) window.closeModal();
}

// --- 6. FACE YOGA & AI VOICE ---
const faceExercises = [
  { 
    name: "Cheek Lifter", 
    benefits: "Lifts and tones the cheek muscles, reducing sagging.", 
    icon: "😊",
    targetArea: "cheeks",
    steps: [
      "Form an O shape with your mouth, hiding your teeth.",
      "Smile as widely as possible to lift the cheek muscles.",
      "Place your index fingers lightly on the top of your cheeks.",
      "Hold this lifted smile for 5 seconds.",
      "Relax your face completely."
    ] 
  },
  { 
    name: "Eyebrow Lifter", 
    benefits: "Reduces brow heaviness and smooths forehead lines.", 
    icon: "🤨",
    targetArea: "brows",
    steps: [
      "Place your index fingers horizontally just under your eyebrows.",
      "Gently push your eyebrows upward against your brow bone.",
      "While pushing up, try to close your eyes, creating resistance.",
      "Hold this tension for 5 seconds.",
      "Release and take a deep breath."
    ] 
  },
  { 
    name: "Happy Cheeks Sculpting", 
    benefits: "Plumps the mid-face and creates defined cheekbones.", 
    icon: "✨",
    targetArea: "cheeks",
    steps: [
      "Smile without showing your teeth, rolling your lips over them.",
      "Place your fingers on the corners of your mouth.",
      "Slide your fingers up towards your cheekbones, pressing firmly.",
      "Hold the lift for 5 seconds.",
      "Slowly release the pressure."
    ] 
  },
  { 
    name: "Scooping: Jaw & Neck", 
    benefits: "Tightens the neck and defines the jawline.", 
    icon: "🦒",
    targetArea: "jaw",
    steps: [
      "Sit up straight and gently tilt your head back to look at the ceiling.",
      "Bring your lower lip over your upper lip as far as you can.",
      "You should feel a deep stretch in the front of your neck.",
      "Hold this upward scoop for 5 seconds.",
      "Bring your head back to center and relax."
    ] 
  }
];

function loadFaceYoga() {
  let html = "";
  faceExercises.forEach((ex, index) => {
    html += `
      <div class="card" style="border-top: 4px solid var(--primary-color);">
        <div class="card-icon">${ex.icon}</div>
        <h3>${ex.name}</h3>
        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 20px;">${ex.benefits}</p>
      
        <button class="primary-btn" style="width: 100%; background: transparent; border: 2px solid var(--primary-color); color: var(--text-main);" onclick="startSmartMirror(${index})">
          🪞 Smart Mirror Check
        </button>
      </div>`;
  });
  document.getElementById("faceYogaGrid").innerHTML = html;
}

const synth = window.speechSynthesis;
window.playFaceYoga = function(index) {
  if (synth.speaking) synth.cancel();
  
  const exercise = faceExercises[index];
  let script = `Let's begin ${exercise.name}. This ${exercise.benefits}. Take a deep breath. `;
  
  exercise.steps.forEach((step, i) => {
    script += `Step ${i + 1}. ${step}... ... `; 
  });
  script += "Great job. Take a final breath, and relax your face.";

  const utterThis = new SpeechSynthesisUtterance(script);
  utterThis.rate = 0.8;  
  utterThis.pitch = 0.9; 
  
  const voices = synth.getVoices();
  const preferredVoice = voices.find(voice => voice.name.includes("Google US English") || voice.name.includes("Samantha"));
  if (preferredVoice) utterThis.voice = preferredVoice;

  synth.speak(utterThis);
}

// --- 7. AI FACE MESH & VOICE COACH (SMART MIRROR) ---
const videoElement = document.getElementById('webcam');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx = canvasElement.getContext('2d');
const feedbackText = document.getElementById('ai-feedback');
let faceMeshMode = false;
let camera = null;
let currentMirrorExercise = null; 

// Initialize Face Mesh
let faceMesh;
try {
  faceMesh = new FaceMesh({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
  }});
  faceMesh.setOptions({
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  });
  faceMesh.onResults(onResults);
} catch(e) {
  console.log("MediaPipe Loading...");
}

// Voice Coach variables
let lastVoiceTime = 0;
const VOICE_COOLDOWN = 4000; 

function triggerVoiceCoach(message, isCorrect) {
  const now = Date.now();
  if (synth.speaking) return; 

  const cooldownLimit = isCorrect ? 10000 : VOICE_COOLDOWN;

  if (now - lastVoiceTime > cooldownLimit) {
    const utterThis = new SpeechSynthesisUtterance(message);
    utterThis.rate = 0.85; 
    utterThis.pitch = 0.95;
    
    const voices = synth.getVoices();
    const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Samantha"));
    if (preferredVoice) utterThis.voice = preferredVoice;
    
    synth.speak(utterThis);
    lastVoiceTime = now;
  }
}

function onResults(results) {
  if (!faceMeshMode) return;

  canvasCtx.save();
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
  canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

  if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
    const landmarks = results.multiFaceLandmarks[0];
    const target = currentMirrorExercise ? currentMirrorExercise.targetArea : null;

    canvasCtx.lineWidth = 6; 
    let statusColor = "";

    // AI LOGIC 1: CHEEK LIFTERS & HAPPY CHEEKS
    if (target === "cheeks") {
      const leftMouth = landmarks[61];
      const rightMouth = landmarks[291];
      const mouthWidth = Math.abs(rightMouth.x - leftMouth.x);

      if (mouthWidth > 0.22) {
        feedbackText.innerText = "Excellent lift! Hold it there! ✨";
        feedbackText.style.color = "#2ecc71";
        statusColor = "#2ecc71";
        triggerVoiceCoach("Excellent lift. Hold it there.", true);
      } else {
        const warning = "Smile wider! Lift the corners of your mouth.";
        feedbackText.innerText = warning;
        feedbackText.style.color = "#e74c3c";
        statusColor = "#e74c3c";
        triggerVoiceCoach(warning, false);
      }
      
      canvasCtx.strokeStyle = statusColor;
      canvasCtx.fillStyle = statusColor;
      
      canvasCtx.beginPath();
      canvasCtx.moveTo(leftMouth.x * canvasElement.width, leftMouth.y * canvasElement.height);
      canvasCtx.lineTo(rightMouth.x * canvasElement.width, rightMouth.y * canvasElement.height);
      canvasCtx.stroke();
      
      canvasCtx.beginPath();
      canvasCtx.arc(leftMouth.x * canvasElement.width, leftMouth.y * canvasElement.height, 8, 0, 2 * Math.PI);
      canvasCtx.arc(rightMouth.x * canvasElement.width, rightMouth.y * canvasElement.height, 8, 0, 2 * Math.PI);
      canvasCtx.fill();
    }

    // AI LOGIC 2: EYEBROW LIFTER
    else if (target === "brows") {
      const leftEyeTop = landmarks[159];
      const leftBrowTop = landmarks[105];
      const rightEyeTop = landmarks[386];
      const rightBrowTop = landmarks[334];
      const browHeight = Math.abs(leftEyeTop.y - leftBrowTop.y);

      if (browHeight > 0.08) {
        feedbackText.innerText = "Perfect brow lift! Keep the resistance.";
        feedbackText.style.color = "#2ecc71";
        statusColor = "#2ecc71";
        triggerVoiceCoach("Perfect brow lift. Keep the resistance.", true);
      } else {
        const warning = "Push your brows up higher!";
        feedbackText.innerText = warning;
        feedbackText.style.color = "#e74c3c";
        statusColor = "#e74c3c";
        triggerVoiceCoach(warning, false);
      }

      canvasCtx.strokeStyle = statusColor;
      canvasCtx.fillStyle = statusColor;

      canvasCtx.beginPath();
      canvasCtx.moveTo(leftEyeTop.x * canvasElement.width, leftEyeTop.y * canvasElement.height);
      canvasCtx.lineTo(leftBrowTop.x * canvasElement.width, leftBrowTop.y * canvasElement.height);
      canvasCtx.moveTo(rightEyeTop.x * canvasElement.width, rightEyeTop.y * canvasElement.height);
      canvasCtx.lineTo(rightBrowTop.x * canvasElement.width, rightBrowTop.y * canvasElement.height);
      canvasCtx.stroke();

      canvasCtx.beginPath();
      canvasCtx.arc(leftBrowTop.x * canvasElement.width, leftBrowTop.y * canvasElement.height, 8, 0, 2 * Math.PI);
      canvasCtx.arc(rightBrowTop.x * canvasElement.width, rightBrowTop.y * canvasElement.height, 8, 0, 2 * Math.PI);
      canvasCtx.fill();
    }

    // AI LOGIC 3: JAW SCOOPING
    else if (target === "jaw") {
      const upperLip = landmarks[13];
      const lowerLip = landmarks[14];
      const chin = landmarks[152];
      const lipDistance = upperLip.y - lowerLip.y;

      if (lipDistance > -0.01) { 
        feedbackText.innerText = "Great stretch! Feel it in the neck.";
        feedbackText.style.color = "#2ecc71";
        statusColor = "#2ecc71";
        triggerVoiceCoach("Great stretch. Hold it.", true);
      } else {
        const warning = "Reach your lower lip over your top lip!";
        feedbackText.innerText = warning;
        feedbackText.style.color = "#e74c3c";
        statusColor = "#e74c3c";
        triggerVoiceCoach(warning, false);
      }

      canvasCtx.strokeStyle = statusColor;
      canvasCtx.fillStyle = statusColor;

      canvasCtx.beginPath();
      canvasCtx.moveTo(lowerLip.x * canvasElement.width, lowerLip.y * canvasElement.height);
      canvasCtx.lineTo(chin.x * canvasElement.width, chin.y * canvasElement.height);
      canvasCtx.stroke();

      canvasCtx.beginPath();
      canvasCtx.arc(lowerLip.x * canvasElement.width, lowerLip.y * canvasElement.height, 8, 0, 2 * Math.PI);
      canvasCtx.arc(chin.x * canvasElement.width, chin.y * canvasElement.height, 10, 0, 2 * Math.PI);
      canvasCtx.fill();
    }
  }
  canvasCtx.restore();
}

window.startSmartMirror = function(exerciseIndex) {
  currentMirrorExercise = faceExercises[exerciseIndex];
  document.getElementById('smart-mirror-container').style.display = 'block';
  
  feedbackText.innerText = `Analyzing your form for: ${currentMirrorExercise.name}...`;
  feedbackText.style.color = "var(--text-main)";
  faceMeshMode = true;
  
  playFaceYoga(exerciseIndex); 
  
  if (!camera) {
    camera = new Camera(videoElement, {
      onFrame: async () => {
        if(faceMeshMode) await faceMesh.send({image: videoElement});
      },
      width: 480,
      height: 360
    });
  }
  camera.start();
  document.getElementById('smart-mirror-container').scrollIntoView({ behavior: 'smooth' });
}

window.stopSmartMirror = function() {
  document.getElementById('smart-mirror-container').style.display = 'none';
  faceMeshMode = false;
  currentMirrorExercise = null;
  if (camera) {
    camera.stop();
  }
  if (synth.speaking) synth.cancel(); 
}

// --- 9. REAL-TIME AI CHATBOX (GEMINI API + FAQ FALLBACK) ---

const chatWindow = document.getElementById('chat-window');
const chatMessages = document.getElementById('chat-messages');
const chatInput = document.getElementById('chat-input');

// ⚠️ Put your API key here (or leave empty if you only want FAQ) 
// fire base required me to add up my card so reomved api key thus disabled chatbox feature
const GEMINI_API_KEY = " ";  

const GEMINI_API_URL = GEMINI_API_KEY
  ? `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`
  : null;


// =========================
// 🧘 FAQ KNOWLEDGE BASE
// =========================
const faqResponses = [
  {
    keywords: ["hi", "hello", "hey"],
    answer: "Namaste 🙏 How can I guide your practice today?"
  },
  {
    keywords: ["weight loss", "lose weight", "fat"],
    answer: "For weight loss, focus on dynamic flows like Sun Salutations, Warrior poses, and core strengthening. Consistency matters more than intensity."
  },
  {
    keywords: ["stress", "anxiety", "calm"],
    answer: "Try deep breathing, Child’s Pose, and slow forward bends. A short daily meditation can also calm your nervous system."
  },
  {
    keywords: ["beginner", "start yoga"],
    answer: "Start with gentle poses like Child’s Pose, Cat-Cow, and Downward Dog. Focus on breathing, not perfection."
  },
  {
    keywords: ["flexibility", "stretch"],
    answer: "Consistency is key. Practice poses like Pigeon, Forward Fold, and Cobra daily to improve flexibility."
  },
  {
    keywords: ["how often", "daily", "frequency"],
    answer: "Even 10–20 minutes daily is powerful. Yoga is about consistency, not duration."
  }
];


// =========================
// 🔍 FAQ MATCH FUNCTION
// =========================
function getFAQResponse(userText) {
  const text = userText.toLowerCase();

  for (let faq of faqResponses) {
    if (faq.keywords.some(keyword => text.includes(keyword))) {
      return faq.answer;
    }
  }

  return "I’m here with you. Try asking about yoga, stress, flexibility, or your practice 🌿";
}


// =========================
// UI CONTROLS
// =========================
window.toggleChat = function() {
  chatWindow.style.display = chatWindow.style.display === "none" ? "flex" : "none";
  if (chatWindow.style.display === "flex") chatInput.focus();
}

window.handleChatEnter = function(event) {
  if (event.key === "Enter") sendMessage();
}


// =========================
// 🚀 MAIN CHAT FUNCTION
// =========================
window.sendMessage = async function() {
  const text = chatInput.value.trim();
  if (!text) return;

  addMessageToUI(text, 'user-message');
  chatInput.value = '';

  // 🧠 First try FAQ (fast response)
  const faqReply = getFAQResponse(text);

  // If API is disabled → use FAQ directly
  if (!GEMINI_API_KEY) {
    addMessageToUI(faqReply, 'bot-message');
    return;
  }

  // Show loading
  const loadingId = 'loading-' + Date.now();
  addMessageToUI("🧘‍♀️ Thinking...", 'bot-message', loadingId);

  try {
    const response = await fetch(GEMINI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are Guru, a calm yoga guide. Keep answers short, helpful, and peaceful.\nUser: ${text}`
          }]
        }]
      })
    });

    const data = await response.json();
    if (data.error) throw new Error(data.error.message);

    const botReply = data.candidates[0].content.parts[0].text;

    const loadingElement = document.getElementById(loadingId);
    if (loadingElement) {
      loadingElement.innerHTML = botReply.replace(/\n/g, '<br>');
    }

  } catch (error) {
    console.error("AI Error:", error);

    const loadingElement = document.getElementById(loadingId);
    if (loadingElement) {
      // 🌿 FALLBACK TO FAQ
      loadingElement.innerText = faqReply;
    }
  }
}


// =========================
// 💬 MESSAGE UI FUNCTION
// =========================
function addMessageToUI(text, className, id = null) {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${className}`;
  if (id) msgDiv.id = id;
  msgDiv.innerHTML = text;

  chatMessages.appendChild(msgDiv);

  chatMessages.scrollTo({
    top: chatMessages.scrollHeight,
    behavior: 'smooth'
  });
}
// --- 10. INITIALIZATION ---
initHome();
loadPoses();
loadFaceYoga();