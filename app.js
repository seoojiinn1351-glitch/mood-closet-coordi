// Teachable Machine 모델 URL (끝에 / 포함)
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/Cd9Ct5MTX/";

const CATEGORIES = ["상의", "하의", "아우터", "신발"];
const CLOSET_KEY = "my_mood_closet_v1";
const DRAFT_COORDI_KEY = "my_mood_draft_coordi_v1";
const SAVED_COORDI_KEY = "my_mood_saved_coordis_v1";

let model = null;
let uploadedImageData = "";
let closet = loadJson(CLOSET_KEY, []);
let draftCoordi = loadJson(DRAFT_COORDI_KEY, { 상의: null, 하의: null, 아우터: null, 신발: null });
let savedCoordis = loadJson(SAVED_COORDI_KEY, []);

const navClosetCount = document.getElementById("navClosetCount");
const navSavedCount = document.getElementById("navSavedCount");

const addClothForm = document.getElementById("addClothForm");
const imageInput = document.getElementById("imageInput");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const previewImage = document.getElementById("previewImage");
const categoryInput = document.getElementById("categoryInput");
const priceInput = document.getElementById("priceInput");
const nameInput = document.getElementById("nameInput");
const linkInput = document.getElementById("linkInput");
const addBtn = document.getElementById("addBtn");
const statusText = document.getElementById("statusText");

const coordiBoard = document.getElementById("coordiBoard");
const moodHarmonyBox = document.getElementById("moodHarmonyBox");
const selectedCount = document.getElementById("selectedCount");
const totalPrice = document.getElementById("totalPrice");
const resetCoordiBtn = document.getElementById("resetCoordiBtn");
const saveCoordiBtn = document.getElementById("saveCoordiBtn");
const saveCoordiMsg = document.getElementById("saveCoordiMsg");

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function updateNavCounts() {
  navClosetCount.textContent = closet.length;
  navSavedCount.textContent = savedCoordis.length;
}

imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    uploadedImageData = e.target.result;
    previewImage.src = uploadedImageData;
    previewImage.classList.remove("hidden");
    uploadPlaceholder.classList.add("hidden");
  };
  reader.readAsDataURL(file);
});

async function predictMoodFromImage(imgElement) {
  if (!MODEL_URL) return { mood: "미분석", percent: 0 };

  if (!model) {
    statusText.textContent = "AI 모델을 불러오는 중입니다...";
    model = await tmImage.load(`${MODEL_URL}model.json`, `${MODEL_URL}metadata.json`);
  }

  statusText.textContent = "옷의 무드를 분석 중입니다...";
  const predictions = await model.predict(imgElement);
  predictions.sort((a, b) => b.probability - a.probability);

  const top = predictions[0];
  return {
    mood: top.className,
    percent: Math.round(top.probability * 100),
  };
}

addClothForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!uploadedImageData) {
    statusText.textContent = "먼저 옷 사진을 선택해 주세요.";
    return;
  }

  addBtn.disabled = true;
  let aiResult = { mood: "미분석", percent: 0 };

  try {
    aiResult = await predictMoodFromImage(previewImage);
  } catch (err) {
    console.error("AI 분석 오류:", err);
  }

  const newItem = {
    id: "item_" + Date.now(),
    category: categoryInput.value,
    name: nameInput.value.trim(),
    price: Number(priceInput.value) || 0,
    link: linkInput.value.trim(),
    image: uploadedImageData,
    mood: aiResult.mood,
    percent: aiResult.percent,
  };

  closet.unshift(newItem);
  localStorage.setItem(CLOSET_KEY, JSON.stringify(closet));

  if (!draftCoordi[newItem.category]) {
    draftCoordi[newItem.category] = newItem.id;
    localStorage.setItem(DRAFT_COORDI_KEY, JSON.stringify(draftCoordi));
  }

  addClothForm.reset();
  uploadedImageData = "";
  previewImage.src = "";
  previewImage.classList.add("hidden");
  uploadPlaceholder.classList.remove("hidden");
  addBtn.disabled = false;

  statusText.textContent =
    aiResult.mood !== "미분석"
      ? `'${newItem.name}' 등록 완료! (AI 무드: ${aiResult.mood} ${aiResult.percent}%)`
      : `'${newItem.name}' 등록 완료! 내 옷장 페이지에서 다른 옷도 골라보세요.`;

  updateNavCounts();
  renderCoordiBoard();
});

function getHarmonyText(chosenItems) {
  const moodItems = chosenItems.filter((i) => i.mood && i.mood !== "미분석");
  if (chosenItems.length < 2) {
    return "코디 보드에 옷을 2개 이상 올리면 AI 무드 조화도를 분석해 드려요.";
  }
  if (moodItems.length < 2) {
    return "현재 조합이 구성되었습니다! (MODEL_URL 연결 시 무드 조화도 자동 분석)";
  }
  const uniqueMoods = [...new Set(moodItems.map((i) => i.mood))];
  if (uniqueMoods.length === 1) {
    return `완벽한 톤앤매너! 모두 '${uniqueMoods[0]}' 무드로 통일된 코디예요.`;
  }
  return `믹스매치 조합! (${uniqueMoods.join(" + ")}) 스타일이 섞여 있어요.`;
}

function getSelectedCoordiItems() {
  return CATEGORIES.map((cat) => closet.find((c) => c.id === draftCoordi[cat])).filter(Boolean);
}

function renderCoordiBoard() {
  updateNavCounts();
  const chosenItems = [];

  coordiBoard.innerHTML = CATEGORIES.map((cat) => {
    const item = closet.find((c) => c.id === draftCoordi[cat]);
    if (!item) {
      return `
        <div class="slot-card">
          <div class="slot-title">${cat}</div>
          <div class="slot-price">선택 안 됨</div>
        </div>
      `;
    }

    chosenItems.push(item);
    return `
      <div class="slot-card filled">
        <div class="slot-title">${cat}</div>
        <img class="slot-img" src="${item.image}" alt="${item.name}" />
        <div class="slot-name">${item.name}</div>
        <div class="slot-price">${Number(item.price).toLocaleString()}원</div>
        <button type="button" class="slot-remove-btn" data-cat="${cat}">빼기</button>
      </div>
    `;
  }).join("");

  moodHarmonyBox.textContent = getHarmonyText(chosenItems);

  const sum = chosenItems.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
  selectedCount.textContent = chosenItems.length;
  totalPrice.textContent = `${sum.toLocaleString()}원`;
}

coordiBoard.addEventListener("click", (e) => {
  const btn = e.target.closest(".slot-remove-btn");
  if (!btn) return;
  const cat = btn.dataset.cat;
  draftCoordi[cat] = null;
  localStorage.setItem(DRAFT_COORDI_KEY, JSON.stringify(draftCoordi));
  renderCoordiBoard();
});

resetCoordiBtn.addEventListener("click", () => {
  draftCoordi = { 상의: null, 하의: null, 아우터: null, 신발: null };
  localStorage.setItem(DRAFT_COORDI_KEY, JSON.stringify(draftCoordi));
  saveCoordiMsg.textContent = "";
  renderCoordiBoard();
});

saveCoordiBtn.addEventListener("click", () => {
  const chosenItems = getSelectedCoordiItems();
  if (chosenItems.length === 0) {
    saveCoordiMsg.textContent = "먼저 코디 보드에 옷을 하나 이상 올려주세요.";
    return;
  }

  const sum = chosenItems.reduce((acc, item) => acc + (Number(item.price) || 0), 0);
  const now = new Date();
  const createdAt = now.toLocaleString("ko-KR", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const entry = {
    id: "coordi_" + Date.now(),
    title: `코디 조합 #${savedCoordis.length + 1}`,
    createdAt,
    items: chosenItems,
    totalPrice: sum,
    harmony: getHarmonyText(chosenItems),
  };

  savedCoordis.unshift(entry);
  localStorage.setItem(SAVED_COORDI_KEY, JSON.stringify(savedCoordis));
  updateNavCounts();

  saveCoordiMsg.innerHTML = `'${entry.title}'가 저장되었습니다! <a href="saved-coordi.html" class="inline-link">저장된 코디 페이지에서 보기 →</a>`;
});

renderCoordiBoard();