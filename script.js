const catalogData = [
  {
    id: "c1",
    type: "course",
    title: "Frontend Essentials",
    instructor: "Олена Романюк",
    date: "2026-05-18",
    level: "Beginner",
    duration: "6 тижнів",
    tags: ["html", "css", "js"],
    description: "Практичний курс з основ верстки, JavaScript та створення інтерактивних інтерфейсів."
  },
  {
    id: "c2",
    type: "course",
    title: "React Production Bootcamp",
    instructor: "Ivan Dmytrenko",
    date: "2026-06-08",
    level: "Intermediate",
    duration: "8 тижнів",
    tags: ["react", "state", "routing"],
    description: "Поглиблений курс з React: архітектура, хуки, оптимізація продуктивності та деплой."
  },
  {
    id: "e1",
    type: "event",
    title: "AI in Education Summit",
    instructor: "TechEdu Community",
    date: "2026-05-28",
    level: "Beginner",
    duration: "1 день",
    tags: ["ai", "education", "networking"],
    description: "Подія для викладачів і студентів про впровадження AI інструментів у навчальний процес."
  },
  {
    id: "e2",
    type: "event",
    title: "Career Day for Juniors",
    instructor: "IT Recruit Hub",
    date: "2026-06-14",
    level: "Intermediate",
    duration: "4 години",
    tags: ["career", "cv", "interview"],
    description: "Практичні сесії з побудови CV, підготовки до співбесід і пошуку першої роботи в IT."
  },
  {
    id: "c3",
    type: "course",
    title: "Data Analytics for Beginners",
    instructor: "Антон Коваль",
    date: "2026-05-22",
    level: "Beginner",
    duration: "5 тижнів",
    tags: ["excel", "sql", "bi"],
    description: "Базовий трек для старту в аналітиці: робота з даними, SQL-запити та візуалізація."
  },
  {
    id: "c4",
    type: "course",
    title: "Advanced Node.js Architecture",
    instructor: "Марко Шевченко",
    date: "2026-07-01",
    level: "Advanced",
    duration: "7 тижнів",
    tags: ["node", "api", "architecture"],
    description: "Курс для досвідчених розробників про масштабування бекенду, кешування та безпеку API."
  }
];

const state = {
  search: "",
  category: "all",
  level: "all",
  sort: "dateAsc",
  favoritesOnly: false,
  favorites: new Set(JSON.parse(localStorage.getItem("ivankoFavorites") || "[]")),
  registrations: new Set(JSON.parse(localStorage.getItem("ivankoRegistrations") || "[]"))
};

const catalogEl = document.getElementById("catalog");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const levelFilter = document.getElementById("levelFilter");
const sortSelect = document.getElementById("sortSelect");
const resultsCount = document.getElementById("resultsCount");
const favoriteCount = document.getElementById("favoriteCount");
const registrationCount = document.getElementById("registrationCount");
const favoritesOnlyBtn = document.getElementById("favoritesOnlyBtn");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const detailsDialog = document.getElementById("detailsDialog");
const detailsContent = document.getElementById("detailsContent");
let uiAudioContext = null;

function persistState() {
  localStorage.setItem("ivankoFavorites", JSON.stringify([...state.favorites]));
  localStorage.setItem("ivankoRegistrations", JSON.stringify([...state.registrations]));
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  themeToggleBtn.textContent = theme === "dark" ? "☀️ Світла тема" : "🌙 Темна тема";
}

function playClickSound() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    return;
  }

  if (!uiAudioContext) {
    uiAudioContext = new AudioContextClass();
  }
  if (uiAudioContext.state === "suspended") {
    uiAudioContext.resume();
  }

  const now = uiAudioContext.currentTime;
  const masterGain = uiAudioContext.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  masterGain.connect(uiAudioContext.destination);

  const bubbleOsc = uiAudioContext.createOscillator();
  bubbleOsc.type = "sine";
  bubbleOsc.frequency.setValueAtTime(470, now);
  bubbleOsc.frequency.exponentialRampToValueAtTime(155, now + 0.15);
  bubbleOsc.connect(masterGain);
  bubbleOsc.start(now);
  bubbleOsc.stop(now + 0.16);

  const noiseBuffer = uiAudioContext.createBuffer(1, uiAudioContext.sampleRate * 0.05, uiAudioContext.sampleRate);
  const bufferData = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferData.length; i += 1) {
    bufferData[i] = (Math.random() * 2 - 1) * 0.27;
  }

  const noiseSource = uiAudioContext.createBufferSource();
  const noiseFilter = uiAudioContext.createBiquadFilter();
  const noiseGain = uiAudioContext.createGain();
  noiseSource.buffer = noiseBuffer;
  noiseFilter.type = "bandpass";
  noiseFilter.frequency.setValueAtTime(1280, now);
  noiseFilter.Q.value = 0.8;
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.05, now + 0.006);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);
  noiseSource.start(now);
  noiseSource.stop(now + 0.05);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString("uk-UA", { day: "2-digit", month: "long", year: "numeric" });
}

function getFilteredItems() {
  const query = state.search.trim().toLowerCase();

  const filtered = catalogData.filter((item) => {
    if (state.category !== "all" && item.type !== state.category) {
      return false;
    }
    if (state.level !== "all" && item.level !== state.level) {
      return false;
    }
    if (state.favoritesOnly && !state.favorites.has(item.id)) {
      return false;
    }
    if (!query) {
      return true;
    }

    const haystack = [item.title, item.instructor, item.tags.join(" "), item.description].join(" ").toLowerCase();
    return haystack.includes(query);
  });

  return filtered.sort((a, b) => {
    if (state.sort === "dateAsc") {
      return new Date(a.date) - new Date(b.date);
    }
    if (state.sort === "dateDesc") {
      return new Date(b.date) - new Date(a.date);
    }
    if (state.sort === "titleAsc") {
      return a.title.localeCompare(b.title, "uk");
    }
    return b.title.localeCompare(a.title, "uk");
  });
}

function renderCatalog() {
  const items = getFilteredItems();

  resultsCount.textContent = `Знайдено: ${items.length}`;
  favoriteCount.textContent = `В обраному: ${state.favorites.size}`;
  registrationCount.textContent = `Зареєстровано: ${state.registrations.size}`;

  if (!items.length) {
    catalogEl.innerHTML = `<div class="empty-state">Нічого не знайдено. Спробуйте змінити фільтри або пошук.</div>`;
    return;
  }

  catalogEl.innerHTML = items
    .map((item) => {
      const typeLabel = item.type === "course" ? "Курс" : "Подія";
      const isFavorite = state.favorites.has(item.id);
      const isRegistered = state.registrations.has(item.id);

      return `
        <article class="card">
          <span class="chip ${item.type === "event" ? "event" : ""}">${typeLabel}</span>
          <h3>${item.title}</h3>
          <p class="meta">${item.instructor}</p>
          <p class="meta">${formatDate(item.date)} • ${item.level}</p>
          <p class="meta">Теги: ${item.tags.join(", ")}</p>
          <div class="actions">
            <button class="ghost-btn details-btn" data-id="${item.id}" type="button">Деталі</button>
            <button class="ghost-btn favorite-btn ${isFavorite ? "active" : ""}" data-id="${item.id}" type="button">
              ${isFavorite ? "У обраному" : "В обране"}
            </button>
            <button class="primary-btn register-btn ${isRegistered ? "active" : ""}" data-id="${item.id}" type="button">
              ${isRegistered ? "Зареєстровано" : "Зареєструватися"}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function toggleFavorite(itemId) {
  if (state.favorites.has(itemId)) {
    state.favorites.delete(itemId);
  } else {
    state.favorites.add(itemId);
  }
  persistState();
  renderCatalog();
}

function toggleRegistration(itemId) {
  if (state.registrations.has(itemId)) {
    state.registrations.delete(itemId);
  } else {
    state.registrations.add(itemId);
  }
  persistState();
  renderCatalog();
}

function openDetails(itemId) {
  const item = catalogData.find((entry) => entry.id === itemId);
  if (!item) {
    return;
  }

  detailsContent.innerHTML = `
    <h2>${item.title}</h2>
    <p><strong>Формат:</strong> ${item.type === "course" ? "Курс" : "Подія"}</p>
    <p><strong>Організатор / Викладач:</strong> ${item.instructor}</p>
    <p><strong>Дата:</strong> ${formatDate(item.date)}</p>
    <p><strong>Рівень:</strong> ${item.level}</p>
    <p><strong>Тривалість:</strong> ${item.duration}</p>
    <p><strong>Теги:</strong> ${item.tags.join(", ")}</p>
    <p>${item.description}</p>
  `;

  detailsDialog.showModal();
}

searchInput.addEventListener("input", (event) => {
  state.search = event.target.value;
  renderCatalog();
});

categoryFilter.addEventListener("change", (event) => {
  state.category = event.target.value;
  renderCatalog();
});

levelFilter.addEventListener("change", (event) => {
  state.level = event.target.value;
  renderCatalog();
});

sortSelect.addEventListener("change", (event) => {
  state.sort = event.target.value;
  renderCatalog();
});

favoritesOnlyBtn.addEventListener("click", () => {
  state.favoritesOnly = !state.favoritesOnly;
  favoritesOnlyBtn.textContent = state.favoritesOnly ? "Показати все" : "Показати тільки обране";
  renderCatalog();
});

themeToggleBtn.addEventListener("click", () => {
  const currentTheme = document.documentElement.getAttribute("data-theme") || "light";
  const nextTheme = currentTheme === "light" ? "dark" : "light";
  applyTheme(nextTheme);
  localStorage.setItem("ivankoTheme", nextTheme);
});

document.addEventListener("click", (event) => {
  if (event.target.closest("button")) {
    playClickSound();
  }
});

catalogEl.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }
  const itemId = button.dataset.id;
  if (!itemId) {
    return;
  }
  if (button.classList.contains("favorite-btn")) {
    toggleFavorite(itemId);
  } else if (button.classList.contains("register-btn")) {
    toggleRegistration(itemId);
  } else if (button.classList.contains("details-btn")) {
    openDetails(itemId);
  }
});

applyTheme(localStorage.getItem("ivankoTheme") || "light");
renderCatalog();
