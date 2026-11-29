"use strict";

const $ = (s) => document.querySelector(s);
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));

const uid = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);

/* ---------- Local Date Utilities (fixes UTC off-by-one bugs) ---------- */
function localDateKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseLocalDate(str) {
  if (!str || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function daysAgo(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return localDateKey(d);
}

function daysFromToday(n) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return localDateKey(d);
}

function diffCalendarDays(fromStr, toDate = new Date()) {
  const a = parseLocalDate(fromStr);
  if (!a) return 0;
  const b = new Date(toDate.getFullYear(), toDate.getMonth(), toDate.getDate());
  return Math.round((b - a) / 86400000);
}

function formatDate(str, style = "short") {
  const d = parseLocalDate(str);
  if (!d) return str || "-";
  const locale = S.uiLang === "hi" ? "hi-IN" : "en-IN";
  return d.toLocaleDateString(
    locale,
    style === "long" ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short" }
  );
}

/* ---------- Crop Catalog ---------- */
const CROPS = {
  Gehun: { dur: 140, hi: "गेहूं", en: "Wheat" },
  Makka: { dur: 110, hi: "मक्का", en: "Maize" },
  Chawal: { dur: 130, hi: "धान / चावल", en: "Rice (Paddy)" },
  Chukandar: { dur: 120, hi: "चुकंदर", en: "Sugar Beet" },
  Sarson: { dur: 120, hi: "सरसों", en: "Mustard" },
  Aalu: { dur: 90, hi: "आलू", en: "Potato" },
  Ganna: { dur: 300, hi: "गन्ना", en: "Sugarcane" },
  Kapas: { dur: 180, hi: "कपास", en: "Cotton" },
  Soyabean: { dur: 100, hi: "सोयाबीन", en: "Soybean" },
  Chana: { dur: 115, hi: "चना", en: "Chickpea" },
  Moong: { dur: 70, hi: "मूंग", en: "Moong" },
  Pyaaz: { dur: 120, hi: "प्याज़", en: "Onion" }
};

function cropLabel(key) {
  const c = CROPS[key];
  if (!c) return key;
  if (S.uiLang === "hi") return c.hi;
  if (S.uiLang === "en") return c.en;
  return key;
}

/* ---------- I18n Strings (Hinglish, हिन्दी, English) ---------- */
const I18N = {
  hi_latn: {
    gateSub: "Apna kisan profile chuno ya naya banao",
    profilesHeading: "Kisan profiles",
    newProfileHeading: "Naya profile banao",
    loadDemo: "Demo profiles lao",
    lblName: "Naam",
    lblVillage: "Gaon",
    lblDistrict: "Zila",
    lblPhone: "Mobile number",
    lblExp: "Kheti ka anubhav (saal)",
    lblVoiceLang: "Awaaz ki bhasha",
    btnCreateProfile: "Profile banao",
    btnSwitch: "Badlo",
    todayTasksHeading: "Aaj ke kaam",
    myFieldsHeading: "Mere khet",
    planBHeading: "Kya agar...? Plan B",
    favTag: "Smart",
    planBSub: "Koi kaam waqt par na ho paya? Mausam ke hisaab se agla best din dekho.",
    lblPlannedTask: "Planned kaam",
    lblMissReason: "Kaam kyun miss hua?",
    btnShowPlanB: "Plan B dikhao",
    memHeading: "Khet ki yaaddasht",
    memHint: "Kaam aur nateeja likho. Agli salah mein ye history use hoti hai.",
    lblField: "Khet",
    lblTask: "Kaam",
    lblDate: "Tareekh",
    lblResult: "Nateeja kya raha?",
    btnSaveMem: "✔ Kaam poora, save karo",
    memHistoryHeading: "Pichhle records",
    explainHeading: "Meri salah samjhao",
    myProfileHeading: "Mera profile",
    btnEdit: "Badlo",
    editProfileTitle: "Profile update karo",
    btnSave: "Save karo",
    btnCancel: "Radd karo",
    addFieldHeading: "Naya khet jodo",
    editFieldHeading: "Khet update karo",
    lblFieldName: "Khet ka naam",
    lblCrop: "Fasal",
    lblSize: "Size (hectare)",
    lblSowDate: "Buwai ki tareekh",
    btnAddField: "Khet jodo",
    btnUpdateField: "Khet update karo",
    dataBackupHeading: "Data backup",
    backupSub: "Apna data phone/computer mein save karo ya purana backup wapas lao.",
    btnExport: "⬇ Backup download",
    btnImport: "⬆ Backup restore",
    btnOtherProfile: "Doosra profile chuno",
    btnDeleteProfile: "Ye profile hatao",
    tabs: ["Aaj", "Plan B", "Yaaddasht", "Samjhao", "Profile"],
    reasons: ["Achanak baarish", "Tez hawa", "Paani/bijli ki dikkat", "Majdoor nahi mile"],
    tasks: ["Sinchai", "Buwai", "Spray", "Khaad", "Nirai"],
    greetMorn: "Suprabhat",
    greetAft: "Namaste",
    greetEve: "Shubh sandhya",
    speakStart: "🔊 Awaaz mein suno",
    speakStop: "⏹️ Awaaz roko",
    today: "Aaj",
    allFields: "Sabhi khet",
    cdTitle: "AI Crop Doctor",
    cdSubtitle: "फसल की फोटो खींचें और बीमारी की जानकारी पाएं",
    cdQuickCta: "Jaanch",
    cdDropTitle: "Patte, tane ya fal ki saaf photo upload karein",
    cdDropSub: "JPG, PNG ya WebP (max 10 MB) · Roshni mein kareeb se photo lein",
    cdCamBtn: "📷 Camera se khincho",
    cdGalBtn: "🖼️ Gallery se chuno",
    cdReplaceBtn: "Badlo",
    cdRemoveBtn: "Hatao",
    cdLblField: "Prabhavit khet",
    cdLblCrop: "Fasal chuno (optional)",
    cdLblNotes: "Kya dikkat dikh rahi hai? (optional)",
    cdAnalyzeBtn: "बीमारी पहचानें",
    cdLoadTitle: "AI photo ki jaanch kar raha hai...",
    cdLoadSub: "Patte, rang, dhabbe aur fasal ke lakshan dekhe ja rahe hain",
    cdHistHeading: "Purani jaanch (History)",
    cdCompareBtn: "⚖️ Compare",
    cdCompareHint: "Tulna karne ke liye neeche se koi 2 purani jaanch chuno.",
    cdTabLabel: "Doctor"
  },
  hi: {
    gateSub: "अपना किसान प्रोफ़ाइल चुनें या नया बनाएँ",
    profilesHeading: "किसान प्रोफ़ाइल",
    newProfileHeading: "नया प्रोफ़ाइल बनाएँ",
    loadDemo: "डेमो प्रोफ़ाइल लाएँ",
    lblName: "नाम",
    lblVillage: "गाँव",
    lblDistrict: "ज़िला",
    lblPhone: "मोबाइल नंबर",
    lblExp: "खेती का अनुभव (साल)",
    lblVoiceLang: "आवाज़ की भाषा",
    btnCreateProfile: "प्रोफ़ाइल बनाएँ",
    btnSwitch: "बदलें",
    todayTasksHeading: "आज के काम",
    myFieldsHeading: "मेरे खेत",
    planBHeading: "क्या अगर...? प्लान B",
    favTag: "स्मार्ट",
    planBSub: "कोई काम समय पर न हो पाया? मौसम के हिसाब से अगला सही दिन देखें।",
    lblPlannedTask: "तय काम",
    lblMissReason: "काम क्यों छूटा?",
    btnShowPlanB: "प्लान B दिखाएँ",
    memHeading: "खेत की याददाश्त",
    memHint: "काम और नतीजा लिखें। अगली सलाह में यह इतिहास काम आता है।",
    lblField: "खेत",
    lblTask: "काम",
    lblDate: "तारीख",
    lblResult: "नतीजा क्या रहा?",
    btnSaveMem: "✔ काम पूरा, सेव करें",
    memHistoryHeading: "पिछले रिकॉर्ड",
    explainHeading: "मेरी सलाह समझें",
    myProfileHeading: "मेरा प्रोफ़ाइल",
    btnEdit: "बदलें",
    editProfileTitle: "प्रोफ़ाइल अपडेट करें",
    btnSave: "सेव करें",
    btnCancel: "रद्द करें",
    addFieldHeading: "नया खेत जोड़ें",
    editFieldHeading: "खेत अपडेट करें",
    lblFieldName: "खेत का नाम",
    lblCrop: "फ़सल",
    lblSize: "आकार (हेक्टेयर)",
    lblSowDate: "बुवाई की तारीख",
    btnAddField: "खेत जोड़ें",
    btnUpdateField: "खेत अपडेट करें",
    dataBackupHeading: "डेटा बैकअप",
    backupSub: "अपना डेटा फ़ोन/कंप्यूटर में सेव करें या पुराना बैकअप वापस लाएँ।",
    btnExport: "⬇ बैकअप डाउनलोड",
    btnImport: "⬆ बैकअप रीस्टोर",
    btnOtherProfile: "दूसरा प्रोफ़ाइल चुनें",
    btnDeleteProfile: "यह प्रोफ़ाइल हटाएँ",
    tabs: ["आज", "प्लान B", "याददाश्त", "समझाएँ", "प्रोफ़ाइल"],
    reasons: ["अचानक बारिश", "तेज़ हवा", "पानी/बिजली की दिक्कत", "मज़दूर नहीं मिले"],
    tasks: ["सिंचाई", "बुवाई", "स्प्रे", "खाद", "निराई"],
    greetMorn: "सुप्रभात",
    greetAft: "नमस्ते",
    greetEve: "शुभ संध्या",
    speakStart: "🔊 आवाज़ में सुनें",
    speakStop: "⏹️ आवाज़ रोकें",
    today: "आज",
    allFields: "सभी खेत",
    cdTitle: "AI Crop Doctor",
    cdSubtitle: "फसल की फोटो खींचें और बीमारी की जानकारी पाएं",
    cdQuickCta: "जांच",
    cdDropTitle: "पत्ते, तने या फल की साफ़ फ़ोटो अपलोड करें",
    cdDropSub: "JPG, PNG या WebP (अधिकतम 10 MB) · रोशनी में पास से फ़ोटो लें",
    cdCamBtn: "📷 कैमरे से खींचें",
    cdGalBtn: "🖼️ गैलरी से चुनें",
    cdReplaceBtn: "बदलें",
    cdRemoveBtn: "हटाएँ",
    cdLblField: "प्रभावित खेत",
    cdLblCrop: "फ़सल चुनें (वैकल्पिक)",
    cdLblNotes: "क्या दिक्कत दिख रही है? (वैकल्पिक)",
    cdAnalyzeBtn: "बीमारी पहचानें",
    cdLoadTitle: "AI फ़ोटो की जांच कर रहा है...",
    cdLoadSub: "पत्ते, रंग, धब्बे और फ़सल के लक्षण देखे जा रहे हैं",
    cdHistHeading: "पुरानी जांच (इतिहास)",
    cdCompareBtn: "⚖️ तुलना करें",
    cdCompareHint: "तुलना करने के लिए नीचे से कोई 2 पुरानी जांच चुनें।",
    cdTabLabel: "डॉक्टर"
  },
  en: {
    gateSub: "Choose your farmer profile or create a new one",
    profilesHeading: "Farmer profiles",
    newProfileHeading: "Create new profile",
    loadDemo: "Load demo profiles",
    lblName: "Name",
    lblVillage: "Village",
    lblDistrict: "District",
    lblPhone: "Mobile number",
    lblExp: "Farming experience (years)",
    lblVoiceLang: "Voice language",
    btnCreateProfile: "Create profile",
    btnSwitch: "Switch",
    todayTasksHeading: "Today's tasks",
    myFieldsHeading: "My fields",
    planBHeading: "What if...? Plan B",
    favTag: "Smart",
    planBSub: "Missed a scheduled task? Find the next best weather window.",
    lblPlannedTask: "Planned task",
    lblMissReason: "Why was it missed?",
    btnShowPlanB: "Show Plan B",
    memHeading: "Field memory",
    memHint: "Log completed tasks and results. Future advice uses this history.",
    lblField: "Field",
    lblTask: "Task",
    lblDate: "Date",
    lblResult: "What was the result?",
    btnSaveMem: "✔ Mark done & save",
    memHistoryHeading: "Past records",
    explainHeading: "Explain my advice",
    myProfileHeading: "My profile",
    btnEdit: "Edit",
    editProfileTitle: "Update profile",
    btnSave: "Save",
    btnCancel: "Cancel",
    addFieldHeading: "Add new field",
    editFieldHeading: "Edit field",
    lblFieldName: "Field name",
    lblCrop: "Crop",
    lblSize: "Size (hectare)",
    lblSowDate: "Sowing date",
    btnAddField: "Add field",
    btnUpdateField: "Update field",
    dataBackupHeading: "Data backup",
    backupSub: "Download a backup to your device or restore from a saved file.",
    btnExport: "⬇ Download backup",
    btnImport: "⬆ Restore backup",
    btnOtherProfile: "Switch farmer profile",
    btnDeleteProfile: "Delete this profile",
    tabs: ["Today", "Plan B", "Memory", "Explain", "Profile"],
    reasons: ["Sudden rain", "Strong wind", "Water/power issue", "Labor unavailable"],
    tasks: ["Sinchai", "Buwai", "Spray", "Khaad", "Nirai"],
    greetMorn: "Good morning",
    greetAft: "Namaste",
    greetEve: "Good evening",
    speakStart: "🔊 Listen aloud",
    speakStop: "⏹️ Stop voice",
    today: "Today",
    allFields: "All fields",
    cdTitle: "AI Crop Doctor",
    cdSubtitle: "Capture or upload a crop photo to identify plant health issues",
    cdQuickCta: "Scan",
    cdDropTitle: "Upload a clear photo of leaf, stem, or fruit",
    cdDropSub: "JPG, PNG, or WebP (max 10 MB) · Take a close-up in good daylight",
    cdCamBtn: "📷 Take Photo",
    cdGalBtn: "🖼️ Choose from Gallery",
    cdReplaceBtn: "Replace",
    cdRemoveBtn: "Remove",
    cdLblField: "Affected field",
    cdLblCrop: "Select crop (optional)",
    cdLblNotes: "Describe what you notice (optional)",
    cdAnalyzeBtn: "Identify Disease",
    cdLoadTitle: "AI is analyzing your crop photo...",
    cdLoadSub: "Inspecting leaves, spots, color, and visible symptoms",
    cdHistHeading: "Diagnosis history",
    cdCompareBtn: "⚖️ Compare",
    cdCompareHint: "Select any 2 past diagnoses below to compare side-by-side.",
    cdTabLabel: "Doctor"
  }
};

const T = (k) => (I18N[S.uiLang] || I18N.hi_latn)[k] ?? I18N.hi_latn[k] ?? k;
const L = (hi_latn, hi, en) => (S.uiLang === "hi" ? hi : S.uiLang === "en" ? en : hi_latn);

/* ---------- Storage & State ---------- */
const STORAGE_KEY = "km2";
const WX_CACHE_KEY = "km_wx_v1";

function demoFarmers() {
  return [
    {
      id: uid(),
      name: "Ramesh Yadav",
      village: "Sikandrabad",
      district: "Bulandshahr",
      phone: "9876501234",
      exp: 18,
      lang: "hi-IN",
      fields: [
        { id: uid(), name: "Gehun ka khet", crop: "Gehun", size: 4.6, sow: daysAgo(110) },
        { id: uid(), name: "Makka ka khet", crop: "Makka", size: 3.1, sow: daysAgo(60) }
      ],
      mem: [],
      diagnoses: [],
      done: {},
      resched: {}
    },
    {
      id: uid(),
      name: "Sunita Devi",
      village: "Rampur",
      district: "Sitapur",
      phone: "9123456780",
      exp: 7,
      lang: "hi-IN",
      fields: [
        { id: uid(), name: "Chukandar ka khet", crop: "Chukandar", size: 1.2, sow: daysAgo(40) }
      ],
      mem: [],
      diagnoses: [],
      done: {},
      resched: {}
    }
  ];
}

let S = { farmers: [], active: null, seeded: false, theme: "auto", uiLang: "hi_latn" };
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      S = {
        farmers: Array.isArray(parsed.farmers) ? parsed.farmers : [],
        active: parsed.active ?? null,
        seeded: parsed.seeded !== undefined ? Boolean(parsed.seeded) : true,
        theme: parsed.theme || "auto",
        uiLang: parsed.uiLang || "hi_latn"
      };
    }
  }
} catch (e) {}

if (!S.seeded && !S.farmers.length) {
  S.farmers = demoFarmers();
  S.seeded = true;
}

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(S));
  } catch (e) {}
}

const F = () => S.farmers.find((f) => f.id === S.active) || null;

/* ---------- Theme & UI Language ---------- */
function applyTheme() {
  const root = document.documentElement;
  if (S.theme === "auto") {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", S.theme);
  }
  const icon = S.theme === "dark" ? "☀️" : S.theme === "light" ? "🌙" : "🌓";
  const label = S.theme === "dark" ? "Theme: Dark" : S.theme === "light" ? "Theme: Light" : "Theme: Auto";
  ["#themeBtn", "#gateThemeBtn"].forEach((id) => {
    const el = $(id);
    if (el) {
      el.textContent = icon;
      el.title = label;
    }
  });
}

function cycleTheme() {
  const order = ["auto", "light", "dark"];
  S.theme = order[(order.indexOf(S.theme) + 1) % order.length];
  save();
  applyTheme();
  showToast(
    S.uiLang === "en"
      ? `Theme: ${S.theme}`
      : `Theme: ${S.theme === "auto" ? "Auto" : S.theme === "dark" ? "Dark" : "Light"}`
  );
}

function applyI18n() {
  document.documentElement.lang = S.uiLang === "en" ? "en" : "hi";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    el.textContent = T(k);
  });

  const langBadge = S.uiLang === "hi" ? "हि" : S.uiLang === "en" ? "EN" : "HI";
  ["#langBtn", "#gateLangBtn"].forEach((id) => {
    const el = $(id);
    if (el) {
      el.textContent = langBadge;
      el.title = "Bhasha / Language";
    }
  });

  // Update selects that depend on language
  const prevReasonIdx = Math.max(0, $("#reason").selectedIndex);
  $("#reason").innerHTML = T("reasons")
    .map((r, i) => `<option value="${i}">${esc(r)}</option>`)
    .join("");
  $("#reason").selectedIndex = Math.min(prevReasonIdx, T("reasons").length - 1);

  const canonicalTasks = ["Sinchai", "Buwai", "Spray", "Khaad", "Nirai"];
  const taskLabels = T("tasks");
  const prevTask = $("#mTask").value || "Sinchai";
  $("#mTask").innerHTML = canonicalTasks
    .map((val, i) => `<option value="${val}">${esc(taskLabels[i] || val)}</option>`)
    .join("");
  $("#mTask").value = canonicalTasks.includes(prevTask) ? prevTask : "Sinchai";

  const prevCrop = $("#aCrop").value || "Gehun";
  $("#aCrop").innerHTML = Object.keys(CROPS)
    .map((c) => `<option value="${c}">${esc(cropLabel(c))}</option>`)
    .join("");
  if (CROPS[prevCrop]) $("#aCrop").value = prevCrop;

  if ($("#cdCrop")) {
    const prevCdCrop = $("#cdCrop").value || "auto";
    $("#cdCrop").innerHTML =
      `<option value="auto">${esc(
        S.uiLang === "hi" ? "फ़ोटो से अपने आप पहचानें" : S.uiLang === "en" ? "Auto-detect from photo" : "Photo se apne aap pehchano"
      )}</option>` +
      Object.keys(CROPS)
        .map((c) => `<option value="${c}">${esc(cropLabel(c))}</option>`)
        .join("") +
      `<option value="Other">${esc(S.uiLang === "hi" ? "अन्य फ़सल" : S.uiLang === "en" ? "Other crop" : "Anya fasal")}</option>`;
    $("#cdCrop").value = prevCdCrop;
  }

  if ($("#cdNotes")) {
    $("#cdNotes").placeholder =
      S.uiLang === "hi"
        ? "जैसे: पत्ते पीले पड़ रहे हैं, भूरे धब्बे दिख रहे हैं"
        : S.uiLang === "en"
        ? "e.g., yellow leaves with brown spots for 3 days"
        : "jaise: patte peele ho rahe hain, daag dikh rahe hain";
  }

  // Nav tabs (order: Aaj, Doctor, Plan B, Yaaddasht, Samjhao, Profile)
  const navOrder = [
    { i: 0, icon: "🌾", label: T("tabs")[0] },
    { i: 5, icon: "🩺", label: T("cdTabLabel") },
    { i: 1, icon: "🔄", label: T("tabs")[1] },
    { i: 2, icon: "📒", label: T("tabs")[2] },
    { i: 3, icon: "🔊", label: T("tabs")[3] },
    { i: 4, icon: "👤", label: T("tabs")[4] }
  ];
  $("#nav").innerHTML = navOrder
    .map(
      (t) =>
        `<button type="button" id="tab${t.i}" data-i="${t.i}"><span>${t.icon}</span>${esc(t.label)}</button>`
    )
    .join("");
  setActiveNav(currentView);
}

function cycleLang() {
  const order = ["hi_latn", "hi", "en"];
  S.uiLang = order[(order.indexOf(S.uiLang) + 1) % order.length];
  save();
  applyI18n();
  if (F()) renderAll();
  else renderGate();
}

let toastTimer = null;
function showToast(msg) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function colorOf(n) {
  let h = 0;
  for (const c of String(n || "K")) h = (h * 31 + c.charCodeAt(0)) % 360;
  return `hsl(${h} 45% 38%)`;
}

const initials = (n) =>
  String(n || "K")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase() || "K";

/* ---------- Weather (Live Open-Meteo + Offline Fallback) ---------- */
let wxCache = {};
try {
  wxCache = JSON.parse(localStorage.getItem(WX_CACHE_KEY) || "{}") || {};
} catch (e) {}

function saveWxCache() {
  try {
    localStorage.setItem(WX_CACHE_KEY, JSON.stringify(wxCache));
  } catch (e) {}
}

function seedOf(s) {
  let h = 7;
  for (const c of String(s || "")) h = (h * 33 + c.charCodeAt(0)) >>> 0;
  return h;
}

function wmoToIcon(code, rainProb) {
  if (code >= 95) return "⛈️";
  if (code >= 61 || code >= 80) return "🌧️";
  if (code >= 51 || rainProb >= 55) return "🌦️";
  if (code >= 2 && code <= 3) return "⛅";
  if (code === 45 || code === 48) return "🌫️";
  if (rainProb >= 30) return "⛅";
  return "☀️";
}

function degToCompass(deg) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

function offlineForecast(farmer) {
  const dayNum = Math.floor(Date.now() / 86400000);
  let s = (seedOf(farmer.village) + dayNum) >>> 0;
  const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const locale = S.uiLang === "hi" ? "hi-IN" : "en-IN";
  const days = Array.from({ length: 5 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const rain = Math.round(Math.pow(r(), 1.6) * 90);
    const rainMm = rain >= 50 ? Math.round((rain / 10) * 1.4) : rain >= 30 ? Math.round(rain / 18) : 0;
    const temp = Math.round(18 + r() * 14);
    const wind = +(1.2 + r() * 4.5).toFixed(1);
    const windDir = Math.round(r() * 359);
    return {
      date: localDateKey(d),
      lbl: i ? d.toLocaleDateString(locale, { weekday: "short" }) : T("today"),
      rain,
      rainMm,
      temp,
      tempMin: temp - 7,
      wind,
      windKmh: Math.round(wind * 3.6),
      windDir,
      ic: rain >= 60 ? "🌧️" : rain >= 30 ? "⛅" : "☀️"
    };
  });
  return { source: "offline", updatedAt: null, days };
}

function weatherKey(farmer) {
  return `${(farmer.village || "").trim().toLowerCase()}|${(farmer.district || "").trim().toLowerCase()}`;
}

function getForecast(farmer) {
  const key = weatherKey(farmer);
  const entry = wxCache[key];
  const locale = S.uiLang === "hi" ? "hi-IN" : "en-IN";
  if (entry && Array.isArray(entry.days) && entry.days.length >= 5) {
    // Re-label dates relative to today
    const today = localDateKey();
    if (entry.days[0].date === today) {
      return {
        source: "live",
        place: entry.place || farmer.village,
        updatedAt: entry.updatedAt,
        days: entry.days.map((d, i) => {
          const dt = parseLocalDate(d.date) || new Date();
          return {
            ...d,
            lbl: i === 0 ? T("today") : dt.toLocaleDateString(locale, { weekday: "short" })
          };
        })
      };
    }
  }
  return offlineForecast(farmer);
}

const wxInFlight = new Set();

async function fetchLiveWeather(farmer, force = false) {
  if (!farmer || !farmer.village) return;
  const key = weatherKey(farmer);
  const existing = wxCache[key];
  const freshEnough = existing && Date.now() - existing.updatedAt < 30 * 60 * 1000 && existing.days?.[0]?.date === localDateKey();
  if (!force && freshEnough) return;
  if (wxInFlight.has(key)) return;
  wxInFlight.add(key);

  try {
    let geo = existing?.geo;
    if (!geo || force) {
      const queries = [
        `${farmer.village}${farmer.district ? ", " + farmer.district : ""}`,
        farmer.village,
        farmer.district
      ].filter(Boolean);

      for (const q of queries) {
        const res = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`
        );
        if (!res.ok) continue;
        const data = await res.json();
        if (data.results && data.results.length) {
          const inIndia = data.results.find((r) => r.country_code === "IN") || data.results[0];
          geo = { lat: inIndia.latitude, lon: inIndia.longitude, name: inIndia.name };
          break;
        }
      }
    }

    if (!geo) return;

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${geo.lat}&longitude=${geo.lon}` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant` +
      `&timezone=auto&forecast_days=5`;
    const wxRes = await fetch(url);
    if (!wxRes.ok) return;
    const wx = await wxRes.json();
    const d = wx.daily;
    if (!d || !Array.isArray(d.time)) return;

    const days = d.time.map((dateStr, i) => {
      const rain = Math.round(d.precipitation_probability_max?.[i] ?? 0);
      const rainMm = +(d.precipitation_sum?.[i] ?? 0).toFixed(1);
      const tempMax = Math.round(d.temperature_2m_max?.[i] ?? 26);
      const tempMin = Math.round(d.temperature_2m_min?.[i] ?? 16);
      const windKmh = Math.round(d.wind_speed_10m_max?.[i] ?? 8);
      const windMs = +(windKmh / 3.6).toFixed(1);
      const windDir = Math.round(d.wind_direction_10m_dominant?.[i] ?? 0);
      const code = d.weather_code?.[i] ?? 0;
      return {
        date: dateStr,
        rain,
        rainMm,
        temp: tempMax,
        tempMin,
        wind: windMs,
        windKmh,
        windDir,
        ic: wmoToIcon(code, rain)
      };
    });

    wxCache[key] = { geo, place: geo.name, updatedAt: Date.now(), days };
    saveWxCache();

    // Re-render active farmer views if still matching
    const cur = F();
    if (cur && weatherKey(cur) === key) {
      renderToday();
      renderField();
      renderQ();
    }
  } catch (e) {
    // Offline / blocked network: fallback remains active silently
  } finally {
    wxInFlight.delete(key);
  }
}

/* ---------- Crop Stage & Decision Engine ---------- */
function stage(f) {
  const dur = CROPS[f.crop]?.dur || 120;
  const age = Math.max(0, diffCalendarDays(f.sow));
  const p = Math.min(100, Math.round((age / dur) * 100));
  let ph;
  if (S.uiLang === "hi") {
    ph = p < 15 ? "अंकुरण" : p < 45 ? "बढ़वार" : p < 70 ? "फूल आना" : p < 90 ? "दाना भरना" : "पकने के करीब";
  } else if (S.uiLang === "en") {
    ph = p < 15 ? "Germination" : p < 45 ? "Vegetative" : p < 70 ? "Flowering" : p < 90 ? "Grain filling" : "Near harvest";
  } else {
    ph = p < 15 ? "Ankur (germination)" : p < 45 ? "Growth" : p < 70 ? "Flowering" : p < 90 ? "Filling" : "Pakne ke kareeb";
  }
  return { p, ph, left: Math.max(0, dur - age), age };
}

function lastDoneDays(farmer, field, word) {
  const matches = (farmer.mem || []).filter(
    (x) => x.fid === field.id && String(x.task || "").toLowerCase().includes(word)
  );
  if (!matches.length) return null;
  let minDays = Infinity;
  for (const m of matches) {
    const d = diffCalendarDays(m.date);
    if (d >= 0 && d < minDays) minDays = d;
  }
  return Number.isFinite(minDays) ? minDays : null;
}

function decide(farmer, f, w, type) {
  const st = stage(f);
  const li = lastDoneDays(farmer, f, "sinchai");
  const ls = lastDoneDays(farmer, f, "spray");
  const lp = lastDoneDays(farmer, f, "nirai");
  let lvl = "";
  let title = "";
  let why = "";
  let conf = 88;

  if (type === "irr" && li !== null && li <= 2) {
    lvl = "w";
    conf = 82;
    if (S.uiLang === "hi") {
      title = "सिंचाई अभी नहीं";
      why = `आपने ${li === 0 ? "आज" : li + " दिन पहले"} सिंचाई की थी (याददाश्त से)। खेत में अभी नमी काफ़ी है।`;
    } else if (S.uiLang === "en") {
      title = "Hold irrigation";
      why = `You irrigated ${li === 0 ? "today" : li + " days ago"} (from memory). Soil moisture is still sufficient.`;
    } else {
      title = "Sinchai abhi nahi";
      why = `Aapne ${li === 0 ? "aaj" : li + " din pehle"} sinchai ki thi (yaaddasht se). Khet mein abhi paani kaafi hai.`;
    }
  } else if (type === "spray" && ls !== null && ls <= 3) {
    lvl = "w";
    conf = 80;
    if (S.uiLang === "hi") {
      title = "दोबारा स्प्रे अभी न करें";
      why = `${ls === 0 ? "आज" : ls + " दिन पहले"} स्प्रे हुआ था। कम से कम 4 दिन का अंतर रखें।`;
    } else if (S.uiLang === "en") {
      title = "Wait before spraying again";
      why = `Sprayed ${ls === 0 ? "today" : ls + " days ago"}. Keep at least a 4-day gap.`;
    } else {
      title = "Dobara spray abhi nahi";
      why = `Aapne ${ls === 0 ? "aaj" : ls + " din pehle"} spray kiya tha. Kam se kam 4 din ka gap rakhein.`;
    }
  } else if (w.rain >= 50 || w.rainMm >= 5) {
    lvl = "b";
    conf = 86;
    if (type === "irr") {
      if (S.uiLang === "hi") {
        title = "सिंचाई न करें, बारिश होगी";
        why = `बारिश की संभावना ${w.rain}% (${w.rainMm} mm) है। पानी देना बेकार होगा।`;
      } else if (S.uiLang === "en") {
        title = "Skip irrigation, rain likely";
        why = `${w.rain}% chance of rain (${w.rainMm} mm). Extra watering would waste water.`;
      } else {
        title = "Sinchai na karo, baarish aayegi";
        why = `Baarish ki sambhavna ${w.rain}% (${w.rainMm} mm) hai. Paani dena bekaar hoga.`;
      }
    } else if (type === "spray") {
      if (S.uiLang === "hi") {
        title = "स्प्रे न करें";
        why = `बारिश की संभावना ${w.rain}% है। दवा धुल जाएगी और पैसा बर्बाद होगा।`;
      } else if (S.uiLang === "en") {
        title = "Do not spray today";
        why = `${w.rain}% rain chance. Spray will wash away and waste input cost.`;
      } else {
        title = "Spray na karo";
        why = `Baarish ki sambhavna ${w.rain}% hai. Dawa dhul jayegi, paise barbaad honge.`;
      }
    } else {
      lvl = "w";
      conf = 76;
      if (S.uiLang === "hi") {
        title = "बारिश से पहले जांच लें";
        why = `बारिश ${w.rain}% संभव है। जल-निकासी और नालियाँ साफ़ रखें।`;
      } else if (S.uiLang === "en") {
        title = "Inspect drainage before rain";
        why = `${w.rain}% rain expected. Check field drainage channels early.`;
      } else {
        title = "Baarish se pehle jaanch karo";
        why = `Baarish ${w.rain}% hai. Khet ki naaliyan aur paani nikaasi check karein.`;
      }
    }
  } else if (type === "spray" && w.wind >= 4) {
    lvl = "w";
    conf = 74;
    if (S.uiLang === "hi") {
      title = "तेज़ हवा में स्प्रे न करें";
      why = `हवा ${w.wind} m/s (${w.windKmh} km/h) है, दवा उड़ सकती है।`;
    } else if (S.uiLang === "en") {
      title = "Avoid spraying in high wind";
      why = `Wind speed is ${w.wind} m/s (${w.windKmh} km/h), causing spray drift.`;
    } else {
      title = "Spray mat karo";
      why = `Hawa ${w.wind} m/s (${w.windKmh} km/h) hai, dawa idhar-udhar ud sakti hai.`;
    }
  } else if (type === "pest" && lp !== null && lp <= 1) {
    lvl = "";
    conf = 90;
    if (S.uiLang === "hi") {
      title = "निरीक्षण हाल ही में हुआ";
      why = `${lp === 0 ? "आज" : "कल"} निराई/कीट जांच हुई थी। अगले दिन हल्की निगरानी रखें।`;
    } else if (S.uiLang === "en") {
      title = "Recently checked";
      why = `Field check logged ${lp === 0 ? "today" : "yesterday"}. Quick visual check is enough.`;
    } else {
      title = "Jaanch haal hi mein hui";
      why = `${lp === 0 ? "Aaj" : "Kal"} nirai/jaanch hui thi. Aaj bas upari nazar rakhein.`;
    }
  } else if (type === "irr" && w.temp >= 36) {
    lvl = "w";
    conf = 85;
    if (S.uiLang === "hi") {
      title = "सुबह या शाम को सिंचाई करें";
      why = `तापमान ${w.temp}°C है। दोपहर में पानी जल्दी भाप बनेगा; शाम को सिंचाई बेहतर है।`;
    } else if (S.uiLang === "en") {
      title = "Irrigate early morning or evening";
      why = `High temperature (${w.temp}°C). Midday watering increases evaporation.`;
    } else {
      title = "Subah ya shaam sinchai karein";
      why = `Garmi ${w.temp}°C hai. Dopahar mein paani bhaap ban jayega; shaam ko dein.`;
    }
  } else {
    if (type === "irr") {
      title =
        S.uiLang === "hi"
          ? "सिंचाई के लिए अच्छा समय"
          : S.uiLang === "en"
          ? "Good window for irrigation"
          : "Sinchai ke liye achha samay";
    } else if (type === "spray") {
      title =
        S.uiLang === "hi"
          ? "स्प्रे के लिए अच्छा समय"
          : S.uiLang === "en"
          ? "Good window for spraying"
          : "Spray ke liye achha samay";
    } else {
      title =
        S.uiLang === "hi"
          ? "कीट जांच के लिए अच्छा दिन"
          : S.uiLang === "en"
          ? "Good day for pest scouting"
          : "Jaanch ke liye achha din";
    }
    if (S.uiLang === "hi") {
      why = `बारिश ${w.rain}% और हवा ${w.wind} m/s है। ${st.ph} अवस्था में यह काम उपयुक्त है।`;
    } else if (S.uiLang === "en") {
      why = `Rain ${w.rain}% and wind ${w.wind} m/s. Suitable for the ${st.ph} stage.`;
    } else {
      why = `Baarish ${w.rain}% aur hawa ${w.wind} m/s. ${st.ph} stage mein ye kaam suitable hai.`;
    }
  }
  return { lvl, title, why, conf };
}

function tasksOf(farmer) {
  const w = getForecast(farmer).days[0];
  const t = [];
  (farmer.fields || []).forEach((f) => {
    const irrLbl = S.uiLang === "hi" ? "सिंचाई" : S.uiLang === "en" ? "Irrigation" : "Sinchai";
    const sprLbl = S.uiLang === "hi" ? "स्प्रे" : S.uiLang === "en" ? "Spray" : "Spray";
    const pestLbl = S.uiLang === "hi" ? "कीट जांच" : S.uiLang === "en" ? "Pest check" : "Keet jaanch";
    t.push({ id: f.id + "i", name: `${irrLbl} · ${f.name}`, type: "irr", f, word: "Sinchai" });
    t.push({ id: f.id + "s", name: `${sprLbl} · ${f.name}`, type: "spray", f, word: "Spray" });
    t.push({ id: f.id + "p", name: `${pestLbl} · ${f.name}`, type: "pest", f, word: "Nirai" });
  });
  return t.map((x) => ({ ...x, d: decide(farmer, x.f, w, x.type) }));
}

/* ---------- Navigation ---------- */
let currentView = 0;
let curField = 0;
let selDay = 0;
let qi = 0;
let editingMemId = null;

function setActiveNav(i) {
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("on", v.id === "v" + i));
  document.querySelectorAll("nav button").forEach((b) => {
    const active = +b.dataset.i === i;
    b.classList.toggle("on", active);
    if (active) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}

function show(i) {
  currentView = i;
  stopSpeech();
  setActiveNav(i);
  window.scrollTo(0, 0);
  if (i === 5) renderCropDoctor();
}

$("#nav").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) show(+b.dataset.i);
};

/* ---------- Profile Gate ---------- */
function renderGate() {
  stopSpeech();
  $("#gate").hidden = false;
  $("#app").hidden = true;
  $("#seedDemoBtn").hidden = S.farmers.length > 0;
  $("#plist").innerHTML = S.farmers.length
    ? S.farmers
        .map(
          (f) =>
            `<button type="button" class="card pcard" data-id="${esc(f.id)}">
              <div class="av" style="background:${colorOf(f.name)}">${esc(initials(f.name))}</div>
              <div style="flex:1;min-width:0">
                <h3 class="truncate">${esc(f.name)}</h3>
                <div class="sub truncate">${esc(f.village)}${f.district ? ", " + esc(f.district) : ""} · ${f.fields.length} ${S.uiLang === "en" ? "fields" : "khet"}</div>
              </div>
              <span class="tag">${S.uiLang === "hi" ? "खोलें" : S.uiLang === "en" ? "Open" : "Kholo"}</span>
            </button>`
        )
        .join("")
    : `<div class="card sub">${S.uiLang === "hi" ? "अभी कोई प्रोफ़ाइल नहीं है। नीचे नया बनाएँ या डेमो प्रोफ़ाइल लाएँ।" : S.uiLang === "en" ? "No profiles yet. Create one below or load demo profiles." : "Abhi koi profile nahi hai. Neeche naya banao ya demo profiles lao."}</div>`;
}

$("#plist").onclick = (e) => {
  const b = e.target.closest(".pcard");
  if (b) {
    S.active = b.dataset.id;
    curField = 0;
    selDay = 0;
    qi = 0;
    save();
    enter();
  }
};

$("#seedDemoBtn").onclick = () => {
  S.farmers = demoFarmers();
  S.seeded = true;
  save();
  renderGate();
};

$("#nPh").oninput = (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
};
$("#ePh").oninput = (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10);
};

function validateProfileInputs(name, village, phone) {
  if (name.length < 2) {
    return S.uiLang === "en" ? "Name is required (at least 2 letters)." : "Naam likhna zaroori hai.";
  }
  if (!village) {
    return S.uiLang === "en" ? "Village name is required." : "Gaon ka naam likhna zaroori hai.";
  }
  if (phone && !/^[6-9]\d{9}$/.test(phone)) {
    return S.uiLang === "en"
      ? "Enter a valid 10-digit Indian mobile number (starts with 6-9)."
      : "Mobile number 10 digit ka hona chahiye (6-9 se shuru).";
  }
  return "";
}

$("#newProfileForm").onsubmit = (e) => {
  e.preventDefault();
  const n = $("#nName").value.trim();
  const v = $("#nVil").value.trim();
  const p = $("#nPh").value.trim();
  const er = $("#nErr");
  const msg = validateProfileInputs(n, v, p);
  if (msg) {
    er.hidden = false;
    er.textContent = msg;
    return;
  }
  er.hidden = true;
  const f = {
    id: uid(),
    name: n,
    village: v,
    district: $("#nDist").value.trim(),
    phone: p,
    exp: Math.max(0, parseInt($("#nExp").value, 10) || 0),
    lang: $("#nLang").value,
    fields: [],
    mem: [],
    diagnoses: [],
    done: {},
    resched: {}
  };
  S.farmers.push(f);
  S.active = f.id;
  S.seeded = true;
  curField = 0;
  selDay = 0;
  qi = 0;
  save();
  ["#nName", "#nVil", "#nDist", "#nPh", "#nExp"].forEach((s) => ($(s).value = ""));
  enter();
  show(4);
};

function enter() {
  const f = F();
  if (!f) return renderGate();
  resetCropDoctorState();
  $("#gate").hidden = true;
  $("#app").hidden = false;
  show(0);
  renderAll();
  fetchLiveWeather(f);
}

$("#switchBtn").onclick = $("#logout").onclick = () => {
  S.active = null;
  save();
  renderGate();
  window.scrollTo(0, 0);
};

$("#delProf").onclick = () => {
  const b = $("#delProf");
  if (!b.dataset.sure) {
    b.dataset.sure = "1";
    b.textContent = S.uiLang === "en" ? "Sure? Tap again to delete" : "Pakka? Dobara dabao";
    setTimeout(() => {
      delete b.dataset.sure;
      b.textContent = T("btnDeleteProfile");
    }, 3500);
    return;
  }
  delete b.dataset.sure;
  b.textContent = T("btnDeleteProfile");
  S.farmers = S.farmers.filter((f) => f.id !== S.active);
  S.active = null;
  save();
  renderGate();
};

/* ---------- Main Renderers ---------- */
function renderAll() {
  const f = F();
  if (!f) return renderGate();
  if (!Array.isArray(f.fields)) f.fields = [];
  if (!Array.isArray(f.mem)) f.mem = [];
  if (!Array.isArray(f.diagnoses)) f.diagnoses = [];
  if (!f.done) f.done = {};
  if (!f.resched) f.resched = {};
  if (curField >= f.fields.length) curField = 0;
  if (selDay > 4) selDay = 0;

  const h = new Date().getHours();
  const greet = h < 12 ? T("greetMorn") : h < 17 ? T("greetAft") : T("greetEve");
  $("#hAv").style.background = colorOf(f.name);
  $("#hAv").textContent = initials(f.name);
  $("#greet").textContent = `${greet}, ${f.name.split(" ")[0]}`;
  $("#hSub").textContent = f.village + (f.district ? ", " + f.district : "");

  renderToday();
  renderField();
  renderPlanSel();
  renderMem();
  renderQ();
  renderProfile();
  renderCropDoctor();
}

function renderToday() {
  const f = F();
  const k = localDateKey();
  const ts = tasksOf(f);
  if (!ts.length) {
    $("#taskProgress").textContent = "";
    $("#todayTasks").innerHTML = `<div class="sub">${
      S.uiLang === "hi"
        ? "अभी कोई खेत नहीं। <b>प्रोफ़ाइल</b> टैब में पहला खेत जोड़ें।"
        : S.uiLang === "en"
        ? "No fields yet. Add your first field in the <b>Profile</b> tab."
        : "Abhi koi khet nahi. <b>Profile</b> tab mein pehla khet jodo."
    }</div>`;
    return;
  }

  let doneCount = 0;
  $("#todayTasks").innerHTML = ts
    .map((t) => {
      const done = Boolean(f.done[k + t.id]);
      if (done) doneCount++;
      const rs = f.resched[t.id];
      let tag;
      if (done) {
        tag = `<span class="tag">${S.uiLang === "hi" ? "हो गया" : S.uiLang === "en" ? "Done" : "Ho gaya"}</span>`;
      } else if (rs && rs.date > k) {
        tag = `<span class="tag w">${esc(rs.lbl)} ${S.uiLang === "en" ? "" : "ko"}</span>`;
      } else {
        const lbl =
          t.d.lvl === "b"
            ? S.uiLang === "hi" ? "रोकें" : S.uiLang === "en" ? "Hold" : "Ruko"
            : t.d.lvl === "w"
            ? S.uiLang === "hi" ? "सावधान" : S.uiLang === "en" ? "Caution" : "Savdhan"
            : S.uiLang === "hi" ? "अभी" : S.uiLang === "en" ? "Now" : "Abhi";
        tag = `<span class="tag ${t.d.lvl}">${lbl}</span>`;
      }
      return `<div class="task ${done ? "done" : ""}">
        <button type="button" class="box ${done ? "on" : ""}" data-id="${esc(t.id)}" aria-label="${esc(t.name)}" aria-pressed="${done}">${done ? "✓" : ""}</button>
        <span class="tn">${esc(t.name)}</span>
        ${tag}
      </div>`;
    })
    .join("");

  $("#taskProgress").textContent =
    S.uiLang === "en" ? `${doneCount}/${ts.length} done` : `${doneCount}/${ts.length} poore`;
}

$("#todayTasks").onclick = (e) => {
  const b = e.target.closest(".box");
  if (!b) return;
  const f = F();
  const k = localDateKey();
  const t = tasksOf(f).find((x) => x.id === b.dataset.id);
  if (!t) return;

  if (f.done[k + t.id]) {
    delete f.done[k + t.id];
    f.mem = f.mem.filter((m) => m.key !== k + t.id);
  } else {
    f.done[k + t.id] = 1;
    delete f.resched[t.id];
    f.mem.unshift({
      id: uid(),
      key: k + t.id,
      fid: t.f.id,
      field: t.f.name,
      task: t.word,
      date: k,
      res: ""
    });
  }
  save();
  renderToday();
  renderMem();
  renderField();
  renderQ();
  renderProfile();
};

function renderField() {
  const f = F();
  $("#fieldChips").innerHTML = f.fields
    .map(
      (x, i) =>
        `<button type="button" class="chip ${i === curField ? "on" : ""}" role="tab" aria-selected="${i === curField}" data-i="${i}">${esc(x.name)} · ${esc(cropLabel(x.crop))}</button>`
    )
    .join("");

  if (!f.fields.length) {
    $("#fieldBox").innerHTML = `<div class="card sub">${
      S.uiLang === "hi"
        ? "खेत जोड़ने के लिए प्रोफ़ाइल टैब खोलें।"
        : S.uiLang === "en"
        ? "Open the Profile tab to add a field."
        : "Khet jodne ke liye Profile tab kholo."
    }</div>`;
    return;
  }

  const x = f.fields[curField];
  const st = stage(x);
  const wx = getForecast(f);
  const fc = wx.days;
  const w = fc[selDay] || fc[0];
  const d = decide(f, x, w, "irr");
  const ds = decide(f, x, w, "spray");
  const dirLabel = degToCompass(w.windDir ?? 0);
  const wxBadge =
    wx.source === "live"
      ? `<span class="wx-status"><i class="dot"></i>Live · ${esc(wx.place || f.village)}</span>`
      : `<span class="wx-status"><i class="dot off"></i>${S.uiLang === "en" ? "Offline estimate" : "Offline andaza"}</span>`;

  $("#fieldBox").innerHTML = `
    <div class="card">
      <div class="row">
        <div class="ring" style="background:conic-gradient(var(--lime) 0 ${st.p}%,var(--g2) 0)">
          <div><b style="font-size:18px">${st.left}</b>${S.uiLang === "en" ? "days left" : "din bache"}</div>
        </div>
        <div style="flex:1;min-width:0">
          <h3 class="truncate">${esc(x.name)}</h3>
          <div class="kv" style="margin-top:6px">
            <span>${esc(T("lblCrop"))}</span><b>${esc(cropLabel(x.crop))}</b>
            <span>Size</span><b>${esc(x.size)} ha</b>
            <span>Stage</span><b>${esc(st.ph)} (${st.p}%)</b>
            <span>${S.uiLang === "en" ? "Sown" : "Buwai"}</span><b>${esc(formatDate(x.sow))}</b>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="wx-bar">
        <h3>${S.uiLang === "en" ? "5-day weather" : "Agle 5 din ka mausam"} · ${esc(f.village)}</h3>
        <div class="row" style="gap:6px">
          ${wxBadge}
          <button type="button" class="x ok" id="refreshWx" title="Refresh weather" aria-label="Refresh weather">↻</button>
        </div>
      </div>
      <div class="fc">
        ${fc
          .map(
            (c, i) =>
              `<button type="button" class="day ${i === selDay ? "sel" : ""}" data-d="${i}">
                ${esc(c.lbl)}
                <div class="ic">${c.ic}</div>
                <div class="t">${c.temp}°</div>
                <div>${c.rain}% 💧</div>
              </button>`
          )
          .join("")}
      </div>
      <div class="stats">
        <div><b>${w.temp}°C</b>${w.tempMin !== undefined ? `${w.tempMin}°-${w.temp}°` : "Temp"}</div>
        <div><b>${w.wind} m/s</b>${dirLabel} (${w.windKmh} km/h)</div>
        <div><b>${w.rainMm} mm</b>${w.rain}% ${S.uiLang === "en" ? "rain" : "baarish"}</div>
      </div>
    </div>

    <div class="card">
      <div class="row sp">
        <h3>${S.uiLang === "en" ? "Wind direction" : "Hawa ki disha"}</h3>
        <span class="sub">${dirLabel} · ${w.windKmh} km/h</span>
      </div>
      <svg class="rose" viewBox="-100 -100 200 200" aria-label="Wind direction compass">${rose(w.windDir ?? 0, w.wind)}</svg>
    </div>

    <div class="card">
      <h3 style="margin-bottom:8px">${esc(w.lbl)} ${S.uiLang === "en" ? "farm advice" : "ka farm faisla"}</h3>
      ${[
        [S.uiLang === "hi" ? "सिंचाई" : S.uiLang === "en" ? "Irrigation" : "Sinchai", d],
        [S.uiLang === "hi" ? "स्प्रे" : S.uiLang === "en" ? "Spray" : "Spray", ds]
      ]
        .map(
          ([n, z]) =>
            `<div class="dec ${z.lvl}" style="margin-bottom:8px">
              <div class="row sp">
                <b>${esc(n)}: ${esc(z.title)}</b>
                <span class="tag ${z.lvl}">${
              z.lvl === "b"
                ? S.uiLang === "en" ? "Hold" : "Ruko"
                : z.lvl === "w"
                ? S.uiLang === "en" ? "Caution" : "Savdhan"
                : S.uiLang === "en" ? "Favourable" : "Favourable"
            }</span>
              </div>
              <div class="why">${esc(z.why)}</div>
              <div class="sub" style="margin-top:6px">${S.uiLang === "en" ? "Confidence" : "Bharosa"}: ${z.conf}%</div>
              <div class="conf"><i style="width:${z.conf}%"></i></div>
            </div>`
        )
        .join("")}
    </div>`;
}

function rose(windDir, windMs) {
  const len = Math.min(72, Math.max(26, Math.round(22 + windMs * 9)));
  const dirs = [
    { a: 0, l: "N", x: 0, y: -86 },
    { a: 45, l: "NE", x: 60, y: -58 },
    { a: 90, l: "E", x: 86, y: 4 },
    { a: 135, l: "SE", x: 60, y: 64 },
    { a: 180, l: "S", x: 0, y: 92 },
    { a: 225, l: "SW", x: -62, y: 64 },
    { a: 270, l: "W", x: -86, y: 4 },
    { a: 315, l: "NW", x: -62, y: -58 }
  ];
  let s =
    '<circle r="76" fill="none" stroke="var(--line)" stroke-width="1.5"/>' +
    '<circle r="50" fill="none" stroke="var(--line)" stroke-dasharray="3 3"/>' +
    '<circle r="24" fill="none" stroke="var(--line)"/>';
  for (const d of dirs) {
    s += `<line x1="0" y1="0" x2="${Math.sin((d.a * Math.PI) / 180) * 74}" y2="${-Math.cos((d.a * Math.PI) / 180) * 74}" stroke="var(--line)" stroke-width="1"/>`;
    s += `<text x="${d.x}" y="${d.y}" text-anchor="middle" font-size="${d.l.length === 1 ? 11 : 9}" font-weight="${d.l.length === 1 ? 700 : 500}" fill="var(--mut)">${d.l}</text>`;
  }
  // Directional pointer showing wind blowing direction
  s += `<g transform="rotate(${windDir})">
    <polygon points="0,${-len} 9,-12 0,-20 -9,-12" fill="var(--g)"/>
    <line x1="0" y1="-20" x2="0" y2="28" stroke="var(--lime)" stroke-width="4" stroke-linecap="round"/>
    <circle r="6" fill="var(--g)"/>
  </g>`;
  return s;
}

$("#fieldChips").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    curField = +b.dataset.i;
    stopSpeech();
    renderField();
    renderQ();
  }
};

$("#fieldBox").onclick = (e) => {
  if (e.target.closest("#refreshWx")) {
    const f = F();
    if (f) {
      showToast(S.uiLang === "en" ? "Refreshing live weather..." : "Mausam update ho raha hai...");
      fetchLiveWeather(f, true);
    }
    return;
  }
  const b = e.target.closest(".day");
  if (b) {
    selDay = +b.dataset.d;
    renderField();
  }
};

/* ---------- Plan B ---------- */
function renderPlanSel() {
  const f = F();
  const ts = tasksOf(f);
  const prev = $("#planSel").value;
  $("#planSel").innerHTML = ts.length
    ? ts.map((t) => `<option value="${esc(t.id)}">${esc(t.name)}</option>`).join("")
    : `<option value="">${S.uiLang === "en" ? "Add a field first" : "Pehle khet jodo"}</option>`;
  if (ts.some((t) => t.id === prev)) $("#planSel").value = prev;
  $("#planBtn").disabled = !ts.length;
  $("#planOut").innerHTML = "";
}

$("#planBtn").onclick = () => {
  const f = F();
  const t = tasksOf(f).find((x) => x.id === $("#planSel").value);
  if (!t) return;
  const fc = getForecast(f).days;
  const reasonText = $("#reason").options[$("#reason").selectedIndex]?.text || "";
  const ok = fc.findIndex((c, i) => i > 0 && c.rain < 35 && c.rainMm < 3 && (t.type !== "spray" || c.wind < 4));
  const win = ok > -1 ? fc[ok] : null;
  const existingRs = f.resched[t.id];

  $("#planOut").innerHTML = `
    <div class="card">
      <div class="row sp"><h3>${S.uiLang === "en" ? "Original plan" : "Purana plan"}</h3><span class="tag b">${S.uiLang === "en" ? "Missed" : "Miss hua"}</span></div>
      <div class="kv" style="margin-top:8px">
        <span>${esc(T("lblTask"))}</span><b>${esc(t.name)}</b>
        <span>${S.uiLang === "en" ? "Reason" : "Wajah"}</span><b>${esc(reasonText)}</b>
      </div>
    </div>
    <div class="card">
      <div class="row sp"><h3>${S.uiLang === "en" ? "New plan (Plan B)" : "Naya plan (Plan B)"}</h3><span class="tag">${win ? (S.uiLang === "en" ? "Suggested" : "Suggested") : S.uiLang === "en" ? "Wait" : "Intezaar"}</span></div>
      ${
        win
          ? `<div class="kv" style="margin-top:8px">
              <span>${S.uiLang === "en" ? "Best day" : "Naya din"}</span><b>${esc(win.lbl)} (${ok} ${S.uiLang === "en" ? "days later" : "din baad"})</b>
              <span>${S.uiLang === "en" ? "Weather" : "Mausam"}</span><b>${win.ic} ${win.temp}°C, ${win.rain}% (${win.rainMm} mm), ${win.wind} m/s</b>
            </div>
            <p class="sub" style="margin:10px 0 0">${ok} ${
              S.uiLang === "en"
                ? `days delay will have minimal impact on ${cropLabel(t.f.crop)} (${stage(t.f).ph}). `
                : `din ki deri ka ${cropLabel(t.f.crop)} (${stage(t.f).ph}) par zyada asar nahi hoga. `
            }${
              t.type === "irr"
                ? S.uiLang === "en" ? "Check soil moisture before irrigating." : "Mitti ki nami check karke hi paani do."
                : t.type === "spray"
                ? S.uiLang === "en" ? "Spray early morning when wind is calm." : "Subah jaldi spray karo jab hawa halki ho."
                : S.uiLang === "en" ? "Inspect the underside of leaves too." : "Patton ke neeche bhi dekho."
            }</p>`
          : `<p class="sub" style="margin:8px 0 0">${
              S.uiLang === "en"
                ? "No clear weather window in the next 5 days. Check again tomorrow morning."
                : "Agle 5 din mein koi saaf mausam wala din nahi. Roz subah yahan dobara dekho."
            }</p>`
      }
    </div>
    ${
      win
        ? `<button type="button" class="btn o" id="applyB" style="margin-bottom:8px">${
            existingRs && existingRs.date === daysFromToday(ok)
              ? S.uiLang === "en" ? "✓ Already scheduled" : "✓ Schedule update ho chuka"
              : S.uiLang === "en" ? "Update schedule" : "Schedule update karo"
          }</button>`
        : ""
    }
    ${
      existingRs && existingRs.date > localDateKey()
        ? `<button type="button" class="btn d" id="clearB">${S.uiLang === "en" ? "Clear reschedule" : "Reschedule hatao"}</button>`
        : ""
    }`;

  const a = $("#applyB");
  if (a) {
    a.onclick = () => {
      f.resched[t.id] = { lbl: win.lbl, date: daysFromToday(ok) };
      save();
      a.textContent = S.uiLang === "en" ? "✓ Schedule updated" : "✓ Schedule update ho gaya";
      a.disabled = true;
      renderToday();
      showToast(S.uiLang === "en" ? "Task rescheduled!" : "Schedule update ho gaya!");
    };
  }
  const c = $("#clearB");
  if (c) {
    c.onclick = () => {
      delete f.resched[t.id];
      save();
      renderToday();
      $("#planBtn").click();
    };
  }
};

/* ---------- Memory (Yaaddasht) ---------- */
function renderMem() {
  const f = F();
  const prevField = $("#mField").value;
  $("#mField").innerHTML = f.fields.length
    ? f.fields.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("")
    : `<option value="">${S.uiLang === "en" ? "Add a field first" : "Pehle khet jodo"}</option>`;
  if (f.fields.some((x) => x.id === prevField)) $("#mField").value = prevField;

  const prevFilter = $("#mFilter").value || "all";
  $("#mFilter").innerHTML =
    `<option value="all">${esc(T("allFields"))}</option>` +
    f.fields.map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  $("#mFilter").value = f.fields.some((x) => x.id === prevFilter) ? prevFilter : "all";

  if (!$("#mDate").value) $("#mDate").value = localDateKey();
  $("#mDate").max = localDateKey();

  const filterId = $("#mFilter").value;
  const items = (f.mem || []).filter((m) => filterId === "all" || m.fid === filterId);

  $("#mList").innerHTML = items.length
    ? items
        .map((m) => {
          const dd = formatDate(m.date, "long");
          const isEditing = editingMemId === m.id;
          return `<div class="hist">
            <div class="row sp">
              <b>${esc(dd)} · ${esc(m.task)}</b>
              <button type="button" class="x" data-id="${esc(m.id)}" aria-label="Delete">${S.uiLang === "en" ? "Delete" : "Hatao"}</button>
            </div>
            <p>${esc(m.field)}${m.cropName ? ` · ${esc(m.cropName)}` : ""}</p>
            ${m.img ? `<img class="mem-thumb" src="${esc(m.img)}" alt="${esc(m.cropName || "Crop photo")}">` : ""}
            ${m.observations ? `<p><b>${L("AI Lakshan", "AI लक्षण व स्थिति", "AI Observations")}:</b> ${esc(m.observations)}</p>` : ""}
            ${m.recommendations ? `<p><b>${L("Salah", "अनुशंसाएँ", "Advice")}:</b> ${esc(m.recommendations)}</p>` : ""}
            ${
              m.diagId
                ? `<div style="margin-top:6px;margin-bottom:4px">
                    <button type="button" class="chip" data-open-diag="${esc(m.diagId)}">🩺 ${L("Poori jaanch dekho", "पूरी जांच देखें", "View Diagnosis")}</button>
                  </div>`
                : ""
            }
            ${
              isEditing
                ? `<div class="inline-edit">
                    <input type="text" id="memEditInput" value="${esc(m.res || "")}" placeholder="${S.uiLang === "en" ? "Write result..." : "Nateeja likho..."}">
                    <button type="button" class="btn" style="width:auto" data-save-res="${esc(m.id)}">${S.uiLang === "en" ? "Save" : "Save"}</button>
                    <button type="button" class="btn o" style="width:auto" data-cancel-res="1">✕</button>
                  </div>`
                : `<p>${S.uiLang === "en" ? "Result" : "Nateeja"}: ${
                    m.res
                      ? `${esc(m.res)} <button type="button" class="x ok" data-fill="${esc(m.id)}">${S.uiLang === "en" ? "Edit" : "Badlo"}</button>`
                      : `<i>${S.uiLang === "en" ? "not logged" : "likha nahi"}</i> <button type="button" class="x ok" data-fill="${esc(m.id)}">${S.uiLang === "en" ? "Add" : "Likho"}</button>`
                  }</p>`
            }
          </div>`;
        })
        .join("")
    : `<div class="card sub">${
        S.uiLang === "en"
          ? "No records yet. Save your first completed task above."
          : "Abhi koi record nahi. Upar se pehla kaam save karo."
      }</div>`;
}

$("#mFilter").onchange = () => renderMem();

$("#memForm").onsubmit = (e) => {
  e.preventDefault();
  const f = F();
  const er = $("#mErr");
  const fid = $("#mField").value;
  const fl = f.fields.find((x) => x.id === fid);
  const dt = $("#mDate").value || localDateKey();
  if (!fl) {
    er.hidden = false;
    er.textContent = S.uiLang === "en" ? "Add a field in Profile first." : "Pehle Profile mein khet jodo.";
    return;
  }
  if (dt > localDateKey()) {
    er.hidden = false;
    er.textContent = S.uiLang === "en" ? "Date cannot be in the future." : "Tareekh aaj ya usse pehle ki honi chahiye.";
    return;
  }
  er.hidden = true;
  f.mem.unshift({
    id: uid(),
    key: "m" + uid(),
    fid,
    field: fl.name,
    task: $("#mTask").value,
    date: dt,
    res: $("#mRes").value.trim()
  });
  $("#mRes").value = "";
  save();
  renderMem();
  renderToday();
  renderField();
  renderQ();
  renderProfile();
  showToast(S.uiLang === "en" ? "Saved to memory!" : "Yaaddasht mein save ho gaya!");
};

$("#mList").onclick = (e) => {
  const f = F();
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.openDiag) {
    const diagId = b.dataset.openDiag;
    cdActiveDiagId = diagId;
    show(5);
    renderCropDoctor();
    $("#cdResultBox").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  if (b.dataset.id) {
    const m = f.mem.find((x) => x.id === b.dataset.id);
    if (m && m.key) delete f.done[m.key];
    if (m && m.diagId) {
      f.diagnoses = (f.diagnoses || []).filter((d) => d.id !== m.diagId);
      if (cdActiveDiagId === m.diagId) cdActiveDiagId = f.diagnoses[0]?.id || null;
      if (samjhaoDiagId === m.diagId) samjhaoDiagId = null;
    }
    f.mem = f.mem.filter((x) => x.id !== b.dataset.id);
    if (editingMemId === b.dataset.id) editingMemId = null;
    save();
    renderMem();
    renderToday();
    renderField();
    renderQ();
    renderProfile();
    renderCropDoctor();
    return;
  } else if (b.dataset.fill) {
    editingMemId = b.dataset.fill;
    renderMem();
    const inp = $("#memEditInput");
    if (inp) inp.focus();
  } else if (b.dataset.saveRes) {
    const m = f.mem.find((x) => x.id === b.dataset.saveRes);
    const inp = $("#memEditInput");
    if (m && inp) {
      m.res = inp.value.trim();
      editingMemId = null;
      save();
      renderMem();
    }
  } else if (b.dataset.cancelRes) {
    editingMemId = null;
    renderMem();
  }
};

/* ---------- Explain & Voice (Samjhao) ---------- */
$("#wave").innerHTML = Array.from({ length: 30 }, (_, i) => `<i style="height:${20 + Math.abs(Math.sin(i)) * 70}%"></i>`).join("");

let isSpeaking = false;

function stopSpeech() {
  try {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  } catch (e) {}
  isSpeaking = false;
  $("#wave").classList.remove("play");
  const btn = $("#speak");
  if (btn) btn.textContent = T("speakStart");
}

let samjhaoDiagId = null;

function buildDiagSpeechText(diag) {
  const f = F();
  const first = f.name.split(" ")[0];
  const r = diag.result;
  const actions = [
    ...(r.recommendedActions?.immediatePrecautions || []),
    ...(r.recommendedActions?.safeManagement || [])
  ]
    .slice(0, 3)
    .join(". ");

  if (S.uiLang === "hi") {
    return `${first} जी, आपकी फ़सल ${r.cropName} की फोटो जांच की रिपोर्ट यह है। संभावित समस्या: ${r.detectedProblem}। भरोसा स्तर ${r.confidencePercent} प्रतिशत है। ${r.summaryExplanation} जरूरी सावधानी: ${actions}। किसी भी दवा के छिड़काव से पहले अपने नजदीकी कृषि विज्ञान केंद्र से सलाह जरूर लें।`;
  }
  if (S.uiLang === "en") {
    return `${first}, here is your AI Crop Doctor report for ${r.cropName}. Possible issue: ${r.detectedProblem} with ${r.confidencePercent}% confidence. ${r.summaryExplanation} Key actions: ${actions}. Please confirm with a Krishi Vigyan Kendra expert before applying any chemical spray.`;
  }
  return `${first} ji, aapki fasal ${r.cropName} ki photo jaanch ki report ye hai. Sambhavit samasya: ${r.detectedProblem}. Bharosa ${r.confidencePercent}% hai. ${r.summaryExplanation} Zaroori kadam: ${actions}. Kisi bhi dawa ke chhidkav se pehle apne KVK krishi visheshagya se salah zaroor lein.`;
}

function qsFor() {
  const f = F();
  const x = f.fields[curField];
  const list = [];

  if (!x) {
    list.push({
      q: S.uiLang === "en" ? "Why this advice?" : "Salah kyun?",
      c: "",
      x:
        S.uiLang === "en"
          ? "Add your first field in the Profile tab, then I will explain each recommendation here."
          : "Pehle Profile mein apna khet jodo, phir main aapko har salah ka reason sunaunga."
    });
  } else {
    const fc = getForecast(f).days;
    const w = fc[0];
    const d = decide(f, x, w, "irr");
    const s = decide(f, x, w, "spray");
    const st = stage(x);
    const nx = fc.findIndex((c, i) => i > 0 && c.rain < 35 && c.wind < 4);
    const first = f.name.split(" ")[0];

    if (S.uiLang === "hi") {
      list.push(
        {
          q: "सलाह क्यों दी गई?",
          c: `भरोसा ${d.conf}%`,
          x: `${first} जी, ${x.name} के लिए आज की सलाह यह है। सिंचाई: ${d.title}। ${d.why} स्प्रे: ${s.title}। ${s.why}`
        },
        {
          q: "इसे क्यों मानूँ?",
          c: `भरोसा ${s.conf}%`,
          x: `आपकी ${cropLabel(x.crop)} की फ़सल अभी ${st.ph} अवस्था में है, पकने में लगभग ${st.left} दिन बचे हैं। सही समय पर काम करने से पैदावार अच्छी होती है और खर्च बचता है।`
        },
        {
          q: "मौसम बदल गया तो?",
          c: "प्लान B तैयार",
          x: `अगर मौसम का अंदाज़ा बदल गया तो मैं नया प्लान बता दूँगा। ${
            nx > -1 ? `अभी के अनुमान में ${fc[nx].lbl} का दिन काम के लिए ठीक लग रहा है।` : "अभी अगले पाँच दिन में साफ़ मौसम नहीं दिख रहा।"
          } आपका शेड्यूल अपने आप अपडेट हो जाएगा।`
        }
      );
    } else if (S.uiLang === "en") {
      list.push(
        {
          q: "Why this advice?",
          c: `Confidence ${d.conf}%`,
          x: `${first}, here is today's advice for ${x.name}. Irrigation: ${d.title}. ${d.why} Spray: ${s.title}. ${s.why}`
        },
        {
          q: "Why should I follow it?",
          c: `Confidence ${s.conf}%`,
          x: `Your ${cropLabel(x.crop)} crop is currently in the ${st.ph} stage with about ${st.left} days left to maturity. Timely field work improves yield and saves input cost.`
        },
        {
          q: "What if weather changes?",
          c: "Plan B ready",
          x: `If the forecast shifts, Plan B finds a safer day. ${
            nx > -1 ? `Right now ${fc[nx].lbl} looks suitable for field work.` : "No clear weather window appears in the next 5 days."
          } You can update your schedule anytime in Plan B.`
        }
      );
    } else {
      list.push(
        {
          q: "Salah kyun di gayi?",
          c: `Bharosa ${d.conf}%`,
          x: `${first} ji, ${x.name} ke liye aaj ki salah ye hai. Sinchai: ${d.title}. ${d.why} Spray: ${s.title}. ${s.why}`
        },
        {
          q: "Isko follow kyun karun?",
          c: `Bharosa ${s.conf}%`,
          x: `Aapki ${cropLabel(x.crop)} ki fasal abhi ${st.ph} stage mein hai, pakne mein lagbhag ${st.left} din bache hain. Is stage mein sahi samay par kaam karne se paidawar achhi hoti hai aur paisa bachta hai.`
        },
        {
          q: "Mausam badal gaya to?",
          c: "Plan B ready",
          x: `Agar mausam ka andaza badal gaya to main naya plan bata dunga. ${
            nx > -1 ? `Abhi ke andaze mein ${fc[nx].lbl} ka din kaam ke liye theek lag raha hai.` : "Abhi agle paanch din mein saaf mausam nahi dikh raha."
          } Aapka schedule aasani se update ho jayega.`
        }
      );
    }
  }

  const diag =
    (samjhaoDiagId && (f.diagnoses || []).find((z) => z.id === samjhaoDiagId)) ||
    (f.diagnoses || [])[0];
  if (diag) {
    list.push({
      q:
        S.uiLang === "hi"
          ? "🩺 बीमारी की सलाह"
          : S.uiLang === "en"
          ? "🩺 Crop Doctor report"
          : "🩺 Bimari ki salah",
      c: `${diag.result.confidencePercent}%`,
      x: buildDiagSpeechText(diag),
      isDiag: true
    });
  }

  return list;
}

function speakCurrentText(silentError = false) {
  const errEl = $("#ttsErr");
  errEl.hidden = true;
  if (isSpeaking) {
    stopSpeech();
    return;
  }
  try {
    if (!("speechSynthesis" in window)) throw new Error("unsupported");
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance($("#qText").textContent);
    const targetLang = F()?.lang || "hi-IN";
    u.lang = targetLang;
    u.rate = 0.92;
    const voices = speechSynthesis.getVoices ? speechSynthesis.getVoices() : [];
    const match =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.slice(0, 2).toLowerCase()));
    if (match) u.voice = match;

    isSpeaking = true;
    $("#wave").classList.add("play");
    $("#speak").textContent = T("speakStop");
    u.onend = u.onerror = () => stopSpeech();
    speechSynthesis.speak(u);
  } catch (e) {
    stopSpeech();
    if (!silentError) {
      errEl.hidden = false;
      errEl.textContent =
        S.uiLang === "en"
          ? "Voice playback is not supported on this device/browser."
          : "Is device ya browser par awaaz support nahi hai.";
    }
  }
}

function renderQ() {
  const f = F();
  const q = qsFor();
  if (qi >= q.length) qi = 0;
  $("#qFor").textContent = f.fields[curField] ? `${T("lblField")}: ${f.fields[curField].name}` : "";
  $("#qChips").innerHTML = q
    .map((x, i) => `<button type="button" class="chip ${i === qi ? "on" : ""}" data-i="${i}">${esc(x.q)}</button>`)
    .join("");
  $("#qTitle").textContent = q[qi].q;
  $("#qConf").textContent = q[qi].c;
  $("#qConf").hidden = !q[qi].c;
  $("#qText").textContent = q[qi].x;
  $("#ttsErr").hidden = true;
  $("#speak").textContent = isSpeaking ? T("speakStop") : T("speakStart");
}

$("#qChips").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    qi = +b.dataset.i;
    stopSpeech();
    renderQ();
  }
};

$("#speak").onclick = () => speakCurrentText(false);

/* ---------- Profile, Field Editing & Backup ---------- */
function renderProfile() {
  const f = F();
  const totalHa = f.fields.reduce((a, x) => a + (Number(x.size) || 0), 0).toFixed(1);
  $("#profCard").innerHTML = `
    <div class="row">
      <div class="av l" style="background:${colorOf(f.name)}">${esc(initials(f.name))}</div>
      <div style="min-width:0">
        <h3 style="font-size:18px" class="truncate">${esc(f.name)}</h3>
        <div class="sub truncate">${esc(f.village)}${f.district ? ", " + esc(f.district) : ""}</div>
      </div>
    </div>
    <div class="kv" style="margin-top:12px">
      <span>${esc(T("lblPhone"))}</span><b>${f.phone ? esc(f.phone) : "-"}</b>
      <span>${esc(T("lblExp"))}</span><b>${esc(f.exp)} ${S.uiLang === "en" ? "yrs" : "saal"}</b>
      <span>${esc(T("lblVoiceLang"))}</span><b>${f.lang === "hi-IN" ? "Hindi" : "English"}</b>
      <span>${esc(T("myFieldsHeading"))}</span><b>${f.fields.length} (${totalHa} ha)</b>
      <span>${S.uiLang === "en" ? "Tasks logged" : "Kaam poore"}</span><b>${f.mem.length}</b>
    </div>`;

  $("#fList").innerHTML = f.fields.length
    ? f.fields
        .map((x) => {
          const st = stage(x);
          return `<div class="card">
            <div class="row sp">
              <div style="min-width:0;flex:1">
                <h3 class="truncate">${esc(x.name)}</h3>
                <div class="sub">${esc(cropLabel(x.crop))} · ${esc(x.size)} ha · ${esc(st.ph)}</div>
              </div>
              <div class="row" style="gap:2px;flex:none">
                <button type="button" class="x ok" data-edit-field="${esc(x.id)}">${S.uiLang === "en" ? "Edit" : "Badlo"}</button>
                <button type="button" class="x" data-del-field="${esc(x.id)}">${S.uiLang === "en" ? "Delete" : "Hatao"}</button>
              </div>
            </div>
          </div>`;
        })
        .join("")
    : `<div class="card sub">${S.uiLang === "en" ? "No fields yet. Add one below." : "Abhi koi khet nahi. Neeche se jodo."}</div>`;

  if (!$("#aSow").value) $("#aSow").value = localDateKey();
  $("#aSow").max = localDateKey();
}

$("#editProfBtn").onclick = () => {
  const f = F();
  const form = $("#editProfForm");
  form.hidden = !form.hidden;
  if (!form.hidden) {
    $("#eName").value = f.name;
    $("#eVil").value = f.village;
    $("#eDist").value = f.district || "";
    $("#ePh").value = f.phone || "";
    $("#eExp").value = f.exp || 0;
    $("#eLang").value = f.lang || "hi-IN";
    $("#eErr").hidden = true;
  }
};

$("#cancelEditProf").onclick = () => {
  $("#editProfForm").hidden = true;
};

$("#editProfForm").onsubmit = (e) => {
  e.preventDefault();
  const f = F();
  const n = $("#eName").value.trim();
  const v = $("#eVil").value.trim();
  const p = $("#ePh").value.trim();
  const er = $("#eErr");
  const msg = validateProfileInputs(n, v, p);
  if (msg) {
    er.hidden = false;
    er.textContent = msg;
    return;
  }
  er.hidden = true;
  f.name = n;
  f.village = v;
  f.district = $("#eDist").value.trim();
  f.phone = p;
  f.exp = Math.max(0, parseInt($("#eExp").value, 10) || 0);
  f.lang = $("#eLang").value;
  save();
  $("#editProfForm").hidden = true;
  renderAll();
  fetchLiveWeather(f);
  showToast(S.uiLang === "en" ? "Profile updated!" : "Profile update ho gaya!");
};

function resetFieldForm() {
  $("#editFieldId").value = "";
  $("#fieldFormTitle").textContent = T("addFieldHeading");
  $("#aBtn").textContent = T("btnAddField");
  $("#cancelEditField").hidden = true;
  $("#aName").value = "";
  $("#aSize").value = "";
  $("#aSow").value = localDateKey();
  $("#aErr").hidden = true;
}

$("#cancelEditField").onclick = resetFieldForm;

$("#fList").onclick = (e) => {
  const f = F();
  const delBtn = e.target.closest("[data-del-field]");
  if (delBtn) {
    const id = delBtn.dataset.delField;
    f.fields = f.fields.filter((x) => x.id !== id);
    f.mem = f.mem.filter((m) => m.fid !== id);
    // Clean up orphaned done and resched entries
    for (const k of Object.keys(f.done)) {
      if (k.includes(id)) delete f.done[k];
    }
    for (const k of Object.keys(f.resched)) {
      if (k.startsWith(id)) delete f.resched[k];
    }
    if ($("#editFieldId").value === id) resetFieldForm();
    curField = 0;
    save();
    renderAll();
    return;
  }

  const editBtn = e.target.closest("[data-edit-field]");
  if (editBtn) {
    const x = f.fields.find((fld) => fld.id === editBtn.dataset.editField);
    if (!x) return;
    $("#editFieldId").value = x.id;
    $("#fieldFormTitle").textContent = T("editFieldHeading");
    $("#aBtn").textContent = T("btnUpdateField");
    $("#cancelEditField").hidden = false;
    $("#aName").value = x.name;
    $("#aCrop").value = x.crop;
    $("#aSize").value = x.size;
    $("#aSow").value = x.sow;
    $("#aErr").hidden = true;
    $("#aName").focus();
  }
};

$("#addFieldForm").onsubmit = (e) => {
  e.preventDefault();
  const f = F();
  const er = $("#aErr");
  const editId = $("#editFieldId").value;
  const crop = $("#aCrop").value;
  const n = $("#aName").value.trim() || `${cropLabel(crop)} ${S.uiLang === "en" ? "field" : "ka khet"}`;
  const size = parseFloat($("#aSize").value);
  const sow = $("#aSow").value;

  er.hidden = false;
  if (!(size > 0 && size <= 5000)) {
    er.textContent = S.uiLang === "en" ? "Enter a valid field size in hectares." : "Khet ka size (hectare) sahi likho.";
    return;
  }
  if (!sow || sow > localDateKey()) {
    er.textContent =
      S.uiLang === "en"
        ? "Sowing date must be today or earlier."
        : "Buwai ki tareekh aaj ya usse pehle ki honi chahiye.";
    return;
  }
  er.hidden = true;

  if (editId) {
    const fld = f.fields.find((x) => x.id === editId);
    if (fld) {
      fld.name = n;
      fld.crop = crop;
      fld.size = +size.toFixed(2);
      fld.sow = sow;
      f.mem.forEach((m) => {
        if (m.fid === fld.id) m.field = n;
      });
    }
    resetFieldForm();
    showToast(S.uiLang === "en" ? "Field updated!" : "Khet update ho gaya!");
  } else {
    f.fields.push({ id: uid(), name: n, crop, size: +size.toFixed(2), sow });
    curField = f.fields.length - 1;
    resetFieldForm();
    showToast(S.uiLang === "en" ? "Field added!" : "Naya khet jud gaya!");
  }

  save();
  renderAll();
};

/* ---------- Export / Import Backup ---------- */
$("#exportBtn").onclick = () => {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `kisanmitra-backup-${localDateKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast(S.uiLang === "en" ? "Backup downloaded!" : "Backup download ho gaya!");
};

$("#importBtn").onclick = () => $("#importFile").click();

$("#importFile").onchange = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data || !Array.isArray(data.farmers)) throw new Error("invalid");
    S.farmers = data.farmers;
    S.active = data.active && S.farmers.some((x) => x.id === data.active) ? data.active : S.farmers[0]?.id || null;
    S.seeded = true;
    save();
    if (F()) enter();
    else renderGate();
    showToast(S.uiLang === "en" ? "Backup restored!" : "Backup restore ho gaya!");
  } catch (err) {
    showToast(S.uiLang === "en" ? "Invalid backup file." : "Backup file sahi nahi hai.");
  }
};

/* ---------- AI Crop Doctor (Bimari Pehchano) ---------- */
let cdSelectedImage = null; // { fullDataUrl, thumbDataUrl, width, height, sizeKb, name }
let cdActiveDiagId = null;
let cdCompareMode = false;
let cdCompareIds = [];
let cdChatBusy = false;
let cdApiStatusChecked = false;

$("#openDoctorQuick").onclick = () => show(5);

async function checkCropDoctorApiStatus() {
  if (cdApiStatusChecked) return;
  cdApiStatusChecked = true;
  const pill = $("#cdApiStatus");
  if (!pill) return;
  try {
    const res = await fetch("/api/crop-doctor");
    if (!res.ok) return;
    const data = await res.json();
    pill.hidden = false;
    if (data.configured) {
      pill.className = "tag";
      pill.textContent = L("AI Ready", "AI तैयार", "AI Ready");
    } else {
      pill.className = "tag w";
      pill.textContent = L("API key zaroori", "API कुंजी आवश्यक", "API key needed");
    }
  } catch (e) {
    // Offline or static-only server
  }
}

function resetCropDoctorState() {
  cdSelectedImage = null;
  cdActiveDiagId = null;
  cdCompareMode = false;
  cdCompareIds = [];
  samjhaoDiagId = null;
  $("#cdPreviewWrap").hidden = true;
  $("#cdPreviewImg").src = "";
  $("#cdErr").hidden = true;
  $("#cdResultBox").innerHTML = "";
  $("#cdCompareBox").innerHTML = "";
  $("#cdCompareHint").hidden = true;
}

function resizeImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read_error"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("decode_error"));
      img.onload = () => {
        const makeCanvasUrl = (maxDim, quality) => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          return { url: canvas.toDataURL("image/jpeg", quality), w, h };
        };
        const full = makeCanvasUrl(1280, 0.85);
        const thumb = makeCanvasUrl(420, 0.72);
        const sizeKb = Math.round((full.url.length * 3) / 4 / 1024);
        resolve({
          fullDataUrl: full.url,
          thumbDataUrl: thumb.url,
          width: full.w,
          height: full.h,
          sizeKb,
          name: file.name || "crop-photo.jpg"
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleCropImageFile(file) {
  const err = $("#cdErr");
  err.hidden = true;
  if (!file) return;

  const allowed = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
  if (!file.type.startsWith("image/") || (file.type && !allowed.includes(file.type.toLowerCase()) && !file.type.startsWith("image/"))) {
    err.hidden = false;
    err.textContent =
      S.uiLang === "en"
        ? "Please select a valid JPG, PNG, or WebP image file."
        : "Kripya sahi JPG, PNG ya WebP photo chuno.";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    err.hidden = false;
    err.textContent =
      S.uiLang === "en"
        ? "Image is larger than 10 MB. Please choose a smaller photo."
        : "Photo 10 MB se badi hai. Kripya chhoti photo chuno.";
    return;
  }

  try {
    cdSelectedImage = await resizeImageFile(file);
    $("#cdPreviewImg").src = cdSelectedImage.fullDataUrl;
    $("#cdImgMeta").textContent = `${cdSelectedImage.width}×${cdSelectedImage.height} · ${cdSelectedImage.sizeKb} KB`;
    $("#cdPreviewWrap").hidden = false;
  } catch (e) {
    err.hidden = false;
    err.textContent =
      S.uiLang === "en"
        ? "Could not read this image. Please try another JPG or PNG photo."
        : "Ye photo khul nahi payi. Kripya doosri JPG ya PNG photo chuno.";
  }
}

$("#cdCamBtn").onclick = () => $("#cdCamInput").click();
$("#cdGalBtn").onclick = $("#cdReplaceBtn").onclick = () => $("#cdGalInput").click();
$("#cdDropzone").onclick = () => $("#cdGalInput").click();
$("#cdDropzone").onkeydown = (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    $("#cdGalInput").click();
  }
};

$("#cdDropzone").ondragover = (e) => {
  e.preventDefault();
  $("#cdDropzone").classList.add("drag");
};
$("#cdDropzone").ondragleave = () => $("#cdDropzone").classList.remove("drag");
$("#cdDropzone").ondrop = (e) => {
  e.preventDefault();
  $("#cdDropzone").classList.remove("drag");
  const file = e.dataTransfer?.files?.[0];
  if (file) handleCropImageFile(file);
};

$("#cdCamInput").onchange = (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (file) handleCropImageFile(file);
};
$("#cdGalInput").onchange = (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (file) handleCropImageFile(file);
};

$("#cdRemoveBtn").onclick = () => {
  cdSelectedImage = null;
  $("#cdPreviewWrap").hidden = true;
  $("#cdPreviewImg").src = "";
  $("#cdErr").hidden = true;
};

$("#cdField").onchange = () => {
  const f = F();
  const fl = (f?.fields || []).find((x) => x.id === $("#cdField").value);
  if (fl && CROPS[fl.crop]) {
    $("#cdCrop").value = fl.crop;
  }
};

function cdErrorText(code, fallbackMsg) {
  if (code === "AI_NOT_CONFIGURED") {
    return L(
      "Server par AI Vision API key (GEMINI_API_KEY ya OPENAI_API_KEY) set nahi hai. .env.local mein key set karke dobara try karein.",
      "सर्वर पर AI विज़न API कुंजी (GEMINI_API_KEY या OPENAI_API_KEY) सेट नहीं है। .env.local में कुंजी जोड़कर पुनः प्रयास करें।",
      "AI vision API key (GEMINI_API_KEY or OPENAI_API_KEY) is not configured on the backend server. Set it in .env.local to run live analysis."
    );
  }
  if (code === "TIMEOUT") {
    return L(
      "AI jaanch mein samay zyada lag gaya (Request Timeout). Kripya dobara koshish karein ya photo thodi choti karein.",
      "AI जांच में अधिक समय लग गया (Request Timeout)। कृपया पुनः प्रयास करें या फ़ोटो का आकार छोटा रखें।",
      "AI analysis timed out. Please try again or retry with a slightly smaller image."
    );
  }
  if (code === "INSUFFICIENT_QUOTA") {
    return L(
      "AI account mein quota/credits khatam ho gaye hain. Kripya billing check karein ya muft Gemini API key (aistudio.google.com) ka upyog karein.",
      "AI खाते में कोटा/क्रेडिट समाप्त हो गए हैं। कृपया बिलिंग जांचें या निःशुल्क Gemini API कुंजी (aistudio.google.com) का उपयोग करें।",
      "AI service quota exceeded / no credits remaining. Please check your account billing or switch to free Google Gemini API."
    );
  }
  if (code === "RATE_LIMITED") {
    return L(
      "AI seva par request limit poori ho gayi hai. Kripya 1 minute baad dobara koshish karein.",
      "AI सेवा पर अनुरोध सीमा समाप्त हो गई है (Rate Limit)। कृपया 1 मिनट बाद पुनः प्रयास करें।",
      "AI service rate limit reached. Please wait a minute and try again."
    );
  }
  if (code === "SERVICE_BUSY") {
    return L(
      "AI seva par abhi traffic zyada hai. Kripya kuch second baad dobara koshish karein.",
      "AI सर्वर पर अभी अधिक लोड है। कृपया कुछ सेकंड बाद पुनः प्रयास करें।",
      "AI model is experiencing temporary high demand. Please try again in a few moments."
    );
  }
  if (code === "MODEL_NOT_FOUND") {
    return L(
      "Chuna gaya AI model uplabdh nahi hai. Kripya gemini-3.5-flash model ka istemal karein.",
      "चुना गया AI मॉडल उपलब्ध नहीं है या बदल दिया गया है। कृपया समर्थित मॉडल (gemini-3.5-flash) का उपयोग करें।",
      "The configured AI model is not available or has been retired. Please use gemini-3.5-flash."
    );
  }
  if (code === "EMPTY_RESPONSE") {
    return L(
      "AI se photo ka uttar nahi mil paya. Kripya thoda paas se saaf photo dobara khinchein.",
      "AI से फ़ोटो का उत्तर नहीं मिल पाया। कृपया पास से साफ़ फ़ोटो दोबारा खींचें।",
      "Could not get an analysis from the AI model. Please retake a clear photo."
    );
  }
  if (code === "OFFLINE") {
    return L(
      "Internet connection nahi hai. AI jaanch ke liye active internet connection zaroori hai.",
      "इंटरनेट कनेक्शन नहीं है। AI जांच के लिए सक्रिय इंटरनेट आवश्यक है।",
      "No internet connection. AI image analysis requires an active internet connection."
    );
  }
  if (code === "NETWORK_ERROR") {
    return L(
      "Backend server se sampark nahi ho paya ya network error aayi. Kripya dobara koshish karein.",
      "बैकएंड सर्वर से संपर्क नहीं हो पाया या नेटवर्क त्रुटि आई। कृपया पुनः प्रयास करें।",
      "Backend server unreachable or network error occurred. Please try again."
    );
  }
  return (
    fallbackMsg ||
    L(
      "Jaanch poori nahi ho payi. Kripya saaf photo ke sath dobara koshish karein.",
      "जांच पूरी नहीं हो पाई। कृपया साफ़ फ़ोटो के साथ पुनः प्रयास करें।",
      "Analysis failed. Please try again with a clear photo."
    )
  );
}

function saveDiagnosisToYaaddasht(farmer, diag) {
  const r = diag.result;
  const obs = (r.visibleSymptoms || []).slice(0, 3).join("; ") || r.summaryExplanation;
  const recs = [
    ...(r.recommendedActions?.immediatePrecautions || []),
    ...(r.recommendedActions?.safeManagement || [])
  ]
    .slice(0, 3)
    .join("; ");

  const memItem = {
    id: uid(),
    key: "diag-" + diag.id,
    diagId: diag.id,
    fid: diag.fid || "",
    field: diag.fieldName || L("Aam Fasal Photo", "सामान्य फ़सल फ़ोटो", "General Crop Photo"),
    task: `AI Crop Doctor · ${r.detectedProblem}`,
    cropName: r.cropName,
    date: diag.date,
    img: diag.thumbDataUrl,
    observations: obs,
    recommendations: recs,
    res: `${r.confidencePercent}% (${r.confidenceLevel})`
  };
  farmer.mem.unshift(memItem);
  diag.memId = memItem.id;
}

$("#cdAnalyzeBtn").onclick = async () => {
  const f = F();
  const err = $("#cdErr");
  err.hidden = true;

  if (!cdSelectedImage) {
    err.hidden = false;
    err.textContent =
      S.uiLang === "hi"
        ? "कृपया पहले फसल की फ़ोटो खींचें या अपलोड करें।"
        : S.uiLang === "en"
        ? "Please capture or upload a crop photograph first."
        : "Kripya pehle fasal ki photo khinchein ya upload karein.";
    return;
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    err.hidden = false;
    err.textContent = cdErrorText("OFFLINE");
    return;
  }

  const fieldId = $("#cdField").value;
  const fieldObj = (f.fields || []).find((x) => x.id === fieldId) || null;
  const cropChoice = $("#cdCrop").value;
  const cropHint = cropChoice !== "auto" ? cropChoice : fieldObj?.crop || "auto";
  const w = getForecast(f).days[0];
  const weatherSummary = `Temp ${w.temp}°C, Rain ${w.rain}% (${w.rainMm} mm), Wind ${w.wind} m/s`;

  $("#cdAnalyzeBtn").disabled = true;
  $("#cdLoading").hidden = false;

  try {
    const res = await fetch("/api/crop-doctor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        imageDataUrl: cdSelectedImage.fullDataUrl,
        uiLang: S.uiLang,
        cropHint,
        fieldName: fieldObj ? `${fieldObj.name} (${fieldObj.crop})` : "",
        notes: $("#cdNotes").value.trim(),
        weatherSummary
      })
    });

    const data = await res.json().catch(() => null);
    if (!res.ok || !data || !data.result) {
      err.hidden = false;
      err.textContent = cdErrorText(data?.error, data?.message);
      return;
    }

    const diag = {
      id: uid(),
      date: localDateKey(),
      createdAt: new Date().toISOString(),
      fid: fieldObj?.id || "",
      fieldName: fieldObj?.name || "",
      notes: $("#cdNotes").value.trim(),
      thumbDataUrl: cdSelectedImage.thumbDataUrl,
      model: data.model || "gemini-vision",
      result: data.result,
      chat: []
    };

    if (!Array.isArray(f.diagnoses)) f.diagnoses = [];
    f.diagnoses.unshift(diag);
    // Keep at most 20 diagnoses with thumbnails to respect localStorage quota
    if (f.diagnoses.length > 20) f.diagnoses = f.diagnoses.slice(0, 20);
    saveDiagnosisToYaaddasht(f, diag);

    cdActiveDiagId = diag.id;
    samjhaoDiagId = diag.id;
    save();

    renderCropDoctorResult();
    renderCropDoctorHistory();
    renderMem();
    renderQ();
    renderProfile();
    showToast(S.uiLang === "en" ? "Analysis complete & saved!" : "Jaanch poori aur Yaaddasht mein save ho gayi!");
    $("#cdResultBox").scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) {
    err.hidden = false;
    err.textContent = cdErrorText("NETWORK_ERROR");
  } finally {
    $("#cdAnalyzeBtn").disabled = false;
    $("#cdLoading").hidden = true;
  }
};

function severityBadge(sev) {
  const map = {
    low: { cls: "", lbl: S.uiLang === "en" ? "Low severity" : S.uiLang === "hi" ? "हल्का असर" : "Halka asar" },
    moderate: { cls: "w", lbl: S.uiLang === "en" ? "Moderate" : S.uiLang === "hi" ? "मध्यम" : "Madhyam" },
    severe: { cls: "b", lbl: S.uiLang === "en" ? "Severe" : S.uiLang === "hi" ? "गंभीर" : "Gambhir" },
    none: { cls: "", lbl: S.uiLang === "en" ? "Healthy" : S.uiLang === "hi" ? "स्वस्थ" : "Swasth" },
    unknown: { cls: "w", lbl: S.uiLang === "en" ? "Uncertain" : S.uiLang === "hi" ? "अनिश्चित" : "Anishchit" }
  };
  return map[sev] || map.unknown;
}

function renderListItems(arr) {
  if (!arr || !arr.length) return "";
  return `<ul class="cd-ul">${arr.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
}

function buildReportText(diag) {
  const f = F();
  const r = diag.result;
  const lines = [
    "=== KISANMITRA AI CROP DOCTOR REPORT ===",
    `Date: ${formatDate(diag.date, "long")}`,
    `Farmer: ${f.name} (${f.village}${f.district ? ", " + f.district : ""})`,
    `Field: ${diag.fieldName || "-"}`,
    "",
    `Crop: ${r.cropName}`,
    `Possible Problem: ${r.detectedProblem}${r.scientificName ? ` (${r.scientificName})` : ""}`,
    `Confidence: ${r.confidencePercent}% (${r.confidenceLevel.toUpperCase()})`,
    `Severity: ${r.severity}`,
    "",
    "Summary:",
    r.summaryExplanation,
    "",
    "Visible Symptoms:",
    ...(r.visibleSymptoms || []).map((x) => `- ${x}`),
    "",
    "Possible Causes:",
    ...(r.possibleCauses || []).map((x) => `- ${x}`),
    "",
    "Recommended Actions:",
    ...(r.recommendedActions?.immediatePrecautions || []).map((x) => `- [Immediate] ${x}`),
    ...(r.recommendedActions?.safeManagement || []).map((x) => `- [Management] ${x}`),
    ...(r.recommendedActions?.prevention || []).map((x) => `- [Prevention] ${x}`),
    "",
    "Treatment Guidance & Safety:",
    r.treatmentInfo?.approach || "",
    ...(r.treatmentInfo?.verifiedGuidance || []).map((x) => `- ${x}`),
    ...(r.treatmentInfo?.safetyPrecautions || []).map((x) => `- [Safety] ${x}`),
    r.treatmentInfo?.labelComplianceNote || "",
    "",
    "Disclaimer: AI screening is advisory only, not a confirmed lab diagnosis. Contact Kisan Call Centre (1800-180-1551) or your local KVK before chemical treatment."
  ];
  return lines.filter((x) => x !== undefined).join("\n");
}

function renderCropDoctorResult() {
  const f = F();
  const box = $("#cdResultBox");
  const diag = (f.diagnoses || []).find((d) => d.id === cdActiveDiagId);
  if (!diag) {
    box.innerHTML = "";
    return;
  }

  const r = diag.result;
  const confCls = r.confidenceLevel === "high" ? "" : r.confidenceLevel === "medium" ? "w" : "b";
  const sev = severityBadge(r.severity);

  let confBannerTitle;
  let confBannerDesc;
  if (r.confidenceLevel === "high") {
    confBannerTitle = L("High Bharosa (AI Anuman)", "उच्च भरोसा (AI अनुमान)", "High Confidence (AI Screening)");
    confBannerDesc = L(
      "Lakshan saaf dikh rahe hain, phir bhi ye AI anuman hai — kisi bhi rasayanik dawa ke chhidkav se pehle krishi visheshagya se pushti zaroor karein.",
      "लक्षण साफ़ दिखाई दे रहे हैं। फिर भी यह AI अनुमान है — किसी भी रासायनिक छिड़काव से पहले कृषि विशेषज्ञ से पुष्टि करें।",
      "Visual symptoms are clearly observable. However, this remains an AI screening—always confirm with an agricultural expert before chemical spraying."
    );
  } else if (r.confidenceLevel === "medium") {
    confBannerTitle = L("Madhyam Bharosa — Confirmation Zaroori", "मध्यम भरोसा — अतिरिक्त पुष्टि ज़रूरी", "Medium Confidence — Confirmation Needed");
    confBannerDesc =
      r.clarificationNeeded ||
      L(
        "Ek se zyada bimariyan ya poshak tatva ki kami milte-julte lakshan dikha sakti hain. Pakki pehchan ke liye paas se photo lein ya patte ke pichhle hisse ki photo upload karein.",
        "एक से अधिक बीमारियां या पोषक तत्वों की कमी मिलते-जुलते लक्षण दिखा सकती हैं। पक्की पहचान के लिए पास से फ़ोटो लें या पत्ते के पीछे की फ़ोटो भेजें।",
        "Multiple diseases or nutrient deficiencies can exhibit similar symptoms. Please provide a closer photo or leaf underside for confirmation."
      );
  } else {
    confBannerTitle = L("Kam Bharosa — Saaf Photo Zaroori", "कम भरोसा — साफ़ फ़ोटो आवश्यक", "Low Confidence — Clearer Photo Needed");
    confBannerDesc =
      r.clarificationNeeded ||
      L(
        "AI is photo se fasal ki samasya ki pakki pehchan nahi kar pa raha. Kripya din ki roshni mein kareeb se nayi photo khinchein.",
        "AI इस फ़ोटो से फ़सल की समस्या की सटीक पहचान नहीं कर पा रहा है। कृपया दिन की रोशनी में पास से साफ़ फ़ोटो खींचें।",
        "The AI cannot reliably identify the crop health issue from this photo. Please retake a sharper close-up photograph in natural daylight."
      );
  }

  const chatList = (diag.chat || [])
    .map((m) => `<div class="cd-msg ${m.role === "user" ? "user" : "ai"}">${esc(m.text)}</div>`)
    .join("");

  const defaultSuggestions =
    S.uiLang === "hi"
      ? ["क्या यह बीमारी आसपास के पौधों में फैलेगी?", "क्या इस समय सिंचाई करना सुरक्षित है?", "KVK विशेषज्ञ से कब संपर्क करें?"]
      : S.uiLang === "en"
      ? ["Will this spread to nearby plants?", "Is irrigation safe right now?", "When should I consult KVK?"]
      : ["Kya ye aas-paas ke paudhon mein failega?", "Kya abhi sinchai karna theek hai?", "KVK visheshagya se kab milun?"];

  const suggestions = (r.followUpSuggestions && r.followUpSuggestions.length ? r.followUpSuggestions : defaultSuggestions)
    .map((q) => `<button type="button" class="chip cd-qchip" data-q="${esc(q)}">${esc(q)}</button>`)
    .join("");

  box.innerHTML = `
    <div class="card">
      <div class="dec ${confCls}">
        <div class="row sp">
          <b>${esc(confBannerTitle)}</b>
          <span class="tag ${confCls}">${r.confidencePercent}%</span>
        </div>
        <div class="why">${esc(confBannerDesc)}</div>
        <div class="conf"><i style="width:${r.confidencePercent}%"></i></div>
      </div>

      ${
        r.confidenceLevel === "low"
          ? `<button type="button" class="btn o" id="cdRetakeLow" style="margin-top:10px">${esc(
              L("📷 Saaf photo dobara khinchein", "📷 साफ़ फ़ोटो दोबारा खींचें", "📷 Retake Clear Photograph")
            )}</button>`
          : ""
      }

      ${
        r.possibleMatches && r.possibleMatches.length
          ? `<div class="cd-sec">
              <h4>${esc(L("Sambhavit Milan (Possible Matches)", "संभावित मिलान (अन्य संभावनाएं)", "Possible Matches"))}</h4>
              ${r.possibleMatches
                .map((m) => `<div class="cd-match"><b>${esc(m.name)}</b><div class="sub">${esc(m.reason)}</div></div>`)
                .join("")}
            </div>`
          : ""
      }

      <div class="cd-sec">
        <div class="row sp" style="margin-bottom:6px">
          <h4 style="margin:0">${esc(L("A. Fasal ki Jankari", "A. फ़सल की जानकारी", "A. Crop Information"))}</h4>
          <span class="tag ${sev.cls}">${esc(sev.lbl)}</span>
        </div>
        <div class="kv">
          <span>${esc(T("lblCrop"))}</span><b>${esc(r.cropName)}</b>
          <span>${esc(L("Sambhavit samasya", "संभावित समस्या", "Possible issue"))}</span><b>${esc(r.detectedProblem)}</b>
          ${r.scientificName ? `<span>${esc(L("Vaigyanik naam", "वैज्ञानिक नाम", "Scientific name"))}</span><b><i>${esc(r.scientificName)}</i></b>` : ""}
          <span>${esc(L("Prabhavit khet", "प्रभावित खेत", "Affected field"))}</span><b>${esc(diag.fieldName || "-")}</b>
          <span>${esc(L("Bharosa", "भरोसा स्तर", "Confidence"))}</span><b>${r.confidencePercent}% (${esc(r.confidenceLevel)})</b>
        </div>
      </div>

      <div class="cd-sec">
        <h4>${esc(L("B. Bimari aur Lakshan ki Jankari", "B. बीमारी व लक्षण की जानकारी", "B. Disease & Symptom Details"))}</h4>
        <p style="margin:0 0 8px;font-size:14px">${esc(r.summaryExplanation)}</p>
        ${r.visibleSymptoms?.length ? `<div class="sub"><b>${esc(L("Dikhne wale lakshan", "दिखने वाले लक्षण", "Visible symptoms"))}:</b></div>${renderListItems(r.visibleSymptoms)}` : ""}
        ${r.possibleCauses?.length ? `<div class="sub"><b>${esc(L("Sambhavit kaaran", "संभावित कारण", "Possible causes"))}:</b></div>${renderListItems(r.possibleCauses)}` : ""}
        ${r.contributingConditions?.length ? `<div class="sub"><b>${esc(L("Badhane wali paristhitiyan", "अनुकूल परिस्थितियां (बढ़ाने वाले कारण)", "Contributing conditions"))}:</b></div>${renderListItems(r.contributingConditions)}` : ""}
      </div>

      <div class="cd-sec">
        <h4>${esc(L("C. Zaroori Kadam (Actions)", "C. ज़रूरी कदम व बचाव (अनुशंसाएँ)", "C. Recommended Actions"))}</h4>
        ${r.recommendedActions?.immediatePrecautions?.length ? `<div class="sub"><b>${esc(L("Turant savdhani", "तत्काल सावधानियां", "Immediate precautions"))}:</b></div>${renderListItems(r.recommendedActions.immediatePrecautions)}` : ""}
        ${r.recommendedActions?.safeManagement?.length ? `<div class="sub"><b>${esc(L("Surakshit dekhbhal", "सुरक्षित फ़सल प्रबंधन", "Safe crop management"))}:</b></div>${renderListItems(r.recommendedActions.safeManagement)}` : ""}
        ${r.recommendedActions?.prevention?.length ? `<div class="sub"><b>${esc(L("Bachav ke upay", "भविष्य से बचाव के उपाय", "Prevention methods"))}:</b></div>${renderListItems(r.recommendedActions.prevention)}` : ""}
        ${r.recommendedActions?.whenToContactExpert ? `<div class="hint" style="margin-top:6px;margin-bottom:0"><b>${esc(L("Krishi visheshagya se kab milein", "कृषि विशेषज्ञ से कब संपर्क करें", "When to contact an expert"))}:</b> ${esc(r.recommendedActions.whenToContactExpert)}</div>` : ""}
      </div>

      <div class="cd-sec">
        <h4>${esc(L("D. Surakshit Upchar Jankari", "D. सत्यापित उपचार व प्रबंधन", "D. Verified Treatment Guidance"))}</h4>
        ${r.treatmentInfo?.approach ? `<p style="margin:0 0 6px;font-size:13.5px">${esc(r.treatmentInfo.approach)}</p>` : ""}
        ${renderListItems(r.treatmentInfo?.verifiedGuidance)}
        <div class="cd-safety">
          <b>${esc(L("⚠️ Suraksha aur Label Niyam (CIBRC)", "⚠️ सुरक्षा व लेबल नियम (CIBRC)", "⚠️ Safety & Label Compliance (CIBRC)"))}:</b>
          ${renderListItems(r.treatmentInfo?.safetyPrecautions)}
          <div>${esc(r.treatmentInfo?.labelComplianceNote || L(
            "Bina jaanch kisi bhi rasayanik dawa ya galat dose ka spray na karein. Hamesha CIBRC-registered label aur apne KVK krishi visheshagya ki salah se hi dawa dalein.",
            "बिना पुष्टि किसी भी रासायनिक दवा या मनमानी मात्रा का छिड़काव न करें। हमेशा CIBRC-पंजीकृत उत्पाद लेबल का पालन करें और सही मात्रा के लिए स्थानीय KVK से सलाह लें।",
            "Never spray unverified chemicals or arbitrary doses. Always follow CIBRC-registered product labels and consult local KVK experts for precise guidance."
          ))}</div>
        </div>
      </div>

      <div class="cd-actions">
        <button type="button" class="btn" id="cdExplainBtn">${esc(L("🔊 Mujhe samjhao", "🔊 मुझे समझाओ", "🔊 Mujhe samjhao (Voice)"))}</button>
        <button type="button" class="btn o" id="cdRetakeBtn">📷 ${esc(L("Nayi photo", "नई फ़ोटो लें", "Retake photo"))}</button>
        <button type="button" class="btn o" id="cdDownloadBtn">⬇ ${esc(L("Report download", "रिपोर्ट डाउनलोड", "Download report"))}</button>
        <button type="button" class="btn o" id="cdShareBtn">📤 ${esc(L("Share karein", "शेयर करें", "Share report"))}</button>
      </div>

      <div class="cd-sec">
        <div class="row sp">
          <span class="tag">✓ ${esc(L("Yaaddasht mein save", "याददाश्त में सुरक्षित", "Saved in Memory"))}</span>
          <button type="button" class="x ok" id="cdViewMemBtn">${esc(L("Yaaddasht dekho →", "याददाश्त खोलें →", "Open Memory →"))}</button>
        </div>
      </div>

      <div class="cd-sec">
        <h4>${esc(L("📞 Krishi Visheshagya Salah", "📞 कृषि विशेषज्ञ से सलाह", "📞 Agricultural Expert Consultation"))}</h4>
        <div class="sub" style="margin-bottom:8px">${esc(
          L(
            "Pakki pushti aur sahi dawa ki matra ke liye toll-free Kisan Call Centre (1800-180-1551) ya apne nazdeeki KVK se baat karein.",
            "पक्की पुष्टि और सही रासायनिक उपचार के लिए भारत सरकार के टोल-फ्री किसान कॉल सेंटर (1800-180-1551) या अपने जिले के KVK से संपर्क करें।",
            "For confirmed diagnosis and approved chemical dosage, call India toll-free Kisan Call Centre (1800-180-1551) or consult your local Krishi Vigyan Kendra (KVK)."
          )
        )}</div>
        <div class="grid2">
          <a class="btn o" href="tel:18001801551" style="text-align:center;text-decoration:none;display:grid;place-items:center">📞 1800-180-1551</a>
          <button type="button" class="btn o" id="cdCopyExpertBtn">📋 ${esc(L("KVK summary copy", "KVK सारांश कॉपी करें", "Copy for KVK"))}</button>
        </div>
      </div>

      <div class="cd-sec" id="cdChatBox">
        <h4>${esc(L("💬 AI se aage ke sawal poochein", "💬 AI से आगे के सवाल पूछें", "💬 Ask AI Follow-up Questions"))}</h4>
        <div class="chips" style="margin-top:6px">${suggestions}</div>
        <div class="cd-chat-log" id="cdChatLog">${chatList}</div>
        <form id="cdChatForm" class="inline-edit" style="margin-top:6px">
          <input id="cdChatInput" placeholder="${esc(L("Apna sawal likho (jaise: kya neem oil kaam karega?)...", "अपना सवाल यहाँ लिखें (जैसे: क्या नीम का तेल काम करेगा?)...", "Ask a question (e.g., will neem oil help?)..."))}" maxlength="400">
          <button type="submit" class="btn" style="width:auto" id="cdChatSend" ${cdChatBusy ? "disabled" : ""}>${cdChatBusy ? "..." : esc(L("Poochein", "पूछें", "Ask"))}</button>
        </form>
        <div class="err" id="cdChatErr" style="margin-top:6px" hidden></div>
      </div>
    </div>`;

  const retakeAction = () => {
    $("#cdUploadCard").scrollIntoView({ behavior: "smooth", block: "start" });
    $("#cdCamInput").click();
  };
  const r1 = $("#cdRetakeLow");
  if (r1) r1.onclick = retakeAction;
  $("#cdRetakeBtn").onclick = retakeAction;

  $("#cdExplainBtn").onclick = () => {
    samjhaoDiagId = diag.id;
    const qs = qsFor();
    const idx = qs.findIndex((item) => item.isDiag);
    qi = idx >= 0 ? idx : 0;
    show(3);
    renderQ();
    speakCurrentText(true);
  };

  $("#cdViewMemBtn").onclick = () => {
    show(2);
    renderMem();
  };

  $("#cdDownloadBtn").onclick = () => {
    const txt = buildReportText(diag);
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `kisanmitra-crop-report-${diag.date}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(L("Report download ho gayi!", "रिपोर्ट डाउनलोड हो गई!", "Report downloaded!"));
  };

  const shareOrCopy = async (txt) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: `KisanMitra: ${r.detectedProblem}`, text: txt });
        return;
      } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(txt);
      showToast(L("Report copy ho gayi!", "रिपोर्ट क्लिपबोर्ड पर कॉपी हो गई!", "Report copied to clipboard!"));
    } catch (e) {
      showToast(L("Report save karne ke liye Download dabao.", "रिपोर्ट सुरक्षित करने के लिए डाउनलोड दबाएँ।", "Use Download report to save."));
    }
  };

  $("#cdShareBtn").onclick = () => shareOrCopy(buildReportText(diag));
  $("#cdCopyExpertBtn").onclick = () => shareOrCopy(buildReportText(diag));

  $("#cdChatBox").onclick = (e) => {
    const chip = e.target.closest(".cd-qchip");
    if (chip) {
      $("#cdChatInput").value = chip.dataset.q;
      $("#cdChatForm").dispatchEvent(new Event("submit", { cancelable: true }));
    }
  };

  $("#cdChatForm").onsubmit = async (e) => {
    e.preventDefault();
    if (cdChatBusy) return;
    const qText = $("#cdChatInput").value.trim();
    const chatErr = $("#cdChatErr");
    chatErr.hidden = true;
    if (!qText) return;

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      chatErr.hidden = false;
      chatErr.textContent = cdErrorText("OFFLINE");
      return;
    }

    cdChatBusy = true;
    if (!Array.isArray(diag.chat)) diag.chat = [];
    diag.chat.push({ role: "user", text: qText });
    $("#cdChatInput").value = "";
    renderCropDoctorResult();

    try {
      const res = await fetch("/api/crop-doctor-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: qText,
          diagnosis: diag.result,
          history: diag.chat.slice(0, -1),
          uiLang: S.uiLang
        })
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.answer) {
        diag.chat.pop();
        renderCropDoctorResult();
        const errBox = $("#cdChatErr");
        if (errBox) {
          errBox.hidden = false;
          errBox.textContent = cdErrorText(data?.error, data?.message);
        }
        return;
      }
      diag.chat.push({ role: "assistant", text: data.answer });
      save();
      renderCropDoctorResult();
      const log = $("#cdChatLog");
      if (log) log.scrollTop = log.scrollHeight;
    } catch (err) {
      diag.chat.pop();
      renderCropDoctorResult();
      const errBox = $("#cdChatErr");
      if (errBox) {
        errBox.hidden = false;
        errBox.textContent = cdErrorText("NETWORK_ERROR");
      }
    } finally {
      cdChatBusy = false;
      const btn = $("#cdChatSend");
      if (btn) {
        btn.disabled = false;
        btn.textContent = L("Poochein", "पूछें", "Ask");
      }
    }
  };
}

function renderCropDoctorCompare() {
  const f = F();
  const box = $("#cdCompareBox");
  $("#cdCompareHint").hidden = !cdCompareMode;
  if (!cdCompareMode || cdCompareIds.length < 2) {
    box.innerHTML = "";
    return;
  }
  const [a, b] = cdCompareIds.map((id) => (f.diagnoses || []).find((d) => d.id === id)).filter(Boolean);
  if (!a || !b) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = `
    <div class="card">
      <div class="row sp" style="margin-bottom:10px">
        <h3>${esc(L("⚖️ Do Jaanch ki Tulna", "⚖️ दो जांचों की तुलना", "⚖️ Diagnosis Comparison"))}</h3>
        <button type="button" class="x" id="cdClearCmp">${esc(L("Band karo", "तुलना बंद करें", "Clear"))}</button>
      </div>
      <div class="cd-cmp-grid">
        ${[a, b]
          .map(
            (d) => `<div class="cd-cmp-col">
              <img src="${esc(d.thumbDataUrl)}" alt="${esc(d.result.cropName)}">
              <b>${esc(formatDate(d.date))}</b>
              <div class="sub">${esc(d.fieldName || "-")}</div>
              <div style="margin-top:4px"><b>${esc(d.result.cropName)}</b></div>
              <div>${esc(d.result.detectedProblem)}</div>
              <div class="sub" style="margin-top:4px">${d.result.confidencePercent}% · ${esc(severityBadge(d.result.severity).lbl)}</div>
            </div>`
          )
          .join("")}
      </div>
    </div>`;
  $("#cdClearCmp").onclick = () => {
    cdCompareMode = false;
    cdCompareIds = [];
    renderCropDoctorHistory();
  };
}

function renderCropDoctorHistory() {
  const f = F();
  const diags = f.diagnoses || [];

  const prevFilter = $("#cdHistFilter").value || "all";
  $("#cdHistFilter").innerHTML =
    `<option value="all">${esc(T("allFields"))}</option>` +
    (f.fields || []).map((x) => `<option value="${esc(x.id)}">${esc(x.name)}</option>`).join("");
  $("#cdHistFilter").value = (f.fields || []).some((x) => x.id === prevFilter) ? prevFilter : "all";

  const cmpBtn = $("#cdCompareToggle");
  cmpBtn.hidden = diags.length < 2;
  cmpBtn.classList.toggle("on", cdCompareMode);

  const filterId = $("#cdHistFilter").value;
  const filtered = diags.filter((d) => filterId === "all" || d.fid === filterId);

  renderCropDoctorCompare();

  $("#cdHistoryList").innerHTML = filtered.length
    ? filtered
        .map((d) => {
          const r = d.result;
          const cls = r.confidenceLevel === "high" ? "" : r.confidenceLevel === "medium" ? "w" : "b";
          const selectedForCmp = cdCompareIds.includes(d.id);
          return `<div class="card">
            <div class="cd-hist-item">
              ${d.thumbDataUrl ? `<img class="cd-thumb" src="${esc(d.thumbDataUrl)}" alt="${esc(r.cropName)}">` : ""}
              <div style="flex:1;min-width:0">
                <div class="row sp">
                  <b class="truncate">${esc(r.detectedProblem)}</b>
                  <span class="tag ${cls}">${r.confidencePercent}%</span>
                </div>
                <div class="sub">${esc(r.cropName)}${d.fieldName ? " · " + esc(d.fieldName) : ""} · ${esc(formatDate(d.date))}</div>
                <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">
                  <button type="button" class="chip ${cdActiveDiagId === d.id ? "on" : ""}" data-view-diag="${esc(d.id)}">${esc(L("Dekho", "देखें", "View"))}</button>
                  ${
                    cdCompareMode
                      ? `<button type="button" class="chip ${selectedForCmp ? "on" : ""}" data-cmp-diag="${esc(d.id)}">${selectedForCmp ? esc(L("✓ Chuna gaya", "✓ चुना गया", "✓ Selected")) : esc(L("Chuno", "चुनें", "Select"))}</button>`
                      : ""
                  }
                  <button type="button" class="x" data-del-diag="${esc(d.id)}">${esc(L("Hatao", "हटाएँ", "Delete"))}</button>
                </div>
              </div>
            </div>
          </div>`;
        })
        .join("")
    : `<div class="card sub">${esc(
        L(
          "Abhi koi photo jaanch nahi hui. Upar se fasal ki photo upload karein.",
          "अभी तक कोई फ़ोटो जांच नहीं हुई है। ऊपर से फ़सल की फ़ोटो खींचें या अपलोड करें।",
          "No crop diagnoses yet. Capture or upload a photo above."
        )
      )}</div>`;
}

$("#cdCompareToggle").onclick = () => {
  cdCompareMode = !cdCompareMode;
  cdCompareIds = [];
  renderCropDoctorHistory();
};

$("#cdHistFilter").onchange = () => renderCropDoctorHistory();

$("#cdHistoryList").onclick = (e) => {
  const f = F();
  const viewBtn = e.target.closest("[data-view-diag]");
  if (viewBtn) {
    cdActiveDiagId = viewBtn.dataset.viewDiag;
    renderCropDoctorResult();
    renderCropDoctorHistory();
    $("#cdResultBox").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const cmpBtn = e.target.closest("[data-cmp-diag]");
  if (cmpBtn) {
    const id = cmpBtn.dataset.cmpDiag;
    if (cdCompareIds.includes(id)) {
      cdCompareIds = cdCompareIds.filter((x) => x !== id);
    } else {
      if (cdCompareIds.length >= 2) cdCompareIds.shift();
      cdCompareIds.push(id);
    }
    renderCropDoctorHistory();
    return;
  }

  const delBtn = e.target.closest("[data-del-diag]");
  if (delBtn) {
    const id = delBtn.dataset.delDiag;
    f.diagnoses = (f.diagnoses || []).filter((d) => d.id !== id);
    f.mem = (f.mem || []).filter((m) => m.diagId !== id);
    cdCompareIds = cdCompareIds.filter((x) => x !== id);
    if (cdActiveDiagId === id) cdActiveDiagId = f.diagnoses[0]?.id || null;
    if (samjhaoDiagId === id) samjhaoDiagId = null;
    save();
    renderCropDoctorResult();
    renderCropDoctorHistory();
    renderMem();
    renderQ();
    renderProfile();
  }
};

function renderCropDoctor() {
  const f = F();
  if (!f) return;
  checkCropDoctorApiStatus();
  const prevField = $("#cdField").value;
  $("#cdField").innerHTML =
    `<option value="">${esc(L("Koi khaas khet nahi / Samanya", "सामान्य / कोई विशेष खेत नहीं", "General / No specific field"))}</option>` +
    (f.fields || []).map((x) => `<option value="${esc(x.id)}">${esc(x.name)} (${esc(cropLabel(x.crop))})</option>`).join("");
  if ((f.fields || []).some((x) => x.id === prevField)) $("#cdField").value = prevField;

  if (cdActiveDiagId && !(f.diagnoses || []).some((d) => d.id === cdActiveDiagId)) {
    cdActiveDiagId = null;
  }
  renderCropDoctorResult();
  renderCropDoctorHistory();
}

/* ---------- Global Controls & Init ---------- */
$("#themeBtn").onclick = $("#gateThemeBtn").onclick = cycleTheme;
$("#langBtn").onclick = $("#gateLangBtn").onclick = cycleLang;

if ("speechSynthesis" in window && speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = () => {};
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

applyTheme();
applyI18n();
if (F()) enter();
else renderGate();
