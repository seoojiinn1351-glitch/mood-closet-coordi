const CLOSET_KEY = "my_mood_closet_v1";
const SAVED_COORDI_KEY = "my_mood_saved_coordis_v1";

const closet = loadJson(CLOSET_KEY, []);
let savedCoordis = loadJson(SAVED_COORDI_KEY, []);

const navClosetCount = document.getElementById("navClosetCount");
const navSavedCount = document.getElementById("navSavedCount");
const savedCount = document.getElementById("savedCount");
const savedList = document.getElementById("savedList");
const clearAllSavedBtn = document.getElementById("clearAllSavedBtn");

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function saveAll() {
  localStorage.setItem(SAVED_COORDI_KEY, JSON.stringify(savedCoordis));
}

function renderSavedCoordis() {
  navClosetCount.textContent = closet.length;
  navSavedCount.textContent = savedCoordis.length;
  savedCount.textContent = savedCoordis.length;

  if (savedCoordis.length === 0) {
    savedList.innerHTML = `<p class="empty-msg">아직 담아 둔 코디가 없습니다. <a href="index.html" class="inline-link">코디 만들기</a>에서 조합을 완성한 뒤 <strong>이 코디 담기</strong>를 눌러보세요!</p>`;
    return;
  }

  savedList.innerHTML = savedCoordis
    .map((coordi) => {
      const itemsHtml = coordi.items
        .map((item) => {
          const linkBtn = item.link
            ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="mini-link">구매 링크</a>`
            : "";
          return `
            <div class="saved-item-card">
              <img src="${item.image}" alt="${item.name}" class="saved-item-img" />
              <div class="saved-item-cat">${item.category}</div>
              <div class="saved-item-name">${item.name}</div>
              <div class="saved-item-price">${Number(item.price).toLocaleString()}원</div>
              ${linkBtn}
            </div>
          `;
        })
        .join("");

      return `
        <article class="saved-coordi-card">
          <div class="saved-card-top">
            <div>
              <h3>${coordi.title}</h3>
              <p class="saved-meta">${coordi.createdAt} · ${coordi.harmony}</p>
            </div>
            <button type="button" class="delete-btn" data-id="${coordi.id}">삭제</button>
          </div>

          <div class="saved-items-grid">${itemsHtml}</div>

          <div class="saved-card-footer">
            <span>조합 총 금액: <strong>${Number(coordi.totalPrice).toLocaleString()}원</strong></span>
          </div>
        </article>
      `;
    })
    .join("");
}

savedList.addEventListener("click", (e) => {
  const btn = e.target.closest(".delete-btn");
  if (!btn) return;
  const id = btn.dataset.id;
  savedCoordis = savedCoordis.filter((c) => c.id !== id);
  saveAll();
  renderSavedCoordis();
});

clearAllSavedBtn.addEventListener("click", () => {
  if (savedCoordis.length === 0) return;
  savedCoordis = [];
  saveAll();
  renderSavedCoordis();
});

renderSavedCoordis();