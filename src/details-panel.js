import { animatePanel, changePhoto } from "./motion.js";
import { clubDetails } from "./club-details-data.js";
import { phoneHref } from "./clubs.js";
import "./details.css";

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);
const external = 'target="_blank" rel="noopener noreferrer"';
const specs = [
  ["cpu", "Процессор"], ["gpu", "Видеокарта"], ["ram", "Память"],
  ["monitor", "Монитор"], ["storage", "Накопитель"], ["keyboard", "Клавиатура"],
  ["mouse", "Мышь"], ["headset", "Гарнитура"], ["chair", "Кресло"], ["internet", "Интернет"],
];

export function createDetailsPanel({ icon }) {
  const panel = document.createElement("dialog");
  panel.id = "club-details";
  panel.className = "club-details";
  panel.setAttribute("aria-labelledby", "details-title");
  const lightbox = document.createElement("dialog");
  lightbox.className = "photo-dialog";
  lightbox.setAttribute("aria-label", "Фотографии клуба");
  document.body.append(panel, lightbox);
  let currentClub;
  let photoIndex = 0;

  function showPhoto(index) {
    const data = clubDetails[currentClub.id];
    const direction = lightbox.open ? Math.sign(index - photoIndex) : 0;
    photoIndex = (index + data.photos.length) % data.photos.length;
    const photo = data.photos[photoIndex];
    // Keep controls mounted so keyboard focus survives photo changes.
    changePhoto(lightbox.querySelector(".photo-view"), photo, direction);
    lightbox.querySelector(".photo-counter").textContent = `${photoIndex + 1} / ${data.photos.length}`;
  }

  panel.addEventListener("click", (event) => {
    if (event.target.closest("[data-details-close]")) panel.close();
    const photo = event.target.closest("[data-photo]");
    if (photo) {
      lightbox.innerHTML = `
        <header class="photo-toolbar"><span>${escape(currentClub.name)} · ${escape(currentClub.area)}</span>
        <button class="square-button" data-photo-close aria-label="Закрыть фотографию">${icon("close")}</button></header>
        <div class="photo-view"><img src="" alt=""/></div>
        <footer class="photo-toolbar"><button class="square-button" data-photo-prev aria-label="Предыдущее фото">←</button>
          <span class="photo-counter" role="status" aria-live="polite"></span>
          <button class="square-button" data-photo-next aria-label="Следующее фото">→</button></footer>
        <a class="photo-credit" href="${escape(clubDetails[currentClub.id].photoSource)}" ${external}>Фото из Яндекс Карт ↗</a>`;
      showPhoto(Number(photo.dataset.photo));
      lightbox.showModal();
    }
  });
  lightbox.addEventListener("click", (event) => {
    if (event.target.closest("[data-photo-close]")) lightbox.close();
    if (event.target.closest("[data-photo-prev]")) showPhoto(photoIndex - 1);
    if (event.target.closest("[data-photo-next]")) showPhoto(photoIndex + 1);
  });
  lightbox.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showPhoto(photoIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  // Native dialogs handle Escape, focus trapping and restoration, including nested dialogs.
  for (const dialog of [panel, lightbox]) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }

  return {
    open(club) {
      currentClub = club;
      const data = clubDetails[club.id];
      const maxHz = Math.max(...data.zones.map((zone) => zone.hz ?? 0));
      panel.style.setProperty("--club-color", club.color);
      panel.innerHTML = `
        <header class="details-toolbar"><span><i></i> ${escape(club.name)} <b>/ ${escape(club.area)}</b></span>
          <button class="square-button" data-details-close aria-label="Закрыть страницу клуба" autofocus>${icon("close")}</button></header>
        <div class="details-scroll"><div class="scroll-content">
          <section class="details-hero">
            <img class="hero-image" src="${data.photos[0].src}" alt="${escape(data.photos[0].alt)}" fetchpriority="high"/>
            <div class="hero-shade"></div>
            <button class="hero-photos" data-photo="0">${icon("image")} ${data.photos.length} фото</button>
            <div class="hero-copy"><span class="eyebrow">КОМПЬЮТЕРНЫЙ КЛУБ</span><h1 id="details-title">${escape(club.area)}</h1>
              <p>${icon("pin")} ${escape(club.address)}</p></div>
          </section>
          <div class="details-content">
            <div class="club-stats details-reveal"><div><strong>${club.computers}<small> ПК</small></strong><span>игровых мест</span></div>
              <div><strong>${data.zones.length}</strong><span>${data.zones.length < 5 ? "игровых зала" : "игровых залов"}</span></div><div><strong>24<small>/</small>7</strong><span>всегда открыто</span></div></div>
            <section class="zones-section details-reveal" aria-labelledby="zones-title">
              <div class="section-heading"><div><span class="eyebrow">ВЫБИРАЙ СВОЙ СЕТАП</span><h2 id="zones-title">Игровые зоны</h2></div>${maxHz ? `<span class="hz-badge">до ${maxHz} Гц</span>` : ""}</div>
              <p class="section-description">${maxHz ? "Выбери зал, чтобы посмотреть характеристики ПК." : "Уточнить комплектацию и свободные места можно у администратора."}</p>
              <div class="zone-list">${data.zones.map((zone, i) => `
                <details class="zone-card" name="club-zone">
                  <summary><span class="zone-number">${String(i + 1).padStart(2, "0")}</span><span class="zone-summary"><span class="zone-title">${escape(zone.name)} ${zone.seats ? `<small>${zone.seats} ПК</small>` : ""}</span>${zone.gpu ? `<span class="zone-preview">${escape(zone.gpu)}<i>·</i>${zone.hz} Гц</span>` : ""}</span><span class="zone-plus" aria-hidden="true">+</span></summary>
                  <div class="zone-configuration">${zone.cpu ? `<dl>${specs.filter(([key]) => zone[key]).map(([key, label]) => `<div><dt>${label}</dt><dd>${escape(zone[key])}</dd></div>`).join("")}</dl>` : `<a class="zone-contact" href="${phoneHref(club.phone)}">${icon("phone")} Позвонить в клуб · ${escape(club.phone)}</a>`}</div>
                </details>`).join("")}</div>
              ${club.id !== "vaynera" && maxHz ? `<p class="equipment-source">Характеристики по <a href="${escape(club.source)}" ${external}>LANGAME ↗</a>. Актуальную комплектацию можно уточнить у клуба.</p>` : ""}
            </section>
            <section class="gallery-section details-reveal" aria-labelledby="gallery-title"><div class="section-heading"><div><span class="eyebrow">АТМОСФЕРА ВНУТРИ</span><h2 id="gallery-title">Загляни в клуб</h2></div><span class="gallery-count">${data.photos.length} фото</span></div>
              <div class="club-gallery">${data.photos.map((photo, i) => `<button data-photo="${i}" aria-label="Открыть фото ${i + 1}"><img src="${photo.src}" alt="${escape(photo.alt)}" loading="lazy" width="500" height="333"/><span aria-hidden="true">↗</span></button>`).join("")}</div>
              <a class="photo-credit" href="${escape(data.photoSource)}" ${external}>Фотографии из Яндекс Карт · Смотреть все ↗</a>
            </section>
            <section class="contacts-section details-reveal" aria-labelledby="contacts-title"><div class="section-heading"><div><span class="eyebrow">БУДЕМ НА СВЯЗИ</span><h2 id="contacts-title">Заходи. Звони. Играй.</h2></div></div>
              <a class="details-phone" href="${phoneHref(club.phone)}">${icon("phone")} ${escape(club.phone)}<span>↗</span></a>
              <p class="details-address">Екатеринбург, ${escape(club.address)}${club.detail !== "Екатеринбург" ? ` · ${escape(club.detail)}` : ""}</p>
              <div class="social-links">${data.socials.map((social) => `<a href="${escape(social.url)}" ${external}><span class="social-symbol">${social.label === "ВКонтакте" ? "VK" : "↗"}</span>${social.label}<span>↗</span></a>`).join("")}</div>
            </section>
          </div>
        </div></div>
        <footer class="details-footer"><span><i class="live-dot"></i> Открыто круглосуточно</span><button class="route-button" data-route="${club.id}">${icon("route")} Построить маршрут</button></footer>`;
      panel.showModal();
      panel.querySelector(".details-scroll").scrollTop = 0;
      animatePanel(panel);
    },
  };
}
