/**
 * Ayvo Licht-Kachel – einfache Steuerung ohne Framework
 * Daten kommen aus lights.json, Zustand wird optional in localStorage gehalten.
 */

const STORAGE_KEY = "ayvo-lights-state";

/** @type {{ rooms: Array<{ name: string, lights: Array<{ id: string, name: string, on: boolean, brightness: number }> }> }} */
let data = null;

/**
 * Lädt die Beispieldaten und stellt ggf. gespeicherten Zustand wieder her.
 */
async function init() {
  const container = document.getElementById("rooms-container");

  try {
    const response = await fetch("lights.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    data = await response.json();

    // Gespeicherten Zustand laden (Extra)
    restoreState();

    render();
  } catch (err) {
    console.error("Fehler beim Laden der Lichter:", err);
    container.innerHTML = `<p class="error">Daten konnten nicht geladen werden.<br>Bitte Seite neu laden oder Konsole prüfen.</p>`;
  }
}

/**
 * Stellt den Zustand aus localStorage wieder her, falls vorhanden.
 */
function restoreState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    const saved = JSON.parse(raw);
    // Map: "roomIndex-lightId" → { on, brightness }
    data.rooms.forEach((room, rIdx) => {
      room.lights.forEach((light) => {
        const key = `${rIdx}-${light.id}`;
        if (saved[key]) {
          light.on = !!saved[key].on;
          light.brightness = clamp(Number(saved[key].brightness) || 0, 0, 100);
          // Konsistenz: brightness 0 → aus
          if (light.brightness === 0) light.on = false;
        }
      });
    });
  } catch (e) {
    console.warn("Konnte gespeicherten Zustand nicht laden:", e);
  }
}

/**
 * Speichert den aktuellen Zustand in localStorage.
 */
function persistState() {
  if (!data) return;
  const map = {};
  data.rooms.forEach((room, rIdx) => {
    room.lights.forEach((light) => {
      map[`${rIdx}-${light.id}`] = {
        on: light.on,
        brightness: light.brightness,
      };
    });
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch (e) {
    // Quota oder private mode – ignorieren
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Schaltet ein Licht um.
 * Regel: Beim Einschalten ohne Helligkeit → 100 %.
 */
function toggleLight(roomIndex, lightId) {
  const light = findLight(roomIndex, lightId);
  if (!light) return;

  if (light.on) {
    light.on = false;
    // Helligkeit bleibt, damit man sie beim Wiedereinschalten wieder hat
  } else {
    light.on = true;
    if (light.brightness === 0) {
      light.brightness = 100;
    }
  }

  persistState();
  render();
}

/**
 * Ändert die Helligkeit. Bei 0 wird das Licht ausgeschaltet,
 * bei > 0 und bisher aus wird es eingeschaltet.
 */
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
  // Nur die betroffene Kachel aktualisieren wäre schöner,
  // für Klarheit und geringe Datenmenge rendern wir neu.
  render();
}

/**
 * Schaltet alle Lichter in einem Raum aus.
 */
function turnAllOff(roomIndex) {
  const room = data.rooms[roomIndex];
  if (!room) return;

  room.lights.forEach((light) => {
    light.on = false;
  });

  persistState();
  render();
}

function findLight(roomIndex, lightId) {
  const room = data.rooms[roomIndex];
  if (!room) return null;
  return room.lights.find((l) => l.id === lightId) || null;
}

/**
 * Baut die gesamte UI neu auf.
 */
function render() {
  const container = document.getElementById("rooms-container");
  if (!data || !data.rooms) {
    container.innerHTML = `<p class="loading">Keine Räume gefunden.</p>`;
    return;
  }

  container.innerHTML = data.rooms
    .map((room, rIdx) => renderRoom(room, rIdx))
    .join("");

  // Event-Listener nach dem Rendern setzen
  attachListeners();
}

function renderRoom(room, roomIndex) {
  const lightsHtml = room.lights
    .map((light) => renderLight(light, roomIndex))
    .join("");

  return `
    <section class="room" data-room="${roomIndex}">
      <div class="room-header">
        <h2 class="room-title">${escapeHtml(room.name)}</h2>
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
  const brightness = isOn ? light.brightness : light.brightness;
  const statusText = isOn ? "An" : "Aus";
  const fillPercent = isOn ? brightness : 0;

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
      style="--fill: ${fillPercent}%"
    >
      <div class="light-header">
        <span class="light-name">${escapeHtml(light.name)}</span>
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

  // Klick auf Kachel → Toggle (aber nicht auf den Slider)
  container.querySelectorAll('[data-action="toggle"]').forEach((tile) => {
    tile.addEventListener("click", (e) => {
      // Klick auf den Range-Slider soll nicht togglen
      if (e.target.matches('input[type="range"]') || e.target.closest(".slider-row") === e.target) {
        return;
      }
      // Genauer: wenn das Ziel der Slider selbst ist
      if (e.target.tagName === "INPUT") return;

      const roomIndex = Number(tile.dataset.room);
      const lightId = tile.dataset.light;
      toggleLight(roomIndex, lightId);
    });

    // Tastatur: Enter / Space
    tile.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const roomIndex = Number(tile.dataset.room);
        const lightId = tile.dataset.light;
        toggleLight(roomIndex, lightId);
      }
    });
  });

  // Slider
  container.querySelectorAll('[data-action="brightness"]').forEach((slider) => {
    // Verhindert, dass der Klick auf den Slider die Kachel toggelt
    slider.addEventListener("click", (e) => e.stopPropagation());
    slider.addEventListener("mousedown", (e) => e.stopPropagation());
    slider.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });

    slider.addEventListener("input", (e) => {
      const roomIndex = Number(slider.dataset.room);
      const lightId = slider.dataset.light;
      setBrightness(roomIndex, lightId, e.target.value);
    });
  });

  // "Alle aus"
  container.querySelectorAll('[data-action="all-off"]').forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const roomIndex = Number(btn.dataset.room);
      turnAllOff(roomIndex);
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

// Start
init();
