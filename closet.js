const CLOSET_KEY = "my_mood_closet_v1";
const DRAFT_COORDI_KEY = "my_mood_draft_coordi_v1";
const SAVED_COORDI_KEY = "my_mood_saved_coordis_v1";

let currentFilter = "전체";
let closet = loadJson(CLOSET_KEY, []);
let draftCoordi = loadJson(DRAFT_COORDI_KEY, { 상의: null, 하의: null, 아우터: null, 신발: null });
const savedCoordis = loadJson(SAVED_COORDI_KEY, []);

const navClosetCount = document.getElementById("navClosetCount");
const navSavedCount = document.getElementById("navSavedCount");
const closetCount = document.getElementById("closetCount");
const filterTabs = document.getElementById("filterTabs");
const closetGrid = document.getElementById("closetGrid");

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
  closetCount.textContent = closet.length;
}

filterTabs.addEventListener("click", (e) => {
  const btn = e.target.closest(".filter-btn");
  if (!btn) return;
  currentFilter = btn.dataset.category;
  filterTabs.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderCloset();
});

function renderCloset() {
  updateNavCounts();

  const filtered =
    currentFilter === "전체"
      ? closet
      : currentFilter === "찜"
      ? closet.filter((item) => Boolean(item.favorite))
      : currentFilter === "구매함"
      ? closet.filter((item) => Boolean(item.purchased))
      : closet.filter((item) => item.category === currentFilter);

  if (filtered.length === 0) {
    if (currentFilter === "찜") {
      closetGrid.innerHTML = `<p class="empty-msg">아직 찜한 옷이 없습니다. 사진 오른쪽 위 ♡ 아이콘을 눌러 표시해 보세요!</p>`;
    } else if (currentFilter === "구매함") {
      closetGrid.innerHTML = `<p class="empty-msg">아직 구매함으로 표시된 옷이 없습니다.</p>`;
    } else {
      closetGrid.innerHTML = `<p class="empty-msg">등록된 옷이 없습니다. <a href="index.html" class="inline-link">코디 만들기</a>에서 옷을 추가해 보세요!</p>`;
    }
    return;
  }

  closetGrid.innerHTML = filtered
    .map((item) => {
      const isSelected = draftCoordi[item.category] === item.id;
      const isPurchased = Boolean(item.purchased);
      const isFavorite = Boolean(item.favorite);
      const moodLabel = item.percent > 0 ? `${item.mood} ${item.percent}%` : item.mood;
      const linkHtml = item.link
        ? `<a href="${item.link}" target="_blank" rel="noopener noreferrer" class="link-btn">구매 링크</a>`
        : `<span class="link-btn disabled-link">링크 없음</span>`;

      return `
        <div class="cloth-card ${isSelected ? "in-coordi" : ""} ${isPurchased ? "purchased" : ""}">
          <div>
            <div class="thumb-wrap">
              <img class="cloth-thumb" src="${item.image}" alt="${item.name}" />
              <button
                type="button"
                class="fav-btn ${isFavorite ? "active" : ""}"
                data-action="favorite"
                data-id="${item.id}"
                aria-label="제일 사고 싶은 옷 표시"
              >
                ${isFavorite ? "♥" : "♡"}
              </button>
            </div>
            <div class="badges">
              <span class="badge">${item.category}</span>
              <span class="badge mood">${moodLabel}</span>
              ${isPurchased ? `<span class="badge purchased-badge">구매함</span>` : ""}
            </div>
            <div class="cloth-name">${item.name}</div>
            <div class="cloth-price">${Number(item.price).toLocaleString()}원</div>
          </div>

          <div class="cloth-actions">
            <button type="button" class="select-btn" data-action="toggle" data-id="${item.id}">
              ${isSelected ? "코디 보드에서 빼기" : "코디 보드에 올리기"}
            </button>
            <button type="button" class="purchase-btn ${isPurchased ? "done" : ""}" data-action="purchase" data-id="${item.id}">
              ${isPurchased ? "구매 완료 ✓" : "구매함"}
            </button>
            <div class="sub-actions">
              ${linkHtml}
              <button type="button" class="delete-btn" data-action="delete" data-id="${item.id}">삭제</button>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

closetGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const id = btn.dataset.id;
  const action = btn.dataset.action;
  const item = closet.find((c) => c.id === id);
  if (!item) return;

  if (action === "favorite") {
    item.favorite = !item.favorite;
    localStorage.setItem(CLOSET_KEY, JSON.stringify(closet));
    renderCloset();
  } else if (action === "toggle") {
    draftCoordi[item.category] = draftCoordi[item.category] === id ? null : id;
    localStorage.setItem(DRAFT_COORDI_KEY, JSON.stringify(draftCoordi));
    renderCloset();
  } else if (action === "purchase") {
    item.purchased = !item.purchased;
    localStorage.setItem(CLOSET_KEY, JSON.stringify(closet));
    renderCloset();
  } else if (action === "delete") {
    closet = closet.filter((c) => c.id !== id);
    if (draftCoordi[item.category] === id) {
      draftCoordi[item.category] = null;
      localStorage.setItem(DRAFT_COORDI_KEY, JSON.stringify(draftCoordi));
    }
    localStorage.setItem(CLOSET_KEY, JSON.stringify(closet));
    renderCloset();
  }
});

renderCloset();