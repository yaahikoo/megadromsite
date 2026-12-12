import "maplibre-gl/dist/maplibre-gl.css";
import "@fontsource-variable/manrope";
import "@fontsource-variable/unbounded";
import { mountCityMap } from "./city-map.js";
import { intro } from "./motion.js";
import "./style.css";
import { clubs, routeLinks, phoneHref } from "./clubs.js";
import { createDetailsPanel } from "./details-panel.js";

const icons = {
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="1.5"/><path d="m3 17 6-6 4 4 3-3 5 5"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  monitor:
    '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>',
  phone:
    '<path d="M22 16.9v3a2 2 0 0 1-2.2 2A20 20 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 2.1L7.7 9.9a16 16 0 0 0 6.4 6.4l1.3-1.3a2 2 0 0 1 2.1-.6l2.8.5a2 2 0 0 1 1.7 2Z"/>',
  route:
    '<circle cx="5" cy="6" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 6h9a4 4 0 0 1 0 8H8a4 4 0 0 0 0 8h3"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h.01M3 12h.01M3 18h.01"/>',
  target:
    '<rect x="5" y="5" width="14" height="14" rx="3"/><path d="M9 2H2v7m13-7h7v7M2 15v7h7m6 0h7v-7"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (name, cls = "") =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
const root = document.querySelector("#app");
root.innerHTML = `
  <header class="topbar">
    <a class="brand" href="./" aria-label="Megadrom — главная"><img src="/megadrom-logo.png" alt="" width="44" height="44"/><span>MEGADROM<small>КОМПЬЮТЕРНЫЙ КЛУБ</small></span></a>
    <div class="topbar-right"><span class="city">${icon("pin")} Екатеринбург</span><span class="hours">24<span>/</span>7</span></div>
  </header>
  <main class="stage">
    <div id="map" aria-label="Карта клубов в Екатеринбурге"></div>
    <div class="map-shade" aria-hidden="true"></div>
    <section class="club-cards" aria-label="Все шесть клубов"></section>
    <div class="map-controls" role="group" aria-label="Управление картой">
      <button id="zoom-in" class="square-button" aria-label="Приблизить карту" title="Приблизить">+</button>
      <button id="zoom-out" class="square-button" aria-label="Отдалить карту" title="Отдалить">−</button>
      <button id="reset-map" class="square-button reset" aria-label="Показать все клубы" title="Все клубы">${icon("target")}</button>
    </div>
    <div id="map-error" class="map-error" role="status" hidden>Не удалось загрузить карту. Адреса и маршруты доступны в карточках. <button id="retry-map">Повторить</button></div>
  </main>
  <footer class="footer"><span><span class="live-dot"></span> Готовы к игре круглосуточно</span><span class="footer-hint">Выбери свою точку на карте</span><span>MEGADROM © ${new Date().getFullYear()}</span></footer>
  <dialog class="route-dialog" aria-labelledby="route-title" aria-describedby="route-address route-help">
    <button class="dialog-close square-button" aria-label="Закрыть выбор маршрута">${icon("close")}</button>
    <div class="dialog-symbol">${icon("route")}</div>
    <div class="eyebrow">ВСТРЕТИМСЯ В КЛУБЕ</div>
    <h2 id="route-title">Построим маршрут?</h2>
    <p id="route-address"></p>
    <div class="route-options">
      <a id="yandex-link" target="_blank" rel="noopener noreferrer"><span class="service-logo yandex-logo">Я</span><span>Яндекс Карты<small>Открыть маршрут</small></span>${icon("route")}</a>
      <a id="dgis-link" target="_blank" rel="noopener noreferrer"><span class="service-logo dgis-logo">2<span>ГИС</span></span><span>2ГИС<small>Открыть маршрут</small></span>${icon("route")}</a>
    </div>
    <p class="route-help" id="route-help">Карты откроются в новой вкладке или приложении. Выбери точку отправления или разреши картам определить её.</p>
  </dialog>
`;

const cardContainer = document.querySelector(".club-cards");
cardContainer.innerHTML = clubs
  .map(
    (c, i) => `
  <article hidden class="club-card" id="card-${c.id}" data-club="${c.id}" style="--club-color:${c.color};--delay:${i * 45}ms" aria-labelledby="title-${c.id}">
    <div class="card-inner">
      <button class="card-close" data-close="${c.id}" aria-label="Закрыть карточку клуба">${icon("close")}</button>
      <div class="card-top"><span class="club-wordmark ${c.id === "leet" ? "leet-wordmark" : ""}">${c.name}</span><span class="district">${c.area}</span></div>
      <h2 id="title-${c.id}">${c.address}</h2>
      <div class="card-meta"><span>${icon("monitor")} <strong>${c.computers}</strong> ПК</span><span class="card-hours">${icon("clock")} 24/7</span></div>
      <a class="phone" href="${phoneHref(c.phone)}">${icon("phone")} ${c.phone}</a>
      <button class="route-button" data-route="${c.id}">${icon("route")} Построить маршрут</button>
      <button class="details-button" data-details="${c.id}" aria-haspopup="dialog" aria-controls="club-details">Посмотреть подробнее <span aria-hidden="true">↗</span></button>
    </div>
  </article>
`,
  )
  .join("");

const detailsPanel = createDetailsPanel({ icon });
cardContainer.addEventListener("click", (event) => {
  const button = event.target.closest("[data-details]");
  if (!button) return;
  clearTimeout(hideTimer);
  detailsPanel.open(clubs.find((club) => club.id === button.dataset.details));
});


const smallScreen = window.matchMedia("(max-width: 760px)");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
let hideTimer;
let selectedClub = null;
const markers = new Map();
const stage = document.querySelector(".stage");
clubs.forEach((c) => {
  const element = document.createElement("button");
  element.className = "club-marker";
  element.dataset.id = c.id;
  element.style.setProperty("--club-color", c.color);
  element.setAttribute("aria-label", c.name + " " + c.area + ", " + c.address);
  element.innerHTML = `<span class="pin-content"><span class="pin-circle">${c.id === "leet" ? "<b>1337</b>" : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 19V5l9 6 9-6v14M7 18v-6l5 3 5-3v6"/></svg>'}</span><span class="pin-label">${c.area}</span></span>`;
  element.addEventListener("pointerenter", event => {
    if (canHover.matches && event.pointerType !== "touch") openClub(c.id);
  });
  element.addEventListener("pointerleave", () => {
    if (canHover.matches) scheduleClose();
  });
  element.addEventListener("click", event => {
    event.stopPropagation();
    openClub(c.id);
  });
  element.setAttribute("aria-controls", `card-${c.id}`);
  element.setAttribute("aria-expanded", "false");
  element.addEventListener("focus", () => openClub(c.id));
  element.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || (event.key === "Tab" && !event.shiftKey)) {
      event.preventDefault();
      openClub(c.id);
      document.querySelector(`#card-${c.id} .phone`).focus();
    }
  });
  markers.set(c.id, element);
});

function layoutCard() {
  if (!selectedClub || smallScreen.matches) return;
  const club = clubs.find((c) => c.id === selectedClub);
  const card = document.querySelector(`#card-${club.id}`);
  const pin = markers.get(club.id).getBoundingClientRect();
  const bounds = stage.getBoundingClientRect();
  const point = { x: pin.left + pin.width / 2 - bounds.left, y: pin.top + pin.height / 2 - bounds.top };
  const size = { x: bounds.width, y: bounds.height };
  const width = card.offsetWidth;
  const height = card.offsetHeight;
  let x = point.x + 32;
  if (x + width > size.x - 24) x = point.x - width - 32;
  const y = Math.max(16, Math.min(size.y - height - 24, point.y - height / 2));
  card.style.transform = `translate3d(${Math.max(16, x)}px, ${y}px, 0)`;
}
let frame;
function queueLayout() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(layoutCard);
}


function openClub(id) {
  clearTimeout(hideTimer);
  selectedClub = id;
  stage.classList.add("has-selection");
  document.querySelectorAll(".club-card").forEach((card) => {
    card.hidden = card.dataset.club !== id;
  });
  markers.forEach((marker, key) => {
    marker.classList.toggle("is-selected", key === id);
    marker.setAttribute("aria-expanded", String(key === id));
  });
  layoutCard();
}
function closeClub() {
  clearTimeout(hideTimer);
  if (document.querySelector("dialog[open]")) return;
  selectedClub = null;
  stage.classList.remove("has-selection");
  document.querySelectorAll(".club-card").forEach((card) => {
    card.hidden = true;
  });
  markers.forEach((marker) => {
    marker.classList.remove("is-selected");
    marker.setAttribute("aria-expanded", "false");
  });
}
function scheduleClose() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => {
    if (
      !document.querySelector(".club-card:not([hidden]):hover") &&
      !document.querySelector(".club-card:focus-within")
    )
      closeClub();
  }, 240);
}
document.querySelectorAll(".club-card").forEach((card) => {
  card.addEventListener("pointerenter", () => clearTimeout(hideTimer));
  card.addEventListener("pointerleave", () => {
    if (canHover.matches) scheduleClose();
  });
  card.addEventListener("focusin", () => clearTimeout(hideTimer));
  card.addEventListener("focusout", (event) => {
    if (
      !card.contains(event.relatedTarget) &&
      !document.querySelector("dialog[open]")
    )
      scheduleClose();
  });
});
document
  .querySelectorAll("[data-close]")
  .forEach((button) => button.addEventListener("click", () => closeClub()));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.querySelector("dialog[open]"))
    closeClub();
});
const dialog = document.querySelector(".route-dialog");
let routeTrigger;
document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-route]");
    if (!button) return;
    const club = clubs.find((c) => c.id === button.dataset.route);
    const links = routeLinks(club);
    clearTimeout(hideTimer);
    routeTrigger = button;
    document.querySelector("#route-address").textContent =
      `${club.name} · ${club.address}`;
    document.querySelector("#yandex-link").href = links.yandex;
    document.querySelector("#dgis-link").href = links.dgis;
    dialog.style.setProperty("--club-color", club.color);
    dialog.showModal();
});
document
  .querySelector(".dialog-close")
  .addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    )
      dialog.close();
  }
});
dialog.addEventListener("close", () =>
  routeTrigger?.focus({ preventScroll: true }),
);

new ResizeObserver(queueLayout).observe(stage);
mountCityMap(clubs, markers, closeClub, queueLayout).then(intro);
