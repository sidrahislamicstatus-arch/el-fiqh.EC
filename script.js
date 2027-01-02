/* ==========================================================================
   el-fiqh.EC — Complete Consolidated Application Script (script.js)
   All features integrated: Core App, 3 Age Levels (<9, 9–15, 15+), Two Designs,
   Winding Road + Sequential Locking, 3-Question Check, Wudu/Salah Animations,
   3 Mini-Games, Shuffled Quiz (with p.90 Najis Note), 15-Lesson Cumulative
   Shafi'i Fiqh Syllabus, Age-Filtered Q&A, 4-Topic Study Guide, Dark/Light
   Mode, Text-Selection Mistake Report, Admin Inbox & Firebase Modules.
   ========================================================================== */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAxXN0CfcmsukceycEANaniKFr3U3zqyL8",
  authDomain: "kunju-fiqh.firebaseapp.com",
  projectId: "kunju-fiqh",
  storageBucket: "kunju-fiqh.firebasestorage.app",
  messagingSenderId: "738804772794",
  appId: "1:738804772794:web:d00e620cd7d4f615e8b783"
};
const APP_ID = "kunju-fiqh-app";

// ============================================================================
// 1. DARK / LIGHT THEME
// ============================================================================
function isEn() {
  try { return localStorage.getItem('elf_lang') === 'en'; } catch (e) { return false; }
}

function setTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  const btn = document.getElementById('theme-btn');
  if (btn) {
    btn.textContent = isEn()
      ? (dark ? '☀️ Light' : '🌙 Dark')
      : (dark ? '☀️ ലൈറ്റ്' : '🌙 ഡാർക്ക്');
  }
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('elf_theme'); } catch (e) {}
  setTheme(saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches);
}

function toggleTheme() {
  const dark = !document.documentElement.classList.contains('dark');
  setTheme(dark);
  try { localStorage.setItem('elf_theme', dark ? 'dark' : 'light'); } catch (e) {}
}

// ============================================================================
// 2. PROFILE, 3 AGE LEVELS (<9, 9–15, 15+) & MASCOT SVGS
// ============================================================================
const PROFILE_KEY = 'kf_child_profile_v2';
let profile = {
  name: '',
  mascot: 'cat',        // 'cat' | 'boy' | 'girl'
  age: null,            // exact age in years (optional)
  ageConfirmed: false,  // true once user confirms age or tier
  ageLevel: 'little',   // 'little' (<9) | 'big' (9-15 or 15+)
  teen: false,          // true = 15+ (Level 3)
  stars: 0,
  completedLessons: [],
  readStories: [],
  badges: [],
  deedDoneDate: '',
  deedsDoneToday: { date: '', indices: [] },
  deedIndex: 0,
  muted: false,
  startedLearning: false,
  onboarded: false,
  uid: ''
};

try {
  const saved = localStorage.getItem(PROFILE_KEY);
  if (saved) profile = { ...profile, ...JSON.parse(saved) };
} catch (e) {}

function getUserTier() {
  if (profile.teen) return 3;               // 15+
  if (profile.ageLevel === 'big') return 2; // 9–15
  return 1;                                 // <9
}

function saveLocalProfile() {
  try { localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); } catch (e) {}
}

let cloudUploadProfile = null;
function saveProfile() {
  saveLocalProfile();
  if (typeof cloudUploadProfile === 'function') cloudUploadProfile();
}

function getMascotSVG(type, sizeClass = 'w-full h-full') {
  if (type === 'cat') {
    return `<svg viewBox="0 0 120 120" class="${sizeClass}" fill="none">
      <circle cx="60" cy="62" r="46" fill="#FFF7ED" stroke="#FDBA74" stroke-width="3"/>
      <path d="M28 52 L22 22 L48 36 Z" fill="#FDBA74" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M92 52 L98 22 L72 36 Z" fill="#FDBA74" stroke="#1E293B" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="60" cy="64" r="32" fill="#FED7AA" stroke="#1E293B" stroke-width="2.5"/>
      <ellipse cx="60" cy="74" rx="16" ry="12" fill="#FFFFFF"/>
      <circle cx="48" cy="58" r="4.5" fill="#1E293B"/><circle cx="49.5" cy="56.5" r="1.5" fill="#FFF"/>
      <circle cx="72" cy="58" r="4.5" fill="#1E293B"/><circle cx="73.5" cy="56.5" r="1.5" fill="#FFF"/>
      <polygon points="56,66 64,66 60,71" fill="#EF5A29"/>
      <path d="M52 74 Q60 80 68 74" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" fill="none"/>
      <path d="M22 66 H36 M22 72 H36 M84 66 H98 M84 72 H98" stroke="#9A3412" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`;
  }
  if (type === 'girl') {
    return `<svg viewBox="0 0 120 120" class="${sizeClass}" fill="none">
      <circle cx="60" cy="60" r="48" fill="#ECFDF5" stroke="#6EE7B7" stroke-width="3"/>
      <path d="M24 98 Q22 22 60 22 Q98 22 96 98 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
      <circle cx="60" cy="60" r="24" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
      <circle cx="52" cy="58" r="3.5" fill="#1E293B"/><circle cx="68" cy="58" r="3.5" fill="#1E293B"/>
      <path d="M53 69 Q60 75 67 69" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 120 120" class="${sizeClass}" fill="none">
    <circle cx="60" cy="60" r="48" fill="#EFF6FF" stroke="#93C5FD" stroke-width="3"/>
    <path d="M34 98 L40 76 H80 L86 98 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
    <circle cx="60" cy="58" r="24" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
    <path d="M36 50 Q38 24 60 24 Q82 24 84 50 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.5"/>
    <circle cx="52" cy="58" r="3.5" fill="#1E293B"/><circle cx="68" cy="58" r="3.5" fill="#1E293B"/>
    <path d="M53 69 Q60 75 67 69" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" fill="none"/>
  </svg>`;
}

const mascotNames = { cat: 'മിന്നു പൂച്ച', boy: 'അഹ്മദ്', girl: 'ആയിഷ' };
let modalMascot = profile.mascot;
let modalAge = profile.ageLevel;
let modalTeen = Boolean(profile.teen);
let modalAgeValue = Number(profile.age) > 0 ? Number(profile.age) : null;
let modalAgeConfirmed = Boolean(profile.ageConfirmed || profile.onboarded);
let profileRequireAge = false;

function ageToTierChoice(ageNum) {
  if (ageNum < 9) return 'little';
  if (ageNum <= 15) return 'big';
  return 'teen';
}

function tierChoiceLabel(choice) {
  if (choice === 'little') return '→ തലം 1: 9 വയസ്സിന് താഴെയുള്ളവർക്കുള്ള ലളിതമായ പഠനരീതി';
  if (choice === 'big') return '→ തലം 2: 9–15 വയസ്സുകാർക്കുള്ള പഠനരീതി & സിലബസ്';
  return '→ തലം 3: 15 വയസ്സിന് മുകളിലുള്ളവർക്കുള്ള സമ്പൂർണ്ണ ശാഫിഈ സിലബസ്';
}

function openProfileModal(opts = {}) {
  profileRequireAge = Boolean(opts && opts.requireAge);
  modalMascot = profile.mascot;
  modalAge = profile.ageLevel;
  modalTeen = Boolean(profile.teen);
  modalAgeValue = Number(profile.age) > 0 ? Number(profile.age) : null;
  modalAgeConfirmed = profileRequireAge ? Boolean(profile.ageConfirmed) : true;

  const titleEl = document.getElementById('profile-modal-title');
  if (titleEl) {
    titleEl.textContent = profileRequireAge
      ? '🎂 സ്വാഗതം! ആദ്യം നിങ്ങളുടെ വയസ്സ് പറയൂ'
      : '🌟 സ്വാഗതം! പ്രൊഫൈൽ ക്രമീകരിക്കൂ';
  }
  const closeBtn = document.getElementById('profile-close-btn');
  if (closeBtn) closeBtn.classList.toggle('hidden', profileRequireAge && !modalAgeConfirmed);

  const ageInput = document.getElementById('profile-age-input');
  if (ageInput) ageInput.value = modalAgeValue || '';
  document.getElementById('profile-name-input').value = profile.name || '';
  renderProfileModalChoices();
  openModal('modal-profile');
  if (profileRequireAge && ageInput) setTimeout(() => ageInput.focus(), 100);
}

function renderProfileModalChoices() {
  const cls = on => 'p-3 rounded-2xl border-2 text-xs font-bold transition ' +
    (on ? 'border-emerald-500 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-white text-slate-600');

  const showSelection = !profileRequireAge || modalAgeConfirmed;
  document.getElementById('m-age-little').className = cls(showSelection && !modalTeen && modalAge === 'little');
  document.getElementById('m-age-big').className = cls(showSelection && !modalTeen && modalAge === 'big');
  document.getElementById('m-age-teen').className = 'col-span-2 ' + cls(showSelection && modalTeen);

  const preview = document.getElementById('m-age-preview');
  if (preview) {
    const choice = modalTeen ? 'teen' : modalAge;
    preview.textContent = showSelection
      ? `${modalAgeValue ? `${modalAgeValue} വയസ്സ് ` : ''}${tierChoiceLabel(choice)}`
      : 'വയസ്സ് ടൈപ്പ് ചെയ്യുകയോ താഴെ നിന്ന് പ്രായവിഭാഗം തിരഞ്ഞെടുക്കുകയോ ചെയ്യൂ.';
  }
}

function onModalAgeNumberInput(raw) {
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n) || n < 3 || n > 120) {
    modalAgeValue = null;
    if (profileRequireAge && !raw) modalAgeConfirmed = false;
    renderProfileModalChoices();
    return;
  }
  modalAgeValue = n;
  selectModalAge(ageToTierChoice(n), true);
}

function selectModalAge(a, fromNumber = false) {
  if (a === 'teen') {
    modalTeen = true;
    modalAge = 'big';
  } else {
    modalTeen = false;
    modalAge = a;
  }
  if (!fromNumber) {
    if (modalAgeValue && ageToTierChoice(modalAgeValue) !== a) {
      modalAgeValue = null;
      const ageInput = document.getElementById('profile-age-input');
      if (ageInput) ageInput.value = '';
    }
  }
  modalAgeConfirmed = true;
  renderProfileModalChoices();
}

function saveProfileModal() {
  const rawAge = (document.getElementById('profile-age-input')?.value || '').trim();
  if (rawAge) {
    const parsed = parseInt(rawAge, 10);
    if (!Number.isFinite(parsed) || parsed < 3 || parsed > 120) {
      return showToast('3 മുതൽ 120 വരെയുള്ള ശരിയായ വയസ്സ് നൽകുക.');
    }
    modalAgeValue = parsed;
    const mapped = ageToTierChoice(parsed);
    modalTeen = mapped === 'teen';
    modalAge = mapped === 'little' ? 'little' : 'big';
    modalAgeConfirmed = true;
  }
  if (profileRequireAge && !modalAgeConfirmed) {
    return showToast('ആദ്യം നിങ്ങളുടെ വയസ്സ് നൽകുകയോ പ്രായവിഭാഗം തിരഞ്ഞെടുക്കുകയോ ചെയ്യൂ! 🎂');
  }

  profile.name = document.getElementById('profile-name-input').value.trim();
  profile.mascot = modalMascot;
  profile.age = modalAgeValue;
  profile.ageConfirmed = true;
  profile.ageLevel = modalAge;
  profile.teen = modalTeen;
  profile.onboarded = true;
  profileRequireAge = false;
  saveProfile();
  closeModal('modal-profile');
  applyProfileUI();
  restartQuiz();
  if (typeof renderMedia === 'function') {
    renderMedia('wudu');
    renderMedia('salah');
  }
  if (profile.ageLevel === 'little' && activeTab === 'advanced') switchTab('home');
  playChime('cheer');
  showToast(`സ്വാഗതം ${profile.name || 'കൂട്ടുകാരാ'}! 🌟`);
}

function setAgeLevel(lvl) {
  profile.ageLevel = lvl;
  profile.teen = false;
  profile.ageConfirmed = true;
  if (profile.age && ageToTierChoice(profile.age) !== lvl) profile.age = null;
  saveProfile();
  applyProfileUI();
  if (lvl === 'little' && activeTab === 'advanced') switchTab('home');
  restartQuiz();
}

function escHeroText(str) {
  return String(str || '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function formatHeroNameHtml(rawName) {
  const words = String(rawName || 'കൂട്ടുകാരൻ').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return 'കൂട്ടുകാരൻ';
  return escHeroText(words.join(' '));
}

function applyProfileUI() {
  const en = isEn();
  const tier = getUserTier();
  const displayName = profile.name || (en ? 'Friend' : 'കൂട്ടുകാരൻ');
  const tierLabels = {
    1: '🐣 തലം 1: 9 വയസ്സിന് താഴെ',
    2: '📚 തലം 2: 9–15 വയസ്സ്',
    3: '🎓 തലം 3: 15 വയസ്സിന് മുകളിൽ (സമ്പൂർണ്ണ സിലബസ്)'
  };
  const ageSuffix = Number(profile.age) > 0 ? ` • ${profile.age} വയസ്സ്` : '';

  document.body.classList.toggle('elf-teen', tier === 3);
  document.body.classList.toggle('elf-little', tier === 1);

  const headerName = document.getElementById('header-child-name');
  if (headerName) headerName.textContent = displayName;
  const headerStars = document.getElementById('header-stars');
  if (headerStars) headerStars.textContent = profile.stars;
  const headerMascot = document.getElementById('header-mascot-mini');
  if (headerMascot) headerMascot.innerHTML = getMascotSVG(profile.mascot, 'w-6 h-6');
  const homeMascot = document.getElementById('home-mascot-svg');
  if (homeMascot) homeMascot.innerHTML = getMascotSVG(profile.mascot);
  const homeLevelBadge = document.getElementById('home-level-badge');
  if (homeLevelBadge) homeLevelBadge.textContent = tierLabels[tier] + ageSuffix;
  const certName = document.getElementById('cert-name-display');
  if (certName) certName.textContent = profile.name || (en ? 'Dear Friend' : 'പ്രിയ കൂട്ടുകാരൻ');
  const certMascot = document.getElementById('cert-mascot-svg');
  if (certMascot) certMascot.innerHTML = getMascotSVG(profile.mascot);

  const greetPill = document.getElementById('home-greeting-text');
  if (greetPill) greetPill.textContent = en ? 'Assalamu Alaikum' : 'അസ്സലാമു അലൈകും';
  const heroNameEl = document.getElementById('home-hero-name');
  if (heroNameEl) heroNameEl.innerHTML = formatHeroNameHtml(displayName);
  const greetSub = document.getElementById('home-greeting-sub');
  if (greetSub) {
    greetSub.innerHTML = en
      ? "Learn Shafi'i Fiqh,<br />Ask Your Questions"
      : 'ശാഫിഈ ഫിഖ്ഹ് പഠിക്കാം,<br />സംശയങ്ങൾ ചോദിക്കാം';
  }

  document.getElementById('mute-btn').textContent = profile.muted
    ? (en ? '🔇 Muted' : '🔇 നിശബ്ദം')
    : (en ? '🔊 Sound' : '🔊 ശബ്ദം');
  const gMute = document.getElementById('games-mute-btn');
  if (gMute) {
    gMute.textContent = profile.muted
      ? (en ? '🔇 Muted' : '🔇 നിശബ്ദം')
      : (en ? '🔊 Sound' : '🔊 ശബ്ദം');
  }
  if (typeof renderGameDifficultyPills === 'function') renderGameDifficultyPills();
  document.querySelectorAll('.big-only').forEach(el => el.classList.toggle('hidden', tier === 1));

  const mLvl = document.getElementById('masala-level-label');
  if (mLvl) mLvl.textContent = tierLabels[tier];

  renderNav();
  renderLearningMapAndGarden();
  renderDailyDeed();
  updateCompletionButtons();
  renderStories();
  renderSyllabus();
  renderAgeMasalas();
}

// ============================================================================
// 3. SOUND ENGINE (Web Audio Chimes + Ustad Audio + Malayalam TTS)
// ============================================================================
let audioCtx = null;
let activeAudioEl = null;
let repeatTimer = null;

function toggleGlobalMute() {
  profile.muted = !profile.muted;
  saveProfile();
  if (profile.muted) stopAllAudio();
  applyProfileUI();
}

function stopAllAudio() {
  if (activeAudioEl) { activeAudioEl.pause(); activeAudioEl = null; }
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  clearTimeout(repeatTimer);
  document.getElementById('repeat-banner').classList.add('hidden');
}

function playChime(type = 'success') {
  if (profile.muted) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const notes = type === 'cheer' ? [523.25, 659.25, 783.99, 1046.5] : type === 'hint' ? [330, 293.66] : [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.11);
      gain.gain.setValueAtTime(0.08, now + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.25);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.11);
      osc.stop(now + i * 0.11 + 0.26);
    });
  } catch (e) {}
}

function readMalayalam(text) {
  if (profile.muted) return showToast('ശബ്ദം ഓൺ ചെയ്യൂ 🔊');
  stopAllAudio();
  if (!('speechSynthesis' in window)) return showToast('ഈ ബ്രൗസറിൽ വായിച്ചുതരാൻ സൗകര്യമില്ല.');
  const u = new SpeechSynthesisUtterance(String(text).replace(/<[^>]*>/g, ''));
  u.lang = 'ml-IN';
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
}

const audioCatalog = {
  dua_wudu_after: { label: 'വുളൂഇന് ശേഷമുള്ള ദുആ', ar: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ، اللَّهُمَّ اجْعَلْنِي مِنَ التَّوَّابِينَ وَاجْعَلْنِي مِنَ الْمُتَطَهِّرِينَ' },
  dua_toilet_in:  { label: 'ശൗചാലയത്തിൽ കടക്കുമ്പോൾ', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْخُبُثِ وَالْخَبَائِثِ' },
  dua_toilet_out: { label: 'ശൗചാലയത്തിൽ നിന്ന് ഇറങ്ങുമ്പോൾ', ar: 'غُفْرَانَكَ، الْحَمْدُ لِلَّهِ الَّذِي أَذْهَبَ عَنِّي الْأَذَى وَعَافَانِي' },
  dua_adhan:      { label: 'ബാങ്കിന് ശേഷമുള്ള ദുആ', ar: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ وَالصَّلَاةِ الْقَائِمَةِ آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ' },
  dhikr_takbir:   { label: 'തക്ബീറത്തുൽ ഇഹ്റാം', ar: 'اللَّهُ أَكْبَرُ' },
  dhikr_fatihah:  { label: 'സൂറത്തുൽ ഫാതിഹ (തുടക്കം)', ar: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ، الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ' },
  dhikr_ruku:     { label: 'റുകൂഇലെ തസ്ബീഹ്', ar: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ' },
  dhikr_itidal:   { label: 'ഇഅ്തിദാൽ ദിക്ർ', ar: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ، رَبَّنَا لَكَ الْحَمْدُ' },
  dhikr_sujood:   { label: 'സുജൂദിലെ തസ്ബീഹ്', ar: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ' },
  dhikr_jalsa:    { label: 'ജൽസയിലെ ദുആ', ar: 'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي' },
  dhikr_tashahhud:{ label: 'അത്തഹിയ്യാത്തും സ്വലാത്തും', ar: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ، اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ' },
  dhikr_salam:    { label: 'സലാം വീട്ടൽ', ar: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ' }
};

let ustadAudioUrls = {};
let ustadAudioVerified = {};
const localAudioBlobs = {};
const staticAudioAvailable = {};

function getStaticAudioPath(key) {
  return `audio/${key}.mp3`;
}

async function probeStaticAudios() {
  if (typeof fetch !== 'function') return;
  let changed = false;
  await Promise.all(Object.keys(audioCatalog).map(async (key) => {
    try {
      const res = await fetch(getStaticAudioPath(key), { method: 'HEAD' });
      const exists = Boolean(res && res.ok);
      if (Boolean(staticAudioAvailable[key]) !== exists) {
        staticAudioAvailable[key] = exists;
        changed = true;
      }
    } catch (e) {
      // Ignore network/file:// probe errors; playDua still attempts playback on demand.
    }
  }));
  if (changed) {
    hydrateAudioWidgets();
    const mgrModal = document.getElementById('modal-manager');
    if (mgrModal && !mgrModal.classList.contains('hidden') && mgrKind === 'audio') {
      renderManagerList();
    }
  }
}

function buildAudioWidgetHTML(key) {
  const hasRec = Boolean(localAudioBlobs[key] || ustadAudioUrls[key] || staticAudioAvailable[key]);
  const verified = Boolean(ustadAudioVerified[key]);
  const statusBadge = verified
    ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">✅ ഉസ്താദ് പരിശോധിച്ചത്</span>'
    : (hasRec
      ? '<span class="text-[10px] px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 font-bold">🎙️ റെക്കോർഡ് ചെയ്ത ഓഡിയോ</span>'
      : '<span class="text-[10px] text-slate-400 font-semibold">💡 ഉസ്താദ് പരിശോധിച്ച ഓഡിയോ ചേർക്കാം</span>');
  return `
    <div class="flex flex-wrap items-center gap-1.5 pt-1">
      <button onclick="playDua('${key}', 'normal')" class="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition">▶️ കേൾക്കാം</button>
      <button onclick="playDua('${key}', 'slow')" class="px-2.5 py-1 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition">🐢 പതുക്കെ</button>
      <button onclick="playDua('${key}', 'repeat')" class="px-2.5 py-1 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs transition">🗣️ കൂടെ ചൊല്ലാം</button>
      ${statusBadge}
    </div>`;
}

function hydrateAudioWidgets() {
  document.querySelectorAll('.audio-widget-slot').forEach(el => {
    el.innerHTML = buildAudioWidgetHTML(el.dataset.audioKey);
  });
}

function speakArabicFallback() {
  showToast('ഈ ഓഡിയോ ഇതുവരെ ചേർത്തിട്ടില്ല');
}

function playDua(key, mode) {
  if (profile.muted) return showToast('ശബ്ദം ഓൺ ചെയ്യൂ 🔊');
  stopAllAudio();
  const recUrl = localAudioBlobs[key] || ustadAudioUrls[key] || getStaticAudioPath(key);
  const rate = mode === 'normal' ? 1.0 : 0.72;

  const onDone = () => {
    if (mode === 'repeat') {
      playChime('success');
      const b = document.getElementById('repeat-banner');
      document.getElementById('repeat-banner-title').textContent = `ഇനി ${profile.name || 'നിന്റെ'} ഊഴം!`;
      b.classList.remove('hidden');
      repeatTimer = setTimeout(() => {
        b.classList.add('hidden');
        playChime('cheer');
      }, 3500);
    }
  };

  if (recUrl) {
    let failed = false;
    const handleFail = () => {
      if (!failed) {
        failed = true;
        speakArabicFallback();
      }
    };
    activeAudioEl = new Audio(recUrl);
    activeAudioEl.playbackRate = rate;
    activeAudioEl.onended = onDone;
    activeAudioEl.onerror = handleFail;
    activeAudioEl.play().catch(handleFail);
  } else {
    speakArabicFallback();
  }
}

// ============================================================================
// 4. ROAD MAP, SEQUENTIAL LESSON LOCKING, MOSQUE GARDEN & 3-QUESTION CHECK
// ============================================================================
const dailyDeeds = [
  // Existing 6 starter deeds
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'ഉമ്മയെയും ഉപ്പയെയും കണ്ട് സലാം പറയുക', d: 'ഇന്ന് ഉമ്മയെയും ഉപ്പയെയും കണ്ട് ചിരിച്ചുകൊണ്ട് "അസ്സലാമു അലൈകും" പറയുക.' },
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'ബിസ്‌മി ചൊല്ലി വലതുകൈ കൊണ്ട് ഭക്ഷണം കഴിക്കുക', d: 'ഭക്ഷണം കഴിക്കുന്നതിന് മുമ്പ് "ബിസ്‌മില്ലാഹ്" പറയുകയും വലതുകൈ കൊണ്ട് കഴിക്കുകയും ചെയ്യുക.' },
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'വെള്ളം പാഴാക്കാതെ വുളൂഅ് ചെയ്യുക', d: 'വെള്ളം പാഴാക്കാതെ വളരെ ശ്രദ്ധയോടെ വുളൂഅ് ചെയ്യുക.' },
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'മറ്റൊരാൾക്ക് ഒരു ചെറിയ സഹായം ചെയ്യുക', d: 'ഇന്ന് ഒരു സുഹൃത്തിനോ സഹോദരനോ ഒരു ചെറിയ സഹായം ചെയ്തു കൊടുക്കുക.' },
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'മാതാപിതാക്കൾക്ക് വേണ്ടി ദുആ ചെയ്യുക', d: 'നിസ്കാരം കഴിഞ്ഞാൽ മാതാപിതാക്കൾക്ക് വേണ്ടി "റബ്ബിർഹംഹുമാ" എന്ന് ദുആ ചെയ്യുക.' },
  { cat: 'നിത്യജീവിത നന്മകൾ', t: 'വലതുകാൽ വെച്ച് സലാം പറഞ്ഞ് പ്രവേശിക്കുക', d: 'പള്ളിയിലേക്കോ വീട്ടിലേക്കോ കടക്കുമ്പോൾ വലതുകാൽ വെച്ച് സലാം പറയുക.' },

  // PDF: ഇന്നത്തെ ഒരു നന്മ — 100 സൽകർമ്മങ്ങൾ (7 മേഖലകൾ)
  // 1. ശുദ്ധീകരണവും വൃത്തിയും (1–18)
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇന് മുമ്പ് ബിസ്മി ചൊല്ലുക', d: "വുളൂഅ് തുടങ്ങുമ്പോൾ 'ബിസ്മില്ലാഹി റഹ്മാനിർറഹീം' ചൊല്ലുക. ആദ്യം മറന്നാൽ ഇടയ്ക്ക് വെച്ച് 'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു' എന്ന് ചൊല്ലുക." },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇന് മുമ്പ് കൈപ്പത്തികൾ കഴുകുക', d: 'പാത്രത്തിലെ വെള്ളത്തിൽ കൈ മുക്കുന്നതിന് മുമ്പ് രണ്ട് കൈപ്പത്തികളും മണികെട്ട് വരെ മൂന്ന് തവണ കഴുകുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇന്റെ തുടക്കത്തിൽ അഊദുവും കലിമയും ചൊല്ലുക', d: "ബിസ്മിക്ക് മുമ്പ് അഊദുവും, ബിസ്മിക്ക് ശേഷം ശഹാദത്ത് കലിമയും, 'അൽഹംദുലില്ലാഹില്ലദീ ജഅലൽ മാഅ ത്വഹൂറൻ' എന്നും ചൊല്ലുക." },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'എല്ലാ വുളൂഇനും നമസ്കാരത്തിനും മുമ്പ് മിസ്‌വാക്ക് ചെയ്യുക', d: 'മിസ്‌വാക്കോട് കൂടി നിർവഹിക്കുന്ന രണ്ട് റക്അത്ത് നമസ്കാരം മിസ്‌വാക്കില്ലാത്ത 70 റക്അത്തിനേക്കാൾ ശ്രേഷ്ഠമാണ്.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'ഖുർആൻ പാരായണത്തിനും ഉറക്കമുണരുമ്പോഴും പല്ല് വൃത്തിയാക്കുക', d: 'ഖുർആൻ ഓതുമ്പോഴും ഹദീസ് പഠിക്കുമ്പോഴും പള്ളിയിലും വീട്ടിലും പ്രവേശിക്കുമ്പോഴും ഉറക്കമുണരുമ്പോഴും മിസ്‌വാക്ക് ചെയ്യുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇൽ അവയവങ്ങൾ മൂന്ന് തവണ വീതം കഴുകുക', d: 'കഴുകേണ്ടതും തടവേണ്ടതുമായ എല്ലാ അവയവങ്ങളും മൂന്ന് പ്രാവശ്യം വീതം പൂർണ്ണമായി ശുദ്ധീകരിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'അവയവങ്ങൾ തടവുകയും വിരലുകൾക്കിടയിൽ വിരലോടിക്കുകയും ചെയ്യുക', d: 'വെള്ളം ഒഴിച്ച ശേഷം കൈകൊണ്ട് അവയവങ്ങൾ തിരുമ്മി കഴുകുകയും (ദൽക്), കൈ-കാൽ വിരലുകൾക്കിടയിൽ വിരലോടിക്കുകയും (തഖ്‌ലീൽ) ചെയ്യുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'ഖിബ്ലയ്ക്ക് അഭിമുഖമായി വുളൂഅ് ചെയ്യുക', d: 'വുളൂഇന്റെ തുടക്കം മുതൽ അവസാനം വരെ ഖിബ്ലയ്ക്ക് നേരെ തിരിഞ്ഞ് വുളൂഅ് നിർവഹിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇനിടയിൽ അനാവശ്യ സംസാരം ഒഴിവാക്കുക', d: 'അത്യാവശ്യമില്ലാതെ സംസാരിക്കാതെ ശ്രദ്ധയോടെയും ഭക്തിയോടെയും വുളൂഅ് പൂർത്തിയാക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇൽ വെള്ളം അമിതമായി പാഴാക്കാതിരിക്കുക', d: 'ആവശ്യത്തിന് മാത്രം വെള്ളം ഉപയോഗിച്ച് ദുർവ്യയം (ഇസ്റാഫ്) ഒഴിവാക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇന് ശേഷം സ്വർഗ്ഗകവാടങ്ങൾ തുറക്കുന്ന ദിക്ർ ചൊല്ലുക', d: "ഖിബ്ലയ്ക്ക് തിരിഞ്ഞ് ശഹാദത്ത് കലിമയും 'അല്ലാഹുമ്മജ്അൽനീ മിനത്തവ്വാബീൻ...' എന്നും ചൊല്ലി സ്വലാത്തും സൂറത്തുൽ ഖദ്ർ മൂന്ന് തവണയും ഓതുക." },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇന് ശേഷം രണ്ട് റക്അത്ത് സുന്നത്ത് നമസ്കരിക്കുക', d: 'വുളൂഅ് കഴിഞ്ഞ ഉടനെ താമസിയാതെ രണ്ട് റക്അത്ത് സുന്നത്ത് (ശുക്റുൽ വുളൂഅ്) നമസ്കരിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'വുളൂഇൽ ബാക്കി വന്ന വെള്ളത്തിൽ നിന്ന് അല്പം കുടിക്കുക', d: 'ശുദ്ധമായ വെള്ളം കൊണ്ട് വുളൂഅ് ചെയ്ത ശേഷം അതിൽ ബാക്കിയുള്ളതിൽ നിന്ന് അല്പം കുടിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'നല്ല കാര്യങ്ങളെല്ലാം വലത് ഭാഗം കൊണ്ട് തുടങ്ങുക', d: 'വുളൂഅ്, സുറുമയിടൽ, വസ്ത്രവും ചെരിപ്പും ധരിക്കൽ, നഖം വെട്ടൽ, കൊടുക്കൽ, വാങ്ങൽ എന്നിവയിലെല്ലാം വലത് ഭാഗം മുന്തിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'ശുചീകരണത്തിൽ ഇടത് കൈയും ഇടത് കാലും ഉപയോഗിക്കുക', d: 'ഇസ്തിൻജാഅ് (ശൗചം), മൂക്ക് ചീറ്റൽ, വസ്ത്രവും ചെരിപ്പും അഴിക്കൽ എന്നിവയിൽ ഇടതുവശം മുന്തിക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'കണ്ണിന്റെ കോണുകളിലെ അഴുക്ക് ശ്രദ്ധിച്ച് വൃത്തിയാക്കുക', d: 'വുളൂഇൽ കണ്ണിന്റെ ഇരു മൂലകളിലും അഴുക്കില്ലെന്ന് ഉറപ്പുവരുത്തി വിരലുകൾ കൊണ്ട് വൃത്തിയാക്കുക.' },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'ശുചിമുറിയിൽ കയറുമ്പോഴും ഇറങ്ങുമ്പോഴും പ്രാർത്ഥിക്കുക', d: "ഇടതുകാൽ വെച്ച് കയറുമ്പോൾ 'അല്ലാഹുമ്മ ഇന്നീ അഊദു ബിക മിനൽ ഖുബ്സി വൽ ഖബാഇസ്' എന്നും ഇറങ്ങുമ്പോൾ 'ഗുഫ്റാനക...' എന്നും ചൊല്ലുക." },
  { cat: '1. ശുദ്ധീകരണവും വൃത്തിയും', t: 'ഉറങ്ങുന്നതിന് മുമ്പും ഭക്ഷണത്തിന് മുമ്പും ശുദ്ധി വരുത്തുക', d: 'വലിയ അശുദ്ധിയുള്ളവർ ഉറങ്ങുന്നതിനോ ഭക്ഷണം കഴിക്കുന്നതിനോ മുമ്പ് ഗുഹ്യസ്ഥാനം കഴുകി വുളൂഅ് ചെയ്യുക.' },

  // 2. നമസ്കാരവും പള്ളി മര്യാദകളും (19–38)
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'പള്ളിയിൽ വലതുകാൽ വെച്ച് പ്രവേശിക്കുക', d: 'പള്ളിയിൽ പ്രവേശിക്കുമ്പോൾ വലതുകാലും പുറത്തിറങ്ങുമ്പോൾ ഇടതുകാലും മുന്തിക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ബാങ്കിനും ഇഖാമത്തിനും മറുപടി നൽകുക', d: "മുഅദ്ദിൻ ചൊല്ലുന്നത് ഏറ്റുചൊല്ലുക; 'ഹയ്യ അലസ്സ്വലാഹ്', 'ഹയ്യ അലൽ ഫലാഹ്' എന്നിടത്ത് 'ലാ ഹൗല വലാ ഖുവ്വത്ത ഇല്ലാ ബില്ലാഹ്' ചൊല്ലുക." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ബാങ്കിന് ശേഷം സ്വലാത്തും പ്രാർത്ഥനയും നടത്തുക', d: "ബാങ്കും ഇഖാമത്തും കഴിഞ്ഞാൽ സ്വലാത്ത് ചൊല്ലി 'അല്ലാഹുമ്മ റബ്ബ ഹാദിഹിദ്ദഅ്വത്തിത്താമ്മ...' എന്ന് ദുആ ചെയ്യുക." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ബാങ്കിനും ഇഖാമത്തിനും ഇടയിൽ ആയത്തുൽ കുർസി ഓതുക', d: 'ബാങ്കിനും ഇഖാമത്തിനും ഇടയിലുള്ള സമയത്ത് ആയത്തുൽ കുർസി പാരായണം ചെയ്യുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാര സമയം ആയാലുടൻ നമസ്കരിക്കുക', d: 'കൃത്യസമയത്തിന്റെ തുടക്കത്തിൽ തന്നെ നമസ്കാരം നിർവഹിക്കുന്നത് കർമ്മങ്ങളിൽ ഏറ്റവും ശ്രേഷ്ഠമാണ്.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ഉന്മേഷത്തോടും മനസ്സമാധാനത്തോടും നമസ്കരിക്കുക', d: 'അലസതയും മനസ്സിനെ അലട്ടുന്ന ചിന്തകളും ഒഴിവാക്കി സജീവമായി നമസ്കാരത്തിൽ പ്രവേശിക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാരത്തിൽ ഖുശൂഅ് (ഭക്തിയും ഏകാഗ്രതയും) പാലിക്കുക', d: 'അല്ലാഹുവിന്റെ മുന്നിലാണെന്ന ബോധത്തോടെ ഖുർആനും ദിക്റുകളും അർത്ഥം ചിന്തിച്ച് ഓതുക; അനാവശ്യ ചലനങ്ങൾ ഒഴിവാക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാരത്തിൽ സുജൂദിന്റെ സ്ഥാനത്തേക്ക് മാത്രം നോക്കുക', d: 'മുകളിലേക്കോ ചുറ്റുപാടുകളിലേക്കോ നോക്കാതെ സുജൂദ് ചെയ്യുന്ന സ്ഥലത്തേക്ക് ദൃഷ്ടി പതിപ്പിക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാരത്തിന് മുന്നിൽ സുത്റ (മറ) വെക്കുക', d: 'ഭിത്തി, തൂൺ, വടി അല്ലെങ്കിൽ മുസല്ല എന്നിവയ്ക്ക് അഭിമുഖമായി നമസ്കരിച്ച് മുന്നിലൂടെ നടക്കുന്നത് തടയുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാരത്തിൽ തുമ്മിയാൽ മനസ്സിൽ അൽഹംദുലില്ലാഹ് ചൊല്ലുക', d: "നമസ്കാരത്തിനിടയിൽ താൻ തുമ്മിയാൽ പതുക്കെ 'അൽഹംദുലില്ലാഹ്' ചൊല്ലുക; മറ്റൊരാൾ തുമ്മിയാൽ മറുപടി പറയരുത്." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ഇമാമിനെ മര്യാദയോടെ ഉണർത്തുക', d: "ഇമാമിന് മറവി സംഭവിച്ചാൽ പുരുഷൻ 'സുബ്ഹാനല്ലാഹ്' എന്നും സ്ത്രീ വലതു കൈതലം ഇടതു കൈയുടെ പുറത്തടിച്ചും (തസ്ഫീഖ്) ഉണർത്തുക." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'സുന്നത്ത് നമസ്കാരങ്ങൾ വീട്ടിൽ വെച്ച് നിർവഹിക്കുക', d: 'ജമാഅത്ത് സുന്നത്തില്ലാത്ത സുന്നത്ത് നമസ്കാരങ്ങൾ വീടിന് അനുഗ്രഹം ലഭിക്കാൻ വീട്ടിൽ വെച്ച് നിർവഹിക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'തഹിയ്യത്ത് നമസ്കരിക്കാൻ കഴിയാതിരുന്നാൽ ദിക്ർ ചൊല്ലുക', d: "പള്ളിയിൽ കയറി തഹിയ്യത്ത് നമസ്കരിക്കാൻ സാധിക്കാത്തപ്പോൾ 'സുബ്ഹാനല്ലാഹി വൽഹംദുലില്ലാഹി...' എന്ന ദിക്ർ 4 തവണ ചൊല്ലുക." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'മഗ്രിബിന് ശേഷം അവ്വാബീൻ നമസ്കാരം നിർവഹിക്കുക', d: 'മഗ്രിബിന്റെ ദിക്റുകൾക്ക് ശേഷം മഗ്രിബിനും ഇശാഇനും ഇടയിൽ കുറഞ്ഞത് രണ്ട് റക്അത്തെങ്കിലും (20 വരെ) അവ്വാബീൻ നമസ്കരിക്കുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ആഴ്ചയിലോ മാസത്തിലോ ഒരിക്കലെങ്കിലും തസ്ബീഹ് നമസ്കരിക്കുക', d: 'വലിയ പ്രതിഫലമുള്ള 4 റക്അത്ത് തസ്ബീഹ് നമസ്കാരം ഇടയ്ക്കിടെ നിർവഹിക്കാൻ സമയം കണ്ടെത്തുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'നമസ്കാരത്തിന് ശേഷം പതുക്കെ ദിക്റും ദുആയും ചെയ്യുക', d: 'ഫർള് നമസ്കാരങ്ങൾക്ക് ശേഷം പ്രാർത്ഥനയ്ക്ക് ഉത്തരം ലഭിക്കാൻ സാധ്യതയുള്ളതിനാൽ മനസ്സറിഞ്ഞ് ദുആ ചെയ്യുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'പള്ളിയിൽ ജമാഅത്ത് നമസ്കാരത്തിൽ പങ്കെടുക്കുക', d: 'ഒറ്റയ്ക്ക് നമസ്കരിക്കുന്നതിനേക്കാൾ ഇരട്ടി പ്രതിഫലമുള്ള ജമാഅത്ത് നമസ്കാരത്തിന് (പ്രത്യേകിച്ച് സുബ്ഹിക്കും ഇശാഇനും) പ്രാധാന്യം നൽകുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'ജമാഅത്തിൽ അണികൾ (സ്വഫുകൾ) നേരെയാക്കുക', d: 'നമസ്കാരം തുടങ്ങുന്നതിന് മുമ്പ് സ്വഫുകൾ നേരെയാക്കുകയും വിടവുകൾ നികത്തുകയും ചെയ്യുക.' },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'പ്രാർത്ഥനകളിൽ മറ്റുള്ളവരെയും ഉൾപ്പെടുത്തുക', d: "ഖുനൂത്തിലും മറ്റ് ദുആകളിലും 'ഞങ്ങൾക്ക് പൊറുത്തുതരണമേ' എന്നിങ്ങനെ എല്ലാവർക്കും വേണ്ടി പ്രാർത്ഥിക്കുക." },
  { cat: '2. നമസ്കാരവും പള്ളി മര്യാദകളും', t: 'സഹോദരന്റെ വസ്ത്രത്തിലോ നമസ്കാരത്തിലോ തെറ്റ് കണ്ടാൽ തിരുത്തുക', d: 'മറ്റൊരാൾ നജസോടെയോ നിർബന്ധ കാര്യങ്ങൾ വിട്ടുകളഞ്ഞോ നമസ്കരിക്കുന്നത് കണ്ടാൽ സ്നേഹത്തോടെ അറിയിക്കുക.' },

  // 3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും (39–50)
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച പ്രഭാതത്തിന് ശേഷം ജുമുഅയ്ക്കായി കുളിക്കുക', d: 'ജുമുഅയ്ക്ക് പോകുന്നതിന് മുമ്പ് വൃത്തിയായി കുളിക്കുകയും മിസ്ക് പോലുള്ള സുഗന്ധം പൂശുകയും ചെയ്യുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'ജുമുഅയ്ക്ക് നേരത്തെ പള്ളിയിലെത്തുക', d: 'രാവിലെ തന്നെ ജുമുഅയ്ക്കായി പുറപ്പെടുകയും വാഹനം ഒഴിവാക്കി ശാന്തമായി നടന്നുപോകുകയും ചെയ്യുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച വൃത്തിയുള്ള വെള്ള വസ്ത്രം ധരിക്കുക', d: 'നഖം വെട്ടി, മീശ ചെറുതാക്കി, ശുചിത്വം പാലിച്ച് ഏറ്റവും നല്ല വെള്ള വസ്ത്രം ധരിച്ച് പള്ളിയിലേക്ക് പോകുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച രാവിലും പകലിലും സൂറത്തുൽ കഹ്ഫ് ഓതുക', d: 'വെള്ളിയാഴ്ച സുബ്ഹിക്ക് ശേഷം സൂറത്തുൽ കഹ്ഫ് പാരായണം ചെയ്യുന്നത് പതിവാക്കുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച നബി(സ)യുടെ മേൽ സ്വലാത്ത് വർദ്ധിപ്പിക്കുക', d: 'വെള്ളിയാഴ്ച രാത്രിയിലും പകലിലും നബി(സ)യുടെ മേൽ ധാരാളമായി സ്വലാത്ത് ചൊല്ലുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച ഉത്തരം ലഭിക്കുന്ന സമയം പ്രതീക്ഷിച്ച് ദുആ ചെയ്യുക', d: 'ഖതീബ് മിമ്പറിൽ ഇരിക്കുന്നത് മുതൽ നമസ്കാരം തീരുന്നത് വരെയുള്ള സമയത്ത് ദുആയും സ്വദഖയും വർദ്ധിപ്പിക്കുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'വെള്ളിയാഴ്ച സുബ്ഹിയിൽ സജ്ദ, ഇൻസാൻ സൂറത്തുകൾ ഓതുക', d: 'സുന്നത്തായ സജ്ദ, ഇൻസാൻ സൂറത്തുകൾ വെള്ളിയാഴ്ച സുബ്ഹി നമസ്കാരത്തിൽ പാരായണം ചെയ്യുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'പള്ളിയിലേക്ക് പോകുമ്പോഴും തിരിച്ചു വരുമ്പോഴും വഴി മാറ്റുക', d: 'ജുമുഅയ്ക്കും പെരുന്നാളിനും നീളമുള്ള വഴിയിലൂടെ പോയി ചെറിയ വഴിയിലൂടെ തിരിച്ചു വരുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'ഖുതുബ സമയത്ത് നിശബ്ദത പാലിക്കുക', d: 'ഇമാം ഖുതുബ നിർവഹിക്കുമ്പോൾ സംസാരിക്കാതെ ശ്രദ്ധയോടെ കേട്ടിരിക്കുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'പെരുന്നാൾ ദിനങ്ങളിൽ തക്ബീർ വർദ്ധിപ്പിക്കുക', d: 'പെരുന്നാൾ രാത്രിയിലും, അറഫാ സുബ്ഹി മുതൽ തശ്‌രീഖ് അസ്ർ വരെയുള്ള എല്ലാ നമസ്കാര ശേഷവും തക്ബീർ ചൊല്ലുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'പെരുന്നാൾ ദിനങ്ങളിലെ ഭക്ഷണ മര്യാദകൾ പാലിക്കുക', d: 'ചെറിയ പെരുന്നാളിന് നമസ്കാരത്തിന് മുമ്പ് ഭക്ഷണം കഴിക്കുകയും, ബലിപെരുന്നാളിന് അറുത്ത ശേഷം കഴിക്കാൻ വേണ്ടി ഭക്ഷണം പിന്തിക്കുകയും ചെയ്യുക.' },
  { cat: '3. വെള്ളിയാഴ്ചയും ആഘോഷദിനങ്ങളും', t: 'ഗ്രഹണ സമയത്ത് നമസ്കാരവും ദാനധർമ്മവും നടത്തുക', d: 'സൂര്യ-ചന്ദ്ര ഗ്രഹണങ്ങളിൽ കുളിച്ച് ഗ്രഹണ നമസ്കാരം നിർവഹിക്കുകയും പ്രാർത്ഥനയും സ്വദഖയും വർദ്ധിപ്പിക്കുകയും ചെയ്യുക.' },

  // 4. നോമ്പും ഖുർആനും ദിക്റുകളും (51–64)
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'എല്ലാ ദിവസവും അല്പമെങ്കിലും ഖുർആൻ പാരായണം ചെയ്യുക', d: 'തുടക്കത്തിൽ ബിസ്മി ചൊല്ലി അർത്ഥം ചിന്തിച്ചുകൊണ്ട് തജ്‌വീദോടെ ഖുർആൻ ഓതുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'അത്തഹിയ്യാത്തിൽ നബി(സ)യുടെ കുടുംബത്തിനും സ്വലാത്ത് ചൊല്ലുക', d: 'അവസാന അത്തഹിയ്യാത്തിൽ നബി(സ)യുടെയും കുടുംബത്തിന്റെയും മേൽ സ്വലാത്ത് ചൊല്ലുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'തിലാവത്ത് സുജൂദും ശുക്ർ സുജൂദും നിർവഹിക്കുക', d: 'സുജൂദിന്റെ ആയത്ത് ഓതുമ്പോൾ തിലാവത്ത് സുജൂദും, അനുഗ്രഹം ലഭിക്കുമ്പോൾ നന്ദിയായി ശുക്ർ സുജൂദും ചെയ്യുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'റമളാൻ കഴിഞ്ഞാൽ ശവ്വാൽ ആറ് നോമ്പ് നോൽക്കുക', d: 'ചെറിയ പെരുന്നാളിനോട് ചേർത്ത് തുടർച്ചയായി ആറ് ദിവസം ശവ്വാൽ നോമ്പ് അനുഷ്ഠിക്കുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'അറഫാ, ആശൂറാഅ്, താസൂആഅ് നോമ്പുകൾ അനുഷ്ഠിക്കുക', d: 'ദുൽഹിജ്ജ 9 (അറഫ), മുഹറം 9, 10, 11 എന്നീ പുണ്യ ദിനങ്ങളിൽ സുന്നത്ത് നോമ്പ് നോൽക്കുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'തിങ്കൾ, വ്യാഴം ദിവസങ്ങളിലും അയ്യാമുൽ ബീളിലും നോമ്പ് നോൽക്കുക', d: 'ആഴ്ചയിൽ തിങ്കളും വ്യാഴവും, എല്ലാ മാസത്തിലും 13, 14, 15 ദിവസങ്ങളിലും സുന്നത്ത് നോമ്പെടുക്കുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'മുഹറം, റജബ്, ദുൽഹിജ്ജ, ശഅ്ബാൻ മാസങ്ങളിൽ നോമ്പ് വർദ്ധിപ്പിക്കുക', d: 'റമളാനിന് ശേഷം നോമ്പിന് ഏറ്റവും ശ്രേഷ്ഠമായ മുഹറം മാസത്തിൽ കൂടുതൽ നോമ്പുകൾ നോൽക്കുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'സുന്നത്ത് നോമ്പിന് രാത്രി തന്നെ നിയ്യത്ത് വെക്കുക', d: 'ഉച്ചയ്ക്ക് മുമ്പ് നിയ്യത്ത് ചെയ്താൽ മതിയെങ്കിലും രാത്രി തന്നെ നിയ്യത്ത് ഉറപ്പിക്കുന്നത് ഏറ്റവും ഉത്തമമാണ്.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'പ്രാർത്ഥന ഹംദും സ്വലാത്തും കൊണ്ട് തുടങ്ങി ആമീൻ കൊണ്ട് അവസാനിപ്പിക്കുക', d: 'ദുആ ചൊല്ലുമ്പോൾ കൈകൾ ചുമലുകൾക്ക് നേരെ ഉയർത്തി പ്രാർത്ഥിച്ച ശേഷം മുഖത്ത് തടവുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: "മറ്റൊരാൾ ദുആ ചെയ്യുമ്പോൾ 'ആമീൻ' ചൊല്ലുക", d: 'ഇമാമോ മറ്റോ പ്രാർത്ഥിക്കുമ്പോൾ കേൾക്കുന്നവർ ആമീൻ ചൊല്ലി പ്രാർത്ഥനയിൽ പങ്കാളികളാകുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'ഖുർആൻ പഠിക്കാനും ദിക്ർ ചൊല്ലാനും വുളൂഅ് എടുക്കുക', d: 'മതവിജ്ഞാനം തേടുന്നതിനും എഴുതുന്നതിനും ഖുർആൻ പാരായണത്തിനും വുളൂഅ് എടുത്ത് ശുദ്ധിയോടെയിരിക്കുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'ഇസ്തിഗ്ഫാർ (പാപമോചനം തേടൽ) പതിവാക്കുക', d: "എല്ലാ സമയത്തും 'അസ്തഗ്ഫിറുല്ലാഹ വ അതൂബു ഇലൈഹി' എന്ന് ചൊല്ലി അല്ലാഹുവിനോട് മാപ്പ് തേടുക." },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'രാത്രിയുടെ അന്ത്യയാമത്തിൽ ഉണർന്ന് തഹജ്ജുദ് നമസ്കരിക്കുക', d: 'ദുആയ്ക്ക് ഉത്തരം ലഭിക്കുന്ന അത്താഴ സമയത്ത് ഉണർന്ന് നമസ്കരിക്കുകയും പ്രാർത്ഥിക്കുകയും ചെയ്യുക.' },
  { cat: '4. നോമ്പും ഖുർആനും ദിക്റുകളും', t: 'റമളാനിലെ അവസാന പത്തിൽ ഇഅ്തികാഫ് ഇരിക്കുക', d: 'പള്ളിയിൽ ഇഅ്തികാഫ് ഇരിക്കാൻ കഴിയുന്നവർ കുളിച്ച് ശുദ്ധിയായി ആരാധനകളിൽ മുഴുകുക.' },

  // 5. ഭക്ഷണം, പാനീയം, ഉറക്കം, നിത്യജീവിത മര്യാദകൾ (65–78)
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'ഭക്ഷണം കഴിക്കുന്നതിന് മുമ്പ് ബിസ്മി ചൊല്ലി വലതുകൈ കൊണ്ട് കഴിക്കുക', d: "തുടക്കത്തിൽ 'ബിസ്മില്ലാഹ്' ചൊല്ലുക; മറന്നാൽ 'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു' എന്ന് ചൊല്ലുക." },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'ഭക്ഷണത്തിന് ശേഷം പല്ലിനിടയിലെ അവശിഷ്ടങ്ങൾ നീക്കുക', d: 'ഭക്ഷണം കഴിച്ച ശേഷം പല്ലിനിടയിൽ കുടുങ്ങിയവ വൃത്തിയാക്കി (തഖ്‌ലീൽ) വായ കഴുകുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'ഉറങ്ങുന്നതിന് മുമ്പ് വുളൂഅ് എടുക്കുകയും പല്ല് തേക്കുകയും ചെയ്യുക', d: 'രാത്രി ഉറങ്ങാൻ കിടക്കുന്നതിന് മുമ്പ് വുളൂഅ് എടുത്ത് ശുദ്ധിയോടെയും മിസ്‌വാക്ക് ചെയ്തും കിടക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'നമസ്കാര സമയം ആയാൽ നമസ്കരിക്കാതെ ഉറങ്ങാതിരിക്കുക', d: 'ഒരു നമസ്കാരത്തിന്റെ സമയം പ്രവേശിച്ചാൽ അത് നിർവഹിക്കാതെ ഉറങ്ങാതിരിക്കാൻ ശ്രദ്ധിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'യാത്രകളിലും മറ്റും ശബ്ദം താഴ്ത്തി ദിക്ർ ചൊല്ലുക', d: 'അല്ലാഹു സമീപസ്ഥനും കേൾക്കുന്നവനുമായതിനാൽ ദിക്റുകളിൽ അമിതമായി ഒച്ചവെക്കാതിരിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: "വിത്ർ നമസ്കാരത്തിന് ശേഷം 'സുബ്ഹാനൽ മലികിൽ ഖുദ്ദൂസ്' ചൊല്ലുക", d: 'വിത്ർ കഴിഞ്ഞ് മൂന്ന് തവണ ഇത് ചൊല്ലുകയും (മൂന്നാം തവണ ശബ്ദം ഉയർത്തുക) ശേഷം പ്രാർത്ഥിക്കുകയും ചെയ്യുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'നല്ല കാര്യങ്ങൾ എഴുതുമ്പോഴും പഠിക്കുമ്പോഴും ബിസ്മി ചൊല്ലുക', d: 'പുസ്തക രചന, പഠനം തുടങ്ങിയ പ്രധാനപ്പെട്ട എല്ലാ നല്ല കാര്യങ്ങളും ബിസ്മി കൊണ്ട് തുടങ്ങുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'താടിയും നഖവും മുടിയും വൃത്തിയായി സൂക്ഷിക്കുക', d: 'വുളൂഇൽ ഇടതിങ്ങിയ താടി വിരലോടിച്ച് കഴുകുക; നഖവും മീശയും യഥാസമയം വെട്ടി വൃത്തിയാക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'മറ്റുള്ളവരുടെ സാധനങ്ങൾ അനുവാദമില്ലാതെ ഉപയോഗിക്കാതിരിക്കുക', d: 'മറ്റൊരാളുടെ മിസ്‌വാക്കോ മറ്റ് സ്വകാര്യ വസ്തുക്കളോ അവരുടെ സമ്മതമില്ലാതെ എടുക്കാതിരിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'പൊതുവഴിയും കെട്ടിനിൽക്കുന്ന വെള്ളവും മലിനമാക്കാതിരിക്കുക', d: 'വഴിയിലും കുളങ്ങളിലും തണൽ മരങ്ങൾക്ക് കീഴിലും മലമൂത്ര വിസർജ്ജനം നടത്താതെ വൃത്തി സൂക്ഷിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'അറവ് നടത്തുമ്പോൾ ബിസ്മി ചൊല്ലുകയും മൃഗത്തോട് കരുണ കാണിക്കുകയും ചെയ്യുക', d: 'മൃഗത്തിന്റെ ജീവൻ പൂർണ്ണമായി പോകുന്നതിന് മുമ്പ് തൊലി ഉരിക്കുകയോ കഴുത്ത് മുറിക്കുകയോ ചെയ്യാതിരിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'ഉള്ഹിയ്യത്തിനായി ഏറ്റവും നല്ല മൃഗത്തെ തിരഞ്ഞെടുക്കുക', d: 'ഒട്ടകം, മാട്, ആട് എന്നീ ക്രമത്തിൽ ന്യൂനതകളില്ലാത്ത നല്ല മൃഗത്തെ ബലിയർപ്പിക്കുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'പള്ളിയിൽ വരുമ്പോൾ ദുർഗന്ധമുണ്ടാക്കുന്നവ ഒഴിവാക്കുക', d: 'മറ്റുള്ളവർക്ക് പ്രയാസമുണ്ടാകുന്ന ദുർഗന്ധമില്ലാതെ വൃത്തിയോടെ പള്ളിയിൽ എത്തുക.' },
  { cat: '5. ഭക്ഷണം, പാനീയം, ഉറക്കം, മര്യാദകൾ', t: 'വിവാഹാലോചനയിൽ സുന്നത്തായ രീതിയിൽ പരസ്പരം കാണുക', d: 'വിവാഹത്തിന് മുമ്പ് ഔറത്തല്ലാത്ത ഭാഗങ്ങൾ (മുഖവും മുൻകൈയും) കണ്ട് ഉറപ്പുവരുത്തുക.' },

  // 6. സലാം, സാമൂഹിക മര്യാദകൾ, രോഗീസന്ദർശനം, ജനാസ (79–92)
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'കണ്ടുമുട്ടുമ്പോഴും പിരിയുമ്പോഴും സലാം വ്യാപിപ്പിക്കുക', d: "പരസ്പര സ്നേഹം വളർത്താൻ 'അസ്സലാമു അലൈകും വറഹ്മതുല്ലാഹി വബറകാതുഹു' എന്ന് സലാം പറയുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'സലാമിന് കൂടുതൽ മനോഹരമായി മറുപടി നൽകുക', d: "'വഅലൈകുമുസ്സലാം വറഹ്മതുല്ലാഹി വബറകാതുഹു വ മഗ്ഫിറതുഹു' എന്ന് പൂർണ്ണമായി മറുപടി നൽകുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'ആളില്ലാ വീട്ടിൽ പ്രവേശിക്കുമ്പോഴും സലാം പറയുക', d: "വീട്ടിൽ ആരുമില്ലെങ്കിലും കയറുമ്പോൾ 'അസ്സലാമു അലൈനാ വഅലാ ഇബാദില്ലാഹിസ്സ്വാലിഹീൻ' എന്ന് സലാം പറയുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'സലാം പറയുന്നതിലെ പ്രായ-സ്ഥാന മര്യാദകൾ പാലിക്കുക', d: 'ചെറിയവർ വലിയവർക്കും, നടക്കുന്നവർ ഇരിക്കുന്നവർക്കും, വാഹനത്തിലുള്ളവർ കാൽനടക്കാർക്കും സലാം പറയുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'ഭക്ഷണം കഴിക്കുന്നവരെയോ തിരക്കിലായവരെയോ സലാം പറഞ്ഞ് ബുദ്ധിമുട്ടിക്കാതിരിക്കുക', d: 'വായിൽ ഭക്ഷണമുള്ളപ്പോഴും പ്രാർത്ഥനയിലിരിക്കുമ്പോഴും സലാം പറയാതെ അനുയോജ്യമായ സമയം നോക്കുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'കത്ത് വഴിയോ ദൂതൻ വഴിയോ ലഭിക്കുന്ന സലാമിന് മറുപടി പറയുക', d: "മറ്റൊരാൾ വഴി സലാം അറിയിച്ചാൽ 'അലൈക്ക വഅലൈഹിസ്സലാം' എന്ന് മറുപടി നൽകുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'രോഗികളെ സന്ദർശിക്കുകയും രോഗശമനത്തിനായി പ്രാർത്ഥിക്കുകയും ചെയ്യുക', d: 'ബന്ധുക്കളും അയൽവാസികളുമായ രോഗികളെ സന്ദർശിച്ച് ആശ്വസിപ്പിക്കുകയും അവർക്ക് വേണ്ടി ദുആ ചെയ്യുകയും ചെയ്യുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'മരണാസന്നനായ വ്യക്തിക്ക് സൗമ്യമായി കലിമ ചൊല്ലിക്കൊടുക്കുക', d: 'മരിക്കാറായ വ്യക്തിക്ക് ശഹാദത്ത് കലിമ തൽഖീൻ ചെയ്യുകയും വായ മിസ്‌വാക്ക് ചെയ്ത് വൃത്തിയാക്കുകയും ചെയ്യുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'മയ്യിത്തിനെ എടുക്കുമ്പോൾ ബിസ്മിയും തസ്ബീഹും ചൊല്ലുക', d: "മയ്യിത്തിനെ കുളിപ്പിക്കാനായി എടുക്കുമ്പോൾ 'ബിസ്മില്ലാഹ്' ചൊല്ലുകയും കൊണ്ടുപോകുമ്പോൾ തസ്ബീഹ് ചൊല്ലുകയും ചെയ്യുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'ജനാസ നമസ്കാരത്തിൽ ആത്മാർത്ഥമായി ദുആ ചെയ്യുക', d: "'അല്ലാഹുമ്മ ലാ തഹ്രിംനാ അജ്റഹു വലാ തഫ്തിന്നാ ബഅ്ദഹു വഗ്ഫിർ ലനാ വലഹു' എന്ന് മയ്യിത്തിനും വിശ്വാസികൾക്കും വേണ്ടി പ്രാർത്ഥിക്കുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'ദുഃഖിതരെ ആശ്വസിപ്പിക്കുക (തഅ്സിയത്ത്)', d: "മരണപ്പെട്ടയാളുടെ ബന്ധുക്കളെ മൂന്ന് ദിവസത്തിനുള്ളിൽ സന്ദർശിച്ച് 'അഅ്ളമല്ലാഹു അജ്റക...' എന്ന് പറഞ്ഞ് ക്ഷമ ഉപദേശിക്കുക." },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'മരണവീട്ടുകാർക്ക് അയൽവാസികൾ ഭക്ഷണം ഉണ്ടാക്കിക്കൊടുക്കുക', d: 'ദുഃഖിതരായ കുടുംബത്തിന് വേണ്ടി അയൽവാസികളും ബന്ധുക്കളും ഭക്ഷണം പാകം ചെയ്ത് നൽകുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'മരണപ്പെട്ടവർക്ക് വേണ്ടി ദാനധർമ്മങ്ങൾ ചെയ്യുക', d: 'മയ്യിത്തിന് പ്രതിഫലം ലഭിക്കാനായി പാവങ്ങൾക്ക് ഭക്ഷണം നൽകുകയും സ്വദഖ ചെയ്യുകയും ചെയ്യുക.' },
  { cat: '6. സലാം, സാമൂഹിക മര്യാദകൾ, ജനാസ', t: 'ഖബർസ്ഥാനിലൂടെ നടക്കുമ്പോൾ ഖബറുകൾ ചവിട്ടാതിരിക്കുക', d: 'മരണപ്പെട്ടവരോടുള്ള ആദരവ് നിലനിർത്തി ഖബറുകൾക്ക് മുകളിലൂടെ നടക്കുന്നത് ഒഴിവാക്കുക.' },

  // 7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം (93–100)
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'ദാനധർമ്മങ്ങൾ (സ്വദഖ) പതിവാക്കുക', d: 'വെള്ളിയാഴ്ചയും മറ്റ് ദിവസങ്ങളിലും കഴിവിനനുസരിച്ച് പാവപ്പെട്ടവരെ സഹായിക്കുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'സകാത്തുൽ ഫിത്വർ പെരുന്നാൾ നമസ്കാരത്തിന് മുമ്പ് തന്നെ നൽകുക', d: 'പാവപ്പെട്ടവർക്കും പെരുന്നാൾ സന്തോഷത്തോടെ ആഘോഷിക്കാൻ സമയത്ത് തന്നെ ഫിത്വർ സകാത്ത് എത്തിക്കുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'കടം കൊടുക്കുമ്പോൾ അധിക ലാഭമോ പലിശയോ പ്രതീക്ഷിക്കാതിരിക്കുക', d: 'അല്ലാഹുവിന്റെ പ്രീതി കാംക്ഷിച്ച് പ്രയാസപ്പെടുന്നവരെ പലിശരഹിതമായി കടം നൽകി സഹായിക്കുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'കച്ചവടത്തിൽ സത്യസന്ധതയും ഖിയാറുൽ മജ്ലിസ് മര്യാദയും പാലിക്കുക', d: 'ഇടപാടുകൾ സത്യസന്ധമായി നടത്തുകയും കച്ചവട സദസ്സിൽ നിന്ന് പിരിയുന്നത് വരെയുള്ള അവകാശം മാനിക്കുകയും ചെയ്യുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'ഭാര്യയ്ക്കും മക്കൾക്കും മാന്യമായി ചെലവ് നൽകുക', d: 'കുടുംബത്തിന്റെ ഭക്ഷണം, വസ്ത്രം, താമസം എന്നിവ സന്തോഷത്തോടെയും ഉദാരതയോടെയും നിർവഹിക്കുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'കുട്ടികൾക്ക് ചെറുപ്പത്തിലേ പ്രവാചക സ്നേഹവും ദീനും പഠിപ്പിക്കുക', d: 'നബി(സ)യുടെയും കുടുംബത്തിന്റെയും സ്വഹാബത്തിന്റെയും ചരിത്രവും ഖുർആനും നമസ്കാരവും ചെറുപ്പത്തിലേ പഠിപ്പിക്കുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'കുട്ടികളോട് മാന്യമായി പെരുമാറി നല്ല മാതൃക കാണിക്കുക', d: 'കുട്ടികൾ സന്മാർഗ്ഗത്തിൽ വളരാൻ സ്നേഹത്തോടെയുള്ള ഉപദേശവും നല്ല മാതൃകയും നൽകുക.' },
  { cat: '7. ദാനധർമ്മം, കച്ചവടം, കുടുംബം, സൽസ്വഭാവം', t: 'ഓരോ ചെറിയ നല്ല കാര്യത്തിലും ആത്മാർത്ഥമായ നിയ്യത്ത് വെക്കുക', d: "'തീർച്ചയായും കർമ്മങ്ങൾ നിയ്യത്തുകൾക്കനുസരിച്ചാണ്' എന്ന നബിവചനം ഓർത്ത് എല്ലാ പ്രവൃത്തികളും അല്ലാഹുവിനായി സമർപ്പിക്കുക." }
];

const DAILY_DEEDS_PER_DAY = 5;

function getLocalDayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getTodayDeedIndices(dayKey = getLocalDayKey()) {
  const [y, m, d] = dayKey.split('-').map(Number);
  const dayNum = Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  const total = dailyDeeds.length;
  const start = ((dayNum * DAILY_DEEDS_PER_DAY) % total + total) % total;
  return Array.from({ length: DAILY_DEEDS_PER_DAY }, (_, i) => (start + i) % total);
}

function ensureTodayDeedsState(dayKey = getLocalDayKey()) {
  if (!profile.deedsDoneToday || typeof profile.deedsDoneToday !== 'object') {
    profile.deedsDoneToday = { date: dayKey, indices: [] };
  }
  if (profile.deedsDoneToday.date !== dayKey) {
    profile.deedsDoneToday = { date: dayKey, indices: [] };
  }
  if (!Array.isArray(profile.deedsDoneToday.indices)) {
    profile.deedsDoneToday.indices = [];
  }
  return profile.deedsDoneToday.indices;
}

function getLessonPath() {
  return [
    { id: 'purity', tab: 'purity', icon: '💧', label: 'ശുദ്ധി' },
    { id: 'wudu',   tab: 'wudu',   icon: '🧼', label: 'വുളൂഅ്' },
    { id: 'salah',  tab: 'salah',  icon: '🤲', label: 'നിസ്കാരം' },
    profile.ageLevel === 'big'
      ? { id: 'sunnat',  tab: 'advanced', icon: '✨', label: 'സുന്നത്ത് & കൂടുതൽ' }
      : { id: 'stories', tab: 'stories',  icon: '📖', label: 'കഥകൾ' }
  ];
}

function isLessonDone(id) { return profile.completedLessons.includes(id); }
function isStopLocked(index) {
  const path = getLessonPath();
  return !isLessonDone(path[index].id) && path.slice(0, index).some(s => !isLessonDone(s.id));
}

function goNextLesson() {
  if (!profile.startedLearning) {
    profile.startedLearning = true;
    saveProfile();
    renderLearningMapAndGarden();
  }
  const path = getLessonPath();
  const todo = path.find(s => !isLessonDone(s.id));
  switchTab(todo ? todo.tab : 'games');
}

function renderDailyDeed() {
  const today = getLocalDayKey();
  const todayIndices = getTodayDeedIndices(today);
  const doneList = ensureTodayDeedsState(today);
  const slot = Math.abs(Number(profile.deedIndex) || 0) % DAILY_DEEDS_PER_DAY;
  const deedIdx = todayIndices[slot];
  const deed = dailyDeeds[deedIdx];
  const done = doneList.includes(deedIdx);
  const doneCount = todayIndices.filter(idx => doneList.includes(idx)).length;
  const en = isEn();

  const catEl = document.getElementById('daily-deed-cat');
  const titleEl = document.getElementById('daily-deed-text');
  const subEl = document.getElementById('daily-deed-sub');
  if (typeof deed === 'string') {
    if (catEl) { catEl.textContent = ''; catEl.classList.add('hidden'); }
    if (titleEl) titleEl.textContent = deed;
    if (subEl) { subEl.textContent = ''; subEl.classList.add('hidden'); }
  } else {
    if (catEl) { catEl.textContent = deed.cat || ''; catEl.classList.toggle('hidden', !deed.cat); }
    if (titleEl) titleEl.textContent = deed.t || '';
    if (subEl) { subEl.textContent = deed.d || ''; subEl.classList.toggle('hidden', !deed.d); }
  }

  const countEl = document.getElementById('daily-deed-count');
  if (countEl) {
    countEl.textContent = en
      ? `${slot + 1} / ${DAILY_DEEDS_PER_DAY} • Done: ${doneCount}/${DAILY_DEEDS_PER_DAY}`
      : `${slot + 1} / ${DAILY_DEEDS_PER_DAY} • ചെയ്തു: ${doneCount}/${DAILY_DEEDS_PER_DAY}`;
  }

  const dotsEl = document.getElementById('daily-deed-dots');
  if (dotsEl) {
    dotsEl.innerHTML = todayIndices.map((idx, i) => {
      const isDone = doneList.includes(idx);
      const isActive = i === slot;
      const cls = isDone
        ? (isActive ? 'bg-emerald-600 text-white ring-2 ring-emerald-300' : 'bg-emerald-100 text-emerald-800 border border-emerald-300')
        : (isActive ? 'bg-[#EF5A29] text-white ring-2 ring-orange-200' : 'bg-white text-slate-600 border border-slate-200 hover:border-orange-300');
      return `<button type="button" onclick="selectDailyDeed(${i})" class="notranslate w-7 h-7 rounded-full text-xs font-bold transition ${cls}" aria-label="${en ? 'Deed' : 'നന്മ'} ${i + 1}">${isDone ? '✓' : (i + 1)}</button>`;
    }).join('');
  }

  const btn = document.getElementById('daily-deed-btn');
  if (btn) {
    if (done) {
      btn.textContent = en ? 'Masha Allah! Done ✅' : 'മാഷാ അല്ലാഹ്! ഇത് ചെയ്തു ✅';
      btn.className = 'notranslate px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold text-xs sm:text-sm';
      btn.disabled = true;
    } else {
      btn.textContent = en ? 'I Did It! 🌟' : 'ഞാൻ ചെയ്തു! 🌟';
      btn.className = 'notranslate px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm shadow-sm transition';
      btn.disabled = false;
    }
  }
}

function selectDailyDeed(slot) {
  profile.deedIndex = Math.max(0, Math.min(DAILY_DEEDS_PER_DAY - 1, Number(slot) || 0));
  saveProfile();
  renderDailyDeed();
}

function completeDailyDeed() {
  const today = getLocalDayKey();
  const todayIndices = getTodayDeedIndices(today);
  const doneList = ensureTodayDeedsState(today);
  const slot = Math.abs(Number(profile.deedIndex) || 0) % DAILY_DEEDS_PER_DAY;
  const deedIdx = todayIndices[slot];
  if (doneList.includes(deedIdx)) return;
  doneList.push(deedIdx);
  profile.deedDoneDate = today;
  profile.stars += 5;
  saveProfile();
  applyProfileUI();
  playChime('cheer');
  showToast(isEn()
    ? `Masha Allah ${profile.name || 'Friend'}! +5 ⭐ earned!`
    : `മാഷാ അല്ലാഹ് ${profile.name || 'കൂട്ടുകാരാ'}! +5 ⭐ ലഭിച്ചു!`);
}

function nextDailyDeed() {
  const slot = Math.abs(Number(profile.deedIndex) || 0) % DAILY_DEEDS_PER_DAY;
  profile.deedIndex = (slot + 1) % DAILY_DEEDS_PER_DAY;
  saveProfile();
  renderDailyDeed();
}

/* 3-Question Lesson Check Bank (first answer is always correct, shuffled on screen) */
const lessonCheckBank = {
  purity: [
    ['വുളൂഇന് പറ്റുന്ന വെള്ളം ഏത്?', 'മഴവെള്ളം', 'ചായ', 'ജ്യൂസ്'],
    ['വായിൽ നജസില്ലാത്ത പൂച്ച കുടിച്ച ബാക്കി വെള്ളം?', 'ശുദ്ധമാണ്', 'നജസാണ്'],
    ['സാധാരണ നജസ് എത്ര വരെ കഴുകണം?', 'നിറം, മണം, രുചി പോകുന്നത് വരെ', 'ഒരു തുള്ളി കുടഞ്ഞാൽ മതി']
  ],
  wudu: [
    ['മുഖം കഴുകുന്നതിന് മുമ്പുള്ള സുന്നത്ത് ഏത്?', 'വായയും മൂക്കും കഴുകൽ', 'കാൽ കഴുകൽ', 'തല തടവൽ'],
    ['കൈകൾ എവിടം വരെ കഴുകണം?', 'മുട്ടുൾപ്പെടെ', 'മണിബന്ധം വരെ'],
    ['കാലുകൾ എവിടം വരെ കഴുകണം?', 'ഞെരിയാണി ഉൾപ്പെടെ', 'വിരലുകൾ മാത്രം']
  ],
  salah: [
    ['നിസ്കാരം തുടങ്ങുന്ന തക്ബീറിന്റെ പേര്?', 'തക്ബീറത്തുൽ ഇഹ്റാം', 'സലാം', 'ഇഅ്തിദാൽ'],
    ['സുജൂദിൽ എത്ര അവയവങ്ങൾ നിലത്തു വെക്കണം?', '7', '5', '3'],
    ['സുബ്ഹ് എത്ര റക്അത്താണ്?', '2', '3', '4']
  ],
  stories: [
    ['സലാം മടക്കൽ എന്താണ്?', 'ഫർള്', 'സുന്നത്ത്'],
    ['റുകൂഇലും സുജൂദിലും എങ്ങനെ നിൽക്കണം?', 'ശാന്തമായി അടങ്ങി', 'വളരെ വേഗത്തിൽ'],
    ['പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ അത് കുടിച്ച ബാക്കി വെള്ളം?', 'ശുദ്ധമാണ്', 'നജസാണ്']
  ],
  sunnat: [
    ['മുഅക്കദ് റവാത്തിബ് ആകെ എത്ര റക്അത്ത്?', '10', '6', '14'],
    ['പെരുന്നാൾ നിസ്കാരത്തിലെ അധിക തക്ബീറുകൾ?', '7, 5', '3, 3'],
    ['ജമാഅത്തിന് എത്ര ഇരട്ടി പ്രതിഫലം?', '27', '10', '50']
  ]
};

function finishLessonReward(lessonId, badgeName, icon) {
  if (!profile.completedLessons.includes(lessonId)) {
    profile.startedLearning = true;
    profile.completedLessons.push(lessonId);
    profile.stars += 10;
    if (!profile.badges.some(b => b.name === badgeName)) {
      profile.badges.push({ name: badgeName, icon });
    }
    saveProfile();
    applyProfileUI();
    playChime('cheer');
    showToast(`അഭിനന്ദനങ്ങൾ ${profile.name || ''}! '${badgeName}' ബാഡ്ജും +10 ⭐ ലഭിച്ചു!`);
  } else {
    showToast('ഈ പാഠം നേരത്തെ പൂർത്തിയാക്കി! 🌟');
  }
}

function completeLesson(lessonId, badgeName, icon) {
  if (isLessonDone(lessonId)) {
    const path = getLessonPath();
    const idx = path.findIndex(s => s.id === lessonId);
    const next = idx >= 0 ? path[idx + 1] : null;
    switchTab(next ? next.tab : 'games');
    return;
  }
  if (!lessonCheckBank[lessonId]) {
    finishLessonReward(lessonId, badgeName, icon);
    return;
  }

  stopAllAudio();
  const overlay = document.getElementById('kf-check');
  const box = overlay.firstElementChild;
  const checkDeck = shuffleArr(lessonCheckBank[lessonId]);
  let n = 0;

  function add(tag, text, cls) {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    box.appendChild(el);
    return el;
  }

  function show() {
    const [question, right, ...others] = checkDeck[n];
    let answered = false;
    box.innerHTML = '';
    add('p', `⭐ ${n + 1} / ${checkDeck.length}`);
    add('h3', question);
    shuffleArr([right, ...others]).forEach(answer => {
      const btn = add('button', answer, 'opt');
      btn.onclick = () => {
        if (answered) return;
        if (answer !== right) {
          btn.classList.add('no');
          note.textContent = 'സാരമില്ല, ഒന്നുകൂടി നോക്കൂ!';
          return playChime('hint');
        }
        answered = true;
        btn.classList.add('yes');
        note.textContent = 'ശരിയുത്തരം! 🌟';
        playChime('success');
        setTimeout(() => {
          if (overlay.style.display === 'none') return;
          if (++n < checkDeck.length) return show();
          overlay.style.display = 'none';
          finishLessonReward(lessonId, badgeName, icon);
        }, 850);
      };
    });
    const note = add('p', '', 'mt-4 font-bold');
    const later = add('button', 'പിന്നീട്', 'mt-3 underline text-slate-500');
    later.onclick = () => { overlay.style.display = 'none'; };
  }

  overlay.style.display = 'flex';
  show();
}

function updateCompletionButtons() {
  const path = getLessonPath();
  ['purity', 'wudu', 'salah', 'stories', 'sunnat'].forEach(id => {
    const btn = document.getElementById(`complete-btn-${id}`);
    if (!btn) return;
    const done = isLessonDone(id);
    if (done) {
      const idx = path.findIndex(s => s.id === id);
      const next = idx >= 0 ? path[idx + 1] : null;
      btn.textContent = next ? 'അടുത്ത പാഠം ▶' : '🎮 കളിക്കാം';
      btn.className = 'px-6 py-3.5 rounded-2xl bg-emerald-100 text-emerald-800 border-2 border-emerald-300 font-extrabold text-sm sm:text-base';
    } else {
      btn.textContent = id === 'stories' ? 'കഥകൾ വായിച്ചു! ✅ (+10 ⭐)' : 'ഈ പാഠം പഠിച്ചു! ✅ (+10 ⭐)';
      btn.className = 'px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm sm:text-base shadow-md transition';
    }
  });
}

function renderLearningMapAndGarden() {
  const en = isEn();
  const stops = getLessonPath();
  const doneCount = stops.filter(s => isLessonDone(s.id)).length;
  document.getElementById('garden-progress-pill').textContent = en
    ? `${doneCount} / ${stops.length} Lessons`
    : `${doneCount} / ${stops.length} പാഠങ്ങൾ`;

  // Update big Home Next CTA
  const nextBtn = document.getElementById('kf-next');
  const todo = stops.find(s => !isLessonDone(s.id));
  const hasStarted = Boolean(profile.startedLearning) || (Array.isArray(profile.completedLessons) && profile.completedLessons.length > 0);
  if (nextBtn) {
    if (en) {
      nextBtn.textContent = todo ? (hasStarted ? 'Continue Learning' : 'Start Learning') : '🎮 Play Games';
    } else {
      nextBtn.textContent = todo ? (hasStarted ? 'പഠനം തുടരാം' : 'പഠനം തുടങ്ങാം') : '🎮 കളിക്കാം';
    }
  }

  // Winding Road Map
  const gap = 130, height = stops.length * gap + 20;
  const x = i => (i % 2 ? 72 : 28);
  const y = i => 55 + i * gap;
  const current = stops.findIndex(s => !isLessonDone(s.id));

  let pathD = `M ${x(0)} ${y(0)}`;
  for (let i = 1; i < stops.length; i++) {
    const mid = (y(i - 1) + y(i)) / 2;
    pathD += ` C ${x(i - 1)} ${mid}, ${x(i)} ${mid}, ${x(i)} ${y(i)}`;
  }
  const line = (colour, width, dash = '') =>
    `<path d="${pathD}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke"/>`;

  const buttons = stops.map((s, i) => {
    const done = isLessonDone(s.id);
    const locked = isStopLocked(i);
    const cls = done ? 'done' : locked ? 'locked' : (i === current ? 'now' : '');
    return `<button class="kf-stop ${cls}" style="left:${x(i)}%;top:${y(i) - 34}px" onclick="switchTab('${s.tab}')">
      <span class="kf-dot">${locked ? '🔒' : s.icon}</span>
      <span class="kf-name">${done ? '⭐ ' : ''}${s.label}</span>
    </button>`;
  }).join('');

  const atIdx = current < 0 ? stops.length - 1 : current;
  const buddy = `<div class="kf-buddy anim-float" style="top:${y(atIdx) - 40}px">${getMascotSVG(profile.mascot)}</div>`;

  document.getElementById('learning-map-list').innerHTML =
    `<div class="kf-road" style="height:${height}px">
      <svg viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">
        ${line('#D6A15F', 30)}${line('#FDE7C3', 22)}${line('#fff', 3, '8 10')}
      </svg>${buttons}${buddy}
    </div>`;

  // SVG Mosque & Garden
  const t1 = doneCount >= 1, t2 = doneCount >= 2, t3 = doneCount >= 3, t4 = doneCount >= 4;
  document.getElementById('mosque-garden-wrap').innerHTML = `
    <svg viewBox="0 0 380 175" class="w-full h-44" fill="none">
      <rect x="0" y="138" width="380" height="37" rx="12" fill="#D1FAE5"/>
      <rect x="128" y="88" width="124" height="52" rx="6" fill="#FFFFFF" stroke="#059669" stroke-width="2.5"/>
      <path d="M148 88 Q190 36 232 88 Z" fill="${t4 ? '#10B981' : '#E2E8F0'}" stroke="#059669" stroke-width="2.5"/>
      <circle cx="190" cy="40" r="5" fill="${t4 ? '#F59E0B' : '#94A3B8'}"/>
      <path d="M178 140 V114 Q190 102 202 114 V140 Z" fill="#059669"/>
      <circle cx="152" cy="112" r="7" fill="${t1 ? '#FBBF24' : '#CBD5E1'}" class="${t1 ? 'coral-glow' : ''}"/>
      <circle cx="228" cy="112" r="7" fill="${t2 ? '#FBBF24' : '#CBD5E1'}" class="${t2 ? 'coral-glow' : ''}"/>
      <circle cx="190" cy="70" r="6" fill="${t3 ? '#FBBF24' : '#CBD5E1'}" class="${t3 ? 'coral-glow' : ''}"/>
      <g opacity="${t1 ? '1' : '0.22'}"><rect x="46" y="116" width="8" height="24" rx="3" fill="#92400E"/><circle cx="50" cy="106" r="18" fill="#10B981"/></g>
      <g opacity="${t2 ? '1' : '0.22'}"><rect x="92" y="120" width="7" height="20" rx="3" fill="#92400E"/><circle cx="95.5" cy="110" r="15" fill="#059669"/></g>
      <g opacity="${t3 ? '1' : '0.22'}"><rect x="282" y="120" width="7" height="20" rx="3" fill="#92400E"/><circle cx="285.5" cy="110" r="15" fill="#059669"/></g>
      <g opacity="${t4 ? '1' : '0.22'}"><rect x="326" y="116" width="8" height="24" rx="3" fill="#92400E"/><circle cx="330" cy="106" r="18" fill="#10B981"/><circle cx="72" cy="144" r="4" fill="#EF5A29"/><circle cx="308" cy="144" r="4" fill="#F59E0B"/></g>
    </svg>`;

  const allBadges = [
    { name: 'ശുദ്ധി സ്റ്റാർ', icon: '💧' },
    { name: 'വുളൂഅ് സ്റ്റാർ', icon: '🧼' },
    { name: 'നിസ്കാര സ്റ്റാർ', icon: '🤲' },
    { name: 'കഥാ കൂട്ടുകാരൻ', icon: '📖' },
    { name: 'കളി ചാമ്പ്യൻ', icon: '🎮' },
    { name: 'സുന്നത്ത് സ്റ്റാർ', icon: '✨' }
  ];
  document.getElementById('badges-shelf').innerHTML = allBadges.map(b => {
    const earned = profile.badges.some(x => x.name === b.name);
    return `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
      earned ? 'bg-amber-50 text-amber-900 border-amber-300' : 'bg-slate-50 text-slate-400 border-slate-200 opacity-60'
    }">${b.icon} ${b.name}</span>`;
  }).join('');
}

// ============================================================================
// 5. NAVIGATION & HELPERS
// ============================================================================
let activeTab = 'home';
let charType = 'boy';

function renderNav() {
  const en = isEn();
  const tabs = en ? [
    ['home',    '🏠', 'Home'],
    ['masala',  '❓', 'Q&A'],
    ['stories', '📖', 'Stories'],
    ['games',   '🎮', 'Games'],
    ['quiz',    '⭐', 'Quiz']
  ] : [
    ['home',    '🏠', 'വീട്'],
    ['masala',  '❓', 'മസ്അല'],
    ['stories', '📖', 'കഥകൾ'],
    ['games',   '🎮', 'കളി'],
    ['quiz',    '⭐', 'ക്വിസ്']
  ];
  document.getElementById('main-nav').innerHTML = tabs.map(([id, icon, label]) =>
    `<button class="notranslate" onclick="switchTab('${id}')" role="tab" aria-selected="${id === activeTab}">
      <span>${icon}</span><span>${label}</span>
    </button>`
  ).join('');
}

function switchTab(id) {
  const path = getLessonPath();
  const stopIdx = path.findIndex(s => s.tab === id);
  if (stopIdx > 0 && isStopLocked(stopIdx)) {
    return showToast('🔒 ആദ്യം മുമ്പത്തെ പാഠം പൂർത്തിയാക്കൂ!');
  }
  activeTab = id;
  document.body.dataset.tab = id;
  stopAuto('wudu');
  stopAuto('salah');
  if (typeof stopWaterRescue === 'function') stopWaterRescue();
  stopAllAudio();
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  document.getElementById('panel-' + id)?.classList.remove('hidden');
  renderNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setCharacter(type) {
  charType = type;
  document.querySelectorAll('.char-btn-boy').forEach(b => b.className = `char-btn-boy px-3 py-1.5 rounded-lg text-xs font-bold transition ${type === 'boy' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`);
  document.querySelectorAll('.char-btn-girl').forEach(b => b.className = `char-btn-girl px-3 py-1.5 rounded-lg text-xs font-bold transition ${type === 'girl' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`);
  renderMedia('wudu');
  renderMedia('salah');
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.add('hidden'), 2800);
}
function openModal(id)  { document.getElementById(id).classList.remove('hidden'); }
function closeModal(id) { document.getElementById(id).classList.add('hidden'); }
function copyTextEl(elId, msg) {
  const text = document.getElementById(elId).textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(msg)).catch(() => fallbackCopy(text, msg));
  } else {
    fallbackCopy(text, msg);
  }
}
function fallbackCopy(text, msg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
  showToast(msg);
}

// ============================================================================
// 6. STORIES (Age-Aware: 4 Kid Stories + 3 Older Stories)
// ============================================================================
const storiesData = [
  {
    tier: 1, title: '1. മിന്നു പൂച്ചയും ശുദ്ധവെള്ളവും', emoji: '🐱💧', bg: 'from-sky-50 to-white',
    text: 'ഒരു ദിവസം അഹ്മദ് വുളൂഅ് ചെയ്യാൻ പാത്രത്തിൽ വെള്ളം വെച്ചു. അപ്പോഴാണ് മിന്നു പൂച്ച വന്ന് ആ വെള്ളം അൽപം കുടിച്ചത്! അഹ്മദ് ഉപ്പയോട് ചോദിച്ചു: "ഉപ്പാ, ഇനി ഈ വെള്ളം കൊണ്ട് വുളൂഅ് ചെയ്യാൻ പറ്റുമോ?" ഉപ്പ ചിരിച്ചുകൊണ്ട് പറഞ്ഞു: "അതെ മോനേ! പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ പൂച്ച കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ് എന്ന് നബി (സ) പഠിപ്പിച്ചിട്ടുണ്ട്."',
    masala: 'പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ പൂച്ച കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ്; അതുകൊണ്ട് വുളൂഅ് എടുക്കാവുന്നതാണ്. (ശാഫിഈ ഫിഖ്ഹ്)'
  },
  {
    tier: 1, title: '2. ശാന്തമായ നിസ്കാരം', emoji: '🤲🕊️', bg: 'from-emerald-50 to-white',
    text: 'ആയിഷ വേഗത്തിൽ നിസ്കരിക്കുന്നത് കണ്ടപ്പോൾ ഉമ്മ അടുത്ത് വിളിച്ചിരുത്തി പറഞ്ഞു: "മോളേ, റുകൂഇലും സുജൂദിലും ഒരു ചെറിയ നിമിഷമെങ്കിലും ശാന്തമായി അടങ്ങി നിൽക്കണം. അതിനാണ് തുമഅ്‌നീനത്ത് എന്ന് പറയുന്നത്." അന്നു മുതൽ ആയിഷ വളരെ ശാന്തമായി അല്ലാഹുവിനെ ഓർത്ത് നിസ്കരിക്കാൻ തുടങ്ങി.',
    masala: 'റുകൂഅ്, ഇഅ്തിദാൽ, സുജൂദ്, ജൽസ എന്നിവയിൽ ഒരു ചെറിയ നിമിഷമെങ്കിലും ശാന്തമായി അടങ്ങി നിൽക്കൽ (തുമഅ്‌നീനത്ത്) നിസ്കാരത്തിന്റെ ഫർളാണ്.'
  },
  {
    tier: 1, title: '3. വുളൂഇന്റെ പ്രകാശം', emoji: '✨🧼', bg: 'from-amber-50 to-white',
    text: 'തണുപ്പുള്ള രാവിലെ അഹ്മദ് നന്നായി വുളൂഅ് ചെയ്തു — മുഖവും കൈമുട്ടുകളും തലയും ഞെരിയാണികളും കൃത്യമായി കഴുകി. ഉസ്താദ് പറഞ്ഞു: "ഭംഗിയായി വുളൂഅ് ചെയ്യുന്നവരുടെ മുഖവും കൈകാലുകളും പരലോകത്ത് പ്രകാശം പോലെ തിളങ്ങും!"',
    masala: 'മുഖം, കൈകൾ മുട്ടുൾപ്പെടെ, തല തടവൽ, കാലുകൾ ഞെരിയാണി ഉൾപ്പെടെ എന്നിവ കൃത്യമായി കഴുകി വുളൂഅ് പൂർത്തിയാക്കുന്നത് നിർബന്ധവും, അൽപം കടത്തിക്കഴുകുന്നത് സുന്നത്തുമാണ്.'
  },
  {
    tier: 1, title: '4. സലാമിന്റെ സ്നേഹം', emoji: '🤝❤️', bg: 'from-orange-50 to-white',
    text: 'മദ്‌റസയിലേക്ക് പോകുമ്പോൾ ആയിഷ കാണുന്ന എല്ലാ കൂട്ടുകാരോടും ചിരിച്ചുകൊണ്ട് "അസ്സലാമു അലൈകും" പറഞ്ഞു. എല്ലാവരും സന്തോഷത്തോടെ "വഅലൈകുമുസ്സലാം" എന്ന് മടക്കി. സലാം പറയൽ സുന്നത്തും മടക്കൽ ഫർളുമാണ് — അത് നമ്മുടെ ഇടയിൽ സ്നേഹം വളർത്തും!',
    masala: 'സലാം പറയൽ സുന്നത്തും, കേട്ടവർക്ക് അത് മടക്കൽ നിർബന്ധവുമാണ് (ഫർള്). ഒരാളോട് പറഞ്ഞാൽ ഫർള് ഐനും, ഒരു സംഘത്തോട് പറഞ്ഞാൽ ഫർള് കിഫായയുമാണ്.'
  },
  {
    tier: 2, title: '5. ഉറങ്ങിപ്പോയ ളുഹ്ർ', emoji: '⏰', bg: 'from-amber-50 to-white',
    text: 'പരീക്ഷയ്ക്ക് രാത്രി മുഴുവൻ പഠിച്ച ഫാരിസ് ഉച്ചയ്ക്ക് ഉറങ്ങിപ്പോയി. ഉണർന്നപ്പോൾ അസ്വർ ആയിരുന്നു. ഉസ്താദ് പറഞ്ഞു: "ഉറക്കം കൊണ്ടോ മറവി കൊണ്ടോ നഷ്ടപ്പെട്ട നിസ്കാരം ഓർമ്മ വന്ന ഉടനെ ഖളാഅ് വീട്ടുക."',
    masala: 'ഉറക്കം കൊണ്ടോ മറവി കൊണ്ടോ നിസ്കാരം നഷ്ടപ്പെട്ടാൽ ഓർമ്മ വന്ന ഉടൻ തന്നെ ഖളാഅ് വീട്ടൽ നിർബന്ധമാണ്.'
  },
  {
    tier: 2, title: '6. ബാംഗ്ലൂർ യാത്ര', emoji: '🚌', bg: 'from-sky-50 to-white',
    text: 'ആദ്യമായി ദൂരയാത്ര പോകുന്ന ഹിബയോട് ഉപ്പ പറഞ്ഞു: "അനുവദനീയമായ ദീർഘയാത്രയിൽ നാട്ടിന്റെ അതിർത്തി കടന്നാൽ നാല് റക്അത്തുള്ള നിസ്കാരം രണ്ടാക്കി ചുരുക്കാം. തക്ബീറത്തുൽ ഇഹ്റാമിൽ ഖസ്‌റിന്റെ നിയ്യത്ത് വേണം."',
    masala: 'അനുവദനീയമായ ദീർഘയാത്രയിൽ നാട്ടിന്റെ അതിർത്തി കടന്നാൽ നാല് റക്അത്തുള്ള നിസ്കാരം രണ്ടാക്കി ചുരുക്കി നിസ്കരിക്കാം (ഖസ്‌ർ). തക്ബീറത്തുൽ ഇഹ്റാമിൽ ഖസ്‌റിന്റെ നിയ്യത്ത് വെക്കൽ നിർബന്ധമാണ്.'
  },
  {
    tier: 2, title: '7. മൂന്നോ നാലോ?', emoji: '🤔', bg: 'from-emerald-50 to-white',
    text: 'ഇശാ നിസ്കാരത്തിനിടെ മൂന്നാണോ നാലാണോ എന്ന് സിനാന് സംശയമായി. അവൻ ഉറപ്പുള്ള മൂന്ന് കണക്കാക്കി ഒരു റക്അത്ത് കൂടി നിസ്കരിച്ചു, സലാമിന് മുമ്പ് സഹ്‌വിന്റെ സുജൂദും ചെയ്തു.',
    masala: 'നിസ്കാരത്തിലെ റക്അത്തിന്റെ എണ്ണത്തിൽ സംശയമുണ്ടായാൽ ഉറപ്പുള്ള കുറഞ്ഞ എണ്ണം പരിഗണിച്ച് ബാക്കി പൂർത്തിയാക്കുകയും, സലാമിന് മുമ്പ് സുജൂദ് സഹ്വ് ചെയ്യുകയും വേണം.'
  },
  {
    tier: 2, title: '8. റയ്യാനും കുഞ്ഞു പാത്രത്തിലെ വെള്ളവും', emoji: '🪣💧', bg: 'from-sky-50 to-white',
    text: 'വെള്ളിയാഴ്ച ജുമുഅയ്ക്ക് പോകാൻ റയ്യാൻ ഉമ്മറത്ത് വെച്ചിരുന്ന ഒരു ചെറിയ ബക്കറ്റിൽ നിന്ന് വുളൂഅ് എടുക്കുകയായിരുന്നു. അടുത്തുണ്ടായിരുന്ന ഇക്കാക്ക അത് ശ്രദ്ധിക്കുന്നുണ്ടായിരുന്നു. റയ്യാൻ നിയ്യത്ത് വെച്ച് മുഖം മൂന്നു തവണ കഴുകി. എന്നിട്ട് കൈകൾ കഴുകാനായി, വെള്ളം കോരിയെടുക്കാനുള്ള കപ്പ് ഉപയോഗിക്കാതെ നേരെ തന്റെ കൈ ബക്കറ്റിലെ വെള്ളത്തിലേക്ക് മുക്കി! ഇക്കാക്ക ഉടനെ പറഞ്ഞു: "റയ്യാൻ, ഒരു നിമിഷം! നീ കൈ മുക്കിയത് വെള്ളം കോരിയെടുക്കാൻ (ഇഗ്തിറാഫ്) നിയ്യത്ത് വെച്ചാണോ?" റയ്യാൻ തലയാട്ടി ഇല്ലെന്ന് പറഞ്ഞു. അപ്പോൾ ഇക്കാക്ക ചിരിച്ചുകൊണ്ട് പറഞ്ഞു: "മോനേ, ചെറിയ പാത്രത്തിലെ വെള്ളത്തിൽ മുഖം കഴുകിയ ശേഷം ഇഗ്തിറാഫ് നിയ്യത്തില്ലാതെ കൈ മുക്കിയാൽ ആ പാത്രത്തിലെ വെള്ളം \'മുസ്തഅ്മൽ\' (ഉപയോഗിച്ച വെള്ളം) ആകും. പക്ഷേ പേടിക്കേണ്ട, നിന്റെ കൈയിൽ ഇപ്പോൾ പറ്റിയ വെള്ളം കൊണ്ട് ആ കൈയുടെ ബാക്കി ഭാഗം കഴുകാം. ഇനി മുതൽ പാത്രത്തിൽ നിന്ന് കൈകൊണ്ട് വെള്ളമെടുക്കുമ്പോൾ \'കോരിയെടുക്കുന്നു\' എന്ന് കരുതാൻ മറക്കരുത് കേട്ടോ!" കൂടാതെ, കൈമുട്ടുകൾക്കും കണങ്കാലുകൾക്കും അൽപം മുകളിലേക്കും കൂടി (ഇതാലത്തുൽ ഗുർറത്തി വത്തഹ്ജീൽ) കഴുകിയാൽ ഖിയാമത്ത് നാളിൽ നമ്മുടെ മുഖവും കൈകാലുകളും പ്രകാശിക്കുമെന്നും ഇക്കാക്ക അവന് പറഞ്ഞുകൊടുത്തു.',
    masala: 'അൽപം വെള്ളത്തിൽ (ഖുല്ലതൈനിൽ താഴെ) മുഖം കഴുകിയ ശേഷം \'ഇഗ്തിറാഫ്\' (കോരിയെടുക്കൽ) നിയ്യത്തില്ലാതെ കൈ മുക്കിയാൽ ആ വെള്ളം മറ്റു അവയവങ്ങൾക്ക് മുസ്തഅ്മലാകും. എങ്കിലും ആ കൈയിലെ വെള്ളം കൊണ്ട് ആ കൈ തന്നെ കഴുകാവുന്നതാണ്. (ഫത്ഹുൽ മുഈൻ)'
  },
  {
    tier: 1, title: '9. അമീനയുടെ മഷി പുരണ്ട നഖവും സംശയവും', emoji: '💅🎨', bg: 'from-pink-50 to-white',
    text: 'സ്കൂളിൽ നിന്ന് ചിത്രം വരച്ചു വന്ന അമീന അസർ നമസ്കാരത്തിനായി വുളൂഅ് എടുക്കാൻ പോയി. അവളുടെ വലതു കൈയിലെ നഖത്തിൽ കട്ടിയുള്ള പെയിന്റും കുറച്ച് മൈലാഞ്ചിയുടെ ചുവന്ന നിറവും ഉണ്ടായിരുന്നു. ഉമ്മ അവളോട് പറഞ്ഞു: "മോളേ അമീന, നിന്റെ നഖത്തിലുള്ള കട്ടിയുള്ള പെയിന്റ് ചുരണ്ടിക്കളഞ്ഞിട്ടേ വുളൂഅ് എടുക്കാവൂ. അത് തൊലിയിലേക്കും നഖത്തിലേക്കും വെള്ളം എത്തുന്നത് തടയും. എന്നാൽ മൈലാഞ്ചിയുടെ വെറും നിറം (അസർ) വെള്ളത്തെ തടയില്ല കേട്ടോ!" അമീന പെയിന്റ് മുഴുവൻ വൃത്തിയാക്കി വുളൂഅ് എടുത്തു. നമസ്കാരപ്പായയിൽ എത്തിയപ്പോൾ അവൾക്ക് ഒരു സംശയം: "ഞാൻ തല തടവിയോ? മൂന്ന് പ്രാവശ്യം കാലു കഴുകിയോ?" ഉമ്മയോട് ചോദിച്ചപ്പോൾ ഉമ്മ പറഞ്ഞു: "മോൾ വുളൂഅ് പൂർത്തിയാക്കി കഴിഞ്ഞില്ലേ? വുളൂഅ് തീർന്ന ശേഷമുള്ള സംശയത്തിന് യാതൊരു വിലയുമില്ല. ഇനി വുളൂഅ് എടുക്കുന്നതിനിടയിലാണ് സംശയം വരുന്നതെങ്കിൽ മാത്രമേ കുറഞ്ഞ എണ്ണം ഉറപ്പാക്കി വീണ്ടും കഴുകേണ്ടതുള്ളൂ." അമീന സന്തോഷത്തോടെ നമസ്കാരം തുടങ്ങി.',
    masala: 'പെയിന്റ്, മെഴുക്, കട്ടിയുള്ള എണ്ണ, നഖത്തിനടിയിലെ കട്ടിയുള്ള അഴുക്ക് എന്നിവ വെള്ളം ചേരുന്നതിന് തടസ്സമാണ് (ഹായിൽ). എന്നാൽ മൈലാഞ്ചിയുടെയോ മഷിയുടെയോ വെറും നിറം തടസ്സമല്ല. വുളൂഅ് കഴിഞ്ഞ ശേഷമുള്ള സംശയം പരിഗണിക്കേണ്ടതില്ല. (ഖുലാസത്തുൽ ഫിഖ്ഹ് & ഫത്ഹുൽ മുഈൻ)'
  },
  {
    tier: 2, title: '10. സൈദിന്റെ സുജൂദ് സഹ്വും മനോഹരമായ പ്രാർത്ഥനയും', emoji: '🤲✨', bg: 'from-indigo-50 to-white',
    text: 'സൈദ് മഗ്രിബ് നമസ്കാരം ഒറ്റയ്ക്ക് നമസ്കരിക്കുകയായിരുന്നു. രണ്ടാമത്തെ റക്അത്തിലെ സുജൂദ് കഴിഞ്ഞ് ഒന്നാം അത്തഹിയ്യാത്തിന് ഇരിക്കുന്നതിന് പകരം സൈദ് മറന്നിട്ട് നേരെ എഴുന്നേറ്റ് നിന്നു! നിവർന്നു നിന്നപ്പോഴാണ് അവന് ഓർമ്മ വന്നത്: "അയ്യോ, ഞാൻ അത്തഹിയ്യാത്തിന് ഇരിക്കാൻ മറന്നുപോയല്ലോ!" ഉടനെ അവൻ താഴേക്ക് ഇരിക്കാൻ തുടങ്ങിയിട്ട്, ഉസ്താദ് ക്ലാസ്സിൽ പഠിപ്പിച്ച കാര്യം ഓർത്തു: "നിവർന്നു നിന്നാൽ പിന്നെ താഴോട്ട് മടങ്ങി ഇരിക്കാൻ പാടില്ല; അറിഞ്ഞുകൊണ്ട് ഇരുന്നാൽ നമസ്കാരം ബാത്വിലാകും." അങ്ങനെ സൈദ് നിൽപ്പ് തുടർന്നു, മൂന്നാമത്തെ റക്അത്ത് പൂർത്തിയാക്കി. അവസാനത്തെ അത്തഹിയ്യാത്ത് കഴിഞ്ഞ് സലാം വീട്ടുന്നതിന് തൊട്ടുമുമ്പായി മറവിയുടെ രണ്ട് സുജൂദുകൾ (സുജൂദ് സഹ്വ്) ചെയ്തു. ആ സുജൂദിൽ അവൻ ഉസ്താദ് പഠിപ്പിച്ച മനോഹരമായ ദിക്റും ചൊല്ലി: "സുബ്ഹാന മൻ ലാ യനാമു വലാ യസ്ഹൂ" (ഉറങ്ങുകയോ മറക്കുകയോ ചെയ്യാത്ത അല്ലാഹു എത്രയോ പരിശുദ്ധൻ!).',
    masala: 'ഒന്നാം അത്തഹിയ്യാത്ത് മറന്ന് നേരെ നിവർന്നു നിന്നാൽ മടങ്ങി ഇരിക്കൽ ഹറാമാണ്. പകരം അവസാനം സലാം വീട്ടുന്നതിന് മുമ്പ് സുജൂദ് സഹ്വ് ചെയ്യണം. അതിൽ \'സുബ്ഹാന മൻ ലാ യനാമു വലാ യസ്ഹൂ\' എന്ന് ചൊല്ലുന്നത് ഉചിതമാണ്. (ഫത്ഹുൽ മുഈൻ)'
  },
  {
    tier: 1, title: '11. ഉമ്മയുടെ നെയ്യ് പാത്രവും കുഞ്ഞെലിയും', emoji: '🍯🐭', bg: 'from-amber-50 to-white',
    text: 'തണുപ്പുള്ള ഒരു പ്രഭാതത്തിൽ ഉമ്മ അടുക്കളയിൽ നോക്കുമ്പോൾ, കട്ടിയായി (ഉറഞ്ഞു) ഇരുന്ന നെയ്യ് പാത്രത്തിന് മുകളിൽ ഒരു ചെറിയ എലി ചത്തു കിടക്കുന്നു! കുഞ്ഞു ഫാത്തിമ സങ്കടത്തോടെ പറഞ്ഞു: "ഉമ്മാ, ഇനി ഈ പാത്രത്തിലെ നെയ്യ് മുഴുവൻ കളയേണ്ടി വരുമോ?" ഉമ്മ സ്നേഹത്തോടെ മകളെ അടുത്തു വിളിച്ചു പറഞ്ഞു: "ഇല്ല മോളേ, ഇതൊരു പ്രധാനപ്പെട്ട ഫിഖ്ഹ് മസ്അലയാണ്. നെയ്യ് ഇപ്പോൾ ദ്രാവകമല്ല, കട്ടിയായി (ജാമിദായി) ഇരിക്കുകയാണ്. അതിനാൽ ആ എലിയെയും അതിനോട് തൊട്ടുനിൽക്കുന്ന ചുറ്റുമുള്ള അൽപം നെയ്യും കോരി ദൂരെ കളഞ്ഞാൽ മതി. ബാക്കിയുള്ള നെയ്യ് മുഴുവൻ ശുദ്ധമാണ്, നമുക്ക് ഭക്ഷണത്തിന് ഉപയോഗിക്കാം. എന്നാൽ ഇതേ എലി ഉരുകിയ നെയ്യിലോ എണ്ണയിലോ ആയിരുന്നു വീണിരുന്നതെങ്കിൽ ആ ദ്രാവകം മുഴുവൻ നജസായി പോയേനെ!" ഫാത്തിമയ്ക്ക് ഈ വ്യത്യാസം വളരെ പെട്ടെന്ന് മനസ്സിലായി.',
    masala: 'കട്ടിയുള്ള (ജാമിദായ) ഭക്ഷണത്തിൽ നജസ് വീണാൽ ആ നജസും അതിനോട് സ്പർശിച്ച ഭാഗവും നീക്കം ചെയ്താൽ ബാക്കിയുള്ളത് ശുദ്ധമായിരിക്കും. എന്നാൽ ദ്രാവകങ്ങളിൽ നജസ് വീണാൽ അത് ശുദ്ധീകരിക്കാൻ പ്രയാസമാണ്. (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 2, title: '12. ഉമറിന്റെ കുളത്തിലെ മീൻ കച്ചവടം', emoji: '🐟🤝', bg: 'from-teal-50 to-white',
    text: 'ഉമറിന്റെ വീട്ടുമുറ്റത്ത് ഒരു വലിയ കുളമുണ്ടായിരുന്നു. അതിൽ നിറയെ മീനുകളുമുണ്ട്. ഒരു ദിവസം കൂട്ടുകാരനായ ഹാമിദ് വന്ന് പറഞ്ഞു: "ഉമർ, ഈ കുളത്തിലുള്ള ഒരു വലിയ മീനിനെ എനിക്ക് 100 രൂപയ്ക്ക് വിൽക്കാമോ?" ഉമർ ചിന്തിച്ചു: "കുളം വളരെ വലുതാണ്, മീൻ ഇപ്പോൾ വെള്ളത്തിനടിയിൽ നീന്തുകയാണ്. പിടിച്ചെടുക്കാൻ കഴിയാത്ത മീനിനെ ഇപ്പോൾ വിൽക്കാൻ പറ്റുമോ?" അവർ ഉപ്പയോട് ചോദിച്ചപ്പോൾ ഉപ്പ പറഞ്ഞു: "മക്കളേ, ഇസ്‌ലാമിൽ കച്ചവടം ശരിയാകണമെങ്കിൽ വിൽക്കുന്ന സാധനം കൈമാറാൻ കഴിയുന്നതായിരിക്കണം. വലിയ കുളത്തിലെ മീനോ ആകാശത്ത് പറക്കുന്ന പക്ഷിയോ പിടിച്ചെടുക്കാതെ വിൽക്കാൻ പാടില്ല. പിന്നെ, സാധനം പിടിച്ചു തന്ന് കച്ചവടം ഉറപ്പിച്ചാലും നിങ്ങൾ ആ സ്ഥലത്ത് നിന്ന് പിരിയുന്നത് വരെ കച്ചവടം വേണ്ടെന്ന് വെക്കാൻ രണ്ടുപേർക്കും അവകാശമുണ്ട് (ഖിയാറുൽ മജ്ലിസ്). അതുപോലെ പരസ്പരം സമ്മതിച്ചാൽ 3 ദിവസം വരെ തിരിച്ചുനൽകാനുള്ള അവധിയും (ഖിയാറു ശർത്ത്) വെക്കാവുന്നതാണ്."',
    masala: 'കൈമാറാൻ സാധിക്കാത്തവ (വലിയ കുളത്തിലെ മീൻ, ആകാശത്തെ പക്ഷി) വിൽക്കൽ സ്വഹീഹല്ല. കച്ചവട സദസ്സിൽ നിന്ന് പിരിയുന്നത് വരെ \'ഖിയാറുൽ മജ്ലിസും\', സമ്മതപ്രകാരം 3 ദിവസം വരെ \'ഖിയാറു ശർത്തും\' അനുവദനീയമാണ്. (ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 3, title: '13. ഹാമിദിന്റെ സ്വർണ്ണവും പഴയ നിധിയും', emoji: '🪙✨', bg: 'from-amber-50 to-white',
    text: 'ഹാമിദ് ഉപ്പയോട് ചോദിച്ചു: "ഉപ്പാ, നമ്മുടെ കൈയിലുള്ള സ്വർണ്ണത്തിന് സകാത്ത് നൽകാൻ ഒരു വർഷം തികയണം എന്ന് പഠിച്ചിട്ടുണ്ടല്ലോ. എന്നാൽ ഉപ്പയുടെ കൂട്ടുകാരൻ പറമ്പ് കിളച്ചപ്പോൾ പണ്ടത്തെ ഒരു സ്വർണ്ണ നിധി കിട്ടിയപ്പോൾ അന്നുതന്നെ സകാത്ത് കൊടുത്തല്ലോ, അതെന്താ?" ഉപ്പ ചിരിച്ചുകൊണ്ട് പറഞ്ഞു: "മോനേ, സാധാരണ സ്വർണ്ണത്തിന് 85 ഗ്രാം തികഞ്ഞ് ഒരു വർഷം (ഹൗൽ) പൂർത്തിയായാലേ 2.5% സകാത്ത് നൽകേണ്ടതുള്ളൂ. എന്നാൽ ഇസ്‌ലാമിന് മുമ്പുള്ള കാലത്തെ കുഴിച്ചെടുത്ത നിധിക്ക് (റികാസ്) ഒരു വർഷം കാത്തിരിക്കേണ്ടതില്ല; കിട്ടിയ ഉടനെ തന്നെ അഞ്ചിലൊന്ന് (20%) പാവങ്ങൾക്ക് സകാത്തായി നൽകണം!"',
    masala: 'സാധാരണ സ്വർണ്ണത്തിന് (85 ഗ്രാം) വർഷം തികഞ്ഞാൽ 2.5% സകാത്ത്; നിധി (റികാസ്) കിട്ടിയാൽ വർഷം കാത്തിരിക്കാതെ ഉടൻ 20% സകാത്ത്! (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 2, title: '14. ബിലാലിന്റെ ഇമാമും അഞ്ചാമത്തെ റക്അത്തും', emoji: '🕌⏳', bg: 'from-sky-50 to-white',
    text: 'മഗ്രിബ് അല്ലെങ്കിൽ ഇശാഅ് ജമാഅത്തിൽ ബിലാൽ രണ്ടാമത്തെ റക്അത്തിലാണ് വന്നുചേർന്നത് (മസ്ബൂഖ്). നാലാമത്തെ റക്അത്ത് കഴിഞ്ഞ് അത്തഹിയ്യാത്തിൽ ഇരിക്കുന്നതിന് പകരം ഇമാം മറന്ന് അഞ്ചാമത്തെ റക്അത്തിലേക്ക് എഴുന്നേറ്റു! "എനിക്ക് ഇനിയും ഒരു റക്അത്ത് ബാക്കിയുണ്ടല്ലോ, അതുകൊണ്ട് ഞാൻ ഇമാമിനൊപ്പം എഴുന്നേൽക്കട്ടെ" എന്ന് ബിലാൽ കരുതി. അടുത്തുണ്ടായിരുന്ന ഉസ്താദ് നമസ്കാരശേഷം ബിലാലിനോട് പറഞ്ഞു: "മോനേ, ഇമാം മറന്ന് അഞ്ചാം റക്അത്തിലേക്ക് എഴുന്നേറ്റാൽ, മസ്ബൂഖ് ആണെങ്കിൽ പോലും മഅ്മൂം ഇമാമിനെ തുടരാൻ പാടില്ല. അവിടെ സലാം വീട്ടുകയോ (മുഫാറഖത്ത്) അല്ലെങ്കിൽ ഇമാം തിരിച്ച് സലാം വീട്ടുന്നത് വരെ ഇരുന്നിട്ട് സ്വന്തമായി ബാക്കി റക്അത്ത് പൂർത്തിയാക്കുകയോ ആണ് വേണ്ടത്."',
    masala: 'ഇമാം മറന്ന് അധിക റക്അത്തിലേക്ക് എഴുന്നേറ്റാൽ മസ്ബൂഖായ മഅ്മൂമും ഇമാമിനെ തുടരാൻ പാടില്ല. (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 2, title: '15. സൽമാന്റെ ഉംറയും മക്കയിലെ ചെടിയും', emoji: '🌿🕋', bg: 'from-emerald-50 to-white',
    text: 'ഉംറ നിർവ്വഹിച്ച് മുടി വെട്ടി ഇഹ്റാമിൽ നിന്ന് ഒഴിവായ ശേഷം സൽമാൻ മക്കയിലെ ഒരു കുന്നിൻ ചരിവിലൂടെ നടക്കുകയായിരുന്നു. അവിടെ കണ്ട ഒരു മനോഹരമായ കാട്ടുചെടി പറിക്കാൻ സൽമാൻ കൈ നീട്ടിയപ്പോൾ ഉമ്മ തടഞ്ഞു: "മോനേ, അത് പറിക്കരുത്!" സൽമാൻ ചോദിച്ചു: "ഉമ്മാ, ഞാൻ ഉംറ കഴിഞ്ഞ് ഇഹ്റാമിൽ നിന്ന് ഒഴിവായതല്ലേ?" ഉമ്മ പറഞ്ഞു: "അതെ, പക്ഷേ മക്കയുടെ ഹറം പരിധിയിലുള്ള സ്വാഭാവിക ചെടികളും മരങ്ങളും മുറിക്കുന്നതും അവിടുത്തെ കാട്ടുമൃഗങ്ങളെ വേട്ടയാടുന്നതും ഇഹ്റാമില്ലാത്തവർക്ക് പോലും ഹറാമാണ്. ഇദ്ഖിർ പുല്ലും മുള്ളും മൃഗങ്ങൾക്കുള്ള തീറ്റയുമല്ലാതെ മറ്റൊന്നും ഇവിടെ നിന്ന് പറിക്കാൻ പാടില്ല!"',
    masala: 'മക്ക, മദീന ഹറം പരിധികളിലെ ചെടികളും മൃഗങ്ങളും ഇഹ്റാമില്ലാത്തവർക്കും സംരക്ഷിക്കപ്പെട്ടവയാണ്. (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 1, title: '16. കുഞ്ഞു ഫാത്തിമയുടെ പെരുന്നാൾ തക്ബീർ', emoji: '🌙🗣️', bg: 'from-orange-50 to-white',
    text: 'ബലിപെരുന്നാളിന്റെ രണ്ടാം ദിവസം പള്ളിയിൽ ഒരു ജനാസ നമസ്കാരം നടന്നു. നമസ്കാരം കഴിഞ്ഞയുടൻ ആളുകൾ എല്ലാവരും ഉറക്കെ "അല്ലാഹു അക്ബർ, അല്ലാഹു അക്ബർ..." എന്ന് തക്ബീർ ചൊല്ലുന്നത് കണ്ട് കുഞ്ഞു ഫാത്തിമയ്ക്ക് ആശ്ചര്യമായി. "ഉപ്പാ, ജനാസ നമസ്കാരത്തിന് ശേഷവും പെരുന്നാൾ തക്ബീർ ചൊല്ലുമോ?" ഉപ്പ സ്നേഹത്തോടെ പറഞ്ഞു: "തീർച്ചയായും മോളേ! അറഫാ ദിനത്തിലെ സുബ്ഹി മുതൽ അയ്യാമുത്തശ്രീഖിന്റെ അവസാന ദിവസത്തെ അസ്വർ വരെ ഫർള് നമസ്കാരങ്ങൾക്ക് ശേഷം മാത്രമല്ല, സുന്നത്ത് നമസ്കാരങ്ങൾക്കും ജനാസ നമസ്കാരത്തിനും ശേഷവും തക്ബീർ ചൊല്ലൽ സുന്നത്താണ്!"',
    masala: 'ബലിപെരുന്നാളിന്റെ തക്ബീർ (മുഖയ്യദ്) ഫർളിന് ശേഷം മാത്രമല്ല, ജനാസ ഉൾപ്പെടെ എല്ലാ നമസ്കാരങ്ങൾക്ക് ശേഷവും സുന്നത്താണ്. (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  },
  {
    tier: 2, title: '17. യൂസുഫിന്റെ നേർച്ചയും മൂന്ന് പള്ളികളും', emoji: '🕌📍', bg: 'from-indigo-50 to-white',
    text: 'യൂസുഫിന്റെ ഉപ്പാപ്പ പണ്ട് അസുഖം മാറിയാൽ \'മസ്ജിദുൽ അഖ്സയിൽ\' പോയി രണ്ട് റക്അത്ത് നമസ്കരിക്കാം എന്ന് നേർച്ചയാക്കിയിരുന്നു. പിന്നീട് ഉംറയ്ക്ക് പോകാൻ അവസരം ലഭിച്ചപ്പോൾ ഉപ്പാപ്പയ്ക്ക് സംശയമായി: "ഞാൻ മസ്ജിദുൽ ഹറാമിൽ നമസ്കരിച്ചാൽ എന്റെ നേർച്ച വീടുമോ?" പള്ളിയിലെ ഇമാം പറഞ്ഞു: "ഉപ്പാപ്പാ, ഇസ്‌ലാമിലെ മൂന്ന് പുണ്യ പള്ളികളിൽ ഏറ്റവും ശ്രേഷ്ഠം മസ്ജിദുൽ ഹറാം ആണ്, പിന്നെ മദീനയിലെ മസ്ജിദുന്നബവി, പിന്നെ മസ്ജിദുൽ അഖ്സ. അതിനാൽ അഖ്സയിലെ നേർച്ച മക്കയിലോ മദീനയിലോ നമസ്കരിച്ചാൽ വീടും; എന്നാൽ മക്കയിലെ നേർച്ച മദീനയിലോ അഖ്സയിലോ നമസ്കരിച്ചാൽ വീടില്ല!"',
    masala: 'ശ്രേഷ്ഠത കൂടിയ പള്ളിയിൽ നമസ്കരിച്ചാൽ താഴെയുള്ള പുണ്യ പള്ളിയിലെ നേർച്ച വീടും; തിരിച്ചില്ല. (ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹ്)'
  }
];

function toggleStoryRead(idx) {
  if (!Array.isArray(profile.readStories)) profile.readStories = [];
  const pos = profile.readStories.indexOf(idx);
  if (pos >= 0) {
    profile.readStories.splice(pos, 1);
  } else {
    profile.readStories.push(idx);
    playChime('success');
    showToast('കഥ വായിച്ചതായി അടയാളപ്പെടുത്തി! ✅');
  }
  saveProfile();
  renderStories();
}

function renderStories() {
  const tier = getUserTier();
  const visible = storiesData.filter(s => s.tier <= tier);
  const readSet = new Set(Array.isArray(profile.readStories) ? profile.readStories : []);
  const readVisibleCount = visible.filter(s => readSet.has(storiesData.indexOf(s))).length;
  const countEl = document.getElementById('stories-read-count');
  if (countEl) countEl.textContent = `${readVisibleCount} / ${visible.length} വായിച്ചു`;

  const grid = document.getElementById('stories-grid');
  grid.innerHTML = visible.map((s) => {
    const idx = storiesData.indexOf(s);
    const isRead = readSet.has(idx);
    const masalaBox = s.masala ? `
      <div class="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs sm:text-sm text-emerald-950 leading-relaxed">
        <strong class="text-emerald-800">📌 കഥയിലെ മസ്അല:</strong> ${s.masala}
      </div>` : '';
    const btnCls = isRead
      ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
      : 'bg-white hover:bg-emerald-50 text-slate-700 border-slate-300';
    return `
      <div class="bg-gradient-to-br ${s.bg} rounded-3xl p-6 border ${isRead ? 'border-emerald-400' : 'border-slate-200'} shadow-sm flex flex-col justify-between gap-4 transition">
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <span class="text-3xl">${s.emoji}</span>
            <button type="button" onclick="toggleStoryRead(${idx})" aria-pressed="${isRead}"
              class="px-3.5 py-1.5 rounded-full border font-bold text-xs shadow-sm transition ${btnCls}">
              ${isRead ? '✅ വായിച്ചു' : '○ വായിച്ചു'}
            </button>
          </div>
          <h3 class="text-lg font-extrabold text-slate-900">${s.title}</h3>
          <p class="text-sm sm:text-base text-slate-700 leading-relaxed">${s.text}</p>
          ${masalaBox}
        </div>
      </div>`;
  }).join('');
}

// ============================================================================
// 7. WUDU & SALAH DATA + INTERACTIVE SVG RENDERER
// ============================================================================
function floorShadow(cx = 180, cy = 204, rx = 62) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="8" fill="#0F172A" opacity="0.08"/>`;
}
function headFront(cx, cy, highlightFace = false) {
  const cap = charType === 'girl'
    ? `<path d="M${cx - 24} ${cy + 20} Q${cx - 26} ${cy - 28} ${cx} ${cy - 28} Q${cx + 26} ${cy - 28} ${cx + 24} ${cy + 20} Z" fill="#F1F5F9" stroke="#1E293B" stroke-width="2.2"/>`
    : `<path d="M${cx - 19} ${cy - 9} Q${cx - 18} ${cy - 26} ${cx} ${cy - 26} Q${cx + 18} ${cy - 26} ${cx + 19} ${cy - 9} Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>`;
  return `${cap}
    <circle cx="${cx}" cy="${cy}" r="19" fill="${highlightFace ? '#FDBA74' : '#F3C6A5'}" stroke="${highlightFace ? '#EF5A29' : '#1E293B'}" stroke-width="${highlightFace ? '3' : '2.2'}"/>
    ${highlightFace ? `<circle class="coral-glow" cx="${cx}" cy="${cy}" r="19" fill="#EF5A29" opacity="0.45"/>` : ''}
    <circle cx="${cx - 6.5}" cy="${cy - 1}" r="2.4" fill="#1E293B"/><circle cx="${cx + 6.5}" cy="${cy - 1}" r="2.4" fill="#1E293B"/>
    <path d="M${cx - 4} ${cy + 8} Q${cx} ${cy + 11} ${cx + 4} ${cy + 8}" stroke="#1E293B" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
}
function headSide(cx, cy) {
  if (charType === 'girl') {
    return `<path d="M${cx - 20} ${cy + 18} Q${cx - 22} ${cy - 22} ${cx + 2} ${cy - 22} Q${cx + 18} ${cy - 22} ${cx + 16} ${cy + 16} Z" fill="#F1F5F9" stroke="#1E293B" stroke-width="2.2"/>
      <circle cx="${cx + 4}" cy="${cy}" r="16" fill="#F3C6A5" stroke="#1E293B" stroke-width="2"/>
      <circle cx="${cx + 11}" cy="${cy - 1}" r="2.3" fill="#1E293B"/>`;
  }
  return `<circle cx="${cx}" cy="${cy}" r="18" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
    <path d="M${cx - 17} ${cy - 8} Q${cx - 15} ${cy - 23} ${cx} ${cy - 23} Q${cx + 15} ${cy - 23} ${cx + 16} ${cy - 8} Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="2.2"/>
    <circle cx="${cx + 9}" cy="${cy - 1}" r="2.3" fill="#1E293B"/>`;
}

const wuduSteps = [
  {
    id: 'wudu_01_mouth_nose', num: 1, short: 'വായയും മൂക്കും', badge: 'സുന്നത്ത്', badgeType: 'sunnat', file: 'wudu_01_mouth_nose.mp4',
    title: '1. ബിസ്‌മിയും വായയും മൂക്കും കഴുകലും',
    desc: '<strong>ബിസ്‌മില്ലാഹ്</strong> ചൊല്ലി ഇരു മുൻകൈകളും കഴുകിയ ശേഷം, <strong>വായിൽ വെള്ളം കൊപ്ലിച്ചു തുപ്പലും മൂക്കിൽ വെള്ളം കയറ്റി ചീറ്റലും</strong> (3 തവണ) സുന്നത്താണ്.',
    tip: 'മുഖം കഴുകുന്നതിന് മുമ്പ് തന്നെയാണ് വായയും മൂക്കും കഴുകേണ്ടത്.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing at a minimal white ablution tap, 3/4 front-side angle, pure light neutral studio background. Gently rinsing mouth and nose with clear water from cupped right palm for Wudu. Subtle glowing coral-orange (#EF5A29) highlight around mouth and nose area. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 56)}<path d="M142 138 H218 L210 200 H150 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/>${headFront(180, 94, false)}<ellipse class="coral-glow" cx="180" cy="100" rx="11" ry="8" fill="#EF5A29" opacity="0.7"/><path class="w-drop-1" d="M174 106 C174 106 169 113 169 117 a5 5 0 0 0 10 0 c0-4-5-11-5-11Z" fill="#0284C7"/><path class="w-drop-2" d="M188 106 C188 106 183 113 183 117 a5 5 0 0 0 10 0 c0-4-5-11-5-11Z" fill="#38BDF8"/></svg>`
  },
  {
    id: 'wudu_02_face', num: 2, short: 'നിയ്യത്തും മുഖവും', badge: 'ഫർള്', badgeType: 'farl', file: 'wudu_02_face.mp4',
    title: '2. നിയ്യത്തും മുഖം കഴുകലും',
    desc: 'മുഖം കഴുകിത്തുടങ്ങുമ്പോൾ <strong>"വുളൂഇന്റെ ഫർള് ഞാൻ വീട്ടുന്നു"</strong> എന്ന് മനസ്സിൽ കരുതുക. നെറ്റിയിലെ മുടി മുതൽ താടിയെല്ലിന്റെ അറ്റം വരെയും ഇരു ചെവികൾക്കിടയിലും വെള്ളം ഒലിപ്പിച്ച് കഴുകുക.',
    tip: 'വെള്ളം മുഖത്തിലൂടെ ഒഴുകിയിറങ്ങണം (ഫത്ഹുൽ മുഈൻ).',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing at a minimal white ablution tap, 3/4 front-side angle, pure light neutral studio background. Scooping clear water in both palms and washing the entire face from hairline to chin and ear to ear. Subtle glowing coral-orange (#EF5A29) outline highlighting the face boundary. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 56)}<path d="M142 132 H218 L210 200 H150 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/>${headFront(180, 88, true)}<path class="w-drop-1" d="M164 82 C164 82 159 89 159 93 a5 5 0 0 0 10 0 c0-4-5-11-5-11Z" fill="#0284C7"/><path class="w-drop-2" d="M180 76 C180 76 175 83 175 87 a5 5 0 0 0 10 0 c0-4-5-11-5-11Z" fill="#38BDF8"/><path class="w-drop-3" d="M196 82 C196 82 191 89 191 93 a5 5 0 0 0 10 0 c0-4-5-11-5-11Z" fill="#0284C7"/></svg>`
  },
  {
    id: 'wudu_03_arms', num: 3, short: 'കൈകൾ', badge: 'ഫർള്', badgeType: 'farl', file: 'wudu_03_arms.mp4',
    title: '3. രണ്ടു കൈകളും മുട്ടുൾപ്പെടെ കഴുകൽ',
    desc: 'രണ്ടു കൈകളും വിരലറ്റം മുതൽ <strong>കൈമുട്ട് ഉൾപ്പെടെ</strong> വെള്ളം ഒലിപ്പിച്ച് കഴുകുക. ആദ്യം വലതുകൈയും പിന്നെ ഇടതുകൈയും കഴുകുക.',
    tip: 'നഖത്തിനടിയിൽ അഴുക്കില്ലെന്ന് ഉറപ്പുവരുത്തുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR} with sleeves neatly rolled above the elbows, standing at a minimal white ablution tap, 3/4 front-side angle, pure light neutral studio background. Washing the right arm from fingertips past the elbow, then left arm. Glowing coral-orange (#EF5A29) highlight illuminating hand, forearm, and elbow. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 70)}<path d="M90 154 L180 112 L258 72" stroke="#F3C6A5" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/><path class="coral-glow" d="M90 154 L180 112 L258 72" stroke="#EF5A29" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity="0.5"/><path d="M90 154 L180 112 L258 72" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path class="w-wave" d="M90 154 L180 112 L258 72" stroke="#0284C7" stroke-width="5" stroke-linecap="round"/><circle cx="180" cy="112" r="18" stroke="#EF5A29" stroke-width="3" stroke-dasharray="5 4" fill="none"/></svg>`
  },
  {
    id: 'wudu_04_head', num: 4, short: 'തല തടവൽ', badge: 'ഫർള്', badgeType: 'farl', file: 'wudu_04_head.mp4',
    title: '4. തല തടവൽ (മസ്ഹ്)',
    desc: 'തലയുടെ അൽപമെങ്കിലും നനഞ്ഞ കൈകൊണ്ട് തടവുക (ഫർള്). തല മുഴുവൻ തടവലും ശേഷം ചെവികൾ തടവലും സുന്നത്താണ്.',
    tip: 'നനഞ്ഞ കൈകൾ മുന്നിൽ നിന്ന് പിന്നിലേക്കും തിരിച്ചു മുന്നിലേക്കും തടവുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing at a minimal white ablution tap, 3/4 front-side angle, pure light neutral studio background. Smoothly wiping wet palms over the top of the head (Masah) for Wudu. Glowing coral-orange (#EF5A29) highlight across the front hairline and crown. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 56)}<path d="M142 146 H218 L210 200 H150 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/>${headFront(180, 108, false)}<path class="coral-glow" d="M158 92 Q180 68 202 92" stroke="#EF5A29" stroke-width="10" stroke-linecap="round" fill="none"/><g class="anim-wipe"><rect x="160" y="64" width="40" height="14" rx="7" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/></g></svg>`
  },
  {
    id: 'wudu_05_feet', num: 5, short: 'കാലുകൾ', badge: 'ഫർള്', badgeType: 'farl', file: 'wudu_05_feet.mp4',
    title: '5. രണ്ടു കാലുകളും ഞെരിയാണി ഉൾപ്പെടെ കഴുകൽ',
    desc: 'രണ്ടു കാലുകളും <strong>ഞെരിയാണി (കണങ്കാലിലെ ഇരുവശത്തുമുള്ള മുഴ) ഉൾപ്പെടെ</strong> വെള്ളം ഒലിപ്പിച്ച് കഴുകുക.',
    tip: 'കാൽവിരലുകൾക്കിടയിൽ ഇടതുകൈയുടെ ചെറുവിരൽ കൊണ്ട് ഉരച്ചു കഴുകൽ സുന്നത്താണ്.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, seated beside a low white ablution tap, 3/4 side angle, pure light neutral studio background. Washing right foot up past the ankle bones, then left foot. Glowing coral-orange (#EF5A29) highlight illuminating foot and ankle. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 204, 68)}<path d="M156 54 V134 Q156 154 176 154 H228 Q238 154 238 164 Q238 174 226 174 H154 Q134 174 134 150 V54 Z" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.4"/><path class="coral-glow" d="M156 112 V134 Q156 154 176 154 H228 Q238 154 238 164 Q238 174 226 174 H154 Q134 174 134 150 V112 Z" fill="#EF5A29" opacity="0.5"/><path class="w-wave" d="M145 106 V150 Q145 164 172 164 H228" stroke="#0284C7" stroke-width="5" stroke-linecap="round"/><circle cx="146" cy="134" r="8" fill="#EF5A29" stroke="#FFF" stroke-width="2"/></svg>`
  },
  {
    id: 'wudu_06_tartib', num: 6, short: 'തർത്തീബ്', badge: 'ഫർള്', badgeType: 'farl', file: 'wudu_06_tartib.mp4',
    title: '6. തർത്തീബ് (ക്രമം പാലിക്കൽ)',
    desc: 'ആദ്യം <strong>മുഖം</strong> (നിയ്യത്തോടെ), പിന്നെ <strong>കൈകൾ</strong>, പിന്നെ <strong>തല</strong>, ഒടുവിൽ <strong>കാലുകൾ</strong> എന്ന കൃത്യമായ ക്രമത്തിൽ തന്നെ വുളൂഅ് ചെയ്യൽ ഫർളാണ്.',
    tip: 'ക്രമം തെറ്റിയാൽ വുളൂഅ് ശരിയാകില്ല.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, full-body 3/4 front view, pure light neutral studio background. Standing calm while glowing coral-orange (#EF5A29) highlights illuminate Wudu zones sequentially top-to-bottom: face, arms to elbows, head, feet to ankles. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none"><rect x="44" y="42" width="110" height="54" rx="14" fill="#FFF7ED" stroke="#EF5A29" stroke-width="2.5"/><text x="99" y="75" text-anchor="middle" fill="#9A3412" font-size="14" font-weight="bold">1. മുഖം</text><path d="M160 69 H198" stroke="#EF5A29" stroke-width="3" stroke-linecap="round"/><rect x="204" y="42" width="110" height="54" rx="14" fill="#FFF7ED" stroke="#EF5A29" stroke-width="2.5"/><text x="259" y="75" text-anchor="middle" fill="#9A3412" font-size="14" font-weight="bold">2. കൈകൾ</text><path d="M259 102 V126" stroke="#EF5A29" stroke-width="3" stroke-linecap="round"/><rect x="204" y="132" width="110" height="54" rx="14" fill="#FFF7ED" stroke="#EF5A29" stroke-width="2.5"/><text x="259" y="165" text-anchor="middle" fill="#9A3412" font-size="14" font-weight="bold">3. തല</text><path d="M198 159 H160" stroke="#EF5A29" stroke-width="3" stroke-linecap="round"/><rect class="coral-glow" x="44" y="132" width="110" height="54" rx="14" fill="#EF5A29"/><text x="99" y="165" text-anchor="middle" fill="#FFFFFF" font-size="14" font-weight="bold">4. കാലുകൾ</text></svg>`
  }
];

const salahSteps = [
  {
    id: 'salah_01_takbir', num: 1, short: 'തക്ബീർ', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_01_takbir.mp4', audioKey: 'dhikr_takbir',
    title: '1. നിയ്യത്തും തക്ബീറത്തുൽ ഇഹ്റാമും',
    desc: 'ഖിബ്‌ലയ്ക്ക് നേരെ നിന്ന് നിയ്യത്ത് ചെയ്ത്, രണ്ടു കൈകളും ചുമലുകൾക്കും ചെവികൾക്കും നേരെ ഉയർത്തി <strong>"അല്ലാഹു അക്ബർ"</strong> എന്ന് പറയുക.',
    arabic: 'اللَّهُ أَكْبَرُ', pron: 'അല്ലാഹു അക്ബർ', meaning: 'അല്ലാഹു ഏറ്റവും വലിയവനാണ്.',
    tip: 'ഉള്ളംകൈകൾ ഖിബ്‌ലയ്ക്ക് നേരെയാകൽ സുന്നത്താണ്.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing upright on a plain white prayer mat, 3/4 front-side angle, pure light neutral studio background. Smoothly raising both open hands to shoulder level with palms forward and thumbs near earlobes for Takbir, pausing, then lowering. Coral-orange (#EF5A29) highlight on raised palms. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 50)}<rect x="164" y="164" width="12" height="36" rx="6" fill="#334155"/><rect x="184" y="164" width="12" height="36" rx="6" fill="#334155"/><path d="M154 96 H206 L212 172 H148 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/><g class="anim-takbeer-l"><path d="M158 104 L132 104 L132 76" stroke="#F8FAFC" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M158 104 L132 104 L132 76" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><ellipse class="coral-glow" cx="132" cy="68" rx="8" ry="10" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/></g><g class="anim-takbeer-r"><path d="M202 104 L228 104 L228 76" stroke="#F8FAFC" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M202 104 L228 104 L228 76" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/><ellipse class="coral-glow" cx="228" cy="68" rx="8" ry="10" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/></g>${headFront(180, 72, false)}</svg>`
  },
  {
    id: 'salah_02_qiyam', num: 2, short: 'ഖിയാം', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_02_qiyam.mp4', audioKey: 'dhikr_fatihah',
    title: '2. ഖിയാമും സൂറത്തുൽ ഫാതിഹയും',
    desc: 'നേരെ നിന്ന് വലതു കൈയുടെ തള്ളവിരലും ചെറുവിരലും കൊണ്ട് ഇടതു കൈയുടെ മണിബന്ധം പിടിച്ച് ബാക്കി മൂന്ന് വിരലുകൾ കൈത്തണ്ടയുടെ മുകളിൽ നിവർത്തി <strong>നെഞ്ചിന് താഴെയും പൊക്കിളിന് മുകളിലുമായി</strong> വെക്കുക. ഫാതിഹ ഓതുക.',
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ ۝ الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', pron: 'ബിസ്‌മില്ലാഹിർറഹ്‌മാനിർറഹീം. അൽഹംദുലില്ലാഹി റബ്ബിൽ ആലമീൻ...', meaning: 'പരമകാരുണികനും കരുണാനിധിയുമായ അല്ലാഹുവിന്റെ നാമത്തിൽ.',
    tip: 'സുജൂദ് ചെയ്യുന്ന സ്ഥലത്തേക്ക് ശാന്തമായി നോക്കി നിൽക്കുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing completely upright on a plain white prayer mat, 3/4 front-side medium-full shot so hand details are clearly visible, pure light neutral studio background. Arms folded below chest and above navel in exact Fathul Mueen Qiyam grip: right thumb and right pinky wrap around to hold the left wrist, while the three middle fingers (index, middle, ring) lie flat and stretched straight along the top of the left forearm. Subtle breathing motion, coral-orange (#EF5A29) highlight on folded hands. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 206, 50)}<rect x="164" y="164" width="12" height="36" rx="6" fill="#334155"/><rect x="184" y="164" width="12" height="36" rx="6" fill="#334155"/><g class="anim-breathe"><path d="M154 96 H206 L212 172 H148 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/><path d="M156 106 L146 128 L176 128" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M204 106 L214 128 L184 128" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round" fill="none"/><rect class="coral-glow" x="164" y="121" width="32" height="14" rx="7" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/>${headFront(180, 72, false)}</g></svg>`
  },
  {
    id: 'salah_03_ruku', num: 3, short: 'റുകൂഅ്', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_03_ruku.mp4', audioKey: 'dhikr_ruku',
    title: '3. റുകൂഅ് (90° കുനിയൽ)',
    desc: 'കൈകൾ കാൽമുട്ടുകളിൽ അമർത്തിപ്പിടിച്ച് <strong>മുതുകും പിരടിയും 90° നേരെ</strong> കുനിയുക. അൽപനേരം അടങ്ങി നിൽക്കുക.',
    arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ وَبِحَمْدِهِ', pron: 'സുബ്‌ഹാന റബ്ബിയൽ അളീമി വബിഹംദിഹി (3 തവണ)', meaning: 'അത്യുന്നതനായ എന്റെ രക്ഷിതാവിന്റെ പരിശുദ്ധിയെ ഞാൻ വാഴ്ത്തുന്നു.',
    tip: 'മുതുക് ഒരു മേശപ്പുറം പോലെ നേരെ പിടിക്കുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, standing on a plain white prayer mat, 3/4 side angle, pure light neutral studio background. Smooth loop: bending cleanly at the hips into a strict 90-degree flat horizontal Ruku posture with back and neck level like a tabletop, palms gripping kneecaps, pausing, then returning upright. Straight glowing coral-orange (#EF5A29) alignment bar along the flat back. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(174, 206, 62)}<path d="M148 146 V198 H164" stroke="#334155" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><g class="anim-ruku"><rect x="138" y="116" width="84" height="34" rx="15" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.3"/><line class="coral-glow" x1="146" y1="116" x2="218" y2="116" stroke="#EF5A29" stroke-width="7" stroke-linecap="round"/><path d="M208 136 L158 172" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/><circle class="coral-glow" cx="156" cy="174" r="8" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/>${headSide(236, 132)}</g></svg>`
  },
  {
    id: 'salah_04_itidal', num: 4, short: 'ഇഅ്തിദാൽ', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_04_itidal.mp4', audioKey: 'dhikr_itidal',
    title: '4. ഇഅ്തിദാൽ (നിവർന്നു നിൽക്കൽ)',
    desc: 'റുകൂഇൽ നിന്ന് പൂർണ്ണമായി നിവർന്നു നിന്ന് അൽപനേരം അടങ്ങി നിൽക്കുക.',
    arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ — رَبَّنَا لَكَ الْحَمْدُ', pron: 'സമിഅല്ലാഹു ലിമൻ ഹമിദഹ് — റബ്ബനാ ലകൽ ഹംദ്', meaning: 'അല്ലാഹുവിനെ സ്തുതിച്ചവന്റെ സ്തുതി അവൻ സ്വീകരിക്കട്ടെ.',
    tip: 'ശരിക്ക് നിവർന്നു നിൽക്കൽ ഫർളാണ്.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, on a plain white prayer mat, 3/4 side angle, pure light neutral studio background. Smoothly rising from Ruku into a completely straight upright standing posture (Itidal). Coral-orange (#EF5A29) vertical alignment highlight along the straight spine. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(170, 206, 52)}<path d="M162 146 V198 H176" stroke="#334155" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><g class="anim-itidal"><rect x="148" y="92" width="32" height="62" rx="14" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/><line class="coral-glow" x1="152" y1="98" x2="152" y2="148" stroke="#EF5A29" stroke-width="6" stroke-linecap="round"/><path d="M164 102 V154" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>${headSide(164, 70)}</g></svg>`
  },
  {
    id: 'salah_05_sujud', num: 5, short: 'സുജൂദ്', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_05_sujud.mp4', audioKey: 'dhikr_sujood',
    title: '5. സുജൂദ് (7 അവയവങ്ങൾ നിലത്തുവെക്കൽ)',
    desc: '<strong>നെറ്റി, 2 കൈവെള്ളകൾ, 2 കാൽമുട്ടുകൾ, 2 കാൽവിരലുകളുടെ ഉൾഭാഗം</strong> (ആകെ 7 അവയവങ്ങൾ) നിലത്തു മുട്ടിക്കുക.',
    arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى وَبِحَمْدِهِ', pron: 'സുബ്‌ഹാന റബ്ബിയൽ അഅ്‌ലാ വബിഹംദിഹി (3 തവണ)', meaning: 'അത്യുന്നതനായ എന്റെ രക്ഷിതാവിന്റെ പരിശുദ്ധിയെ ഞാൻ വാഴ്ത്തുന്നു.',
    tip: 'കൈമുട്ടുകൾ നിലത്തുനിന്ന് ഉയർത്തിപ്പിടിക്കുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, on a plain white prayer mat, 3/4 side angle, pure light neutral studio background. Smoothly prostrating into Sujood with elbows lifted off the floor. Coral-orange (#EF5A29) highlights on all 7 contact points: forehead, both palms, both knees, and curled toes of both feet. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 204, 96)}<path d="M96 196 L112 176 L160 196" stroke="#334155" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><g class="anim-sujood"><path d="M160 192 L150 148 Q190 134 226 180" stroke="#F8FAFC" stroke-width="26" stroke-linecap="round"/><path d="M160 192 L150 148 Q190 134 226 180" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M204 158 L210 176 L226 196" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="246" cy="186" r="16" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/></g><circle class="coral-glow" cx="96" cy="198" r="7" fill="#EF5A29" stroke="#FFF" stroke-width="2"/><circle class="coral-glow" cx="160" cy="198" r="7" fill="#EF5A29" stroke="#FFF" stroke-width="2"/><circle class="coral-glow" cx="226" cy="198" r="7" fill="#EF5A29" stroke="#FFF" stroke-width="2"/><circle class="coral-glow" cx="254" cy="198" r="7" fill="#EF5A29" stroke="#FFF" stroke-width="2"/></svg>`
  },
  {
    id: 'salah_06_jalsa', num: 6, short: 'ജൽസ', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_06_jalsa.mp4', audioKey: 'dhikr_jalsa',
    title: '6. ഇരു സുജൂദുകൾക്കിടയിലെ ഇരുത്തം (ജൽസ)',
    desc: 'ഒന്നാം സുജൂദിൽ നിന്ന് ഉയർന്ന് ശാന്തമായി ഇരിക്കുക. ഇരു കൈകളും തുടകളിൽ വെക്കുക.',
    arabic: 'رَبِّ اغْفِرْ لِي وَارْحَمْنِي وَاجْبُرْنِي وَارْفَعْنِي وَارْزُقْنِي وَاهْدِنِي وَعَافِنِي', pron: 'റബ്ബിഗ്‌ഫിർലീ വർഹംനീ വജ്ബുർനീ...', meaning: 'എന്റെ രക്ഷിതാവേ, എനിക്ക് പൊറുത്തുതരികയും കരുണ ചെയ്യുകയും ചെയ്യേണമേ.',
    tip: 'ശാന്തമായി ഇരുന്ന ശേഷം രണ്ടാം സുജൂദ് ചെയ്യുക.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, on a plain white prayer mat, 3/4 side angle, pure light neutral studio background. Smoothly rising from Sujood into upright Iftirash sitting (Jalsa) with both palms flat on thighs. Coral-orange (#EF5A29) highlight on upright spine and palms. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(175, 204, 68)}<path d="M126 196 H212" stroke="#334155" stroke-width="16" stroke-linecap="round"/><g class="anim-jalsa"><rect x="136" y="112" width="38" height="74" rx="15" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.3"/><path d="M158 128 L184 166 L208 172" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><ellipse class="coral-glow" cx="212" cy="173" rx="9" ry="5" fill="#EF5A29" stroke="#1E293B" stroke-width="2"/>${headSide(156, 88)}</g></svg>`
  },
  {
    id: 'salah_07_tashahhud', num: 7, short: 'അത്തഹിയ്യാത്ത്', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_07_tashahhud.mp4', audioKey: 'dhikr_tashahhud',
    title: '7. അവസാന അത്തഹിയ്യാത്തും സ്വലാത്തും',
    desc: 'അവസാന ഇരുത്തത്തിൽ ഇരുന്ന് <strong>അത്തഹിയ്യാത്തും സ്വലാത്തും</strong> ചൊല്ലുക. "ഇല്ലല്ലാഹ്" പറയുമ്പോൾ വലതു ചൂണ്ടുവിരൽ മാത്രം ഉയർത്തുക.',
    arabic: 'التَّحِيَّاتُ الْمُبَارَكَاتُ الصَّلَوَاتُ الطَّيِّبَاتُ لِلَّهِ... اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ', pron: 'അത്തഹിയ്യാത്തുൽ മുബാറകാത്തു... അല്ലാഹുമ്മ സ്വല്ലി അലാ മുഹമ്മദ്', meaning: 'എല്ലാ അഭിവാദ്യങ്ങളും ബറകത്തുകളും അല്ലാഹുവിനാണ്.',
    tip: 'വലതുകൈ തുടയിൽ തന്നെ ഉറപ്പിച്ചു വെച്ച് ചൂണ്ടുവിരൽ മാത്രം ഉയർത്തുക.',
    prompt: 'Locked static camera, frozen posture. Clean minimalist 3D animated young adult {CHAR}, seated calmly on a plain white prayer mat in Tashahhud posture, 3/4 front-side angle, pure light neutral studio background. Both forearms, wrists, and hands remain completely stationary and pressed firmly onto the thighs near the knees for the entire clip; left fingers closed flat, right pinky, ring, and middle fingers curled with thumb tucked neatly beneath the base of the pointing right index finger. Only gentle breathing, natural blink, and the soft coral-orange (#EF5A29) glow around the pointing right index finger pulses softly. No text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(175, 204, 68)}<path d="M126 196 H212" stroke="#334155" stroke-width="16" stroke-linecap="round"/><g class="anim-breathe"><rect x="136" y="112" width="38" height="74" rx="15" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.3"/><path d="M158 128 L184 166 L206 170" stroke="#1E293B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="208" cy="170" r="7" fill="#F3C6A5" stroke="#1E293B" stroke-width="2"/><g class="anim-finger"><path d="M212 168 L232 156" stroke="#EF5A29" stroke-width="5.5" stroke-linecap="round"/><circle class="coral-glow" cx="234" cy="154" r="8" stroke="#EF5A29" stroke-width="2.5" fill="none"/></g>${headSide(156, 88)}</g></svg>`
  },
  {
    id: 'salah_08_salam', num: 8, short: 'സലാം', badge: 'ഫർള്', badgeType: 'farl', file: 'salah_08_salam.mp4', audioKey: 'dhikr_salam',
    title: '8. സലാം വീട്ടൽ',
    desc: 'ആദ്യം <strong>വലതു ഭാഗത്തേക്കും</strong> (ഫർള്) പിന്നെ <strong>ഇടതു ഭാഗത്തേക്കും</strong> (സുന്നത്ത്) മുഖം തിരിച്ച് സലാം പറയുക.',
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', pron: 'അസ്സലാമു അലൈകും വറഹ്മതുല്ലാഹ്', meaning: 'നിങ്ങൾക്ക് അല്ലാഹുവിന്റെ രക്ഷയും കാരുണ്യവും ഉണ്ടാവട്ടെ.',
    tip: 'നിസ്കാരം പൂർത്തിയായി! ഇനി മാതാപിതാക്കൾക്ക് വേണ്ടി ദുആ ചെയ്യാം.',
    prompt: 'Clean minimalist 3D animated young adult {CHAR}, seated calmly on a plain white prayer mat, hands flat on thighs, 3/4 front view, pure light neutral studio background. Smooth loop: turning head respectfully to the right for first Salam, pausing, then turning left for second Salam. Coral-orange (#EF5A29) directional highlight arcs. Fixed camera, no text, no UI icons.',
    svg: () => `<svg viewBox="0 0 360 225" class="w-full h-full max-w-[360px]" fill="none">${floorShadow(180, 204, 62)}<path d="M134 196 H226" stroke="#334155" stroke-width="16" stroke-linecap="round"/><path d="M150 112 H210 L216 192 H144 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/><g class="anim-salam">${headFront(180, 84, false)}</g><path class="coral-glow" d="M134 84 H114 M120 78 L114 84 L120 90" stroke="#EF5A29" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path class="coral-glow" d="M226 84 H246 M240 78 L246 84 L240 90" stroke="#EF5A29" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  }
];

// ============================================================================
// 8. UNIFIED MEDIA CARD RENDERER + INDEXEDDB + ADMIN MEDIA MANAGER
// ============================================================================
const IDB_NAME = 'KunjuFiqhMediaV2';
const IDB_STORE = 'media';
let idb = null;
const localMedia = {};
let cloudUrls = {};
let isAdmin = false;
let mgrKind = 'salah', mgrGender = 'boy', quickCloudTarget = null, twoFrameTargetKey = null;

const state = {
  wudu:  { idx: 0, paused: false, slow: false, auto: null },
  salah: { idx: 0, paused: false, slow: false, auto: null }
};

function openVideoDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = (e) => {
      if (!e.target.result.objectStoreNames.contains(IDB_STORE)) {
        e.target.result.createObjectStore(IDB_STORE, { keyPath: 'key' });
      }
    };
    req.onsuccess = (e) => { idb = e.target.result; resolve(idb); };
    req.onerror = (e) => reject(e.target.error);
  });
}
function idbPutRecord(rec) {
  return new Promise((resolve, reject) => {
    if (!idb) return resolve();
    const tx = idb.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(rec);
    tx.oncomplete = () => resolve();
    tx.onerror = (e) => reject(e.target.error);
  });
}
function idbDelete(key) {
  return new Promise((resolve) => {
    if (!idb) return resolve();
    const tx = idb.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
  });
}
function idbLoadAll() {
  return new Promise((resolve) => {
    if (!idb) return resolve();
    const tx = idb.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).getAll();
    req.onsuccess = () => {
      (req.result || []).forEach(rec => {
        if (rec.mode === 'audio' && rec.blob) {
          localAudioBlobs[rec.key] = URL.createObjectURL(rec.blob);
        } else if (rec.mode === 'twoframe' && rec.startBlob && rec.endBlob) {
          localMedia[rec.key] = { mode: 'twoframe', startUrl: URL.createObjectURL(rec.startBlob), endUrl: URL.createObjectURL(rec.endBlob) };
        } else if (rec.blob) {
          localMedia[rec.key] = { mode: 'single', url: URL.createObjectURL(rec.blob), type: rec.type || 'video/mp4' };
        }
      });
      resolve();
    };
    req.onerror = () => resolve();
  });
}

function onFirebaseAdminState(verified, email) {
  const safeAdmin = Boolean(verified && email && !email.endsWith('@child.kunjufiqh.example'));
  isAdmin = safeAdmin;
  document.getElementById('admin-bar').classList.toggle('hidden', !isAdmin);
  document.getElementById('admin-email-badge').textContent = isAdmin ? email : '';
  document.getElementById('admin-btn-header').textContent = isAdmin ? '🛡️ അഡ്മിൻ' : '🔐 അഡ്മിൻ';
  document.querySelectorAll('.admin-only').forEach(el => el.classList.toggle('hidden', !isAdmin));
  updateAdminCount();
}

function applyCloudConfig(data) {
  if (data.cloudUrls) cloudUrls = data.cloudUrls;
  if (data.ustadAudioUrls) ustadAudioUrls = data.ustadAudioUrls;
  if (data.ustadAudioVerified) ustadAudioVerified = data.ustadAudioVerified;
  updateAdminCount();
  renderMedia('wudu');
  renderMedia('salah');
  hydrateAudioWidgets();
}

function handleAdminHeaderClick() {
  if (isAdmin) openVideoManager();
  else {
    document.getElementById('login-error').classList.add('hidden');
    document.getElementById('login-pass').value = '';
    openModal('modal-login');
  }
}

async function submitAdminLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-pass').value;
  const err = document.getElementById('login-error');
  err.classList.add('hidden');
  try {
    await window.fbAdmin.signIn(email, pass);
    closeModal('modal-login');
    showToast('അഡ്മിൻ സൈൻ ഇൻ വിജയകരം! 🛡️');
  } catch (ex) {
    err.textContent = ex.message || 'സൈൻ ഇൻ പരാജയപ്പെട്ടു.';
    err.classList.remove('hidden');
  }
}

async function logoutAdmin() {
  await window.fbAdmin.signOut();
  closeModal('modal-manager');
  closeModal('modal-settings');
  showToast('അഡ്മിൻ ലോഗ് ഔട്ട് ചെയ്തു.');
}

function openAdminSettings() { openModal('modal-settings'); }
function updateAdminCount() {
  const keys = new Set([...Object.keys(localMedia), ...Object.keys(cloudUrls).filter(k => cloudUrls[k])]);
  const el = document.getElementById('admin-video-count');
  if (el) el.textContent = `${keys.size} / 28 സ്ലോട്ടുകൾ`;
}

function getList(kind) { return kind === 'wudu' ? wuduSteps : salahSteps; }
function getSlotKey(gender, stepId) { return `${gender}_${stepId}`; }

function renderMedia(kind) {
  const list = getList(kind);
  const st = state[kind];
  const item = list[st.idx];
  const key = getSlotKey(charType, item.id);
  const staticPath = `videos/${charType}/${item.file}`;

  document.getElementById(`${kind}-pills`).innerHTML = list.map((it, i) => `
    <button onclick="goMedia('${kind}', ${i})"
      class="shrink-0 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition ${
        i === st.idx ? 'bg-slate-900 text-white shadow-sm' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
      }">${it.num}. ${it.short}</button>
  `).join('');

  document.getElementById(`${kind}-counter`).textContent = `${item.num} / ${list.length}`;
  document.getElementById(`${kind}-prev`).disabled = st.idx === 0;
  document.getElementById(`${kind}-next`).disabled = st.idx === list.length - 1;

  const videoEl = document.getElementById(`${kind}-video`);
  const gifEl = document.getElementById(`${kind}-gif`);
  const cfWrap = document.getElementById(`${kind}-crossfade`);
  const svgWrap = document.getElementById(`${kind}-svg-wrap`);
  const delBtn = document.getElementById(`${kind}-delete-btn`);

  svgWrap.innerHTML = item.svg();
  videoEl.classList.add('hidden'); gifEl.classList.add('hidden'); cfWrap.classList.add('hidden'); svgWrap.classList.remove('hidden');

  const localRec = localMedia[key];
  const cloudUrl = cloudUrls[key];
  if (delBtn) delBtn.classList.toggle('hidden', !Boolean(localRec || cloudUrl));

  if (localRec && localRec.mode === 'twoframe') {
    document.getElementById(`${kind}-cf-start`).src = localRec.startUrl;
    document.getElementById(`${kind}-cf-end`).src = localRec.endUrl;
    cfWrap.classList.remove('hidden'); svgWrap.classList.add('hidden');
  } else {
    const resolvedUrl = (localRec && localRec.mode === 'single') ? localRec.url : (cloudUrl || staticPath);
    const isGif = (localRec && localRec.type === 'image/gif') || (!localRec && cloudUrl && /\.gif(\?|$)/i.test(cloudUrl));
    if (isGif) {
      gifEl.onload = () => { gifEl.classList.remove('hidden'); svgWrap.classList.add('hidden'); };
      gifEl.onerror = () => { gifEl.classList.add('hidden'); svgWrap.classList.remove('hidden'); };
      gifEl.src = resolvedUrl;
    } else {
      videoEl.onloadeddata = () => {
        videoEl.classList.remove('hidden'); svgWrap.classList.add('hidden');
        videoEl.playbackRate = st.slow ? 0.5 : 1;
        if (st.paused) videoEl.pause(); else videoEl.play().catch(() => {});
      };
      videoEl.onerror = () => { videoEl.classList.add('hidden'); svgWrap.classList.remove('hidden'); };
      videoEl.src = resolvedUrl;
    }
  }

  const badgeCls = item.badgeType === 'sunnat' ? 'bg-sky-600' : 'bg-emerald-600';
  const dhikrHtml = item.arabic ? `
    <div class="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-1.5">
      <span class="text-xs font-bold text-sky-700">ചൊല്ലേണ്ട ദിക്ർ:</span>
      <p class="font-arabic text-xl sm:text-2xl font-bold text-slate-900 text-right">${item.arabic}</p>
      <p class="text-xs sm:text-sm text-emerald-700 font-bold">${item.pron}</p>
      <p class="text-xs text-slate-600"><strong>അർത്ഥം:</strong> ${item.meaning}</p>
      ${item.audioKey ? `<div class="audio-widget-slot" data-audio-key="${item.audioKey}">${buildAudioWidgetHTML(item.audioKey)}</div>` : ''}
    </div>` : '';

  const infoBox = document.getElementById(`${kind}-info`);
  infoBox.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2">
        <span class="px-2.5 py-0.5 rounded-full ${badgeCls} text-white text-xs font-bold">${item.badge}</span>
        <span class="text-xs font-bold text-slate-400">ഘട്ടം ${item.num} / ${list.length}</span>
      </div>
    </div>
    <h3 class="text-xl font-extrabold text-slate-900">${item.title}</h3>
    <p class="text-slate-600 text-sm sm:text-base leading-relaxed">${item.desc}</p>
    ${dhikrHtml}
    <div class="p-3.5 rounded-2xl bg-orange-50/70 border border-orange-200 text-xs sm:text-sm text-slate-800">
      <strong class="text-[#EF5A29]">💡 ${profile.teen ? 'ശ്രദ്ധിക്കാൻ' : mascotNames[profile.mascot] + ' പറയുന്നു'}:</strong> ${item.tip}
    </div>`;
}

function goMedia(kind, i) { state[kind].idx = i; renderMedia(kind); }
function stepMedia(kind, d) {
  const n = state[kind].idx + d;
  if (n >= 0 && n < getList(kind).length) { state[kind].idx = n; renderMedia(kind); }
}
function toggleMediaPlay(kind) {
  const st = state[kind]; st.paused = !st.paused;
  const card = document.getElementById(`${kind}-card`), video = document.getElementById(`${kind}-video`), btn = document.getElementById(`${kind}-play-btn`);
  card.classList.toggle('paused', st.paused);
  if (!video.classList.contains('hidden')) { if (st.paused) video.pause(); else video.play().catch(() => {}); }
  btn.innerHTML = st.paused
    ? '<svg class="w-5 h-5 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg>'
    : '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
}
function toggleMediaSpeed(kind) {
  const st = state[kind]; st.slow = !st.slow;
  document.getElementById(`${kind}-card`).classList.toggle('slow-mo', st.slow);
  document.getElementById(`${kind}-video`).playbackRate = st.slow ? 0.5 : 1;
  document.getElementById(`${kind}-speed-btn`).textContent = st.slow ? '0.5x സ്ലോ മോഷൻ' : '1x സാധാരണ';
}
function toggleMediaAuto(kind) {
  const st = state[kind];
  if (st.auto) stopAuto(kind);
  else {
    document.getElementById(`${kind}-auto-btn`).textContent = '⏹ നിർത്തുക';
    st.auto = setInterval(() => { st.idx = (st.idx + 1) % getList(kind).length; renderMedia(kind); }, st.slow ? 6000 : 4000);
  }
}
function stopAuto(kind) {
  const st = state[kind];
  if (st.auto) { clearInterval(st.auto); st.auto = null; const b = document.getElementById(`${kind}-auto-btn`); if (b) b.textContent = '🎬 ഓട്ടോ-പ്ലേ'; }
}

// ============================================================================
// 8B. GITHUB DIRECT UPLOAD (Stores PAT only in admin browser localStorage)
// ============================================================================
const GH_CFG_KEY = 'elf_github_sync_cfg';
const GH_DEFAULT_OWNER = 'sidrahislamicstatus-arch';
const GH_DEFAULT_REPO = 'el-fiqh.EC';
const GH_DEFAULT_BRANCH = 'main';
const GH_MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const staticVideoAvailable = {};
let firebaseUploadVideo = null;

function loadGithubConfig() {
  const defaults = { owner: GH_DEFAULT_OWNER, repo: GH_DEFAULT_REPO, branch: GH_DEFAULT_BRANCH, token: '' };
  try {
    const saved = JSON.parse(localStorage.getItem(GH_CFG_KEY) || '{}');
    return {
      owner: String(saved.owner || defaults.owner).trim(),
      repo: String(saved.repo || defaults.repo).trim(),
      branch: String(saved.branch || defaults.branch).trim() || 'main',
      token: String(saved.token || '').trim()
    };
  } catch (e) {
    return defaults;
  }
}

function saveGithubConfig(cfg) {
  try {
    localStorage.setItem(GH_CFG_KEY, JSON.stringify(cfg));
  } catch (e) {}
}

function hasGithubToken() {
  return Boolean(loadGithubConfig().token);
}

function getVideoSlotMeta(key) {
  const m = /^(boy|girl)_(.+)$/.exec(String(key || ''));
  if (!m) return null;
  const gender = m[1];
  const stepId = m[2];
  const item = [...wuduSteps, ...salahSteps].find(s => s.id === stepId);
  if (!item) return null;
  return { gender, item, path: `videos/${gender}/${item.file}` };
}

function setGithubUploadBanner(msg, tone = 'info') {
  const el = document.getElementById('gh-upload-status');
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    return;
  }
  const tones = {
    info: 'bg-sky-50 border-sky-200 text-sky-900',
    ok: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    err: 'bg-rose-50 border-rose-200 text-rose-800'
  };
  el.className = `px-5 py-2 border-b text-xs font-bold ${tones[tone] || tones.info}`;
  el.textContent = msg;
}

function updateGithubStatusUI() {
  const cfg = loadGithubConfig();
  const dot = document.getElementById('gh-status-dot');
  const txt = document.getElementById('gh-status-text');
  const repoInput = document.getElementById('gh-repo-input');
  const branchInput = document.getElementById('gh-branch-input');
  const tokenInput = document.getElementById('gh-token-input');
  if (repoInput && !repoInput.value) repoInput.value = `${cfg.owner}/${cfg.repo}`;
  if (branchInput && !branchInput.value) branchInput.value = cfg.branch;
  if (tokenInput && document.activeElement !== tokenInput) tokenInput.value = cfg.token;
  if (dot) dot.className = `w-2 h-2 rounded-full ${cfg.token ? 'bg-emerald-400' : 'bg-slate-400'}`;
  if (txt) {
    txt.textContent = cfg.token
      ? `🟢 GitHub കണക്റ്റഡ്: ${cfg.owner}/${cfg.repo} (${cfg.branch}) — അപ്‌ലോഡ് നേരിട്ട് ഫോൾഡറിൽ സേവ് ആകും.`
      : '⚪ GitHub Token സെറ്റ് ചെയ്തിട്ടില്ല (ഫയലുകൾ താൽക്കാലികമായി മാത്രം സേവ് ആകും).';
  }
}

function toggleGithubConfigPanel() {
  const panel = document.getElementById('gh-config-panel');
  if (!panel) return;
  panel.classList.toggle('hidden');
  updateGithubStatusUI();
}

function encodeGithubPath(path) {
  return path.split('/').map(encodeURIComponent).join('/');
}

function githubErrorText(status, fallback) {
  if (status === 401) return 'GitHub Token തെറ്റാണ് അല്ലെങ്കിൽ കാലാവധി കഴിഞ്ഞു (401).';
  if (status === 403) return 'GitHub അനുമതിയില്ല (403). Token-ൽ Contents: Read and write നൽകുക.';
  if (status === 404) return 'GitHub റെപ്പോ/ബ്രാഞ്ച് കണ്ടെത്തിയില്ല (404). പേരും Token അനുമതിയും പരിശോധിക്കുക.';
  if (status === 422) return 'GitHub ഫയൽ സേവ് ചെയ്യാനായില്ല (422). ഫയൽ സൈസോ പേരോ പരിശോധിക്കുക.';
  return fallback || `GitHub പിശക് (${status})`;
}

async function saveAndTestGithubConfig() {
  const repoRaw = (document.getElementById('gh-repo-input')?.value || '').trim().replace(/^https?:\/\/github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  const parts = repoRaw.split('/').filter(Boolean);
  if (parts.length !== 2) return showToast('owner/repo എന്ന രൂപത്തിൽ നൽകുക (ഉദാ: sidrahislamicstatus-arch/el-fiqh.EC)');
  const branch = (document.getElementById('gh-branch-input')?.value || '').trim() || 'main';
  const token = (document.getElementById('gh-token-input')?.value || '').trim();
  if (!token) return showToast('GitHub Token നൽകുക.');

  const cfg = { owner: parts[0], repo: parts[1], branch, token };
  setGithubUploadBanner('GitHub കണക്ഷൻ പരിശോധിക്കുന്നു...', 'info');
  try {
    const headers = { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' };
    const repoRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}`, { headers });
    if (!repoRes.ok) throw new Error(githubErrorText(repoRes.status));
    const repoData = await repoRes.json();
    if (repoData.permissions && repoData.permissions.push === false) {
      throw new Error('ഈ Token-ന് റെപ്പോയിലേക്ക് ഫയൽ സേവ് ചെയ്യാൻ (Contents: write) അനുമതിയില്ല.');
    }
    const brRes = await fetch(`https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/branches/${encodeURIComponent(cfg.branch)}`, { headers });
    if (!brRes.ok) throw new Error(`'${cfg.branch}' ബ്രാഞ്ച് കണ്ടെത്തിയില്ല.`);

    saveGithubConfig(cfg);
    updateGithubStatusUI();
    setGithubUploadBanner(`✅ GitHub കണക്റ്റ് ചെയ്തു! ഇനി അപ്‌ലോഡ് ചെയ്യുന്ന MP4/MP3 ഫയലുകൾ നേരിട്ട് ${cfg.owner}/${cfg.repo} (${cfg.branch}) ഫോൾഡറുകളിൽ സേവ് ആകും.`, 'ok');
    showToast('GitHub കണക്റ്റ് ചെയ്തു! ✅');
  } catch (e) {
    setGithubUploadBanner(`❌ ${e.message || 'കണക്ഷൻ പരാജയപ്പെട്ടു.'}`, 'err');
    showToast(e.message || 'GitHub കണക്ഷൻ പരാജയപ്പെട്ടു.');
  }
}

function clearGithubConfig() {
  try { localStorage.removeItem(GH_CFG_KEY); } catch (e) {}
  const tokenInput = document.getElementById('gh-token-input');
  if (tokenInput) tokenInput.value = '';
  updateGithubStatusUI();
  setGithubUploadBanner('GitHub Token ഈ ബ്രൗസറിൽ നിന്ന് നീക്കം ചെയ്തു.', 'info');
  showToast('GitHub Token നീക്കം ചെയ്തു.');
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('ഫയൽ വായിക്കാൻ കഴിഞ്ഞില്ല.'));
    reader.readAsDataURL(file);
  });
}

async function githubGetFileSha(cfg, path) {
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodeGithubPath(path)}?ref=${encodeURIComponent(cfg.branch)}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${cfg.token}`, Accept: 'application/vnd.github+json' }
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(githubErrorText(res.status));
  const data = await res.json();
  return data && data.sha ? data.sha : null;
}

async function githubPutFile(cfg, path, file, message, onProgress) {
  if (file.size > GH_MAX_UPLOAD_BYTES) {
    throw new Error('GitHub അപ്‌ലോഡിന് 25 MB-ൽ താഴെയുള്ള ഫയൽ തിരഞ്ഞെടുക്കൂ.');
  }
  const sha = await githubGetFileSha(cfg, path);
  const content = await fileToBase64(file);
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodeGithubPath(path)}`;
  const body = JSON.stringify({ message, content, branch: cfg.branch, ...(sha ? { sha } : {}) });

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', url, true);
    xhr.setRequestHeader('Authorization', `Bearer ${cfg.token}`);
    xhr.setRequestHeader('Accept', 'application/vnd.github+json');
    xhr.setRequestHeader('Content-Type', 'application/json');
    if (xhr.upload && typeof onProgress === 'function') {
      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && ev.total > 0) {
          onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
        }
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText)); } catch (e) { resolve({}); }
      } else {
        let msg = '';
        try { msg = JSON.parse(xhr.responseText).message || ''; } catch (e) {}
        reject(new Error(githubErrorText(xhr.status, msg)));
      }
    };
    xhr.onerror = () => reject(new Error('ഇന്റർനെറ്റ് പിശക് — GitHub-ലേക്ക് അപ്‌ലോഡ് ചെയ്യാനായില്ല.'));
    xhr.send(body);
  });
}

async function githubDeleteFile(cfg, path, message) {
  const sha = await githubGetFileSha(cfg, path);
  if (!sha) return false;
  const url = `https://api.github.com/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/contents/${encodeGithubPath(path)}`;
  const res = await fetch(url, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message, sha, branch: cfg.branch })
  });
  if (!res.ok) throw new Error(githubErrorText(res.status));
  return true;
}

async function probeStaticVideosForManager(kind, gender) {
  if (typeof fetch !== 'function' || kind === 'audio') return;
  const list = getList(kind);
  let changed = false;
  await Promise.all(list.map(async (item) => {
    const key = getSlotKey(gender, item.id);
    try {
      const res = await fetch(`videos/${gender}/${item.file}`, { method: 'HEAD' });
      const exists = Boolean(res && res.ok);
      if (Boolean(staticVideoAvailable[key]) !== exists) {
        staticVideoAvailable[key] = exists;
        changed = true;
      }
    } catch (e) {}
  }));
  const mgrModal = document.getElementById('modal-manager');
  if (changed && mgrModal && !mgrModal.classList.contains('hidden') && mgrKind === kind && mgrGender === gender) {
    renderManagerList();
  }
}

async function saveFileToSlotLocal(key, file) {
  await idbPutRecord({ key, mode: 'single', blob: file, type: file.type });
  localMedia[key] = { mode: 'single', url: URL.createObjectURL(file), type: file.type || 'video/mp4' };
  updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
  if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
  showToast('വീഡിയോ ഈ ഉപകരണത്തിൽ സേവ് ചെയ്തു! ✅');
}

window.saveFileToSlot = async (key, file) => {
  const cfg = loadGithubConfig();
  if (cfg.token) {
    const meta = getVideoSlotMeta(key);
    const isMp4 = /\.mp4$/i.test(file.name) || file.type === 'video/mp4';
    if (!meta) {
      return saveFileToSlotLocal(key, file);
    }
    if (!isMp4) {
      setGithubUploadBanner('⚠️ GitHub ഫോൾഡറിനായി .mp4 വീഡിയോ തിരഞ്ഞെടുക്കൂ. ഈ ഫയൽ ഈ ഉപകരണത്തിൽ മാത്രം സേവ് ചെയ്യുന്നു.', 'err');
      showToast('GitHub-ൽ സേവ് ചെയ്യാൻ .mp4 ഫയൽ ഉപയോഗിക്കൂ.');
      return saveFileToSlotLocal(key, file);
    }
    if (file.size > GH_MAX_UPLOAD_BYTES) {
      const msg = 'GitHub അപ്‌ലോഡിന് 25 MB-ൽ താഴെയുള്ള MP4 ഫയൽ തിരഞ്ഞെടുക്കൂ.';
      setGithubUploadBanner(`❌ ${msg}`, 'err');
      return showToast(msg);
    }
    try {
      setGithubUploadBanner(`⏳ GitHub-ലേക്ക് അപ്‌ലോഡ് ചെയ്യുന്നു: ${meta.path}...`, 'info');
      showToast(`GitHub അപ്‌ലോഡ് തുടങ്ങുന്നു: ${meta.item.file}`);
      await githubPutFile(cfg, meta.path, file, `Upload ${meta.path} via admin panel`, (pct) => {
        setGithubUploadBanner(`⏳ GitHub അപ്‌ലോഡ് (${meta.path}): ${pct}%`, 'info');
        showToast(`GitHub അപ്‌ലോഡ്: ${pct}%`);
      });
      if (cloudUrls[key]) {
        delete cloudUrls[key];
        await window.fbAdmin.saveConfig({ cloudUrls }).catch(() => {});
      }
      await idbPutRecord({ key, mode: 'single', blob: file, type: file.type || 'video/mp4' });
      localMedia[key] = { mode: 'single', url: URL.createObjectURL(file), type: file.type || 'video/mp4' };
      staticVideoAvailable[key] = true;
      updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
      if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
      setGithubUploadBanner(`✅ GitHub-ൽ സേവ് ചെയ്തു: ${meta.path} (1–2 മിനിറ്റിനുള്ളിൽ എല്ലാവർക്കും കാണാം).`, 'ok');
      showToast('വീഡിയോ നേരിട്ട് GitHub ഫോൾഡറിൽ സേവ് ചെയ്തു! ✅');
    } catch (e) {
      setGithubUploadBanner(`❌ GitHub അപ്‌ലോഡ് പരാജയപ്പെട്ടു: ${e.message}`, 'err');
      showToast(`GitHub അപ്‌ലോഡ് പരാജയപ്പെട്ടു: ${e.message}`);
    }
    return;
  }

  if (typeof firebaseUploadVideo === 'function') {
    return firebaseUploadVideo(key, file);
  }
  return saveFileToSlotLocal(key, file);
};

function handleQuickUpload(e, kind) {
  const f = e.target.files[0];
  if (f) window.saveFileToSlot(getSlotKey(charType, getList(kind)[state[kind].idx].id), f);
  e.target.value = '';
}
function openTwoFrameModal(kind, overrideKey = null, overrideLabel = null) {
  twoFrameTargetKey = overrideKey || getSlotKey(charType, getList(kind)[state[kind].idx].id);
  document.getElementById('twoframe-label').textContent = overrideLabel || `${getList(kind)[state[kind].idx].title} (${charType})`;
  openModal('modal-twoframe');
}
async function saveTwoFrameUpload() {
  const sf = document.getElementById('tf-start-input').files[0], ef = document.getElementById('tf-end-input').files[0];
  if (!sf || !ef || !twoFrameTargetKey) return showToast('രണ്ട് ചിത്രങ്ങളും തിരഞ്ഞെടുക്കുക.');
  await idbPutRecord({ key: twoFrameTargetKey, mode: 'twoframe', startBlob: sf, endBlob: ef });
  localMedia[twoFrameTargetKey] = { mode: 'twoframe', startUrl: URL.createObjectURL(sf), endUrl: URL.createObjectURL(ef) };
  closeModal('modal-twoframe'); updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
  showToast('2-ഫ്രെയിം Crossfade സേവ് ചെയ്തു! 🖼️');
}
function openCloudUrlModal(kind) {
  const item = getList(kind)[state[kind].idx];
  quickCloudTarget = getSlotKey(charType, item.id);
  document.getElementById('cloud-url-label').textContent = item.title;
  document.getElementById('cloud-url-input').value = cloudUrls[quickCloudTarget] || '';
  openModal('modal-cloud-url');
}
async function saveQuickCloudUrl() {
  if (!quickCloudTarget) return;
  const val = document.getElementById('cloud-url-input').value.trim();
  if (val) cloudUrls[quickCloudTarget] = val; else delete cloudUrls[quickCloudTarget];
  await window.fbAdmin.saveConfig({ cloudUrls });
  closeModal('modal-cloud-url'); updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
  showToast('ക്ലൗഡ് URL സേവ് ചെയ്തു! ☁️');
}
async function deleteSlotMedia(key) {
  await idbDelete(key); delete localMedia[key]; delete cloudUrls[key];
  await window.fbAdmin.saveConfig({ cloudUrls });
  const cfg = loadGithubConfig();
  const meta = getVideoSlotMeta(key);
  if (cfg.token && meta && staticVideoAvailable[key]) {
    if (confirm(`GitHub ഫോൾഡറിൽ നിന്നും (${meta.path}) ഈ വീഡിയോ ഡിലീറ്റ് ചെയ്യണോ?`)) {
      try {
        setGithubUploadBanner(`⏳ GitHub-ൽ നിന്ന് നീക്കം ചെയ്യുന്നു: ${meta.path}...`, 'info');
        await githubDeleteFile(cfg, meta.path, `Delete ${meta.path} via admin panel`);
        staticVideoAvailable[key] = false;
        setGithubUploadBanner(`✅ GitHub-ൽ നിന്നും നീക്കം ചെയ്തു: ${meta.path}`, 'ok');
      } catch (e) {
        setGithubUploadBanner(`❌ GitHub ഡിലീറ്റ് പരാജയപ്പെട്ടു: ${e.message}`, 'err');
        showToast(e.message);
      }
    }
  }
  updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
  if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
  showToast('നീക്കം ചെയ്തു.');
}
function deleteCurrentSlotMedia(kind) { deleteSlotMedia(getSlotKey(charType, getList(kind)[state[kind].idx].id)); }
function openPromptModal(kind) {
  const item = getList(kind)[state[kind].idx];
  const charText = charType === 'boy' ? 'male character wearing crisp white thobe & skullcap' : 'female character wearing modest white mukena';
  document.getElementById('prompt-modal-path').textContent = `videos/${charType}/${item.file}`;
  document.getElementById('prompt-modal-text').textContent = item.prompt.replace('{CHAR}', charText);
  openModal('modal-prompt');
}

function openVideoManager() {
  if (!isAdmin) return openModal('modal-login');
  updateGithubStatusUI();
  renderManagerTabs();
  renderManagerList();
  openModal('modal-manager');
  probeStaticVideosForManager(mgrKind, mgrGender);
}
function setMgrKind(k) {
  mgrKind = k;
  renderManagerTabs();
  renderManagerList();
  if (k === 'audio') probeStaticAudios();
  else probeStaticVideosForManager(k, mgrGender);
}
function setMgrGender(g) {
  mgrGender = g;
  renderManagerTabs();
  renderManagerList();
  probeStaticVideosForManager(mgrKind, g);
}
function renderManagerTabs() {
  ['salah', 'wudu', 'audio'].forEach(k => {
    document.getElementById(`mgr-tab-${k}`).className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mgrKind === k ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  });
  document.getElementById('mgr-gender-wrap').classList.toggle('hidden', mgrKind === 'audio');
  document.getElementById('mgr-gen-boy').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mgrGender === 'boy' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`;
  document.getElementById('mgr-gen-girl').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mgrGender === 'girl' ? 'bg-emerald-600 text-white' : 'text-slate-600'}`;
}

function renderManagerList() {
  const box = document.getElementById('mgr-slots-list');
  if (mgrKind === 'audio') {
    box.innerHTML = Object.entries(audioCatalog).map(([key, info]) => `
      <div class="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-extrabold text-sm text-slate-900">${info.label}</span>
            <p class="text-[11px] text-slate-500 font-mono">${getStaticAudioPath(key)}${staticAudioAvailable[key] ? ' <span class="ml-1 font-sans font-bold text-emerald-700">✅ GitHub-ൽ ഉണ്ട്</span>' : ''}</p>
          </div>
          <label class="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 cursor-pointer">
            <input type="checkbox" ${ustadAudioVerified[key] ? 'checked' : ''} onchange="toggleAudioVerified('${key}', this.checked)" class="rounded" />
            ഉസ്താദ് പരിശോധിച്ചത് (Ustad Verified)
          </label>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs">
            🎙️ MP3/OGG അപ്‌ലോഡ്
            <input type="file" accept="audio/mpeg,audio/ogg,audio/mp4,audio/wav" class="hidden" onchange="uploadUstadAudio(event, '${key}')" />
          </label>
          <input id="aud-url-${key}" type="url" value="${ustadAudioUrls[key] || ''}" placeholder="ക്ലൗഡ് MP3/OGG URL..." class="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs" />
          <button onclick="saveUstadAudioUrl('${key}')" class="px-3.5 py-1.5 rounded-xl bg-sky-600 text-white font-bold text-xs">സേവ്</button>
        </div>
      </div>`).join('');
    return;
  }

  box.innerHTML = getList(mgrKind).map(item => {
    const key = getSlotKey(mgrGender, item.id);
    const badge = staticVideoAvailable[key]
      ? ' <span class="ml-1 font-sans font-bold text-emerald-700">✅ GitHub-ൽ ഉണ്ട്</span>'
      : (cloudUrls[key]
        ? ' <span class="ml-1 font-sans font-bold text-sky-700">☁️ ക്ലൗഡ്</span>'
        : (localMedia[key] ? ' <span class="ml-1 font-sans font-bold text-amber-700">📱 ലോക്കൽ മാത്രം</span>' : ''));
    return `
      <div class="p-4 rounded-2xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p class="font-extrabold text-sm text-slate-900">${item.title}</p>
          <p class="text-[11px] text-slate-500 font-mono">videos/${mgrGender}/${item.file}${badge}</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <label class="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs">
            📤 വീഡിയോ
            <input type="file" accept="video/mp4,video/webm,image/gif" class="hidden" onchange="if(this.files[0]) window.saveFileToSlot('${key}', this.files[0]); this.value='';" />
          </label>
          <button onclick="openTwoFrameModal('${mgrKind}', '${key}', '${item.title}')" class="px-3 py-1.5 rounded-xl bg-indigo-600 text-white font-bold text-xs">🖼️ 2-ഫ്രെയിം</button>
          <button onclick="deleteSlotMedia('${key}')" class="px-3 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-bold text-xs">🗑️</button>
        </div>
      </div>`;
  }).join('');
}

async function uploadUstadAudio(e, key) {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;

  const cfg = loadGithubConfig();
  const audioPath = getStaticAudioPath(key);
  if (cfg.token) {
    const isMp3 = /\.mp3$/i.test(f.name) || f.type === 'audio/mpeg';
    if (!isMp3) {
      setGithubUploadBanner('⚠️ GitHub ഫോൾഡറിനായി .mp3 ഓഡിയോ തിരഞ്ഞെടുക്കൂ. ഈ ഫയൽ ഈ ഉപകരണത്തിൽ മാത്രം സേവ് ചെയ്യുന്നു.', 'err');
      showToast('GitHub-ൽ സേവ് ചെയ്യാൻ .mp3 ഫയൽ ഉപയോഗിക്കൂ.');
    } else if (f.size > GH_MAX_UPLOAD_BYTES) {
      const msg = 'GitHub അപ്‌ലോഡിന് 25 MB-ൽ താഴെയുള്ള MP3 ഫയൽ തിരഞ്ഞെടുക്കൂ.';
      setGithubUploadBanner(`❌ ${msg}`, 'err');
      return showToast(msg);
    } else {
      try {
        setGithubUploadBanner(`⏳ GitHub-ലേക്ക് അപ്‌ലോഡ് ചെയ്യുന്നു: ${audioPath}...`, 'info');
        showToast(`GitHub അപ്‌ലോഡ് തുടങ്ങുന്നു: ${audioPath}`);
        await githubPutFile(cfg, audioPath, f, `Upload ${audioPath} via admin panel`, (pct) => {
          setGithubUploadBanner(`⏳ GitHub അപ്‌ലോഡ് (${audioPath}): ${pct}%`, 'info');
        });
        if (ustadAudioUrls[key]) {
          delete ustadAudioUrls[key];
          await window.fbAdmin.saveConfig({ ustadAudioUrls }).catch(() => {});
        }
        await idbPutRecord({ key, mode: 'audio', blob: f });
        localAudioBlobs[key] = URL.createObjectURL(f);
        staticAudioAvailable[key] = true;
        hydrateAudioWidgets();
        if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
        setGithubUploadBanner(`✅ GitHub-ൽ സേവ് ചെയ്തു: ${audioPath} (1–2 മിനിറ്റിനുള്ളിൽ എല്ലാവർക്കും കേൾക്കാം).`, 'ok');
        return showToast('ഓഡിയോ നേരിട്ട് GitHub ഫോൾഡറിൽ സേവ് ചെയ്തു! ✅');
      } catch (err) {
        setGithubUploadBanner(`❌ GitHub അപ്‌ലോഡ് പരാജയപ്പെട്ടു: ${err.message}`, 'err');
        return showToast(`GitHub അപ്‌ലോഡ് പരാജയപ്പെട്ടു: ${err.message}`);
      }
    }
  }

  await idbPutRecord({ key, mode: 'audio', blob: f });
  localAudioBlobs[key] = URL.createObjectURL(f);
  hydrateAudioWidgets();
  if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
  showToast(cfg.token ? 'ഓഡിയോ ഈ ഉപകരണത്തിൽ സേവ് ചെയ്തു.' : 'ഓഡിയോ ഈ ഉപകരണത്തിൽ സേവ് ചെയ്തു. GitHub-ൽ സേവ് ചെയ്യാൻ ⚙️ GitHub സേവ് സെറ്റ് ചെയ്യൂ.');
}
async function saveUstadAudioUrl(key) {
  const val = document.getElementById(`aud-url-${key}`).value.trim();
  if (val) ustadAudioUrls[key] = val; else delete ustadAudioUrls[key];
  await window.fbAdmin.saveConfig({ ustadAudioUrls });
  hydrateAudioWidgets(); renderMedia('salah');
  showToast('ഓഡിയോ URL സേവ് ചെയ്തു! ✅');
}
async function toggleAudioVerified(key, checked) {
  ustadAudioVerified[key] = checked;
  await window.fbAdmin.saveConfig({ ustadAudioVerified });
  hydrateAudioWidgets(); renderMedia('salah');
}

// ============================================================================
// 9. MINI-GAMES (Order Builder, Sorting, Tap Body Parts)
// ============================================================================
let gameDiffOverride = null;
let currentGameNum = 1;

function getGameDifficulty() {
  return gameDiffOverride || getUserTier();
}

function renderGameDifficultyPills() {
  const diff = getGameDifficulty();
  [1, 2, 3].forEach(lvl => {
    const btn = document.getElementById(`gdiff-${lvl}`);
    if (btn) {
      btn.className = `game-touch-btn px-2.5 py-1.5 rounded-lg text-xs font-bold transition ${diff === lvl ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`;
    }
  });
}

function setGameDifficulty(lvl) {
  gameDiffOverride = lvl;
  renderGameDifficultyPills();
  if (currentGameNum === 4) initWaterRescue();
  else if (currentGameNum === 5) initMistakeDetective();
  else if (currentGameNum === 6) initMosqueBuilder();
  else if (currentGameNum === 7) initMemoryMatch(mmMode);
  else if (currentGameNum === 8) initTreasureMap();
}

function renderStarIcons(n) {
  const count = Math.max(1, Math.min(3, n));
  return '⭐'.repeat(count) + '☆'.repeat(3 - count);
}

function awardTieredGameStars(stars, badgeName, badgeIcon) {
  const earned = Math.max(1, Math.min(3, stars));
  profile.stars += earned;
  if (!profile.badges.some(b => b.name === 'കളി ചാമ്പ്യൻ')) {
    profile.badges.push({ name: 'കളി ചാമ്പ്യൻ', icon: '🎮' });
  }
  if (badgeName && !profile.badges.some(b => b.name === badgeName)) {
    profile.badges.push({ name: badgeName, icon: badgeIcon || '🏅' });
  }
  saveProfile();
  applyProfileUI();
  playChime('cheer');
  return earned;
}

function switchGame(num) {
  currentGameNum = num;
  if (num !== 4 && typeof stopWaterRescue === 'function') stopWaterRescue();
  [1, 2, 3, 4, 5, 6, 7, 8].forEach(n => {
    const panel = document.getElementById(`game-panel-${n}`);
    const btn = document.getElementById(`gbtn-${n}`);
    if (panel) panel.classList.toggle('hidden', n !== num);
    if (btn) {
      btn.className = `game-touch-btn px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${n === num ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`;
    }
  });
  renderGameDifficultyPills();
  if (num === 4 && typeof initWaterRescue === 'function') initWaterRescue();
  if (num === 5 && typeof initMistakeDetective === 'function') initMistakeDetective();
  if (num === 6 && typeof initMosqueBuilder === 'function') initMosqueBuilder();
  if (num === 7 && typeof initMemoryMatch === 'function') initMemoryMatch(mmMode);
  if (num === 8 && typeof initTreasureMap === 'function') initTreasureMap();
}

function randomInt(max) {
  if (max <= 1) return 0;
  if (window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function awardGameWin() {
  profile.stars += 5;
  if (!profile.badges.some(b => b.name === 'കളി ചാമ്പ്യൻ')) {
    profile.badges.push({ name: 'കളി ചാമ്പ്യൻ', icon: '🎮' });
  }
  saveProfile();
  applyProfileUI();
  playChime('cheer');
}

const orderSets = {
  wudu: [
    { id: 1, label: '1. വായയും മൂക്കും കഴുകൽ' },
    { id: 2, label: '2. നിയ്യത്തും മുഖം കഴുകലും' },
    { id: 3, label: '3. കൈകൾ മുട്ടുൾപ്പെടെ' },
    { id: 4, label: '4. തല തടവൽ' },
    { id: 5, label: '5. കാലുകൾ ഞെരിയാണി ഉൾപ്പെടെ' }
  ],
  salah: [
    { id: 1, label: 'തക്ബീറത്തുൽ ഇഹ്റാം' },
    { id: 2, label: 'ഖിയാം & ഫാതിഹ' },
    { id: 3, label: 'റുകൂഅ് (90°)' },
    { id: 4, label: 'ഇഅ്തിദാൽ' },
    { id: 5, label: 'സുജൂദ് (7 അവയവങ്ങൾ)' },
    { id: 6, label: 'ജൽസ' },
    { id: 7, label: 'അത്തഹിയ്യാത്ത്' },
    { id: 8, label: 'സലാം വീട്ടൽ' }
  ]
};
let orderMode = 'wudu', orderBank = [], orderPlaced = [];

function initOrderGame(mode) {
  orderMode = mode;
  orderBank = shuffleArr(orderSets[mode]);
  if (orderBank.length > 1 && orderBank.every((it, i) => it.id === i + 1)) {
    orderBank = shuffleArr(orderBank);
  }
  orderPlaced = [];
  document.getElementById('ord-mode-wudu').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'wudu' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('ord-mode-salah').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'salah' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('order-feedback').classList.add('hidden');
  renderOrderGame();
}

function renderOrderGame() {
  const slots = document.getElementById('order-slots');
  slots.ondragover = (e) => e.preventDefault();
  slots.ondrop = (e) => {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData('text/plain'));
    moveOrderItem(id, 'toSlots');
  };
  slots.innerHTML = orderPlaced.length
    ? orderPlaced.map((it, idx) => `<button onclick="moveOrderItem(${it.id}, 'toBank')" class="px-3 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-sm">${idx + 1}. ${it.label.replace(/^\d+\.\s*/, '')} ✕</button>`).join('')
    : '<span class="text-xs text-emerald-700/60 font-semibold self-center">കാർഡുകൾ ഇവിടെ തൊട്ടോ വലിച്ചിട്ടോ അടുക്കൂ...</span>';

  document.getElementById('order-bank').innerHTML = orderBank.map(it => `
    <button draggable="true" ondragstart="event.dataTransfer.setData('text/plain', '${it.id}')" onclick="moveOrderItem(${it.id}, 'toSlots')"
      class="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-bold text-xs shadow-sm cursor-grab">
      ${it.label.replace(/^\d+\.\s*/, '')}
    </button>`).join('');
}

function moveOrderItem(id, dir) {
  if (dir === 'toSlots') {
    const idx = orderBank.findIndex(x => x.id === id);
    if (idx > -1) orderPlaced.push(orderBank.splice(idx, 1)[0]);
  } else {
    const idx = orderPlaced.findIndex(x => x.id === id);
    if (idx > -1) orderBank.push(orderPlaced.splice(idx, 1)[0]);
  }
  renderOrderGame();
}

function checkOrderGame() {
  const fb = document.getElementById('order-feedback');
  fb.classList.remove('hidden');
  if (orderPlaced.length < orderSets[orderMode].length) {
    fb.className = 'p-4 rounded-2xl text-sm font-bold bg-amber-50 text-amber-900 border border-amber-200';
    fb.textContent = 'എല്ലാ കാർഡുകളും മുകളിൽ അടുക്കി വെച്ച ശേഷം പരിശോധിക്കൂ!';
    return;
  }
  const ok = orderPlaced.every((it, i) => it.id === i + 1);
  if (ok) {
    fb.className = 'p-4 rounded-2xl text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = `അസാധ്യം ${profile.name || 'കൂട്ടുകാരാ'}! 100% കൃത്യമായ ക്രമം! (+5 ⭐)`;
    awardGameWin();
  } else {
    playChime('hint');
    fb.className = 'p-4 rounded-2xl text-sm font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = 'ചെറിയൊരു മാറ്റം വേണം! ആദ്യം മുതൽ ഒന്നുകൂടി ശ്രമിച്ചു നോക്കൂ.';
  }
}

const sortSets = {
  water: {
    bins: [{ key: 'pure', label: '✅ ശുദ്ധജലം (വുളൂഇന് പറ്റും)', cls: 'bg-emerald-600' }, { key: 'not', label: '❌ വുളൂഇന് പറ്റില്ല', cls: 'bg-[#EF5A29]' }],
    items: [
      { icon: '🌧️', name: 'മഴവെള്ളം', ans: 'pure' },
      { icon: '🧃', name: 'ഓറഞ്ച് ജ്യൂസ്', ans: 'not' },
      { icon: '🐱💧', name: 'പൂച്ച കുടിച്ച ബാക്കി വെള്ളം', ans: 'pure' },
      { icon: '☕', name: 'ചായ', ans: 'not' },
      { icon: '🌊', name: 'കടൽവെള്ളം', ans: 'pure' },
      { icon: '🌹', name: 'പനിനീർ', ans: 'not' }
    ]
  },
  fard: {
    bins: [{ key: 'fard', label: '🟢 ഫർള്', cls: 'bg-emerald-600' }, { key: 'sunnah', label: '🔵 സുന്നത്ത്', cls: 'bg-sky-600' }],
    items: [
      { icon: '🧼', name: 'വുളൂഇൽ മുഖം കഴുകൽ', ans: 'fard' },
      { icon: '💧', name: 'വായയും മൂക്കും കഴുകൽ', ans: 'sunnah' },
      { icon: '🤲', name: 'സൂറത്തുൽ ഫാതിഹ ഓതൽ', ans: 'fard' },
      { icon: '🕌', name: 'തഹിയ്യത്തുൽ മസ്ജിദ്', ans: 'sunnah' },
      { icon: '🙇', name: 'റുകൂഉം സുജൂദും', ans: 'fard' },
      { icon: '🌅', name: 'രണ്ടാം സലാം വീട്ടൽ', ans: 'sunnah' }
    ]
  }
};
let sortMode = 'water', sortDeck = [], sortIdx = 0, sortScore = 0;

function initSortGame(mode) {
  sortMode = mode; sortDeck = shuffleArr(sortSets[mode].items); sortIdx = 0; sortScore = 0;
  document.getElementById('sort-mode-water').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'water' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('sort-mode-fard').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'fard' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('sort-feedback').classList.add('hidden');
  renderSortGame();
}

function renderSortGame() {
  const box = document.getElementById('sort-card-box');
  const bins = document.getElementById('sort-bins');
  if (sortIdx >= sortDeck.length) {
    box.innerHTML = `<div class="text-5xl">🏆</div><p class="text-lg font-extrabold text-emerald-900">ഗംഭീരം! ${sortScore} / ${sortDeck.length} ശരി!</p><button onclick="initSortGame('${sortMode}')" class="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs">🔄 വീണ്ടും കളിക്കാം</button>`;
    bins.innerHTML = '';
    awardGameWin();
    return;
  }
  const cur = sortDeck[sortIdx];
  box.innerHTML = `<p class="text-xs font-bold text-slate-400">കാർഡ് ${sortIdx + 1} / ${sortDeck.length}</p><div class="text-5xl">${cur.icon}</div><p class="text-lg font-extrabold text-slate-900">${cur.name}</p>`;
  bins.innerHTML = sortSets[sortMode].bins.map(b => `
    <button onclick="pickSortBin('${b.key}')" class="p-4 rounded-2xl ${b.cls} hover:opacity-90 text-white font-extrabold text-xs sm:text-sm shadow-sm transition">${b.label}</button>`).join('');
}

function pickSortBin(binKey) {
  const cur = sortDeck[sortIdx];
  const fb = document.getElementById('sort-feedback');
  fb.classList.remove('hidden');
  if (cur.ans === binKey) {
    sortScore++;
    playChime('success');
    fb.className = 'max-w-md mx-auto p-3.5 rounded-2xl text-sm font-bold text-center bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = '⭐ ശരിയുത്തരം!';
  } else {
    playChime('hint');
    fb.className = 'max-w-md mx-auto p-3.5 rounded-2xl text-sm font-bold text-center bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = 'സാരമില്ല! അടുത്ത കാർഡ് നോക്കാം.';
  }
  sortIdx++;
  setTimeout(renderSortGame, 650);
}

let tapMode = 'wudu', tapFound = new Set();
const tapTargets = {
  wudu: ['head', 'face', 'armL', 'armR', 'footL', 'footR'],
  sujood: ['forehead', 'palmL', 'palmR', 'kneeL', 'kneeR', 'toesL', 'toesR']
};

function initTapGame(mode) {
  tapMode = mode; tapFound = new Set();
  document.getElementById('tap-mode-wudu').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'wudu' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('tap-mode-sujood').className = `px-3 py-1.5 rounded-lg text-xs font-bold transition ${mode === 'sujood' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('tap-game-title').textContent = mode === 'wudu' ? 'വുളൂഇൽ കഴുകേണ്ട 6 ഫർള് ഭാഗങ്ങൾ തൊടൂ!' : 'സുജൂദിൽ നിലത്ത് മുട്ടുന്ന 7 അവയവങ്ങൾ തൊടൂ!';
  document.getElementById('tap-hint-box').textContent = 'ചിത്രത്തിൽ ശരിയായ അവയവങ്ങളിൽ തൊട്ടു നോക്കൂ!';
  renderTapGame();
}

function hitTapPart(id, label, isDistractor = false) {
  const hint = document.getElementById('tap-hint-box');
  if (isDistractor) {
    playChime('hint');
    hint.textContent = `💡 ${label} — ഇത് ഫർള് അവയവമല്ല, മറ്റൊരു ഭാഗം നോക്കൂ!`;
    return;
  }
  if (!tapFound.has(id)) {
    tapFound.add(id);
    playChime('success');
    hint.textContent = `✅ ശരി! ${label} കണ്ടെത്തി!`;
    if (tapFound.size === tapTargets[tapMode].length) {
      hint.textContent = `🏆 മാഷാ അല്ലാഹ് ${profile.name || ''}! എല്ലാ അവയവങ്ങളും കൃത്യമായി കണ്ടെത്തി! (+5 ⭐)`;
      awardGameWin();
    }
  }
  renderTapGame();
}

function renderTapGame() {
  const total = tapTargets[tapMode].length;
  document.getElementById('tap-score-text').textContent = `${tapFound.size} / ${total}`;
  const fill = (id, def) => tapFound.has(id) ? '#EF5A29' : def;

  if (tapMode === 'wudu') {
    document.getElementById('tap-svg-box').innerHTML = `
      <svg viewBox="0 0 260 250" class="w-64 h-60" fill="none">
        <path onclick="hitTapPart('head','തല (മസ്ഹ്)')" class="body-hotspot" d="M105 42 Q130 14 155 42 Z" fill="${fill('head','#E2E8F0')}" stroke="#1E293B" stroke-width="2.5"/>
        <circle onclick="hitTapPart('face','മുഖം')" class="body-hotspot" cx="130" cy="56" r="22" fill="${fill('face','#F3C6A5')}" stroke="#1E293B" stroke-width="2.5"/>
        <rect onclick="hitTapPart('chest','നെഞ്ച്', true)" class="body-hotspot" x="98" y="84" width="64" height="82" rx="16" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.5"/>
        <rect onclick="hitTapPart('armL','വലതുകൈ മുട്ടുൾപ്പെടെ')" class="body-hotspot" x="62" y="90" width="28" height="68" rx="12" fill="${fill('armL','#F3C6A5')}" stroke="#1E293B" stroke-width="2.5"/>
        <rect onclick="hitTapPart('armR','ഇടതുകൈ മുട്ടുൾപ്പെടെ')" class="body-hotspot" x="170" y="90" width="28" height="68" rx="12" fill="${fill('armR','#F3C6A5')}" stroke="#1E293B" stroke-width="2.5"/>
        <rect onclick="hitTapPart('footL','വലതുകാൽ ഞെരിയാണി ഉൾപ്പെടെ')" class="body-hotspot" x="96" y="176" width="26" height="54" rx="10" fill="${fill('footL','#F3C6A5')}" stroke="#1E293B" stroke-width="2.5"/>
        <rect onclick="hitTapPart('footR','ഇടതുകാൽ ഞെരിയാണി ഉൾപ്പെടെ')" class="body-hotspot" x="138" y="176" width="26" height="54" rx="10" fill="${fill('footR','#F3C6A5')}" stroke="#1E293B" stroke-width="2.5"/>
      </svg>`;
  } else {
    document.getElementById('tap-svg-box').innerHTML = `
      <svg viewBox="0 0 320 210" class="w-full max-w-[320px] h-52" fill="none">
        <line x1="20" y1="176" x2="300" y2="176" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
        <path d="M84 166 L104 140 L150 164" stroke="#334155" stroke-width="14" stroke-linecap="round"/>
        <path onclick="hitTapPart('back','മുതുക്',true)" class="body-hotspot" d="M150 162 L144 114 Q186 100 222 146" stroke="#E2E8F0" stroke-width="28" stroke-linecap="round"/>
        <circle cx="242" cy="154" r="18" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
        <circle onclick="hitTapPart('forehead','നെറ്റി (1)')" class="body-hotspot" cx="254" cy="168" r="11" fill="${fill('forehead','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('palmL','വലതു കൈവെള്ള (2)')" class="body-hotspot" cx="218" cy="168" r="10" fill="${fill('palmL','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('palmR','ഇടതു കൈവെള്ള (3)')" class="body-hotspot" cx="194" cy="168" r="10" fill="${fill('palmR','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('kneeL','വലതു കാൽമുട്ട് (4)')" class="body-hotspot" cx="152" cy="168" r="10" fill="${fill('kneeL','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('kneeR','ഇടതു കാൽമുട്ട് (5)')" class="body-hotspot" cx="128" cy="168" r="10" fill="${fill('kneeR','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('toesL','വലതു കാൽവിരലുകൾ (6)')" class="body-hotspot" cx="84" cy="168" r="10" fill="${fill('toesL','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
        <circle onclick="hitTapPart('toesR','ഇടതു കാൽവിരലുകൾ (7)')" class="body-hotspot" cx="60" cy="168" r="10" fill="${fill('toesR','#38BDF8')}" stroke="#1E293B" stroke-width="2"/>
      </svg>`;
  }
}

// ============================================================================
// 9B. FIVE NEW MALAYALAM FIQH GAMES (Games 4–8)
//     • 3 difficulty levels by age (Tier 1 <9, Tier 2 9–15, Tier 3 15+)
//     • 1–3 stars per round • Sound with mute • Gentle retry + explanation
//     • Large touch targets • NO losing lives for under-9s
//     • NEVER drops/hides/marks Quran verses or Allah's name as wrong objects
// ============================================================================

// ---------- GAME 4: WATER RESCUE (ജല രക്ഷ) ----------
const wrCatalog = {
  valid: [
    { icon: '🌧️', name: 'മഴവെള്ളം', tier: 1, exp: 'മഴവെള്ളം ശുദ്ധജലമാണ് — വുളൂഇന് പറ്റും!' },
    { icon: '🪣', name: 'കിണർവെള്ളം', tier: 1, exp: 'കിണർവെള്ളം ശുദ്ധജലമാണ് — വുളൂഇന് പറ്റും!' },
    { icon: '🏞️', name: 'പുഴവെള്ളം', tier: 1, exp: 'പുഴവെള്ളം (നദീജലം) ശുദ്ധജലമാണ് — വുളൂഇന് പറ്റും!' },
    { icon: '🌊', name: 'കടൽവെള്ളം', tier: 1, exp: 'കടൽവെള്ളം ശുദ്ധജലമാണ് — വുളൂഇന് പറ്റും!' },
    { icon: '🐱💧', name: 'പൂച്ച കുടിച്ച ബാക്കി', tier: 2, exp: 'പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ അത് കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ്!' }
  ],
  avoid: [
    { icon: '☕', name: 'ചായ', tier: 1, exp: 'ചായ ശുദ്ധജലമല്ല — അതുകൊണ്ട് വുളൂഅ് ശരിയാകില്ല.' },
    { icon: '🥛', name: 'പാൽ', tier: 1, exp: 'പാൽ കുടിക്കാനുള്ളതാണ് — വുളൂഇന് ശുദ്ധജലം തന്നെ വേണം.' },
    { icon: '🧃', name: 'ജ്യൂസ്', tier: 1, exp: 'ജ്യൂസ് കൊണ്ട് വുളൂഅ് ശരിയാകില്ല; മഴ, കിണർ, പുഴ, കടൽ വെള്ളം ഉപയോഗിക്കൂ.' },
    { icon: '🌹', name: 'പനിനീർ', tier: 2, exp: 'പനിനീർ നല്ല മണമുള്ളതാണെങ്കിലും വുളൂഇന് പറ്റുന്ന ശുദ്ധജലമല്ല.' },
    { icon: '🫧', name: 'മുസ്തഅ്മൽ', tier: 3, exp: 'രണ്ട് ഖുല്ലത്തിൽ കുറഞ്ഞ ഉപയോഗിച്ച വെള്ളം (മുസ്തഅ്മൽ) വീണ്ടും വുളൂഇന് പറ്റില്ല.' }
  ]
};

let wrState = {
  running: false, paused: false, finished: false,
  tier: 1, goal: 6, caught: 0, mistakes: 0, lives: 3,
  items: [], spawnTimer: 0, lastTs: 0, rafId: null, nextId: 1
};

function stopWaterRescue() {
  wrState.running = false;
  wrState.paused = false;
  if (wrState.rafId) {
    cancelAnimationFrame(wrState.rafId);
    wrState.rafId = null;
  }
  const toggleBtn = document.getElementById('wr-toggle-btn');
  if (toggleBtn) toggleBtn.textContent = '▶️ തുടരുക';
}

function updateWaterRescueHud() {
  const scoreEl = document.getElementById('wr-score-pill');
  const livesEl = document.getElementById('wr-lives-pill');
  if (scoreEl) scoreEl.textContent = `പിടിച്ചത്: ${wrState.caught} / ${wrState.goal}`;
  if (livesEl) {
    if (wrState.tier === 1) {
      livesEl.classList.add('hidden');
    } else {
      livesEl.classList.remove('hidden');
      livesEl.textContent = '❤️'.repeat(Math.max(0, wrState.lives)) + '🤍'.repeat(Math.max(0, 3 - wrState.lives));
    }
  }
}

function clearWaterRescueDomItems() {
  const arena = document.getElementById('wr-arena');
  if (!arena) return;
  arena.querySelectorAll('.wr-item').forEach(el => el.remove());
  wrState.items = [];
}

function initWaterRescue() {
  stopWaterRescue();
  const tier = getGameDifficulty();
  wrState = {
    running: false, paused: false, finished: false,
    tier,
    goal: tier === 1 ? 6 : (tier === 2 ? 8 : 10),
    caught: 0, mistakes: 0, lives: 3,
    items: [], spawnTimer: 0, lastTs: 0, rafId: null, nextId: 1
  };
  clearWaterRescueDomItems();
  const ov = document.getElementById('wr-start-overlay');
  if (ov) ov.classList.remove('hidden');
  const toggleBtn = document.getElementById('wr-toggle-btn');
  if (toggleBtn) toggleBtn.classList.add('hidden');
  const res = document.getElementById('wr-result');
  if (res) { res.classList.add('hidden'); res.innerHTML = ''; }
  const fb = document.getElementById('wr-feedback');
  if (fb) {
    fb.className = 'p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 text-center';
    fb.textContent = tier === 1
      ? '🐣 ചെറിയവർക്കുള്ള മോഡ്: ജീവൻ നഷ്ടപ്പെടില്ല! സന്തോഷമായി ശുദ്ധജലം പിടിക്കൂ.'
      : 'മഴ, കിണർ, പുഴ, കടൽ വെള്ളം പിടിക്കൂ — ചായ, പാൽ, ജ്യൂസ് ഒഴിവാക്കൂ!';
  }
  updateWaterRescueHud();
}

function startWaterRescue() {
  if (wrState.finished) initWaterRescue();
  const ov = document.getElementById('wr-start-overlay');
  if (ov) ov.classList.add('hidden');
  const toggleBtn = document.getElementById('wr-toggle-btn');
  if (toggleBtn) {
    toggleBtn.classList.remove('hidden');
    toggleBtn.textContent = '⏸️ നിർത്തുക';
  }
  wrState.running = true;
  wrState.paused = false;
  wrState.spawnTimer = 0.2;
  wrState.lastTs = performance.now();
  wrState.rafId = requestAnimationFrame(waterRescueLoop);
}

function toggleWaterRescuePause() {
  if (!wrState.running || wrState.finished) return;
  wrState.paused = !wrState.paused;
  const toggleBtn = document.getElementById('wr-toggle-btn');
  if (toggleBtn) toggleBtn.textContent = wrState.paused ? '▶️ തുടരുക' : '⏸️ നിർത്തുക';
  if (!wrState.paused) {
    wrState.lastTs = performance.now();
    wrState.rafId = requestAnimationFrame(waterRescueLoop);
  }
}

function spawnWaterRescueItem() {
  const arena = document.getElementById('wr-arena');
  if (!arena) return;
  const validPool = wrCatalog.valid.filter(x => x.tier <= wrState.tier);
  const avoidPool = wrCatalog.avoid.filter(x => x.tier <= wrState.tier);
  const isValid = Math.random() < (wrState.tier === 1 ? 0.62 : 0.56);
  const pool = isValid ? validPool : avoidPool;
  const def = pool[Math.floor(Math.random() * pool.length)];

  const arenaW = Math.max(240, arena.clientWidth || 320);
  const maxX = Math.max(12, arenaW - 96);
  const x = 8 + Math.random() * (maxX - 8);
  const baseSpeed = wrState.tier === 1 ? 42 : (wrState.tier === 2 ? 58 : 74);
  const speed = baseSpeed + Math.random() * 14;
  const id = wrState.nextId++;

  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'wr-item';
  el.style.transform = `translate3d(${x}px, -78px, 0)`;
  el.setAttribute('aria-label', def.name);
  el.innerHTML = `<span class="wr-ico">${def.icon}</span><span>${def.name}</span>`;
  el.onclick = () => tapWaterRescueItem(id);
  arena.appendChild(el);

  wrState.items.push({ id, x, y: -78, speed, isValid, def, el, done: false });
}

function tapWaterRescueItem(id) {
  if (!wrState.running || wrState.paused || wrState.finished) return;
  const item = wrState.items.find(it => it.id === id && !it.done);
  if (!item) return;
  item.done = true;

  const fb = document.getElementById('wr-feedback');
  if (item.isValid) {
    wrState.caught++;
    item.el.classList.add('wr-caught');
    playChime('success');
    if (fb) {
      fb.className = 'p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs sm:text-sm font-bold text-emerald-900 text-center';
      fb.textContent = `✅ കൊള്ളാം! ${item.def.exp}`;
    }
    setTimeout(() => item.el.remove(), 260);
    updateWaterRescueHud();
    if (wrState.caught >= wrState.goal) finishWaterRescue(true);
  } else {
    wrState.mistakes++;
    item.el.classList.add('wr-nudge');
    playChime('hint');
    if (wrState.tier > 1) wrState.lives = Math.max(0, wrState.lives - 1);
    if (fb) {
      fb.className = 'p-3.5 rounded-2xl bg-orange-50 border border-orange-200 text-xs sm:text-sm font-bold text-orange-900 text-center';
      fb.textContent = `💡 വീണ്ടും ശ്രമിക്കൂ! ${item.def.exp}`;
    }
    setTimeout(() => item.el.remove(), 340);
    updateWaterRescueHud();
    if (wrState.tier > 1 && wrState.lives <= 0) finishWaterRescue(false);
  }
}

function finishWaterRescue(won) {
  wrState.finished = true;
  stopWaterRescue();
  const toggleBtn = document.getElementById('wr-toggle-btn');
  if (toggleBtn) toggleBtn.classList.add('hidden');
  const res = document.getElementById('wr-result');
  if (!res) return;
  res.classList.remove('hidden');

  if (won) {
    const stars = wrState.mistakes <= 1 ? 3 : (wrState.mistakes <= 3 ? 2 : 1);
    const earned = awardTieredGameStars(stars, 'ജല രക്ഷകൻ', '💧');
    res.className = 'p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2';
    res.innerHTML = `
      <p class="text-2xl">${renderStarIcons(stars)}</p>
      <p class="text-lg font-extrabold text-emerald-900">മാഷാ അല്ലാഹ്! ശുദ്ധജലം എല്ലാം പിടിച്ചു! (+${earned} ⭐)</p>
      <p class="text-xs sm:text-sm text-emerald-800 font-semibold">മഴ, കിണർ, പുഴ, കടൽ വെള്ളം എന്നിവ ശുദ്ധജലമാണ്; ചായ, പാൽ, ജ്യൂസ് എന്നിവ വുളൂഇന് പറ്റില്ല.</p>
      <button type="button" onclick="initWaterRescue(); startWaterRescue();" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും കളിക്കാം</button>`;
  } else {
    res.className = 'p-5 rounded-2xl bg-amber-50 border border-amber-200 text-center space-y-2';
    res.innerHTML = `
      <p class="text-2xl">💪💧</p>
      <p class="text-base font-extrabold text-amber-900">സാരമില്ല, വീണ്ടും ശ്രമിക്കാം! (${wrState.caught} / ${wrState.goal} പിടിച്ചു)</p>
      <p class="text-xs text-amber-800 font-semibold">ശുദ്ധജല പാത്രങ്ങൾ മാത്രം ശ്രദ്ധയോടെ തൊട്ടു പിടിക്കൂ.</p>
      <button type="button" onclick="initWaterRescue(); startWaterRescue();" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും തുടങ്ങാം</button>`;
  }
}

function waterRescueLoop(ts) {
  if (!wrState.running || wrState.paused || wrState.finished) return;
  const arena = document.getElementById('wr-arena');
  if (!arena) return stopWaterRescue();
  const dt = Math.min(0.05, Math.max(0.001, (ts - wrState.lastTs) / 1000));
  wrState.lastTs = ts;

  wrState.spawnTimer -= dt;
  const interval = wrState.tier === 1 ? 1.55 : (wrState.tier === 2 ? 1.25 : 1.0);
  if (wrState.spawnTimer <= 0 && wrState.items.filter(it => !it.done).length < 6) {
    spawnWaterRescueItem();
    wrState.spawnTimer = interval;
  }

  const arenaH = arena.clientHeight || 360;
  wrState.items.forEach(it => {
    if (it.done) return;
    it.y += it.speed * dt;
    it.el.style.transform = `translate3d(${it.x}px, ${it.y}px, 0)`;
    if (it.y > arenaH + 10) {
      it.done = true;
      it.el.remove();
    }
  });
  wrState.items = wrState.items.filter(it => !it.done);
  wrState.rafId = requestAnimationFrame(waterRescueLoop);
}

// ---------- GAME 5: MISTAKE DETECTIVE (തെറ്റ് കണ്ടെത്താം) ----------
function mdBaseChildSvg(innerSvg) {
  return `<svg viewBox="0 0 320 220" class="w-full max-w-[320px] h-52" fill="none">${floorShadow(160, 200, 72)}${innerSvg}</svg>`;
}

const mdCases = [
  {
    tier: 1,
    caption: 'അഹ്മദ് വുളൂഇൽ കൈ കഴുകുകയാണ്...',
    spots: [
      { id: 'face', label: 'മുഖം' },
      { id: 'elbow', label: 'കൈമുട്ട് (ഉണങ്ങിയിരിക്കുന്നു)' },
      { id: 'feet', label: 'കാലുകൾ' }
    ],
    mistakeSpot: 'elbow',
    fixes: [
      { t: 'കൈമുട്ട് ഉൾപ്പെടെ വെള്ളം ഒലിപ്പിച്ച് കഴുകണം', ok: true },
      { t: 'വിരൽത്തുമ്പ് മാത്രം നനച്ചാൽ മതി', ok: false },
      { t: 'കൈമുട്ട് കഴുകാൻ പാടില്ല', ok: false }
    ],
    exp: 'രണ്ടു കൈകളും വിരലറ്റം മുതൽ കൈമുട്ട് ഉൾപ്പെടെ കഴുകുന്നത് വുളൂഇന്റെ ഫർളാണ്.',
    svg: (found) => mdBaseChildSvg(`
      <path d="M128 134 H192 L188 194 H132 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/>
      ${headFront(160, 86, false)}
      <path d="M190 120 L234 106 L270 92" stroke="#F3C6A5" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M234 106 L270 92" stroke="#0284C7" stroke-width="8" stroke-linecap="round"/>
      <circle cx="198" cy="117" r="18" fill="${found ? '#EF5A29' : '#FDE047'}" fill-opacity="${found ? '0.65' : '0.45'}" stroke="${found ? '#EA580C' : '#CA8A04'}" stroke-width="2.5" stroke-dasharray="5 3" class="md-hotspot" onclick="pickMistakeSpot('elbow')"/>
      <text x="198" y="150" text-anchor="middle" font-size="11" font-weight="bold" fill="#9A3412">ഉണങ്ങിയ കൈമുട്ട്</text>
    `)
  },
  {
    tier: 1,
    caption: 'സലിം വുളൂഇൽ കാൽ കഴുകുകയാണ്...',
    spots: [
      { id: 'head', label: 'തല' },
      { id: 'hand', label: 'കൈകൾ' },
      { id: 'ankle', label: 'ഞെരിയാണി (കണങ്കാൽ)' }
    ],
    mistakeSpot: 'ankle',
    fixes: [
      { t: 'ഞെരിയാണി ഉൾപ്പെടെ കാൽ കഴുകണം', ok: true },
      { t: 'കാൽവിരൽ മാത്രം കഴുകിയാൽ മതി', ok: false },
      { t: 'ഞെരിയാണി കഴുകേണ്ടതില്ല', ok: false }
    ],
    exp: 'രണ്ടു കാലുകളും കണങ്കാലിലെ ഞെരിയാണി (മുഴ) ഉൾപ്പെടെ വെള്ളം ഒലിപ്പിച്ച് കഴുകൽ ഫർളാണ്.',
    svg: (found) => mdBaseChildSvg(`
      <path d="M142 46 V136 Q142 156 164 156 H224 Q236 156 236 168 Q236 180 222 180 H136 Q116 180 116 152 V46 Z" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.4"/>
      <path d="M174 156 H228 Q236 156 236 168 Q236 180 222 180 H174 Z" fill="#38BDF8" fill-opacity="0.75"/>
      <circle cx="136" cy="128" r="20" fill="${found ? '#EF5A29' : '#FDE047'}" fill-opacity="${found ? '0.65' : '0.45'}" stroke="${found ? '#EA580C' : '#CA8A04'}" stroke-width="2.5" stroke-dasharray="5 3" class="md-hotspot" onclick="pickMistakeSpot('ankle')"/>
      <text x="136" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#9A3412">ഞെരിയാണി ഉണങ്ങി</text>
    `)
  },
  {
    tier: 1,
    caption: 'അഹ്മദ് റുകൂഅ് ചെയ്യുകയാണ്...',
    spots: [
      { id: 'feet', label: 'കാലുകൾ' },
      { id: 'back', label: 'മുതുകും കൈകളും' },
      { id: 'cap', label: 'തൊപ്പി' }
    ],
    mistakeSpot: 'back',
    fixes: [
      { t: 'മുതുകും പിരടിയും 90° നേരെയാക്കി, കൈകൾ കാൽമുട്ടിൽ വെക്കണം', ok: true },
      { t: 'തല മാത്രം ചെറുതായി കുനിഞ്ഞാൽ മതി', ok: false },
      { t: 'കൈകൾ ഉയർത്തിപ്പിടിക്കണം', ok: false }
    ],
    exp: 'റുകൂഇൽ ഇരുകൈപ്പത്തികളും കാൽമുട്ടുകളിൽ എത്തുന്നത്ര കുനിയൽ നിർബന്ധമാണ്; മുതുക് മേശപ്പുറം പോലെ 90° നേരെയാക്കൽ സുന്നത്താണ്.',
    svg: (found) => mdBaseChildSvg(`
      <path d="M138 142 V194 H154" stroke="#334155" stroke-width="16" stroke-linecap="round"/>
      <path d="M132 138 L206 94" stroke="#1E293B" stroke-width="28" stroke-linecap="round"/>
      <path d="M132 138 L206 94" stroke="#F8FAFC" stroke-width="23" stroke-linecap="round"/>
      <circle cx="222" cy="84" r="18" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
      <line x1="128" y1="124" x2="210" y2="80" stroke="${found ? '#EF5A29' : '#EAB308'}" stroke-width="6" stroke-dasharray="6 4" class="md-hotspot" onclick="pickMistakeSpot('back')"/>
      <text x="206" y="138" text-anchor="middle" font-size="11" font-weight="bold" fill="#9A3412">വേണ്ടത്ര കുനിഞ്ഞിട്ടില്ല!</text>
    `)
  },
  {
    tier: 2,
    caption: 'സൈദ് സുജൂദ് ചെയ്യുകയാണ്...',
    spots: [
      { id: 'forehead', label: 'നെറ്റി' },
      { id: 'elbows', label: 'കൈമുട്ടുകൾ നിലത്താണ്' },
      { id: 'toes', label: 'കാൽവിരലുകൾ' }
    ],
    mistakeSpot: 'elbows',
    fixes: [
      { t: 'കൈമുട്ടുകൾ നിലത്തുനിന്ന് ഉയർത്തിപ്പിടിക്കണം', ok: true },
      { t: 'കൈമുട്ടുകൾ നിലത്ത് അമർത്തി വെക്കണം', ok: false },
      { t: 'കാൽമുട്ടുകൾ ഉയർത്തിപ്പിടിക്കണം', ok: false }
    ],
    exp: 'സുജൂദിൽ 7 അവയവങ്ങൾ നിലത്തുവെക്കണം; കൈമുട്ടുകൾ നിലത്തുനിന്ന് ഉയർത്തിപ്പിടിക്കലാണ് സുന്നത്ത്.',
    svg: (found) => mdBaseChildSvg(`
      <line x1="36" y1="192" x2="284" y2="192" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
      <path d="M84 190 L102 164 L150 188" stroke="#334155" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M150 186 L142 142 Q182 128 218 174" stroke="#F8FAFC" stroke-width="24" stroke-linecap="round"/>
      <path d="M150 186 L142 142 Q182 128 218 174" stroke="#1E293B" stroke-width="2.2" fill="none"/>
      <path d="M196 146 L186 190 L226 190" stroke="#F3C6A5" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="242" cy="180" r="15" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.2"/>
      <circle cx="186" cy="188" r="14" fill="${found ? '#EF5A29' : '#FDE047'}" fill-opacity="${found ? '0.65' : '0.45'}" stroke="${found ? '#EA580C' : '#CA8A04'}" stroke-width="2.5" class="md-hotspot" onclick="pickMistakeSpot('elbows')"/>
      <text x="186" y="168" text-anchor="middle" font-size="10" font-weight="bold" fill="#9A3412">കൈമുട്ട് നിലത്ത്!</text>
    `)
  },
  {
    tier: 2,
    caption: 'റയ്യാൻ കൈകൾ കഴുകിയ ഉടനെ കാലുകൾ കഴുകാൻ തുടങ്ങി...',
    spots: [
      { id: 'order', label: 'ക്രമം (തല തടവാൻ മറന്നു)' },
      { id: 'face', label: 'മുഖം കഴുകൽ' },
      { id: 'hands', label: 'കൈകൾ' }
    ],
    mistakeSpot: 'order',
    fixes: [
      { t: 'കൈകൾ കഴിഞ്ഞാൽ ആദ്യം തല തടവണം, പിന്നെ കാലുകൾ കഴുകണം', ok: true },
      { t: 'ഏത് ക്രമത്തിൽ കഴുകിയാലും കുഴപ്പമില്ല', ok: false },
      { t: 'ആദ്യം കാലുകൾ കഴുകണം', ok: false }
    ],
    exp: 'തർത്തീബ് (കൃത്യമായ ക്രമം) വുളൂഇന്റെ ഫർളാണ്: മുഖം → കൈകൾ → തല തടവൽ → കാലുകൾ.',
    svg: (found) => mdBaseChildSvg(`
      <rect x="26" y="54" width="76" height="44" rx="12" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
      <text x="64" y="81" text-anchor="middle" font-size="12" font-weight="bold" fill="#065F46">1. മുഖം</text>
      <rect x="118" y="54" width="76" height="44" rx="12" fill="#ECFDF5" stroke="#059669" stroke-width="2"/>
      <text x="156" y="81" text-anchor="middle" font-size="12" font-weight="bold" fill="#065F46">2. കൈകൾ</text>
      <rect x="210" y="54" width="84" height="44" rx="12" fill="${found ? '#FFEDD5' : '#FEF9C3'}" stroke="${found ? '#EF5A29' : '#CA8A04'}" stroke-width="2.5" stroke-dasharray="5 3" class="md-hotspot" onclick="pickMistakeSpot('order')"/>
      <text x="252" y="81" text-anchor="middle" font-size="12" font-weight="bold" fill="#9A3412">3. കാലുകൾ?</text>
      <text x="160" y="140" text-anchor="middle" font-size="13" font-weight="bold" fill="#334155">ഇവിടെ ഒരു പ്രധാന ഘട്ടം വിട്ടുപോയി!</text>
    `)
  },
  {
    tier: 3,
    caption: 'അമീന നഖത്തിൽ കട്ടിയുള്ള പെയിന്റോടെ വുളൂഅ് എടുക്കുകയാണ്...',
    spots: [
      { id: 'paint', label: 'നഖത്തിലെ കട്ടിയുള്ള പെയിന്റ്' },
      { id: 'sleeve', label: 'കൈയ്യുറ' },
      { id: 'henna', label: 'മൈലാഞ്ചിയുടെ നിറം' }
    ],
    mistakeSpot: 'paint',
    fixes: [
      { t: 'കട്ടിയുള്ള പെയിന്റ് (ഹായിൽ) നീക്കം ചെയ്ത ശേഷമേ വുളൂഅ് എടുക്കാവൂ', ok: true },
      { t: 'മൈലാഞ്ചിയുടെ വെറും നിറവും തടസ്സമാണ്', ok: false },
      { t: 'പെയിന്റിന് മുകളിലൂടെ വെള്ളം ഒഴിച്ചാൽ മതി', ok: false }
    ],
    exp: 'കട്ടിയുള്ള പെയിന്റ്, മെഴുക് എന്നിവ വെള്ളം ചേരുന്നതിന് തടസ്സമാണ് (ഹായിൽ). മൈലാഞ്ചിയുടെ വെറും നിറം തടസ്സമല്ല.',
    svg: (found) => mdBaseChildSvg(`
      <rect x="112" y="58" width="96" height="122" rx="44" fill="#F3C6A5" stroke="#1E293B" stroke-width="2.6"/>
      <rect x="130" y="68" width="60" height="58" rx="22" fill="${found ? '#EF5A29' : '#E11D48'}" stroke="#1E293B" stroke-width="2.4" class="md-hotspot" onclick="pickMistakeSpot('paint')"/>
      <text x="160" y="102" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">പെയിന്റ്</text>
      <text x="160" y="160" text-anchor="middle" font-size="11" font-weight="bold" fill="#7C2D12">കട്ടിയുള്ള പാളി!</text>
    `)
  },
  {
    tier: 3,
    caption: 'ഖിയാമിൽ കൈ കെട്ടിയ സ്ഥലം നോക്കൂ...',
    spots: [
      { id: 'head', label: 'തല' },
      { id: 'hands', label: 'കൈ കെട്ടിയ സ്ഥലം (പൊക്കിളിന് താഴെ)' },
      { id: 'feet', label: 'കാലുകൾ' }
    ],
    mistakeSpot: 'hands',
    fixes: [
      { t: 'നെഞ്ചിന് താഴെയും പൊക്കിളിന് മുകളിലുമായി കൈ കെട്ടണം', ok: true },
      { t: 'കൈകൾ ചുമലിന് മുകളിൽ ഉയർത്തണം', ok: false },
      { t: 'രണ്ടു കൈകളും കാൽമുട്ടിൽ വെക്കണം', ok: false }
    ],
    exp: 'ഫത്ഹുൽ മുഈൻ പ്രകാരം ഖിയാമിൽ വലതുകൈ ഇടതുകൈ മണിബന്ധം പിടിച്ച് നെഞ്ചിന് താഴെയും പൊക്കിളിന് മുകളിലുമായി വെക്കണം.',
    svg: (found) => mdBaseChildSvg(`
      <rect x="144" y="156" width="12" height="36" rx="6" fill="#334155"/>
      <rect x="164" y="156" width="12" height="36" rx="6" fill="#334155"/>
      <path d="M134 90 H186 L192 162 H128 Z" fill="#F8FAFC" stroke="#1E293B" stroke-width="2.2"/>
      ${headFront(160, 68, false)}
      <rect x="140" y="140" width="40" height="14" rx="7" fill="${found ? '#EF5A29' : '#FDE047'}" stroke="#1E293B" stroke-width="2" class="md-hotspot" onclick="pickMistakeSpot('hands')"/>
      <text x="160" y="132" text-anchor="middle" font-size="9.5" font-weight="bold" fill="#9A3412">പൊക്കിളിന് താഴെ!</text>
    `)
  }
];

let mdDeck = [], mdIdx = 0, mdSpotFound = false, mdFirstTryHits = 0, mdHadMiss = false;

function initMistakeDetective() {
  const tier = getGameDifficulty();
  mdDeck = shuffleArr(mdCases.filter(c => c.tier <= tier));
  mdIdx = 0; mdSpotFound = false; mdFirstTryHits = 0; mdHadMiss = false;
  document.getElementById('md-result')?.classList.add('hidden');
  document.getElementById('md-next-btn')?.classList.add('hidden');
  renderMistakeCase();
}

function renderMistakeCase() {
  const item = mdDeck[mdIdx];
  if (!item) return;
  document.getElementById('md-progress-pill').textContent = `കേസ് ${mdIdx + 1} / ${mdDeck.length}`;
  document.getElementById('md-scene-box').innerHTML = item.svg(mdSpotFound);
  document.getElementById('md-scene-caption').textContent = item.caption;
  document.getElementById('md-step1-box').classList.toggle('hidden', mdSpotFound);
  document.getElementById('md-step2-box').classList.toggle('hidden', !mdSpotFound);
  document.getElementById('md-next-btn').classList.add('hidden');
  const fb = document.getElementById('md-feedback');
  if (fb) fb.classList.add('hidden');

  const shuffledSpots = shuffleArr(item.spots);
  document.getElementById('md-spot-btns').innerHTML = shuffledSpots.map(s => `
    <button type="button" onclick="pickMistakeSpot('${s.id}')"
      class="game-touch-btn px-4 py-3 rounded-2xl bg-slate-50 hover:bg-amber-50 border-2 border-slate-200 text-slate-800 font-bold text-xs sm:text-sm text-left transition">
      ${s.label}
    </button>`).join('');

  const shuffledFixes = shuffleArr(item.fixes);
  document.getElementById('md-fix-btns').innerHTML = shuffledFixes.map(f => `
    <button type="button" onclick="pickMistakeFix(${Boolean(f.ok)})"
      class="game-touch-btn w-full px-4 py-3 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-slate-200 text-slate-800 font-bold text-xs sm:text-sm text-left transition">
      ${f.t}
    </button>`).join('');
}

function pickMistakeSpot(spotId) {
  const item = mdDeck[mdIdx];
  if (!item || mdSpotFound) return;
  const fb = document.getElementById('md-feedback');
  if (spotId === item.mistakeSpot) {
    mdSpotFound = true;
    playChime('success');
    renderMistakeCase();
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = '✅ മിടുക്കൻ! തെറ്റ് കണ്ടെത്തി — ഇനി ശരിയായ തിരുത്ത് തിരഞ്ഞെടുക്കൂ!';
    fb.classList.remove('hidden');
  } else {
    mdHadMiss = true;
    playChime('hint');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = '💡 ഈ ഭാഗം ശരിയാണ്! ചിത്രത്തിലെ മഞ്ഞ/അടയാളമിട്ട ഭാഗം ശ്രദ്ധിച്ച് വീണ്ടും നോക്കൂ.';
    fb.classList.remove('hidden');
  }
}

function pickMistakeFix(isOk) {
  const item = mdDeck[mdIdx];
  const fb = document.getElementById('md-feedback');
  if (isOk) {
    if (!mdHadMiss) mdFirstTryHits++;
    playChime('success');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = `🌟 ശരിയാണ്! ${item.exp}`;
    fb.classList.remove('hidden');
    document.getElementById('md-fix-btns').querySelectorAll('button').forEach(b => b.disabled = true);
    const nextBtn = document.getElementById('md-next-btn');
    nextBtn.textContent = mdIdx === mdDeck.length - 1 ? 'ഫലം കാണാം 🏆' : 'അടുത്ത ചിത്രം →';
    nextBtn.classList.remove('hidden');
  } else {
    mdHadMiss = true;
    playChime('hint');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = 'സാരമില്ല, വീണ്ടും ശ്രമിക്കാം! വുളൂഇന്റെയും നിസ്കാരത്തിന്റെയും പാഠം ഒന്ന് ഓർത്തുനോക്കൂ.';
    fb.classList.remove('hidden');
  }
}

function nextMistakeCase() {
  if (mdIdx < mdDeck.length - 1) {
    mdIdx++;
    mdSpotFound = false;
    mdHadMiss = false;
    renderMistakeCase();
  } else {
    const ratio = mdFirstTryHits / Math.max(1, mdDeck.length);
    const stars = ratio >= 0.8 ? 3 : (ratio >= 0.5 ? 2 : 1);
    const earned = awardTieredGameStars(stars, 'മിടുക്കൻ ഡിറ്റക്ടീവ്', '🔎');
    const res = document.getElementById('md-result');
    res.classList.remove('hidden');
    res.innerHTML = `
      <p class="text-2xl">${renderStarIcons(stars)}</p>
      <p class="text-lg font-extrabold text-emerald-900">എല്ലാ തെറ്റുകളും കണ്ടെത്തി! (+${earned} ⭐)</p>
      <p class="text-xs sm:text-sm text-emerald-800 font-semibold">${mdFirstTryHits} / ${mdDeck.length} ആദ്യ ശ്രമത്തിൽ തന്നെ ശരിയാക്കി.</p>
      <button type="button" onclick="initMistakeDetective()" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും കളിക്കാം</button>`;
    document.getElementById('md-next-btn').classList.add('hidden');
  }
}

// ---------- GAME 6: MOSQUE BUILDER (പള്ളി പണിയാം) ----------
const mbQuestions = [
  // Tier 1 (6 Qs)
  { tier: 1, q: 'വുളൂഇന്റെ ഫർളുകൾ എത്രയാണ്?', opts: ['6 എണ്ണം', '4 എണ്ണം', '8 എണ്ണം'], ans: 0, exp: 'നിയ്യത്ത്, മുഖം, കൈകൾ, തല, കാലുകൾ, ക്രമം — ആകെ 6 ഫർളുകൾ.' },
  { tier: 1, q: 'സുജൂദിൽ എത്ര അവയവങ്ങൾ നിലത്തു മുട്ടിക്കണം?', opts: ['7 അവയവങ്ങൾ', '5 അവയവങ്ങൾ', '3 അവയവങ്ങൾ'], ans: 0, exp: 'നെറ്റി, 2 കൈവെള്ളകൾ, 2 കാൽമുട്ടുകൾ, 2 കാൽവിരലുകൾ — ആകെ 7.' },
  { tier: 1, q: 'സുബ്ഹ് നിസ്കാരം എത്ര റക്അത്താണ്?', opts: ['2 റക്അത്ത്', '3 റക്അത്ത്', '4 റക്അത്ത്'], ans: 0, exp: 'സുബ്ഹ് ഫർള് നിസ്കാരം 2 റക്അത്താണ്.' },
  { tier: 1, q: 'എത്ര വയസ്സാകുമ്പോഴാണ് കുട്ടികളോട് നിസ്കരിക്കാൻ കൽപ്പിക്കേണ്ടത്?', opts: ['7 വയസ്സ്', '5 വയസ്സ്', '12 വയസ്സ്'], ans: 0, exp: '7 വയസ്സ് തികയുമ്പോൾ നിസ്കരിക്കാൻ കൽപ്പിക്കണം.' },
  { tier: 1, q: 'വുളൂഇന് പറ്റുന്ന ശുദ്ധജലം ഏത്?', opts: ['മഴവെള്ളം', 'ചായ', 'പാൽ'], ans: 0, exp: 'മഴ, കിണർ, പുഴ, കടൽ വെള്ളം എന്നിവ വുളൂഇന് പറ്റുന്ന ശുദ്ധജലമാണ്.' },
  { tier: 1, q: 'സലാം പറയലും മടക്കലും എങ്ങനെയാണ്?', opts: ['പറയൽ സുന്നത്ത്, മടക്കൽ ഫർള്', 'രണ്ടും നിർബന്ധമല്ല', 'മടക്കൽ മാത്രം സുന്നത്ത്'], ans: 0, exp: 'സലാം പറയൽ സുന്നത്തും കേട്ടവർക്ക് മടക്കൽ ഫർളുമാണ്.' },
  // Tier 2 (adds 2 Qs = 8)
  { tier: 2, q: 'ജമാഅത്ത് നിസ്കാരത്തിന് ഒറ്റയ്ക്ക് നിസ്കരിക്കുന്നതിനേക്കാൾ എത്ര ഇരട്ടി പ്രതിഫലമുണ്ട്?', opts: ['27 ഇരട്ടി', '10 ഇരട്ടി', '50 ഇരട്ടി'], ans: 0, exp: 'ജമാഅത്ത് നിസ്കാരത്തിന് 27 ഇരട്ടി പ്രതിഫലമുണ്ട്.' },
  { tier: 2, q: 'പ്രബലമായ (മുഅക്കദ്) റവാത്തിബ് സുന്നത്തുകൾ ആകെ എത്ര റക്അത്താണ്?', opts: ['10 റക്അത്ത്', '6 റക്അത്ത്', '14 റക്അത്ത്'], ans: 0, exp: 'സുബ്ഹ് മുമ്പ് 2, ളുഹ്ർ മുമ്പ് 2+ശേഷം 2, മഗ്രിബ് ശേഷം 2, ഇശാഅ് ശേഷം 2 — ആകെ 10.' },
  // Tier 3 (adds 4 richer Qs replacing Tier 1 easy ones in Tier 3 pool = 8)
  { tier: 3, q: 'സ്വർണ്ണത്തിന്റെയും വെള്ളിയുടെയും സകാത്ത് നിസ്വാബ് യഥാക്രമം എത്ര?', opts: ['85 ഗ്രാം & 595 ഗ്രാം', '70 ഗ്രാം & 500 ഗ്രാം', '100 ഗ്രാം & 700 ഗ്രാം'], ans: 0, exp: 'സ്വർണ്ണം 85 ഗ്രാം, വെള്ളി 595 ഗ്രാം (2.5% സകാത്ത്).' },
  { tier: 3, q: 'ഹജ്ജിന്റെ റുക്‌നുകൾ (പ്രധാന ഘടകങ്ങൾ) എത്രയാണ്?', opts: ['6 റുക്‌നുകൾ', '4 റുക്‌നുകൾ', '9 റുക്‌നുകൾ'], ans: 0, exp: 'ഇഹ്റാം, അറഫ, ത്വവാഫ്, സഅ്‌യ്, മുടി നീക്കൽ, ക്രമം — 6 റുക്‌നുകൾ.' },
  { tier: 3, q: 'വിവാഹത്തിന്റെ (നികാഹ്) റുക്‌നുകൾ എത്രയാണ്?', opts: ['5 റുക്‌നുകൾ', '3 റുക്‌നുകൾ', '7 റുക്‌നുകൾ'], ans: 0, exp: 'വരൻ, വധു, വലിയ്യ്, 2 സാക്ഷികൾ, ഈജാബ്-ഖബൂൽ — 5 റുക്‌നുകൾ.' },
  { tier: 3, q: 'മയ്യിത്ത് നിസ്കാരത്തിൽ എത്ര തക്ബീറുകളാണ് ഉള്ളത്?', opts: ['4 തക്ബീർ', '2 തക്ബീർ', '6 തക്ബീർ'], ans: 0, exp: 'റുകൂഉം സുജൂദും ഇല്ലാതെ 4 തക്ബീറുകൾ.' },
  { tier: 3, q: 'നിധി (റികാസ്) ലഭിച്ചാൽ സകാത്ത് നിരക്ക് എത്രയാണ്?', opts: ['20% (അഞ്ചിലൊന്ന്)', '2.5%', '10%'], ans: 0, exp: 'ജാഹിലിയ്യാ നിധിക്ക് (റികാസ്) വർഷം കാത്തിരിക്കാതെ 20% സകാത്ത് നൽകണം.' },
  { tier: 3, q: 'ചെലവില്ലാതെ മഴവെള്ളം കൊണ്ട് നനച്ച കൃഷിയുടെ സകാത്ത് എത്ര?', opts: ['10% (പത്തിലൊന്ന്)', '5%', '2.5%'], ans: 0, exp: 'ചെലവില്ലാതെ നനച്ചാൽ 10%, ചെലവോടെ നനച്ചാൽ 5%.' }
];

const mbPartNames = ['തറ & അടിത്തറ', 'ചുമരുകൾ (ഇഷ്ടികകൾ)', 'കമാന വാതിൽ', 'ജനാലകൾ', 'ഇടതു മിനാരം', 'വലതു മിനാരം', 'കുംഭഗോപുരം (Dome)', 'ചന്ദ്രക്കലയും പൂന്തോട്ടവും'];
let mbDeck = [], mbBuilt = 0, mbMistakes = 0;

function renderMosqueSvg(built, total) {
  // Map progress proportionally to 8 visual pieces so 6-question Tier 1 also finishes the full mosque!
  const stage = total > 0 ? Math.round((built / total) * 8) : 0;
  const parts = [];
  parts.push(`<rect x="0" y="198" width="320" height="26" fill="#BBF7D0"/>`);
  if (stage >= 1) parts.push(`<rect class="mb-piece" x="48" y="184" width="224" height="16" rx="4" fill="#94A3B8" stroke="#334155" stroke-width="2"/>`);
  if (stage >= 2) parts.push(`<rect class="mb-piece" x="76" y="114" width="168" height="72" rx="4" fill="#FEF3C7" stroke="#92400E" stroke-width="2.2"/>
    <line x1="76" y1="138" x2="244" y2="138" stroke="#D97706" stroke-opacity="0.35" stroke-width="1.5"/>
    <line x1="76" y1="162" x2="244" y2="162" stroke="#D97706" stroke-opacity="0.35" stroke-width="1.5"/>`);
  if (stage >= 3) parts.push(`<path class="mb-piece" d="M138 186 V148 A22 22 0 0 1 182 148 V186 Z" fill="#047857" stroke="#064E3B" stroke-width="2"/>`);
  if (stage >= 4) parts.push(`<g class="mb-piece">
    <rect x="96" y="138" width="22" height="28" rx="11" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
    <rect x="202" y="138" width="22" height="28" rx="11" fill="#38BDF8" stroke="#0369A1" stroke-width="2"/>
  </g>`);
  if (stage >= 5) parts.push(`<g class="mb-piece">
    <rect x="52" y="72" width="24" height="114" fill="#FDE68A" stroke="#92400E" stroke-width="2"/>
    <path d="M50 72 Q64 46 78 72 Z" fill="#059669" stroke="#064E3B" stroke-width="2"/>
  </g>`);
  if (stage >= 6) parts.push(`<g class="mb-piece">
    <rect x="244" y="72" width="24" height="114" fill="#FDE68A" stroke="#92400E" stroke-width="2"/>
    <path d="M242 72 Q256 46 270 72 Z" fill="#059669" stroke="#064E3B" stroke-width="2"/>
  </g>`);
  if (stage >= 7) parts.push(`<path class="mb-piece" d="M98 114 Q160 28 222 114 Z" fill="#059669" stroke="#064E3B" stroke-width="2.4"/>`);
  if (stage >= 8) parts.push(`<g class="mb-piece">
    <circle cx="160" cy="40" r="10" fill="#FACC15"/>
    <circle cx="164" cy="38" r="8" fill="#E0F2FE"/>
    <circle cx="32" cy="196" r="12" fill="#22C55E"/>
    <circle cx="288" cy="196" r="12" fill="#22C55E"/>
    <text x="160" y="20" text-anchor="middle" font-size="13" font-weight="bold" fill="#065F46">✨ പള്ളി പൂർത്തിയായി! ✨</text>
  </g>`);
  return `<svg viewBox="0 0 320 220" class="w-full max-w-[340px] h-56" fill="none">${parts.join('')}</svg>`;
}

function initMosqueBuilder() {
  const tier = getGameDifficulty();
  if (tier === 1) mbDeck = shuffleArr(mbQuestions.filter(q => q.tier === 1));
  else if (tier === 2) mbDeck = shuffleArr(mbQuestions.filter(q => q.tier <= 2)).slice(0, 8);
  else mbDeck = shuffleArr([...mbQuestions.filter(q => q.tier === 3), ...mbQuestions.filter(q => q.tier === 2)]).slice(0, 8);

  mbBuilt = 0; mbMistakes = 0;
  document.getElementById('mb-q-box').classList.remove('hidden');
  document.getElementById('mb-feedback').classList.add('hidden');
  document.getElementById('mb-result').classList.add('hidden');
  renderMosqueBuilder();
}

function renderMosqueBuilder() {
  document.getElementById('mb-progress-pill').textContent = `ഭാഗം ${mbBuilt} / ${mbDeck.length}`;
  document.getElementById('mb-svg-box').innerHTML = renderMosqueSvg(mbBuilt, mbDeck.length);
  const stageIdx = Math.min(mbPartNames.length - 1, Math.floor((mbBuilt / Math.max(1, mbDeck.length)) * 8));
  document.getElementById('mb-part-label').textContent = mbBuilt === 0
    ? 'ആദ്യത്തെ ശരിയുത്തരത്തിൽ തറ ഉയർത്താം!'
    : (mbBuilt >= mbDeck.length ? 'മാഷാ അല്ലാഹ്! മനോഹരമായ പള്ളി പൂർത്തിയായി! 🕌' : `അടുത്തത്: ${mbPartNames[stageIdx]}`);

  if (mbBuilt >= mbDeck.length) {
    document.getElementById('mb-q-box').classList.add('hidden');
    const stars = mbMistakes <= 1 ? 3 : (mbMistakes <= 3 ? 2 : 1);
    const earned = awardTieredGameStars(stars, 'പള്ളി ശിൽപി', '🕌');
    const res = document.getElementById('mb-result');
    res.classList.remove('hidden');
    res.innerHTML = `
      <p class="text-2xl">${renderStarIcons(stars)}</p>
      <p class="text-lg font-extrabold text-emerald-900">പള്ളി പൂർത്തിയായി! (+${earned} ⭐)</p>
      <p class="text-xs sm:text-sm text-emerald-800 font-semibold">നല്ല അറിവിലൂടെ നീ മനോഹരമായ ഒരു പള്ളി നിർമ്മിച്ചു!</p>
      <button type="button" onclick="initMosqueBuilder()" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും പണിയാം</button>`;
    return;
  }

  const item = mbDeck[mbBuilt];
  document.getElementById('mb-q-text').textContent = item.q;
  const opts = shuffleArr(item.opts.map((t, idx) => ({ t, ok: idx === item.ans })));
  document.getElementById('mb-opts').innerHTML = opts.map(o => `
    <button type="button" onclick="answerMosqueBuilder(${o.ok})"
      class="game-touch-btn w-full px-4 py-3 rounded-2xl bg-white hover:bg-emerald-50 border-2 border-slate-200 text-slate-800 font-bold text-sm text-left transition">
      ${o.t}
    </button>`).join('');
}

function answerMosqueBuilder(isOk) {
  const item = mbDeck[mbBuilt];
  const fb = document.getElementById('mb-feedback');
  fb.classList.remove('hidden');
  if (isOk) {
    mbBuilt++;
    playChime('success');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = `✅ ശരി! പുതിയൊരു ഭാഗം കൂടി ചേർത്തു. ${item.exp}`;
    renderMosqueBuilder();
  } else {
    mbMistakes++;
    playChime('hint');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = `സാരമില്ല, വീണ്ടും ശ്രമിക്കാം! ${item.exp}`;
  }
}

// ---------- GAME 7: MEMORY MATCH (ഓർമ്മക്കളി) ----------
// Strictly pairs dua labels/occasions or prayer/rakaat counts — NO Quran verses or Allah's name as hidden/wrong cards!
const mmSets = {
  dua: [
    { tier: 1, a: 'വുളൂഇന് ശേഷമുള്ള ദുആ', b: 'വുളൂഅ് കഴിഞ്ഞാൽ', exp: 'വുളൂഅ് പൂർത്തിയാക്കിയ ഉടനെ ചൊല്ലേണ്ട ദുആ.' },
    { tier: 1, a: 'കടക്കുമ്പോഴുള്ള ദുആ', b: 'ശൗചാലയത്തിൽ ഇടതുകാൽ വെക്കുമ്പോൾ', exp: 'ശൗചാലയത്തിൽ ഇടതുകാൽ വെച്ച് കടക്കുമ്പോൾ ചൊല്ലുന്ന ദുആ.' },
    { tier: 1, a: 'ഇറങ്ങുമ്പോഴുള്ള ദുആ', b: 'ശൗചാലയത്തിൽ നിന്ന് വലതുകാൽ വെക്കുമ്പോൾ', exp: 'ശൗചാലയത്തിൽ നിന്ന് വലതുകാൽ വെച്ച് ഇറങ്ങുമ്പോൾ ചൊല്ലുന്ന ദുആ.' },
    { tier: 1, a: 'ബാങ്കിന് ശേഷമുള്ള ദുആ', b: 'ബാങ്ക് കേട്ടു കഴിഞ്ഞാൽ', exp: 'ബാങ്ക് പൂർണ്ണമായി കേട്ടു കഴിഞ്ഞാൽ ചൊല്ലുന്ന ദുആ.' },
    { tier: 2, a: 'റുകൂഇലെ തസ്ബീഹ്', b: '90° കുനിഞ്ഞു നിൽക്കുമ്പോൾ', exp: 'റുകൂഇൽ 3 തവണ തസ്ബീഹ് ചൊല്ലൽ സുന്നത്താണ്.' },
    { tier: 2, a: 'സുജൂദിലെ തസ്ബീഹ്', b: '7 അവയവങ്ങൾ നിലത്തുവെക്കുമ്പോൾ', exp: 'സുജൂദിൽ 3 തവണ തസ്ബീഹ് ചൊല്ലൽ സുന്നത്താണ്.' },
    { tier: 3, a: 'ജൽസയിലെ ദുആ', b: 'ഇരു സുജൂദുകൾക്കിടയിൽ ഇരിക്കുമ്പോൾ', exp: 'ഒന്നാം സുജൂദിനും രണ്ടാം സുജൂദിനും ഇടയിലെ ഇരുത്തമാണ് ജൽസ.' },
    { tier: 3, a: 'തഅ്സിയത്ത് (ആശ്വാസ വചനം)', b: 'മയ്യിത്ത് വീട്ടുകാരെ ആശ്വസിപ്പിക്കുമ്പോൾ', exp: 'മയ്യിത്ത് വീട്ടുകാരെ ആശ്വസിപ്പിക്കൽ സുന്നത്താണ്.' }
  ],
  rakaat: [
    { tier: 1, a: 'സുബ്ഹ് നിസ്കാരം', b: '2 റക്അത്ത് (ഫർള്)', exp: 'സുബ്ഹ് ഫർള് നിസ്കാരം 2 റക്അത്താണ്.' },
    { tier: 1, a: 'ളുഹ്ർ നിസ്കാരം', b: '4 റക്അത്ത് (ഫർള്)', exp: 'ളുഹ്ർ ഫർള് നിസ്കാരം 4 റക്അത്താണ്.' },
    { tier: 1, a: 'അസ്വർ നിസ്കാരം', b: '4 റക്അത്ത് (ഫർള്)', exp: 'അസ്വർ ഫർള് നിസ്കാരം 4 റക്അത്താണ്.' },
    { tier: 1, a: 'മഗ്‌രിബ് നിസ്കാരം', b: '3 റക്അത്ത് (ഫർള്)', exp: 'മഗ്‌രിബ് ഫർള് നിസ്കാരം 3 റക്അത്താണ്.' },
    { tier: 2, a: 'ഇശാഅ് നിസ്കാരം', b: '4 റക്അത്ത് (ഫർള്)', exp: 'ഇശാഅ് ഫർള് നിസ്കാരം 4 റക്അത്താണ്.' },
    { tier: 2, a: 'പെരുന്നാൾ നിസ്കാരം', b: '2 റക്അത്ത് (7 & 5 തക്ബീർ)', exp: 'ആദ്യ റക്അത്തിൽ 7, രണ്ടാമത്തേതിൽ 5 അധിക തക്ബീറുകൾ.' },
    { tier: 3, a: 'മുഅക്കദ് റവാത്തിബ്', b: 'ആകെ 10 റക്അത്ത്', exp: 'പ്രബലമായ റവാത്തിബ് സുന്നത്ത് ആകെ 10 റക്അത്ത്.' },
    { tier: 3, a: 'മയ്യിത്ത് നിസ്കാരം', b: '4 തക്ബീർ (റുകൂഅ് ഇല്ല)', exp: 'റുകൂഉം സുജൂദും ഇല്ലാതെ 4 തക്ബീറുകളാണ് മയ്യിത്ത് നിസ്കാരത്തിൽ.' }
  ]
};

let mmMode = 'dua', mmCards = [], mmFirst = null, mmLock = false, mmMatches = 0, mmTotalPairs = 4, mmMoves = 0;

function initMemoryMatch(mode) {
  mmMode = mode || 'dua';
  const tier = getGameDifficulty();
  mmTotalPairs = tier === 1 ? 4 : (tier === 2 ? 6 : 8);
  const pool = shuffleArr(mmSets[mmMode].filter(p => p.tier <= tier)).slice(0, mmTotalPairs);
  mmCards = shuffleArr(pool.flatMap((p, idx) => [
    { id: `${idx}-a`, pair: idx, text: p.a, side: 'a', exp: p.exp, flipped: false, matched: false },
    { id: `${idx}-b`, pair: idx, text: p.b, side: 'b', exp: p.exp, flipped: false, matched: false }
  ]));
  mmFirst = null; mmLock = false; mmMatches = 0; mmMoves = 0;

  document.getElementById('mm-mode-dua').className = `game-touch-btn px-3 py-1.5 rounded-lg text-xs font-bold transition ${mmMode === 'dua' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('mm-mode-rakaat').className = `game-touch-btn px-3 py-1.5 rounded-lg text-xs font-bold transition ${mmMode === 'rakaat' ? 'bg-slate-900 text-white' : 'text-slate-600'}`;
  document.getElementById('mm-feedback').classList.add('hidden');
  document.getElementById('mm-result').classList.add('hidden');
  renderMemoryMatch();
}

function renderMemoryMatch() {
  document.getElementById('mm-pairs-pill').textContent = `ജോഡികൾ: ${mmMatches} / ${mmTotalPairs}`;
  document.getElementById('mm-moves-pill').textContent = `ശ്രമങ്ങൾ: ${mmMoves}`;
  const grid = document.getElementById('mm-grid');
  const colsCls = mmTotalPairs <= 4 ? 'grid-cols-2 sm:grid-cols-4' : (mmTotalPairs <= 6 ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-4');
  grid.className = `grid gap-3 ${colsCls}`;
  grid.innerHTML = mmCards.map((c, i) => `
    <button type="button" id="mm-c-${i}" onclick="flipMemoryCard(${i})"
      class="mm-card ${c.flipped ? 'flipped' : ''} ${c.matched ? 'matched' : ''}"
      aria-label="${c.flipped || c.matched ? c.text : 'മറച്ച കാർഡ്'}">
      <div class="mm-card-inner">
        <div class="mm-face mm-front">?</div>
        <div class="mm-face mm-back">${c.text}</div>
      </div>
    </button>`).join('');
}

function flipMemoryCard(idx) {
  if (mmLock) return;
  const card = mmCards[idx];
  if (!card || card.flipped || card.matched) return;

  card.flipped = true;
  document.getElementById(`mm-c-${idx}`)?.classList.add('flipped');

  if (mmFirst === null) {
    mmFirst = idx;
    return;
  }

  mmMoves++;
  const firstIdx = mmFirst;
  const firstCard = mmCards[firstIdx];
  mmFirst = null;
  document.getElementById('mm-moves-pill').textContent = `ശ്രമങ്ങൾ: ${mmMoves}`;
  const fb = document.getElementById('mm-feedback');
  fb.classList.remove('hidden');

  if (firstCard.pair === card.pair) {
    firstCard.matched = true;
    card.matched = true;
    mmMatches++;
    document.getElementById(`mm-c-${firstIdx}`)?.classList.add('matched');
    document.getElementById(`mm-c-${idx}`)?.classList.add('matched');
    document.getElementById('mm-pairs-pill').textContent = `ജോഡികൾ: ${mmMatches} / ${mmTotalPairs}`;
    playChime('success');
    fb.className = 'p-3.5 rounded-2xl text-xs sm:text-sm font-bold text-center bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = `✅ ജോഡി കണ്ടെത്തി! ${card.exp}`;

    if (mmMatches >= mmTotalPairs) {
      const stars = mmMoves <= mmTotalPairs + 2 ? 3 : (mmMoves <= mmTotalPairs * 2 ? 2 : 1);
      const earned = awardTieredGameStars(stars, 'ഓർമ്മ ചാമ്പ്യൻ', '🃏');
      const res = document.getElementById('mm-result');
      res.classList.remove('hidden');
      res.innerHTML = `
        <p class="text-2xl">${renderStarIcons(stars)}</p>
        <p class="text-lg font-extrabold text-emerald-900">എല്ലാ ജോഡികളും കണ്ടെത്തി! (+${earned} ⭐)</p>
        <p class="text-xs sm:text-sm text-emerald-800 font-semibold">${mmMoves} ശ്രമങ്ങളിൽ പൂർത്തിയാക്കി.</p>
        <button type="button" onclick="initMemoryMatch('${mmMode}')" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും കളിക്കാം</button>`;
    }
  } else {
    mmLock = true;
    playChime('hint');
    document.getElementById(`mm-c-${firstIdx}`)?.classList.add('mm-miss');
    document.getElementById(`mm-c-${idx}`)?.classList.add('mm-miss');
    fb.className = 'p-3.5 rounded-2xl text-xs sm:text-sm font-bold text-center bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = 'സാരമില്ല, സ്ഥാനം ഓർത്തു വീണ്ടും ശ്രമിക്കൂ!';
    setTimeout(() => {
      firstCard.flipped = false;
      card.flipped = false;
      document.getElementById(`mm-c-${firstIdx}`)?.classList.remove('flipped', 'mm-miss');
      document.getElementById(`mm-c-${idx}`)?.classList.remove('flipped', 'mm-miss');
      mmLock = false;
    }, 1050);
  }
}

// ---------- GAME 8: TREASURE MAP WITH MINNU THE CAT (നിധി ഭൂപടം) ----------
const tmStops = [
  { tier: 1, label: 'കുളം', q: 'പൂച്ച കുടിച്ചതിന്റെ ബാക്കി വെള്ളം വുളൂഇന് പറ്റുമോ?', opts: ['അതെ, വായിൽ നജസില്ലെങ്കിൽ ശുദ്ധമാണ്', 'ഇല്ല, നജസാണ്'], ans: 0, exp: 'പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ അത് കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ്.' },
  { tier: 1, label: 'വുളൂഅ്', q: 'വുളൂഇൽ മുഖം കഴുകുന്നതിന് മുമ്പ് ഏത് സുന്നത്താണ് ചെയ്യേണ്ടത്?', opts: ['വായയും മൂക്കും കഴുകൽ', 'കാലുകൾ കഴുകൽ'], ans: 0, exp: 'ബിസ്മി ചൊല്ലി വായയും മൂക്കും കഴുകിയ ശേഷമാണ് മുഖം കഴുകേണ്ടത്.' },
  { tier: 1, label: 'ഫർളുകൾ', q: 'വുളൂഇന്റെ ഫർളുകൾ എത്രയാണ്?', opts: ['6 എണ്ണം', '3 എണ്ണം'], ans: 0, exp: 'നിയ്യത്ത്, മുഖം, കൈകൾ, തല, കാലുകൾ, ക്രമം — ആകെ 6 ഫർളുകൾ.' },
  { tier: 1, label: 'സുജൂദ്', q: 'സുജൂദിൽ എത്ര അവയവങ്ങൾ നിലത്തു മുട്ടിക്കണം?', opts: ['7 അവയവങ്ങൾ', '4 അവയവങ്ങൾ'], ans: 0, exp: 'നെറ്റി, 2 കൈവെള്ളകൾ, 2 കാൽമുട്ടുകൾ, 2 കാൽവിരലുകൾ — ആകെ 7.' },
  { tier: 2, label: 'ജമാഅത്ത്', q: 'ജമാഅത്ത് നിസ്കാരത്തിന് ഒറ്റയ്ക്ക് നിസ്കരിക്കുന്നതിനേക്കാൾ എത്ര ഇരട്ടി പ്രതിഫലമുണ്ട്?', opts: ['27 ഇരട്ടി', '10 ഇരട്ടി'], ans: 0, exp: 'ജമാഅത്ത് നിസ്കാരത്തിന് 27 ഇരട്ടി പ്രതിഫലമുണ്ട്.' },
  { tier: 2, label: 'നോമ്പ്', q: 'നോമ്പുകാരൻ മറന്നുകൊണ്ട് ഭക്ഷണം കഴിച്ചാൽ നോമ്പ് മുറിയുമോ?', opts: ['മുറിയില്ല', 'മുറിയും'], ans: 0, exp: 'മറന്നുകൊണ്ട് തിന്നുകയോ കുടിക്കുകയോ ചെയ്താൽ നോമ്പ് മുറിയില്ല.' },
  { tier: 3, label: 'യാത്ര', q: 'ദീർഘയാത്രയിൽ ഏതൊക്കെ നിസ്കാരങ്ങളാണ് 2 റക്അത്തായി ചുരുക്കാവുന്നത് (ഖസ്ർ)?', opts: ['ളുഹ്ർ, അസ്വർ, ഇശാഅ്', 'സുബ്ഹ്, മഗ്‌രിബ്'], ans: 0, exp: '4 റക്അത്തുള്ള നിസ്കാരങ്ങളാണ് (ളുഹ്ർ, അസ്വർ, ഇശാഅ്) ഖസ്റായി 2 ആക്കുന്നത്.' },
  { tier: 3, label: 'നേർച്ച', q: 'മസ്ജിദുൽ അഖ്സയിൽ നമസ്കരിക്കാൻ നേർച്ചയാക്കിയാൽ മക്കയിലോ മദീനയിലോ നമസ്കരിച്ചാൽ വീടുമോ?', opts: ['അതെ, വീടും', 'ഇല്ല, വീടില്ല'], ans: 0, exp: 'ശ്രേഷ്ഠത കൂടിയ പള്ളിയിൽ നമസ്കരിച്ചാൽ താഴെയുള്ള പുണ്യ പള്ളിയിലെ നേർച്ച വീടും.' }
];

let tmDeck = [], tmPos = 0, tmMistakes = 0, tmDone = false;

function initTreasureMap() {
  const tier = getGameDifficulty();
  tmDeck = shuffleArr(tmStops.filter(s => s.tier <= tier));
  tmPos = 0; tmMistakes = 0; tmDone = false;
  document.getElementById('tm-challenge-box').classList.remove('hidden');
  document.getElementById('tm-feedback').classList.add('hidden');
  document.getElementById('tm-result').classList.add('hidden');
  renderTreasureMap();
}

function renderTreasureMap() {
  const total = tmDeck.length;
  const displayStop = Math.min(tmPos + 1, total);
  document.getElementById('tm-progress-pill').textContent = tmDone ? `നിധി കണ്ടെത്തി! 🎉` : `സ്റ്റോപ്പ് ${displayStop} / ${total}`;

  const w = Math.max(360, (total + 1) * 76);
  const pts = [];
  for (let i = 0; i <= total; i++) {
    const x = 44 + i * ((w - 88) / total);
    const y = i % 2 === 0 ? 92 : 52;
    pts.push({ x, y });
  }
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  const curPt = pts[Math.min(tmPos, total)];
  const chestPt = pts[total];

  const nodesSvg = pts.slice(0, total).map((p, i) => {
    const cleared = i < tmPos;
    return `<g>
      <circle cx="${p.x}" cy="${p.y}" r="18" fill="${cleared ? '#059669' : (i === tmPos ? '#F59E0B' : '#FFFFFF')}" stroke="#1E293B" stroke-width="2.2"/>
      <text x="${p.x}" y="${p.y + 4}" text-anchor="middle" font-size="11" font-weight="bold" fill="${cleared || i === tmPos ? '#FFFFFF' : '#334155'}">${cleared ? '✓' : (i + 1)}</text>
      <text x="${p.x}" y="${p.y + 34}" text-anchor="middle" font-size="10" font-weight="bold" fill="#334155">${tmDeck[i].label}</text>
    </g>`;
  }).join('');

  document.getElementById('tm-map-box').innerHTML = `
    <svg viewBox="0 0 ${w} 145" class="w-full min-w-[340px] h-36" fill="none">
      <path d="${pathD}" stroke="#D97706" stroke-width="5" stroke-dasharray="10 7" stroke-linecap="round"/>
      ${nodesSvg}
      <g class="${tmDone ? 'tm-chest-open' : ''}">
        <circle cx="${chestPt.x}" cy="${chestPt.y}" r="22" fill="${tmDone ? '#FDE047' : '#FEF3C7'}" stroke="#B45309" stroke-width="2.5"/>
        <text x="${chestPt.x}" y="${chestPt.y + 8}" text-anchor="middle" font-size="22">${tmDone ? '💎' : '🧰'}</text>
      </g>
      <g class="tm-cat" transform="translate(${curPt.x - 23}, ${Math.max(0, curPt.y - 46)})">
        <g transform="scale(0.38)">${getMascotSVG('cat', 'w-12 h-12').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>
      </g>
    </svg>`;

  if (tmDone) {
    document.getElementById('tm-challenge-box').classList.add('hidden');
    return;
  }

  const stop = tmDeck[tmPos];
  document.getElementById('tm-q-text').textContent = `സ്റ്റോപ്പ് ${tmPos + 1} (${stop.label}): ${stop.q}`;
  const opts = shuffleArr(stop.opts.map((t, idx) => ({ t, ok: idx === stop.ans })));
  document.getElementById('tm-opts').innerHTML = opts.map(o => `
    <button type="button" onclick="answerTreasureMap(${o.ok})"
      class="game-touch-btn px-4 py-3 rounded-2xl bg-white hover:bg-amber-50 border-2 border-slate-200 text-slate-800 font-bold text-sm text-left transition">
      ${o.t}
    </button>`).join('');
}

function answerTreasureMap(isOk) {
  const stop = tmDeck[tmPos];
  const fb = document.getElementById('tm-feedback');
  fb.classList.remove('hidden');
  if (isOk) {
    tmPos++;
    playChime('success');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-50 text-emerald-900 border border-emerald-200';
    fb.textContent = `✅ മിന്നു പൂച്ച മുന്നോട്ട് ചാടി! ${stop.exp}`;
    if (tmPos >= tmDeck.length) {
      tmDone = true;
      const stars = tmMistakes <= 1 ? 3 : (tmMistakes <= 3 ? 2 : 1);
      const earned = awardTieredGameStars(stars, 'നിധി വേട്ടക്കാരൻ', '🗺️');
      const res = document.getElementById('tm-result');
      res.classList.remove('hidden');
      res.innerHTML = `
        <p class="text-3xl">💎✨ ${renderStarIcons(stars)}</p>
        <p class="text-lg font-extrabold text-amber-900">നിധിപെട്ടി തുറന്നു! (+${earned} ⭐)</p>
        <p class="text-xs sm:text-sm text-amber-800 font-semibold">മിന്നു പൂച്ചയോടൊപ്പം എല്ലാ സ്റ്റോപ്പുകളും വിജയകരമായി പിന്നിട്ടു!</p>
        <button type="button" onclick="initTreasureMap()" class="game-touch-btn mt-1 px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold text-sm">🔄 വീണ്ടും യാത്ര തുടങ്ങാം</button>`;
    }
    renderTreasureMap();
  } else {
    tmMistakes++;
    playChime('hint');
    fb.className = 'p-4 rounded-2xl text-xs sm:text-sm font-bold bg-orange-50 text-orange-900 border border-orange-200';
    fb.textContent = `സാരമില്ല, മിന്നു കാത്തിരിക്കുന്നു! വീണ്ടും ശ്രമിക്കാം 🐱 (${stop.exp})`;
  }
}

// ============================================================================
// 10. AGE-TIERED SHUFFLED QUIZ (Includes Page 90 Note + Level 3 Questions)
// ============================================================================
const baseQuizQs = [
  // Tier 1 (< 9)
  { tier: 1, q: 'പൂച്ച കുടിച്ചതിന്റെ ബാക്കി വെള്ളം ശുദ്ധമാണോ?', opts: [{ t: 'അതെ, ശുദ്ധമാണ്', ok: true }, { t: 'അല്ല, നജസാണ്', ok: false }, { t: 'കുടിക്കാൻ മാത്രം പറ്റും', ok: false }], exp: 'പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ അത് കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ്.' },
  { tier: 1, q: 'വുളൂഇൽ മുഖം കഴുകുന്നതിന് മുമ്പ് ഏത് സുന്നത്താണ് ചെയ്യേണ്ടത്?', opts: [{ t: 'വായയും മൂക്കും കഴുകൽ', ok: true }, { t: 'കാലുകൾ കഴുകൽ', ok: false }, { t: 'തല തടവൽ', ok: false }], exp: 'ബിസ്‌മി ചൊല്ലി വായയും മൂക്കും കഴുകിയ ശേഷമാണ് മുഖം കഴുകേണ്ടത്.' },
  { tier: 1, q: 'വുളൂഇന്റെ ഫർളുകൾ എത്രയാണ്?', opts: [{ t: '6 എണ്ണം', ok: true }, { t: '4 എണ്ണം', ok: false }, { t: '8 എണ്ണം', ok: false }], exp: 'നിയ്യത്ത്, മുഖം, കൈകൾ, തല, കാലുകൾ, ക്രമം എന്നിങ്ങനെ 6 ഫർളുകളാണ്.' },
  { tier: 1, q: 'സുജൂദിൽ എത്ര അവയവങ്ങൾ നിലത്തു മുട്ടിക്കണം?', opts: [{ t: '7 അവയവങ്ങൾ', ok: true }, { t: '5 അവയവങ്ങൾ', ok: false }, { t: '3 അവയവങ്ങൾ', ok: false }], exp: 'നെറ്റി, 2 കൈവെള്ളകൾ, 2 കാൽമുട്ടുകൾ, 2 കാൽവിരലുകളുടെ ഉൾഭാഗം (ആകെ 7).' },
  { tier: 1, q: 'സാധാരണ നജസ് എപ്പോഴാണ് ശുദ്ധിയാവുക?', opts: [{ t: 'നിറം, മണം, രുചി എന്നിവ പോകുന്നത് വരെ കഴുകുമ്പോൾ', ok: true }, { t: 'ഒരു തുള്ളി വെള്ളം കുടയുമ്പോൾ', ok: false }, { t: 'തുണി കൊണ്ട് തുടയ്ക്കുമ്പോൾ', ok: false }], exp: 'നിറം, മണം, രുചി എന്നിവ പോകുന്നത് വരെ ശുദ്ധവെള്ളം ഒഴിച്ച് കഴുകണം. കഴുകാൻ പ്രയാസമായി നിറമോ മണമോ ഒന്നു മാത്രം ശേഷിച്ചാൽ വിരോധമില്ല. രുചി നീങ്ങണം; നിറവും മണവും ഒരുമിച്ച് ശേഷിക്കരുത് (പേജ് 90).' },
  { tier: 1, q: 'സുബ്ഹ് നിസ്കാരം എത്ര റക്അത്താണ്?', opts: [{ t: '2 റക്അത്ത്', ok: true }, { t: '3 റക്അത്ത്', ok: false }, { t: '4 റക്അത്ത്', ok: false }], exp: 'സുബ്ഹ് നിസ്കാരം 2 റക്അത്താണ്.' },
  { tier: 1, q: 'താഴെ പറയുന്നവയിൽ വുളൂഇന് പറ്റുന്ന ശുദ്ധജലം ഏത്?', opts: [{ t: 'മഴവെള്ളം', ok: true }, { t: 'ഓറഞ്ച് ജ്യൂസ്', ok: false }, { t: 'ചായ', ok: false }], exp: 'മഴവെള്ളം ശുദ്ധജലമാണ്.' },
  { tier: 1, q: 'എത്ര വയസ്സാകുമ്പോഴാണ് കുട്ടികളോട് നിസ്കരിക്കാൻ കൽപ്പിക്കേണ്ടത്?', opts: [{ t: '7 വയസ്സ്', ok: true }, { t: '5 വയസ്സ്', ok: false }, { t: '12 വയസ്സ്', ok: false }], exp: '7 വയസ്സ് തികയുമ്പോൾ തന്നെ നിസ്കരിക്കാൻ കൽപ്പിക്കണം.' },
  // Tier 2 (9–15)
  { tier: 2, q: 'രണ്ട് ഖുല്ലത്ത് വെള്ളം എന്നാൽ ഏകദേശം എത്ര ലിറ്ററാണ്?', opts: [{ t: '200 ലിറ്റർ', ok: true }, { t: '20 ലിറ്റർ', ok: false }, { t: '50 ലിറ്റർ', ok: false }], exp: 'രണ്ട് ഖുല്ലത്ത് എന്നാൽ ഏകദേശം 200 ലിറ്റർ വെള്ളമാണ്.' },
  { tier: 2, q: 'നായയുടെയോ പന്നിയുടെയോ നജസ് എത്ര തവണ കഴുകണം?', opts: [{ t: '7 തവണ (ഒന്ന് മണ്ണ് കലക്കിയ വെള്ളം)', ok: true }, { t: '3 തവണ', ok: false }, { t: '5 തവണ', ok: false }], exp: 'കഠിന നജസ് 7 തവണ കഴുകണം; അതിലൊന്ന് മണ്ണ് കലക്കിയ വെള്ളം കൊണ്ടാവണം.' },
  { tier: 2, q: 'ശൗചാലയത്തിലേക്ക് കടക്കുമ്പോഴും ഇറങ്ങുമ്പോഴും ഏത് കാലാണ് ആദ്യം വെക്കേണ്ടത്?', opts: [{ t: 'കടക്കുമ്പോൾ ഇടതുകാൽ, ഇറങ്ങുമ്പോൾ വലതുകാൽ', ok: true }, { t: 'രണ്ടും വലതുകാൽ', ok: false }, { t: 'കടക്കുമ്പോൾ വലതുകാൽ, ഇറങ്ങുമ്പോൾ ഇടതുകാൽ', ok: false }], exp: 'കടക്കുമ്പോൾ ഇടതുകാലും പുറത്തിറങ്ങുമ്പോൾ വലതുകാലുമാണ് വെക്കേണ്ടത്.' },
  { tier: 2, q: 'ബാങ്കിൽ "ഹയ്യ അലസ്സ്വലാഹ്" കേൾക്കുമ്പോൾ എന്ത് മറുപടി പറയണം?', opts: [{ t: 'ലാ ഹൗല വലാ ഖുവ്വത്ത ഇല്ലാ ബില്ലാഹ്', ok: true }, { t: 'അല്ലാഹു അക്ബർ', ok: false }, { t: 'സുബ്‌ഹാനല്ലാഹ്', ok: false }], exp: 'ഹയ്യ അലസ്സ്വലാഹ് / ഫലാഹ് കേട്ടാൽ "ലാ ഹൗല വലാ ഖുവ്വത്ത ഇല്ലാ ബില്ലാഹ്" പറയണം.' },
  { tier: 2, q: 'നിസ്കാരത്തിൽ തുടർച്ചയായി എത്ര വലിയ അനക്കങ്ങൾ ഉണ്ടായാൽ നിസ്കാരം മുറിയും?', opts: [{ t: '3 അനക്കങ്ങൾ', ok: true }, { t: '1 അനക്കം', ok: false }, { t: '2 അനക്കം', ok: false }], exp: 'തുടർച്ചയായ 3 വലിയ അനക്കങ്ങൾ നിസ്കാരം മുറിക്കും.' },
  { tier: 2, q: 'പ്രബലമായ (മുഅക്കദ്) റവാത്തിബ് സുന്നത്തുകൾ ആകെ എത്ര റക്അത്താണ്?', opts: [{ t: '10 റക്അത്ത്', ok: true }, { t: '6 റക്അത്ത്', ok: false }, { t: '14 റക്അത്ത്', ok: false }], exp: 'ആകെ 10 റക്അത്ത് മുഅക്കദ് റവാത്തിബ് സുന്നത്തുകളാണ്.' },
  { tier: 2, q: 'ജമാഅത്ത് നിസ്കാരത്തിന് ഒറ്റയ്ക്ക് നിസ്കരിക്കുന്നതിനേക്കാൾ എത്ര ഇരട്ടി പ്രതിഫലമുണ്ട്?', opts: [{ t: '27 ഇരട്ടി', ok: true }, { t: '10 ഇരട്ടി', ok: false }, { t: '50 ഇരട്ടി', ok: false }], exp: 'ജമാഅത്ത് നിസ്കാരത്തിന് 27 ഇരട്ടി പ്രതിഫലമുണ്ട്.' },
  { tier: 2, q: 'ഒരു തയമ്മും കൊണ്ട് എത്ര ഫർള് നിസ്കാരം നിർവ്വഹിക്കാം?', opts: [{ t: 'ഒരു ഫർള് നിസ്കാരം മാത്രം', ok: true }, { t: 'അഞ്ചു ഫർളുകളും', ok: false }, { t: 'രണ്ടു ഫർളുകൾ', ok: false }], exp: 'ഒരു തയമ്മും കൊണ്ട് ഒരു ഫർള് നിസ്കാരം മാത്രമേ നിർവ്വഹിക്കാനാകൂ (സുന്നത്തുകൾ എത്രയും ആകാം).' },
  { tier: 2, q: 'നോമ്പുകാരൻ മറന്നുകൊണ്ട് ഭക്ഷണം കഴിച്ചാൽ നോമ്പ് മുറിയുമോ?', opts: [{ t: 'മുറിയില്ല', ok: true }, { t: 'മുറിയും', ok: false }, { t: 'വെള്ളം കുടിച്ചാൽ മാത്രം മുറിയും', ok: false }], exp: 'മറന്നുകൊണ്ട് തിന്നുകയോ കുടിക്കുകയോ ചെയ്താൽ നോമ്പ് മുറിയില്ല.' },
  // Tier 3 (15+)
  { tier: 3, q: 'സ്വർണ്ണത്തിന്റെ സകാത്ത് നിസാബ് (പരിധി) എത്രയാണ്?', opts: [{ t: '85 ഗ്രാം (20 മിസ്ഖാൽ)', ok: true }, { t: '40 ഗ്രാം', ok: false }, { t: '120 ഗ്രാം', ok: false }], exp: 'സ്വർണ്ണത്തിന് 85 ഗ്രാം തികഞ്ഞ് ഒരു വർഷം (ഹൗൽ) പൂർത്തിയായാൽ 2.5% സകാത്ത് നൽകണം.' },
  { tier: 3, q: 'ഹജ്ജിന്റെ റുക്‌നുകൾ (പ്രധാന ഘടകങ്ങൾ) എത്രയാണ്?', opts: [{ t: '6 റുക്‌നുകൾ', ok: true }, { t: '3 റുക്‌നുകൾ', ok: false }, { t: '9 റുക്‌നുകൾ', ok: false }], exp: 'ഇഹ്റാം, അറഫ, ത്വവാഫുൽ ഇഫാള, സഅ്‌യ്, മുടി നീക്കൽ, തർത്തീബ് എന്നിവയാണ് ഹജ്ജിന്റെ 6 റുക്‌നുകൾ.' },
  { tier: 3, q: 'വിവാഹത്തിന്റെ (നികാഹ്) റുക്‌നുകൾ എത്രയാണ്?', opts: [{ t: '5 റുക്‌നുകൾ', ok: true }, { t: '3 റുക്‌നുകൾ', ok: false }, { t: '7 റുക്‌നുകൾ', ok: false }], exp: 'വരൻ, വധു, വലിയ്യ്, 2 നീതിമാന്മാരായ മുസ്‌ലിം പുരുഷ സാക്ഷികൾ, ഈജാബ്-ഖബൂൽ എന്നിവയാണ് 5 റുക്‌നുകൾ.' },
  { tier: 3, q: 'മയ്യിത്ത് നിസ്കാരത്തിൽ എത്ര തക്ബീറുകളാണ് ഉള്ളത്?', opts: [{ t: '4 തക്ബീർ', ok: true }, { t: '2 തക്ബീർ', ok: false }, { t: '6 തക്ബീർ', ok: false }], exp: 'റുകൂഉം സുജൂദും ഇല്ലാതെ 4 തക്ബീറുകളാണ് മയ്യിത്ത് നിസ്കാരത്തിലുള്ളത്.' },
  // --- Added from PDF: നിത്യജീവിതത്തിലെ രസകരമായ മസ്അല ക്വിസ് (20 ചോദ്യങ്ങൾ) ---
  {
    tier: 2,
    q: 'വുളൂഅ് എടുക്കുന്ന സമയത്ത് ഒരു അവയവം കഴുകിയോ അതോ എണ്ണം തികഞ്ഞോ എന്ന് സംശയം തോന്നിയാൽ എന്ത് ചെയ്യണം? എന്നാൽ വുളൂഅ് പൂർത്തിയാക്കിയ ശേഷമാണ് സംശയം വരുന്നതെങ്കിലോ?',
    opts: [
      { t: 'രണ്ടു സന്ദർഭത്തിലും വുളൂഅ് വീണ്ടും എടുക്കണം', ok: false },
      { t: 'വുളൂഇനിടയിലാണെങ്കിൽ ഉറപ്പുള്ളത് (കുറഞ്ഞ എണ്ണം) പരിഗണിക്കണം; കഴിഞ്ഞ ശേഷമുള്ള സംശയത്തിന് പ്രസക്തിയില്ല', ok: true },
      { t: 'വുളൂഇനിടയിലെ സംശയം അവഗണിക്കാം; കഴിഞ്ഞ ശേഷമാണെങ്കിൽ വീണ്ടും എടുക്കണം', ok: false },
      { t: 'കൂടിയ എണ്ണം ഉറപ്പാക്കി മുന്നോട്ട് പോകാം', ok: false }
    ],
    exp: 'വുളൂഇനിടയിൽ എണ്ണത്തിലോ കഴുകിയോ എന്നതിലോ സംശയിച്ചാൽ ഉറപ്പുള്ളത് (കുറഞ്ഞത്) എടുക്കണം. എന്നാൽ വുളൂഅ് പൂർത്തിയാക്കിയ ശേഷമുള്ള സംശയം ബാധിക്കില്ല (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 2,
    q: 'ഫത്ഹുൽ മുഈൻ പ്രകാരം വുളൂഇൽ താഴെ പറയുന്നവയിൽ സുന്നത്തല്ലാത്ത (മസ്നൂനല്ലാത്ത) കാര്യം ഏതാണ്?',
    opts: [
      { t: 'അവയവങ്ങൾ തടവിക്കഴുകൽ (ദൽക്)', ok: false },
      { t: 'കഴുത്ത് തടവൽ (മസ്ഹു റഖബ)', ok: true },
      { t: 'വിരലുകൾക്കിടയിൽ തിക്കിക്കഴുകൽ (തഖ്ലീൽ)', ok: false },
      { t: 'വലത് ഭാഗം മുന്തിക്കൽ (തയാമുൻ)', ok: false }
    ],
    exp: 'വുളൂഇൽ കഴുത്ത് തടവൽ സുന്നത്തല്ല എന്ന് ഫത്ഹുൽ മുഈൻ വ്യക്തമാക്കുന്നു (ഇമാം നവവി അതിന് സ്ഥിരപ്പെട്ട തെളിവുകളില്ലെന്ന് പറഞ്ഞിട്ടുണ്ട്).'
  },
  {
    tier: 2,
    q: 'അൽപം വെള്ളത്തിൽ (ഖുല്ലതൈനിൽ താഴെ) മുഖം കഴുകിയ ശേഷം, \'കോരിയെടുക്കാൻ\' (ഇഗ്തിറാഫ്) നിയ്യത്തില്ലാതെ കൈ ആ വെള്ളത്തിൽ മുക്കിയാൽ എന്ത് സംഭവിക്കും?',
    opts: [
      { t: 'ആ വെള്ളം നജസായി മാറും', ok: false },
      { t: 'ആ വെള്ളം മറ്റു കാര്യങ്ങൾക്ക് \'മുസ്തഅ്മൽ\' (ഉപയോഗിച്ച വെള്ളം) ആകും; എങ്കിലും കൈയിൽ പറ്റിയ വെള്ളം കൊണ്ട് ബാക്കി കൈ കഴുകാം', ok: true },
      { t: 'ആ വെള്ളത്തിന് ഒരു മാറ്റവും സംഭവിക്കില്ല', ok: false },
      { t: 'വുളൂഅ് പൂർണ്ണമായും ബാത്വിലാകും', ok: false }
    ],
    exp: 'ഇഗ്തിറാഫ് നിയ്യത്തില്ലാതെ കൈ മുക്കിയാൽ വെള്ളം മറ്റുള്ളവയ്ക്ക് മുസ്തഅ്മലാകും; എങ്കിലും ആ കൈയിലെ വെള്ളം കൊണ്ട് ബാക്കി കൈ കഴുകാം (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 3,
    q: 'വുളൂഅ് മുറിയുന്ന കാര്യങ്ങളിൽ \'അന്യ സ്ത്രീ-പുരുഷ സ്പർശനത്തെ\' കുറിച്ച് ശരിയായ നിയമം ഏതാണ്?',
    opts: [
      { t: 'മുടിയോ പല്ലോ നഖമോ സ്പർശിച്ചാലും വുളൂഅ് മുറിയും', ok: false },
      { t: 'വികാരത്തോടെ നോക്കിയാൽ മാത്രം വുളൂഅ് മുറിയും', ok: false },
      { t: 'ത്വക്കുകൾ (തൊലി) തമ്മിൽ മറയില്ലാതെ സ്പർശിച്ചാൽ വുളൂഅ് മുറിയും; മുടി, പല്ല്, നഖം എന്നിവ സ്പർശിച്ചാൽ മുറിയില്ല', ok: true },
      { t: 'മഹ്റമുകളെ (വിവാഹബന്ധം ഹറാമായവരെ) തൊട്ടാലും വുളൂഅ് മുറിയും', ok: false }
    ],
    exp: 'അന്യ സ്ത്രീ-പുരുഷന്മാരുടെ തൊലി തമ്മിൽ മറയില്ലാതെ തൊട്ടാലേ വുളൂഅ് മുറിയൂ; മുടി, പല്ല്, നഖം എന്നിവ തൊട്ടാൽ മുറിയില്ല (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 1,
    q: 'നഖത്തിലോ തൊലിയിലോ ഉള്ള ഏത് വസ്തുവാണ് വുളൂഇൽ വെള്ളം ചേരുന്നതിന് തടസ്സമാകാത്തത് (ഹായിൽ അല്ലാത്തത്)?',
    opts: [
      { t: 'കട്ടിയുള്ള പെയിന്റ് അല്ലെങ്കിൽ മെഴുക്', ok: false },
      { t: 'മൈലാഞ്ചിയുടെയും മഷിയുടെയും വെറും നിറം (അസർ) മാത്രം', ok: true },
      { t: 'കട്ടിയുള്ള എണ്ണ അല്ലെങ്കിൽ ഗ്രീസ്', ok: false },
      { t: 'നഖത്തിനടിയിലെ കട്ടിയുള്ള അഴുക്ക്', ok: false }
    ],
    exp: 'മൈലാഞ്ചിയുടെയും മഷിയുടെയും വെറും നിറം വെള്ളം ചേരുന്നതിന് തടസ്സമല്ല; എന്നാൽ പെയിന്റ്, മെഴുക്, കട്ടിയുള്ള എണ്ണ, നഖത്തിനടിയിലെ അഴുക്ക് എന്നിവ തടസ്സമാണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 2,
    q: 'നെയ്യ് പോലുള്ള കട്ടിയുള്ള (ജാമിദായ) ഭക്ഷണത്തിൽ ഒരു എലി ചത്തു വീണാൽ അതിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'എലിയെയും അതിനോട് ചേർന്ന ഭാഗത്തെയും എടുത്തു കളഞ്ഞാൽ ബാക്കിയുള്ളത് ശുദ്ധമാണ്', ok: true },
      { t: 'മുഴുവൻ നെയ്യും നജസാകും, ഉപയോഗിക്കാൻ പാടില്ല', ok: false },
      { t: 'മൂന്ന് പ്രാവശ്യം കഴുകി ശുദ്ധിയാക്കണം', ok: false },
      { t: 'ചൂടാക്കി ഉരുക്കിയാൽ ശുദ്ധമാകും', ok: false }
    ],
    exp: 'കട്ടിയുള്ള നെയ്യിൽ എലി ചത്താൽ അതിനെയും ചുറ്റുമുള്ള ഭാഗത്തെയും നീക്കം ചെയ്താൽ ബാക്കിയുള്ളത് ശുദ്ധമായിരിക്കും (ഫത്ഹുൽ മുഈൻ & ഖുലാസ).'
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിലെ റുകൂഇന്റെ ഏറ്റവും കുറഞ്ഞ പരിധി എന്താണ്?',
    opts: [
      { t: 'വിരലുകളുടെ അഗ്രം കാൽമുട്ടിൽ എത്തുന്നത്ര കുനിയൽ', ok: false },
      { t: 'തല അൽപം താഴ്ത്തിയാൽ മതിയാകും', ok: false },
      { t: 'ഇരുകൈപ്പത്തികളും (വിരലുകൾ മാത്രമല്ല, ഉള്ളംകൈ) കാൽമുട്ടുകളിൽ എത്തുന്നത്ര കുനിയൽ', ok: true },
      { t: 'പുറം ഭൂമിക്ക് സമാന്തരമായി 90 ഡിഗ്രിയിൽ ആകൽ നിർബന്ധമാണ്', ok: false }
    ],
    exp: 'വിരലുകൾ ഒഴിച്ചുള്ള കൈപ്പത്തികൾ (റാഹത്താൻ) കാൽമുട്ടുകളിൽ എത്തുന്നത്ര കുനിയലാണ് റുകൂഇന്റെ ഏറ്റവും കുറഞ്ഞ പരിധി (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 2,
    q: 'ഒരാൾ ഒന്നാം അത്തഹിയ്യാത്ത് (തശഹ്ഹുദ്) മറന്ന് നേരെ എഴുന്നേറ്റ് നിന്നാൽ (ഇഅ്തിദാൽ പൂർത്തിയായാൽ) പിന്നീട് ഓർമ്മ വന്നാൽ എന്ത് ചെയ്യണം?',
    opts: [
      { t: 'ഉടനെ താഴോട്ട് ഇരുന്നു അത്തഹിയ്യാത്ത് ഓതണം', ok: false },
      { t: 'മടങ്ങി ഇരിക്കൽ ഹറാമാണ്; അറിഞ്ഞുകൊണ്ട് മനഃപൂർവ്വം മടങ്ങി ഇരുന്നാൽ നമസ്കാരം ബാത്വിലാകും', ok: true },
      { t: 'ഇരുന്നാലും നിന്നാലും കുഴപ്പമില്ല', ok: false },
      { t: 'നമസ്കാരം മുറിച്ച് വീണ്ടും തുടങ്ങണം', ok: false }
    ],
    exp: 'ഫർളായ നിറുത്തത്തിലേക്ക് പ്രവേശിച്ച ശേഷം സുന്നത്തായ ഒന്നാം അത്തഹിയ്യാത്തിലേക്ക് മടങ്ങൽ ഹറാമാണ്; അറിഞ്ഞ് മനഃപൂർവ്വം മടങ്ങിയാൽ നമസ്കാരം ബാത്വിലാകും (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിൽ ഒരു സ്ത്രീക്ക് ഇമാമിനെ (ഉദാഹരണത്തിന് തെറ്റ് പറ്റിയപ്പോൾ) ഉണർത്തേണ്ടി വന്നാൽ എന്ത് ചെയ്യണം?',
    opts: [
      { t: 'ഉറക്കെ \'സുബ്ഹാനല്ലാഹ്\' എന്ന് പറയണം', ok: false },
      { t: 'വലതു കൈപ്പത്തി കൊണ്ട് ഇടതു കൈയുടെ പുറത്ത് തട്ടി (തസ്ഫീഖ്) ശബ്ദമുണ്ടാക്കണം', ok: true },
      { t: '\'അല്ലാഹു അക്ബർ\' എന്ന് പറയണം', ok: false },
      { t: 'ഒന്നും ചെയ്യാതെ മിണ്ടാതിരിക്കണം', ok: false }
    ],
    exp: 'ഇമാമിനെ ഉണർത്താൻ പുരുഷന്മാർ \'സുബ്ഹാനല്ലാഹ്\' എന്നും സ്ത്രീകൾ കൈകൊട്ടി (തസ്ഫീഖ്) ശബ്ദമുണ്ടാക്കലുമാണ് സുന്നത്ത് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 2,
    q: 'നമസ്കരിക്കുന്നയാൾക്ക് മുന്നിൽ സുത്റയായി (മറയായി) വെക്കേണ്ട വസ്തുക്കളുടെ ശരിയായ മുൻഗണനാ ക്രമം ഏതാണ്?',
    opts: [
      { t: 'വര വരയ്ക്കൽ → മുസല്ല വിരിക്കൽ → ചുമര്/തൂണ് → വടി നാട്ടൽ', ok: false },
      { t: 'മുസല്ല വിരിക്കൽ → ചുമര് → വടി നാട്ടൽ → വര വരയ്ക്കൽ', ok: false },
      { t: 'ചുമര്/തൂണ് → നാട്ടിയ വടി/സാധനം → മുസല്ല വിരിക്കൽ → മുന്നിൽ വര വരയ്ക്കൽ', ok: true },
      { t: 'ഏത് വേണമെങ്കിലും ഒരേപോലെ ഉപയോഗിക്കാം, ക്രമമില്ല', ok: false }
    ],
    exp: 'ചുമര്/തൂണ് → നാട്ടിയ വടി/സാധനം → മുസല്ല വിരിക്കൽ → മുന്നിൽ വര വരയ്ക്കൽ എന്നതാണ് സുത്റയുടെ ക്രമം (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 3,
    q: 'ഒരാൾ ഒറ്റയ്ക്ക് ഫർള് നമസ്കരിക്കുന്നതിനിടെ പള്ളിയിൽ ജമാഅത്ത് നമസ്കാരം തുടങ്ങിയാൽ അയാൾക്ക് എന്ത് ചെയ്യാം?',
    opts: [
      { t: 'സമയം വിശാലമാണെങ്കിൽ തന്റെ ഫർള് നമസ്കാരത്തെ സുന്നത്താക്കി (നഫ്ലാക്കി) മാറ്റി ജമാഅത്തിൽ ചേരാം', ok: true },
      { t: 'നമസ്കാരം പൂർത്തിയാക്കിയിട്ടേ ജമാഅത്തിൽ ചേരാവൂ', ok: false },
      { t: 'നമസ്കാരത്തിനിടയിൽ നിയ്യത്ത് മാറ്റാൻ പാടില്ല', ok: false },
      { t: 'ഇരിക്കുന്നിടത്ത് നിന്ന് തന്നെ ഇമാമിനെ തുടർന്നാൽ മതി', ok: false }
    ],
    exp: 'സമയം വിശാലമാണെങ്കിൽ ഒറ്റയ്ക്ക് നമസ്കരിക്കുന്നയാൾക്ക് തന്റെ ഫർളിനെ നഫ്ലാക്കി മാറ്റി ജമാഅത്തിൽ ചേരാവുന്നതാണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 2,
    q: 'സുജൂദ് സഹ്വിൽ (മറവിയുടെ സുജൂദ്) ചൊല്ലാൻ പണ്ഡിതന്മാർ നിർദ്ദേശിച്ച അനുയോജ്യമായ ദിക്ർ ഏതാണ്?',
    opts: [
      { t: 'സുബ്ഹാന റബ്ബിയൽ അളീം മാത്രം', ok: false },
      { t: 'സുബ്ഹാന മൻ ലാ യനാമു വലാ യസ്ഹൂ (ഉറങ്ങുകയും മറക്കുകയും ചെയ്യാത്ത അല്ലാഹു എത്രയോ പരിശുദ്ധൻ)', ok: true },
      { t: 'അത്തഹിയ്യാത്ത് വീണ്ടും ഓതണം', ok: false },
      { t: 'സൂറത്തുൽ ഫാതിഹ ഓതണം', ok: false }
    ],
    exp: 'സാധാരണ സുജൂദിലെ ദിക്റിന് പുറമെ \'സുബ്ഹാന മൻ ലാ യനാമു വലാ യസ്ഹൂ\' എന്ന് ചൊല്ലൽ ഉചിതമാണെന്ന് ഫത്ഹുൽ മുഈൻ ഉദ്ധരിക്കുന്നു.'
  },
  {
    tier: 2,
    q: 'ഒരാൾ സുബ്ഹിന് മുമ്പ് നോമ്പിന് നിയ്യത്ത് വെച്ച ശേഷം, ഫജ്ർ മുതൽ മഗ്രിബ് വരെ പകൽ മുഴുവൻ ഉറങ്ങിപ്പോയാൽ ആ നോമ്പിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'പകൽ മുഴുവൻ ഉറങ്ങിയതിനാൽ നോമ്പ് ബാത്വിലാകും', ok: false },
      { t: 'നോമ്പ് സ്വഹീഹാകും (ശരിയാകും); ഉറക്കം നോമ്പിനെ മുറിക്കില്ല', ok: true },
      { t: 'പകുതി ദിവസം മാത്രമേ ഉറങ്ങാൻ പാടുള്ളൂ', ok: false },
      { t: 'ഖളാഅ് വീട്ടൽ നിർബന്ധമാകും', ok: false }
    ],
    exp: 'പകൽ മുഴുവൻ ഉറങ്ങിയാലും നോമ്പ് മുറിയില്ല (എന്നാൽ പകൽ മുഴുവൻ ബോധരഹിതനായാൽ നോമ്പ് ശരിയാകില്ല) (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 2,
    q: 'നോമ്പുകാരൻ ഉച്ചയ്ക്ക് ശേഷം (സവാലിന് ശേഷം) മിസ്‌വാക്ക് (പല്ല് തേക്കൽ) ചെയ്യുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'സുന്നത്താണ്', ok: false },
      { t: 'ഹറാമാണ്', ok: false },
      { t: 'കറാഹത്താണ് (അനഭിലഷണീയമാണ്)', ok: true },
      { t: 'നോമ്പ് മുറിയും', ok: false }
    ],
    exp: 'നോമ്പുകാരന് സവാലിന് (ഉച്ചയ്ക്ക്) ശേഷം മിസ്‌വാക്ക് ചെയ്യൽ കറാഹത്താണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 1,
    q: 'റമളാൻ കഴിഞ്ഞാൽ സുന്നത്ത് നോമ്പ് നോൽക്കാൻ ഏറ്റവും ശ്രേഷ്ഠമായ മാസം ഏതാണ്?',
    opts: [
      { t: 'ശഅ്ബാൻ', ok: false },
      { t: 'റജബ്', ok: false },
      { t: 'മുഹറം', ok: true },
      { t: 'ദുൽഹിജ്ജ', ok: false }
    ],
    exp: 'റമളാൻ കഴിഞ്ഞാൽ ഏറ്റവും ശ്രേഷ്ഠമായ മാസം മുഹറമാണ്; തുടർന്ന് റജബ്, ദുൽഹിജ്ജ, ദുൽഖഅ്ദ, ശഅ്ബാൻ എന്നിവയാണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 3,
    q: 'ശഅ്ബാൻ പകുതിക്ക് ശേഷവും \'സംശയത്തിന്റെ ദിവസവും\' (യൗമുശ്ശക്ക്) നോമ്പ് നോൽക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'എല്ലാവർക്കും സുന്നത്താണ്', ok: false },
      { t: 'പതിവുള്ള നോമ്പോ (തിങ്കൾ/വ്യാഴം), നേർച്ചയോ, ഖളാഓ, മുമ്പുള്ള ദിവസങ്ങളോട് ചേർത്തോ അല്ലാതെ നോൽക്കൽ ഹറാമാണ്', ok: true },
      { t: 'ശഅ്ബാൻ 29-ന് മാത്രമേ പാടുള്ളൂ', ok: false },
      { t: 'കറാഹത്ത് മാത്രമാണ്, ഹറാമല്ല', ok: false }
    ],
    exp: 'പതിവ് നോമ്പോ നേർച്ചയോ ഖളാഓ മുമ്പോട്ട് ചേർത്തതോ അല്ലാതെ സംശയ ദിവസത്തിലും ശഅ്ബാൻ പകുതിക്ക് ശേഷവും നോമ്പ് നോൽക്കൽ ഹറാമാണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 2,
    q: '\'ഖുലാസത്തുൽ ഫിഖ്ഹ്\' പ്രകാരം താഴെ പറയുന്നവയിൽ ഏത് കച്ചവടമാണ് സാധുവാകാത്തത് (സ്വഹീഹാകാത്തത്)?',
    opts: [
      { t: 'മാതളനാരങ്ങയോ മുട്ടയോ പുറംതോട് ഉള്ളതിനാൽ അകം കാണാതെ വിൽക്കൽ', ok: false },
      { t: 'വലിയ കുളത്തിൽ നീന്തുന്ന മത്സ്യത്തെയോ ആകാശത്ത് പറക്കുന്ന പക്ഷിയെയോ (കൈമാറാൻ കഴിയാത്തവ) വിൽക്കൽ', ok: true },
      { t: 'കടയിൽ വെച്ച് സാധനം കണ്ട ശേഷം വിൽക്കൽ', ok: false },
      { t: '3 ദിവസത്തെ \'ഖിയാറു ശർത്ത്\' (തിരിച്ചുനൽകാനുള്ള അവധി) വെച്ച് വിൽക്കൽ', ok: false }
    ],
    exp: 'വലിയ കുളത്തിലെ മീൻ, ആകാശത്തെ പക്ഷി പോലെ കൈമാറാൻ സാധിക്കാത്തവയുടെ വിൽപ്പന സ്വഹീഹാകില്ല (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 3,
    q: 'സ്വർണ്ണം സ്വർണ്ണത്തിനോ അരി അരിക്കോ പകരമായി (ഒരേ വർഗ്ഗം) കൈമാറ്റം ചെയ്യുമ്പോൾ നിർബന്ധമായും പാലിക്കേണ്ട 3 നിബന്ധനകൾ ഏതൊക്കെയാണ്?',
    opts: [
      { t: 'ഉടനെ കൈമാറൽ (ഹുലൂൽ), സദസ്സിൽ വെച്ച് കൈപ്പറ്റൽ (തഖാബുള്), തുല്യ അളവ്/തൂക്കം (മുമാസലത്ത്)', ok: true },
      { t: 'കടമായി വിൽക്കലും കൂടുതൽ തൂക്കം കൊടുക്കലും', ok: false },
      { t: 'സാക്ഷികൾ മാത്രം മതി, അളവ് തുല്യമാകേണ്ടതില്ല', ok: false },
      { t: 'ഒരാഴ്ച കഴിഞ്ഞ് പണം കൊടുത്താൽ മതി', ok: false }
    ],
    exp: 'ഒരേ വർഗ്ഗത്തിൽ പെട്ട പലിശ വസ്തുക്കൾ (രിബവിയ്യ്) കൈമാറുമ്പോൾ ഹുലൂൽ, തഖാബുള്, മുമാസലത്ത് എന്നീ മൂന്ന് നിബന്ധനകളും നിർബന്ധമാണ് (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  {
    tier: 1,
    q: 'ഫത്ഹുൽ മുഈൻ പ്രകാരം മാതാപിതാക്കൾ വകതിരിവുള്ള കുട്ടിയെ (മുമയ്യിസ്) നമസ്കാരത്തിന് കൽപ്പിക്കുന്നതിന് മുമ്പ് തന്നെ ആദ്യമായി പഠിപ്പിക്കേണ്ട നിർബന്ധ കാര്യം എന്താണ്?',
    opts: [
      { t: 'അറബി വ്യാകരണം', ok: false },
      { t: 'നബി (സ) മക്കയിൽ ജനിച്ചു, മക്കയിൽ പ്രവാചകനായി നിയോഗിക്കപ്പെട്ടു, മദീനയിൽ മരിച്ചു, മദീനയിൽ മറമാടപ്പെട്ടു എന്ന കാര്യം', ok: true },
      { t: 'കച്ചവട നിയമങ്ങൾ', ok: false },
      { t: 'അത്തഹിയ്യാത്ത് മുഴുവൻ', ok: false }
    ],
    exp: 'നമസ്കാരത്തിന് കൽപ്പിക്കുന്നതിന് മുമ്പ് തന്നെ നബി (സ) മക്കയിൽ ജനിച്ചു, നിയോഗിക്കപ്പെട്ടു, മദീനയിൽ മരിച്ചു, മറമാടപ്പെട്ടു എന്ന് കുട്ടിയെ പഠിപ്പിക്കണം (ഫത്ഹുൽ മുഈൻ).'
  },
  {
    tier: 3,
    q: 'ഉള്ഹിയ്യത്ത് (ബലികർമ്മം) സംബന്ധിച്ച് ശരിയായ നിയമം ഏതാണ്?',
    opts: [
      { t: 'ജീവിച്ചിരിക്കുന്ന ഒരാൾക്ക് വേണ്ടി അയാളുടെ സമ്മതമില്ലാതെ ഉള്ഹിയ്യത്ത് അറുക്കാം', ok: false },
      { t: 'മരിച്ചവർക്ക് വേണ്ടി വസ്വിയ്യത്ത് (നിർദ്ദേശം) ഇല്ലാതെ തന്നെ അറുത്താൽ മതി', ok: false },
      { t: 'ജീവിച്ചിരിക്കുന്നവർക്ക് വേണ്ടി അവരുടെ അനുവാദത്തോടെയും, മരിച്ചവർക്ക് വേണ്ടി അവരുടെ വസ്വിയ്യത്ത് ഉണ്ടെങ്കിലുമാണ് ഉള്ഹിയ്യത്ത് സ്വഹീഹാകുക', ok: true },
      { t: 'കോഴിയെ ഉള്ഹിയ്യത്ത് അറുക്കാവുന്നതാണ്', ok: false }
    ],
    exp: 'ജീവിച്ചിരിക്കുന്നവർക്ക് വേണ്ടി അവരുടെ സമ്മതമില്ലാതെയും, മരിച്ചവർക്ക് വേണ്ടി വസ്വിയ്യത്തില്ലാതെയും ഉള്ഹിയ്യത്ത് അറുത്താൽ സ്വഹീഹാകില്ല (ഖുലാസത്തുൽ ഫിഖ്ഹ്).'
  },
  // --- Added from Part 2 PDF: സകാത്ത്, ജനാസ, ഹജ്ജ്, ജുമുഅ-പെരുന്നാൾ, നേർച്ച (19 പുതിയ ചോദ്യങ്ങൾ) ---
  {
    tier: 1,
    q: 'അഞ്ചു നേരത്തെ ഫർള് നമസ്കാരങ്ങളിൽ ഏറ്റവും ശ്രേഷ്ഠമായതും \'സ്വലാത്തുൽ വുസ്താ\' (മധ്യനമസ്കാരം) എന്ന് അറിയപ്പെടുന്നതുമായ നമസ്കാരം ഏതാണ്?',
    opts: [
      { t: 'സുബ്ഹി നമസ്കാരം', ok: false },
      { t: 'ളുഹ്ർ നമസ്കാരം', ok: false },
      { t: 'അസ്വർ നമസ്കാരം', ok: true },
      { t: 'ഇശാഅ് നമസ്കാരം', ok: false }
    ],
    exp: 'സ്വഹീഹായ ഹദീസിന്റെ അടിസ്ഥാനത്തിൽ അസ്വർ ആണ് \'സ്വലാത്തുൽ വുസ്താ\'യും അഞ്ചു നമസ്കാരങ്ങളിൽ ഏറ്റവും ശ്രേഷ്ഠമായതും (തുടർന്ന് സുബ്ഹി, ഇശാഅ്, ളുഹ്ർ, മഗ്രിബ്).'
  },
  {
    tier: 2,
    q: 'ജമാഅത്ത് നമസ്കാരത്തിൽ ഇമാം മറന്ന് അഞ്ചാമത്തെ റക്അത്തിലേക്ക് എഴുന്നേറ്റാൽ മഅ്മൂം എന്തു ചെയ്യണം?',
    opts: [
      { t: 'ഇമാമിനെ തുടർന്ന് എഴുന്നേൽക്കണം', ok: false },
      { t: 'മസ്ബൂഖ് ആണെങ്കിൽ മാത്രം തുടരാം', ok: false },
      { t: 'തുടരാൻ പാടില്ല; മുഫാറഖത്ത് ചെയ്യുകയോ കാത്തിരിക്കുകയോ വേണം', ok: true },
      { t: 'സുജൂദ് സഹ്വ് മാത്രം ചെയ്താൽ മതി', ok: false }
    ],
    exp: 'ഇമാം മറന്ന് അഞ്ചാം റക്അത്തിലേക്ക് എഴുന്നേറ്റാൽ മസ്ബൂഖ് ആണെങ്കിലും തുടരാൻ പാടില്ല; മുഫാറഖത്ത് ചെയ്ത് സലാം വീട്ടുകയോ ഇമാമിനെ കാത്തിരിക്കുകയോ വേണം.'
  },
  {
    tier: 3,
    q: 'ഇമാമിനേക്കാൾ മുമ്പായി മഅ്മൂം അറിഞ്ഞുകൊണ്ട് രണ്ട് ഫിഅ്ലിയ്യായ റുക്നുകൾ (ഉദാ: റുകൂഉം ഇഅ്തിദാലും) പൂർത്തിയാക്കിയാൽ നമസ്കാരത്തിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'നമസ്കാരം ബാത്വിലാകും (അസാധുവാകും)', ok: true },
      { t: 'കറാഹത്ത് മാത്രമേയുള്ളൂ', ok: false },
      { t: 'സുജൂദ് സഹ്വ് ചെയ്താൽ മതിയാകും', ok: false },
      { t: 'ജമാഅത്തിന്റെ പ്രതിഫലം മാത്രം നഷ്ടപ്പെടും', ok: false }
    ],
    exp: 'ഇമാമിനേക്കാൾ മുമ്പ് രണ്ട് ഫിഅ്ലിയ്യായ റുക്നുകൾ അറിഞ്ഞുകൊണ്ട് മുന്തിച്ചാൽ നമസ്കാരം അസാധുവാകും. ഒരൊറ്റ റുക്ന് മുന്തിക്കുന്നത് ഹറാമാണ്.'
  },
  {
    tier: 1,
    q: 'ചെറിയ പെരുന്നാൾ, വലിയ പെരുന്നാൾ നമസ്കാരങ്ങളിൽ ഒന്നാമത്തെയും രണ്ടാമത്തെയും റക്അത്തുകളിൽ സുന്നത്തായ അധിക തക്ബീറുകൾ എത്ര വീതമാണ്?',
    opts: [
      { t: 'ഒന്നാമത്തേതിൽ 5, രണ്ടാമത്തേതിൽ 3', ok: false },
      { t: 'ഒന്നാമത്തേതിൽ 7, രണ്ടാമത്തേതിൽ 5', ok: true },
      { t: 'ഒന്നാമത്തേതിൽ 9, രണ്ടാമത്തേതിൽ 7', ok: false },
      { t: 'രണ്ട് റക്അത്തിലും 7 വീതം', ok: false }
    ],
    exp: 'പെരുന്നാൾ നമസ്കാരത്തിൽ ആദ്യ റക്അത്തിൽ ഇഫ്തിതാഹിന് ശേഷം തഅവ്വുദിന് മുമ്പായി 7 തക്ബീറുകളും, രണ്ടാം റക്അത്തിൽ 5 തക്ബീറുകളും സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'ബലിപെരുന്നാളിനോട് അനുബന്ധിച്ച് അറഫാ ദിനത്തിലെ സുബ്ഹി മുതൽ അയ്യാമുത്തശ്രീഖിന്റെ അവസാന ദിനത്തിലെ അസ്വർ വരെ ഏതൊക്കെ നമസ്കാരങ്ങൾക്ക് ശേഷമാണ് തക്ബീർ സുന്നത്തുള്ളത്?',
    opts: [
      { t: 'അഞ്ചു നേരത്തെ ഫർള് നമസ്കാരങ്ങൾക്ക് ശേഷം മാത്രം', ok: false },
      { t: 'ഫർള്, സുന്നത്ത് നമസ്കാരങ്ങൾക്ക് ശേഷം മാത്രം', ok: false },
      { t: 'ജനാസ നമസ്കാരം ഉൾപ്പെടെ എല്ലാ നമസ്കാരങ്ങൾക്ക് ശേഷവും', ok: true },
      { t: 'ജുമുഅ നമസ്കാരത്തിന് ശേഷം മാത്രം', ok: false }
    ],
    exp: 'അറഫാ ദിനത്തിലെ സുബ്ഹി മുതൽ തശ്രീഖിന്റെ അവസാന ദിനം അസ്വർ വരെ ജനാസ നമസ്കാരം ഉൾപ്പെടെ എല്ലാ നമസ്കാരങ്ങൾക്കും ശേഷവും തക്ബീർ സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'തസ്ബീഹ് നമസ്കാരത്തിൽ (4 റക്അത്തുകളിലായി) ആകെ എത്ര തവണ തസ്ബീഹ് ചൊല്ലണം?',
    opts: [
      { t: '100 തവണ (റക്അത്തിൽ 25)', ok: false },
      { t: '200 തവണ (റക്അത്തിൽ 50)', ok: false },
      { t: '300 തവണ (റക്അത്തിൽ 75)', ok: true },
      { t: '400 തവണ (റക്അത്തിൽ 100)', ok: false }
    ],
    exp: 'തസ്ബീഹ് നമസ്കാരത്തിന്റെ 4 റക്അത്തുകളിലും ഓരോ റക്അത്തിൽ 75 തവണ വീതം ആകെ 300 തവണ തസ്ബീഹ് ചൊല്ലണം.'
  },
  {
    tier: 3,
    q: 'സ്വർണ്ണത്തിന്റെയും വെള്ളിയുടെയും സകാത്ത് നിർബന്ധമാകുന്ന കുറഞ്ഞ പരിധി (നിസ്വാബ്) യഥാക്രമം എത്ര ഗ്രാമാണ്?',
    opts: [
      { t: 'സ്വർണ്ണം 85 ഗ്രാം, വെള്ളി 595 ഗ്രാം', ok: true },
      { t: 'സ്വർണ്ണം 70 ഗ്രാം, വെള്ളി 500 ഗ്രാം', ok: false },
      { t: 'സ്വർണ്ണം 95 ഗ്രാം, വെള്ളി 650 ഗ്രാം', ok: false },
      { t: 'സ്വർണ്ണം 100 ഗ്രാം, വെള്ളി 700 ഗ്രാം', ok: false }
    ],
    exp: 'സ്വർണ്ണത്തിന് 85 ഗ്രാമും, വെള്ളിക്ക് 595 ഗ്രാമും ആണ് നിസ്വാബ് (2.5% സകാത്ത്).'
  },
  {
    tier: 3,
    q: 'ഖനികളിൽ നിന്ന് ലഭിക്കുന്ന സ്വർണ്ണം/വെള്ളി (മഅ്ദിൻ), ജാഹിലിയ്യാ കാലത്തെ നിധി (റികാസ്) എന്നിവയുടെ സകാത്ത് നിരക്കുകൾ എത്രയാണ്?',
    opts: [
      { t: 'രണ്ടും 2.5% വീതം', ok: false },
      { t: 'മഅ്ദിൻ 2.5%, റികാസ് 20% (അഞ്ചിലൊന്ന്)', ok: true },
      { t: 'മഅ്ദിൻ 10%, റികാസ് 20%', ok: false },
      { t: 'രണ്ടും 20% വീതം', ok: false }
    ],
    exp: 'ഖനികളിൽ നിന്ന് ലഭിക്കുന്നതിന് (മഅ്ദിൻ) 2.5% ഉം, ജാഹിലിയ്യാ നിധിക്ക് (റികാസ്) 20% (അഞ്ചിലൊന്ന്) ഉം സകാത്താണ്; ഇവ രണ്ടിനും ഒരു വർഷം തികയേണ്ടതില്ല.'
  },
  {
    tier: 3,
    q: 'മഴവെള്ളം പോലുള്ള പ്രകൃതിദത്ത മാർഗ്ഗങ്ങളിലൂടെ ചെലവില്ലാതെ നനച്ച കൃഷിക്കും, യന്ത്രമോ ചെലവോ ഉപയോഗിച്ച് നനച്ച കൃഷിക്കും സകാത്ത് എത്രയാണ്?',
    opts: [
      { t: 'ചെലവില്ലാതെ 10%, ചെലവോടെ 5%', ok: true },
      { t: 'ചെലവില്ലാതെ 5%, ചെലവോടെ 2.5%', ok: false },
      { t: 'രണ്ടും 10% വീതം', ok: false },
      { t: 'ചെലവില്ലാതെ 20%, ചെലവോടെ 10%', ok: false }
    ],
    exp: 'ചെലവില്ലാതെ നനച്ചാൽ പത്തിലൊന്നും (10%), ചെലവോടെ നനച്ചാൽ ഇരുപത്തിലൊന്നും (5%) ആണ് കാർഷിക സകാത്ത്.'
  },
  {
    tier: 3,
    q: 'ഉമിക്കുള്ളിൽ സൂക്ഷിക്കുന്ന നെല്ല് (അരി) പോലുള്ള ധാന്യങ്ങൾക്ക് സകാത്ത് നിർബന്ധമാകുന്ന നിസ്വാബ് എത്ര സ്വാഅ് ആണ്?',
    opts: [
      { t: '300 സ്വാഅ്', ok: false },
      { t: '450 സ്വാഅ്', ok: false },
      { t: '600 സ്വാഅ്', ok: true },
      { t: '1000 സ്വാഅ്', ok: false }
    ],
    exp: 'ഉമിക്കുള്ളിൽ സൂക്ഷിക്കുന്ന നെല്ല് പോലുള്ളവയ്ക്ക് 600 സ്വാഅ് ആണ് നിസ്വാബ് (ഉമി നീക്കിയ അരിയായാൽ 300 സ്വാഅ്).'
  },
  {
    tier: 2,
    q: 'വെള്ളത്തിൽ മുങ്ങിമരിച്ച ഒരാളെ (ഗരീഖ്) കുളിപ്പിക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'വെള്ളത്തിൽ മുങ്ങിയതിനാൽ കുളിപ്പിക്കേണ്ടതില്ല', ok: false },
      { t: 'തയമ്മും ചെയ്താൽ മതി', ok: false },
      { t: 'നിർബന്ധമായും കുളിപ്പിക്കണം', ok: true },
      { t: 'കഫൻ മാത്രം ചെയ്താൽ മതി', ok: false }
    ],
    exp: 'വെള്ളത്തിൽ മുങ്ങിമരിച്ചയാളെയും (ഗരീഖ്) മലക്കുകൾ കുളിപ്പിച്ചയാളെയും വരെ കുളിപ്പിക്കൽ നിർബന്ധമാണ്; കഴിയില്ലെങ്കിൽ തയമ്മും ചെയ്യണം.'
  },
  {
    tier: 1,
    q: 'ജനാസ നമസ്കാരത്തിൽ എത്ര റുകൂഉകളും എത്ര സുജൂദുകളുമാണ് ഉള്ളത്?',
    opts: [
      { t: '1 റുകൂഉം 2 സുജൂദും', ok: false },
      { t: '4 റുകൂഉകൾ, സുജൂദ് ഇല്ല', ok: false },
      { t: 'റുകൂഉം സുജൂദും ഇല്ല (4 തക്ബീറുകൾ മാത്രം)', ok: true },
      { t: '2 റുകൂഉം 4 സുജൂദും', ok: false }
    ],
    exp: 'ജനാസ നമസ്കാരത്തിന് 7 റുക്നുകളാണുള്ളത്: നിയ്യത്ത്, നിറുത്തം, 4 തക്ബീർ, ഫാതിഹ, സ്വലാത്ത്, ദുആഅ്, സലാം. റുകൂഉം സുജൂദും ഇല്ല.'
  },
  {
    tier: 3,
    q: 'മയ്യിത്ത് നമസ്കാരത്തിന് നേതൃത്വം നൽകാൻ (ഇമാം നിൽക്കാൻ) ബന്ധുക്കളിൽ ഏറ്റവും അവകാശപ്പെട്ടയാൾ ആരാണ്?',
    opts: [
      { t: 'മയ്യിത്തിന്റെ സഹോദരൻ', ok: false },
      { t: 'മയ്യിത്തിന്റെ പിതാവ് (പിന്നെ പിതാമഹൻ, മകൻ...)', ok: true },
      { t: 'മയ്യിത്തിന്റെ അമ്മാവൻ', ok: false },
      { t: 'ഭാര്യാപിതാവ്', ok: false }
    ],
    exp: 'പിതാവ്, പിതാമഹൻ, മകൻ, പൗത്രൻ, സഹോദരൻ, സഹോദരപുത്രൻ, പിതൃസഹോദരൻ എന്നിങ്ങനെയാണ് മുൻഗണനാ ക്രമം.'
  },
  {
    tier: 3,
    q: 'മയ്യിത്തിനെ കുളിപ്പിച്ചതിന് ശേഷം വുളൂഅ് മുറിയുന്ന കാര്യങ്ങൾ (ഉദാ: മയ്യിത്തിന്റെ ശരീരത്തിൽ സ്പർശിക്കൽ, വായു പോവുക) ഉണ്ടായാൽ വീണ്ടും കുളിപ്പിക്കണോ?',
    opts: [
      { t: 'കുളി ആവർത്തിക്കണം', ok: false },
      { t: 'വേണ്ട; എന്നാൽ നജസ് പുറത്തുവന്നാൽ അത് കഴുകി നീക്കണം', ok: true },
      { t: 'തയമ്മും ചെയ്യണം', ok: false },
      { t: 'വുളൂഅ് മാത്രം എടുത്തുകൊടുക്കണം', ok: false }
    ],
    exp: 'ഹദസിന്റെ കാരണങ്ങളാൽ മയ്യിത്തിന്റെ ശുദ്ധി നഷ്ടപ്പെടില്ല; എന്നാൽ കുളിപ്പിച്ച ശേഷം നജസ് പുറത്തുവന്നാൽ അത് കഴുകി നീക്കൽ നിർബന്ധമാണ്.'
  },
  {
    tier: 3,
    q: 'മക്കയിലുള്ള ഒരാൾക്ക് ഉംറയ്ക്ക് ഇഹ്റാം ചെയ്യാനുള്ള ഏറ്റവും ശ്രേഷ്ഠമായ മീഖാത്ത് (ഹില്ലിലെ സ്ഥലം) ഏതാണ്?',
    opts: [
      { t: 'ജുഅ്റാന (الجعرانة)', ok: true },
      { t: 'തൻഈം (التنعيم)', ok: false },
      { t: 'ഹുദൈബിയ്യ', ok: false },
      { t: 'സ്വന്തം വീടിന്റെ വാതിൽക്കൽ നിന്ന്', ok: false }
    ],
    exp: 'മക്കയിലുള്ളവർക്ക് ഉംറയ്ക്ക് ഇഹ്റാം ചെയ്യാനുള്ള ഏറ്റവും ശ്രേഷ്ഠമായ ഹില്ലിലെ മീഖാത്ത് ജുഅ്റാനയും, പിന്നെ തൻഈമും, പിന്നെ ഹുദൈബിയ്യയുമാണ്.'
  },
  {
    tier: 2,
    q: 'ഹറം പരിധിയിലുള്ള സ്വാഭാവിക ചെടികളും മരങ്ങളും മുറിക്കുന്നതിന്റെയും കാട്ടുമൃഗങ്ങളെ വേട്ടയാടുന്നതിന്റെയും വിധി എന്താണ്?',
    opts: [
      { t: 'ഇഹ്റാം ചെയ്തവർക്ക് മാത്രമേ ഹറാമുള്ളൂ', ok: false },
      { t: 'ഇഹ്റാം ചെയ്തവർക്കും അല്ലാത്തവർക്കും (ഹലാലിനും) ഹറാമാണ്', ok: true },
      { t: 'ഉച്ചയ്ക്ക് ശേഷം അനുവദനീയമാണ്', ok: false },
      { t: 'മൃഗങ്ങൾക്ക് മാത്രമേ വിലക്കുള്ളൂ', ok: false }
    ],
    exp: 'ഹറം പരിധിയിലെ സ്വാഭാവിക ചെടികൾ മുറിക്കലും കാട്ടുമൃഗങ്ങളെ വേട്ടയാടലും ഇഹ്റാമിലുള്ളവർക്കും അല്ലാത്തവർക്കും ഒരുപോലെ ഹറാമാണ്.'
  },
  {
    tier: 3,
    q: 'മൃഗത്തെ അറുക്കുമ്പോൾ പിരടി (കഴുത്തിന്റെ പിൻഭാഗം - قفا) വഴി അറുക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [
      { t: 'സുന്നത്താണ്', ok: false },
      { t: 'കറാഹത്താണ്', ok: false },
      { t: 'ഹറാമാണ്', ok: true },
      { t: 'മൃഗം വലുതാണെങ്കിൽ അനുവദനീയമാണ്', ok: false }
    ],
    exp: 'മൃഗത്തെ പിരടി (കഴുത്തിന്റെ പിൻഭാഗം) വഴി അറുക്കലും, മരിക്കുന്നതിന് മുമ്പ് തല വേർപെടുത്തലും ഹറാമാണ്.'
  },
  {
    tier: 2,
    q: 'ഒരാൾ മസ്ജിദുൽ അഖ്സയിൽ നമസ്കരിക്കാൻ നേർച്ചയാക്കിയാൽ അത് മക്കയിലെ മസ്ജിദുൽ ഹറാമിലോ മദീനയിലെ മസ്ജിദുന്നബവിയിലോ നമസ്കരിച്ചാൽ വീടുമോ?',
    opts: [
      { t: 'ഇല്ല, അഖ്സയിൽ തന്നെ നമസ്കരിക്കണം', ok: false },
      { t: 'അതെ, മക്കയും മദീനയും അഖ്സയ്ക്ക് പകരമാകും', ok: true },
      { t: 'മക്ക മാത്രം പകരമാകും, മദീന ആകില്ല', ok: false },
      { t: 'സ്വന്തം വീട്ടിൽ നമസ്കരിച്ചാലും മതിയാകും', ok: false }
    ],
    exp: 'അഖ്സയിലെ നേർച്ച മക്കയിലോ മദീനയിലോ നമസ്കരിച്ചാൽ വീടും; മദീനയിലെ നേർച്ച മക്കയിലും വീടും. എന്നാൽ തിരിച്ചാകില്ല.'
  },
  {
    tier: 3,
    q: 'ഒരാൾ \'ഒരു ദിർഹം\' സ്വദഖ ചെയ്യാൻ നേർച്ചയാക്കിയിട്ട് പകരം \'ഒരു ദീനാർ\' (അതിനേക്കാൾ വിലയുള്ളത്) നൽകിയാൽ നേർച്ച വീടുമോ?',
    opts: [
      { t: 'അതെ, കൂടുതൽ നല്ലതായതിനാൽ വീടും', ok: false },
      { t: 'ഇല്ല, നേർച്ചയാക്കിയ ഇനത്തിൽ നിന്നല്ലെങ്കിൽ പകരമാകില്ല', ok: true },
      { t: 'പകുതി തുക നൽകിയാൽ മതി', ok: false },
      { t: 'കറാഹത്തോടെ വീടും', ok: false }
    ],
    exp: 'നേർച്ചയാക്കിയ നിശ്ചിത ഇനത്തിൽ നിന്നോ (ഉദാ: ദിർഹം) നിശ്ചിത പള്ളിയിലോ അല്ലാതെ മറ്റൊന്ന് നൽകിയാൽ നേർച്ച വീടില്ല.'
  },
  // ---------- Part 3 PDF: 40 New Fiqh Quiz Questions ----------
  {
    tier: 2,
    q: "മുത്ലഖായ വെള്ളം (الماء المطلق) എന്നതിൽ താഴെ പറയുന്നവയിൽ ഏതാണ് ഉൾപ്പെടാത്തത്?",
    opts: [
      { t: 'കടൽ വെള്ളം (ماء البحر)', ok: false },
      { t: 'മഴവെള്ളം', ok: false },
      { t: 'കിണർ വെള്ളം', ok: false },
      { t: 'പനിനീർ (ماء الورد)', ok: true }
    ],
    exp: "പനിനീർ പോലെ മറ്റൊന്നുമായി ചേർത്തല്ലാതെ 'വെള്ളം' എന്ന് പറയാൻ കഴിയാത്തവ മുത്ലഖായ വെള്ളമല്ല. കടൽ വെള്ളം യാഥാർത്ഥ്യത്തിന്റെ അടിസ്ഥാനത്തിൽ മാത്രം പേരുപറയപ്പെടുന്നതിനാൽ മുത്ലഖാണ്."
  },
  {
    tier: 2,
    q: "മണ്ണ്, പായൽ (طحلب), അല്ലെങ്കിൽ കാറ്റുകൊണ്ട് തനിയെ ഉതിർന്നുവീണ മരത്തിന്റെ ഇലകൾ കലർന്ന് നിറമോ മണമോ മാറിയ വെള്ളത്തിന്റെ വിധി എന്ത്?",
    opts: [
      { t: 'നജസാകും', ok: false },
      { t: 'ശുദ്ധീകരണത്തിന് പറ്റില്ല', ok: false },
      { t: 'ശുദ്ധീകരണത്തിന് യോഗ്യമാണ് (ത്വഹൂർ)', ok: true },
      { t: 'രണ്ട് ഖുല്ലത്ത് ഉണ്ടെങ്കിൽ മാത്രം പറ്റും', ok: false }
    ],
    exp: 'വെള്ളത്തിന് ഒഴിവാക്കാൻ പ്രയാസമുള്ള മണ്ണ്, പായൽ, തനിയെ വീഴുന്ന ഇലകൾ എന്നിവയാൽ മാറ്റം വന്നാലും വെള്ളം ശുദ്ധീകരണത്തിന് യോഗ്യമായി (ത്വഹൂർ) തുടരും.'
  },
  {
    tier: 1,
    q: "രണ്ട് ഖുല്ലത്ത് (قلتان) വെള്ളത്തിന്റെ ഏകദേശ അളവ് എത്ര ലിറ്ററാണ്?",
    opts: [
      { t: 'ഏകദേശം 100 ലിറ്റർ', ok: false },
      { t: 'ഏകദേശം 216 ലിറ്റർ', ok: true },
      { t: 'ഏകദേശം 500 ലിറ്റർ', ok: false },
      { t: 'ഏകദേശം 50 ലിറ്റർ', ok: false }
    ],
    exp: 'രണ്ട് ഖുല്ലത്ത് എന്നത് 500 ബാഗ്ദാദി റത്ൽ അഥവാ 60 സെ.മീ ക്യൂബ് പാത്രത്തിലെ വെള്ളം, ഏകദേശം 216 ലിറ്ററാണ്.'
  },
  {
    tier: 2,
    q: 'ചെറിയ പാത്രത്തിലെ വെള്ളത്തിൽ അല്പം നജസ് വീണ് പകർച്ച വരാതിരിക്കുകയും, പിന്നീട് ശുദ്ധമായ വെള്ളം ഒഴിച്ച് അത് രണ്ട് ഖുല്ലത്തായി (216 ലിറ്റർ) മാറുകയും ചെയ്താൽ ആ വെള്ളത്തിന്റെ വിധി എന്ത്?',
    opts: [
      { t: 'എക്കാലത്തും നജസായി തുടരും', ok: false },
      { t: 'ശുദ്ധീകരണത്തിന് യോഗ്യമാകും (ത്വഹൂർ)', ok: true },
      { t: 'കുടിക്കാൻ മാത്രം ഉപയോഗിക്കാം', ok: false },
      { t: 'വീണ്ടും വേർതിരിച്ചാൽ നജസാകും', ok: false }
    ],
    exp: 'മുതനജ്ജിസായ വെള്ളം കൂട്ടി രണ്ട് ഖുല്ലത്ത് എത്തുകയും പകർച്ച ഇല്ലാതിരിക്കുകയും ചെയ്താൽ അത് ത്വഹൂർ ആകും; പിന്നീട് വേർതിരിച്ച് കുറഞ്ഞാലും ശുദ്ധമായിരിക്കും.'
  },
  {
    tier: 1,
    q: "വുളൂഅ് ചെയ്യുമ്പോൾ ആദ്യം 'ബിസ്മി' ചൊല്ലാൻ മറന്നുപോവുകയും ഇടയിൽ വെച്ച് ഓർമ്മ വരികയും ചെയ്താൽ എന്ത് ചൊല്ലണം?",
    opts: [
      { t: 'ഒന്നും ചൊല്ലേണ്ടതില്ല', ok: false },
      { t: "'ബിസ്മില്ലാഹി അഅ്ളമു' എന്ന് ചൊല്ലണം", ok: false },
      { t: "'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു' എന്ന് ചൊല്ലണം", ok: true },
      { t: 'വുളൂഅ് ആദ്യം മുതൽ തുടങ്ങണം', ok: false }
    ],
    exp: "വുളൂഇന്റെ തുടക്കത്തിൽ ബിസ്മി വിട്ടുപോയാൽ ഇടയിൽ വെച്ച് 'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു' എന്ന് ചൊല്ലൽ സുന്നത്താണ്."
  },
  {
    tier: 2,
    q: 'വുളൂഇൽ തല മുഴുവനും തടവുന്നതിന് പകരം അല്പം മാത്രം തടവുകയാണെങ്കിൽ ഏറ്റവും ഉത്തമമായ ഭാഗം ഏതാണ്?',
    opts: [
      { t: 'പിൻഭാഗം (قفا)', ok: false },
      { t: 'ചെവിയുടെ മുകൾഭാഗം', ok: false },
      { t: 'നെറ്റിയുടെ മുകൾഭാഗത്തെ മുടി (الناصية)', ok: true },
      { t: 'തലയുടെ മധ്യഭാഗം', ok: false }
    ],
    exp: "തല മുഴുവൻ തടവലാണ് സുന്നത്ത്; അല്പം മാത്രം തടവുകയാണെങ്കിൽ നെറ്റിയുടെ മുകൾഭാഗമായ 'നാസ്വിയത്ത്' തടവലാണ് ഏറ്റവും ഉത്തമം."
  },
  {
    tier: 2,
    q: 'നോമ്പുകാരൻ ളുഹ്റിന് ശേഷം (സവാലിന് ശേഷം) മിസ്‌വാക്ക് ചെയ്യുന്നത് കറാഹത്താണ്; എന്നാൽ ഏത് സാഹചര്യത്തിൽ കറാഹത്തില്ല?',
    opts: [
      { t: 'ഉറക്കം പോലുള്ള കാരണങ്ങളാൽ വായയുടെ മണം മാറിയാൽ', ok: true },
      { t: 'പനി ഉണ്ടെങ്കിൽ', ok: false },
      { t: 'വെള്ളിയാഴ്ചയാണെങ്കിൽ', ok: false },
      { t: 'അസ്വറിന് മുമ്പാണെങ്കിൽ', ok: false }
    ],
    exp: 'ഉറക്കം പോലുള്ള കാരണങ്ങളാൽ വായയ്ക്ക് മാറ്റമുണ്ടായാൽ സവാലിന് ശേഷവും നോമ്പുകാരന് മിസ്‌വാക്ക് ചെയ്യൽ കറാഹത്തില്ല.'
  },
  {
    tier: 3,
    q: 'തുടർച്ചയായി അശുദ്ധിയുണ്ടാകുന്നയാൾ (ദാഇമുൽ ഹദസ്) ജുമുഅ ഖുതുബയും നമസ്കാരവും നിർവ്വഹിക്കുന്ന ഖതീബ് ആണെങ്കിൽ എത്ര തവണ വുളൂഅ് എടുക്കണം?',
    opts: [
      { t: 'ഒരു വുളൂഅ് മതി', ok: false },
      { t: 'രണ്ട് വുളൂഅ് (ഖുതുബയ്ക്ക് ഒന്ന്, നമസ്കാരത്തിന് മറ്റൊന്ന്)', ok: true },
      { t: 'മൂന്ന് വുളൂഅ്', ok: false },
      { t: 'വുളൂഅ് വേണ്ട, തയമ്മും മതി', ok: false }
    ],
    exp: 'ദാഇമുൽ ഹദസായ ഖതീബിന് ജുമുഅയുടെ രണ്ട് ഖുതുബകൾക്കായി ഒരു വുളൂഉം അതിന് ശേഷം നമസ്കാരത്തിനായി മറ്റൊരു വുളൂഉം നിർബന്ധമാണ്.'
  },
  {
    tier: 3,
    q: "കുളി നിർബന്ധമാകുന്ന 'മനി' (ശുക്ലം) തിരിച്ചറിയാനുള്ള 3 അടയാളങ്ങളിൽ പെടാത്തത് ഏത്?",
    opts: [
      { t: 'പുറപ്പെടുമ്പോൾ സുഖം തോന്നുക (تلذذ)', ok: false },
      { t: 'തെറിച്ച് പുറപ്പെടുക (تدفق)', ok: false },
      { t: 'നനഞ്ഞിരിക്കുമ്പോൾ മാവിന്റെ മണവും ഉണങ്ങിയാൽ മുട്ടയുടെ വെള്ളയുടെ മണവും ഉണ്ടാവുക', ok: false },
      { t: 'മഞ്ഞ നിറമുണ്ടാവുക', ok: true }
    ],
    exp: 'മഞ്ഞ നിറം മദ്‌യിന്റെയോ മറ്റോ ആകാം; മേൽപ്പറഞ്ഞ മൂന്ന് പ്രത്യേകതകളിൽ ഒന്നുണ്ടായാൽ മാത്രമേ മനിയായി കണക്കാക്കി കുളി നിർബന്ധമാകൂ.'
  },
  {
    tier: 2,
    q: 'കുളി നിർബന്ധമായ ഒരാൾ വായിൽ വെള്ളം കൊപ്ലിക്കുകയും (മള്മള) മൂക്കിൽ വെള്ളം കയറ്റുകയും (ഇസ്തിൻശാഖ്) ചെയ്യാതെ കുളിച്ചാൽ കുളിയുടെ വിധി എന്ത്?',
    opts: [
      { t: 'കുളി സാധുവാകില്ല', ok: false },
      { t: 'കുളി സാധുവാകും, പക്ഷെ അവ ഉപേക്ഷിക്കൽ കറാഹത്താണ്', ok: true },
      { t: 'കുളി ഹറാമാണ്', ok: false },
      { t: 'വുളൂഅ് കൂടി എടുത്താലേ ശരിയാകൂ', ok: false }
    ],
    exp: 'നിർബന്ധ കുളിയിൽ വായിലും മൂക്കിലും വെള്ളം കയറ്റൽ സുന്നത്താണ്, ഫർളല്ല. അവ ഉപേക്ഷിച്ചാൽ കുളി ശരിയാകുമെങ്കിലും കറാഹത്താണ്.'
  },
  {
    tier: 2,
    q: 'അഞ്ചു നേരത്തെ ഫർള് നമസ്കാരങ്ങൾ മുസ്ലിംകൾക്ക് നിർബന്ധമായത് എപ്പോഴാണ്?',
    opts: [
      { t: 'ഹിജ്റ ഒന്നാം വർഷം', ok: false },
      { t: 'നുബുവ്വത്തിന്റെ പത്താം വർഷം റജബ് 27-ലെ ഇസ്റാഅ് രാത്രിയിൽ', ok: true },
      { t: 'ബദ്ർ യുദ്ധത്തിന് ശേഷം', ok: false },
      { t: 'മദീനയിലെത്തിയ ഉടനെ', ok: false }
    ],
    exp: 'നുബുവ്വത്തിന് 10 വർഷവും 3 മാസവും കഴിഞ്ഞ് റജബ് 27-ന് ഇസ്റാഅ് രാത്രിയിലാണ് അഞ്ചു നേരത്തെ നമസ്കാരം നിർബന്ധമായത്.'
  },
  {
    tier: 2,
    q: 'ഫത്ഹുൽ മുഈനിൽ റാഫിഈ ഇമാമിനെ ഉദ്ധരിച്ച് പറയുന്ന പ്രകാരം അസ്വർ നമസ്കാരം ഏത് പ്രവാചകന്റെ നമസ്കാരമായിരുന്നു?',
    opts: [
      { t: 'ആദം നബി(അ)', ok: false },
      { t: 'ദാവൂദ് നബി(അ)', ok: false },
      { t: 'സുലൈമാൻ നബി(അ)', ok: true },
      { t: 'യഅ്ഖൂബ് നബി(അ)', ok: false }
    ],
    exp: 'സുബ്ഹ് ആദം നബി(അ), ളുഹ്ർ ദാവൂദ് നബി(അ), അസ്വർ സുലൈമാൻ നബി(അ), മഗ്രിബ് യഅ്ഖൂബ് നബി(അ), ഇശാഅ് യൂനുസ് നബി(അ) എന്നിവരുടേതായിരുന്നു.'
  },
  {
    tier: 2,
    q: "ഫർള് നമസ്കാരങ്ങളിൽ ഏറ്റവും ശ്രേഷ്ഠമായതും 'സ്വലാത്തുൽ വുസ്താ' (الصلاة الوسطى) എന്നറിയപ്പെടുന്നതും ഏതാണ്?",
    opts: [
      { t: 'സുബ്ഹ്', ok: false },
      { t: 'ളുഹ്ർ', ok: false },
      { t: 'അസ്വർ', ok: true },
      { t: 'ഇശാഅ്', ok: false }
    ],
    exp: 'സ്വഹീഹായ ഹദീസ് പ്രകാരം അസ്വർ ആണ് സ്വലാത്തുൽ വുസ്താ. തുടർന്ന് സുബ്ഹ്, ഇശാഅ്, ളുഹ്ർ, മഗ്രിബ് എന്ന ക്രമത്തിലാണ് ശ്രേഷ്ഠത.'
  },
  {
    tier: 2,
    q: 'മതിയായ കാരണമില്ലാതെ (മറവിയോ ഉറക്കമോ അല്ലാതെ) ഒരു ഫർള് നമസ്കാരം ഖളാആക്കിയാൽ, അത് എപ്പോഴാണ് ഖളാഅ് വീട്ടേണ്ടത്?',
    opts: [
      { t: 'സമയം കിട്ടുമ്പോൾ പതുക്കെ വീട്ടിയാൽ മതി', ok: false },
      { t: 'ഉടനെ (فوراً) ഖളാഅ് വീട്ടണം; സുന്നത്ത് നമസ്കാരങ്ങൾ പോലും മാറ്റിവെക്കണം', ok: true },
      { t: 'അടുത്ത റമളാനിൽ വീട്ടിയാൽ മതി', ok: false },
      { t: 'ഫിദ്യ നൽകിയാൽ മതി', ok: false }
    ],
    exp: 'കാരണമില്ലാതെ നഷ്ടപ്പെട്ട നമസ്കാരം ഉടനെ ഖളാഅ് വീട്ടൽ നിർബന്ധമാണ്; അവന് സുന്നത്ത് നമസ്കാരം നിർവ്വഹിക്കൽ പോലും ഹറാമാണെന്ന് ഇബ്നു ഹജർ(റ) പറയുന്നു.'
  },
  {
    tier: 2,
    q: "താഴെ പറയുന്നവയിൽ ഏത് നമസ്കാരമാണ് 'കറാഹത്തായ സമയങ്ങളിൽ' (ഉദാ: സുബ്ഹിന് ശേഷവും അസ്വറിന് ശേഷവും) പോലും നിർവ്വഹിക്കാൻ അനുവാദമുള്ളത്?",
    opts: [
      { t: 'കേവല സുന്നത്ത് നമസ്കാരം (النفل المطلق)', ok: false },
      { t: 'തസ്ബീഹ് നമസ്കാരം', ok: false },
      { t: 'ഇസ്തിഖാറത്ത് നമസ്കാരം', ok: false },
      { t: 'തഹിയ്യത്ത്, വുളൂഇന്റെ സുന്നത്ത്, ഖളാഅ് നമസ്കാരങ്ങൾ', ok: true }
    ],
    exp: 'മുമ്പ് കാരണമുളളതോ (തഹിയ്യത്ത്, വുളൂഅ്, ത്വവാഫ്, ഖളാഅ്) ഒപ്പമുള്ളതോ ആയ നമസ്കാരങ്ങൾക്ക് കറാഹത്തായ സമയങ്ങളിൽ വിലക്കില്ല.'
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിലെ റുക്നുകളിൽ ക്രമം (തർതീബ്) പാലിക്കാതെ സലാം അല്ലാത്ത ഒരു ഖൗലിയ്യായ റുക്ൻ (വാചിക ഘടകം, ഉദാ: ഫാതിഹ) മനഃപൂർവ്വം മുന്തിച്ചാൽ നമസ്കാരത്തിന്റെ വിധി എന്ത്?',
    opts: [
      { t: 'നമസ്കാരം ബാത്വിലാകും', ok: false },
      { t: 'നമസ്കാരം ബാത്വിലാകില്ല (ഫിഅ്‌ലിയ്യായ റുക്ൻ മുന്തിച്ചാലേ ബാത്വിലാകൂ)', ok: true },
      { t: 'സുജൂദ് സഹ്വ് ചെയ്താൽ മാത്രം മതി', ok: false },
      { t: 'ഇമാമിനെ മാത്രം ബാധിക്കും', ok: false }
    ],
    exp: 'സുജൂദ് പോലുള്ള ഫിഅ്‌ലിയ്യായ റുക്ൻ റുകൂഇന് മുമ്പ് മനഃപൂർവ്വം ചെയ്താൽ നമസ്കാരം ബാത്വിലാകും; എന്നാൽ സലാം അല്ലാത്ത ഖൗലിയ്യായ റുക്ൻ മുന്തിച്ചാൽ ബാത്വിലാകില്ല.'
  },
  {
    tier: 1,
    q: 'നമസ്കാരത്തിനിടയിൽ തുമ്മിയാൽ എന്ത് ചെയ്യലാണ് സുന്നത്ത്?',
    opts: [
      { t: 'ഒന്നും പറയാതിരിക്കുക', ok: false },
      { t: "പതുക്കെ 'അൽഹംദുലില്ലാഹ്' ചൊല്ലുക (മറ്റുള്ളവർ തശ്മീത് ചൊല്ലരുത്)", ok: true },
      { t: 'ഉറക്കെ അൽഹംദുലില്ലാഹ് ചൊല്ലി മറ്റുള്ളവർക്ക് തശ്മീത് ചൊല്ലുക', ok: false },
      { t: 'നമസ്കാരം മുറിക്കുക', ok: false }
    ],
    exp: "തുമ്മിയ ആൾക്ക് പതുക്കെ അൽഹംദുലില്ലാഹ് ചൊല്ലൽ സുന്നത്താണ്; എന്നാൽ മറ്റൊരാൾ 'യർഹമുകല്ലാഹ്' എന്ന് തശ്മീത് ചൊല്ലരുത്."
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിൽ നിൽക്കുമ്പോൾ മനഃപൂർവ്വമല്ലാതെ എത്ര വലിയ ചലനങ്ങൾ (ഉദാ: നടപ്പ്, ചവയ്ക്കൽ) തുടർച്ചയായി ഉണ്ടായാലാണ് നമസ്കാരം ബാത്വിലാവുക?',
    opts: [
      { t: 'രണ്ട് ചലനങ്ങൾ', ok: false },
      { t: 'തുടർച്ചയായ മൂന്ന് ചലനങ്ങൾ (ഉദാ: 3 ചുവടുവെപ്പ്)', ok: true },
      { t: 'അഞ്ച് ചലനങ്ങൾ', ok: false },
      { t: 'വിരൽ അനക്കിയാലും ബാത്വിലാകും', ok: false }
    ],
    exp: 'വിരലോ കൺപോളയോ അനക്കുന്ന ചെറിയ ചലനങ്ങളാൽ നമസ്കാരം മുറിയില്ല; എന്നാൽ തുടർച്ചയായ മൂന്ന് വലിയ ചലനങ്ങൾ മറന്നാണെങ്കിലും നമസ്കാരം ബാത്വിലാക്കും.'
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിൽ ഏത് കാര്യം മനഃപൂർവ്വം ചെയ്താൽ ബാത്വിലാകുകയും, മറന്നുപോയി ചെയ്താൽ സുജൂദ് സഹ്വ് സുന്നത്താവുകയും ചെയ്യും?',
    opts: [
      { t: 'ധാരാളം സംസാരിക്കുക (كلام كثير)', ok: false },
      { t: 'നജസ് ശരീരത്തിൽ ആകുക', ok: false },
      { t: 'ഇഅ്തിദാൽ അല്ലെങ്കിൽ രണ്ട് സുജൂദുകൾക്കിടയിലെ ഇരുത്തം പോലുള്ള ചെറിയ റുക്ൻ നീട്ടുക', ok: true },
      { t: 'ചാടിപ്പോവുക (وثبة)', ok: false }
    ],
    exp: 'ചെറിയ റുക്ൻ നീട്ടൽ, അല്പം സംസാരിക്കൽ, അല്പം ഭക്ഷിക്കൽ, ഫിഅ്‌ലിയ്യായ റുക്ൻ വർദ്ധിപ്പിക്കൽ എന്നിവ മറന്നാൽ സുജൂദ് സഹ്വ് കൊണ്ട് പരിഹരിക്കാം.'
  },
  {
    tier: 2,
    q: 'നമസ്കാരത്തിന് പുറത്തുള്ള ഒരാൾ സജദയുടെ ആയത്ത് ഓതി തിലാവത്തിന്റെ സുജൂദ് ചെയ്യുമ്പോൾ എത്ര ഫർളുകളുണ്ട്?',
    opts: [
      { t: 'രണ്ട് സുജൂദും അത്തഹിയ്യാത്തും', ok: false },
      { t: 'നിയ്യത്ത്, തക്ബീറത്തുൽ ഇഹ്റാം, ഒരു സുജൂദ്, സലാം', ok: true },
      { t: 'നിയ്യത്ത് മാത്രം മതി, സലാം വേണ്ട', ok: false },
      { t: 'റുകൂഉം സുജൂദും', ok: false }
    ],
    exp: 'നമസ്കാരത്തിന് പുറത്ത് തിലാവത്തിന്റെ സുജൂദ് ചെയ്യുമ്പോൾ നിയ്യത്ത്, തക്ബീറത്തുൽ ഇഹ്റാം, ഒരു സുജൂദ്, സലാം എന്നിവ നിർബന്ധമാണ്.'
  },
  {
    tier: 2,
    q: 'ഒറ്റയ്ക്ക് ഫർള് നമസ്കാരം തുടങ്ങിയയാൾ, മൂന്നാം റക്അത്തിലേക്ക് എഴുന്നേൽക്കുന്നതിന് മുമ്പ് പള്ളിയിൽ ജമാഅത്ത് തുടങ്ങുന്നത് കണ്ടാൽ അവന് എന്താണ് സുന്നത്ത്?',
    opts: [
      { t: 'നമസ്കാരം ഉടനെ മുറിക്കുക', ok: false },
      { t: 'നമസ്കാരം സുന്നത്താക്കി മാറ്റി രണ്ട് റക്അത്തിൽ സലാം വീട്ടി ജമാഅത്തിൽ ചേരുക', ok: true },
      { t: 'ഒറ്റയ്ക്ക് തന്നെ 4 റക്അത്തും പൂർത്തിയാക്കുക', ok: false },
      { t: 'ഇമാമിനോട് കാത്തുനിൽക്കാൻ പറയുക', ok: false }
    ],
    exp: 'രണ്ട് റക്അത്തിൽ സലാം വീട്ടി ജമാഅത്തിൽ ചേരലാണ് സുന്നത്ത്. ജമാഅത്ത് നഷ്ടപ്പെടുമെന്ന് ഭയപ്പെട്ടാൽ നമസ്കാരം മുറിച്ചും ജമാഅത്തിൽ ചേരാം.'
  },
  {
    tier: 2,
    q: 'ജമാഅത്തിൽ വൈകി വരുന്ന മസ്ബൂഖ് തക്ബീറത്തുൽ ഇഹ്റാം ചൊല്ലിയ ഉടനെ എന്തിലാണ് പ്രവേശിക്കേണ്ടത്?',
    opts: [
      { t: 'വജ്ജഹ്തു (ഇഫ്തിതാഹ് ദുആ) ഓതണം', ok: false },
      { t: 'ഫാതിഹ ഓതാൻ തുടങ്ങണം (സുന്നത്തുകളിൽ മുഴുകരുത്)', ok: true },
      { t: 'സൂറത്ത് ഓതണം', ok: false },
      { t: 'തസ്ബീഹ് ചൊല്ലണം', ok: false }
    ],
    exp: 'മസ്ബൂഖ് തക്ബീറത്തുൽ ഇഹ്റാം ചൊല്ലിയ ഉടനെ നിർബന്ധമായും ഫാതിഹ ഓതിത്തുടങ്ങണം; ഇഫ്തിതാഹ് ഓതിയാൽ അത്രയും സമയം ഇമാമിന്റെ റുകൂഇന് ശേഷം ഫാതിഹ പൂർത്തിയാക്കേണ്ടി വരും.'
  },
  {
    tier: 2,
    q: 'ജനാസ നമസ്കാരത്തിലെ 7 റുക്നുകളിൽ മയ്യിത്തിന് വേണ്ടിയുള്ള പ്രത്യേക പ്രാർത്ഥന (ദുആ) ഏത് തക്ബീറിന് ശേഷമാണ് നിർവ്വഹിക്കേണ്ടത്?',
    opts: [
      { t: 'ഒന്നാം തക്ബീറിന് ശേഷം', ok: false },
      { t: 'രണ്ടാം തക്ബീറിന് ശേഷം', ok: false },
      { t: 'മൂന്നാം തക്ബീറിന് ശേഷം', ok: true },
      { t: 'നാലാം തക്ബീറിന് ശേഷം', ok: false }
    ],
    exp: 'ഒന്നാം തക്ബീറിന് ശേഷം ഫാതിഹ, രണ്ടാം തക്ബീറിന് ശേഷം സ്വലാത്ത്, മൂന്നാം തക്ബീറിന് ശേഷം മയ്യിത്തിന് വേണ്ടിയുള്ള ദുആ, നാലാം തക്ബീറിന് ശേഷം സലാം.'
  },
  {
    tier: 2,
    q: 'ജനാസ നമസ്കാരത്തിൽ ഇമാം മറന്ന് അഞ്ചാമത്തെ തക്ബീർ ചൊല്ലിയാൽ മഅ്മൂം എന്ത് ചെയ്യണം?',
    opts: [
      { t: 'ഇമാമിനെ പിന്തുടർന്ന് അഞ്ചാം തക്ബീർ ചൊല്ലണം', ok: false },
      { t: 'പിന്തുടരാതെ, ഇമാം സലാം വീട്ടുന്നത് വരെ കാത്തുനിന്ന് ഒപ്പം സലാം വീട്ടുക', ok: true },
      { t: 'നമസ്കാരം മുറിച്ച് പോകണം', ok: false },
      { t: 'സുജൂദ് സഹ്വ് ചെയ്യണം', ok: false }
    ],
    exp: 'അധിക തക്ബീറിൽ പിന്തുടരൽ കറാഹത്താണ്. ഇമാമുമായി വേർപിരിയുകയോ അല്ലെങ്കിൽ സലാം വരെ കാത്തുനിൽക്കുകയോ ചെയ്യാം; കാത്തുനിൽക്കലാണ് ഉത്തമം.'
  },
  {
    tier: 2,
    q: 'നോമ്പുകാരൻ പകലിൽ അല്പസമയം മാത്രം ബോധം കെട്ട് വീണാൽ (മറ്റു സമയം ബോധമുണ്ടെങ്കിൽ) നോമ്പിന്റെ വിധി എന്ത്?',
    opts: [
      { t: 'നോമ്പ് മുറിയും', ok: false },
      { t: 'നോമ്പ് മുറിയില്ല (പകൽ മുഴുവൻ ബോധക്ഷയമുണ്ടായാലേ മുറിയൂ)', ok: true },
      { t: 'ഫിദ്യ നൽകണം', ok: false },
      { t: '60 നോമ്പ് പ്രായശ്ചിത്തമായി നോൽക്കണം', ok: false }
    ],
    exp: 'സ്വന്തം പ്രവൃത്തി കൊണ്ടല്ലാതെ അല്പസമയം ബോധക്ഷയമുണ്ടായാൽ നോമ്പ് മുറിയില്ല; എന്നാൽ പകൽ മുഴുവൻ ബോധക്ഷയമുണ്ടായാൽ നോമ്പ് ബാത്വിലാകും.'
  },
  {
    tier: 2,
    q: 'താഴെ പറയുന്നവയിൽ ഏത് ദിവസങ്ങളിലാണ് നോമ്പ് നോൽക്കൽ ഹറാമാകുകയും നോറ്റാൽ സാധുവാകാതിരിക്കുകയും ചെയ്യുന്നത്?',
    opts: [
      { t: 'തിങ്കളും വ്യാഴവും', ok: false },
      { t: 'അയ്യാമുൽ ബീള് (13, 14, 15)', ok: false },
      { t: 'രണ്ട് പെരുന്നാൾ ദിനങ്ങളും അയ്യാമുത്തശ്‌രീഖ് ദിനങ്ങളും (ദുൽഹിജ്ജ 11, 12, 13)', ok: true },
      { t: 'ആശൂറാഅ് ദിനം', ok: false }
    ],
    exp: 'പെരുന്നാൾ ദിനങ്ങളിലും അയ്യാമുത്തശ്‌രീഖ് ദിനങ്ങളിലും ഒരു തരത്തിലുള്ള നോമ്പും സാധുവാകില്ല, നോൽക്കൽ ഹറാമാണ്.'
  },
  {
    tier: 2,
    q: 'റമളാൻ മാസത്തിന് ശേഷം സുന്നത്ത് നോമ്പുകൾക്ക് ഏറ്റവും ശ്രേഷ്ഠമായ മാസം ഏതാണ്?',
    opts: [
      { t: 'ശവ്വാൽ', ok: false },
      { t: 'ശഅ്ബാൻ', ok: false },
      { t: 'മുഹർറം', ok: true },
      { t: 'റജബ്', ok: false }
    ],
    exp: 'റമളാനിന് ശേഷം മുഹർറം, പിന്നെ റജബ്, പിന്നെ ദുൽഹിജ്ജ, പിന്നെ ദുൽഖഅ്ദ, പിന്നെ ശഅ്ബാൻ എന്നിങ്ങനെയാണ് ശ്രേഷ്ഠതാ ക്രമം.'
  },
  {
    tier: 2,
    q: 'ശവ്വാൽ മാസത്തിലെ ആറ് സുന്നത്ത് നോമ്പുകൾ നോൽക്കാൻ ഏറ്റവും ഉത്തമമായ രീതി ഏതാണ്?',
    opts: [
      { t: 'മാസത്തിന്റെ അവസാനത്തിൽ ഇടവിട്ട് നോൽക്കുക', ok: false },
      { t: 'പെരുന്നാൾ ദിനത്തോട് ചേർന്ന് (ശവ്വാൽ 2 മുതൽ) തുടർച്ചയായി ആറ് ദിവസവും നോൽക്കുക', ok: true },
      { t: 'തിങ്കളും വ്യാഴവും മാത്രം നോൽക്കുക', ok: false },
      { t: 'ശവ്വാൽ 15-ന് ശേഷം നോൽക്കുക', ok: false }
    ],
    exp: 'ശവ്വാൽ 6 നോമ്പുകൾ ചെറിയ പെരുന്നാളിനോട് ചേർന്ന് തുടർച്ചയായി നോൽക്കലാണ് ഏറ്റവും ഉത്തമം.'
  },
  {
    tier: 2,
    q: "ഹജ്ജിലെ 'റുക്ൻ' (അടിസ്ഥാന ഘടകം), 'വാജിബ്' (നിർബന്ധ ഘടകം) എന്നിവ തമ്മിലുള്ള പ്രധാന വ്യത്യാസം എന്ത്?",
    opts: [
      { t: 'രണ്ടും ബലിയർപ്പിച്ച് (ദം) പരിഹരിക്കാം', ok: false },
      { t: 'റുക്ൻ ദം കൊണ്ട് പരിഹരിക്കാനാകില്ല, ഹജ്ജ് പൂർത്തിയാകില്ല; എന്നാൽ വാജിബ് വിട്ടാൽ ദം നൽകിയാൽ ഹജ്ജ് സാധുവാകും', ok: true },
      { t: 'വാജിബ് വിട്ടാൽ ഹജ്ജ് അസാധുവാകും', ok: false },
      { t: 'രണ്ടിനും വ്യത്യാസമില്ല', ok: false }
    ],
    exp: 'റുക്ൻ ചെയ്യാതെ ഇഹ്റാമിൽ നിന്ന് വിരമിക്കാൻ കഴിയില്ല; വാജിബ് ഉപേക്ഷിച്ചാൽ ദം (ബലി) നൽകിയാൽ ഹജ്ജ് സാധുവാകും (മനഃപൂർവ്വം വിട്ടാൽ കുറ്റമുണ്ടാകും).'
  },
  {
    tier: 2,
    q: 'മക്കയിൽ താമസിക്കുന്ന ഒരാൾ (മക്കക്കാരനായാലും പുറത്തുനിന്ന് വന്നയാളായാലും) ഹജ്ജിന് ഇഹ്റാം കെട്ടേണ്ട മീഖാത്ത് ഏതാണ്?',
    opts: [
      { t: 'തൻഈം (ഹറമിന് പുറത്ത്)', ok: false },
      { t: 'മക്ക തന്നെയാണ് (സ്വന്തം വീട്ടിൽ നിന്നാണ് ഉത്തമം)', ok: true },
      { t: 'യലംലം', ok: false },
      { t: 'ദുൽഹുലൈഫ', ok: false }
    ],
    exp: 'ഹജ്ജിന്റെ മീഖാത്ത് മക്ക തന്നെയാണ്; ഉംറയ്ക്കാണെങ്കിൽ ഹറമിന് പുറത്തുള്ള ഹില്ലിൽ (ഉദാ: തൻഈം) പോയി ഇഹ്റാം കെട്ടണം.'
  },
  {
    tier: 2,
    q: "ഒരാൾ 'ഞാൻ അല്ലാഹുവിന് വേണ്ടി ഒരു നിസ്കാരം നേർച്ചയാക്കി' എന്ന് പറഞ്ഞാൽ കുറഞ്ഞത് എത്ര റക്അത്ത് നമസ്കരിക്കണം?",
    opts: [
      { t: '1 റക്അത്ത്', ok: false },
      { t: '2 റക്അത്ത്', ok: true },
      { t: '4 റക്അത്ത്', ok: false },
      { t: '8 റക്അത്ത്', ok: false }
    ],
    exp: 'നേർച്ചയാക്കിയത് നിസ്കാരമാണെങ്കിൽ കുറഞ്ഞത് 2 റക്അത്ത്, നോമ്പാണെങ്കിൽ 1 ദിവസം, ഇഅ്തികാഫാണെങ്കിൽ 1 നിമിഷം, സ്വദഖയാണെങ്കിൽ വിലയുള്ള വസ്തു.'
  },
  {
    tier: 2,
    q: 'ഒരാൾ മസ്ജിദുൽ അഖ്സയിൽ നമസ്കരിക്കാൻ നേർച്ചയാക്കിയാൽ, അതിന് പകരം മസ്ജിദുന്നബവിയിലോ മസ്ജിദുൽ ഹറാമിലോ നമസ്കരിച്ചാൽ മതിയാകുമോ?',
    opts: [
      { t: 'മതിയാകില്ല, അഖ്സയിൽ തന്നെ പോകണം', ok: false },
      { t: 'മതിയാകും (മക്കയിലെ പള്ളി മറ്റു രണ്ടിനും, മദീനയിലെ പള്ളി അഖ്സയ്ക്കും പകരമാകും)', ok: true },
      { t: 'ഫിദ്യ നൽകണം', ok: false },
      { t: 'നാട്ടിലെ പള്ളിയിൽ നമസ്കരിച്ചാലും മതി', ok: false }
    ],
    exp: 'മൂന്ന് പുണ്യപള്ളികളിൽ ശ്രേഷ്ഠത കൂടിയത് കുറഞ്ഞതിന് പകരമാകും; മസ്ജിദുൽ ഹറാം മറ്റു രണ്ടിനും, മസ്ജിദുന്നബവി അഖ്സയ്ക്കും പകരമാകും.'
  },
  {
    tier: 3,
    q: "കച്ചവടത്തിലെ 'ഖിയാറുശ്ശർത്ത്' (നിബന്ധനാ സ്വാതന്ത്ര്യം - ഉദാ: സാധനം ഇഷ്ടപ്പെട്ടില്ലെങ്കിൽ തിരിച്ചുകൊടുക്കാം എന്ന് വ്യവസ്ഥവെക്കൽ) പരമാവധി എത്ര ദിവസത്തേക്കാണ് അനുവദനീയമായത്?",
    opts: [
      { t: '1 ദിവസം', ok: false },
      { t: '3 ദിവസം', ok: true },
      { t: '7 ദിവസം', ok: false },
      { t: '30 ദിവസം', ok: false }
    ],
    exp: 'പരമാവധി 3 ദിവസത്തേക്കാണ് ഖിയാറുശ്ശർത്ത് സാധുവാകുക. പലിശ വസ്തുക്കളിലും (രിബവി) സലമിലും ഇത് ബാധകമല്ല.'
  },
  {
    tier: 3,
    q: "ഒരാൾ ഒരു വസ്തു വഖ്ഫ് ചെയ്യുമ്പോൾ 'ഈ വസ്തുവിൽ നിന്ന് എനിക്ക് തന്നെ ഉപയോഗിക്കാനും ഭക്ഷിക്കാനും കഴിയണം' എന്ന് വ്യവസ്ഥ വെച്ചാൽ ആ വഖ്ഫിന്റെ വിധി എന്ത്?",
    opts: [
      { t: 'വഖ്ഫ് സാധുവാകും', ok: false },
      { t: 'വഖ്ഫ് അസാധുവാകും (സ്വന്തം ഉപയോഗം നിബന്ധന വെക്കാൻ പാടില്ല)', ok: true },
      { t: 'മക്കൾക്ക് മാത്രമാകും', ok: false },
      { t: 'കറാഹത്തോടെ സാധുവാകും', ok: false }
    ],
    exp: 'വഖ്ഫ് ചെയ്തയാൾ തനിക്ക് അതിൽ നിന്ന് തിന്നാനോ കുടിക്കാനോ താമസിക്കാനോ ഉപാധി വെച്ചാൽ ആ വഖ്ഫ് ബാത്വിലാകും.'
  },
  {
    tier: 3,
    q: 'വിവാഹാലോചനയുടെ (ഖിത്വ്ബ) സമയത്ത് പുരുഷനും സ്ത്രീക്കും പരസ്പരം കാണാൻ അനുവദിക്കപ്പെട്ട ഭാഗങ്ങൾ ഏതെല്ലാം?',
    opts: [
      { t: 'മുഖം മാത്രം', ok: false },
      { t: 'ഒന്നും കാണാൻ പാടില്ല', ok: false },
      { t: 'ഔറത്ത് അല്ലാത്ത ഭാഗങ്ങൾ (മുഖവും മുൻകൈകളും)', ok: true },
      { t: 'ശബ്ദം മാത്രം കേട്ടാൽ മതി', ok: false }
    ],
    exp: 'വിവാഹം കഴിക്കാൻ ഉദ്ദേശിക്കുന്നവർക്ക് പരസ്പരം ഔറത്ത് അല്ലാത്ത ഭാഗം നോക്കൽ അനുവദനീയവും സുന്നത്തുമാണ്.'
  },
  {
    tier: 3,
    q: 'ഭാര്യയുടെയോ ഭർത്താവിന്റെയോ മരണത്തിന് ശേഷം ജീവിച്ചിരിക്കുന്ന പങ്കാളിക്ക് മരിച്ച പങ്കാളിയുടെ ശരീരം കാണാനും സ്പർശിക്കാനുമുള്ള വിധി എന്ത്?',
    opts: [
      { t: 'ഭാര്യയ്ക്കും ഭർത്താവിനും ഒരുപോലെ ഹറാമാണ്', ok: false },
      { t: 'ഔറത്ത് ഒഴികെയുള്ള ഭാഗങ്ങൾ കാണാനും വികാരമില്ലാതെ സ്പർശിക്കാനും അനുവാദമുണ്ട്', ok: true },
      { t: 'ഭാര്യയ്ക്ക് മാത്രമേ അനുവാദമുള്ളൂ', ok: false },
      { t: 'ഒരിക്കലും പാടില്ല', ok: false }
    ],
    exp: 'മരണശേഷം ഔറത്ത് ഒഴികെയുള്ള ഭാഗങ്ങൾ കാണലും വികാരമില്ലാതെ സ്പർശിക്കലും പങ്കാളികൾക്ക് അനുവദനീയമാണ്.'
  },
  {
    tier: 3,
    q: 'വിവാഹക്കരാറിൽ (നികാഹ്) ഈജാബും ഖബൂലും ഒരാൾ തന്നെ രണ്ട് ഭാഗത്തിന് വേണ്ടിയും നിർവ്വഹിക്കാൻ ആർക്കാണ് അനുവാദമുള്ളത്?',
    opts: [
      { t: 'അമ്മാവൻ', ok: false },
      { t: 'സഹോദരൻ', ok: false },
      { t: 'പിതാമഹന് (മകന്റെ മകളെ മകന്റെ പ്രായപൂർത്തിയാകാത്ത മകന് വിവാഹം ചെയ്തു കൊടുക്കുമ്പോൾ)', ok: true },
      { t: 'ഖാളിക്ക്', ok: false }
    ],
    exp: 'സ്വന്തം പേരക്കുട്ടികളെ തമ്മിൽ വിവാഹം ചെയ്തു കൊടുക്കുമ്പോൾ പിതാമഹന് (വല്യുപ്പയ്ക്ക്) ഇരുപക്ഷത്തിന്റെയും വലിയ്യായി നിന്ന് ഈജാബും ഖബൂലും പറയാം.'
  },
  {
    tier: 3,
    q: 'ഒരു ഭർത്താവ് ഭാര്യയുമായി നാല് മാസത്തിൽ കൂടുതൽ കാലം ബന്ധപ്പെടില്ലെന്ന് സത്യം ചെയ്താൽ (ഈലാഅ്) നാല് മാസം കഴിഞ്ഞാൽ ഭാര്യക്ക് എന്ത് അവകാശമാണുള്ളത്?',
    opts: [
      { t: 'ഒരു അവകാശവുമില്ല', ok: false },
      { t: 'സത്യം ലംഘിച്ച് ബന്ധപ്പെടാനോ അല്ലെങ്കിൽ ത്വലാഖ് നൽകാനോ ആവശ്യപ്പെടാം; വിസമ്മതിച്ചാൽ ഖാളിക്ക് ത്വലാഖ് ചൊല്ലിക്കൊടുക്കാം', ok: true },
      { t: 'ഉടനെ വേറെ വിവാഹം കഴിക്കാം', ok: false },
      { t: 'ഭർത്താവിന്റെ സ്വത്ത് മുഴുവൻ എടുക്കാം', ok: false }
    ],
    exp: 'നാല് മാസം കഴിഞ്ഞാൽ ബന്ധപ്പെടാനോ ത്വലാഖ് നൽകാനോ ഭാര്യക്ക് ആവശ്യപ്പെടാം; ഭർത്താവ് വിസമ്മതിച്ചാൽ ഖാളി ത്വലാഖ് ചൊല്ലിക്കൊടുക്കും.'
  },
  {
    tier: 3,
    q: 'തിരിച്ചെടുക്കാവുന്ന ത്വലാഖിന്റെ (റജ്ഇയ്യ്) ഇദ്ദയിലിരിക്കുന്ന സ്ത്രീയെ ഭർത്താവ് മധ്യേ തിരിച്ചെടുക്കുകയും പിന്നീട് വീണ്ടും ത്വലാഖ് ചൊല്ലുകയും ചെയ്താൽ ഇദ്ദയുടെ കാര്യത്തിൽ എന്ത് ചെയ്യണം?',
    opts: [
      { t: 'നേരത്തെ കഴിഞ്ഞുപോയ ഇദ്ദയുടെ ദിവസങ്ങൾ കൂടി കണക്കിലെടുക്കാം (ബാക്കി പൂർത്തിയാക്കിയാൽ മതി)', ok: true },
      { t: 'ആദ്യം മുതൽ പുതിയ ഇദ്ദ ആരംഭിക്കണം', ok: false },
      { t: 'ഇദ്ദ വേണ്ടതില്ല', ok: false },
      { t: 'ഒരു മാസം മാത്രം മതി', ok: false }
    ],
    exp: 'മുമ്പ് കഴിഞ്ഞുപോയ ഇദ്ദയുടെ ബാക്കി തുടർന്ന് പൂർത്തിയാക്കിയാൽ മതിയാകും, ആദ്യം മുതൽ തുടങ്ങേണ്ടതില്ല.'
  },
  {
    tier: 1,
    q: 'കുട്ടികൾക്ക് വിവേകബുദ്ധി (തമ്യീസ്) എത്തുമ്പോൾ മാതാപിതാക്കൾ ആദ്യമായി പഠിപ്പിക്കേണ്ട നിർബന്ധമായ അറിവുകളിൽ പെടുന്നത് എന്ത്?',
    opts: [
      { t: 'കച്ചവട നിയമങ്ങൾ മാത്രം', ok: false },
      { t: 'നമ്മുടെ പ്രവാചകൻ മുഹമ്മദ് നബി(ﷺ) മക്കയിൽ ജനിച്ചു, അവിടെ നിയോഗിക്കപ്പെട്ടു, മദീനയിൽ മറമാടപ്പെട്ടു എന്നത്', ok: true },
      { t: 'ഹജ്ജിന്റെ കർമ്മങ്ങൾ മാത്രം', ok: false },
      { t: 'ഗണിതശാസ്ത്രം', ok: false }
    ],
    exp: 'കുട്ടികൾക്ക് നമസ്കാരം കൽപ്പിക്കുന്നതിന് മുമ്പ് തന്നെ നബി(ﷺ) മക്കയിൽ ജനിച്ചു, നിയോഗിക്കപ്പെട്ടു, മദീനയിൽ വഫാത്തായി മറമാടപ്പെട്ടു എന്നത് പഠിപ്പിക്കൽ നിർബന്ധമാണ്.'
  },
  // ---------- Level 1 (<9) Syllabus Expansion (82 New Questions → 100 Total) ----------
  // syl_01: ഇസ്ലാമിക വിധികൾ (1–14)
  {
    tier: 1,
    q: 'ഇസ്ലാമിക വിധികൾ (അൽ-അഹ്കാമുശ്ശർഇയ്യ) പ്രധാനമായും എത്രയാണ്?',
    opts: [{ t: '3', ok: false }, { t: '4', ok: false }, { t: '5', ok: true }, { t: '6', ok: false }],
    exp: 'ഫർള് (വാജിബ്), സുന്നത്ത് (മൻദൂബ്), ഹറാം, മക്റൂഹ്, മുബാഹ് എന്നിങ്ങനെ 5 പ്രധാന മതവിധികളാണ് ഉള്ളത്.'
  },
  {
    tier: 1,
    q: 'ചെയ്താൽ പ്രതിഫലം ലഭിക്കുകയും ഉപേക്ഷിച്ചാൽ ശിക്ഷ ലഭിക്കുകയും ചെയ്യുന്ന കർമ്മത്തിന്റെ പേരെന്ത്?',
    opts: [{ t: 'സുന്നത്ത്', ok: false }, { t: 'ഫർള് / വാജിബ്', ok: true }, { t: 'മക്റൂഹ്', ok: false }, { t: 'മുബാഹ്', ok: false }],
    exp: 'നിർബന്ധമായ കർമ്മമാണ് ഫർള് (വാജിബ്). അഞ്ചു നേരത്തെ നിസ്കാരം ഉദാഹരണമാണ്.'
  },
  {
    tier: 1,
    q: 'ഓരോ വ്യക്തിക്കും സ്വന്തമായി നിർബന്ധമായ കർമ്മത്തിന് എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'ഫർളു കിഫായ', ok: false }, { t: 'ഫർളു ഐൻ', ok: true }, { t: 'സുന്നത്ത്', ok: false }, { t: 'മുബാഹ്', ok: false }],
    exp: 'ഓരോരുത്തരും നിർവ്വഹിക്കേണ്ട നിർബന്ധ കർമ്മം ഫർളു ഐനാണ് (ഉദാ: അഞ്ചു നേരത്തെ നിസ്കാരം).'
  },
  {
    tier: 1,
    q: 'സമൂഹത്തിൽ ചിലർ നിർവ്വഹിച്ചാൽ എല്ലാവരുടെയും ബാധ്യത ഒഴിവായിപ്പോകുന്ന നിർബന്ധ കർമ്മമേത്?',
    opts: [{ t: 'ഫർളു കിഫായ', ok: true }, { t: 'ഫർളു ഐൻ', ok: false }, { t: 'മുബാഹ്', ok: false }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'മയ്യിത്ത് നിസ്കാരം പോലെ ചിലർ ചെയ്താൽ മതിയാകുന്ന കർമ്മമാണ് ഫർളു കിഫായ.'
  },
  {
    tier: 1,
    q: 'താഴെ പറയുന്നവയിൽ ഫർളു കിഫായയ്ക്ക് ഉദാഹരണം ഏത്?',
    opts: [{ t: 'റമളാൻ നോമ്പ്', ok: false }, { t: 'സുബ്ഹ് നിസ്കാരം', ok: false }, { t: 'മയ്യിത്ത് നിസ്കാരം', ok: true }, { t: 'ളുഹ്ർ നിസ്കാരം', ok: false }],
    exp: 'മയ്യിത്ത് നിസ്കാരം ഫർളു കിഫായയാണ്; ചിലർ നിർവ്വഹിച്ചാൽ മറ്റുള്ളവരുടെ ബാധ്യത ഒഴിവാകും.'
  },
  {
    tier: 1,
    q: 'ചെയ്താൽ പ്രതിഫലം ലഭിക്കുകയും ഉപേക്ഷിച്ചാൽ ശിക്ഷയില്ലാതിരിക്കുകയും ചെയ്യുന്ന കർമ്മമേത്?',
    opts: [{ t: 'ഹറാം', ok: false }, { t: 'ഫർള്', ok: false }, { t: 'സുന്നത്ത് (മൻദൂബ്)', ok: true }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'വിത്ർ, ളുഹാ, തഹിയ്യത്ത് നിസ്കാരങ്ങൾ പോലുള്ളവ സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'താഴെ പറയുന്നവയിൽ സുന്നത്ത് നിസ്കാരത്തിന് ഉദാഹരണം ഏത്?',
    opts: [{ t: 'ളുഹ്ർ നിസ്കാരം', ok: false }, { t: 'അസ്വർ നിസ്കാരം', ok: false }, { t: 'ളുഹാ നിസ്കാരം', ok: true }, { t: 'മഗ്രിബ് നിസ്കാരം', ok: false }],
    exp: 'ളുഹാ, വിത്ർ, തഹിയ്യത്ത് എന്നിവ സുന്നത്ത് നിസ്കാരങ്ങളാണ്.'
  },
  {
    tier: 1,
    q: 'ഉപേക്ഷിച്ചാൽ പ്രതിഫലവും ചെയ്താൽ ശിക്ഷയും ലഭിക്കുന്ന കാര്യത്തിന്റെ പേരെന്ത്?',
    opts: [{ t: 'മുബാഹ്', ok: false }, { t: 'ഹറാം (നിഷിദ്ധം)', ok: true }, { t: 'മക്റൂഹ്', ok: false }, { t: 'സുന്നത്ത്', ok: false }],
    exp: 'മാതാപിതാക്കളെ ധിക്കരിക്കൽ, കളവ് പറയൽ തുടങ്ങിയവ ഹറാമാണ്.'
  },
  {
    tier: 1,
    q: 'മാതാപിതാക്കളെ ധിക്കരിക്കുന്നതിന്റെ മതവിധി എന്താണ്?',
    opts: [{ t: 'മുബാഹ്', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'ഹറാം', ok: true }, { t: 'സുന്നത്ത്', ok: false }],
    exp: 'മാതാപിതാക്കളെ ധിക്കരിക്കുന്നത് വലിയ പാപവും ഹറാമുമാണ്.'
  },
  {
    tier: 1,
    q: 'ഉപേക്ഷിച്ചാൽ പ്രതിഫലവും ചെയ്താൽ ശിക്ഷയില്ലാത്തതുമായ അനിഷ്ടകരമായ കാര്യമേത്?',
    opts: [{ t: 'മക്റൂഹ് (കറാഹത്ത്)', ok: true }, { t: 'ഫർള്', ok: false }, { t: 'ഹറാം', ok: false }, { t: 'മുബാഹ്', ok: false }],
    exp: 'മക്റൂഹ് എന്നാൽ അനിഷ്ടകരമായ കാര്യം; അത് ഒഴിവാക്കിയാൽ പ്രതിഫലം ലഭിക്കും.'
  },
  {
    tier: 1,
    q: 'പള്ളിയിൽ കയറിയാൽ തഹിയ്യത്ത് നിസ്കരിക്കാതെ ഉടൻ ഇരിക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'ഫർള്', ok: false }, { t: 'മക്റൂഹ് (കറാഹത്ത്)', ok: true }, { t: 'സുന്നത്ത്', ok: false }, { t: 'മുബാഹ്', ok: false }],
    exp: 'പള്ളിയിൽ പ്രവേശിച്ചാൽ തഹിയ്യത്ത് നിസ്കരിക്കാതെ ഇരിക്കുന്നത് മക്റൂഹാണ്.'
  },
  {
    tier: 1,
    q: 'ചെയ്യുന്നതിനോ ഉപേക്ഷിക്കുന്നതിനോ പ്രത്യേക പ്രതിഫലമോ ശിക്ഷയോ ഇല്ലാത്ത അനുവദനീയ കാര്യമേത്?',
    opts: [{ t: 'മുബാഹ് / ഹലാൽ', ok: true }, { t: 'സുന്നത്ത്', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'ഹറാം', ok: false }],
    exp: 'പാൽ കുടിക്കൽ പോലെ അനുവദനീയമായ സാധാരണ കാര്യങ്ങളാണ് മുബാഹ്.'
  },
  {
    tier: 1,
    q: 'അനുവദനീയമായ ഭക്ഷണം കഴിക്കലും പാൽ കുടിക്കലും ഏത് മതവിധിയിൽ ഉൾപ്പെടുന്നു?',
    opts: [{ t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'മുബാഹ് (ഹലാൽ)', ok: true }, { t: 'ഫർളു കിഫായ', ok: false }],
    exp: 'നല്ലതും അനുവദനീയവുമായ ഭക്ഷണപാനീയങ്ങൾ കഴിക്കുന്നത് മുബാഹ് (ഹലാൽ) ആണ്.'
  },
  {
    tier: 1,
    q: 'റമളാൻ മാസത്തിലെ നോമ്പിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'സുന്നത്ത്', ok: false }, { t: 'ഫർളു ഐൻ', ok: true }, { t: 'മുബാഹ്', ok: false }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'അർഹരായ ഓരോ മുസ്‌ലിമിനും റമളാൻ നോമ്പ് ഫർളു ഐൻ (വ്യക്തിപരമായി നിർബന്ധം) ആണ്.'
  },
  // syl_02: ശുദ്ധീകരണവും വെള്ളവും (15–30)
  {
    tier: 1,
    q: 'ചെറിയ അശുദ്ധിക്ക് അറബിയിൽ എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'ഹദസ് അസ്‌ഗർ', ok: true }, { t: 'ഹദസ് അക്‌ബർ', ok: false }, { t: 'തയമ്മും', ok: false }, { t: 'തർത്തീബ്', ok: false }],
    exp: 'വുളൂഅ് കൊണ്ട് നീങ്ങുന്ന ചെറിയ അശുദ്ധിയാണ് ഹദസ് അസ്‌ഗർ.'
  },
  {
    tier: 1,
    q: 'ചെറിയ അശുദ്ധി (ഹദസ് അസ്‌ഗർ) എന്ത് ചെയ്താലാണ് നീങ്ങുക?',
    opts: [{ t: 'വുളൂഅ് ചെയ്താൽ', ok: true }, { t: 'കൈ കഴുകിയാൽ മാത്രം', ok: false }, { t: 'മുഖം തുടച്ചാൽ', ok: false }, { t: 'ഭക്ഷണം കഴിച്ചാൽ', ok: false }],
    exp: 'വുളൂഅ് നിർവ്വഹിച്ചാലാണ് ചെറിയ അശുദ്ധി നീങ്ങുന്നത്.'
  },
  {
    tier: 1,
    q: 'വലിയ അശുദ്ധിക്ക് (ഹദസ് അക്‌ബർ) എന്താണ് പരിഹാരം?',
    opts: [{ t: 'വായ കഴുകൽ മാത്രം', ok: false }, { t: 'നിർബന്ധ കുളി (ഗുസ്‌ല്)', ok: true }, { t: 'കാൽ കഴുകൽ മാത്രം', ok: false }, { t: 'മുടി ചീകൽ', ok: false }],
    exp: 'വലിയ അശുദ്ധി (ഹദസ് അക്‌ബർ) നീങ്ങാൻ നിർബന്ധ കുളി (ഗുസ്‌ല്) വേണം.'
  },
  {
    tier: 1,
    q: 'സ്വയം ശുദ്ധിയുള്ളതും മറ്റുള്ളവയെ ശുദ്ധിയാക്കാൻ കഴിയുന്നതുമായ വെള്ളത്തിന് എന്ത് പറയുന്നു?',
    opts: [{ t: 'മുതനജ്ജിസ്', ok: false }, { t: 'മുസ്തഅ്മൽ', ok: false }, { t: 'മുത്ലഖായ വെള്ളം (ത്വഹൂർ)', ok: true }, { t: 'പനിനീർ', ok: false }],
    exp: 'മഴ, കടൽ, പുഴ, കിണർ വെള്ളം പോലുള്ള ശുദ്ധജലമാണ് മുത്ലഖായ വെള്ളം (ത്വഹൂർ).'
  },
  {
    tier: 1,
    q: 'താഴെ പറയുന്നവയിൽ ശുദ്ധജലത്തിൽ (ത്വഹൂർ) ഉൾപ്പെടാത്തത് ഏത്?',
    opts: [{ t: 'മഴവെള്ളം', ok: false }, { t: 'കിണർവെള്ളം', ok: false }, { t: 'നദീജലം', ok: false }, { t: 'പനിനീർ (റോസ് വാട്ടർ)', ok: true }],
    exp: 'പനിനീർ പോലെ പേരിൽ മാറ്റം വന്ന ദ്രാവകങ്ങൾ കൊണ്ട് വുളൂഅ് ശരിയാകില്ല.'
  },
  {
    tier: 1,
    q: 'കടൽവെള്ളം കൊണ്ട് വുളൂഅ് എടുക്കാൻ പറ്റുമോ?',
    opts: [{ t: 'അതെ, കടൽവെള്ളം ശുദ്ധജലമാണ്', ok: true }, { t: 'ഇല്ല, ഉപ്പുള്ളതിനാൽ പറ്റില്ല', ok: false }, { t: 'തിളപ്പിച്ചാൽ മാത്രം പറ്റും', ok: false }, { t: 'സുന്നത്തിന് മാത്രം പറ്റും', ok: false }],
    exp: 'കടൽവെള്ളം സ്വയം ശുദ്ധിയുള്ളതും വുളൂഇനും കുളിക്കും പറ്റുന്നതുമാണ്.'
  },
  {
    tier: 1,
    q: 'മഷിയോ മാവോ കലർന്ന് വെള്ളം എന്ന പേര് തന്നെ നഷ്ടപ്പെട്ട വെള്ളം കൊണ്ട് വുളൂഅ് ചെയ്യാമോ?',
    opts: [{ t: 'അതെ, എപ്പോഴും ചെയ്യാം', ok: false }, { t: 'പാടില്ല', ok: true }, { t: 'രാത്രിയിൽ മാത്രം ചെയ്യാം', ok: false }, { t: 'മൂന്ന് തവണ കഴുകിയാൽ മതി', ok: false }],
    exp: 'മറ്റു വസ്തുക്കൾ കലർന്ന് ശുദ്ധജലം എന്ന പേര് നഷ്ടപ്പെട്ടാൽ വുളൂഇന് പറ്റില്ല.'
  },
  {
    tier: 1,
    q: 'ഒരു ഫർളായ വുളൂഇന് ഒരിക്കൽ ഉപയോഗിച്ച, കുറഞ്ഞ വെള്ളത്തിന് (മുസ്തഅ്മൽ) എന്ത് വിധിയാണുള്ളത്?',
    opts: [{ t: 'നജസാണ്', ok: false }, { t: 'സ്വയം ശുദ്ധമാണ്, പക്ഷേ വീണ്ടും വുളൂഇന് പറ്റില്ല', ok: true }, { t: 'വീണ്ടും വുളൂഇന് പറ്റും', ok: false }, { t: 'കുടിച്ചാൽ ഹറാമാണ്', ok: false }],
    exp: 'മുസ്തഅ്മലായ വെള്ളം ശുദ്ധമാണ്; എന്നാൽ അത് കൊണ്ട് മറ്റൊരു വുളൂഅ് എടുക്കാൻ പറ്റില്ല.'
  },
  {
    tier: 1,
    q: 'നായയുടെയോ പന്നിയുടെയോ നജസിന് എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'മുതവസ്സിത', ok: false }, { t: 'മുഗല്ലള (കഠിന നജസ്)', ok: true }, { t: 'ഹദസ് അസ്‌ഗർ', ok: false }, { t: 'ത്വഹൂർ', ok: false }],
    exp: 'നായയും പന്നിയും കഠിന നജസാണ് (മുഗല്ലള). 7 തവണ കഴുകണം, അതിൽ ഒന്ന് മണ്ണ് കലർത്തി.'
  },
  {
    tier: 1,
    q: 'നായ നക്കിയ പാത്രം ശുദ്ധിയാക്കാൻ എത്ര തവണ കഴുകണം?',
    opts: [{ t: '3 തവണ', ok: false }, { t: '5 തവണ', ok: false }, { t: '7 തവണ (ഒന്ന് ശുദ്ധമായ മണ്ണ് കലർത്തി)', ok: true }, { t: '1 തവണ മാത്രം', ok: false }],
    exp: 'നായ/പന്നി നജസ് (മുഗല്ലള) ഏഴ് തവണ കഴുകണം; അതിൽ ഒന്ന് ശുദ്ധമായ മണ്ണ് കലർത്തിയ വെള്ളമാകണം.'
  },
  {
    tier: 1,
    q: 'നായ നജസായ സ്ഥലം 7 തവണ കഴുകുമ്പോൾ അതിൽ ഒരു തവണ വെള്ളത്തിൽ എന്ത് കലർത്തണം?',
    opts: [{ t: 'സോപ്പ്', ok: false }, { t: 'പാൽ', ok: false }, { t: 'ശുദ്ധമായ മണ്ണ്', ok: true }, { t: 'ഉപ്പ്', ok: false }],
    exp: 'മുഗല്ലള നജസ് ശുദ്ധീകരിക്കാൻ ഏഴ് കഴുകലുകളിൽ ഒന്ന് ശുദ്ധമായ മണ്ണ് കലർത്തിയ വെള്ളമാകണം.'
  },
  {
    tier: 1,
    q: 'സാധാരണ നജസിന് അറബിയിൽ എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'മുതവസ്സിത', ok: true }, { t: 'മുഗല്ലള', ok: false }, { t: 'ത്വഹൂർ', ok: false }, { t: 'മുസ്തഅ്മൽ', ok: false }],
    exp: 'നായയും പന്നിയും അല്ലാത്ത സാധാരണ നജസുകൾക്കാണ് മുതവസ്സിത എന്ന് പറയുന്നത്.'
  },
  {
    tier: 1,
    q: 'സാധാരണ നജസ് കഴുകിയ ശേഷം മൂന്നിൽ ഏതൊന്ന് നിർബന്ധമായും നീങ്ങിയിരിക്കണം?',
    opts: [{ t: 'രുചി', ok: true }, { t: 'കഴുകാൻ പ്രയാസമുള്ള മങ്ങിയ നിറം മാത്രം', ok: false }, { t: 'വെള്ളത്തിന്റെ തണുപ്പ്', ok: false }, { t: 'പാത്രത്തിന്റെ തിളക്കം', ok: false }],
    exp: 'നജസ് കഴുകിയാൽ നിറവും മണവും രുചിയും നീങ്ങണം. നീക്കാൻ പ്രയാസമായി മണമോ നിറമോ ഒന്നു മാത്രം ശേഷിച്ചാൽ കുഴപ്പമില്ല; എന്നാൽ രുചി നിർബന്ധമായും നീങ്ങണം.'
  },
  {
    tier: 1,
    q: 'നജസുള്ള സ്ഥലം കഴുകാൻ പ്രയാസമായി നിറമോ മണമോ ഒന്ന് മാത്രം ബാക്കിയായാൽ ശുദ്ധിയാകുമോ?',
    opts: [{ t: 'ഇല്ല, ഒരിക്കലും ശുദ്ധിയാകില്ല', ok: false }, { t: 'അതെ, രുചി നീങ്ങിയിട്ടുണ്ടെങ്കിൽ ശുദ്ധിയാകും', ok: true }, { t: '7 തവണ മണ്ണ് കൊണ്ട് കഴുകണം', ok: false }, { t: 'വസ്ത്രം കത്തിക്കണം', ok: false }],
    exp: 'നീക്കാൻ പ്രയാസമായി നിറമോ മണമോ ഒന്ന് മാത്രം ശേഷിച്ചാൽ വിരോധമില്ല; രണ്ടും ഒരുമിച്ച് ശേഷിച്ചാൽ ശുദ്ധിയാകില്ല.'
  },
  {
    tier: 1,
    q: 'ഉറങ്ങി എണീറ്റ ഉടനെ കൈ ശുദ്ധമാണെന്ന് ഉറപ്പില്ലെങ്കിൽ വെള്ളപ്പാത്രത്തിൽ കൈ ഇടുന്നതിന് മുമ്പ് എന്ത് ചെയ്യണം?',
    opts: [{ t: 'നേരെ മുഖം കഴുകാം', ok: false }, { t: 'ആദ്യം കൈ മൂന്ന് തവണ കഴുകുക', ok: true }, { t: 'തുടച്ചാൽ മതി', ok: false }, { t: 'ഒന്നും ചെയ്യേണ്ടതില്ല', ok: false }],
    exp: 'ഉറങ്ങി എണീറ്റാൽ കൈ മൂന്ന് തവണ കഴുകാതെ ചെറിയ വെള്ളപ്പാത്രത്തിൽ മുക്കുന്നത് കറാഹത്താണ്.'
  },
  {
    tier: 1,
    q: 'ഓറഞ്ച് ജ്യൂസോ ചായയോ കൊണ്ട് വുളൂഅ് എടുക്കാൻ പറ്റുമോ?',
    opts: [{ t: 'അതെ, രുചിയുള്ളതിനാൽ പറ്റും', ok: false }, { t: 'പാടില്ല, ശുദ്ധജലം കൊണ്ട് മാത്രമേ പറ്റൂ', ok: true }, { t: 'ചൂടില്ലെങ്കിൽ പറ്റും', ok: false }, { t: 'സുന്നത്തിന് പറ്റും', ok: false }],
    exp: 'ചായ, പാൽ, ജ്യൂസ് എന്നിവ ശുദ്ധജലമല്ല; ഇവകൊണ്ട് വുളൂഅ് ശരിയാകില്ല.'
  },
  // syl_03: വുളൂഅ് (31–42)
  {
    tier: 1,
    q: 'വുളൂഇലെ ആദ്യത്തെ ഫർള് ഏതാണ്?',
    opts: [{ t: 'കാൽ കഴുകൽ', ok: false }, { t: 'നിയ്യത്ത് (മുഖം കഴുകുന്നതിനൊപ്പം കരുതുക)', ok: true }, { t: 'തല തടവൽ', ok: false }, { t: 'കൈ കഴുകൽ', ok: false }],
    exp: 'മുഖം കഴുകുന്നതിനോടൊപ്പം മനസ്സിൽ നിയ്യത്ത് വെക്കലാണ് വുളൂഇന്റെ ആദ്യത്തെ ഫർള്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ നിയ്യത്ത് എപ്പോഴാണ് വെക്കേണ്ടത്?',
    opts: [{ t: 'മുഖം കഴുകിത്തുടങ്ങുന്നതിനോടൊപ്പം', ok: true }, { t: 'കാൽ കഴുകിയ ശേഷം', ok: false }, { t: 'നിസ്കാരം കഴിഞ്ഞ ശേഷം', ok: false }, { t: 'വുളൂഅ് തുടങ്ങാൻ പോകുന്ന തലേദിവസം', ok: false }],
    exp: 'മുഖത്തിന്റെ ആദ്യ ഭാഗത്ത് വെള്ളമെത്തിക്കുന്നതിനോടൊപ്പം മനസ്സിൽ നിയ്യത്ത് കരുതണം.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ മുഖത്തിന്റെ നീളം എവിടെ മുതൽ എവിടെ വരെയാണ്?',
    opts: [{ t: 'പുരികം മുതൽ മൂക്ക് വരെ', ok: false }, { t: 'തലമുടി മുളക്കുന്ന സ്ഥലം മുതൽ താടിയെല്ലിന്റെ അറ്റം വരെ', ok: true }, { t: 'നെറ്റി മുതൽ നെഞ്ച് വരെ', ok: false }, { t: 'ചെവി മുതൽ തോൾ വരെ', ok: false }],
    exp: 'സാധാരണ തലമുടി മുളക്കുന്നിടം മുതൽ താടിയെല്ലിന്റെ കീഴറ്റം വരെയാണ് മുഖത്തിന്റെ നീളം.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ മുഖത്തിന്റെ വീതി എവിടെ മുതൽ എവിടെ വരെയാണ്?',
    opts: [{ t: 'ഒരു കണ്ണ് മുതൽ മറ്റേ കണ്ണ് വരെ', ok: false }, { t: 'ഒരു ചെവി മുതൽ മറ്റേ ചെവി വരെ', ok: true }, { t: 'ഒരു തോൾ മുതൽ മറ്റേ തോൾ വരെ', ok: false }, { t: 'ചുണ്ടുകളുടെ ഇരുവശം', ok: false }],
    exp: 'ഒരു ചെവി മുതൽ മറ്റേ ചെവി വരെയാണ് വുളൂഇൽ കഴുകേണ്ട മുഖത്തിന്റെ വീതി.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ ഇരുകൈകളും എവിടം വരെ കഴുകൽ ഫർളാണ്?',
    opts: [{ t: 'മണികെട്ട് വരെ മാത്രം', ok: false }, { t: 'കൈമുട്ടുകൾ ഉൾപ്പെടെ', ok: true }, { t: 'വിരലുകൾ മാത്രം', ok: false }, { t: 'തോൾ വരെ', ok: false }],
    exp: 'വിരൽത്തുമ്പുകൾ മുതൽ കൈമുട്ടുകൾ ഉൾപ്പെടെ കഴുകൽ വുളൂഇലെ ഫർളാണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ തല എങ്ങനെയാണ് ശുദ്ധിയാക്കേണ്ടത്?',
    opts: [{ t: 'തലയുടെ അല്പഭാഗമെങ്കിലും നനഞ്ഞ കൈകൊണ്ട് തടവുക', ok: true }, { t: 'തല മുഴുവൻ സോപ്പിട്ട് കഴുകുക', ok: false }, { t: 'ഉണങ്ങിയ തുണി കൊണ്ട് തുടയ്ക്കുക', ok: false }, { t: 'ഒന്നും ചെയ്യേണ്ടതില്ല', ok: false }],
    exp: 'തലയുടെ അല്പഭാഗമെങ്കിലും നനഞ്ഞ കൈകൊണ്ട് തടവലാണ് (മസ്ഹ്) വുളൂഇലെ ഫർള്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ ഇരുകാലുകളും എവിടം വരെ കഴുകൽ ഫർളാണ്?',
    opts: [{ t: 'കാൽവിരലുകൾ മാത്രം', ok: false }, { t: 'ഞെരിയാണി (കണങ്കാൽ) ഉൾപ്പെടെ', ok: true }, { t: 'കാൽമുട്ട് വരെ നിർബന്ധം', ok: false }, { t: 'കാൽവെള്ള മാത്രം', ok: false }],
    exp: 'ഇരുകാലുകളും ഞെരിയാണി (കണങ്കാൽ) ഉൾപ്പെടെ കഴുകൽ ഫർളാണ്.'
  },
  {
    tier: 1,
    q: "വുളൂഇലെ ഫർളുകളിൽ 'തർത്തീബ്' എന്നതിന്റെ അർത്ഥമെന്താണ്?",
    opts: [{ t: 'വെള്ളം കുടിക്കൽ', ok: false }, { t: 'പറഞ്ഞ ക്രമം പാലിക്കൽ', ok: true }, { t: 'വേഗത്തിൽ കഴുകൽ', ok: false }, { t: 'സംസാരിക്കൽ', ok: false }],
    exp: 'നിയ്യത്ത്, മുഖം, കൈകൾ, തല, കാലുകൾ എന്ന ക്രമം പാലിക്കലാണ് തർത്തീബ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ ഓരോ അവയവവും കുറഞ്ഞത് എത്ര തവണ കഴുകിയാൽ ഫർള് വീടും?',
    opts: [{ t: '1 തവണ', ok: true }, { t: '3 തവണ', ok: false }, { t: '5 തവണ', ok: false }, { t: '7 തവണ', ok: false }],
    exp: 'ഒരു തവണ കഴുകൽ ഫർളും, മൂന്ന് തവണ കഴുകൽ സുന്നത്തുമാണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ ഓരോ അവയവവും മൂന്ന് തവണ വീതം കഴുകുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'ഫർള്', ok: false }, { t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'മൂന്ന് തവണ വീതം കഴുകൽ സുന്നത്താണ്; മൂന്നിൽ കൂടുതൽ കഴുകൽ ഒഴിവാക്കണം.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് എടുക്കുമ്പോൾ ഏത് ഭാഗത്തു നിന്നാണ് തുടങ്ങേണ്ടത് (സുന്നത്ത്)?',
    opts: [{ t: 'ഇടത് ഭാഗം', ok: false }, { t: 'വലത് ഭാഗം', ok: true }, { t: 'പിൻഭാഗം', ok: false }, { t: 'ഏത് ഭാഗമായാലും മാറ്റമില്ല', ok: false }],
    exp: 'കൈകാലുകൾ കഴുകുമ്പോൾ വലത് ഭാഗം മുന്തിക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് തുടങ്ങുമ്പോൾ ഏത് ദിക്റാണ് ചൊല്ലൽ സുന്നത്ത്?',
    opts: [{ t: 'ബിസ്മില്ലാഹി റഹ്മാനിർറഹീം', ok: true }, { t: 'യർഹമുകല്ലാഹ്', ok: false }, { t: 'ഗുഫ്റാനക', ok: false }, { t: 'ഇന്നാ ലില്ലാഹി', ok: false }],
    exp: "വുളൂഅ് തുടങ്ങുമ്പോൾ 'ബിസ്മില്ലാഹ്' ചൊല്ലുന്നത് പ്രധാന സുന്നത്താണ്."
  },
  // syl_03 continued + syl_04 + basic manners (43–82)
  {
    tier: 1,
    q: 'വുളൂഇൽ ചെവികൾ തടവുന്നതിന്റെ (മസ്ഹ്) വിധി എന്താണ്?',
    opts: [{ t: 'ഫർള്', ok: false }, { t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'തല തടവിയ ശേഷം ചെവികളുടെ അകവും പുറവും തടവുന്നത് സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇന് മുമ്പ് പല്ല് വൃത്തിയാക്കുന്നതിന് (മിസ്‌വാക്ക്) എന്ത് വിധിയാണുള്ളത്?',
    opts: [{ t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'ഫർള്', ok: false }],
    exp: 'വുളൂഇനും നിസ്കാരത്തിനും മുമ്പ് മിസ്‌വാക്ക് ചെയ്യുന്നത് പ്രധാന സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് കഴിഞ്ഞാൽ എത്ര റക്അത്ത് സുന്നത്ത് നിസ്കരിക്കുന്നത് നല്ലതാണ് (ശുക്റുൽ വുളൂഅ്)?',
    opts: [{ t: '2 റക്അത്ത്', ok: true }, { t: '5 റക്അത്ത്', ok: false }, { t: '7 റക്അത്ത്', ok: false }, { t: '1 റക്അത്ത്', ok: false }],
    exp: 'വുളൂഅ് കഴിഞ്ഞ ഉടൻ രണ്ട് റക്അത്ത് സുന്നത്ത് (ശുക്റുൽ വുളൂഅ്) നിസ്കരിക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇല്ലാത്തപ്പോൾ താഴെ പറയുന്നവയിൽ ഏതാണ് ചെയ്യാൻ പാടില്ലാത്തത്?',
    opts: [{ t: 'ഭക്ഷണം കഴിക്കൽ', ok: false }, { t: 'നിസ്കാരം (ഫർളും സുന്നത്തും)', ok: true }, { t: 'പഠനം നടത്തൽ', ok: false }, { t: 'വെള്ളം കുടിക്കൽ', ok: false }],
    exp: 'വുളൂഇല്ലാതെ നിസ്കാരം, ത്വവാഫ്, മുസ്ഹഫ് തൊടൽ തുടങ്ങിയ 6 കാര്യങ്ങൾ നിഷിദ്ധമാണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇല്ലാത്തപ്പോൾ കഅ്ബക്ക് ചുറ്റും ത്വവാഫ് ചെയ്യാമോ?',
    opts: [{ t: 'അതെ, ചെയ്യാം', ok: false }, { t: 'പാടില്ല, വുളൂഅ് നിർബന്ധമാണ്', ok: true }, { t: 'നടക്കുമ്പോൾ മാത്രം ചെയ്യാം', ok: false }, { t: 'രാത്രി മാത്രം ചെയ്യാം', ok: false }],
    exp: 'ത്വവാഫ് ചെയ്യുന്നതിന് വുളൂഅ് ഉണ്ടായിരിക്കൽ നിർബന്ധമാണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇല്ലാതെ ഖുർആൻ (മുസ്ഹഫ്) തൊടാമോ?',
    opts: [{ t: 'പാടില്ല (പഠിക്കുന്ന കുട്ടിക്ക് മാത്രം ഇളവുണ്ട്)', ok: true }, { t: 'എല്ലാവർക്കും എപ്പോഴും തൊടാം', ok: false }, { t: 'പള്ളിയിൽ വെച്ച് മാത്രം തൊടാം', ok: false }, { t: 'സുന്നത്താണ്', ok: false }],
    exp: 'വുളൂഇല്ലാതെ മുസ്ഹഫ് തൊടാനും ചുമക്കാനും പാടില്ല; വകതിരിവുള്ള കുട്ടിക്ക് പഠനാവശ്യത്തിന് ഇളവുണ്ട്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇന് മുമ്പ് കൈകഴുകാതെ വെള്ളപ്പാത്രത്തിൽ മുക്കരുത് എന്ന് പറയുന്നതെപ്പോൾ?',
    opts: [{ t: 'ഉറങ്ങി എണീറ്റ ഉടനെ കൈ ശുദ്ധിയെന്ന് ഉറപ്പില്ലെങ്കിൽ', ok: true }, { t: 'ഓരോ മണിക്കൂറിലും', ok: false }, { t: 'വായിൽ വെള്ളം കുടിച്ച ശേഷം', ok: false }, { t: 'സ്കൂളിൽ നിന്ന് വന്നാൽ', ok: false }],
    exp: 'ഉറങ്ങി എണീറ്റ് കൈ ശുദ്ധമാണെന്ന് ഉറപ്പില്ലെങ്കിൽ 3 തവണ കഴുകാതെ പാത്രത്തിൽ മുക്കരുത്.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് ചെയ്യുമ്പോൾ ഏത് ദിശയിലേക്കാണ് (ഖിബ്ല) തിരിഞ്ഞ് നിൽക്കേണ്ടത് (സുന്നത്ത്)?',
    opts: [{ t: 'കിഴക്കോട്ട്', ok: false }, { t: 'ഖിബ്ലയ്ക്ക് അഭിമുഖമായി', ok: true }, { t: 'തെക്കോട്ട്', ok: false }, { t: 'മുകളിലേക്ക് നോക്കി', ok: false }],
    exp: 'വുളൂഇന്റെ തുടക്കം മുതൽ അവസാനം വരെ ഖിബ്ലയ്ക്ക് നേരെ തിരിയൽ സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് എടുക്കുമ്പോൾ അനാവശ്യമായി സംസാരിക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'സുന്നത്ത്', ok: false }, { t: 'ഒഴിവാക്കേണ്ടത് (കറാഹത്ത്)', ok: true }, { t: 'ഫർള്', ok: false }, { t: 'ഏറ്റവും നല്ലത്', ok: false }],
    exp: 'വുളൂഇനിടയിൽ അനാവശ്യ സംസാരം ഒഴിവാക്കി ശ്രദ്ധയോടെ വുളൂഅ് എടുക്കണം.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് ചെയ്യുമ്പോൾ വെള്ളം അമിതമായി പാഴാക്കുന്നതിന് എന്ത് പറയുന്നു?',
    opts: [{ t: 'തർത്തീബ്', ok: false }, { t: 'ഇസ്റാഫ് (ദുർവ്യയം)', ok: true }, { t: 'ഖുശൂഅ്', ok: false }, { t: 'സുന്നത്ത്', ok: false }],
    exp: 'ആവശ്യത്തിലധികം വെള്ളം പാഴാക്കുന്നത് (ഇസ്റാഫ്) ഒഴിവാക്കേണ്ട കാര്യമാണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഅ് ചെയ്യുമ്പോൾ മുഖത്ത് വെള്ളം ശക്തിയായി അടിച്ചൊഴിക്കാമോ?',
    opts: [{ t: 'അതെ, സുന്നത്താണ്', ok: false }, { t: 'അരുത്, അത് ഒഴിവാക്കേണ്ട (കറാഹത്ത്) കാര്യമാണ്', ok: true }, { t: 'ഫർളാണ്', ok: false }, { t: 'രാവിലെ മാത്രം ചെയ്യണം', ok: false }],
    exp: 'വെള്ളം മുഖത്ത് സൗമ്യമായാണ് ഒഴിക്കേണ്ടത്; ശക്തിയായി അടിച്ചൊഴിക്കരുത്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ വിരലുകൾക്കിടയിൽ വിരലോടിച്ച് കഴുകുന്നതിന് അറബിയിൽ എന്ത് പറയുന്നു?',
    opts: [{ t: 'തഖ്‌ലീൽ', ok: true }, { t: 'ത്വവാഫ്', ok: false }, { t: 'ഖിയാം', ok: false }, { t: 'റുകൂഅ്', ok: false }],
    exp: 'കൈ-കാൽ വിരലുകൾക്കിടയിൽ വിരലോടിച്ച് വെള്ളമെത്തിക്കുന്നത് (തഖ്‌ലീൽ) സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇൽ കൈകാലുകൾ കഴുകുമ്പോൾ മുട്ടിനും കണങ്കാലിനും മുകളിലേക്ക് കയറ്റി കഴുകൽ എന്താണ്?',
    opts: [{ t: 'ഹറാം', ok: false }, { t: 'സുന്നത്ത് (തഹ്ജീൽ)', ok: true }, { t: 'മക്റൂഹ്', ok: false }, { t: 'നിഷിദ്ധം', ok: false }],
    exp: 'കൈകാലുകൾ മുട്ടിനും കണങ്കാലിനും അല്പം മുകളിലേക്ക് കയറ്റി കഴുകുന്നത് സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'വുളൂഇന് ശേഷം ബാക്കി വന്ന ശുദ്ധജലത്തിൽ നിന്ന് അല്പം കുടിക്കൽ എന്താണ്?',
    opts: [{ t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'ഫർള്', ok: false }, { t: 'മക്റൂഹ്', ok: false }],
    exp: 'ശുദ്ധമായ വുളൂഅ് വെള്ളത്തിൽ ബാക്കിയുള്ളതിൽ നിന്ന് അല്പം കുടിക്കുന്നത് സുന്നത്താണ്.'
  },
  // syl_04: നിസ്കാരം — അടിസ്ഥാന പാഠങ്ങൾ (57–70)
  {
    tier: 1,
    q: 'ളുഹ്ർ ഫർള് നിസ്കാരം എത്ര റക്അത്താണ്?',
    opts: [{ t: '2 റക്അത്ത്', ok: false }, { t: '3 റക്അത്ത്', ok: false }, { t: '4 റക്അത്ത്', ok: true }, { t: '5 റക്അത്ത്', ok: false }],
    exp: 'ളുഹ്ർ, അസ്വർ, ഇശാഅ് ഫർള് നിസ്കാരങ്ങൾ 4 റക്അത്ത് വീതമാണ്.'
  },
  {
    tier: 1,
    q: 'അസ്വർ ഫർള് നിസ്കാരം എത്ര റക്അത്താണ്?',
    opts: [{ t: '2 റക്അത്ത്', ok: false }, { t: '3 റക്അത്ത്', ok: false }, { t: '4 റക്അത്ത്', ok: true }, { t: '6 റക്അത്ത്', ok: false }],
    exp: 'അസ്വർ ഫർള് നിസ്കാരം 4 റക്അത്താണ്.'
  },
  {
    tier: 1,
    q: 'മഗ്രിബ് ഫർള് നിസ്കാരം എത്ര റക്അത്താണ്?',
    opts: [{ t: '2 റക്അത്ത്', ok: false }, { t: '3 റക്അത്ത്', ok: true }, { t: '4 റക്അത്ത്', ok: false }, { t: '5 റക്അത്ത്', ok: false }],
    exp: 'മഗ്രിബ് ഫർള് നിസ്കാരം 3 റക്അത്താണ്.'
  },
  {
    tier: 1,
    q: 'ഇശാഅ് ഫർള് നിസ്കാരം എത്ര റക്അത്താണ്?',
    opts: [{ t: '2 റക്അത്ത്', ok: false }, { t: '3 റക്അത്ത്', ok: false }, { t: '4 റക്അത്ത്', ok: true }, { t: '1 റക്അത്ത്', ok: false }],
    exp: 'ഇശാഅ് ഫർള് നിസ്കാരം 4 റക്അത്താണ്.'
  },
  {
    tier: 1,
    q: 'ഒരു ദിവസത്തിൽ ആകെ എത്ര ഫർള് നിസ്കാരങ്ങളാണ് ഉള്ളത്?',
    opts: [{ t: '3 നേരം', ok: false }, { t: '4 നേരം', ok: false }, { t: '5 നേരം', ok: true }, { t: '7 നേരം', ok: false }],
    exp: 'സുബ്ഹ്, ളുഹ്ർ, അസ്വർ, മഗ്രിബ്, ഇശാഅ് എന്നിങ്ങനെ 5 നേരത്തെ നിസ്കാരങ്ങൾ.'
  },
  {
    tier: 1,
    q: 'അഞ്ചു നേരത്തെ ഫർള് നിസ്കാരങ്ങളിലെ ആകെ റക്അത്തുകൾ എത്രയാണ്?',
    opts: [{ t: '15 റക്അത്ത്', ok: false }, { t: '17 റക്അത്ത്', ok: true }, { t: '20 റക്അത്ത്', ok: false }, { t: '12 റക്അത്ത്', ok: false }],
    exp: 'സുബ്ഹ് (2) + ളുഹ്ർ (4) + അസ്വർ (4) + മഗ്രിബ് (3) + ഇശാഅ് (4) = 17 റക്അത്ത്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ ഏത് ദിശയിലേക്കാണ് മുന്നിട്ട് നിൽക്കേണ്ടത്?',
    opts: [{ t: 'ഖിബ്ല (കഅ്ബയുടെ ദിശ)', ok: true }, { t: 'കിഴക്കോട്ട് മാത്രം', ok: false }, { t: 'വടക്കോട്ട്', ok: false }, { t: 'ഇഷ്ടമുള്ള ദിശ', ok: false }],
    exp: 'നിസ്കാരത്തിലെ പ്രധാന നിബന്ധനകളിൽ ഒന്നാണ് ഖിബ്ലയ്ക്ക് മുന്നിടൽ.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ ആൺകുട്ടികളുടെ ഔറത്ത് (മറയ്ക്കേണ്ട ഭാഗം) ഏതാണ്?',
    opts: [{ t: 'മുഖം മാത്രം', ok: false }, { t: 'പൊക്കിളിനും മുട്ടിനും ഇടയിലുള്ള ഭാഗം', ok: true }, { t: 'കൈപ്പത്തി മാത്രം', ok: false }, { t: 'കഴുത്ത് മാത്രം', ok: false }],
    exp: 'നിസ്കാരത്തിൽ ആണിന്റെ ഔറത്ത് പൊക്കിളിനും മുട്ടിനും ഇടയിലുള്ള ഭാഗമാണ്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ പെൺകുട്ടികളുടെ ഔറത്ത് ഏതാണ്?',
    opts: [{ t: 'മുഖവും മുൻകൈയും ഒഴികെ ശരീരം മുഴുവൻ', ok: true }, { t: 'മുട്ട് മുതൽ കാൽ വരെ മാത്രം', ok: false }, { t: 'തല മാത്രം', ok: false }, { t: 'തോൾ മുതൽ മുട്ട് വരെ', ok: false }],
    exp: 'സ്ത്രീകൾക്ക് നിസ്കാരത്തിൽ മുഖവും മുൻകൈയും ഒഴികെ ശരീരം മുഴുവനും മറയ്ക്കണം.'
  },
  {
    tier: 1,
    q: 'അഞ്ചു നേരത്തെ നിസ്കാരങ്ങൾക്ക് ബാങ്കും ഇഖാമത്തും ചൊല്ലുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'മുബാഹ്', ok: false }],
    exp: 'അഞ്ചു നേരത്തെ ഫർള് നിസ്കാരങ്ങൾക്ക് ബാങ്കും ഇഖാമത്തും സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരം തുടങ്ങുമ്പോൾ ആദ്യം ചൊല്ലുന്ന തക്ബീറിന്റെ പേരെന്ത്?',
    opts: [{ t: 'തക്ബീറത്തുൽ ഇഹ്റാം', ok: true }, { t: 'തശ്‌രീഖ് തക്ബീർ', ok: false }, { t: 'സലാം', ok: false }, { t: 'ഇഖാമത്ത്', ok: false }],
    exp: "‘അല്ലാഹു അക്ബർ’ എന്ന് ചൊല്ലി നിസ്കാരം തുടങ്ങുന്നതാണ് തക്ബീറത്തുൽ ഇഹ്റാം."
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ എല്ലാ റക്അത്തിലും നിർബന്ധമായി ഓതേണ്ട സൂറത്ത് ഏതാണ്?',
    opts: [{ t: 'സൂറത്തുൽ ഇഖ്ലാസ്', ok: false }, { t: 'സൂറത്തുൽ ഫാതിഹ', ok: true }, { t: 'സൂറത്തുൽ ഫലഖ്', ok: false }, { t: 'സൂറത്തുന്നാസ്', ok: false }],
    exp: 'സൂറത്തുൽ ഫാതിഹ ഓതൽ നിസ്കാരത്തിലെ ഫർളാണ്; ബിസ്മിയും ഫാതിഹയുടെ ഭാഗമാണ്.'
  },
  {
    tier: 1,
    q: 'ഫാതിഹയിലെ ബിസ്മി (ബിസ്മില്ലാഹിർറഹ്മാനിർറഹീം) ഓതേണ്ടതുണ്ടോ?',
    opts: [{ t: 'വേണ്ട', ok: false }, { t: 'അതെ, ബിസ്മി ഫാതിഹയിലെ ഒരു ആയത്താണ്', ok: true }, { t: 'മഗ്രിബിൽ മാത്രം', ok: false }, { t: 'സുന്നത്ത് നിസ്കാരത്തിൽ മാത്രം', ok: false }],
    exp: 'ശാഫിഈ മദ്ഹബിൽ ബിസ്മി ഫാതിഹയിലെ ഒന്നാമത്തെ ആയത്താണ്; അത് ഓതൽ നിർബന്ധമാണ്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ എങ്ങോട്ടാണ് നോക്കേണ്ടത്?',
    opts: [{ t: 'ആകാശത്തേക്ക്', ok: false }, { t: 'സുജൂദ് ചെയ്യുന്ന സ്ഥാനത്തേക്ക്', ok: true }, { t: 'ഇരുവശങ്ങളിലേക്ക്', ok: false }, { t: 'പിന്നിലേക്ക്', ok: false }],
    exp: 'നിസ്കാരത്തിൽ സുജൂദിന്റെ സ്ഥലത്തേക്ക് മാത്രം നോക്കലാണ് ഭക്തിക്ക് (ഖുശൂഅ്) നല്ലത്.'
  },
  // നിസ്കാര മര്യാദകളും നിത്യജീവിത മര്യാദകളും (71–82)
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ ആവശ്യമില്ലാതെ മുഖം തിരിച്ചുനോക്കുകയോ ആകാശത്തേക്ക് നോക്കുകയോ ചെയ്യുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'മക്റൂഹ് (കറാഹത്ത്)', ok: true }, { t: 'സുന്നത്ത്', ok: false }, { t: 'ഫർള്', ok: false }, { t: 'നല്ല ശീലം', ok: false }],
    exp: 'ആകാശത്തേക്ക് നോക്കുന്നതും അനാവശ്യമായി തിരിഞ്ഞുനോക്കുന്നതും കറാഹത്താണ്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരത്തിൽ മനഃപൂർവ്വം സംസാരിക്കുകയോ ഉറക്കെ ചിരിക്കുകയോ ചെയ്താൽ എന്ത് സംഭവിക്കും?',
    opts: [{ t: 'ഒന്നും സംഭവിക്കില്ല', ok: false }, { t: 'നിസ്കാരം മുറിയും', ok: true }, { t: 'പ്രതിഫലം കൂടും', ok: false }, { t: 'ഒരു റക്അത്ത് കുറയ്ക്കണം', ok: false }],
    exp: 'നിസ്കാരത്തിൽ മനഃപൂർവ്വം സംസാരിച്ചാലോ ഉറക്കെ ചിരിച്ചാലോ നിസ്കാരം ബാത്വിലാകും.'
  },
  {
    tier: 1,
    q: 'പള്ളിയിലേക്ക് പോകുമ്പോഴും ഇമാമിനൊപ്പം നിസ്കരിക്കുമ്പോഴും എങ്ങനെ പെരുമാറണം?',
    opts: [{ t: 'ഓടിച്ചെന്ന് ഇമാമിന് മുമ്പ് റുകൂഅ് ചെയ്യണം', ok: false }, { t: 'ശാന്തമായി നടന്നുപോയി ഇമാമിനെ കൃത്യമായി പിന്തുടരണം', ok: true }, { t: 'ഉറക്കെ സംസാരിച്ച് കടക്കണം', ok: false }, { t: 'ഇമാമിന് മുമ്പേ സലാം വീട്ടണം', ok: false }],
    exp: 'ശാന്തതയോടെ പള്ളിയിൽ ചെന്ന് ഇമാമിന് മുമ്പേ പോകാത്ത വിധം കൃത്യമായി പിന്തുടരണം.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരം കഴിഞ്ഞാൽ എന്ത് ചൊല്ലിയാണ് അവസാനിപ്പിക്കുന്നത്?',
    opts: [{ t: 'അസ്സലാമു അലൈകും വറഹ്മത്തുല്ലാഹ്', ok: true }, { t: 'ബിസ്മില്ലാഹ്', ok: false }, { t: 'ഗുഫ്റാനക', ok: false }, { t: 'അൽഹംദുലില്ലാഹ് മാത്രം', ok: false }],
    exp: 'സലാം വീട്ടിയാണ് നിസ്കാരം അവസാനിപ്പിക്കുന്നത്; ആദ്യ സലാം ഫർളും രണ്ടാമത്തേത് സുന്നത്തുമാണ്.'
  },
  {
    tier: 1,
    q: 'പള്ളിയിലേക്ക് കടക്കുമ്പോൾ ആദ്യം ഏത് കാലാണ് വെക്കേണ്ടത്?',
    opts: [{ t: 'ഇടതുകാൽ', ok: false }, { t: 'വലതുകാൽ', ok: true }, { t: 'രണ്ട് കാലും ഒന്നിച്ച്', ok: false }, { t: 'ഏത് കാലായാലും കുഴപ്പമില്ല', ok: false }],
    exp: 'പള്ളിയിൽ കടക്കുമ്പോൾ വലതുകാലും, പുറത്തിറങ്ങുമ്പോൾ ഇടതുകാലും മുന്തിക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'ഭക്ഷണം കഴിക്കുമ്പോൾ ഏത് കൈകൊണ്ട് ബിസ്മി ചൊല്ലിയാണ് തുടങ്ങേണ്ടത്?',
    opts: [{ t: 'ഇടതുകൈ കൊണ്ട്', ok: false }, { t: 'വലതുകൈ കൊണ്ട് ബിസ്മി ചൊല്ലി', ok: true }, { t: 'ബിസ്മിയില്ലാതെ', ok: false }, { t: 'കാലിന്മേൽ വെച്ച്', ok: false }],
    exp: 'ഭക്ഷണം കഴിക്കുമ്പോൾ ബിസ്മി ചൊല്ലി വലതുകൈ കൊണ്ട് കഴിക്കുന്നത് സുന്നത്താണ്.'
  },
  {
    tier: 1,
    q: 'ഭക്ഷണം കഴിക്കാൻ തുടങ്ങുമ്പോൾ ബിസ്മി മറന്നുപോയാൽ ഇടയ്ക്ക് ഓർമ്മ വന്നാൽ എന്ത് ചൊല്ലണം?',
    opts: [{ t: 'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു', ok: true }, { t: 'ഒന്നും പറയേണ്ടതില്ല', ok: false }, { t: 'ഗുഫ്റാനക', ok: false }, { t: 'യർഹമുകല്ലാഹ്', ok: false }],
    exp: "തുടക്കത്തിൽ ബിസ്മി മറന്നാൽ ഓർമ്മ വന്ന ഉടൻ 'ബിസ്മില്ലാഹി അവ്വലഹു വ ആഖിറഹു' ചൊല്ലണം."
  },
  {
    tier: 1,
    q: 'സാധാരണ സമയത്ത് തുമ്മിയാൽ തുമ്മിയ ആളും കേട്ടവനും യഥാക്രമം എന്താണ് പറയേണ്ടത്?',
    opts: [{ t: 'അൽഹംദുലില്ലാഹ് — യർഹമുകല്ലാഹ്', ok: true }, { t: 'സലാം — വഅലൈകുമുസ്സലാം', ok: false }, { t: 'ബിസ്മില്ലാഹ് — ആമീൻ', ok: false }, { t: 'ഒന്നും പറയരുത്', ok: false }],
    exp: 'തുമ്മിയവൻ "അൽഹംദുലില്ലാഹ്" എന്നും കേട്ടവൻ "യർഹമുകല്ലാഹ്" എന്നും പറയണം.'
  },
  {
    tier: 1,
    q: 'ആദ്യം "അസ്സലാമു അലൈകും" എന്ന് പറയുന്നതിന്റെയും അതിന് മറുപടി പറയുന്നതിന്റെയും വിധി എന്താണ്?',
    opts: [{ t: 'പറയൽ സുന്നത്ത്, മടക്കൽ ഫർള്', ok: true }, { t: 'പറയൽ ഫർള്, മടക്കൽ ഹറാം', ok: false }, { t: 'രണ്ടും മക്റൂഹ്', ok: false }, { t: 'രണ്ടും നിർബന്ധമല്ല', ok: false }],
    exp: 'സലാം പറയൽ സുന്നത്തും, കേട്ടവർക്ക് "വഅലൈകുമുസ്സലാം" എന്ന് മടക്കൽ ഫർളുമാണ്.'
  },
  {
    tier: 1,
    q: 'നിസ്കാരം കഴിഞ്ഞാൽ മാതാപിതാക്കൾക്ക് വേണ്ടി ചൊല്ലാവുന്ന നല്ലൊരു പ്രാർത്ഥന ഏതാണ്?',
    opts: [{ t: 'റബ്ബിർഹംഹുമാ കമാ റബ്ബയാനീ സ്വഗീറാ', ok: true }, { t: 'ഗുഫ്റാനക', ok: false }, { t: 'യർഹമുകല്ലാഹ്', ok: false }, { t: 'അഊദു ബില്ലാഹി', ok: false }],
    exp: 'മാതാപിതാക്കൾക്ക് വേണ്ടി "റബ്ബിർഹംഹുമാ..." എന്ന് ദുആ ചെയ്യുന്നത് വളരെ നല്ല കർമ്മമാണ്.'
  },
  {
    tier: 1,
    q: 'അഴുക്ക് നീക്കാനും ശൗചാലയത്തിൽ കയറാനും ഏത് ഭാഗമാണ് മുന്തിക്കേണ്ടത് (സുന്നത്ത്)?',
    opts: [{ t: 'വലത് ഭാഗം', ok: false }, { t: 'ഇടത് ഭാഗം', ok: true }, { t: 'തല', ok: false }, { t: 'പ്രത്യേക നിയമമില്ല', ok: false }],
    exp: 'ആദരവുള്ള കാര്യങ്ങളിൽ വലത് ഭാഗവും, അഴുക്ക് നീക്കാനും ശൗചാലയത്തിൽ കയറാനും ഇടത് ഭാഗവുമാണ് സുന്നത്ത്.'
  },
  {
    tier: 1,
    q: 'നമ്മുടെ പ്രവാചകൻ മുഹമ്മദ് നബി(ﷺ) എവിടെയാണ് ജനിച്ചതും എവിടെയാണ് മറമാടപ്പെട്ടതും?',
    opts: [{ t: 'മദീനയിൽ ജനിച്ചു, മക്കയിൽ മറമാടപ്പെട്ടു', ok: false }, { t: 'മക്കയിൽ ജനിച്ചു, മദീനയിൽ മറമാടപ്പെട്ടു', ok: true }, { t: 'ജിദ്ദയിൽ ജനിച്ചു, ത്വാഇഫിൽ മറമാടപ്പെട്ടു', ok: false }, { t: 'ഖുദ്സിൽ ജനിച്ചു, മക്കയിൽ മറമാടപ്പെട്ടു', ok: false }],
    exp: 'മുഹമ്മദ് നബി(ﷺ) മക്കയിൽ ജനിക്കുകയും പ്രവാചകനായി നിയോഗിക്കപ്പെടുകയും മദീനയിൽ വഫാത്തായി മറമാടപ്പെടുകയും ചെയ്തു.'
  },
  // ---------- Level 2 (9–15) Syllabus Expansion (46 New Questions → 100 Tier-2 Total) ----------
  // syl_05: വുളു വിശദാംശങ്ങളും സംശയ നിവാരണവും (1–12)
  {
    tier: 2,
    q: 'നിതംബം ഉറപ്പിച്ചിരുന്ന് ഉറങ്ങിയാൽ വുളൂഅ് മുറിയുമോ?',
    opts: [{ t: 'മുറിയില്ല', ok: true }, { t: 'എപ്പോഴും മുറിയും', ok: false }, { t: 'സുബ്ഹിന് മാത്രം മുറിയും', ok: false }, { t: 'പള്ളിയിലാണെങ്കിൽ മുറിയും', ok: false }],
    exp: 'നിതംബം ഇരിപ്പിടത്തിൽ ഉറപ്പിച്ചിരുന്നാലുള്ള ഉറക്കം വുളൂഅ് മുറിക്കില്ല; ഉറപ്പിക്കാതെയുള്ള ഉറക്കത്തിലാണ് മുറിയുക.'
  },
  {
    tier: 2,
    q: 'അന്യസ്ത്രീ-പുരുഷന്മാർ തമ്മിൽ മറയില്ലാതെ തൊലി സ്പർശിച്ചാൽ ആരുടെ വുളൂആണ് മുറിയുക?',
    opts: [{ t: 'ഒരാളുടെ മാത്രം', ok: false }, { t: 'രണ്ടുപേരുടെയും വുളൂഅ് മുറിയും', ok: true }, { t: 'ആരുടെയും മുറിയില്ല', ok: false }, { t: 'വികാരമുണ്ടെങ്കിൽ മാത്രം മുറിയും', ok: false }],
    exp: 'ശാഫിഈ മദ്ഹബിൽ മറയില്ലാതെ തൊലി സ്പർശിച്ചാൽ വികാരമില്ലെങ്കിലും രണ്ടുപേരുടെയും വുളൂഅ് മുറിയും.'
  },
  {
    tier: 2,
    q: 'താഴെ പറയുന്നവയിൽ ഏത് ഭാഗം സ്പർശിച്ചാൽ വുളൂഅ് മുറിയില്ല?',
    opts: [{ t: 'മുഖത്തെ തൊലി', ok: false }, { t: 'മുടി, പല്ല്, നഖം', ok: true }, { t: 'കൈപ്പത്തിയുടെ തൊലി', ok: false }, { t: 'കാലിന്റെ തൊലി', ok: false }],
    exp: 'അന്യസ്ത്രീ-പുരുഷന്മാരുടെ മുടി, പല്ല്, നഖം, കണ്ണിന്റെ ഉൾഭാഗം എന്നിവ തൊട്ടാൽ വുളൂഅ് മുറിയില്ല.'
  },
  {
    tier: 2,
    q: 'മഹ്റമുകളെ (വിവാഹം നിഷിദ്ധമായ അടുത്ത ബന്ധുക്കളെ) തൊട്ടാൽ വുളൂഅ് മുറിയുമോ?',
    opts: [{ t: 'മുറിയും', ok: false }, { t: 'മുറിയില്ല', ok: true }, { t: 'രാത്രി മാത്രം മുറിയും', ok: false }, { t: 'യാത്രയിൽ മാത്രം മുറിയും', ok: false }],
    exp: 'ഉമ്മ, സഹോദരി, മകൾ തുടങ്ങിയ മഹ്റമുകളെ തൊട്ടാൽ വുളൂഅ് മുറിയില്ല.'
  },
  {
    tier: 2,
    q: 'തൊട്ടത് മുടിയാണോ തൊലിയാണോ എന്ന് സംശയിച്ചാൽ വുളൂഅ് മുറിയുമോ?',
    opts: [{ t: 'മുറിയും', ok: false }, { t: 'മുറിയില്ല', ok: true }, { t: 'കൈ മാത്രം കഴുകണം', ok: false }, { t: 'തയമ്മും വേണം', ok: false }],
    exp: 'തൊട്ടത് മുടിയാണോ തൊലിയാണോ, മഹ്റമാണോ അന്യയാണോ എന്ന് സംശയിച്ചാൽ വുളൂഅ് മുറിയില്ല.'
  },
  {
    tier: 2,
    q: 'അശുദ്ധി ഉറപ്പുള്ള ഒരാൾ വുളൂഅ് എടുത്തോ എന്ന് സംശയിച്ചാൽ എന്ത് ചെയ്യണം?',
    opts: [{ t: 'നിസ്കരിക്കാം', ok: false }, { t: 'വുളൂഅ് എടുക്കണം', ok: true }, { t: 'മുഖം മാത്രം കഴുകിയാൽ മതി', ok: false }, { t: 'സലാം മാത്രം മതി', ok: false }],
    exp: 'ഉറപ്പുള്ളത് അശുദ്ധിയായതിനാൽ സംശയം കൊണ്ട് വുളൂഅ് ഉണ്ടെന്ന് കണക്കാക്കാനാവില്ല; വുളൂഅ് എടുക്കണം.'
  },
  {
    tier: 2,
    q: 'വുളൂഅ് ഉണ്ടെന്ന് ഉറപ്പുള്ള ഒരാൾ അത് മുറിഞ്ഞോ എന്ന് സംശയിച്ചാൽ എന്ത് ചെയ്യണം?',
    opts: [{ t: 'വീണ്ടും വുളൂഅ് എടുക്കൽ നിർബന്ധമാണ്', ok: false }, { t: 'വുളൂഅ് നഷ്ടപ്പെടില്ല (തുടർന്ന് നിസ്കരിക്കാം)', ok: true }, { t: 'തയമ്മും ചെയ്യണം', ok: false }, { t: 'കുളിക്കണം', ok: false }],
    exp: 'ഉറപ്പുള്ള വുളൂഅ് വെറും സംശയം കൊണ്ട് മുറിയില്ല.'
  },
  {
    tier: 2,
    q: 'ദേഷ്യം വരുമ്പോൾ എന്ത് ചെയ്യുന്നത് സുന്നത്താണ്?',
    opts: [{ t: 'ഉറക്കെ ശബ്ദമുണ്ടാക്കുക', ok: false }, { t: 'വുളൂഅ് എടുക്കുക', ok: true }, { t: 'ഓടുക', ok: false }, { t: 'ഭക്ഷണം കഴിക്കുക', ok: false }],
    exp: 'ദേഷ്യം വരുമ്പോഴും ഉറങ്ങാൻ നേരവും ദിക്ർ ചൊല്ലുമ്പോഴും വുളൂഅ് എടുക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'ഖുർആൻ പാരായണം, ഹദീസ് പഠനം, പള്ളിയിൽ പ്രവേശിക്കൽ എന്നിവയ്ക്ക് വുളൂഅ് എടുക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'മക്റൂഹ്', ok: false }, { t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'നിഷിദ്ധം', ok: false }],
    exp: 'ഖുർആൻ ഓതൽ, ഹദീസ് പഠനം, ദിക്ർ, പള്ളിയിൽ പ്രവേശനം തുടങ്ങിയവയ്ക്ക് വുളൂഅ് സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'ഉറങ്ങാൻ കിടക്കുന്നതിന് മുമ്പ് വുളൂഅ് എടുക്കുന്നതിന്റെ വിധി എന്താണ്?',
    opts: [{ t: 'സുന്നത്ത്', ok: true }, { t: 'ഹറാം', ok: false }, { t: 'മക്റൂഹ്', ok: false }, { t: 'ഫർള്', ok: false }],
    exp: 'രാത്രി ഉറങ്ങാൻ നേരം വുളൂഅ് എടുത്ത് ശുദ്ധിയോടെ കിടക്കുന്നത് സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'സ്വന്തം മുൻ-പിൻ ദ്വാരങ്ങളിൽ കൈപ്പത്തിയുടെ ഉൾഭാഗം കൊണ്ട് തൊട്ടാൽ എന്ത് സംഭവിക്കും?',
    opts: [{ t: 'ഒന്നും സംഭവിക്കില്ല', ok: false }, { t: 'വുളൂഅ് മുറിയും', ok: true }, { t: 'കുളി നിർബന്ധമാകും', ok: false }, { t: 'നോമ്പ് മുറിയും', ok: false }],
    exp: 'മറയില്ലാതെ കൈപ്പത്തിയുടെ ഉൾഭാഗം കൊണ്ട് തൊട്ടാൽ വുളൂഅ് മുറിയും.'
  },
  {
    tier: 2,
    q: 'ഛർദ്ദിച്ചാൽ വുളൂഅ് മുറിയുമോ?',
    opts: [{ t: 'മുറിയില്ല, പക്ഷേ വായ കഴുകണം', ok: true }, { t: 'മുറിയും', ok: false }, { t: 'കുളി വേണം', ok: false }, { t: 'വായ കഴുകേണ്ടതില്ല', ok: false }],
    exp: 'ഛർദ്ദി കൊണ്ട് വുളൂഅ് മുറിയില്ല; എന്നാൽ ഛർദ്ദി നജസായതിനാൽ വായ കഴുകണം.'
  },
  // syl_06: കുളി, ഹൈള്, നിഫാസ്, തയമ്മും, ഖുഫ്ഫ (13–24)
  {
    tier: 2,
    q: 'നിർബന്ധ കുളിയുടെ (ഗുസ്‌ല്) ഫർളുകൾ എത്രയാണ്?',
    opts: [{ t: '2 ഫർളുകൾ', ok: true }, { t: '4 ഫർളുകൾ', ok: false }, { t: '6 ഫർളുകൾ', ok: false }, { t: '8 ഫർളുകൾ', ok: false }],
    exp: '1) നിയ്യത്ത്, 2) ശരീരത്തിലെ എല്ലാ ഭാഗത്തും (മുടിയും നഖവും ഉൾപ്പെടെ) വെള്ളമെത്തിക്കൽ — 2 ഫർളുകൾ.'
  },
  {
    tier: 2,
    q: 'നിർബന്ധ കുളിയുടെ ആദ്യത്തെ ഫർള് ഏതാണ്?',
    opts: [{ t: 'വായ കഴുകൽ', ok: false }, { t: 'നിയ്യത്ത് (വലിയ അശുദ്ധി ഉയർത്താൻ കരുതുക)', ok: true }, { t: 'തല കഴുകൽ മാത്രം', ok: false }, { t: 'മൂക്ക് കഴുകൽ', ok: false }],
    exp: 'വലിയ അശുദ്ധി നീക്കാനായി മനസ്സിൽ നിയ്യത്ത് വെക്കലാണ് കുളിയുടെ ആദ്യ ഫർള്.'
  },
  {
    tier: 2,
    q: 'താഴെ പറയുന്നവയിൽ സുന്നത്തായ കുളിക്ക് ഉദാഹരണം ഏതാണ്?',
    opts: [{ t: 'ജുമുഅ കുളിയും പെരുന്നാൾ കുളിയും', ok: true }, { t: 'വൈകുന്നേരത്തെ കുളി', ok: false }, { t: 'ഭക്ഷണം കഴിച്ച ശേഷമുള്ള കുളി', ok: false }, { t: 'യാത്ര കഴിഞ്ഞുള്ള കുളി', ok: false }],
    exp: 'ജുമുഅ, രണ്ട് പെരുന്നാളുകൾ, ഗ്രഹണ നിസ്കാരം, ഇഅ്തികാഫ്, മയ്യിത്ത് കുളിപ്പിച്ച ശേഷം എന്നിവ സുന്നത്തായ കുളികളാണ്.'
  },
  {
    tier: 2,
    q: 'ആർത്തവത്തിന്റെ (ഹൈള്) ഏറ്റവും കുറഞ്ഞ കാലയളവ് എത്രയാണ്?',
    opts: [{ t: '1 മണിക്കൂർ', ok: false }, { t: '1 രാപ്പകൽ (24 മണിക്കൂർ)', ok: true }, { t: '7 ദിവസം', ok: false }, { t: '15 ദിവസം', ok: false }],
    exp: 'ആർത്തവത്തിന്റെ ഏറ്റവും കുറഞ്ഞ കാലയളവ് ഒരു രാപ്പകൽ (24 മണിക്കൂർ) ആണ്.'
  },
  {
    tier: 2,
    q: '9 വയസ്സിന് മുമ്പ് വരുന്ന രക്തത്തിന് ശാഫിഈ ഫിഖ്ഹിൽ എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'ഹൈള്', ok: false }, { t: 'നിഫാസ്', ok: false }, { t: 'ഇസ്തിഹാളത്ത് (രോഗരക്തം)', ok: true }, { t: 'ജനാബത്ത്', ok: false }],
    exp: '9 വയസ്സിന് മുമ്പ് വരുന്നതോ ചുരുങ്ങിയ കാലയളവിൽ കുറഞ്ഞതോ ആയ രക്തം ഇസ്തിഹാളത്താണ്; ഇത് നിസ്കാരത്തെ തടയില്ല.'
  },
  {
    tier: 2,
    q: 'തയമ്മുമിന്റെ നിബന്ധനകൾ (ശർത്തുകൾ) എത്രയാണ്?',
    opts: [{ t: '3', ok: false }, { t: '4', ok: false }, { t: '6', ok: true }, { t: '8', ok: false }],
    exp: 'വെള്ളം ഉപയോഗിക്കാൻ കഴിയാത്ത അവസ്ഥ, നജസ് നീക്കൽ, ഖിബ്ല അറിയാൻ ശ്രമിക്കൽ, നിസ്കാര സമയം പ്രവേശിക്കൽ, ശുദ്ധമായ പൊടിമണ്ണ്, രണ്ടടി — 6 ശർത്തുകൾ.'
  },
  {
    tier: 2,
    q: 'തയമ്മുമിന് ഉപയോഗിക്കുന്ന മണ്ണ് എങ്ങനെയുള്ളതായിരിക്കണം?',
    opts: [{ t: 'നനഞ്ഞ ചെളി', ok: false }, { t: 'പൊടിയുള്ള ശുദ്ധമായ മണ്ണ്', ok: true }, { t: 'സിമന്റ് പൊടി', ok: false }, { t: 'കല്ല് മാത്രം', ok: false }],
    exp: 'അവയവങ്ങളിൽ പറ്റുന്ന പൊടിയുള്ള ശുദ്ധമായ മണ്ണ് കൊണ്ടാണ് തയമ്മും ചെയ്യേണ്ടത്.'
  },
  {
    tier: 2,
    q: 'തയമ്മും ചെയ്യുമ്പോൾ എത്ര തവണയാണ് മണ്ണിൽ അടിക്കേണ്ടത്?',
    opts: [{ t: '1 തവണ', ok: false }, { t: '2 തവണ (ഒന്ന് മുഖത്തിന്, ഒന്ന് കൈകൾക്ക്)', ok: true }, { t: '3 തവണ', ok: false }, { t: '4 തവണ', ok: false }],
    exp: 'ഒന്നാമത്തെ അടി മുഖം തടവാനും, രണ്ടാമത്തെ അടി കൈമുട്ടുകൾ ഉൾപ്പെടെ കൈകൾ തടവാനും ഉപയോഗിക്കണം.'
  },
  {
    tier: 2,
    q: 'തയമ്മും എപ്പോഴാണ് നിർവ്വഹിക്കേണ്ടത്?',
    opts: [{ t: 'നിസ്കാര സമയം പ്രവേശിക്കുന്നതിന് മുമ്പ്', ok: false }, { t: 'നിസ്കാര സമയം പ്രവേശിച്ച ശേഷം', ok: true }, { t: 'തലേദിവസം രാത്രി', ok: false }, { t: 'എപ്പോൾ വേണമെങ്കിലും', ok: false }],
    exp: 'ഫർള് നിസ്കാരത്തിനായുള്ള തയമ്മും ആ നിസ്കാരത്തിന്റെ സമയം പ്രവേശിച്ച ശേഷമേ ചെയ്യാവൂ.'
  },
  {
    tier: 2,
    q: 'ഖുഫ്ഫയിൽ തടവുന്നതിന്റെ (മസ്ഹ്) കാലാവധി നാട്ടുകാരന് എത്രയാണ്?',
    opts: [{ t: '1 രാവും പകലും', ok: true }, { t: '3 രാവും പകലും', ok: false }, { t: '7 ദിവസം', ok: false }, { t: '1 ആഴ്ച', ok: false }],
    exp: 'നാട്ടുകാരന് 1 രാവും പകലും, യാത്രക്കാരന് 3 രാവും പകലുമാണ് ഖുഫ്ഫയിൽ തടവാനുള്ള കാലാവധി.'
  },
  {
    tier: 2,
    q: 'യാത്രക്കാരന് ഖുഫ്ഫയിൽ തടവാനുള്ള കാലാവധി എത്രയാണ്?',
    opts: [{ t: '1 രാവും പകലും', ok: false }, { t: '3 രാവും പകലും', ok: true }, { t: '5 ദിവസം', ok: false }, { t: '10 ദിവസം', ok: false }],
    exp: 'ദീർഘയാത്ര ചെയ്യുന്ന യാത്രക്കാരന് 3 രാവും പകലും (72 മണിക്കൂർ) ഖുഫ്ഫയിൽ തടവാം.'
  },
  {
    tier: 2,
    q: 'ഖുഫ്ഫയിൽ തടവാൻ താഴെ പറയുന്നവയിൽ ഏത് നിബന്ധനയാണ് ആവശ്യം?',
    opts: [{ t: 'പൂർണ്ണ ശുദ്ധിയോടെ ധരിച്ചിരിക്കണം', ok: true }, { t: 'വെള്ള നിറമായിരിക്കണം', ok: false }, { t: 'പുതിയതായിരിക്കണം', ok: false }, { t: 'രാത്രി മാത്രം ധരിക്കണം', ok: false }],
    exp: 'പൂർണ്ണ ശുദ്ധിയോടെ ധരിക്കൽ, ഫർള് ഭാഗം മറയ്ക്കൽ, ശുദ്ധിയാകൽ, വെള്ളം കടക്കാതിരിക്കൽ, നടക്കാൻ പറ്റുന്നതാകൽ എന്നിവയാണ് 5 ശർത്തുകൾ.'
  },
  // syl_07: നിസ്കാര വിശദാംശങ്ങൾ, യാത്ര, സുന്നത്ത് നിസ്കാരങ്ങൾ (25–36)
  {
    tier: 2,
    q: 'നിസ്കാരത്തിൽ റുകൂഇന് മുമ്പ് മനഃപൂർവ്വം സുജൂദ് ചെയ്താൽ എന്ത് സംഭവിക്കും?',
    opts: [{ t: 'ഒന്നും സംഭവിക്കില്ല', ok: false }, { t: 'നിസ്കാരം ബാത്വിലാകും', ok: true }, { t: 'സുജൂദ് സഹ്വ് മാത്രം മതി', ok: false }, { t: 'പ്രതിഫലം കൂടും', ok: false }],
    exp: 'ഫിഅ്‌ലിയ്യായ റുക്നുകളിൽ ക്രമം (തർത്തീബ്) മനഃപൂർവ്വം തെറ്റിച്ചാൽ നിസ്കാരം ബാത്വിലാകും.'
  },
  {
    tier: 2,
    q: 'സഹ്‌വിന്റെ സുജൂദ് (മറവിയുടെ സുജൂദ്) എപ്പോഴാണ് ചെയ്യേണ്ടത്?',
    opts: [{ t: 'സലാം വീട്ടുന്നതിന് മുമ്പ് 2 സുജൂദ്', ok: true }, { t: 'സലാമിന് ശേഷം 4 സുജൂദ്', ok: false }, { t: 'നിസ്കാരം തുടങ്ങുന്നതിന് മുമ്പ്', ok: false }, { t: 'റുകൂഇന് മുമ്പ്', ok: false }],
    exp: 'സലാമിന് മുമ്പ് അത്തഹിയ്യാത്ത് കഴിഞ്ഞാണ് 2 സഹ്‌വിന്റെ സുജൂദുകൾ ചെയ്യേണ്ടത്.'
  },
  {
    tier: 2,
    q: 'മഅ്മൂമിന് സ്വന്തം മറവിയുണ്ടായാൽ ഇമാമിന് പിന്നിൽ നിസ്കരിക്കുമ്പോൾ സഹ്‌വിന്റെ സുജൂദ് വേണോ?',
    opts: [{ t: 'വേണം', ok: false }, { t: 'വേണ്ട, ഇമാം അത് വഹിക്കും', ok: true }, { t: '4 സുജൂദ് വേണം', ok: false }, { t: 'നിസ്കാരം മുറിക്കണം', ok: false }],
    exp: 'മഅ്മൂമിന്റെ മറവി ഇമാം വഹിക്കും; എന്നാൽ ഇമാമിന് മറവിയുണ്ടായാൽ മഅ്മൂമിനും സഹ്‌വ് സുജൂദ് ബാധകമാണ്.'
  },
  {
    tier: 2,
    q: 'സുജൂദിന്റെ ആയത്ത് ഓതുകയോ കേൾക്കുകയോ ചെയ്യുമ്പോൾ ചെയ്യുന്ന സുജൂദിന്റെ പേരെന്ത്?',
    opts: [{ t: 'സഹ്‌വിന്റെ സുജൂദ്', ok: false }, { t: 'തിലാവത്തിന്റെ സുജൂദ്', ok: true }, { t: 'ശുക്റിന്റെ സുജൂദ്', ok: false }, { t: 'ഖളാഅ് സുജൂദ്', ok: false }],
    exp: 'ഖുർആനിലെ സജദയുടെ ആയത്ത് ഓതുമ്പോഴോ കേൾക്കുമ്പോഴോ തിലാവത്തിന്റെ സുജൂദ് സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'നിസ്കാരത്തിനകത്ത് ഇമാം തിലാവത്തിന്റെ സുജൂദ് ചെയ്തില്ലെങ്കിൽ മഅ്മൂം സ്വന്തമായി ചെയ്യാമോ?',
    opts: [{ t: 'അതെ, ചെയ്യാം', ok: false }, { t: 'പാടില്ല, ഇമാം ചെയ്താൽ മാത്രം ചെയ്യണം', ok: true }, { t: 'ഫർളാണ്', ok: false }, { t: '2 തവണ ചെയ്യണം', ok: false }],
    exp: 'ജമാഅത്ത് നിസ്കാരത്തിൽ ഇമാം തിലാവത്ത് സുജൂദ് ചെയ്താലല്ലാതെ മഅ്മൂം ചെയ്യരുത്.'
  },
  {
    tier: 2,
    q: 'അനുഗ്രഹം ലഭിക്കുമ്പോഴോ ആപത്ത് നീങ്ങുമ്പോഴോ നിസ്കാരത്തിന് പുറത്ത് ചെയ്യുന്ന സുജൂദ് ഏത്?',
    opts: [{ t: 'ശുക്റിന്റെ സുജൂദ്', ok: true }, { t: 'സഹ്‌വിന്റെ സുജൂദ്', ok: false }, { t: 'തിലാവത്തിന്റെ സുജൂദ്', ok: false }, { t: 'ജൽസ', ok: false }],
    exp: 'അനുഗ്രഹത്തിന് നന്ദിയായി നിസ്കാരത്തിന് പുറത്ത് ശുക്റിന്റെ സുജൂദ് ചെയ്യൽ സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'യാത്രയിൽ കാറിലോ ബസ്സിലോ വിമാനത്തിലോ ഇരുന്ന് സുന്നത്ത് നിസ്കാരം നിർവ്വഹിക്കാമോ?',
    opts: [{ t: 'പാടില്ല', ok: false }, { t: 'അതെ, തലകൊണ്ട് ആംഗ്യം കാണിച്ച് നിസ്കരിക്കാം', ok: true }, { t: 'സലാം മാത്രം മതി', ok: false }, { t: 'കാലിന്മേൽ നിന്ന് മാത്രം', ok: false }],
    exp: 'സുന്നത്ത് നിസ്കാരങ്ങൾ യാത്രയിൽ വാഹനത്തിലിരുന്ന് ആംഗ്യം കാണിച്ച് നിർവ്വഹിക്കാം; തക്ബീറിൽ ഖിബ്ലക്ക് മുന്നിടൽ സാധിക്കുമെങ്കിൽ നല്ലതാണ്.'
  },
  {
    tier: 2,
    q: 'കപ്പലിൽ യാത്ര ചെയ്യുന്നവൻ ഫർള് നിസ്കാരം എങ്ങനെയാണ് നിർവ്വഹിക്കേണ്ടത്?',
    opts: [{ t: 'ഖിബ്ലക്ക് മുന്നിടാതെ ഇരുന്നാൽ മതി', ok: false }, { t: 'സാധിക്കുന്നിടത്തോളം ഖിബ്ലക്ക് മുന്നിട്ട് റുക്നുകൾ പൂർത്തിയാക്കണം', ok: true }, { t: 'നിസ്കാരം ഒഴിവാക്കാം', ok: false }, { t: 'ഒരു റക്അത്ത് മാത്രം', ok: false }],
    exp: 'കപ്പലിൽ യാത്ര ചെയ്യുന്നവൻ ഫർള് നിസ്കാരം ഖിബ്ലക്ക് മുന്നിട്ടും റുക്നുകൾ പൂർത്തിയാക്കിയും നിർവ്വഹിക്കണം.'
  },
  {
    tier: 2,
    q: 'വിത്ർ നിസ്കാരത്തിന്റെ ഏറ്റവും കുറഞ്ഞതും പൂർണ്ണവുമായ റക്അത്തുകൾ എത്രയാണ്?',
    opts: [{ t: 'കുറഞ്ഞത് 1, പൂർണ്ണം 11', ok: true }, { t: 'കുറഞ്ഞത് 2, പൂർണ്ണം 8', ok: false }, { t: 'കുറഞ്ഞത് 3, പൂർണ്ണം 20', ok: false }, { t: 'കുറഞ്ഞത് 4, പൂർണ്ണം 12', ok: false }],
    exp: 'വിത്ർ കുറഞ്ഞത് 1 റക്അത്തും, പൂർണ്ണമായത് 11 റക്അത്തുമാണ്.'
  },
  {
    tier: 2,
    q: 'ളുഹാ നിസ്കാരത്തിന്റെ കുറഞ്ഞതും ഉത്തമവും പരമാവധിയുമായ റക്അത്തുകൾ യഥാക്രമം എത്രയാണ്?',
    opts: [{ t: '2, 8, 12', ok: true }, { t: '1, 4, 8', ok: false }, { t: '4, 6, 10', ok: false }, { t: '2, 4, 6', ok: false }],
    exp: 'ളുഹാ നിസ്കാരം കുറഞ്ഞത് 2, ഉത്തമം 8, പരമാവധി 12 റക്അത്തുകളാണ്.'
  },
  {
    tier: 2,
    q: 'തഹിയ്യത്തുൽ മസ്ജിദ് നിസ്കാരം എത്ര റക്അത്താണ്?',
    opts: [{ t: '1 റക്അത്ത്', ok: false }, { t: '2 റക്അത്ത്', ok: true }, { t: '4 റക്അത്ത്', ok: false }, { t: '3 റക്അത്ത്', ok: false }],
    exp: 'പള്ളിയിൽ കയറിയാൽ ഇരിക്കുന്നതിന് മുമ്പ് 2 റക്അത്ത് തഹിയ്യത്ത് നിസ്കരിക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'സൂര്യഗ്രഹണ, ചന്ദ്രഗ്രഹണ സമയങ്ങളിൽ നിർവ്വഹിക്കുന്ന സുന്നത്ത് നിസ്കാരത്തിന്റെ പേരെന്ത്?',
    opts: [{ t: 'ഇസ്തിസ്ഖാഅ് നിസ്കാരം', ok: false }, { t: 'ഗ്രഹണ നിസ്കാരം (കുസൂഫ് / ഖുസൂഫ്)', ok: true }, { t: 'ളുഹാ നിസ്കാരം', ok: false }, { t: 'അവ്വാബീൻ', ok: false }],
    exp: 'ഗ്രഹണ സമയങ്ങളിൽ കുസൂഫ്/ഖുസൂഫ് നിസ്കാരവും, മഴയ്ക്ക് വേണ്ടി ഇസ്തിസ്ഖാഅ് നിസ്കാരവുമാണ് സുന്നത്ത്.'
  },
  // syl_08: നോമ്പും സകാത്തുൽ ഫിത്റും (37–46)
  {
    tier: 2,
    q: 'നോമ്പിന്റെ പ്രധാന നിബന്ധനകൾ (ശർത്തുകൾ) എത്രയാണ്?',
    opts: [{ t: '2', ok: false }, { t: '4', ok: true }, { t: '6', ok: false }, { t: '8', ok: false }],
    exp: 'ഇസ്‌ലാം, ഹൈള്/നിഫാസിൽ നിന്നുള്ള ശുദ്ധി, പകൽ മുഴുവൻ ബുദ്ധിസ്ഥിരത, നോമ്പ് അനുവദനീയമായ ദിനം — 4 ശർത്തുകൾ.'
  },
  {
    tier: 2,
    q: 'ന്യായമായ കാരണത്താൽ നഷ്ടപ്പെട്ട റമളാൻ നോമ്പ് എപ്പോഴാണ് ഖളാഅ് വീട്ടേണ്ടത്?',
    opts: [{ t: 'അടുത്ത റമളാനിന് മുമ്പ്', ok: true }, { t: '10 വർഷത്തിനുള്ളിൽ', ok: false }, { t: 'ഖളാഅ് വീട്ടേണ്ടതില്ല', ok: false }, { t: 'പെരുന്നാൾ ദിവസം തന്നെ', ok: false }],
    exp: 'കാരണത്തോടെ നഷ്ടപ്പെട്ട നോമ്പ് അടുത്ത റമളാനിന് മുമ്പ് ഖളാഅ് വീട്ടണം.'
  },
  {
    tier: 2,
    q: 'കാരണമില്ലാതെ അടുത്ത റമളാൻ വരെ നോമ്പ് ഖളാഅ് പിന്തിപ്പിച്ചാൽ ഒരു ദിവസത്തേക്ക് നൽകേണ്ട ഫിദ്യയുടെ അളവെത്ര?',
    opts: [{ t: '1 മുദ്ദ് (ഏകദേശം 800 ഗ്രാം)', ok: true }, { t: '10 കിലോഗ്രാം', ok: false }, { t: '100 ഗ്രാം', ok: false }, { t: 'ഒന്നും നൽകേണ്ടതില്ല', ok: false }],
    exp: 'ഓരോ ദിവസത്തിനും ഖളാഇനൊപ്പം 1 മുദ്ദ് (ഏകദേശം 800 ഗ്രാം) ഭക്ഷ്യധാന്യം ഫിദ്യ നൽകണം.'
  },
  {
    tier: 2,
    q: 'അറഫാ നോമ്പ് ഏത് മാസത്തിലെ എത്രാം തീയതിയാണ്?',
    opts: [{ t: 'ദുൽഹിജ്ജ 9', ok: true }, { t: 'മുഹറം 10', ok: false }, { t: 'റമളാൻ 27', ok: false }, { t: 'ശഅ്ബാൻ 15', ok: false }],
    exp: 'ദുൽഹിജ്ജ 9-നാണ് അറഫാ നോമ്പ്; മുഹറം 10 ആശൂറാഉം മുഹറം 9 താസൂആഉമാണ്.'
  },
  {
    tier: 2,
    q: 'മുഹറം 10-ലെ സുന്നത്ത് നോമ്പിന് എന്ത് പേരാണ് പറയുന്നത്?',
    opts: [{ t: 'ആശൂറാഅ്', ok: true }, { t: 'താസൂആഅ്', ok: false }, { t: 'അറഫ', ok: false }, { t: 'അയ്യാമുൽ ബീള്', ok: false }],
    exp: 'മുഹറം 10 ആശൂറാഉം, മുഹറം 9 താസൂആഉമാണ്.'
  },
  {
    tier: 2,
    q: 'എല്ലാ മാസത്തിലും അയ്യാമുൽ ബീള് നോമ്പുകൾ ഏതൊക്കെ തീയതികളിലാണ്?',
    opts: [{ t: '1, 2, 3', ok: false }, { t: '13, 14, 15', ok: true }, { t: '20, 21, 22', ok: false }, { t: '28, 29, 30', ok: false }],
    exp: 'അറബി മാസത്തിലെ 13, 14, 15 തീയതികളാണ് അയ്യാമുൽ ബീള് (വെളുത്ത ദിനങ്ങൾ).'
  },
  {
    tier: 2,
    q: 'ആഴ്ചയിൽ ഏതൊക്കെ ദിവസങ്ങളിൽ സുന്നത്ത് നോമ്പ് നോൽക്കുന്നത് സുന്നത്താണ്?',
    opts: [{ t: 'ചൊവ്വയും ബുധനും', ok: false }, { t: 'തിങ്കളും വ്യാഴവും', ok: true }, { t: 'ശനിയും ഞായറും', ok: false }, { t: 'വെള്ളിയാഴ്ച മാത്രം', ok: false }],
    exp: 'ആഴ്ചയിൽ തിങ്കളാഴ്ചയും വ്യാഴാഴ്ചയും സുന്നത്ത് നോമ്പ് നോൽക്കൽ സുന്നത്താണ്.'
  },
  {
    tier: 2,
    q: 'സകാത്തുൽ ഫിത്ർ ഒരാൾക്ക് എത്ര അളവാണ് നൽകേണ്ടത്?',
    opts: [{ t: '1 മുദ്ദ് (800 ഗ്രാം)', ok: false }, { t: '1 സ്വാഅ് (4 മുദ്ദ് = ഏകദേശം 3.2 കി.ഗ്രാം)', ok: true }, { t: '10 കിലോഗ്രാം', ok: false }, { t: 'പകുതി മുദ്ദ്', ok: false }],
    exp: 'നാട്ടിലെ പ്രധാന ഭക്ഷ്യധാന്യത്തിൽ നിന്ന് 1 സ്വാഅ് (4 മുദ്ദ് ≈ 3.2 കിലോ) ആണ് ഒരാൾക്കുള്ള ഫിത്വർ സകാത്ത്.'
  },
  {
    tier: 2,
    q: 'സകാത്തുൽ ഫിത്ർ എപ്പോഴാണ് നൽകൽ ഏറ്റവും ഉത്തമം (സുന്നത്ത്)?',
    opts: [{ t: 'ചെറിയ പെരുന്നാൾ നിസ്കാരത്തിന് മുമ്പ്', ok: true }, { t: 'ബലിപെരുന്നാൾ ദിവസം', ok: false }, { t: 'പെരുന്നാൾ കഴിഞ്ഞ് ഒരാഴ്ചയ്ക്ക് ശേഷം', ok: false }, { t: 'അടുത്ത റമളാനിൽ', ok: false }],
    exp: 'റമളാനിലെ അവസാന അസ്തമയത്തിന് ശേഷം ജീവിച്ചിരിക്കുന്നവർക്ക് ഫിത്വർ സകാത്ത് നിർബന്ധമാണ്; പെരുന്നാൾ നിസ്കാരത്തിന് മുമ്പ് നൽകലാണ് സുന്നത്ത്.'
  },
  {
    tier: 2,
    q: 'മതിയായ കാരണമില്ലാതെ ഫിത്വർ സകാത്ത് എപ്പോഴത്തേക്കാൾ പിന്തിപ്പിക്കുന്നത് ഹറാമാണ്?',
    opts: [{ t: 'ചെറിയ പെരുന്നാൾ ദിനം അസ്തമിക്കുന്നത് വരെ', ok: true }, { t: 'റമളാൻ 20-ന് മുമ്പ്', ok: false }, { t: 'റമളാൻ 10-ന് മുമ്പ്', ok: false }, { t: 'റജബ് മാസം', ok: false }],
    exp: 'കാരണമില്ലാതെ ചെറിയ പെരുന്നാൾ ദിനം സൂര്യൻ അസ്തമിക്കുന്നതുവരെ ഫിത്വർ സകാത്ത് പിന്തിപ്പിക്കൽ ഹറാമാണ്.'
  }
];

const QUIZ_ROUND_SIZE = 20;
let activeQuizQs = [], qIdx = 0, qScore = 0, qLocked = false;
let quizQueue = [], quizQueueTier = null, quizRoundNum = 0;
let lastCertData = null;

function makeCertId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf = new Uint32Array(6);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(buf);
  } else {
    for (let i = 0; i < 6; i++) buf[i] = Math.floor(Math.random() * 0xffffffff);
  }
  return 'EF-CERT-' + Array.from(buf, n => chars[n % chars.length]).join('');
}

function getCertGrade(pct, en) {
  if (pct >= 90) return en ? '🌟 Distinction' : '🌟 ഉന്നത വിജയം';
  if (pct >= 75) return en ? '🏅 Merit' : '🏅 മികച്ച വിജയം';
  if (pct >= 50) return en ? '✅ Passed' : '✅ വിജയി';
  return en ? '🌱 Participant' : '🌱 മികച്ച ശ്രമം';
}

function getQuizTierLabel(tier, en) {
  if (tier === 1) return en ? 'Under 9' : '9 വയസ്സിന് താഴെ';
  if (tier === 2) return en ? 'Ages 9–15' : '9–15 വയസ്സ്';
  return en ? 'Ages 15+' : '15+ വയസ്സ്';
}

function prepareQuiz(keepRoundQueue = false) {
  const en = isEn();
  const tier = getUserTier();
  // Cumulative age filtering:
  // <9 sees tier 1; 9-15 sees tiers 1-2; 15+ sees tiers 1-3.
  const tierPool = baseQuizQs.filter(q => q.tier <= tier);

  if (!keepRoundQueue || quizQueueTier !== tier) {
    quizQueueTier = tier;
    quizQueue = shuffleArr(tierPool);
    quizRoundNum = 0;
  } else if (quizQueue.length === 0) {
    quizQueue = shuffleArr(tierPool);
  }

  const batchSize = Math.min(QUIZ_ROUND_SIZE, tierPool.length);
  if (quizQueue.length < batchSize) {
    const usedQs = new Set(quizQueue.map(x => x.q));
    const refill = shuffleArr(tierPool.filter(x => !usedQs.has(x.q)));
    quizQueue = [...quizQueue, ...refill];
  }

  const roundSlice = quizQueue.splice(0, batchSize);
  quizRoundNum++;
  activeQuizQs = shuffleArr(roundSlice).map(q => ({ ...q, opts: shuffleArr(q.opts) }));
  qIdx = 0; qScore = 0;

  document.getElementById('quiz-score').textContent = '0';
  document.getElementById('quiz-heading').textContent = en
    ? `${activeQuizQs.length} Questions • Earn Certificate!`
    : `${activeQuizQs.length} ചോദ്യങ്ങൾ • സർട്ടിഫിക്കറ്റ് നേടാം!`;
  const roundPill = document.getElementById('quiz-round-pill');
  if (roundPill) roundPill.textContent = en ? `Round ${quizRoundNum}` : `റൗണ്ട് ${quizRoundNum}`;
  const poolInfo = document.getElementById('quiz-pool-info');
  const tLabel = getQuizTierLabel(tier, en);
  if (poolInfo) {
    poolInfo.textContent = en
      ? `${tLabel} • ${tierPool.length} Qs (${quizQueue.length} left)`
      : `${tLabel} • ആകെ: ${tierPool.length} (${quizQueue.length} ബാക്കി)`;
  }
  renderQuiz();
}

function renderQuiz() {
  qLocked = false;
  const item = activeQuizQs[qIdx];
  const en = isEn();
  document.getElementById('quiz-qnum').textContent = en
    ? `Question ${qIdx + 1} / ${activeQuizQs.length}`
    : `ചോദ്യം ${qIdx + 1} / ${activeQuizQs.length}`;
  document.getElementById('quiz-qtext').textContent = item.q;
  document.getElementById('quiz-progress').style.width = `${((qIdx + 1) / activeQuizQs.length) * 100}%`;
  document.getElementById('quiz-opts').innerHTML = item.opts.map((o, i) => `
    <button onclick="pickOpt(${i})" id="qopt-${i}"
      class="w-full text-left px-4 py-3 rounded-2xl border-2 border-slate-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/40 font-semibold text-slate-800 transition flex items-center justify-between gap-2 text-sm sm:text-base">
      <span>${o.t}</span><span class="q-ico text-lg shrink-0"></span>
    </button>`).join('');
  document.getElementById('quiz-fb').className = 'hidden rounded-2xl p-3.5 text-sm';
  document.getElementById('quiz-next-btn').classList.add('hidden');
}

function pickOpt(i) {
  if (qLocked) return;
  qLocked = true;
  const item = activeQuizQs[qIdx];
  const ok = Boolean(item.opts[i].ok);
  const en = isEn();
  if (ok) { qScore++; document.getElementById('quiz-score').textContent = qScore; playChime('success'); }
  else { playChime('hint'); }

  item.opts.forEach((o, idx) => {
    const b = document.getElementById(`qopt-${idx}`);
    b.disabled = true;
    if (o.ok) { b.classList.add('border-emerald-500', 'bg-emerald-50', 'text-emerald-900'); b.querySelector('.q-ico').textContent = '✅'; }
    else if (idx === i && !ok) { b.classList.add('border-orange-400', 'bg-orange-50', 'text-orange-900'); b.querySelector('.q-ico').textContent = '❌'; }
  });
  const fb = document.getElementById('quiz-fb');
  fb.classList.remove('hidden');
  fb.classList.add(ok ? 'bg-emerald-50' : 'bg-orange-50', 'border', ok ? 'border-emerald-200' : 'border-orange-200', ok ? 'text-emerald-900' : 'text-orange-900');
  fb.innerHTML = ok ? `<strong>⭐ ശരിയുത്തരം!</strong> ${item.exp}` : `<strong>സാരമില്ല, പഠിക്കാം!</strong> ${item.exp}`;
  const nb = document.getElementById('quiz-next-btn');
  nb.textContent = qIdx === activeQuizQs.length - 1
    ? (en ? 'View Certificate 🏆' : 'സർട്ടിഫിക്കറ്റ് കാണാം 🏆')
    : (en ? 'Next Question →' : 'അടുത്ത ചോദ്യം →');
  nb.classList.remove('hidden');
}

function nextQuizQ() {
  if (qIdx < activeQuizQs.length - 1) { qIdx++; renderQuiz(); return; }

  const en = isEn();
  const total = activeQuizQs.length;
  const pct = Math.round((qScore / Math.max(1, total)) * 100);
  const grade = getCertGrade(pct, en);
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  const certId = makeCertId();
  const recipientName = (profile.name || '').trim() || (en ? 'Dear Learner' : 'പ്രിയ കൂട്ടുകാരൻ');
  const tierLabel = getQuizTierLabel(getUserTier(), en);

  lastCertData = { name: recipientName, score: qScore, total, pct, grade, dateStr, certId, roundNum: quizRoundNum, tierLabel };

  profile.stars += qScore;
  saveProfile();
  applyProfileUI();
  playChime('cheer');

  document.getElementById('quiz-active').classList.add('hidden');
  document.getElementById('quiz-result').classList.remove('hidden');
  document.getElementById('cert-name-display').textContent = recipientName;
  document.getElementById('quiz-final-score').textContent = `${qScore} / ${total}`;
  const pctEl = document.getElementById('cert-percent');
  if (pctEl) pctEl.textContent = `${pct}%`;
  const gradeEl = document.getElementById('cert-grade');
  if (gradeEl) gradeEl.textContent = grade;
  const dateEl = document.getElementById('cert-date');
  if (dateEl) dateEl.textContent = dateStr;
  const idEl = document.getElementById('cert-id');
  if (idEl) idEl.textContent = certId;
  const titlePill = document.getElementById('cert-title-pill');
  if (titlePill) titlePill.textContent = en ? 'Certificate of Excellence' : 'പ്രശസ്തി പത്രം';
  const presentedEl = document.getElementById('cert-presented-to');
  if (presentedEl) {
    presentedEl.textContent = en
      ? 'This certificate is proudly presented to'
      : 'ഈ സർട്ടിഫിക്കറ്റ് അഭിമാനപൂർവ്വം സമർപ്പിക്കുന്നത്';
  }
  document.getElementById('quiz-res-sub').textContent = en
    ? `for completing ${tierLabel} • Round ${quizRoundNum} (${total} questions) of the Shafi'i Fiqh Quiz on el-fiqh.EC.`
    : `el-fiqh.EC ശാഫിഈ ഫിഖ്ഹ് ക്വിസ്സിലെ ${tierLabel} • റൗണ്ട് ${quizRoundNum} (${total} ചോദ്യങ്ങൾ) വിജയകരമായി പൂർത്തിയാക്കിയതിന്.`;

  const layer = document.getElementById('confetti-layer');
  const cols = ['#059669', '#D4AF37', '#EF5A29', '#F59E0B', '#0F4C49'];
  layer.innerHTML = Array.from({ length: 28 }).map((_, i) => `<div class="confetti-bit absolute top-0 w-2.5 h-4 rounded-sm" style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-delay:${(Math.random() * 0.6).toFixed(2)}s;"></div>`).join('');
}

function startNextQuizRound() {
  document.getElementById('confetti-layer').innerHTML = '';
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-active').classList.remove('hidden');
  prepareQuiz(true);
}

function restartQuiz() {
  document.getElementById('confetti-layer').innerHTML = '';
  document.getElementById('quiz-result').classList.add('hidden');
  document.getElementById('quiz-active').classList.remove('hidden');
  prepareQuiz(false);
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCertTextWrapped(ctx, text, cx, y, maxW, lineH) {
  const words = String(text || '').split(' ');
  let line = '', curY = y;
  words.forEach((word, i) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, cx, curY);
      line = word;
      curY += lineH;
    } else {
      line = test;
    }
    if (i === words.length - 1 && line) ctx.fillText(line, cx, curY);
  });
  return curY;
}

async function downloadCertificatePng() {
  const en = isEn();
  const data = lastCertData || {
    name: (profile.name || '').trim() || (en ? 'Dear Learner' : 'പ്രിയ കൂട്ടുകാരൻ'),
    score: qScore,
    total: activeQuizQs.length || QUIZ_ROUND_SIZE,
    pct: activeQuizQs.length ? Math.round((qScore / activeQuizQs.length) * 100) : 0,
    grade: getCertGrade(activeQuizQs.length ? Math.round((qScore / activeQuizQs.length) * 100) : 0, en),
    dateStr: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    certId: document.getElementById('cert-id')?.textContent || makeCertId(),
    roundNum: quizRoundNum || 1
  };
  // Always reflect latest edited profile name if user updated it
  data.name = (profile.name || '').trim() || data.name;

  try { if (document.fonts && document.fonts.ready) await document.fonts.ready; } catch (e) {}

  const W = 1600, H = 1130;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Outer deep emerald background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#0F4C49');
  bgGrad.addColorStop(0.5, '#093432');
  bgGrad.addColorStop(1, '#0F4C49');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle gold outer border
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 6;
  drawRoundedRect(ctx, 22, 22, W - 44, H - 44, 28);
  ctx.stroke();

  // Inner ivory parchment surface
  const pGrad = ctx.createRadialGradient(W / 2, 320, 80, W / 2, H / 2, 920);
  pGrad.addColorStop(0, '#FFFFFF');
  pGrad.addColorStop(0.62, '#FFFDF5');
  pGrad.addColorStop(1, '#F8F0DA');
  ctx.fillStyle = pGrad;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 22);
  ctx.fill();

  // Crisp gold inner frame + dashed pinstripe
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  drawRoundedRect(ctx, 48, 48, W - 96, H - 96, 22);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([12, 8]);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.65)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 74, 74, W - 148, H - 148, 16);
  ctx.stroke();
  ctx.restore();

  // Corner L-flourishes
  const drawCorner = (x, y, sx, sy) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sx, sy);
    ctx.strokeStyle = '#B8891E';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 56); ctx.lineTo(0, 0); ctx.lineTo(56, 0);
    ctx.stroke();
    ctx.fillStyle = '#D4AF37';
    ctx.beginPath(); ctx.arc(14, 14, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };
  drawCorner(92, 92, 1, 1);
  drawCorner(W - 92, 92, -1, 1);
  drawCorner(92, H - 92, 1, -1);
  drawCorner(W - 92, H - 92, -1, -1);

  // Faint background Islamic 8-point watermark
  ctx.save();
  ctx.translate(W / 2, H / 2 + 10);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.09)';
  ctx.lineWidth = 4;
  ctx.strokeRect(-210, -210, 420, 420);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-210, -210, 420, 420);
  ctx.restore();

  // Bismillah
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F4C49';
  ctx.font = '700 42px "Amiri", serif';
  ctx.fillText('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', W / 2, 165);

  // Emblem: 8-point gold star + emerald circle + crescent
  ctx.save();
  ctx.translate(W / 2, 250);
  ctx.fillStyle = 'rgba(212, 175, 55, 0.24)';
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const rad = (i % 2 === 0 ? 58 : 42);
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0F4C49';
  ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 3; ctx.stroke();
  // Crescent
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0F4C49';
  ctx.beginPath(); ctx.arc(8, -4, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.beginPath(); ctx.arc(14, -9, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Brand + Subtitle
  ctx.fillStyle = '#9A7418';
  ctx.font = '700 22px "Anek Malayalam", sans-serif';
  ctx.fillText('EL-FIQH.EC  •  CERTIFICATE OF ACHIEVEMENT', W / 2, 344);

  // Title Pill
  const pillW = 470, pillH = 66, pillX = (W - pillW) / 2, pillY = 368;
  const pillGrad = ctx.createLinearGradient(pillX, 0, pillX + pillW, 0);
  pillGrad.addColorStop(0, '#0F4C49');
  pillGrad.addColorStop(0.5, '#176B66');
  pillGrad.addColorStop(1, '#0F4C49');
  ctx.fillStyle = pillGrad;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 33);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 32px "Anek Malayalam", sans-serif';
  ctx.fillText(en ? 'CERTIFICATE OF EXCELLENCE' : 'പ്രശസ്തി പത്രം', W / 2, pillY + 44);

  // Presented to
  ctx.fillStyle = '#475569';
  ctx.font = '500 26px "Anek Malayalam", sans-serif';
  ctx.fillText(en ? 'This certificate is proudly presented to' : 'ഈ സർട്ടിഫിക്കറ്റ് അഭിമാനപൂർവ്വം സമർപ്പിക്കുന്നത്', W / 2, 488);

  // Recipient Name (large emerald bold)
  ctx.fillStyle = '#064E3B';
  ctx.font = '800 72px "Anek Malayalam", sans-serif';
  ctx.fillText(data.name, W / 2, 578);

  // Gold divider line under name
  const divGrad = ctx.createLinearGradient(W / 2 - 280, 0, W / 2 + 280, 0);
  divGrad.addColorStop(0, 'rgba(212,175,55,0)');
  divGrad.addColorStop(0.5, 'rgba(212,175,55,1)');
  divGrad.addColorStop(1, 'rgba(212,175,55,0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(W / 2 - 280, 602, 560, 4);

  // Description
  ctx.fillStyle = '#334155';
  ctx.font = '500 27px "Anek Malayalam", sans-serif';
  const tLabel = data.tierLabel || getQuizTierLabel(getUserTier(), en);
  const desc = en
    ? `for successfully completing ${tLabel} • Round ${data.roundNum} (${data.total} Questions) of the Shafi'i Fiqh Quiz on el-fiqh.EC`
    : `el-fiqh.EC ശാഫിഈ ഫിഖ്ഹ് ക്വിസ്സിലെ ${tLabel} • റൗണ്ട് ${data.roundNum} (${data.total} ചോദ്യങ്ങൾ) വിജയകരമായി പൂർത്തിയാക്കിയതിന്`;
  drawCertTextWrapped(ctx, desc, W / 2, 656, 1140, 42);

  // Score Box
  const sbW = 780, sbH = 114, sbX = (W - sbW) / 2, sbY = 724;
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(ctx, sbX, sbY, sbW, sbH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.85)';
  ctx.lineWidth = 3;
  ctx.stroke();

  const cols = [
    { label: 'SCORE', val: `${data.score} / ${data.total}`, color: '#0F4C49' },
    { label: 'PERCENTAGE', val: `${data.pct}%`, color: '#B45309' },
    { label: 'GRADE', val: data.grade.replace(/^[^\w\u0D00-\u0D7F]+/, '').trim(), color: '#047857' }
  ];
  cols.forEach((c, idx) => {
    const cx = sbX + (sbW / 3) * idx + sbW / 6;
    if (idx > 0) {
      ctx.fillStyle = 'rgba(212, 175, 55, 0.45)';
      ctx.fillRect(sbX + (sbW / 3) * idx, sbY + 22, 2, sbH - 44);
    }
    ctx.fillStyle = '#64748B';
    ctx.font = '700 16px "Anek Malayalam", sans-serif';
    ctx.fillText(c.label, cx, sbY + 40);
    ctx.fillStyle = c.color;
    ctx.font = idx === 2 ? '800 28px "Anek Malayalam", sans-serif' : '800 36px "Anek Malayalam", sans-serif';
    ctx.fillText(c.val, cx, sbY + 86);
  });

  // Footer rule
  ctx.fillStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.fillRect(160, 886, W - 320, 2);

  // Left: Date
  ctx.textAlign = 'left';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 16px "Anek Malayalam", sans-serif';
  ctx.fillText('DATE', 180, 926);
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 26px "Anek Malayalam", sans-serif';
  ctx.fillText(data.dateStr, 180, 962);

  // Center: Official Gold Seal
  ctx.textAlign = 'center';
  const sealX = W / 2, sealY = 944;
  ctx.fillStyle = '#FEF3C7';
  drawRoundedRect(ctx, sealX - 135, sealY - 34, 270, 68, 34);
  ctx.fill();
  ctx.strokeStyle = '#D4AF37'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#0F4C49';
  ctx.beginPath(); ctx.arc(sealX - 88, sealY, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FDE68A';
  ctx.font = '800 24px sans-serif';
  ctx.fillText('✓', sealX - 88, sealY + 9);
  ctx.fillStyle = '#0F4C49';
  ctx.font = '800 21px "Anek Malayalam", sans-serif';
  ctx.fillText('el-fiqh.EC Verified', sealX + 22, sealY + 7);

  // Right: Certificate ID
  ctx.textAlign = 'right';
  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 16px "Anek Malayalam", sans-serif';
  ctx.fillText('CERTIFICATE ID', W - 180, 926);
  ctx.fillStyle = '#1E293B';
  ctx.font = '700 24px monospace';
  ctx.fillText(data.certId, W - 180, 962);

  // Source citation bottom line
  ctx.textAlign = 'center';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 20px "Anek Malayalam", sans-serif';
  ctx.fillText("ഫത്ഹുൽ മുഈൻ (ശാഫിഈ മദ്ഹബ്) & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി • el-fiqh.EC", W / 2, 1030);

  const safeName = data.name.replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 32) || 'learner';
  const fileName = `el-fiqh-EC-certificate-${safeName}-R${data.roundNum}.png`;

  const triggerDownload = (url, revoke = false) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revoke) setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(en ? 'Certificate downloaded! 🎉' : 'സർട്ടിഫിക്കറ്റ് ഡൗൺലോഡ് ചെയ്തു! 🎉');
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(URL.createObjectURL(blob), true);
      else triggerDownload(canvas.toDataURL('image/png'), false);
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'), false);
  }
}

// ============================================================================
// 11. FULL 15-LESSON CUMULATIVE SYLLABUS + AGE-FILTERED Q&A + STUDY GUIDE
// ============================================================================
function switchMasalaSub(sub) {
  ['syllabus', 'qa', 'guide'].forEach(k => {
    document.getElementById(`msub-${k}`).classList.toggle('active', k === sub);
    document.getElementById(`mpanel-${k}`).classList.toggle('hidden', k !== sub);
  });
}

const syllabusLessons = [
  // ---------- LEVEL 1 (< 9) ----------
  {
    id: 'syl_01', tier: 1, title: '1. ഇസ്ലാമിക വിധികൾ (അൽ-അഹ്കാമുശ്ശർഇയ്യ)',
    html: `<p>മനുഷ്യന്റെ കർമ്മങ്ങളുമായി ബന്ധപ്പെട്ട മതവിധികൾ പ്രധാനമായും അഞ്ചാണ്:</p>
      <div class="syl-table-wrap"><table class="syl-table">
        <thead><tr><th>വിധി</th><th>നിർവ്വചനം</th><th>ഉദാഹരണം</th></tr></thead>
        <tbody>
          <tr><td><strong>വാജിബ് / ഫർള് (നിർബന്ധം)</strong></td><td>ചെയ്താൽ പ്രതിഫലം ലഭിക്കുകയും ഉപേക്ഷിച്ചാൽ ശിക്ഷ ലഭിക്കുകയും ചെയ്യുന്നത്. (ഫർളു ഐൻ: വ്യക്തിപരമായി നിർബന്ധം; ഫർളു കിഫായ: സമൂഹത്തിൽ ചിലർ ചെയ്‌താൽ മതിയാകുന്നത്).</td><td>അഞ്ചു നേരത്തെ നിസ്‌കാരം, റമളാൻ നോമ്പ്; മയ്യിത്ത് നിസ്കാരം (കിഫായ).</td></tr>
          <tr><td><strong>മൻദൂബ് / സുന്നത്ത് (ഐച്ഛികം)</strong></td><td>ചെയ്താൽ പ്രതിഫലം ലഭിക്കുകയും ഉപേക്ഷിച്ചാൽ ശിക്ഷ ഇല്ലാത്തതുമായ കാര്യം.</td><td>വിത്ർ നിസ്കാരം, ളുഹാ, തഹിയ്യത്ത് നിസ്കാരം.</td></tr>
          <tr><td><strong>ഹറാം (നിഷിദ്ധം)</strong></td><td>ഉപേക്ഷിച്ചാൽ പ്രതിഫലവും ചെയ്‌താൽ ശിക്ഷയും ലഭിക്കുന്ന കാര്യം.</td><td>മാതാപിതാക്കളെ ധിക്കരിക്കൽ, വ്യഭിചാരം, മദ്യപാനം.</td></tr>
          <tr><td><strong>മക്റൂഹ് (അനിഷ്ടകരം)</strong></td><td>ഉപേക്ഷിച്ചാൽ പ്രതിഫലം ലഭിക്കുകയും ചെയ്‌താൽ ശിക്ഷ ഇല്ലാത്തതുമായ കാര്യം. (കറാഹത്തു തൻസീഹ്, കറാഹത്തു തഹ്‌രീം എന്നിങ്ങനെ രണ്ടുവിധം).</td><td>പള്ളിയിൽ പ്രവേശിച്ചാൽ തഹിയ്യത്ത് നിസ്കരിക്കാതെ ഇരിക്കൽ.</td></tr>
          <tr><td><strong>മുബാഹ് / ഹലാൽ (അനുവദനീയം)</strong></td><td>ചെയ്യുന്നതിനോ ഉപേക്ഷിക്കുന്നതിനോ പ്രത്യേക പ്രതിഫലമോ ശിക്ഷയോ ഇല്ലാത്തത്.</td><td>പാൽ കുടിക്കൽ, അനുവദനീയമായ ഭക്ഷണം കഴിക്കൽ.</td></tr>
        </tbody>
      </table></div>`
  },
  {
    id: 'syl_02', tier: 1, title: '2. ശുദ്ധീകരണവും വെള്ളവും (അത്ത്വഹാറത്ത്)',
    html: `<p><strong>ത്വഹാറത്ത്:</strong> ചെറിയ അശുദ്ധി (ഹദസ് അസ്‌ഗർ - വുളു കൊണ്ട് നീങ്ങുന്നത്), വലിയ അശുദ്ധി (ഹദസ് അക്‌ബർ - കുളി കൊണ്ട് നീങ്ങുന്നത്), നജസ് (മലിനവസ്തു) എന്നിവയിൽ നിന്നുള്ള ശുദ്ധീകരണം.</p>
      <p><strong>മുത്ലഖായ വെള്ളം (ത്വഹൂർ):</strong> സ്വയം ശുദ്ധിയുള്ളതും മറ്റുള്ളവയെ ശുദ്ധിയാക്കാൻ കഴിവുള്ളതുമായ വെള്ളം. മഴവെള്ളം, കടൽവെള്ളം, നദീജലം, കിണർ വെള്ളം എന്നിവ ഇതിൽപ്പെടുന്നു.</p>
      <p><strong>ശുദ്ധീകരണത്തിന് പറ്റാത്ത വെള്ളം:</strong> പനിനീർ പോലെ പേരിൽ മാറ്റം വന്ന വെള്ളം, നജസ് കലർന്ന വെള്ളം, ഫർളായ ശുദ്ധീകരണത്തിന് ഉപയോഗിച്ച വെള്ളം (മുസ്‌തഅ്‌മൽ), മഷി/മാവ് പോലുള്ളവ കലർന്ന് വെള്ളം എന്ന പേര് നഷ്‌ടപ്പെട്ടത്.</p>
      <p><strong>നജസ് ശുദ്ധീകരണം:</strong> നായ, പന്നി എന്നിവയുടെ നജസ് (മുഗല്ലള) ഏഴു തവണ കഴുകണം (അതിൽ ഒന്ന് ശുദ്ധമായ മണ്ണു കലർന്ന വെള്ളമായിരിക്കണം). സാധാരണ നജസുകൾ (മുതവസ്സിത) നിറവും മണവും രുചിയും നീങ്ങുംവിധം വെള്ളമൊഴിച്ച് കഴുകണം. കഴുകാൻ പ്രയാസമായി നിറമോ മണമോ ഒന്നു മാത്രം ശേഷിച്ചാൽ വിരോധമില്ല; രുചി നീങ്ങണം (ഫത്ഹുൽ മുഈൻ, പേജ് 90).</p>`
  },
  {
    id: 'syl_03', tier: 1, title: '3. വുളു (അൽ-വുളൂഅ്)',
    html: `<p><strong>വുളുവിന്റെ 6 ഫർളുകൾ:</strong></p>
      <ol>
        <li><strong>നിയ്യത്ത്:</strong> മുഖം കഴുകുന്നതിനോടൊപ്പം മനസ്സിൽ കരുതുക ("വുളു നിർവ്വഹിക്കാൻ ഞാൻ കരുതുന്നു").</li>
        <li><strong>മുഖം കഴുകൽ:</strong> നീളത്തിൽ തലമുടി മുളക്കുന്ന സ്ഥലം മുതൽ താടിയെല്ലിന്റെ അറ്റം വരെയും, വീതിയിൽ ഒരു ചെവി മുതൽ മറ്റേ ചെവി വരെയും.</li>
        <li><strong>ഇരുകൈകൾ കഴുകൽ:</strong> കൈമുട്ടുകൾ ഉൾപ്പെടെ മുഴുവൻ ഭാഗവും.</li>
        <li><strong>തല തടവൽ:</strong> തലയുടെ അല്പഭാഗമെങ്കിലും നനഞ്ഞ കൈകൊണ്ട് തടവുക.</li>
        <li><strong>ഇരുകാലുകൾ കഴുകൽ:</strong> ഞെരിയാണി ഉൾപ്പെടെ മുഴുവൻ ഭാഗവും.</li>
        <li><strong>തർത്തീബ്:</strong> മേൽപറഞ്ഞ ക്രമം പാലിക്കുക.</li>
      </ol>
      <p><strong>വുളുവില്ലാത്തപ്പോൾ നിഷിദ്ധമായ 6 കാര്യങ്ങൾ:</strong> 1) നിസ്കാരം (ഫർളും സുന്നത്തും), 2) ത്വവാഫ്, 3) സജദ (തിലാവത്തിന്റെയും ശുക്റിന്റെയും), 4) ജുമുഅ ഖുതുബ, 5) മുസ്ഹഫ് ചുമക്കൽ, 6) മുസ്ഹഫ് തൊടൽ.</p>
      <p><strong>പ്രധാന സുന്നത്തുകൾ:</strong> ബിസ്‌മി ചൊല്ലൽ, മിസ്‌വാക്ക്, വലതുഭാഗം മുന്തിക്കൽ, മൂന്ന് തവണ കഴുകൽ, വുളുവിന് ശേഷമുള്ള ദിക്റും 2 റക്അത്ത് സുന്നത്തും.</p>`
  },
  {
    id: 'syl_04', tier: 1, title: '4. നിസ്കാരം: അടിസ്ഥാന പാഠങ്ങൾ',
    html: `<p><strong>പ്രധാന ശർത്തുകൾ (നിബന്ധനകൾ):</strong> ചെറിയ-വലിയ അശുദ്ധിയിൽ നിന്ന് ശുദ്ധിയാകൽ, ശരീരത്തിലും വസ്ത്രത്തിലും സ്ഥലത്തും നജസില്ലാതിരിക്കൽ, ഔറത്ത് മറക്കൽ, നിസ്‌കാര സമയം അറിഞ്ഞിരിക്കൽ, ഖിബ്ലക്ക് മുന്നിടൽ.</p>
      <p><strong>ബാങ്കും ഇഖാമത്തും:</strong> അഞ്ചു നേരത്തെ നിസ്‌കാരങ്ങൾക്ക് ബാങ്കും ഇഖാമത്തും സുന്നത്താണ്. ക്രമവും തുടർച്ചയും പാലിച്ച് ഒരാൾ തന്നെ ചൊല്ലണം.</p>
      <p><strong>നിസ്കാരത്തിൽ ഒഴിവാക്കേണ്ടവ (മക്റൂഹുകൾ):</strong> ആവശ്യമില്ലാതെ മുഖം തിരിച്ചുനോക്കൽ, ആകാശത്തേക്ക് നോക്കൽ, ശ്രദ്ധ തെറ്റിക്കുന്ന ചിത്രങ്ങളുള്ള വസ്ത്രത്തിലോ സ്ഥലത്തോ നോക്കൽ, അരക്കെട്ടിൽ കൈവെക്കൽ, വായ പൊത്തൽ.</p>
      <p><strong>ജമാഅത്ത് മര്യാദകൾ:</strong> ശാന്തതയോടെ പള്ളിയിലേക്ക് നടന്നുപോകൽ, ഇമാമിനെ കൃത്യമായി പിന്തുടരൽ (ഇമാമിന് മുമ്പേ തക്ബീറോ റുകൂഓ സുജൂദോ ചെയ്യാതിരിക്കൽ).</p>`
  },

  // ---------- LEVEL 2 (9–15) ----------
  {
    id: 'syl_05', tier: 2, title: '5. വുളു വിശദാംശങ്ങളും സംശയ നിവാരണവും',
    html: `<p><strong>വുളു മുറിയുന്ന കാര്യങ്ങൾ:</strong> മുൻ-പിൻ ദ്വാരങ്ങളിലൂടെ വല്ലതും പുറപ്പെടൽ, നിതംബം ഉറപ്പിച്ചിരിക്കാതെയുള്ള ഉറക്കം, ബുദ്ധി നീങ്ങൽ (മയക്കം, ഭ്രാന്ത്), മുൻ-പിൻ ദ്വാരങ്ങളിൽ കൈപ്പത്തി കൊണ്ട് തൊടൽ, അന്യസ്ത്രീ-പുരുഷന്മാർ തമ്മിൽ മറയില്ലാതെ തൊലി സ്‌പർശിക്കൽ (നിർബന്ധിച്ചാലും വികാരമില്ലെങ്കിലും രണ്ടുപേരുടെയും വുളു മുറിയും; മുടി, പല്ല്, നഖം, കണ്ണിന്റെ ഉൾഭാഗം, മഹ്റമുകൾ എന്നിവ തൊട്ടാൽ മുറിയില്ല).</p>
      <p><strong>വുളുവിലെ സംശയങ്ങൾ (അശ്ശക്കു ഫിത്ത്വഹാറ):</strong> വുളു ഉണ്ട് എന്ന് ഉറപ്പുള്ള ഒരാൾക്ക് അത് മുറിഞ്ഞോ എന്ന് സംശയിച്ചാൽ വുളു നഷ്‌ടപ്പെടില്ല. അതുപോലെ അശുദ്ധി ഉറപ്പുള്ളയാൾ വുളു എടുത്തോ എന്ന് സംശയിച്ചാൽ വുളു എടുക്കണം. തൊട്ടത് മുടിയാണോ തൊലിയാണോ, മഹ്റമാണോ അന്യയാണോ എന്ന് സംശയിച്ചാലും വുളു മുറിയില്ല.</p>
      <p><strong>വുളു സുന്നത്താകുന്ന സന്ദർഭങ്ങൾ:</strong> ഖുർആൻ പാരായണം, ഹദീസ് പഠനം, ദിക്ർ, പള്ളിയിൽ പ്രവേശിക്കൽ, ഉറങ്ങാൻ നേരം, അശുദ്ധിയുള്ളവൻ ഭക്ഷണം കഴിക്കുമ്പോഴും കുടിക്കുമ്പോഴും, ദേഷ്യം വരുമ്പോൾ.</p>`
  },
  {
    id: 'syl_06', tier: 2, title: '6. കുളി (അൽ-ഗുസ്‌ല്), ഹൈള്, നിഫാസ്, തയമ്മും',
    html: `<div class="syl-table-wrap"><table class="syl-table">
        <thead><tr><th>വിഷയം</th><th>പ്രധാന മസ്അലകൾ</th></tr></thead>
        <tbody>
          <tr><td><strong>കുളി (ഗുസ്‌ല്)</strong></td><td>2 ഫർളുകൾ: 1) നിയ്യത്ത് (വലിയ അശുദ്ധി ഉയർത്താൻ കരുതുക), 2) ശരീരത്തിലെ എല്ലാ ഭാഗത്തും (മുടിയും നഖവും ഉൾപ്പെടെ) വെള്ളമെത്തിക്കൽ. സുന്നത്തായ കുളികൾ: ജുമുഅ, രണ്ടു പെരുന്നാളുകൾ, ഗ്രഹണ നിസ്കാരം, ഇഅ്തികാഫ്, മയ്യിത്ത് കുളിപ്പിച്ച ശേഷം, പ്രായപൂർത്തിയായതിന് ശേഷം.</td></tr>
          <tr><td><strong>ഹൈള്, നിഫാസ്, ഇസ്തിഹാളത്ത്</strong></td><td>ഹൈളിലും നിഫാസിലും ജനാബത്തിൽ നിഷിദ്ധമായവയ്ക്ക് പുറമെ നോമ്പ്, ത്വലാഖ്, സംയോഗം, മുട്ടുപൊക്കിളിനിടയിലുള്ള ആസ്വാദനം എന്നിവ നിഷിദ്ധമാണ്. രക്തം നിന്നാൽ നോമ്പും ത്വലാഖും അനുവദനീയമാകും; എന്നാൽ സംയോഗം കുളിക്ക് ശേഷമേ അനുവദനീയമാകൂ. <strong>ഇസ്‌തിഹാളത്ത് (രോഗരക്തം):</strong> 9 വയസ്സിന് മുമ്പ് വരുന്നതോ, ചുരുങ്ങിയ ആർത്തവ കാലയളവിൽ (1 രാപ്പകൽ) കുറഞ്ഞതോ ആയ രക്തം. ഇത് നിസ്‌കാരത്തെയോ നോമ്പിനെയോ തടയില്ല; ഓരോ ഫർള് നിസ്‌കാരത്തിനും സമയം പ്രവേശിച്ച ശേഷം ഗുഹ്യസ്ഥാനം കഴുകി പഞ്ഞി/പാഡ് വെച്ച് കെട്ടി വുളു എടുത്ത് ഉടൻ നിസ്കരിക്കണം.</td></tr>
          <tr><td><strong>തയമ്മും</strong></td><td>6 ശർത്തുകൾ: 1) വെള്ളം ഉപയോഗിക്കാൻ കഴിയാത്ത അവസ്ഥ, 2) ആദ്യം നജസ് നീക്കൽ, 3) തയമ്മുമിന് മുമ്പ് ഖിബ്ല അറിയാൻ ശ്രമിക്കൽ, 4) നിസ്‌കാര സമയം പ്രവേശിച്ച ശേഷം ചെയ്യൽ, 5) പൊടിയുള്ള ശുദ്ധമായ മണ്ണ് ആയിരിക്കൽ, 6) രണ്ടടി (ഒന്നാമത്തേത് മുഖത്തിന്, രണ്ടാമത്തേത് കൈകൾക്ക്). ഒരു തയമ്മും കൊണ്ട് ഒരു ഫർള് നിസ്കാരം മാത്രമേ നിർവ്വഹിക്കാനാകൂ (സുന്നത്തുകളും ജനാസ നിസ്‌കാരവും എത്രയും ആകാം).</td></tr>
          <tr><td><strong>ഖുഫ്ഫയിൽ തടവൽ</strong></td><td>നാട്ടുകാരന് 1 രാവും പകലും, യാത്രക്കാരന് 3 രാവും പകലും. 5 ശർത്തുകൾ: പൂർണ്ണ ശുദ്ധിയോടെ ധരിക്കൽ, ഫർളായ ഭാഗം മറയ്ക്കൽ, ഖുഫ്‌ഫ ശുദ്ധിയുള്ളതാകൽ, വെള്ളം ഉള്ളിലേക്ക് കടക്കാതിരിക്കൽ, ആവശ്യങ്ങൾക്കായി നടക്കാൻ പറ്റുന്നതാകൽ.</td></tr>
        </tbody>
      </table></div>`
  },
  {
    id: 'syl_07', tier: 2, title: '7. നിസ്കാരത്തിലെ വിശദാംശങ്ങളും ആധുനിക മസ്അലകളും',
    html: `<p><strong>തർത്തീബും മറവിയും:</strong> റുക്‌നുകളിൽ ക്രമം തെറ്റിച്ചാൽ (ഉദാ: റുകൂഇന് മുമ്പ് സുജൂദ് ചെയ്‌താൽ) നിസ്‌കാരം ബാത്വിലാകും. മറവി കൊണ്ട് റുക്ന് ഒഴിവായാൽ അത് പരിഹരിക്കുകയും സഹ്‌വിന്റെ സുജൂദ് ചെയ്യുകയും വേണം.</p>
      <p><strong>സഹ്‌വിന്റെ സുജൂദ്:</strong> അബ്‌ആള് സുന്നത്തുകൾ (ഒന്നാം തശഹ്ഹുദ്, ഖുനൂത്ത് മുതലായവ) ഉപേക്ഷിച്ചാലോ, റക്അത്തുകളുടെ എണ്ണത്തിൽ സംശയിച്ചാലോ, സുന്നത്തായ കാര്യം മറന്ന് അധികരിപ്പിച്ചാലോ സലാം വീട്ടുന്നതിന് മുമ്പ് 2 സുജൂദ് ചെയ്യുക. മഅ്‌മൂമിന് ഇമാമിന്റെ മറവി ബാധകമാണ്; മഅ്‌മൂമിന്റെ മറവി ഇമാം വഹിക്കും.</p>
      <p><strong>തിലാവത്തിന്റെയും ശുക്റിന്റെയും സുജൂദ്:</strong> സുജൂദിന്റെ ആയത്ത് ഓതുമ്പോഴോ കേൾക്കുമ്പോഴോ നിസ്‌കാരത്തിന് അകത്തും പുറത്തും സുജൂദ് സുന്നത്താണ് (നിസ്‌കാരത്തിൽ ഇമാം ചെയ്‌താലല്ലാതെ മഅ്‌മൂം ചെയ്യരുത്). അനുഗ്രഹം ലഭിക്കുമ്പോഴോ ആപത്ത് നീങ്ങുമ്പോഴോ നിസ്കാരത്തിന് പുറത്ത് ശുക്‌റിന്റെ സുജൂദ് സുന്നത്താണ്.</p>
      <p><strong>യാത്രക്കാരന്റെയും വാഹനങ്ങളിലെയും നിസ്കാരം:</strong> സുന്നത്ത് നിസ്കാരങ്ങൾ യാത്രയിൽ വാഹനത്തിലിരുന്ന് (കാർ, ബസ്, വിമാനം, കപ്പൽ) നിർവ്വഹിക്കാം; തക്ബീറത്തുൽ ഇഹ്റാമിൽ മാത്രം സാധിക്കുമെങ്കിൽ ഖിബ്‌ലക്ക് മുന്നിടുകയും റുകൂഉം സുജൂദും തലകൊണ്ട് ആംഗ്യം കാണിക്കുകയും ചെയ്യാം. എന്നാൽ ഫർള് നിസ്‌കാരങ്ങളിൽ യാത്രക്കാരന് ഖിബ്‌ലക്ക് മുന്നിടലും റുക്‌നുകൾ പൂർത്തിയാക്കലും നിർബന്ധമാണ് (വാഹനത്തിൽ നിന്നിറങ്ങാൻ കടുത്ത പ്രയാസമോ കൂട്ടുകാരെ നഷ്‌ടപ്പെടുമെന്ന ഭയമോ ഇല്ലെങ്കിൽ). കപ്പലിൽ യാത്ര ചെയ്യുന്നവൻ നിസ്‌കാരം മുഴുവൻ ഖിബ്ലക്ക് മുന്നിട്ട് റുക്‌നുകൾ പൂർത്തിയാക്കണം.</p>
      <p><strong>സുന്നത്ത് നിസ്കാരങ്ങൾ:</strong> വിത്ർ (കുറഞ്ഞത് 1, പൂർണ്ണം 11 റക്അത്ത്), ളുഹാ (കുറഞ്ഞത് 2, ഉത്തമം 8, പരമാവധി 12), തഹിയ്യത്ത് (2 റക്അത്ത്), പെരുന്നാൾ നിസ്കാരം (ആദ്യ റക്അത്തിൽ 7-ഉം രണ്ടാം റക്അത്തിൽ 5-ഉം അധിക തക്ബീറുകൾ), ഗ്രഹണ നിസ്കാരം, മഴക്ക് വേണ്ടിയുള്ള നിസ്കാരം.</p>`
  },
  {
    id: 'syl_08', tier: 2, title: '8. നോമ്പും സകാത്തുൽ ഫിത്റും',
    html: `<p><strong>നോമ്പിന്റെ 4 ശർത്തുകൾ:</strong> ഇസ്‌ലാം, ശുദ്ധി (ഹൈള്/നിഫാസ് ഇല്ലാതിരിക്കൽ), പകൽ മുഴുവൻ ബുദ്ധിസ്ഥിരത, നോമ്പ് സ്വീകാര്യമായ ദിനമായിരിക്കൽ (പെരുന്നാൾ ദിനങ്ങളിലും അയ്യാമുത്തശ്‌രീഖിലും നോമ്പ് ഹറാമാണ്).</p>
      <p><strong>ഖളാഉം ഫിദ്‌യയും:</strong> കാരണത്തോടെ നോമ്പ് നഷ്‌ടപ്പെട്ടാൽ അടുത്ത റമളാനിന് മുമ്പ് ഖളാഅ് വീട്ടണം. മതിയായ കാരണമില്ലാതെ അടുത്ത റമളാൻ വരെ പിന്തിപ്പിച്ചാൽ ഖളാഇനൊപ്പം ഓരോ ദിവസത്തിനും ഒരു മുദ്ദ് (ഏകദേശം 800 ഗ്രാം) വീതം ഫിദ്‌യ നൽകണം.</p>
      <p><strong>സുന്നത്ത് നോമ്പുകൾ:</strong> അറഫ, ആശൂറാഅ് (മുഹറം 10), താസൂആഅ് (മുഹറം 9), ശവ്വാലിലെ 6 നോമ്പുകൾ, തിങ്കൾ-വ്യാഴം, അയ്യാമുൽ ബീള് (13, 14, 15).</p>
      <p><strong>സകാത്തുൽ ഫിത്ർ:</strong> റമളാനിലെ അവസാന സൂര്യാസ്‌തമയത്തിന് ശേഷം ജീവിച്ചിരിക്കുന്ന എല്ലാ മുസ്‌ലിംകൾക്കും (തന്റെയും ആശ്രിതരുടെയും പേരിൽ) 1 സ്വാഅ് (4 മുദ്ദ് = 3.2 കിലോഗ്രാം) നാട്ടിലെ പ്രധാന ഭക്ഷ്യധാന്യം നൽകൽ നിർബന്ധമാണ്. പെരുന്നാൾ നിസ്‌കാരത്തിന് മുമ്പ് നൽകലാണ് സുന്നത്ത്; പെരുന്നാൾ ദിനം അസ്‌തമിക്കുന്നത് വരെ പിന്തിപ്പിക്കൽ ഹറാമാണ്.</p>`
  },

  // ---------- LEVEL 3 (15+) ----------
  {
    id: 'syl_09', tier: 3, title: '9. ജനാസ വിധികളും ദാഇമുൽ ഹദസും',
    html: `<p><strong>ദാഇമുൽ ഹദസ് (നിരന്തര അശുദ്ധിയുള്ളവർ):</strong> നിസ്‌കാര സമയം പ്രവേശിച്ച ശേഷമേ വുളു എടുക്കാവൂ; ഒരു വുളു കൊണ്ട് ഒരു ഫർള് നിസ്കാരം മാത്രമേ പറ്റൂ. ഓരോ ഫർളിനും ഗുഹ്യസ്ഥാനം കഴുകി പഞ്ഞി/വസ്ത്രം മാറ്റിക്കെട്ടി ഉടൻ നിസ്കരിക്കണം.</p>
      <p><strong>ജനാസ (ഫർളു കിഫായ):</strong> മയ്യിത്ത് കുളിപ്പിക്കൽ, കഫൻ ചെയ്യൽ (കുറഞ്ഞത് ശരീരം മുഴുവൻ മറയുന്ന ഒരു വസ്ത്രം; ഉത്തമം പുരുഷന് 3 തുണികൾ), മയ്യിത്ത് നിസ്കാരം, മറവു ചെയ്യൽ. <strong>ശഹീദ്:</strong> കുളിപ്പിക്കലും നിസ്‌കരിക്കലും ഹറാമാണ്; രക്തക്കറയുള്ള വസ്ത്രത്തിൽ മറവു ചെയ്യണം. <strong>അലസിപ്പോയ കുഞ്ഞ് (സിഖ്ത്വ്):</strong> ജീവന്റെ ലക്ഷണം കണ്ടാൽ മുതിർന്നവരെപ്പോലെ എല്ലാം ചെയ്യണം; ആകൃതി വ്യക്തമായാൽ നിസ്‌കാരം ഒഴികെയുള്ളവയും, ആകൃതിയില്ലെങ്കിൽ തുണിയിൽ പൊതിഞ്ഞ് മറവു ചെയ്യലും വേണം.</p>
      <p><strong>മയ്യിത്ത് നിസ്കാരത്തിന്റെ 7 റുക്‌നുകൾ:</strong> 1) നിയ്യത്ത്, 2) കഴിവുള്ളവൻ നിൽക്കൽ, 3) 4 തക്ബീറുകൾ, 4) ഫാതിഹ (ആദ്യ തക്ബീറിന് ശേഷം), 5) നബി(സ)യുടെ മേലുള്ള സ്വലാത്ത് (രണ്ടാം തക്ബീറിന് ശേഷം), 6) മയ്യിത്തിന് വേണ്ടിയുള്ള ദുആ (മൂന്നാം തക്ബീറിന് ശേഷം), 7) സലാം.</p>
      <p><strong>നിഷിദ്ധമായവ:</strong> ഒപ്പാരി (നിയാഹത്ത്), മുഖത്തടിക്കൽ, വസ്ത്രം കീറൽ എന്നിവ ഹറാമാണ്. അനുശോചനം (തഅ്‌സിയത്ത്) സുന്നത്താണ്.</p>`
  },
  {
    id: 'syl_10', tier: 3, title: '10. സകാത്ത്: സമ്പൂർണ്ണ വിധികൾ',
    html: `<div class="syl-table-wrap"><table class="syl-table">
        <thead><tr><th>സകാത്ത് ഇനം</th><th>നിസാബ് (പരിധി)</th><th>നൽകേണ്ട വിഹിതവും നിബന്ധനയും</th></tr></thead>
        <tbody>
          <tr><td><strong>സ്വർണ്ണം, വെള്ളി, കറൻസി</strong></td><td>സ്വർണ്ണം: 85 ഗ്രാം (20 മിസ്ഖാൽ). വെള്ളി: 595 ഗ്രാം (200 ദിർഹം). കറൻസി: സ്വർണ്ണത്തിന്റെ / വെള്ളിയുടെ മൂല്യത്തിന് തുല്യമായത്.</td><td>ഒരു വർഷം (ഹൗൽ) പൂർത്തിയായാൽ 2.5% (1/40). നിയ്യത്ത് നിർബന്ധമാണ്.</td></tr>
          <tr><td><strong>കച്ചവടച്ചരക്കുകൾ</strong></td><td>വർഷാവസാനത്തെ മൂല്യം സ്വർണ്ണം/വെള്ളി നിസാബിന് തുല്യമാകണം.</td><td>കച്ചവട വർഷാവസാനം വിലയിരുത്തി 2.5% നൽകണം.</td></tr>
          <tr><td><strong>കൃഷിയും ധാന്യങ്ങളും</strong></td><td>300 സ്വാഅ് (തൊലിയോടു കൂടിയ നെല്ല് പോലുള്ളവ 600 സ്വാഅ്).</td><td>മഴവെള്ളം കൊണ്ടാണെങ്കിൽ 10% (ഉശ്ർ), ചെലവെടുത്ത് നനച്ചതാണെങ്കിൽ 5%. വർഷം തികയേണ്ടതില്ല.</td></tr>
          <tr><td><strong>ഖനിയും നിധിയും (മഅ്ദിൻ, രികാസ്)</strong></td><td>സ്വർണ്ണം/വെള്ളി നിസാബിന് തുല്യമാകണം.</td><td>ഖനിയിൽ നിന്ന് 2.5%; ജാഹിലിയ്യാ നിധിയിൽ (രികാസ്) നിന്ന് 20% (ഖുമുസ്) ഉടനെ നൽകണം.</td></tr>
        </tbody>
      </table></div>`
  },
  {
    id: 'syl_11', tier: 3, title: '11. ഹജ്ജും ഉംറയും',
    html: `<p><strong>ഹജ്ജിന്റെ 6 റുക്‌നുകൾ:</strong> 1) ഇഹ്റാം, 2) അറഫയിൽ നിൽക്കൽ, 3) ത്വവാഫുൽ ഇഫാള, 4) സഫാ-മർവയ്ക്കിടയിലെ സഅ്‌യ്, 5) മുടി നീക്കൽ (കുറഞ്ഞത് 3 മുടി), 6) ഭൂരിഭാഗം റുക്‌നുകളിലും ക്രമം (തർത്തീബ്). (റുക്‌ന് ഒഴിവായാൽ പ്രായശ്ചിത്തം കൊണ്ട് പരിഹരിക്കപ്പെടില്ല; ഹജ്ജ് പൂർത്തിയാകില്ല).</p>
      <p><strong>ഹജ്ജിന്റെ 5 വാജിബുകൾ:</strong> 1) മീഖാത്തിൽ നിന്ന് ഇഹ്റാം ചെയ്യൽ, 2) മുസ്‌ദലിഫയിൽ രാപാർക്കൽ, 3) അയ്യാമുത്തശ്‌രീഖിൽ മിനായിൽ രാപാർക്കൽ, 4) ജംറകളിൽ കല്ലേറ്, 5) വിടവാങ്ങൽ ത്വവാഫ് (ത്വവാഫുൽ വദാഅ്). (വാജിബ് ഒഴിവായാൽ 'ദം'/ബലി വഴി പരിഹരിക്കാം).</p>
      <p><strong>ഉംറയുടെ 5 റുക്‌നുകൾ:</strong> ഇഹ്റാം, ത്വവാഫ്, സഅ്‌യ്, മുടി നീക്കൽ, തർത്തീബ്.</p>
      <p><strong>ഇഹ്റാമിൽ നിഷിദ്ധമായവ:</strong> പുരുഷന് തുന്നിയ വസ്ത്രവും തല മറക്കലും; സ്ത്രീക്ക് മുഖം മറക്കലും കയ്യുറയും. ഇരുവർക്കും: സുഗന്ധം, എണ്ണ തേക്കൽ (തലയിലും താടിയിലും), നഖവും മുടിയും നീക്കൽ, വേട്ടയാടൽ, വിവാഹം, സംയോഗം (ഹജ്ജ് അസാധുവാകും; ഒട്ടകം ഫിദ്‌യ നൽകണം).</p>`
  },
  {
    id: 'syl_12', tier: 3, title: '12. സാമ്പത്തിക ഇടപാടുകൾ (അൽ-മുആമലാത്ത്)',
    html: `<p><strong>കച്ചവടവും ആധുനിക രൂപങ്ങളും:</strong> ഈജാബ്-ഖബൂൽ വഴി കച്ചവടം സാധുവാകും. എഴുത്ത്, ഫോൺ സംഭാഷണം എന്നിവയിലൂടെയുള്ള കച്ചവടം (കിനായയായി) നിയ്യത്തോടെ സാധുവാകും. മുആത്വാത്ത് (പണം നൽകി സാധനം എടുക്കൽ) പതിവായ ഇടപാടുകളിൽ അനുവദനീയമാണെന്ന് പ്രമുഖ പണ്ഡിതർ അഭിപ്രായപ്പെടുന്നു. <strong>ഖിയാറുകൾ (റദ്ദാക്കാനുള്ള അവകാശം):</strong> ഖിയാറുൽ മജ്‌ലിസ് (സദസ്സിൽ പിരിയുന്നത് വരെ), ഖിയാറുശ്ശർത്വ് (3 ദിവസം വരെ), ഖിയാറുൽ ഐബ് (ന്യൂനത കണ്ടാൽ).</p>
      <p><strong>പലിശയുടെ (രിബാ) 4 ഇനങ്ങൾ</strong> (ഭക്ഷ്യവസ്തുക്കളും സ്വർണ്ണം-വെള്ളി/കറൻസികളും):</p>
      <ol>
        <li><strong>രിബൽ ഫള്ൽ:</strong> ഒരേ ഇനം കൈമാറുമ്പോൾ അളവിലോ തൂക്കത്തിലോ കൂടുതൽ വാങ്ങൽ.</li>
        <li><strong>രിബൽ യദ്:</strong> കൈമാറ്റം പൂർത്തിയാകുന്നതിന് മുമ്പ് സദസ്സിൽ നിന്ന് പിരിയൽ.</li>
        <li><strong>രിബന്നസാഅ്:</strong> പലിശ ബാധകമായ വസ്തുക്കളിൽ അവധി നിശ്ചയിക്കൽ.</li>
        <li><strong>രിബൽ ഖർള്:</strong> കടം നൽകുന്നയാൾക്ക് ലാഭം ലഭിക്കുന്ന വ്യവസ്ഥയോടെ കടം നൽകൽ.</li>
      </ol>
      <p><strong>മറ്റു പ്രധാന ഇടപാടുകൾ:</strong> സലം (മുൻകൂർ പണം നൽകി നിശ്ചിത ഗുണനിലവാരമുള്ള സാധനം പിന്നീട് വാങ്ങൽ), ഇജാറ (വാടക/കൂലി കരാർ), വദീഅത്ത് (സൂക്ഷിപ്പ് സ്വത്ത് - അമാനത്തായി സൂക്ഷിക്കൽ; പ്രായപൂർത്തിയായവർ കുട്ടികളിൽ നിന്നോ ബുദ്ധിഹീനരിൽ നിന്നോ ഏറ്റെടുക്കരുത്).</p>`
  },
  {
    id: 'syl_13', tier: 3, title: '13. വഖ്ഫ്, നേർച്ച, അനന്തരാവകാശം (ഫറാഇള്)',
    html: `<p><strong>വഖ്ഫ്:</strong> മൂലധനം നിലനിർത്തിക്കൊണ്ട് അനുവദനീയമായ പ്രയോജനം എടുക്കാവുന്ന വിധം സ്വത്ത് സമർപ്പിക്കൽ. 4 റുക്‌നുകൾ: വാഖിഫ് (ദാതാവ്), മൗഖൂഫ് അലൈഹി (ഗുണഭോക്താവ്), മൗഖൂഫ് (സ്വത്ത്), സ്വീഗത്ത് (വാചകം). വഖ്ഫ് ചെയ്‌ത വസ്തു വിൽക്കാനോ ദാനം ചെയ്യാനോ അനന്തരമെടുക്കാനോ പാടില്ല.</p>
      <p><strong>നേർച്ച (അന്നദ്ർ):</strong> നിർബന്ധമല്ലാത്ത ഒരു പുണ്യകർമ്മം സ്വയം നിർബന്ധമാക്കൽ. നിബന്ധനകളില്ലാത്ത നേർച്ച ഉടനെയും, നിബന്ധനയോടെയുള്ളത് (ഉദാ: രോഗം മാറിയാൽ) ആ കാര്യം സംഭവിച്ചാലും നിറവേറ്റണം. നോമ്പ് എന്ന് മാത്രം നേർന്നാൽ 1 ദിവസവും, മഅ്സിയത്തായ (തെറ്റായ) കാര്യം നേർന്നാൽ അത് നിറവേറ്റാൻ പാടില്ലാത്തതുമാണ്.</p>
      <p><strong>അനന്തരാവകാശം (ഫറാഇള്):</strong> മയ്യിത്തിന്റെ സ്വത്തിൽ നിന്ന് കടവും വസ്വിയ്യത്തും തീർത്ത ശേഷം അവകാശികൾക്ക് വീതിക്കണം. പുരുഷന്മാരിൽ മകൻ, ഭർത്താവ്, പിതാവ് എന്നിവരും സ്ത്രീകളിൽ മകൾ, മകന്റെ മകൾ, ഉമ്മ, ഭാര്യ, സഹോദരി എന്നിവരും പ്രധാന അവകാശികളാണ്. ഓഹരികളുടെ ആകെത്തുക അടിസ്ഥാന സംഖ്യയേക്കാൾ കൂടിയാൽ <strong>ഔൽ (العول)</strong> നിയമപ്രകാരം (ഉദാ: 12 എന്നത് 13, 15, 17 ആയി ഉയർത്തൽ) ആനുപാതികമായി വീതിക്കും.</p>`
  },
  {
    id: 'syl_14', tier: 3, title: '14. വിവാഹം, കുടുംബ നിയമങ്ങൾ, ത്വലാഖ്',
    html: `<p><strong>വിവാഹത്തിന്റെ 5 റുക്‌നുകൾ:</strong> വരൻ, വധു, വലിയ്യ് (രക്ഷിതാവ്), നീതിമാന്മാരായ 2 മുസ്‌ലിം പുരുഷ സാക്ഷികൾ, ഈജാബ്-ഖബൂൽ. വിവാഹത്തിന് മുമ്പ് വധൂവരന്മാർ പരസ്‌പരം കാണൽ (മുഖവും മുൻകൈയും) സുന്നത്താണ്.</p>
      <p><strong>ദാമ്പത്യ കടമകളും നുശൂസും:</strong> ഭർത്താവ് ഭാര്യക്ക് ചെലവിനും വസ്ത്രത്തിനും താമസത്തിനും നൽകണം. ഭാര്യ ഭർത്താവിനെ ധിക്കരിച്ചാൽ (നുശൂസ്) ആ ദിവസത്തെ ചെലവിനുള്ള അവകാശം നഷ്‌ടപ്പെടും. ഒന്നിലധികം ഭാര്യമാരുള്ളവൻ നീതി പാലിക്കൽ നിർബന്ധമാണ്; പരമാവധി 4 ഭാര്യമാർ മാത്രമേ അനുവദനീയമാകൂ.</p>
      <p><strong>ത്വലാഖിന്റെ 5 വിധികൾ:</strong> വാജിബ് (ഈലാഅ് ചെയ്‌തവൻ 4 മാസം കഴിഞ്ഞാൽ), സുന്നത്ത് (ചെലവ് നൽകാൻ കഴിയാത്തപ്പോഴോ ഭാര്യയുടെ സ്വഭാവദൂഷ്യം കൊണ്ടോ), മുബാഹ് (സ്നേഹമില്ലായ്മ), ഹറാം (ആർത്തവസമയത്തോ സംയോഗം നടന്ന ശുദ്ധികാലത്തോ ഉള്ള ബിദ്ഈ ത്വലാഖ്), മക്റൂഹ് (കാരണമില്ലാതെ). തമാശയ്ക്ക് ചൊല്ലിയാലും ത്വലാഖ് സംഭവിക്കും. ഇദ്ദ കാലയളവിൽ റജ്ഈ ത്വലാഖ് തിരിച്ചെടുക്കാം.</p>`
  },
  {
    id: 'syl_15', tier: 3, title: '15. ഉള്ഹിയ്യത്ത്, അഖീഖ, ശിക്ഷാനിയമങ്ങൾ, മതപരിത്യാഗം',
    html: `<p><strong>ഉള്ഹിയ്യത്തും അഖീഖയും:</strong> പ്രബലമായ സുന്നത്താണ് (നേർച്ചയാക്കിയാൽ നിർബന്ധമാകും; നേർച്ചയാക്കിയതിന്റെ മാംസം മുഴുവൻ ദാനം ചെയ്യണം). അഖീഖയിൽ എല്ലുകൾ പൊട്ടിക്കാതെ പാകം ചെയ്‌ത്‌ പാവങ്ങൾക്ക് എത്തിക്കലും, പ്രസവിച്ച സ്ത്രീക്ക് തുടയുടെ ഭാഗം പച്ചയായി നൽകലും സുന്നത്താണ്.</p>
      <p><strong>ശിക്ഷാനിയമങ്ങൾ (അൽ-ഹുദൂദ് - ഫത്ഹുൽ മുഈൻ):</strong> വ്യഭിചാരം (അവിവാഹിതന് 100 അടിയും 1 വർഷം നാടുകടത്തലും; വിവാഹിതന് എറിഞ്ഞുകൊല്ലൽ - തെളിവിന് 4 സാക്ഷികൾ അല്ലെങ്കിൽ കുറ്റസമ്മതം), വ്യഭിചാര ആരോപണം (ഖദ്ഫ് - 80 അടി), മദ്യപാനം (40 അടി). ഹദ്ദുകൾ നടപ്പാക്കാൻ ഇമാമിനോ പ്രതിനിധിക്കോ മാത്രമേ അധികാരമുള്ളൂ. <strong>ലഹരിവസ്തുക്കൾ:</strong> മത്തുണ്ടാക്കുന്ന ഏതൊരു പാനീയവും വസ്തുവും (കഞ്ചാവ്, ഹശീഷ്, അഫിൻ മുതലായവ) ഹറാമാണ്.</p>
      <p><strong>മതപരിത്യാഗം (രിദ്ദത്ത്):</strong> കുഫ്റിലുള്ള സംശയം, മറ്റൊരു മുസ്‌ലിമിനെ തെളിവില്ലാതെ കാഫിറാക്കൽ, സൃഷ്‌ടിക്ക് സുജൂദ് ചെയ്യൽ, ഖുർആനിന്റെ അമാനുഷികതയോ ഒരു അക്ഷരമോ നിഷേധിക്കൽ, മതവിധികളെ പരിഹസിക്കൽ എന്നിവ മതത്തിൽ നിന്ന് പുറത്തുപോകാൻ കാരണമാകുന്ന ഗുരുതരമായ കാര്യങ്ങളാണ്.</p>`
  }
];

let sylDone = [];
try { sylDone = JSON.parse(localStorage.getItem('elf_syl_done')) || []; } catch (e) {}

function toggleSylDone(id, checked) {
  sylDone = checked ? [...new Set([...sylDone, id])] : sylDone.filter(x => x !== id);
  try { localStorage.setItem('elf_syl_done', JSON.stringify(sylDone)); } catch (e) {}
  updateSyllabusProgress();
}

function updateSyllabusProgress() {
  const tier = getUserTier();
  const visible = syllabusLessons.filter(l => l.tier <= tier);
  const doneCnt = visible.filter(l => sylDone.includes(l.id)).length;
  const pct = visible.length ? Math.round((doneCnt / visible.length) * 100) : 0;
  const txt = document.getElementById('syl-progress-text');
  const bar = document.getElementById('syl-progress-fill');
  if (txt) txt.textContent = `${doneCnt} / ${visible.length} പാഠങ്ങൾ പഠിച്ചു (${pct}%)`;
  if (bar) bar.style.width = `${pct}%`;
}

function renderSyllabus() {
  const container = document.getElementById('syllabus-list');
  if (!container) return;
  const tier = getUserTier();
  const q = (document.getElementById('syl-search-input')?.value || '').trim().toLowerCase();

  const levelMeta = [
    { t: 1, cls: 'syl-l1', title: '🐣 തലം 1: 9 വയസ്സിന് താഴെയുള്ള കുട്ടികൾക്ക് (പാഠം 1–4)' },
    { t: 2, cls: 'syl-l2', title: '📚 തലം 2: 9 മുതൽ 15 വയസ്സ് വരെയുള്ളവർക്ക് (പാഠം 5–8)' },
    { t: 3, cls: 'syl-l3', title: '🎓 തലം 3: 15 വയസ്സിന് മുകളിലുള്ളവർക്കും മുതിർന്നവർക്കും (പാഠം 9–15)' }
  ];

  let out = '';
  let matchCount = 0;

  levelMeta.filter(m => m.t <= tier).forEach(meta => {
    const items = syllabusLessons.filter(l => {
      if (l.tier !== meta.t) return false;
      if (!q) return true;
      return (l.title + ' ' + l.html.replace(/<[^>]*>/g, '')).toLowerCase().includes(q);
    });
    if (!items.length) return;
    out += `<div class="syl-level-hdr ${meta.cls}">${meta.title}</div>`;
    items.forEach(l => {
      matchCount++;
      const checked = sylDone.includes(l.id);
      out += `
        <details class="syl-lesson" ${q ? 'open' : ''}>
          <summary>
            <span>${checked ? '✅ ' : ''}${l.title}</span>
            <span class="text-xs text-slate-400">▾</span>
          </summary>
          <div class="syl-lesson-body">
            ${l.html}
            <div class="syl-actions">
              <label class="syl-check">
                <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleSylDone('${l.id}', this.checked); renderSyllabus();" />
                <span>പഠിച്ചു ✅</span>
              </label>
            </div>
          </div>
        </details>`;
    });
  });

  if (!matchCount) {
    out = `<div class="elf-card text-center text-sm font-bold text-slate-500">തിരയുന്ന വിവരം ഈ പ്രായവിഭാഗത്തിലെ സിലബസിൽ കണ്ടെത്തിയില്ല.</div>`;
  }

  container.innerHTML = out;
  updateSyllabusProgress();
}

/* Age-Filtered Quick Mas'alas */
const ageMasalasData = {
  1: [
    ['പൂച്ച കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണോ?', 'പൂച്ചയുടെ വായിൽ നജസില്ലെങ്കിൽ അത് കുടിച്ച ബാക്കി വെള്ളം ശുദ്ധമാണ്.'],
    ['ജ്യൂസ്, ചായ എന്നിവ കൊണ്ട് വുളൂഅ് ചെയ്യാമോ?', 'പാടില്ല. മഴവെള്ളം, കിണർവെള്ളം, പുഴവെള്ളം, കടൽവെള്ളം പോലുള്ള ശുദ്ധജലം കൊണ്ട് മാത്രമേ വുളൂഅ് ശരിയാകൂ.'],
    ['വുളൂഇൽ ആദ്യം മുഖം കഴുകണോ, വായയും മൂക്കും കഴുകണോ?', 'ബിസ്‌മി ചൊല്ലി കൈകൾ കഴുകിയ ശേഷം വായയും മൂക്കും കഴുകൽ സുന്നത്താണ്. അതിന് ശേഷമാണ് നിയ്യത്തോടെ മുഖം കഴുകേണ്ടത്.'],
    ['നിസ്കാരത്തിൽ ചിരിച്ചാലോ സംസാരിച്ചാലോ എന്ത് സംഭവിക്കും?', 'ഉറക്കെ ചിരിക്കുകയോ മനഃപൂർവ്വം സംസാരിക്കുകയോ ചെയ്താൽ നിസ്കാരം മുറിയും.'],
    ['സലാം പറയലും മടക്കലും എങ്ങനെയാണ്?', 'ആദ്യം "അസ്സലാമു അലൈകും" പറയൽ സുന്നത്തും, "വഅലൈകുമുസ്സലാം" എന്ന് മടക്കൽ ഫർളുമാണ്.']
  ],
  2: [
    ['വുളൂഅ് ഉണ്ടോ എന്ന് സംശയിച്ചാൽ?', 'വുളൂഅ് ചെയ്തെന്ന് ഉറപ്പുണ്ടെങ്കിൽ, മുറിഞ്ഞോ എന്ന സംശയം പരിഗണിക്കേണ്ടതില്ല.'],
    ['ഇരുന്നുറങ്ങിയാൽ വുളൂഅ് മുറിയുമോ?', 'ഇരിപ്പിടം ഉറപ്പിച്ചാണ് ഉറങ്ങിയതെങ്കിൽ മുറിയില്ല.'],
    ['ഛർദ്ദിച്ചാൽ വുളൂഅ് മുറിയുമോ?', 'മുറിയില്ല. എന്നാൽ ഛർദ്ദി നജസായതിനാൽ വായ കഴുകണം.'],
    ['നെയിൽ പോളിഷ് ഇട്ട് വുളൂഅ് ചെയ്താൽ?', 'വെള്ളം ചേരുന്നത് തടയുന്നതിനാൽ ശരിയാവില്ല; നീക്കം ചെയ്യണം.'],
    ['മറന്ന് ഭക്ഷണം കഴിച്ചാൽ നോമ്പ് മുറിയുമോ?', 'മുറിയില്ല. ഓർമ്മ വന്നാൽ ഉടനെ നിർത്തി നോമ്പ് തുടരുക.'],
    ['ഇമാമിനെ റുകൂഇൽ കിട്ടിയാൽ ആ റക്അത്ത് ലഭിക്കുമോ?', 'ഇമാമിനോടൊപ്പം റുകൂഇൽ അടങ്ങിനിൽക്കാൻ (തുമഅ്‌നീനത്ത്) കിട്ടിയാൽ ആ റക്അത്ത് ലഭിച്ചു.']
  ],
  3: [
    ['ഭാര്യാഭർത്താക്കന്മാർ തൊട്ടാൽ വുളൂഅ് മുറിയുമോ?', 'മറയില്ലാതെ തൊലി തമ്മിൽ തൊട്ടാൽ ശാഫിഈ മദ്ഹബിൽ വുളൂഅ് മുറിയും.'],
    ['കുളി നിർബന്ധമാകുന്നത് എപ്പോൾ?', 'ജനാബത്ത്, ആർത്തവം അവസാനിക്കൽ, പ്രസവം, പ്രസവരക്തം അവസാനിക്കൽ, മരണം.'],
    ['ഒരു തയമ്മും കൊണ്ട് എത്ര ഫർള് നിസ്കരിക്കാം?', 'ഒരു ഫർള് നിസ്കാരം മാത്രമേ പറ്റൂ; എന്നാൽ സുന്നത്ത് നിസ്കാരങ്ങൾ എത്രയും നിസ്കരിക്കാം.'],
    ['സ്വർണ്ണത്തിനും കറൻസിക്കും സകാത്ത് എപ്പോൾ നിർബന്ധമാകും?', '85 ഗ്രാം സ്വർണ്ണമോ അതിന്റെ മൂല്യമോ തികഞ്ഞ് ഒരു വർഷം (ഹൗൽ) പൂർത്തിയായാൽ 2.5% സകാത്ത് നൽകണം.']
  ]
};

/* 50 Categorized Daily Fiqh Q&As (from Fathul Mu'een & Khulasatul Fiqhil Islami) */
const fiqh50QaCategories = [
  {
    title: 'വിഭാഗം 1: ശുദ്ധീകരണം (വുളൂഅ്, കുളി, തയമ്മും, നജസ്)',
    colour: '#0369A1',
    items: [
      { id: 1, tier: 2, q: 'വുളൂഅ് എടുക്കുന്നതിനിടയിൽ കഴുകിയ എണ്ണത്തിലോ പൂർണ്ണതയിലോ സംശയം വന്നാൽ എന്ത് ചെയ്യണം? വുളൂഅ് കഴിഞ്ഞ ശേഷമാണെങ്കിലോ?', a: 'വുളൂഇനിടയിൽ സംശയം വന്നാൽ ഉറപ്പുള്ള എണ്ണത്തെ അടിസ്ഥാനമാക്കി ബാക്കി കഴുകണം. എന്നാൽ വുളൂഅ് പൂർത്തിയാക്കിയ ശേഷമുണ്ടാകുന്ന സംശയം പരിഗണിക്കേണ്ടതില്ല.' },
      { id: 2, tier: 1, q: 'വുളൂഇൽ കഴുത്ത് തടവൽ (മസ്ഹു റഖബ) സുന്നത്തുണ്ടോ?', a: 'ഇല്ല; കഴുത്ത് തടവൽ സുന്നത്തില്ലെന്ന് ഇമാം നവവി (റ) അടക്കമുള്ള പണ്ഡിതന്മാർ വ്യക്തമാക്കിയിട്ടുണ്ട്.' },
      { id: 3, tier: 1, q: "വുളൂഇൽ 'ഗുർറത്ത്', 'തഹ്ജീൽ' നീട്ടൽ എന്നാൽ എന്ത്?", a: 'മുഖം കഴുകുമ്പോൾ തലയുടെ മുൻഭാഗവും ചെവികളും കഴുത്തിന്റെ ഭാഗങ്ങളും കൂടി കഴുകുന്നതും, കൈകാലുകൾ കഴുകുമ്പോൾ മുട്ടിനും കണങ്കാലിനും മുകളിലേക്ക് കയറ്റി കഴുകുന്നതും സുന്നത്താണ്.' },
      { id: 4, tier: 1, q: 'വുളൂഇൽ വെള്ളം അമിതമായി ഉപയോഗിക്കുന്നതിന്റെയും (ഇസ്റാഫ്) മുഖത്ത് അടിച്ചൊഴിക്കുന്നതിന്റെയും വിധി എന്ത്?', a: 'ആവശ്യത്തിലധികം വെള്ളം പാഴാക്കുന്നതും, ഒരു മുദ്ദിൽ കുറഞ്ഞ വെള്ളം കൊണ്ട് വുളൂഅ് എടുക്കുന്നതും, മുഖത്ത് വെള്ളം ശക്തിയായി അടിച്ചൊഴിക്കുന്നതും ഒഴിവാക്കേണ്ട (കറാഹത്ത്) കാര്യങ്ങളാണ്.' },
      { id: 5, tier: 1, q: 'നഖത്തിനിടയിലെ അഴുക്ക് വുളൂഇന് തടസ്സമാകുമോ?', a: 'പുറത്തുനിന്നുള്ള പൊടിപടലങ്ങളോ കട്ടിയുള്ള അഴുക്കോ വെള്ളം ചേരുന്നത് തടയുന്നുവെങ്കിൽ അത് നീക്കം ചെയ്യണം. എന്നാൽ വിയർപ്പ് ഉറഞ്ഞുകൂടിയതോ മൈലാഞ്ചി/മഷി നിറമോ തടസ്സമല്ല.' },
      { id: 6, tier: 3, q: 'മരണപ്പെട്ടയാളെയോ ചെറിയ കുട്ടിയെയോ മറയില്ലാതെ തൊട്ടാൽ വുളൂഅ് മുറിയുമോ?', a: 'മുറിയുകയില്ല; മരിച്ചയാളുടെ വുളൂഉം മുറിയില്ല. എന്നാൽ പ്രായപൂർത്തിയായ അന്യസ്ത്രീ-പുരുഷന്മാർ മറയില്ലാതെ തൊലി തമ്മിൽ തൊട്ടാൽ വുളൂഅ് മുറിയും.' },
      { id: 7, tier: 3, q: 'സ്വന്തം ഗുഹ്യസ്ഥാനം തൊട്ടാൽ എപ്പോഴാണ് വുളൂഅ് മുറിയുക?', a: 'ഉള്ളംകൈയോ വിരലുകളുടെ ഉൾഭാഗമോ കൊണ്ട് തൊട്ടാൽ മാത്രം വുളൂഅ് മുറിയും. വിരൽത്തുമ്പുകൾ കൊണ്ടോ കൈയുടെ അരികുകൾ കൊണ്ടോ തൊട്ടാൽ മുറിയുകയില്ല.' },
      { id: 8, tier: 2, q: 'വെറും മയക്കം (നുആസ്) കൊണ്ട് വുളൂഅ് മുറിയുമോ?', a: 'ഇല്ല; വെറും മയക്കം കൊണ്ടോ ലഹരിയുടെ തുടക്കം കൊണ്ടോ വുളൂഅ് മുറിയില്ല. നിതംബം ഉറപ്പിച്ചിരിക്കാതെയുള്ള ഉറക്കത്തിലാണ് വുളൂഅ് മുറിയുക.' },
      { id: 9, tier: 3, q: 'കുളി നിർബന്ധമായവർ കുളിക്കുന്നതിന് മുമ്പ് ഉറങ്ങാനോ ഭക്ഷണം കഴിക്കാനോ ആഗ്രഹിച്ചാൽ എന്താണ് സുന്നത്ത്?', a: 'ഗുഹ്യസ്ഥാനം കഴുകുകയും വുളൂഅ് എടുക്കുകയും ചെയ്യൽ സുന്നത്താണ്. ഗുഹ്യസ്ഥാനം കഴുകാതെ ഇവ ചെയ്യുന്നത് കറാഹത്താണ്.' },
      { id: 10, tier: 3, q: 'ജനാബത്ത് കുളിയും വെള്ളിയാഴ്ചത്തെ സുന്നത്ത് കുളിയും കൂടി ഒന്നിച്ച് നിയ്യത്ത് ചെയ്ത് കുളിക്കാമോ?', a: 'അതെ; രണ്ടും നിയ്യത്ത് ചെയ്ത് ഒന്നിച്ച് കുളിച്ചാൽ രണ്ടും ലഭിക്കും. എങ്കിലും ഓരോന്നിനും പ്രത്യേകം കുളിക്കലാണ് കൂടുതൽ ഉത്തമം.' },
      { id: 11, tier: 3, q: 'വുളൂഅ് മുറിഞ്ഞ ഒരാൾക്ക് ജനാബത്തും കൂടി ഉണ്ടായാൽ കുളിക്കുമ്പോൾ പ്രത്യേകം വുളൂഅ് എടുക്കണോ?', a: 'വേണ്ട; ഒരു ഫർള് കുളി കൊണ്ട് വലിയ അശുദ്ധിയും ചെറിയ അശുദ്ധിയും നീങ്ങും. വുളൂഇന്റെ നിയ്യത്തോ ക്രമമോ ഇല്ലെങ്കിലും മതിയാകും.' },
      { id: 12, tier: 3, q: 'നിർബന്ധ കുളിക്ക് മുമ്പ് മുടിയോ നഖമോ രക്തമോ നീക്കം ചെയ്യാമോ?', a: 'നിർബന്ധ കുളിക്ക് മുമ്പ് ശരീരത്തിൽ നിന്ന് മുടി, നഖം, രക്തം എന്നിവ നീക്കം ചെയ്യാതിരിക്കലാണ് സുന്നത്ത്.' },
      { id: 13, tier: 3, q: 'വുളൂഅ് എടുക്കുമ്പോൾ മുറിവുള്ളതിനാൽ വെള്ളം തൊടാൻ പറ്റാത്ത അവയവമുണ്ടെങ്കിൽ എത്ര തയമ്മും വേണം?', a: 'വുളൂഇൽ ഓരോ മുറിവുള്ള അവയവത്തിനും പ്രത്യേകം തയമ്മും വേണം (മുഖവും കൈയും മുറിവുണ്ടെങ്കിൽ ഒരു തയമ്മും മതി). എന്നാൽ കുളിയിലാണെങ്കിൽ എത്ര അവയവങ്ങളിൽ മുറിവുണ്ടെങ്കിലും ഒരു തയമ്മും മതിയാകും.' },
      { id: 14, tier: 2, q: 'കട്ടിയുള്ള നെയ്യിൽ (ജാമിദ്) എലിയോ മറ്റോ ചത്തു വീണാൽ മുഴുവൻ നെയ്യും നജസാകുമോ?', a: 'ഇല്ല; ചത്ത ജീവിയെയും അതിന് ചുറ്റുമുള്ള ഭാഗവും നീക്കം ചെയ്താൽ ബാക്കിയുള്ളത് ശുദ്ധമാണ്. എന്നാൽ എണ്ണ, പാൽ പോലുള്ള ദ്രാവകത്തിലാണെങ്കിൽ മുഴുവൻ നജസാകും.' }
    ]
  },
  {
    title: 'വിഭാഗം 2: നമസ്കാരവും ജമാഅത്തും',
    colour: '#047857',
    items: [
      { id: 15, tier: 3, q: 'നിത്യ അശുദ്ധിയുള്ള (ദാഇമുൽ ഹദസ്) ഖതീബിന് ജുമുഅയ്ക്ക് എത്ര വുളൂഅ് വേണം?', a: 'രണ്ട് വുളൂഅ് നിർബന്ധമാണ്; രണ്ട് ഖുതുബകൾക്കായി ഒരു വുളൂഉം, അതിന് ശേഷം നമസ്കാരത്തിനായി മറ്റൊരു വുളൂഉം എടുക്കണം.' },
      { id: 16, tier: 2, q: "ഫാതിഹ ഓതുന്നതിനിടയിൽ തുമ്മി 'അൽഹംദുലില്ലാഹ്' പറഞ്ഞാൽ ഫാതിഹ വീണ്ടും ഓതണോ?", a: 'അതെ; നമസ്കാരവുമായി ബന്ധമില്ലാത്ത ദിക്ർ ഇടയിൽ വന്നതിനാൽ ഫാതിഹയുടെ തുടർച്ച (മുവാലാത്ത്) മുറിയുകയും ഫാതിഹ ആദ്യം മുതൽ വീണ്ടും ഓതേണ്ടി വരികയും ചെയ്യും.' },
      { id: 17, tier: 2, q: 'നമസ്കാരത്തിൽ റുകൂഇന്റെ ഏറ്റവും കുറഞ്ഞ പരിധി എന്താണ്?', a: 'സാധാരണ ശരീരപ്രകൃതിയുള്ള ഒരാളുടെ ഉള്ളംകൈകൾ (വിരലുകൾ മാത്രമല്ല) കാൽമുട്ടുകളിൽ എത്തുന്ന അത്രയും കുനിയലാണ് റുകൂഇന്റെ കുറഞ്ഞ പരിധി.' },
      { id: 18, tier: 2, q: 'തലപ്പാവിന്റെ അറ്റത്തോ തട്ടത്തിന്റെ അറ്റത്തോ സുജൂദ് ചെയ്താൽ നമസ്കാരം ശരിയാകുമോ?', a: 'ഇല്ല; തന്റെ ചലനത്തിനനുസരിച്ച് നീങ്ങുന്ന സ്വന്തം വസ്ത്രത്തിന്മേൽ നെറ്റി വെച്ചാൽ സുജൂദ് ശരിയാകില്ല. അറിഞ്ഞുകൊണ്ട് അങ്ങനെ ചെയ്താൽ നമസ്കാരം ബാത്വിലാകും.' },
      { id: 19, tier: 2, q: 'നെറ്റിയിൽ മുറിവുള്ളതിനാൽ തുണികൊണ്ട് കെട്ടിയിട്ടുണ്ടെങ്കിൽ അതിന്മേൽ സുജൂദ് ചെയ്യാമോ?', a: 'മുറിവിന് കെട്ടിയ തുണി അഴിക്കാൻ വലിയ പ്രയാസമുണ്ടെങ്കിൽ അതിന്മേൽ സുജൂദ് ചെയ്യാം, നമസ്കാരം മടക്കേണ്ടതില്ല (താഴെ ഇളക്കമില്ലാത്ത നജസ് ഇല്ലെങ്കിൽ).' },
      { id: 20, tier: 1, q: 'നമസ്കാരത്തിനിടയിൽ ആകാശത്തേക്ക് നോക്കുന്നതിന്റെയും ചിത്രങ്ങളുള്ള വിരിപ്പിൽ നമസ്കരിക്കുന്നതിന്റെയും വിധി എന്ത്?', a: 'ആകാശത്തേക്ക് നോക്കുന്നതും, ശ്രദ്ധ തിരിക്കുന്ന വരകളോ ചിത്രങ്ങളോ ഉള്ള വസ്ത്രത്തിലോ വിരിപ്പിലോ നമസ്കരിക്കുന്നതും കറാഹത്താണ്.' },
      { id: 21, tier: 1, q: 'നമസ്കാരത്തിൽ തുപ്പേണ്ടി വന്നാൽ എങ്ങോട്ട് തുപ്പാം? പള്ളിയിൽ തുപ്പുന്നതിന്റെ വിധി എന്ത്?', a: 'മുന്നിലേക്കോ വലത്തോട്ടോ തുപ്പുന്നത് കറാഹത്താണ്; ഇടത്തോട്ടോ വസ്ത്രത്തിലോ തുപ്പാം. എന്നാൽ പള്ളിക്കകത്ത് തുപ്പുന്നത് ഹറാമാണ്.' },
      { id: 22, tier: 1, q: 'നമസ്കാരത്തിൽ തുമ്മിയാൽ എന്ത് ചൊല്ലണം? സലാം മടക്കാൻ പറ്റുമോ?', a: "തുമ്മിയാൽ 'അൽഹംദുലില്ലാഹ്' എന്ന് പതുക്കെ ചൊല്ലാം (മറ്റൊരാൾ തുമ്മിയാൽ 'യർഹമുകല്ലാഹ്' എന്ന് പറയരുത്). സലാം കൈകൊണ്ടോ തലകൊണ്ടോ ആംഗ്യം കാണിച്ചും നമസ്കാര ശേഷം വാക്ക് കൊണ്ടും മടക്കാം." },
      { id: 23, tier: 2, q: 'നമസ്കാരത്തിൽ തുടർച്ചയായി എത്ര ചലനങ്ങൾ ഉണ്ടായാലാണ് നമസ്കാരം ബാത്വിലാകുക?', a: 'പ്രത്യേക കാരണമില്ലാതെ തുടർച്ചയായി മൂന്ന് വലിയ ചലനങ്ങൾ (ഉദാ: മൂന്ന് ചുവടുകൾ) നടന്നാൽ മറന്നുകൊണ്ടാണെങ്കിലും നമസ്കാരം ബാത്വിലാകും. വിരലുകളോ കൺപോളകളോ അനക്കുന്നത് കൊണ്ട് ബാത്വിലാകില്ല.' },
      { id: 24, tier: 2, q: 'നമസ്കാരം മുറിക്കാൻ മനസ്സിൽ കരുതിയാലോ സംശയിച്ചാലോ നമസ്കാരം മുറിയുമോ?', a: 'അതെ; നമസ്കാരം മുറിക്കാൻ കരുതിയാലും അതിൽ സംശയിച്ചാലും നമസ്കാരം ഉടനെ ബാത്വിലാകും. എന്നാൽ നോമ്പിനും ഇഅ്തികാഫിനും ഈ കരുതൽ കൊണ്ട് മുറിയില്ല.' },
      { id: 25, tier: 2, q: 'ജമാഅത്തിൽ വൈകിയെത്തിയ ആൾ (മസ്ബൂഖ്) തക്ബീറത്തുൽ ഇഹ്റാമിന് ശേഷം ദുആഉൽ ഇഫ്തിതാഹ് ഓതാമോ?', a: 'വേണ്ട; തക്ബീറിന് ശേഷം ഉടൻ ഫാതിഹ ഓതുകയാണ് വേണ്ടത്. സുന്നത്ത് ദുആ ഓതിയാൽ ഇമാം റുകൂഇലേക്ക് പോകുമ്പോൾ ഫാതിഹ പൂർത്തിയാക്കാൻ കഴിയാതെ വരാം.' },
      { id: 26, tier: 2, q: 'ഇമാം മറന്ന് അഞ്ചാമത്തെ റക്അത്തിലേക്ക് എഴുന്നേറ്റാൽ മഅ്മൂം എന്ത് ചെയ്യണം?', a: 'മഅ്മൂമിന് ഇമാമിനെ തുടരാൻ പാടില്ല; ഒന്നുകിൽ അത്തഹിയ്യാത്തിൽ ഇരുന്ന് ഇമാമിനായി കാത്തിരിക്കണം, അല്ലെങ്കിൽ മുഫാറഖത്ത് നിയ്യത്ത് ചെയ്ത് സ്വന്തമായി സലാം വീട്ടണം.' },
      { id: 27, tier: 2, q: 'ഒറ്റയ്ക്ക് ഫർള് നമസ്കരിക്കുന്നതിനിടയിൽ ജമാഅത്ത് തുടങ്ങിയാൽ നമസ്കാരം മുറിക്കാമോ?', a: 'സമയമുണ്ടെങ്കിൽ ഫർള് നമസ്കാരത്തെ സുന്നത്താക്കി (രണ്ട് റക്അത്തായി) സലാം വീട്ടി ജമാഅത്തിൽ ചേരലാണ് സുന്നത്ത്; ജമാഅത്ത് നഷ്ടപ്പെടുമെന്ന് ഭയമുണ്ടെങ്കിൽ നമസ്കാരം മുറിക്കുകയും ചെയ്യാം.' },
      { id: 28, tier: 2, q: 'ഇമാം രണ്ട് സലാമും വീട്ടിയ ശേഷം അവിടെ തന്നെ ഇരിക്കുന്നതിന്റെ വിധി എന്ത്?', a: 'മഅ്മൂമിന് ഇരിക്കാൻ മതിയായ കാരണമില്ലെങ്കിൽ ഇമാം രണ്ട് സലാമും വീട്ടിയ ശേഷം ഇസ്തിറാഹത്തിന്റെ ഇരിപ്പിനേക്കാൾ കൂടുതൽ സമയം ഇരിക്കുന്നത് ഹറാമാണ്; അറിഞ്ഞുകൊണ്ട് ചെയ്താൽ നമസ്കാരം ബാത്വിലാകും.' }
    ]
  },
  {
    title: 'വിഭാഗം 3: നോമ്പും ഹജ്ജും ഉംറയും',
    colour: '#6D28D9',
    items: [
      { id: 29, tier: 2, q: 'നോമ്പുകാരൻ പകലിൽ ബോധരഹിതനായാൽ (ഇഗ്മാഅ്) നോമ്പ് മുറിയുമോ?', a: 'പകൽ മുഴുവൻ ബോധരഹിതനായാൽ മാത്രമേ നോമ്പ് മുറിയുകയുള്ളൂ; അല്പസമയമെങ്കിലും ബോധം വന്നാൽ നോമ്പ് ശരിയാകും. എന്നാൽ പകൽ മുഴുവൻ ഉറങ്ങിയാൽ നോമ്പ് മുറിയില്ല.' },
      { id: 30, tier: 2, q: 'നോമ്പുകാരൻ അത്താഴ സമയത്തും പകലിലും സുഗന്ധവും സുറുമയും ഉപയോഗിക്കുന്നതിന്റെ വിധി എന്ത്?', a: 'അത്താഴ സമയത്ത് സുഗന്ധം ഉപയോഗിക്കൽ സുന്നത്തും, പകൽ സമയത്ത് സുഗന്ധവും സുറുമയും ഒഴിവാക്കലുമാണ് സുന്നത്ത്.' },
      { id: 31, tier: 1, q: 'നോമ്പുള്ളപ്പോൾ ആരെങ്കിലും ചീത്ത പറഞ്ഞാൽ എന്ത് ചെയ്യണം?', a: "എല്ലാ ഹറാമുകളിൽ നിന്നും നാവിനെ സൂക്ഷിക്കണം; ആരെങ്കിലും ചീത്ത പറഞ്ഞാൽ സ്വയം ഓർമ്മപ്പെടുത്താനായി 'ഞാൻ നോമ്പുകാരനാണ്' എന്ന് മനസ്സിൽ പറയണം." },
      { id: 32, tier: 2, q: 'റമളാനിലെ നഷ്ടപ്പെട്ട നോമ്പുകൾ അടുത്ത റമളാൻ വരെ കാരണമില്ലാതെ ഖളാഅ് വീട്ടാതിരുന്നാൽ എന്ത് നൽകണം?', a: "ഓരോ വർഷം വൈകുമ്പോഴും ഖളാഅ് വീട്ടുന്നതിനൊപ്പം ഓരോ ദിവസത്തിനും ഒരു 'മുദ്ദ്' വീതം ഫിദ്യ (ഭക്ഷണം) നൽകൽ നിർബന്ധമാണ്." },
      { id: 33, tier: 2, q: 'ശവ്വാൽ മാസത്തിലെ ആറ് സുന്നത്ത് നോമ്പുകൾ എങ്ങനെയാണ് നോൽക്കേണ്ടത്?', a: 'ചെറിയ പെരുന്നാൾ ദിനത്തിന് തൊട്ടടുത്ത ദിവസം മുതൽ തുടർച്ചയായി ആറ് ദിവസം നോൽക്കലാണ് ഏറ്റവും ശ്രേഷ്ഠം.' },
      { id: 34, tier: 2, q: 'ഹജ്ജിലും ഉംറയിലും റുക്നും വാജിബും തമ്മിലുള്ള വ്യത്യാസം എന്ത്?', a: 'റുക്നുകളിൽ ഏതെങ്കിലും ഒന്ന് വിട്ടുപോയാൽ പ്രായശ്ചിത്തം (ദമ്മ്) കൊണ്ട് പരിഹരിക്കാനാവില്ല, അത് ചെയ്യാതെ ഹജ്ജ് പൂർത്തിയാകില്ല. എന്നാൽ വാജിബുകൾ വിട്ടുപോയാൽ ദമ്മ് നൽകിയാൽ ഹജ്ജ് ശരിയാകും.' },
      { id: 35, tier: 2, q: 'ഹറം പരിധിയിലെ ചെടികൾ മുറിക്കാമോ? മദീനയിലെ ഹറമിനും ഈ നിയമം ബാധകമാണോ?', a: 'മക്കയിലെയും മദീനയിലെയും ഹറം പരിധിയിലെ ചെടികൾ മുറിക്കുന്നതും വേട്ടയാടുന്നതും ഹറാമാണ് (ഇദ്ഖിർ പുല്ല്, മരുന്ന് ചെടികൾ, മുള്ളുകൾ, മൃഗത്തീറ്റ എന്നിവ ഒഴികെ). ചെയ്താൽ ഫിദ്യ നിർബന്ധമാണ്.' },
      { id: 36, tier: 2, q: 'ഇഹ്റാം ചെയ്തയാൾക്ക് എണ്ണ തേക്കാനോ സുഗന്ധം ഉപയോഗിക്കാനോ പാടുണ്ടോ?', a: 'തലയിലും താടിയിലും എണ്ണ തേക്കുന്നതും ശരീരത്തിലോ വസ്ത്രത്തിലോ വിരിപ്പിലോ സുഗന്ധം ഉപയോഗിക്കുന്നതും ഹറാമാണ്.' }
    ]
  },
  {
    title: 'വിഭാഗം 4: ജനാസ, ഉള്ഹിയ്യത്ത്, അറവ്',
    colour: '#B45309',
    items: [
      { id: 37, tier: 2, q: 'വെള്ളത്തിൽ മുങ്ങിമരിച്ചയാളെയോ മലക്കുകൾ കുളിപ്പിച്ചയാളെയോ കുളിപ്പിക്കൽ നിർബന്ധമാണോ?', a: 'അതെ; വെള്ളത്തിൽ മുങ്ങിമരിച്ചയാളെയും മരിച്ച മുസ്‌ലിമിനെയും കുളിപ്പിക്കൽ നിർബന്ധമാണ്. വെള്ളമില്ലെങ്കിലോ അസാധ്യമാണെങ്കിലോ തയമ്മും ചെയ്യിക്കണം.' },
      { id: 38, tier: 2, q: 'ജനാസ നമസ്കാരത്തിൽ ഇമാമിനേക്കാൾ ഒരു തക്ബീർ പിന്തിയാൽ നമസ്കാരം ബാത്വിലാകുമോ?', a: 'അതെ; കാരണമില്ലാതെ ഇമാം അടുത്ത തക്ബീറിലേക്ക് കടക്കുന്നതുവരെ ഒരു തക്ബീർ പിന്തിയാൽ മഅ്മൂമിന്റെ നമസ്കാരം ബാത്വിലാകും.' },
      { id: 39, tier: 2, q: 'ആശ്വാസവാക്കുകൾ (തഅ്സിയത്ത്) പറയുമ്പോൾ എന്താണ് പറയേണ്ടത്? മറുപടി എങ്ങനെ നൽകണം?', a: "'അഅ്ളമല്ലാഹു അജ്റക വ അഹ്സന അസാഅക വ ഗഫറ ലിമയ്യിത്തിക' എന്ന് പറയുകയും, കേട്ടയാൾ 'ജസാക്കല്ലാഹു ഖൈറൻ' എന്ന് മറുപടി പറയുകയും ചെയ്യൽ സുന്നത്താണ്." },
      { id: 40, tier: 2, q: 'അറവ് നടത്തുമ്പോൾ മൃഗത്തിന്റെ പിരടിയിലൂടെ അറുക്കാമോ? പ്രാണൻ പോകുന്നതിന് മുമ്പ് തൊലി ഉരിക്കാമോ?', a: 'പിരടിയിലൂടെ അറുക്കൽ ഹറാമാണ്. അതുപോലെ മൃഗം പൂർണ്ണമായി ചലനമറ്റ് മരിക്കുന്നതിന് മുമ്പ് തല വേർപെടുത്താനോ തൊലി ഉരിക്കാനോ പാടില്ല.' },
      { id: 41, tier: 2, q: 'ഉള്ഹിയ്യത്ത് അറുക്കാൻ ഏറ്റവും ശ്രേഷ്ഠമായ മൃഗം ഏതാണ്?', a: 'ഏഴ് ആടുകൾ, പിന്നെ ഒരു ഒട്ടകം, പിന്നെ ഒരു പശു, പിന്നെ ഒരു നെയ്യാട്, പിന്നെ ഒരു കോലാട്, പിന്നെ ഒട്ടകത്തിലെ ഒരു പങ്ക്, പിന്നെ പശുവിലെ ഒരു പങ്ക് എന്നതാണ് ക്രമം.' },
      { id: 42, tier: 2, q: 'മരിച്ചുപോയ ഒരാൾക്ക് വേണ്ടി മറ്റൊരാൾക്ക് ഉള്ഹിയ്യത്ത് അറുക്കാമോ?', a: 'മരിച്ചയാൾ വസ്വിയ്യത്ത് ചെയ്തിട്ടുണ്ടെങ്കിൽ മാത്രമേ മരിച്ചയാൾക്ക് വേണ്ടി ഉള്ഹിയ്യത്ത് അറുക്കാൻ പാടുള്ളൂ; വസ്വിയ്യത്തില്ലാതെ ചെയ്താൽ സാധുവാകില്ല.' }
    ]
  },
  {
    title: 'വിഭാഗം 5: കച്ചവടം, പലിശ, വിവാഹം, കുടുംബജീവിതം',
    colour: '#0F766E',
    items: [
      { id: 43, tier: 3, q: "കച്ചവടത്തിൽ 'ഖിയാറുൽ മജ്ലിസ്', 'ഖിയാറുശർത്ത്' എന്നിവ തമ്മിലുള്ള വ്യത്യാസം എന്ത്?", a: 'കച്ചവട സദസ്സിൽ നിന്ന് പിരിയുന്നതുവരെ കച്ചവടം വേണ്ടെന്ന് വെക്കാനുള്ള അവകാശമാണ് ഖിയാറുൽ മജ്ലിസ്. കരാറിൽ നിശ്ചയിച്ചാൽ മൂന്ന് ദിവസം വരെ വേണ്ടെന്ന് വെക്കാനുള്ള അവകാശമാണ് ഖിയാറുശർത്ത് (പലിശ ഇടപാടുകളിലും സലമിലും ഇത് പാടില്ല).' },
      { id: 44, tier: 3, q: 'സ്വർണ്ണത്തിന് പകരം സ്വർണ്ണമോ അരിക്ക് പകരം അരിയോ കൈമാറുമ്പോൾ പലിശ വരാതിരിക്കാൻ എന്തൊക്കെ നിബന്ധനകളുണ്ട്?', a: 'ഒരേ ഇനമാണെങ്കിൽ തുല്യ അളവായിരിക്കണം, ഉടനെ കൈമാറണം, സദസ്സിൽ നിന്ന് പിരിയുന്നതിന് മുമ്പ് കൈപ്പറ്റണം എന്നീ മൂന്ന് നിബന്ധനകൾ പാലിക്കണം.' },
      { id: 45, tier: 3, q: 'കടം നൽകുമ്പോൾ നൽകുന്നയാൾക്ക് പ്രയോജനം കിട്ടുന്ന വ്യവസ്ഥ വെക്കാമോ?', a: "പാടില്ല; കടം നൽകുന്നയാൾക്ക് ലാഭമോ പ്രയോജനമോ കിട്ടുന്ന വ്യവസ്ഥ വെക്കുന്നത് 'രിബൽ ഖർള്' (കടപ്പലിശ) ആകയാൽ ഹറാമാണ്." },
      { id: 46, tier: 3, q: 'വിവാഹാലോചന നടത്തുന്നവർക്ക് പരസ്പരം കാണാൻ അനുവാദമുണ്ടോ?', a: 'അതെ; വിവാഹം കഴിക്കാൻ ഉദ്ദേശിക്കുന്ന പുരുഷനും സ്ത്രീക്കും പരസ്പരം ഔറത്ത് ഒഴികെയുള്ള ഭാഗങ്ങൾ (മുഖവും മുൻകൈയും) കാണൽ അനുവദനീയവും സുന്നത്തുമാണ്.' },
      { id: 47, tier: 3, q: 'മഹ്ർ (വിവാഹമൂല്യം) പൂർണ്ണമായും നൽകൽ എപ്പോഴാണ് നിർബന്ധമാകുന്നത്? വിവാഹമോചനമുണ്ടായാൽ എന്ത് സംഭവിക്കും?', a: 'ദാമ്പത്യ ബന്ധം (ദുഖൂൽ) നടന്നാലോ ദമ്പതികളിൽ ഒരാൾ മരിച്ചാലോ മഹ്ർ പൂർണ്ണമായും നിർബന്ധമാകും. ദുഖൂലിന് മുമ്പ് ഭർത്താവ് ത്വലാഖ് ചൊല്ലിയാൽ പകുതി മാത്രം നൽകിയാൽ മതി; ഭാര്യയുടെ കാരണത്താലാണെങ്കിൽ മഹ്ർ ഒഴിവാകും.' },
      { id: 48, tier: 3, q: 'ഭാര്യയുടെ ചെലവുകളിൽ (നഫഖ) എന്തൊക്കെ ഉൾപ്പെടും?', a: 'ഭർത്താവിന്റെ സാമ്പത്തിക സ്ഥിതിക്കനുസരിച്ച് ഭക്ഷണം (ദരിദ്രന് 1 മുദ്ദ്, ഇടത്തരക്കാരന് 1.5 മുദ്ദ്, സമ്പന്നന് 2 മുദ്ദ്), നാട്ടുനടപ്പനുസരിച്ചുള്ള കറികൾ (എണ്ണ, നെയ്യ്, സുർക്ക), മാംസം എന്നിവയും താമസവും വസ്ത്രവും നൽകണം.' },
      { id: 49, tier: 3, q: 'ഒരാൾ തന്റെ ഭാര്യയെ 4 മാസത്തിൽ കൂടുതൽ സമീപിക്കില്ലെന്ന് സത്യം ചെയ്താൽ (ഈലാഅ്) എന്താണ് വിധി?', a: 'നാല് മാസം കഴിഞ്ഞാൽ ഭാര്യക്ക് ഭർത്താവിനോട് ഒന്നുകിൽ സമീപിക്കാനോ അല്ലെങ്കിൽ ത്വലാഖ് ചൊല്ലാനോ ആവശ്യപ്പെടാം; വിസമ്മതിച്ചാൽ ഖാളി ത്വലാഖ് നടത്തിക്കൊടുക്കും.' },
      { id: 50, tier: 1, q: 'കുട്ടികൾക്ക് മാതാപിതാക്കൾ ആദ്യം പഠിപ്പിക്കേണ്ട കാര്യം എന്താണെന്നാണ് ഫത്ഹുൽ മുഈൻ പറയുന്നത്?', a: 'നമ്മുടെ പ്രവാചകൻ മുഹമ്മദ് നബി (സ) മക്കയിൽ ജനിക്കുകയും പ്രവാചകനായി നിയോഗിക്കപ്പെടുകയും മദീനയിൽ മരിച്ച് മറമാടപ്പെടുകയും ചെയ്തു എന്നും, വിവരമുള്ള കുട്ടിയോട് നമസ്കരിക്കാൻ കൽപ്പിക്കലും മറ്റും മാതാപിതാക്കൾ പഠിപ്പിക്കേണ്ട ആദ്യ കടമയാണ്.' }
    ]
  }
];

function makeQaCard(q, a) {
  const d = document.createElement('details');
  d.className = 'elf-card';
  const s = document.createElement('summary');
  s.className = 'font-semibold cursor-pointer';
  s.textContent = q;
  const p = document.createElement('p');
  p.className = 'mt-2 text-sm leading-snug';
  p.textContent = a;
  d.append(s, p);
  return d;
}

function renderAgeMasalas() {
  const tier = getUserTier();
  const query = (document.getElementById('qa-search-input')?.value || '').trim().toLowerCase();
  let totalShown = 0;

  // Render categorized 50 Fiqh Q&As (filtered cumulatively by age tier & search)
  const qa50Host = document.getElementById('elf-fiqh50-qa');
  if (qa50Host) {
    let learnt = [];
    try { learnt = JSON.parse(localStorage.getItem('elf_qa50_learnt')) || []; } catch (e) {}
    const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
    qa50Host.replaceChildren();

    fiqh50QaCategories.forEach(cat => {
      const visible = cat.items.filter(item =>
        item.tier <= tier &&
        (!query || item.q.toLowerCase().includes(query) || item.a.toLowerCase().includes(query) || String(item.id) === query)
      );
      if (!visible.length) return;
      totalShown += visible.length;

      const group = make('details', '', 'kfm-topic');
      group.style.setProperty('--c', cat.colour);
      if (query) group.open = true;
      group.append(make('summary', `${cat.title} (${visible.length})`));

      visible.forEach(item => {
        const card = make('details', '', 'kfm-q');
        const label = make('label');
        const box = make('input');
        box.type = 'checkbox';
        box.checked = learnt.includes(item.id);
        box.onchange = () => {
          learnt = box.checked ? [...new Set([...learnt, item.id])] : learnt.filter(x => x !== item.id);
          try { localStorage.setItem('elf_qa50_learnt', JSON.stringify(learnt)); } catch (e) {}
        };
        label.append(box, 'പഠിച്ചു');
        card.append(
          make('summary', `${item.id}. ${item.q}`),
          make('p', `ഉത്തരം: ${item.a}`),
          make('small', 'അവലംബം: ഫത്ഹുൽ മുഈൻ ബിശർഹി ഖുർറത്തിൽ ഐൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'),
          label
        );
        group.append(card);
      });
      qa50Host.append(group);
    });
  }

  // Render quick age-filtered Mas'alas underneath
  const box = document.getElementById('elf-age-masalas');
  if (box) {
    let list = [...ageMasalasData[1]];
    if (tier >= 2) list = [...ageMasalasData[2], ...list];
    if (tier >= 3) list = [...ageMasalasData[3], ...list];
    if (query) {
      list = list.filter(([q, a]) => q.toLowerCase().includes(query) || a.toLowerCase().includes(query));
    }
    totalShown += list.length;

    if (list.length) {
      const hdr = document.createElement('h4');
      hdr.className = 'text-sm font-bold text-slate-700 pt-3 pb-1';
      hdr.textContent = '📌 കൂടുതൽ വേഗത്തിലുള്ള മസ്അലകൾ';
      box.replaceChildren(hdr, ...list.map(([q, a]) => makeQaCard(q, a)));
    } else {
      box.replaceChildren();
    }
  }

  const countPill = document.getElementById('qa-count-pill');
  if (countPill) countPill.textContent = `${totalShown} ചോദ്യങ്ങൾ`;
}

window.elfAnswers = (list) => {
  const box = document.getElementById('elf-cloud-answers');
  if (!box) return;
  box.replaceChildren(...list.map(x => makeQaCard('📌 ' + x.q, x.a)));
};

/* 4-Topic Study Guide with Fathul Mueen Page Citations */
const studyGuideTopics = [
  ['💧 ശുദ്ധിയും വുളൂഉം', '#0369A1', [
    ['കഴുകിയിട്ടും നജസിന്റെ നിറമോ മണമോ പോകുന്നില്ലെങ്കിൽ?', 'രുചി നീങ്ങണം. നീക്കാൻ പ്രയാസമായി നിറമോ മണമോ ഒന്നു മാത്രം ശേഷിച്ചാൽ വിരോധമില്ല. രണ്ടും ഒരുമിച്ച് ശേഷിച്ചാൽ ശുദ്ധിയാവില്ല.'],
    ['ഉറങ്ങി എണീറ്റാൽ വെള്ളപ്പാത്രത്തിൽ കൈ ഇടാമോ?', 'കൈ ശുദ്ധമാണെന്ന് ഉറപ്പില്ലെങ്കിൽ ആദ്യം മൂന്ന് തവണ കഴുകുക. കഴുകാതെ ഇടുന്നത് കറാഹത്താണ്.'],
    ['വുളൂഇൽ ഓരോ അവയവവും എത്ര തവണ കഴുകണം?', 'ഒരു തവണ നിർബന്ധം. മൂന്ന് തവണ സുന്നത്ത്.'],
    ['മിസ്‌വാക്ക് ചെയ്യൽ എന്താണ്?', 'സുന്നത്താണ്. വുളൂഇന്റെയും നിസ്കാരത്തിന്റെയും സമയത്ത് പ്രത്യേകം സുന്നത്തുണ്ട്.'],
    ['വുളൂഅ് ഇല്ലാതെ മുസ്ഹഫ് തൊടാമോ?', 'പാടില്ല. എന്നാൽ വകതിരിവുള്ള കുട്ടിക്ക് പഠനാവശ്യത്തിന് ഇളവുണ്ട്.'],
    ['രണ്ട് ഖുല്ലത്തിൽ കുറഞ്ഞ വെള്ളത്തിൽ നജസ് വീണാൽ?', 'പകർച്ച ഇല്ലെങ്കിലും വെള്ളം നജസാകും. വിട്ടുവീഴ്ചയുള്ള ചില നജസുകൾ ഇതിൽ നിന്ന് ഒഴിവാണ്.', 1],
    ['മുസ്തഅ്മലായ വെള്ളം എന്താണ്?', 'ഫർളായ ശുദ്ധീകരണത്തിന് ഉപയോഗിച്ച, രണ്ട് ഖുല്ലത്തിൽ കുറഞ്ഞ വെള്ളം. അത് ശുദ്ധമാണ്, പക്ഷേ വീണ്ടും ശുദ്ധീകരണത്തിന് പറ്റില്ല.', 1]
  ]],
  ['🤲 നിസ്കാരം', '#047857', [
    ['നിസ്കാരത്തിൽ മറയ്ക്കേണ്ട ഭാഗം (ഔറത്ത്) ഏത്?', 'ആണിന് പൊക്കിളിനും മുട്ടിനും ഇടയിലുള്ളത്. പെണ്ണിന് മുഖവും മുൻകൈയും ഒഴികെ ശരീരം മുഴുവൻ.'],
    ['ഫാതിഹയിൽ ബിസ്മി ഓതണോ?', 'ഓതണം. ബിസ്മി ഫാതിഹയിലെ ഒരു ആയത്താണ്.'],
    ['ഇമാമിന്റെ പിന്നിൽ ഫാതിഹ ഓതണോ?', 'ഓതണം. റുകൂഇൽ എത്തിച്ചേരുന്ന മസ്ബൂഖിനെപ്പോലുള്ളവർക്ക് ഇളവുണ്ട്.'],
    ['നിൽക്കാൻ കഴിയാത്തവൻ എങ്ങനെ നിസ്കരിക്കും?', 'ഇരുന്ന് നിസ്കരിക്കുക. അതിനും കഴിയില്ലെങ്കിൽ ചെരിഞ്ഞു കിടന്ന്.'],
    ['ഒരു സുജൂദ് മറന്നത് പിന്നീട് ഓർമ്മ വന്നാൽ?', 'അടുത്ത റക്അത്തിലെ അതേ സ്ഥാനത്ത് എത്തിയിട്ടില്ലെങ്കിൽ മടങ്ങി ചെയ്യണം. എത്തിയെങ്കിൽ അത് മറന്നതിന് പകരമാകും, ഒരു റക്അത്ത് കൂടി നിസ്കരിക്കണം.', 1],
    ['കാരണമില്ലാത്ത സുന്നത്ത് നിസ്കാരം പാടില്ലാത്ത സമയങ്ങൾ?', 'സുബ്ഹ് നിസ്കരിച്ച ശേഷം, സൂര്യൻ ഉദിച്ചുയരുന്നതു വരെ, നട്ടുച്ച (വെള്ളിയാഴ്ച ഒഴികെ), അസ്വർ നിസ്കരിച്ച ശേഷം അസ്തമയം വരെ. മക്കയിലെ ഹറമിൽ ഈ വിലക്കില്ല.', 1],
    ['ജുമുഅ ആർക്കാണ് നിർബന്ധം?', 'പ്രായപൂർത്തിയും ബുദ്ധിയുമുള്ള, സ്ഥിരതാമസക്കാരനായ, തടസ്സമില്ലാത്ത പുരുഷന്.', 1]
  ]],
  ['🌙 നോമ്പും സകാത്തും', '#6D28D9', [
    ['നോമ്പുള്ളപ്പോൾ ഉമിനീർ ഇറക്കിയാൽ?', 'മറ്റൊന്നും കലരാത്ത ശുദ്ധമായ സ്വന്തം ഉമിനീർ വായിൽ നിന്ന് ഇറക്കിയാൽ നോമ്പ് മുറിയില്ല.'],
    ['നോമ്പുകാരന് ഉച്ചയ്ക്ക് ശേഷം മിസ്‌വാക്ക് ചെയ്യാമോ?', 'ചെയ്താൽ നോമ്പ് മുറിയില്ല, പക്ഷേ കറാഹത്താണ്.', 1],
    ['ഫിത്വർ സകാത്ത് ആർക്കാണ് നിർബന്ധം?', 'പെരുന്നാൾ രാവിലും പകലിലും തനിക്കും ചെലവ് കൊടുക്കേണ്ടവർക്കും വേണ്ടത് കഴിച്ച് മിച്ചമുള്ളവന്.', 1]
  ]],
  ['😊 നല്ല മര്യാദകൾ', '#BE185D', [
    ['ഭക്ഷണം എങ്ങനെ തുടങ്ങണം?', 'ബിസ്മി ചൊല്ലി വലതുകൈ കൊണ്ട് കഴിക്കുക.'],
    ['തുമ്മിയാൽ എന്ത് പറയണം?', 'തുമ്മിയവൻ "അൽഹംദുലില്ലാഹ്" എന്നും കേട്ടവൻ "യർഹമുകല്ലാഹ്" എന്നും പറയുക.']
  ]],
  ['💡 നിത്യജീവിത ഫിഖ്ഹ് അറിവുകൾ', '#0F766E', [
    ['വലതും ഇടതും (തയാമുനും തയാസുറും)', 'ആദരവുള്ള കാര്യങ്ങളിൽ വലത് ഭാഗം മുന്തിക്കൽ സുന്നത്താണ്: വുളൂഅ്, വസ്ത്രവും ചെരുപ്പും ധരിക്കൽ, നഖം വെട്ടൽ, മിസ്‌വാക്ക് ചെയ്യൽ, സാധനങ്ങൾ കൊടുക്കലും വാങ്ങലും. എന്നാൽ അഴുക്ക് നീക്കൽ, ഇസ്തിൻജാഅ്, മൂക്ക് ചീറ്റൽ, വസ്ത്രവും ചെരുപ്പും അഴിക്കൽ എന്നിവയിൽ ഇടത് ഭാഗം മുന്തിക്കലാണ് സുന്നത്ത്.', 0, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['കണ്ണിന്റെ കോണുകളിലെ അഴുക്ക്', 'വുളൂഅ് എടുക്കുമ്പോൾ കണ്ണിന്റെ ഇരു കോണുകളും (മൂഖും ലിഹാസും) ചൂണ്ടുവിരൽ കൊണ്ട് പരിശോധിക്കൽ സുന്നത്താണ്. എന്നാൽ അവിടെ വെള്ളം എത്തുന്നതിനെ തടയുന്ന കട്ടിയുള്ള പീള (റമസ്) ഉണ്ടെങ്കിൽ അത് നീക്കം ചെയ്ത് കഴുകൽ നിർബന്ധമാണ് (വാജിബ്).', 0, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['പള്ളിയിലെ വെള്ളവും മറ്റും (ഇസ്റാഫ്)', 'വുളൂഇൽ മൂന്നിൽ കൂടുതൽ കഴുകുന്നതും വെള്ളം അമിതമായി ഉപയോഗിക്കുന്നതും (ഇസ്റാഫ്) കറാഹത്താണ്. പള്ളികളിലോ മറ്റോ വഖ്ഫ് ചെയ്യപ്പെട്ട വെള്ളമാണെങ്കിൽ അമിതമായി ഉപയോഗിക്കുന്നത് ഹറാമാണ്. അതുപോലെ കുടിക്കാൻ വേണ്ടി മാത്രം വെച്ച വെള്ളം കൊണ്ട് വുളൂഅ് എടുക്കലും ഹറാമാണ്.', 0, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['ഭക്ഷണസമയത്തെ നമസ്കാരം', 'തനിക്ക് താൽപര്യമുള്ള ഭക്ഷണമോ പാനീയമോ മുന്നിൽ വിളമ്പി വെച്ചിരിക്കുമ്പോഴും, മലമൂത്ര വിസർജ്ജനത്തിന് മുട്ടിയിരിക്കുമ്പോഴും നമസ്കരിക്കുന്നത് കറാഹത്താണ്. കാരണം, അത്തരം അവസ്ഥകളിൽ നമസ്കാരത്തിലെ മനഃസാന്നിധ്യം (ഖുശൂഅ്) നഷ്ടപ്പെടും.', 0, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['നമസ്കാരത്തിലെ ശ്രദ്ധിക്കേണ്ട കാര്യങ്ങൾ', 'ആവശ്യമില്ലാതെ നമസ്കാരത്തിൽ മുഖം തിരിക്കുന്നത് കറാഹത്താണ് (ചില പണ്ഡിതർ ഹറാമെന്നും പറയുന്നു). സുത്റ വെച്ച് നമസ്കരിക്കുന്നയാളുടെയും സുത്റയുടെയും ഇടയിലൂടെ നടക്കുന്നത് ഹറാമാണ്.', 0, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['ഉള്ഹിയ്യത്തിലെ ശ്രേഷ്ഠതാ ക്രമം', 'ഏറ്റവും ശ്രേഷ്ഠം 7 ആടുകളാണ്. തുടർന്ന് 1 ഒട്ടകം, 1 പശു, 1 ചെമ്മരിയാട് (ضأن), 1 കോലാട് (معز), ഒട്ടകത്തിലെ ഏഴിലൊന്ന് ഓഹരി, പശുവിലെ ഏഴിലൊന്ന് ഓഹരി എന്നിങ്ങനെയാണ്.', 1, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['ഇഹ്റാമിലെ പ്രധാന വിലക്കുകൾ', 'പുരുഷന്മാർ തുന്നിയതോ ശരീരത്തിൽ ചുറ്റിപ്പിടിക്കുന്നതോ ആയ വസ്ത്രങ്ങൾ ധരിക്കരുത്; തല മറയ്ക്കരുത്. സ്ത്രീകൾ മുഖം മറയ്ക്കാനോ കയ്യുറകൾ (ഗ്ലൗസ്) ധരിക്കാനോ പാടില്ല.', 1, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി'],
    ['മയ്യിത്ത് വീട്ടുകാരോട് ആശ്വാസം പറയൽ (തഅ്സിയത്ത്)', 'മയ്യിത്ത് വീട്ടുകാരെ ആശ്വസിപ്പിക്കുമ്പോൾ (തഅ്സിയത്ത്): "അഅ്ളമല്ലാഹു അജ്റക വ അഹ്സന അസാഅക വ ഗഫറ ലിമയ്യിത്തിക" എന്ന് പറയലും അവർ "ജസാക്കല്ലാഹു ഖൈറൻ" എന്ന് മറുപടി നൽകലും സുന്നത്താണ്.', 1, 'ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി']
  ]]
];

const studyGuideComparisonTable = [
  [
    'നമസ്കാരത്തിലെ പെരുമാറ്റം',
    'തുമ്മിയാൽ പതുക്കെ \'അൽഹംദുലില്ലാഹ്\' ചൊല്ലാം; സലാം പറഞ്ഞാൽ കൈ/തല ആംഗ്യത്താൽ മടക്കാം (നമസ്കാര ശേഷം വാക്കുകൊണ്ടും).',
    'ആവശ്യമില്ലാതെ മുഖം തിരിക്കൽ, ആകാശത്തേക്ക് നോക്കൽ, ശ്രദ്ധ തിരിക്കുന്ന ചിത്രങ്ങളുള്ള വസ്ത്രത്തിലേക്കോ മുസല്ലയിലേക്കോ നോക്കൽ കറാഹത്താണ്.'
  ],
  [
    'വെള്ളത്തിന്റെ ശുദ്ധി',
    'കടൽ വെള്ളം, മഴവെള്ളം, കിണർ വെള്ളം, കസ്തൂരി/കർപ്പൂരം പോലെ വെള്ളത്തിൽ കലരാത്ത വസ്തുക്കൾ അടുത്തിരുന്നതിനാൽ മണം മാറിയ വെള്ളം എന്നിവ ശുദ്ധീകരണത്തിന് ഉപയോഗിക്കാം.',
    'ചൂടുള്ള നാട്ടിൽ ചൂടുകാലത്ത് ഇരുമ്പ്, ചെമ്പ് പോലുള്ള പാത്രങ്ങളിൽ വെയിലുകൊണ്ട് ചൂടായ വെള്ളം (മുശമ്മസ്) കൊണ്ട് വുളൂഅ് എടുക്കൽ കറാഹത്താണ്.'
  ],
  [
    'നായയുടെ നജസ്',
    'വലിയ വെള്ളത്തിൽ (ഖുല്ലതൈൻ/അതിലധികം) വെച്ച് നായയെ തൊട്ടാൽ കൈ നജസാകില്ല (വെള്ളം മറയായി നിൽക്കുമ്പോൾ).',
    'നായ മൂലമുണ്ടാകുന്ന നജസ് 7 പ്രാവശ്യം കഴുകണം; അതിലൊന്ന് ശുദ്ധമായ മണ്ണ് കലർത്തിയ വെള്ളം കൊണ്ടായിരിക്കണം.'
  ],
  [
    'കച്ചവടത്തിലെ അവകാശങ്ങൾ',
    'വിൽപ്പനക്കാരനും വാങ്ങുന്നയാളും കച്ചവട സദസ്സിൽ നിന്ന് പിരിയുന്നത് വരെ കച്ചവടം റദ്ദാക്കാൻ അവകാശമുണ്ട് (ഖിയാറുൽ മജ്ലിസ്).',
    'തന്റെ ഉടമസ്ഥതയിലില്ലാത്ത സാധനങ്ങളോ, അജ്ഞാതമായ സാധനങ്ങളോ, കൈമാറാൻ സാധിക്കാത്തവയോ വിൽക്കാൻ പാടില്ല.'
  ]
];

const studyGuidePart2Table = [
  [
    'അഞ്ചു നമസ്കാരങ്ങളും പ്രവാചകന്മാരും',
    'ഇമാം റാഫിഈ (റ) ഉദ്ധരിക്കുന്നു: സുബ്ഹി ആദം നബി(അ)യുടേയും, ളുഹ്ർ ദാവൂദ് നബി(അ)യുടേയും, അസ്വർ സുലൈമാൻ നബി(അ)യുടേയും, മഗ്രിബ് യഅ്ഖൂബ് നബി(അ)യുടേയും, ഇശാഅ് യൂനുസ് നബി(അ)യുടേയും നമസ്കാരമായിരുന്നു.'
  ],
  [
    'സുന്നത്ത് നമസ്കാരങ്ങളുടെ ശ്രേഷ്ഠത',
    'ഏറ്റവും ശ്രേഷ്ഠമായ സുന്നത്ത് നമസ്കാരം ബലിപെരുന്നാൾ നമസ്കാരമാണ്. തുടർന്ന് ചെറിയ പെരുന്നാൾ, സൂര്യഗ്രഹണം, ചന്ദ്രഗ്രഹണം, മഴയെ തേടൽ, വിത്ർ, ഫജ്റിന്റെ 2 റക്അത്ത്, മറ്റു റവാത്തിബുകൾ, തറാവീഹ്, ളുഹാ എന്നിവയാണ് ക്രമം.'
  ],
  [
    'ഖളാആയ നോമ്പും ഫിദ്യയും',
    'ഒഴിവുകഴിവ് കൂടാതെ നഷ്ടപ്പെട്ട റമളാൻ നോമ്പ് ഉടനെ ഖളാഅ് വീട്ടണം. ന്യായമായ കാരണത്താൽ നഷ്ടപ്പെട്ടത് അടുത്ത റമളാനിന് മുമ്പ് വീട്ടണം. അടുത്ത റമളാൻ വരെ കാരണങ്ങളില്ലാതെ പിന്തിപ്പിച്ചാൽ ഖളാഇനൊപ്പം ഓരോ ദിവസത്തിനും ഓരോ മുദ്ദ് ഭക്ഷണം ഫിദ്യ നൽകണം (വർഷങ്ങൾ കൂടുന്നതിനനുസരിച്ച് മുദ്ദും ആവർത്തിക്കും).'
  ],
  [
    'കപ്പലിൽ മരിച്ചാൽ',
    'യാത്രയ്ക്കിടെ കപ്പലിൽ ഒരാൾ മരണപ്പെടുകയും കരയിൽ മറമാടാൻ സാധിക്കാതിരിക്കുകയും ചെയ്താൽ കുളിപ്പിച്ച്, കഫൻ ചെയ്ത്, നമസ്കരിച്ച ശേഷം മൃതദേഹം രണ്ട് പലകകൾക്കിടയിലോ ഭാരമുള്ള കല്ലോ മറ്റോ കെട്ടിയോ കടലിൽ താഴ്ത്തണം.'
  ],
  [
    'മയ്യിത്തിന്റെ ആദരവും പോസ്റ്റ്മോർട്ടവും',
    'മയ്യിത്തിന്റെ എല്ലാ അവയവങ്ങൾക്കും ആദരവുണ്ട്. ആവശ്യമില്ലാതെ മുടിയോ നഖമോ മുറിക്കുന്നത് കറാഹത്താണ്. നിർബന്ധിത സാഹചര്യമില്ലാതെ മയ്യിത്തിന്റെ ശരീരം കീറിമുറിക്കുന്നത് (പോസ്റ്റ്മോർട്ടം) ഹറാമാണ്.'
  ]
];

const studyGuidePages = {
  'നിറമോ മണമോ': '90', 'മുസ്ഹഫ്': '77', 'നജസ് വീണാൽ': '59', 'മുസ്തഅ്മലായ': '56',
  'ബിസ്മി ഓതണോ': '110', 'ഇമാമിന്റെ പിന്നിൽ': '110', 'പാടില്ലാത്ത സമയങ്ങൾ': '101 (ഭാഗികം)',
  'ജുമുഅ ആർക്കാണ്': '200', 'ഫിത്വർ സകാത്ത്': '242 (ഭാഗികം)'
};

function renderStudyGuide() {
  const host = document.getElementById('study-guide-list');
  if (!host) return;
  let learnt = [];
  try { learnt = JSON.parse(localStorage.getItem('elf_learnt')) || []; } catch (e) {}

  const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
  const source = (q, customSrc) => {
    if (customSrc) return 'അവലംബം: ' + customSrc;
    const key = Object.keys(studyGuidePages).find(k => q.includes(k));
    return key ? 'ഫത്ഹുൽ മുഈൻ പരിഭാഷ, പേജ് ' + studyGuidePages[key] : 'പുസ്തകവുമായി ഒത്തുനോക്കിയിട്ടില്ല';
  };

  host.replaceChildren();
  studyGuideTopics.forEach(([title, colour, items]) => {
    const group = make('details', '', 'kfm-topic');
    group.style.setProperty('--c', colour);
    group.append(make('summary', title));
    items.forEach(([q, a, adult, customSrc]) => {
      const card = make('details', '', 'kfm-q' + (adult ? ' kfm-a' : ''));
      const label = make('label');
      const box = make('input');
      box.type = 'checkbox';
      box.checked = learnt.includes(q);
      box.onchange = () => {
        learnt = box.checked ? [...learnt, q] : learnt.filter(x => x !== q);
        try { localStorage.setItem('elf_learnt', JSON.stringify(learnt)); } catch (e) {}
      };
      label.append(box, 'പഠിച്ചു');
      card.append(make('summary', q), make('p', a), make('small', source(q, customSrc)), label);
      group.append(card);
    });
    host.append(group);
  });

  const tblHost = document.getElementById('study-guide-table');
  if (tblHost) {
    const buildTableCard = (title, desc, headers, rows) => {
      const section = make('div', '', 'bg-white rounded-3xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3');
      section.append(
        make('h3', title, 'text-base sm:text-lg font-extrabold text-slate-900'),
        make('p', desc, 'text-xs text-slate-500 font-semibold')
      );
      const wrap = make('div', '', 'syl-table-wrap');
      const table = make('table', '', 'syl-table');
      const thead = make('thead');
      const hrow = make('tr');
      headers.forEach(h => hrow.append(make('th', h)));
      thead.append(hrow);
      const tbody = make('tbody');
      rows.forEach(cols => {
        const tr = make('tr');
        cols.forEach((cell, i) => tr.append(make('td', cell, i === 0 ? 'font-bold text-slate-900' : '')));
        tbody.append(tr);
      });
      table.append(thead, tbody);
      wrap.append(table);
      section.append(
        wrap,
        make('p', 'അവലംബം: ഫത്ഹുൽ മുഈൻ & ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി', 'text-[11px] font-semibold text-slate-500')
      );
      return section;
    };

    const wrapAll = make('div', '', 'space-y-5');
    wrapAll.append(
      buildTableCard(
        '📋 പ്രധാന ഫിഖ്ഹ് താരതമ്യ പട്ടിക',
        'നിത്യജീവിതത്തിൽ ശ്രദ്ധിക്കേണ്ട അനുവദനീയമായ കാര്യങ്ങളും കറാഹത്ത്/ഹറാം കാര്യങ്ങളും ഒറ്റനോട്ടത്തിൽ:',
        ['വിഷയം', 'അനുവദനീയമായത് / സുന്നത്ത്', 'കറാഹത്ത് / ഹറാം / ശ്രദ്ധിക്കേണ്ടത്'],
        studyGuideComparisonTable
      ),
      buildTableCard(
        '📚 നിത്യജീവിത ഫിഖ്ഹ് വിധികൾ (ഭാഗം 2)',
        'കിതാബുകളിൽ നിന്നുള്ള പ്രധാന വിധികൾ ചുരുക്കത്തിൽ:',
        ['വിഷയം', 'നിത്യജീവിതത്തിലെ പ്രധാന വിധികൾ (കിതാബുകളിൽ നിന്ന്)'],
        studyGuidePart2Table
      )
    );
    tblHost.replaceChildren(wrapAll);
  }
}

// ============================================================================
// 12. UNIFIED FORM MODAL (Ask Mas'ala, Mistake Report, Forgot PIN, Admin Inbox)
// ============================================================================
function openElfForm(type, title, fields, quote = '') {
  const modal = document.getElementById('elf-modal');
  const box = modal.firstElementChild;
  const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

  box.replaceChildren(make('h3', title, 'font-extrabold text-lg'));
  if (quote) box.append(make('p', '“' + quote + '”', 'elf-card'));

  const inputs = fields.map(hint => Object.assign(make('textarea', '', 'elf-in'), { placeholder: hint, rows: 2, maxLength: 500 }));
  const send = make('button', 'അയക്കുക', 'elf-btn w-full');
  const close = make('button', 'അടയ്ക്കുക', 'w-full mt-3 underline');
  close.onclick = () => { modal.style.display = 'none'; };

  send.onclick = async () => {
    const text = inputs.map(i => i.value.trim());
    if (!text[0]) return showToast('ആദ്യത്തെ കള്ളി പൂരിപ്പിക്കൂ');
    send.disabled = true;
    try {
      await window.elf.send({ type, text: text.join(' | '), quote, at: Date.now() });
      modal.style.display = 'none';
      showToast('അഡ്മിന് അയച്ചു ✅');
    } catch (e) {
      send.disabled = false;
      showToast('അയക്കാൻ പറ്റിയില്ല. വീണ്ടും ശ്രമിക്കൂ.');
    }
  };

  box.append(...inputs, send, close);
  modal.style.display = 'flex';
}

function openAskMasalaForm() {
  openElfForm('question', 'മസ്അല ചോദിക്കുക', ['നിങ്ങളുടെ ചോദ്യം']);
}

function openForgotPinForm() {
  document.getElementById('kf-login').style.display = 'none';
  openElfForm('password', 'PIN മറന്നു', ['യൂസർനെയിം', 'നിങ്ങളുടെ ഫോൺ / WhatsApp നമ്പർ']);
}

async function openAdminInbox() {
  const modal = document.getElementById('elf-modal');
  const box = modal.firstElementChild;
  const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  try {
    const items = await window.elf.inbox();
    const close = make('button', 'അടയ്ക്കുക', 'w-full mt-3 underline');
    close.onclick = () => { modal.style.display = 'none'; };
    box.replaceChildren(make('h3', `ഇൻബോക്സ് (${items.length})`, 'font-extrabold text-lg'));
    if (!items.length) {
      box.append(make('p', 'പുതിയ സന്ദേശങ്ങളൊന്നുമില്ല ✅', 'elf-card text-sm'));
    }
    items.forEach(m => {
      const d = make('div', '', 'elf-card');
      d.append(make('b', { question: 'ചോദ്യം', report: 'തെറ്റ്', password: 'PIN' }[m.type] || m.type), make('p', m.text));
      if (m.quote) d.append(make('p', '“' + m.quote + '”', 'text-xs text-slate-500 mt-1'));
      const reply = Object.assign(make('textarea', '', 'elf-in'), { placeholder: 'ഉത്തരം (എല്ലാവർക്കും കാണാം)' });
      const done = make('button', m.type === 'question' ? 'പ്രസിദ്ധീകരിക്കുക' : 'പരിഹരിച്ചു', 'elf-btn');
      done.onclick = async () => {
        if (m.type === 'question' && !reply.value.trim()) return showToast('ഉത്തരം എഴുതൂ');
        try { await window.elf.close(m, reply.value.trim()); d.remove(); showToast('പൂർത്തിയായി ✅'); }
        catch (e) { showToast('സേവ് ആയില്ല'); }
      };
      if (m.type === 'question') d.append(reply);
      d.append(done);
      box.append(d);
    });
    box.append(close);
    modal.style.display = 'flex';
  } catch (e) {
    showToast('ഇൻബോക്സ് തുറക്കാൻ പറ്റിയില്ല (Rules പരിശോധിക്കൂ)');
  }
}

/* Select text anywhere to report a mistake */
let pickedReportText = '';
function initSelectionReport() {
  const reportBtn = document.getElementById('elf-report');
  const modal = document.getElementById('elf-modal');
  document.addEventListener('selectionchange', () => {
    const s = String(window.getSelection()).trim();
    if (s) pickedReportText = s.slice(0, 300);
    reportBtn.style.display = s && modal.style.display !== 'flex' ? 'block' : 'none';
  });
  reportBtn.onpointerdown = e => e.preventDefault();
  reportBtn.onclick = () => {
    reportBtn.style.display = 'none';
    openElfForm('report', 'തെറ്റ് റിപ്പോർട്ട്', ['എന്താണ് തെറ്റ്?'], pickedReportText);
  };
}

// ============================================================================
// 13. FIREBASE MODULES (Admin Auth, Child Login, Inbox/Answers, Direct Upload)
// ============================================================================
window.fbAdmin = {
  configured: false,
  signIn: async () => { throw new Error('Firebase Auth ലോഡ് ആകുന്നു...'); },
  signOut: async () => {},
  saveConfig: async () => {}
};
window.elf = {
  send: async () => { throw new Error('Firebase ലഭ്യമല്ല'); },
  inbox: async () => [],
  close: async () => {}
};

let openChildLoginHandler = () => showToast('അക്കൗണ്ട് സൗകര്യം ലോഡ് ആകുന്നു...');
let childGoogleSignInHandler = () => showToast('Google ലോഗിൻ ലോഡ് ആകുന്നു...');
let childPasswordResetHandler = () => showToast('പാസ്‌വേഡ് റീസെറ്റ് സൗകര്യം ലോഡ് ആകുന്നു...');
let childLoginTab = 'email';

function showChildAuthMsg(msg, tone = 'info') {
  const el = document.getElementById('kf-auth-msg');
  if (!el) return;
  if (!msg) {
    el.className = 'kf-auth-msg hidden';
    el.textContent = '';
    return;
  }
  el.className = `kf-auth-msg ${tone === 'ok' ? 'ok' : (tone === 'err' ? 'err' : '')}`.trim();
  el.textContent = msg;
}

function setChildLoginTab(tab) {
  childLoginTab = tab === 'legacy' ? 'legacy' : 'email';
  const isEmail = childLoginTab === 'email';
  document.getElementById('kf-tab-email')?.classList.toggle('active', isEmail);
  document.getElementById('kf-tab-legacy')?.classList.toggle('active', !isEmail);
  document.getElementById('kf-email-fields')?.classList.toggle('hidden', !isEmail);
  document.getElementById('kf-legacy-fields')?.classList.toggle('hidden', isEmail);
  ['kf-email-input', 'kf-pass-input'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.disabled = !isEmail; el.required = isEmail; }
  });
  ['kf-user-input', 'kf-pin-input'].forEach(id => {
    const el = document.getElementById(id);
    if (el) { el.disabled = isEmail; el.required = !isEmail; }
  });
  showChildAuthMsg('');
}

function openChildLogin() {
  showChildAuthMsg('');
  openChildLoginHandler();
}
function signInChildWithGoogle() { childGoogleSignInHandler(); }
function sendChildPasswordReset() { childPasswordResetHandler(); }

async function initFirebaseModules() {
  const base = 'https://www.gstatic.com/firebasejs/11.6.1/';
  try {
    const [AppMod, AuthMod, FsMod, StorageMod] = await Promise.all([
      import(base + 'firebase-app.js'),
      import(base + 'firebase-auth.js'),
      import(base + 'firebase-firestore.js'),
      import(base + 'firebase-storage.js')
    ]);

    // --- A. Main App: Admin Auth, Public Config, Inbox/Answers & Storage ---
    const mainApp = AppMod.initializeApp(FIREBASE_CONFIG);
    const adminAuth = AuthMod.getAuth(mainApp);
    const db = FsMod.getFirestore(mainApp);
    const storage = StorageMod.getStorage(mainApp);
    const configDocRef = FsMod.doc(db, 'artifacts', APP_ID, 'public', 'data', 'kunju_fiqh_config', 'media');
    const col = name => FsMod.collection(db, 'artifacts', APP_ID, 'public', 'data', name);

    window.fbAdmin.configured = true;
    window.fbAdmin.signIn = (email, pass) => AuthMod.signInWithEmailAndPassword(adminAuth, email, pass);
    window.fbAdmin.signOut = () => AuthMod.signOut(adminAuth);
    window.fbAdmin.saveConfig = async (payload) => {
      const u = adminAuth.currentUser;
      if (!u || u.isAnonymous) return;
      await FsMod.setDoc(configDocRef, { ...payload, updatedAt: Date.now(), updatedBy: u.email || u.uid }, { merge: true });
    };

    AuthMod.onAuthStateChanged(adminAuth, (user) => {
      const verifiedAdmin = Boolean(user && !user.isAnonymous);
      onFirebaseAdminState(verifiedAdmin, user ? (user.email || user.uid) : '');
    });

    FsMod.onSnapshot(configDocRef, (snap) => {
      if (snap.exists()) applyCloudConfig(snap.data());
    }, (err) => console.warn('Public config read:', err.message));

    // Mas'ala Inbox & Published Answers
    window.elf = {
      send: data => FsMod.addDoc(col('el_fiqh_inbox'), data),
      inbox: async () => (await FsMod.getDocs(col('el_fiqh_inbox'))).docs.map(d => ({ id: d.id, ...d.data() })),
      close: async (m, a) => {
        if (a) await FsMod.addDoc(col('el_fiqh_answers'), { q: m.text, a, at: Date.now() });
        await FsMod.deleteDoc(FsMod.doc(col('el_fiqh_inbox'), m.id));
      }
    };
    FsMod.onSnapshot(col('el_fiqh_answers'), s => window.elfAnswers(s.docs.map(d => d.data())), () => {});

    // Direct video upload to Firebase Storage (used when GitHub Token is not set)
    firebaseUploadVideo = async (key, file) => {
      if (file.size > 50 * 1024 * 1024) return showToast('50 MB-ൽ താഴെയുള്ള ഫയൽ തിരഞ്ഞെടുക്കൂ');
      try {
        const target = StorageMod.ref(storage, `el-fiqh/${key}/${Date.now()}_${file.name}`);
        const task = StorageMod.uploadBytesResumable(target, file, { contentType: file.type });
        task.on('state_changed', t => showToast(`അപ്‌ലോഡ്: ${Math.round(100 * t.bytesTransferred / t.totalBytes)}%`));
        await task;
        cloudUrls[key] = await StorageMod.getDownloadURL(target);
        await window.fbAdmin.saveConfig({ cloudUrls });
        await idbDelete(key); delete localMedia[key];
        updateAdminCount(); renderMedia('wudu'); renderMedia('salah');
        if (!document.getElementById('modal-manager').classList.contains('hidden')) renderManagerList();
        showToast('വീഡിയോ എല്ലാവർക്കുമായി സേവ് ചെയ്തു ✅');
      } catch (e) {
        showToast('ക്ലൗഡ് അപ്‌ലോഡ് പരാജയപ്പെട്ടു; ഈ ഉപകരണത്തിൽ സേവ് ചെയ്യുന്നു...');
        await saveFileToSlotLocal(key, file);
      }
    };

    // --- B. Separate Child App: Student Accounts & Cloud Progress Sync ---
    const childApp = AppMod.initializeApp(FIREBASE_CONFIG, 'child');
    const childAuth = AuthMod.getAuth(childApp);
    const childDb = FsMod.getFirestore(childApp);
    const DOMAIN = '@child.kunjufiqh.example';
    const userRef = uid => FsMod.doc(childDb, 'artifacts', APP_ID, 'users', uid, 'profile', 'main');
    const overlay = document.getElementById('kf-login');
    const authBtn = document.getElementById('child-auth-btn');
    const profileLink = document.getElementById('profile-account-link');
    let ready = false, isNew = false, initialAuthChecked = false;

    const upload = () => FsMod.setDoc(userRef(childAuth.currentUser.uid), { ...profile })
      .catch(() => showToast('ഇന്റർനെറ്റിൽ സേവ് ചെയ്യാൻ പറ്റിയില്ല'));
    cloudUploadProfile = () => { if (ready && childAuth.currentUser) upload(); };

    AuthMod.onAuthStateChanged(childAuth, async user => {
      ready = false;
      if (authBtn) {
        authBtn.textContent = user
          ? (isEn() ? '🚪 Logout' : '🚪 ലോഗ് ഔട്ട്')
          : (isEn() ? '👤 Login' : '👤 ലോഗിൻ');
      }
      if (profileLink) profileLink.style.display = user ? 'none' : '';
      if (!user) {
        if (!initialAuthChecked) {
          initialAuthChecked = true;
          closeModal('modal-profile');
          setChildLoginTab('email');
          if (overlay) overlay.style.display = 'flex';
        }
        return;
      }
      initialAuthChecked = true;
      try {
        const snap = await FsMod.getDoc(userRef(user.uid));
        const cloud = snap.exists() ? snap.data() : null;
        const same = profile.uid === user.uid;
        if (cloud) {
          if (same) {
            cloud.completedLessons = [...new Set([...(cloud.completedLessons || []), ...profile.completedLessons])];
            cloud.readStories = [...new Set([...(cloud.readStories || []), ...(profile.readStories || [])])];
            cloud.stars = Math.max(cloud.stars || 0, profile.stars);
            cloud.badges = [...new Map([...(cloud.badges || []), ...profile.badges].map(b => [b.name, b])).values()];
            cloud.startedLearning = Boolean(cloud.startedLearning || profile.startedLearning || cloud.completedLessons.length > 0);
          }
          Object.assign(profile, cloud);
          if (!Array.isArray(profile.readStories)) profile.readStories = [];
          if (profile.startedLearning === undefined) profile.startedLearning = profile.completedLessons.length > 0;
          if (cloud.ageLevel && cloud.onboarded && cloud.ageConfirmed === undefined) {
            profile.ageConfirmed = true;
          }
        } else if (profile.uid && !same) {
          Object.assign(profile, { name: '', age: null, ageConfirmed: false, ageLevel: 'little', teen: false, stars: 0, completedLessons: [], readStories: [], badges: [], deedDoneDate: '', deedsDoneToday: { date: '', indices: [] }, startedLearning: false });
        }
        if (!cloud && !profile.name && user.displayName) {
          profile.name = user.displayName;
        }
        const needsAgePrompt = isNew || !profile.ageConfirmed;
        isNew = false;
        profile.uid = user.uid;
        profile.onboarded = true;
        ready = true;
        saveProfile();
        closeModal('modal-profile');
        overlay.style.display = 'none';
        applyProfileUI();
        if (getUserTier() === 1 && activeTab === 'advanced') switchTab('home');
        restartQuiz();
        if (needsAgePrompt) {
          openProfileModal({ requireAge: !profile.ageConfirmed });
        }
      } catch (e) {
        showToast('പഴയ പുരോഗതി എടുക്കാൻ പറ്റിയില്ല. വീണ്ടും ശ്രമിക്കൂ.');
      }
    });

    AuthMod.getRedirectResult(childAuth).catch(e => {
      if (e && e.code) {
        showChildAuthMsg(e.code === 'auth/unauthorized-domain'
          ? `Firebase Console → Authentication → Settings → Authorised domains-ൽ ${location.hostname} ചേർക്കൂ.`
          : 'Google ലോഗിൻ പൂർത്തിയാക്കാൻ പറ്റിയില്ല. വീണ്ടും ശ്രമിക്കൂ.', 'err');
      }
    });

    openChildLoginHandler = async () => {
      if (!childAuth.currentUser) {
        setChildLoginTab('email');
        overlay.style.display = 'flex';
        return;
      }
      if (!confirm('ലോഗ് ഔട്ട് ചെയ്യണോ?')) return;
      if (ready) await upload();
      await AuthMod.signOut(childAuth);
      localStorage.removeItem(PROFILE_KEY);
      location.reload();
    };

    childGoogleSignInHandler = async () => {
      const btn = document.getElementById('kf-google-btn');
      if (btn) btn.disabled = true;
      showChildAuthMsg('Google അക്കൗണ്ടുമായി ബന്ധിപ്പിക്കുന്നു...', 'info');
      const provider = new AuthMod.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      try {
        await AuthMod.signInWithPopup(childAuth, provider);
        showChildAuthMsg('');
        overlay.style.display = 'none';
        showToast('Google വഴി ലോഗിൻ ചെയ്തു! ✅');
      } catch (e) {
        if (e.code === 'auth/popup-blocked' || e.code === 'auth/operation-not-supported-in-this-environment') {
          try {
            await AuthMod.signInWithRedirect(childAuth, provider);
            return;
          } catch (re) {
            showChildAuthMsg('Google ലോഗിൻ തുറക്കാൻ പറ്റിയില്ല. ഇമെയിൽ ലോഗിൻ ഉപയോഗിക്കൂ.', 'err');
          }
        } else if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') {
          showChildAuthMsg('');
        } else if (e.code === 'auth/operation-not-allowed') {
          showChildAuthMsg('Firebase Console → Authentication → Sign-in method-ൽ Google ഓൺ ആക്കിയിട്ടില്ല.', 'err');
        } else if (e.code === 'auth/unauthorized-domain') {
          showChildAuthMsg(`Firebase Console → Authentication → Settings → Authorised domains-ൽ ${location.hostname} ചേർക്കൂ.`, 'err');
        } else {
          showChildAuthMsg('Google ലോഗിൻ ആയില്ല. വീണ്ടും ശ്രമിക്കൂ.', 'err');
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    };

    childPasswordResetHandler = async () => {
      const email = (document.getElementById('kf-email-input')?.value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showChildAuthMsg('ആദ്യം മുകളിൽ നിങ്ങളുടെ ഇമെയിൽ വിലാസം നൽകുക, എന്നിട്ട് ഈ ബട്ടൺ അമർത്തൂ.', 'err');
        document.getElementById('kf-email-input')?.focus();
        return;
      }
      showChildAuthMsg('റീസെറ്റ് ലിങ്ക് അയക്കുന്നു...', 'info');
      try {
        await AuthMod.sendPasswordResetEmail(childAuth, email);
        showChildAuthMsg(`✅ പാസ്‌വേഡ് മാറ്റാനുള്ള ലിങ്ക് ${email}-ലേക്ക് അയച്ചു! ഇൻബോക്സ് (അല്ലെങ്കിൽ Spam/Junk) പരിശോധിക്കൂ.`, 'ok');
        showToast('പാസ്‌വേഡ് റീസെറ്റ് ലിങ്ക് ഇമെയിലിൽ അയച്ചു! 📧');
      } catch (e) {
        const msg = e.code === 'auth/invalid-email'
          ? 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.'
          : e.code === 'auth/user-not-found'
            ? 'ഈ ഇമെയിലിൽ അക്കൗണ്ട് കണ്ടെത്തിയില്ല.'
            : e.code === 'auth/too-many-requests'
              ? 'ഒരുപാട് തവണ ശ്രമിച്ചു; കുറച്ച് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ.'
              : 'റീസെറ്റ് ലിങ്ക് അയക്കാൻ പറ്റിയില്ല. ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിക്കൂ.';
        showChildAuthMsg(msg, 'err');
      }
    };

    document.getElementById('kf-login-form').onsubmit = async event => {
      event.preventDefault();
      const form = event.target;
      const action = event.submitter?.value || (childLoginTab === 'legacy' ? 'in-legacy' : 'in');
      const isLegacy = action.endsWith('-legacy') || childLoginTab === 'legacy';
      isNew = action.startsWith('new');
      showChildAuthMsg('');

      try {
        const make = isNew ? AuthMod.createUserWithEmailAndPassword : AuthMod.signInWithEmailAndPassword;
        if (isLegacy) {
          const uname = (form.user?.value || '').trim().toLowerCase();
          const pin = form.pin?.value || '';
          await make(childAuth, uname + DOMAIN, pin);
        } else {
          const email = (form.email?.value || '').trim().toLowerCase();
          const password = form.password?.value || '';
          await make(childAuth, email, password);
        }
        overlay.style.display = 'none';
        form.reset();
        showToast(isNew ? 'പുതിയ അക്കൗണ്ട് ഉണ്ടാക്കി! ✅' : 'ലോഗിൻ വിജയകരം! ✅');
      } catch (e) {
        isNew = false;
        let msg;
        if (isLegacy) {
          msg = e.code === 'auth/email-already-in-use'
            ? 'ഈ യൂസർനെയിം മറ്റൊരാൾ എടുത്തു.'
            : 'ലോഗിൻ ആയില്ല. യൂസർനെയിമും 6 അക്ക PIN-ഉം പരിശോധിക്കൂ.';
        } else {
          msg = e.code === 'auth/email-already-in-use'
            ? 'ഈ ഇമെയിലിൽ ഇതിനകം അക്കൗണ്ട് ഉണ്ട് — ലോഗിൻ ചെയ്യൂ (അല്ലെങ്കിൽ പാസ്‌വേഡ് മറന്നു അമർത്തൂ).'
            : e.code === 'auth/invalid-email'
              ? 'ശരിയായ ഇമെയിൽ വിലാസം നൽകുക.'
              : e.code === 'auth/weak-password'
                ? 'കുറഞ്ഞത് 6 അക്ഷരമോ അക്കമോ ഉള്ള പാസ്‌വേഡ് നൽകുക.'
                : 'ഇമെയിലോ പാസ്‌വേഡോ തെറ്റാണ്. മറന്നെങ്കിൽ താഴെ "പാസ്‌വേഡ് മറന്നു" അമർത്തൂ.';
        }
        showChildAuthMsg(msg, 'err');
        showToast(msg);
      }
    };
  } catch (e) {
    console.warn('Firebase modules failed to initialize:', e.message);
    document.getElementById('firebase-setup-note')?.classList.remove('hidden');
    if (!profile.onboarded || !profile.ageConfirmed) {
      openProfileModal({ requireAge: !profile.ageConfirmed });
    }
  }
}

// ============================================================================
// 14. APP INITIALIZATION
// ============================================================================
window.addEventListener('DOMContentLoaded', async () => {
  initTheme();
  applyProfileUI();
  initSelectionReport();
  await openVideoDB().catch(() => {});
  await idbLoadAll().catch(() => {});
  renderStudyGuide();
  setCharacter('boy');
  hydrateAudioWidgets();
  switchGame(1);
  initOrderGame('wudu');
  initSortGame('water');
  initTapGame('wudu');
  applyProfileUI();
  prepareQuiz();
  initFirebaseModules();
  probeStaticAudios();
});
// ============================================================================
// 15. PIN RECOVERY SYSTEM (Auto-Backup + Admin One-Time Recovery Code)
// ============================================================================
(function () {
  const DOMAIN = '@child.kunjufiqh.example';
  let AppMod = null, AuthMod = null, FsMod = null;
  let mainDb = null, childAuth = null, childDb = null;

  async function ensureRecoveryFirebase() {
    if (mainDb && childAuth && childDb) return true;
    try {
      const base = 'https://www.gstatic.com/firebasejs/11.6.1/';
      [AppMod, AuthMod, FsMod] = await Promise.all([
        import(base + 'firebase-app.js'),
        import(base + 'firebase-auth.js'),
        import(base + 'firebase-firestore.js')
      ]);

      const waitApp = async (name) => {
        for (let i = 0; i < 30; i++) {
          const found = AppMod.getApps().find(a => a.name === (name || '[DEFAULT]'));
          if (found) return found;
          await new Promise(r => setTimeout(r, 250));
        }
        return name ? AppMod.initializeApp(FIREBASE_CONFIG, name) : AppMod.initializeApp(FIREBASE_CONFIG);
      };

      const mainApp = await waitApp();
      const childApp = await waitApp('child');
      mainDb = FsMod.getFirestore(mainApp);
      childAuth = AuthMod.getAuth(childApp);
      childDb = FsMod.getFirestore(childApp);
      return true;
    } catch (e) {
      return false;
    }
  }

  function getChildUsername(user) {
    if (!user || !user.email || !user.email.endsWith(DOMAIN)) return '';
    return user.email.slice(0, -DOMAIN.length).toLowerCase();
  }

  async function syncBackupToCloud() {
    if (!(await ensureRecoveryFirebase())) return;
    const u = childAuth.currentUser;
    const uname = getChildUsername(u);
    if (!uname) return;
    try {
      const ref = FsMod.doc(childDb, 'artifacts', APP_ID, 'public', 'data', 'el_fiqh_backups', uname);
      await FsMod.setDoc(ref, {
        uid: u.uid,
        username: uname,
        name: profile.name || '',
        mascot: profile.mascot || 'cat',
        age: Number(profile.age) > 0 ? Number(profile.age) : null,
        ageConfirmed: Boolean(profile.ageConfirmed),
        ageLevel: profile.ageLevel || 'little',
        teen: Boolean(profile.teen),
        stars: Number(profile.stars) || 0,
        completedLessons: Array.isArray(profile.completedLessons) ? profile.completedLessons : [],
        readStories: Array.isArray(profile.readStories) ? profile.readStories : [],
        badges: Array.isArray(profile.badges) ? profile.badges : [],
        deedDoneDate: profile.deedDoneDate || '',
        deedsDoneToday: profile.deedsDoneToday || { date: '', indices: [] },
        startedLearning: Boolean(profile.startedLearning),
        updatedAt: Date.now()
      }, { merge: true });
    } catch (e) {}
  }

  // Wrap saveProfile so every progress change updates the username backup
  const origSaveProfile = window.saveProfile;
  window.saveProfile = function () {
    origSaveProfile();
    syncBackupToCloud();
  };

  function makeRecoveryCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const arr = new Uint32Array(6);
    crypto.getRandomValues(arr);
    return 'EF-' + Array.from(arr, n => chars[n % chars.length]).join('');
  }

  // Student UI: Claim recovery code into their new account
  window.openRecoveryClaimModal = async function () {
    if (!(await ensureRecoveryFirebase())) return showToast('ഇന്റർനെറ്റ് കണക്ഷൻ പരിശോധിക്കൂ.');
    if (!childAuth.currentUser) {
      closeModal('modal-profile');
      showToast('ആദ്യം പുതിയ യൂസർനെയിമും PIN-ഉം വെച്ച് ലോഗിൻ ചെയ്യൂ, എന്നിട്ട് കോഡ് നൽകുക.');
      openChildLogin();
      return;
    }

    closeModal('modal-profile');
    const modal = document.getElementById('elf-modal');
    const box = modal.firstElementChild;
    const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

    box.replaceChildren(
      make('h3', '🔑 റിക്കവറി കോഡ് നൽകുക', 'font-extrabold text-lg'),
      make('p', 'അഡ്മിൻ WhatsApp-ൽ അയച്ചുതന്ന കോഡ് (ഉദാ: EF-48K92P) ഇവിടെ നൽകിയാൽ പഴയ നക്ഷത്രങ്ങളും പാഠങ്ങളും തിരികെ ലഭിക്കും.', 'text-xs text-slate-600 mt-1')
    );

    const input = Object.assign(make('input', '', 'elf-in'), { placeholder: 'EF-XXXXXX', maxLength: 12 });
    input.style.textTransform = 'uppercase';
    const claimBtn = make('button', 'പുരോഗതി തിരികെ എടുക്കുക ✅', 'elf-btn w-full');
    const closeBtn = make('button', 'അടയ്ക്കുക', 'w-full mt-3 underline');
    closeBtn.onclick = () => { modal.style.display = 'none'; };

    claimBtn.onclick = async () => {
      const code = input.value.trim().toUpperCase();
      if (!/^EF-[A-Z0-9]{6}$/.test(code)) return showToast('കൃത്യമായ റിക്കവറി കോഡ് നൽകുക (ഉദാ: EF-48K92P)');
      claimBtn.disabled = true;
      try {
        const recRef = FsMod.doc(childDb, 'artifacts', APP_ID, 'public', 'data', 'el_fiqh_recovery', code);
        const snap = await FsMod.getDoc(recRef);
        if (!snap.exists()) {
          claimBtn.disabled = false;
          return showToast('ഈ കോഡ് തെറ്റാണ് അല്ലെങ്കിൽ ഇതിനകം ഉപയോഗിച്ചു കഴിഞ്ഞു.');
        }
        const d = snap.data();
        profile.name = d.name || profile.name;
        profile.mascot = d.mascot || profile.mascot;
        profile.ageLevel = d.ageLevel || profile.ageLevel;
        profile.teen = Boolean(d.teen);
        profile.stars = Math.max(Number(profile.stars) || 0, Number(d.stars) || 0);
        profile.completedLessons = [...new Set([...(profile.completedLessons || []), ...(d.completedLessons || [])])];
        profile.readStories = [...new Set([...(profile.readStories || []), ...(d.readStories || [])])];
        profile.badges = [...new Map([...(profile.badges || []), ...(d.badges || [])].map(b => [b.name, b])).values()];
        if (d.deedDoneDate) profile.deedDoneDate = d.deedDoneDate;
        if (d.deedsDoneToday && typeof d.deedsDoneToday === 'object') profile.deedsDoneToday = d.deedsDoneToday;
        profile.startedLearning = Boolean(profile.startedLearning || d.startedLearning || profile.completedLessons.length > 0);

        window.saveProfile();
        await FsMod.deleteDoc(recRef).catch(() => {});
        modal.style.display = 'none';
        applyProfileUI();
        restartQuiz();
        playChime('cheer');
        showToast(`പഴയ പുരോഗതി തിരികെ ലഭിച്ചു! ⭐ ${profile.stars}`);
      } catch (e) {
        claimBtn.disabled = false;
        showToast('കോഡ് പരിശോധിക്കാൻ പറ്റിയില്ല. Rules അപ്‌ഡേറ്റ് ചെയ്തോ എന്ന് നോക്കൂ.');
      }
    };

    box.append(input, claimBtn, closeBtn);
    modal.style.display = 'flex';
  };

  // Enhanced Admin Inbox with One-Click Recovery Code Generator for PIN requests
  window.openAdminInbox = async function () {
    const modal = document.getElementById('elf-modal');
    const box = modal.firstElementChild;
    const make = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });

    try {
      await ensureRecoveryFirebase();
      const items = await window.elf.inbox();
      const close = make('button', 'അടയ്ക്കുക', 'w-full mt-3 underline');
      close.onclick = () => { modal.style.display = 'none'; };
      box.replaceChildren(make('h3', `ഇൻബോക്സ് (${items.length})`, 'font-extrabold text-lg'));
      if (!items.length) box.append(make('p', 'പുതിയ സന്ദേശങ്ങളൊന്നുമില്ല ✅', 'elf-card text-sm'));

      items.forEach(m => {
        const d = make('div', '', 'elf-card space-y-2');
        d.append(make('b', { question: 'ചോദ്യം', report: 'തെറ്റ്', password: 'PIN റിക്കവറി' }[m.type] || m.type), make('p', m.text));
        if (m.quote) d.append(make('p', '“' + m.quote + '”', 'text-xs text-slate-500'));

        const reply = Object.assign(make('textarea', '', 'elf-in'), { placeholder: 'ഉത്തരം (എല്ലാവർക്കും കാണാം)' });
        if (m.type === 'question') d.append(reply);

        if (m.type === 'password') {
          const codeArea = make('div', '', 'space-y-2');
          const genBtn = make('button', '🔑 റിക്കവറി കോഡ് ഉണ്ടാക്കുക', 'elf-btn w-full');
          genBtn.onclick = async () => {
            const uname = (m.text || '').split('|')[0].trim().toLowerCase();
            if (!uname) return showToast('യൂസർനെയിം കണ്ടെത്താൻ പറ്റിയില്ല.');
            genBtn.disabled = true;
            try {
              const bRef = FsMod.doc(mainDb, 'artifacts', APP_ID, 'public', 'data', 'el_fiqh_backups', uname);
              const bSnap = await FsMod.getDoc(bRef);
              if (!bSnap.exists()) {
                genBtn.disabled = false;
                return showToast(`'${uname}' എന്ന അക്കൗണ്ടിന്റെ ബാക്കപ്പ് ഇതുവരെ സേവ് ആയിട്ടില്ല.`);
              }
              const data = bSnap.data();
              const code = makeRecoveryCode();
              await FsMod.setDoc(FsMod.doc(mainDb, 'artifacts', APP_ID, 'public', 'data', 'el_fiqh_recovery', code), {
                ...data,
                fromUser: uname,
                createdAt: Date.now()
              });

              const waMsg = `അസ്സലാമു അലൈകും! നിങ്ങളുടെ el-fiqh.EC പഴയ നക്ഷത്രങ്ങളും പാഠങ്ങളും തിരികെ എടുക്കാനുള്ള റിക്കവറി കോഡ്: ${code}\n\nചെയ്യേണ്ടത്:\n1. സൈറ്റിൽ പുതിയൊരു യൂസർനെയിമും 6 അക്ക PIN-ഉം വെച്ച് 'പുതിയ അക്കൗണ്ട്' ഉണ്ടാക്കുക.\n2. മുകളിലെ നിങ്ങളുടെ പേരിൽ (പ്രൊഫൈൽ) അമർത്തി '🔑 റിക്കവറി കോഡ് നൽകുക' തിരഞ്ഞെടുത്ത് ${code} അടിക്കുക.`;
              const copyBtn = make('button', '📋 WhatsApp സന്ദേശം കോപ്പി ചെയ്യുക', 'elf-btn w-full');
              copyBtn.onclick = () => {
                navigator.clipboard?.writeText(waMsg).then(() => showToast('WhatsApp സന്ദേശം കോപ്പി ചെയ്തു ✅'))
                  .catch(() => fallbackCopy(waMsg, 'WhatsApp സന്ദേശം കോപ്പി ചെയ്തു ✅'));
              };

              codeArea.replaceChildren(
                make('p', `✅ കോഡ്: ${code} (⭐ ${data.stars || 0} • ${(data.completedLessons || []).length} പാഠങ്ങൾ)`, 'font-extrabold text-emerald-700 text-sm'),
                copyBtn
              );
              showToast('റിക്കവറി കോഡ് തയ്യാറായി 🔑');
            } catch (err) {
              genBtn.disabled = false;
              showToast('കോഡ് ഉണ്ടാക്കാൻ പറ്റിയില്ല (Rules പരിശോധിക്കൂ).');
            }
          };
          codeArea.append(genBtn);
          d.append(codeArea);
        }

        const done = make('button', m.type === 'question' ? 'പ്രസിദ്ധീകരിക്കുക' : 'പരിഹരിച്ചു', 'elf-btn');
        done.onclick = async () => {
          if (m.type === 'question' && !reply.value.trim()) return showToast('ഉത്തരം എഴുതൂ');
          try { await window.elf.close(m, reply.value.trim()); d.remove(); showToast('പൂർത്തിയായി ✅'); }
          catch (e) { showToast('സേവ് ആയില്ല'); }
        };
        d.append(done);
        box.append(d);
      });

      box.append(close);
      modal.style.display = 'flex';
    } catch (e) {
      showToast('ഇൻബോക്സ് തുറക്കാൻ പറ്റിയില്ല (Rules പരിശോധിക്കൂ)');
    }
  };

  // Add the Recovery Code button into the Profile Modal & sync backup on login
  window.addEventListener('DOMContentLoaded', async () => {
    const profileWrap = document.querySelector('#modal-profile .space-y-4');
    if (profileWrap && !document.getElementById('profile-recovery-btn')) {
      const recBtn = document.createElement('button');
      recBtn.id = 'profile-recovery-btn';
      recBtn.type = 'button';
      recBtn.className = 'w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs transition';
      recBtn.textContent = '🔑 റിക്കവറി കോഡ് നൽകുക (പഴയ പുരോഗതി തിരികെ എടുക്കാൻ)';
      recBtn.onclick = () => window.openRecoveryClaimModal();
      profileWrap.appendChild(recBtn);
    }

    if (await ensureRecoveryFirebase()) {
      AuthMod.onAuthStateChanged(childAuth, (user) => {
        if (user) setTimeout(syncBackupToCloud, 1500);
      });
    }
  });
})();

// ============================================================================
// 16. PWA / INSTALLABLE WEB APP ("Download App" button + Service Worker)
// ============================================================================
(function () {
  let deferredInstallPrompt = null;

  function isStandaloneApp() {
    try {
      return Boolean(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
      );
    } catch (e) {
      return false;
    }
  }

  function updateInstallButtonUI() {
    const btn = document.getElementById('install-app-btn');
    if (!btn) return;
    btn.classList.toggle('hidden', isStandaloneApp());
  }

  function highlightInstallGuide() {
    const ua = navigator.userAgent || '';
    const isIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const map = [
      ['install-guide-ios', isIOS],
      ['install-guide-android', isAndroid],
      ['install-guide-desktop', !isIOS && !isAndroid]
    ];
    map.forEach(([id, active]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('ring-2', active);
      if (el) el.classList.toggle('ring-emerald-500', active);
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateInstallButtonUI();
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    updateInstallButtonUI();
    if (typeof closeModal === 'function') closeModal('modal-install-app');
    if (typeof showToast === 'function') showToast('el-fiqh.EC ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്തു! 🎉');
  });

  window.handleInstallAppClick = async function () {
    if (isStandaloneApp()) {
      return showToast('el-fiqh.EC ആപ്പ് ഇതിനകം ഇൻസ്റ്റാൾ ചെയ്തിട്ടുണ്ട്! ✅');
    }
    if (deferredInstallPrompt) {
      try {
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        if (choice && choice.outcome === 'accepted') {
          showToast('el-fiqh.EC ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുന്നു... 📲');
        }
        updateInstallButtonUI();
        return;
      } catch (e) {
        deferredInstallPrompt = null;
      }
    }
    highlightInstallGuide();
    openModal('modal-install-app');
  };

  window.addEventListener('DOMContentLoaded', () => {
    updateInstallButtonUI();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  });
})();

// ============================================================================
// 17. LANGUAGE SWITCHER (മലയാളം ↔ English)
//     Native dictionary for core UI/hero/nav/home/footer + lazy Google Translate
//     for long lesson/story/quiz content. Arabic text (.font-arabic) is ALWAYS
//     protected with notranslate.
// ============================================================================
(function () {
  const LANG_KEY = 'elf_lang';
  const I18N = {
    brandSub: {
      ml: 'ഫത്ഹുൽ മുഈൻ (ശാഫിഈ മദ്ഹബ്) ലളിത പഠനവേദി',
      en: "Simple Fathul Mu'een (Shafi'i Madhhab) Learning Hub"
    },
    quickMasala: { ml: 'മസ്അല & Q&A', en: "Fiqh & Q&A" },
    quickMasalaSub: { ml: '15 പാഠങ്ങൾ • 50+ Q&A', en: '15 Lessons • 50+ Q&As' },
    quickStories: { ml: 'ഫിഖ്ഹ് കഥകൾ', en: 'Fiqh Stories' },
    quickStoriesSub: { ml: '17 മസ്അല കഥകൾ', en: '17 Lesson Stories' },
    quickGames: { ml: 'കളികൾ', en: 'Games' },
    quickGamesSub: { ml: '8 രസകരമായ ഗെയിമുകൾ', en: '8 Interactive Games' },
    quickQuiz: { ml: 'ക്വിസ്', en: 'Quiz' },
    quickQuizSub: { ml: 'Shuffled • സർട്ടിഫിക്കറ്റ്', en: 'Shuffled • Certificate' },
    gardenTag: {
      ml: 'പഠനത്തോട്ടവും പള്ളിയും',
      en: 'Learning Garden & Mosque'
    },
    gardenTitle: {
      ml: 'ഓരോ പാഠവും ഒരു മരവും വിളക്കും! 🌳🕌',
      en: 'Every Lesson Grows a Tree & Lamp! 🌳🕌'
    },
    badgesLabel: {
      ml: 'എന്റെ ബാഡ്ജുകൾ (Collectible Badges):',
      en: 'My Collectible Badges:'
    },
    pathTitle: {
      ml: '🗺️ എന്റെ പഠനവഴി',
      en: '🗺️ My Learning Path'
    },
    deedTag: {
      ml: '🌟 ഇന്നത്തെ 5 നന്മകൾ',
      en: "🌟 Today's 5 Good Deeds"
    },
    nextDeedBtn: {
      ml: 'മറ്റൊരു നന്മ ↻',
      en: 'Another Deed ↻'
    },
    footerDesc: {
      ml: "ശയ്ഖ് സയ്നുദ്ദീൻ മഖ്ദൂം (റ) രചിച്ച 'ഫത്ഹുൽ മുഈൻ' (ശാഫിഈ മദ്ഹബ്), 'ഖുലാസത്തുൽ ഫിഖ്ഹിൽ ഇസ്‌ലാമി' എന്നിവ അടിസ്ഥാനമാക്കി നിർമ്മിച്ചത്.",
      en: "Based on 'Fathul Mu'een' (Shafi'i Madhhab) by Shaykh Zainuddin Makhdum (RH) and 'Khulasatul Fiqhil Islami'."
    },
    contactHeading: {
      ml: 'Contact • ബന്ധപ്പെടാം',
      en: 'Contact'
    },
    adminBtn: {
      ml: '🔐 അഡ്മിൻ',
      en: '🔐 Admin'
    }
  };

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ml'; } catch (e) { return 'ml'; }
  }

  function protectArabicElements() {
    document.querySelectorAll('.font-arabic').forEach(el => {
      el.classList.add('notranslate');
      el.setAttribute('translate', 'no');
    });
  }

  function setGoogTransCookie(val) {
    document.cookie = `googtrans=${val};path=/`;
    const host = location.hostname;
    if (host && host.includes('.')) {
      document.cookie = `googtrans=${val};path=/;domain=.${host}`;
    }
  }

  function clearGoogTransCookie() {
    const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT';
    document.cookie = `googtrans=;path=/;${expired}`;
    const host = location.hostname;
    if (host && host.includes('.')) {
      document.cookie = `googtrans=;path=/;domain=.${host};${expired}`;
      const parts = host.split('.');
      if (parts.length > 2) {
        const root = '.' + parts.slice(-2).join('.');
        document.cookie = `googtrans=;path=/;domain=${root};${expired}`;
      }
    }
  }

  let gtLoading = false;
  function triggerGoogleTranslate(target, tries = 0) {
    const combo = document.querySelector('select.goog-te-combo');
    if (combo) {
      combo.value = target;
      combo.dispatchEvent(new Event('change'));
      return;
    }
    if (tries < 24) {
      setTimeout(() => triggerGoogleTranslate(target, tries + 1), 250);
    }
  }

  window.elfGoogleTranslateInit = function () {
    if (!window.google || !window.google.translate) return;
    new window.google.translate.TranslateElement({
      pageLanguage: 'ml',
      includedLanguages: 'en,ml',
      autoDisplay: false,
      layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE
    }, 'google_translate_element');
    if (getLang() === 'en') {
      setTimeout(() => triggerGoogleTranslate('en'), 300);
    }
  };

  function ensureGoogleTranslate() {
    setGoogTransCookie('/ml/en');
    if (document.querySelector('select.goog-te-combo')) {
      triggerGoogleTranslate('en');
      return;
    }
    if (gtLoading || document.getElementById('elf-gt-script')) return;
    gtLoading = true;
    const s = document.createElement('script');
    s.id = 'elf-gt-script';
    s.src = 'https://translate.google.com/translate_a/element.js?cb=elfGoogleTranslateInit';
    s.async = true;
    s.onerror = () => { gtLoading = false; };
    document.head.appendChild(s);
  }

  window.applyLanguageUI = function () {
    const lang = getLang();
    const en = lang === 'en';
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-en', en);

    const langBtn = document.getElementById('lang-btn');
    if (langBtn) langBtn.textContent = en ? '🌐 മലയാളം' : '🌐 English';

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const entry = I18N[key];
      if (entry && entry[lang]) el.textContent = entry[lang];
    });

    const authBtn = document.getElementById('child-auth-btn');
    if (authBtn) {
      const loggedIn = authBtn.textContent.includes('🚪');
      authBtn.textContent = loggedIn
        ? (en ? '🚪 Logout' : '🚪 ലോഗ് ഔട്ട്')
        : (en ? '👤 Login' : '👤 ലോഗിൻ');
    }

    setTheme(document.documentElement.classList.contains('dark'));
    if (typeof applyProfileUI === 'function') applyProfileUI();
    protectArabicElements();
  };

  window.toggleLanguage = function () {
    const next = getLang() === 'en' ? 'ml' : 'en';
    try { localStorage.setItem(LANG_KEY, next); } catch (e) {}

    if (next === 'en') {
      protectArabicElements();
      window.applyLanguageUI();
      ensureGoogleTranslate();
      if (typeof showToast === 'function') {
        showToast('Switched to English! Full lessons translate automatically.');
      }
    } else {
      const wasTranslated = document.documentElement.classList.contains('translated-ltr')
        || document.documentElement.classList.contains('translated-rtl')
        || Boolean(document.querySelector('select.goog-te-combo')?.value);
      clearGoogTransCookie();
      if (wasTranslated) {
        location.reload();
        return;
      }
      window.applyLanguageUI();
      if (typeof showToast === 'function') {
        showToast('മലയാളത്തിലേക്ക് മാറ്റി! ✅');
      }
    }
  };

  window.addEventListener('DOMContentLoaded', () => {
    protectArabicElements();
    const lang = getLang();
    if (lang === 'en') {
      window.applyLanguageUI();
      ensureGoogleTranslate();
    } else {
      clearGoogTransCookie();
      const langBtn = document.getElementById('lang-btn');
      if (langBtn) langBtn.textContent = '🌐 English';
    }
  });
})();
