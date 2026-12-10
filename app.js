/**
 * Ayvo Licht-Kachel
 * Vanilla JS – kein Framework, kein Build.
 * Daten: lights.json (Fallback ist eingebettet, falls fetch fehlschlägt).
 */

const STORAGE_KEY = "ayvo-lights-v2";

/** Fallback, falls lights.json nicht erreichbar ist (file:// oder 404) */
const FALLBACK_DATA = {
  rooms: [
    {
      name: "Wohnzimmer",
      lights: [
        { id: "decke", name: "Deckenlicht", on: true, brightness: 80 },
        { id: "stehlampe", name: "Stehlampe", on: false, brightness: 0 },
      ],
    },
    {
      name: "Küche",
      lights: [
        { id: "arbeitsplatte", name: "Arbeitsplatte", on: true, brightness: 100 },
      ],
    },
    {
      name: "Schlafzimmer",
      lights: [
        { id: "nachttisch", name: "Nachttisch", on: false, brightness: 0 },
      ],
    },
  ],
};

const ROOM_ICONS = {
  Wohnzimmer: "📺️",
  "Küche": "🍳",
  Schlafzimmer: "🛏️",
};

/** @type {typeof FALLBACK_DATA | null} */
let data = null;

async function init() {
  try {
    const response = await fetch("lights.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();
    if (!data?.rooms?.length) throw new Error("Ungültige Datenstruktur");
  } catch (err) {
    console.warn("lights.json nicht geladen, nutze Fallback-Daten:", err.message);
    data = structuredClone(FALLBACK_DATA);
  }

  restoreState();
  render();
}

function restoreState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);

    data.rooms.forEach((room, rIdx) => {
      room.lights.forEach((light) => {
        const key = `${rIdx}-${light.id}`;
        if (saved[key]) {
          light.on = !!saved[key].on;
          light.brightness = clamp(Number(saved[key].brightness) || 0, 0, 100);
          if (light.brightness === 0) light.on = false;
        }
      });
    });
  } catch (e) {
    console.warn("Gespeicherter Zustand konnte nicht geladen werden:", e);
  }
}

function persistState() {
  if (!data) return;
  const map = {};
  data.rooms.forEach((room, rIdx) => {
    room.lights.forEach((light) => {
      map[`${rIdx}-${light.id}`] = { on: light.on, brightness: light.brightness };
    });
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch (_) {
    /* private mode / quota */
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function findLight(roomIndex, lightId) {
  const room = data.rooms[roomIndex];
  if (!room) return null;
  return room.lights.find((l) => l.id === lightId) || null;
}

/** Klick auf Kachel → umschalten. Beim Einschalten ohne Helligkeit → 100 %. */
function toggleLight(roomIndex, lightId) {
  const light = findLight(roomIndex, lightId);
  if (!light) return;

  if (light.on) {
    light.on = false;
  } else {
    light.on = true;
    if (light.brightness === 0) light.brightness = 100;
  }

  persistState();
  render();
}

/** Slider: 0 = aus, >0 und vorher aus = an. */
function setBrightness(roomIndex, lightId, value) {
  const light = findLight(roomIndex, lightId);
  if (!light) return;

  const brightness = clamp(Number(value), 0, 100);
  light.brightness = brightness;

  if (brightness === 0) {
    light.on = false;
  } else if (!light.on) {
    light.on = true;
  }

  persistState();
  render();
}

function turnAllOff(roomIndex) {
  const room = data.rooms[roomIndex];
  if (!room) return;
  room.lights.forEach((light) => {
    light.on = false;
  });
  persistState();
  render();
}

function countActiveLights() {
  let on = 0;
  let total = 0;
  data.rooms.forEach((room) => {
    room.lights.forEach((light) => {
      total += 1;
      if (light.on && light.brightness > 0) on += 1;
    });
  });
  return { on, total };
}

function render() {
  const container = document.getElementById("rooms-container");
  const summaryEl = document.getElementById("lights-summary");

  if (!data?.rooms?.length) {
    container.innerHTML = `<p class="error">Keine Räume gefunden.</p>`;
    return;
  }

  const { on, total } = countActiveLights();
  if (summaryEl) {
    summaryEl.innerHTML = `<strong>${on}</strong> / ${total} aktiv`;
  }

  container.innerHTML = data.rooms.map((room, rIdx) => renderRoom(room, rIdx)).join("");
  attachListeners();
}

function renderRoom(room, roomIndex) {
  const icon = ROOM_ICONS[room.name] || "💡";
  const lightsHtml = room.lights.map((light) => renderLight(light, roomIndex)).join("");

  return `
    <section class="room" data-room="${roomIndex}">
      <div class="room-header">
        <div class="room-title-wrap">
          <span class="room-icon" aria-hidden="true">${icon}</span>
          <h2 class="room-title">${escapeHtml(room.name)}</h2>
        </div>
        <button
          type="button"
          class="btn-all-off"
          data-action="all-off"
          data-room="${roomIndex}"
          aria-label="Alle Lichter in ${escapeHtml(room.name)} ausschalten"
        >
          Alle aus
        </button>
      </div>
      <div class="lights">
        ${lightsHtml}
      </div>
    </section>
  `;
}

function renderLight(light, roomIndex) {
  const isOn = light.on && light.brightness > 0;
  const brightness = light.brightness;
  const statusText = isOn ? "An" : "Aus";
  const fillPercent = isOn ? brightness : 0;
  const glow = isOn ? (brightness / 100).toFixed(3) : "0";

  return `
    <article
      class="light-tile ${isOn ? "is-on" : ""}"
      role="button"
      tabindex="0"
      data-room="${roomIndex}"
      data-light="${escapeHtml(light.id)}"
      data-action="toggle"
      aria-pressed="${isOn}"
      aria-label="${escapeHtml(light.name)} – ${statusText}, Helligkeit ${brightness} Prozent"
      style="--fill: ${fillPercent}%; --glow: ${glow}"
    >
      <div class="light-header">
        <div class="light-info">
          <div class="bulb" aria-hidden="true">
            <div class="bulb-core"></div>
          </div>
          <span class="light-name">${escapeHtml(light.name)}</span>
        </div>
        <span class="light-status">
          <span class="status-dot" aria-hidden="true"></span>
          ${statusText}
        </span>
      </div>
      <div class="slider-row">
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value="${brightness}"
          data-room="${roomIndex}"
          data-light="${escapeHtml(light.id)}"
          data-action="brightness"
          aria-label="Helligkeit ${escapeHtml(light.name)}"
        />
        <span class="brightness-value">${brightness}%</span>
      </div>
    </article>
  `;
}

function attachListeners() {
  const container = document.getElementById("rooms-container");

  container.querySelectorAll('[data-action="toggle"]').forEach((tile) => {
    tile.addEventListener("click", (e) => {
      if (e.target.tagName === "INPUT") return;
      toggleLight(Number(tile.dataset.room), tile.dataset.light);
    });

    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleLight(Number(tile.dataset.room), tile.dataset.light);
      }
    });
  });

  container.querySelectorAll('[data-action="brightness"]').forEach((slider) => {
    slider.addEventListener("click", (e) => e.stopPropagation());
    slider.addEventListener("mousedown", (e) => e.stopPropagation());
    slider.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });

    slider.addEventListener("input", (e) => {
      setBrightness(Number(slider.dataset.room), slider.dataset.light, e.target.value);
    });
  });

  container.querySelectorAll('[data-action="all-off"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      turnAllOff(Number(btn.dataset.room));
    });
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&")
    .replace(/</g, "<")
    .replace(/>/g, ">")
    .replace(/"/g, """)
    .replace(/'/g, "&#39;");
}

init();
