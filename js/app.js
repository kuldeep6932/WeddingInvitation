const INVITE_SLUG = getInviteSlug();
const DATA_URL = INVITE_SLUG ? inviteDataUrl(INVITE_SLUG) : "";
const RSVP_KEY = `wedding-rsvp-${INVITE_SLUG || "default"}`;
const GUESTBOOK_KEY = `wedding-guestbook-${INVITE_SLUG || "default"}`;

const $ = (id) => document.getElementById(id);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function assetUrl(path) {
  return resolveAssetPath(path);
}

function applyTheme(theme = {}) {
  const root = document.documentElement;
  const map = {
    maroon: "--maroon",
    crimson: "--crimson",
    marigold: "--marigold",
    teal: "--teal",
    gold: "--gold",
    cream: "--cream",
    ivory: "--ivory",
    ink: "--ink",
    muted: "--muted",
  };

  Object.entries(map).forEach(([key, cssVar]) => {
    if (theme[key]) root.style.setProperty(cssVar, theme[key]);
  });
}

function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function weddingDateTime(data) {
  return new Date(`${data.wedding.date}T${data.wedding.time || "00:00"}:00`);
}

function divider() {
  return `<img class="divider" src="${assetUrl("assets/decor/divider.svg")}" alt="" />`;
}

function sectionHref(id) {
  return `${window.location.pathname}${window.location.search}#${id}`;
}

function weddingHashtag(data) {
  const raw = String(data.wedding?.hashtag || "").trim();
  if (!raw) return "";
  return raw.startsWith("#") ? raw : `#${raw}`;
}

function hashtagMarkup(data) {
  const hashtag = weddingHashtag(data);
  return hashtag ? `<p class="hashtag">${escapeHtml(hashtag)}</p>` : "";
}

function renderOpening(data) {
  $("opening-blessing").textContent = data.opening?.blessing || "";
  $("opening-eyebrow").textContent = data.opening?.intro || data.hero.eyebrow;
  $("opening-names").innerHTML = namesMarkup(data);
  $("enter-invite").innerHTML = `<span>${escapeHtml(data.opening?.enterLabel || "Open invite")}</span>`;
}

function namesMarkup(data) {
  return `<span>${escapeHtml(data.couple.partnerOne.firstName)}</span><em>&amp;</em><span>${escapeHtml(data.couple.partnerTwo.firstName)}</span>`;
}

function dateParts(data) {
  const date = new Date(`${data.wedding.date}T00:00:00`);
  return {
    weekday: date.toLocaleDateString("en-IN", { weekday: "long" }),
    day: date.getDate(),
    month: date.toLocaleDateString("en-IN", { month: "long" }),
    year: date.getFullYear(),
  };
}

function renderHero(data) {
  const parts = dateParts(data);
  const shloka = (data.hero.shloka || []).map((line) => `<span>${escapeHtml(line)}</span>`).join("");
  $("hero").innerHTML = `
    <div class="toran" aria-hidden="true"></div>
    <div class="hero-frame">
      <p class="om" aria-hidden="true">ॐ</p>
      ${shloka ? `<p class="shloka">${shloka}</p>` : ""}
      ${data.hero.title ? `<p class="hero-title">${escapeHtml(data.hero.title)}</p>` : ""}
      <h1>${namesMarkup(data)}</h1>
      <div class="date-block">
        <span class="dow">${escapeHtml(parts.weekday)}</span>
        <strong>${parts.day}</strong>
        <span class="dow">${escapeHtml(parts.month)}</span>
        <span class="year">${parts.year}</span>
      </div>
      <p class="hero-meta">${escapeHtml(data.wedding.cityDisplay)}</p>
      <p class="hero-invite">${escapeHtml(data.hero.eyebrow)} ${escapeHtml(data.hero.inviteLine)}</p>
      ${hashtagMarkup(data)}
    </div>
    <img class="mandap" src="${assetUrl("assets/decor/mandap.svg")}" alt="" />
    <a class="scroll-hint" href="${sectionHref("families")}"><i></i><span>${escapeHtml(data.hero.scroll || "Scroll down")}</span></a>
  `;
}

function renderNav(data) {
  const links = [
    ["families", "Family"],
    ["events", "Events"],
    data.gallery?.enabled ? ["gallery", "Gallery"] : null,
    ["countdown", "Countdown"],
    ["details", "Details"],
    data.rsvp?.enabled ? ["rsvp", "RSVP"] : null,
    data.guestbook?.enabled ? ["guestbook", "Wishes"] : null,
  ].filter(Boolean);

  $("nav").innerHTML = links
    .map(([id, label]) => `<a href="${sectionHref(id)}">${escapeHtml(label)}</a>`)
    .join("");
}

function renderFamilies(data) {
  const sides = data.families.sides
    .map(
      (side) => `
        <article class="family-card">
          <img class="bloom" src="${assetUrl("assets/decor/marigold.svg")}" alt="" />
          <p class="section-kicker">${escapeHtml(side.label)}</p>
          <h3>${escapeHtml(side.parents)}</h3>
          <p class="muted">${escapeHtml(side.note)}</p>
        </article>
      `
    )
    .join("");

  $("families").innerHTML = `
    <div class="wrap">
      <div class="invite-card">
        <p class="script">You're Invited</p>
        ${divider()}
        <p class="lede">${escapeHtml(data.families.intro)}</p>
      </div>
      <p class="section-kicker">Invitation</p>
      <h2>${escapeHtml(data.families.heading)}</h2>
      ${divider()}
      <div class="family-grid">${sides}</div>
    </div>
  `;
}

function eventMapLink(event, fallbackLabel) {
  const mapUrl = String(event.mapUrl || "").trim();
  if (!mapUrl) return "";

  const label = event.mapLabel || fallbackLabel || "Open in Maps";
  return `<a class="map-btn" href="${escapeHtml(mapUrl)}" target="_blank" rel="noreferrer">${escapeHtml(label)}</a>`;
}

function renderEvents(data) {
  const garland = assetUrl("assets/decor/arch-garland.svg");
  const cards = data.events.items
    .map(
      (event, index) => `
        <div class="arch tone-${index % 4}">
          <article class="arch-card event-card">
            <img class="arch-garland" src="${garland}" alt="" />
            <h3>${escapeHtml(event.name)}</h3>
            <p class="when">${escapeHtml(event.dateDisplay)}</p>
            <p class="time">${escapeHtml(event.timeDisplay)}</p>
            <p class="note">${escapeHtml(event.note)}</p>
            <p class="venue">${escapeHtml(event.venue)}</p>
            <p class="muted address">${escapeHtml(event.address)}</p>
            ${eventMapLink(event, data.events.mapLabel)}
          </article>
        </div>
      `
    )
    .join("");

  $("events").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Save these dates</p>
      <h2>${escapeHtml(data.events.heading)}</h2>
      ${divider()}
      <div class="event-grid">${cards}</div>
    </div>
  `;
}

function renderGallery(data) {
  if (!data.gallery?.enabled) {
    $("gallery").hidden = true;
    return;
  }

  const photos = data.gallery.photos
    .map(
      (photo, index) => `
        <button class="gallery-item" type="button" data-index="${index}">
          <img src="${escapeHtml(assetUrl(photo.src))}" alt="${escapeHtml(photo.alt)}" />
          <span>${escapeHtml(photo.caption)}</span>
        </button>
      `
    )
    .join("");

  $("gallery").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Gallery</p>
      <h2>${escapeHtml(data.gallery.heading)}</h2>
      ${divider()}
      <p class="lede">${escapeHtml(data.gallery.intro)}</p>
      <div class="gallery-grid">${photos}</div>
    </div>
  `;

  $("gallery").querySelectorAll(".gallery-item").forEach((button) => {
    button.addEventListener("click", () => {
      const photo = data.gallery.photos[Number(button.dataset.index)];
      $("lightbox-image").src = assetUrl(photo.src);
      $("lightbox-image").alt = photo.alt;
      $("lightbox-caption").textContent = photo.caption;
      $("lightbox").showModal();
    });
  });
}

function renderCountdownShell(data) {
  $("countdown").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Countdown</p>
      <h2>${escapeHtml(data.countdown.heading)}</h2>
      ${divider()}
      <div class="countdown-grid" id="countdown-grid">
        <div class="countdown-cell" id="cell-days"><strong id="cd-days">0</strong><span>Days</span></div>
        <div class="countdown-cell" id="cell-hours"><strong id="cd-hours">0</strong><span>Hours</span></div>
        <div class="countdown-cell" id="cell-mins"><strong id="cd-mins">0</strong><span>Minutes</span></div>
        <div class="countdown-cell" id="cell-secs"><strong id="cd-secs">0</strong><span>Seconds</span></div>
      </div>
      <p class="lede" id="countdown-complete" hidden>${escapeHtml(data.countdown.completeMessage)}</p>
      <div class="calendar" id="calendar"></div>
    </div>
  `;
}

function updateCountdown(data) {
  const target = weddingDateTime(data).getTime();
  const diff = target - Date.now();

  if (diff <= 0) {
    $("countdown-grid").hidden = true;
    $("countdown-complete").hidden = false;
    return;
  }

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  const previous = $("cd-secs").textContent;

  $("cd-days").textContent = String(days);
  $("cd-hours").textContent = String(hours).padStart(2, "0");
  $("cd-mins").textContent = String(mins).padStart(2, "0");
  $("cd-secs").textContent = String(secs).padStart(2, "0");

  if (previous !== $("cd-secs").textContent) {
    $("cell-secs").classList.remove("is-tick");
    void $("cell-secs").offsetWidth;
    $("cell-secs").classList.add("is-tick");
  }
}

function renderCalendar(data) {
  const wedding = new Date(`${data.wedding.date}T00:00:00`);
  const year = wedding.getFullYear();
  const month = wedding.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const cells = [
    ...labels.map((label) => `<span class="dow">${label}</span>`),
    ...Array.from({ length: startOffset }, () => "<span></span>"),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const day = index + 1;
      const isWedding = day === wedding.getDate();
      return `<span class="${isWedding ? "is-wedding" : ""}">${day}</span>`;
    }),
  ];

  $("calendar").innerHTML = `
    <div class="arch cal-arch">
      <div class="arch-card">
        <h3>${wedding.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
        <div class="calendar-grid">${cells.join("")}</div>
      </div>
    </div>
  `;
}

function renderDetails(data) {
  const schedule = data.schedule.items
    .map(
      (item) => `
        <li>
          <time>${escapeHtml(item.time)}</time>
          <span>${escapeHtml(item.title)}</span>
        </li>
      `
    )
    .join("");

  $("details").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">${escapeHtml(data.venue.heading)}</p>
      <h2>How To Reach</h2>
      <div class="arch arch-wide">
        <article class="arch-card detail-card">
          <img class="arch-garland" src="${assetUrl("assets/decor/arch-garland.svg")}" alt="" />
          <div class="venue-head">
            <h3>${escapeHtml(data.venue.name)}</h3>
            <p>${escapeHtml(data.venue.address)}</p>
            <p class="note">${escapeHtml(data.venue.note)}</p>
            <a class="map-btn" href="${escapeHtml(data.venue.mapUrl)}" target="_blank" rel="noreferrer">${escapeHtml(data.venue.mapLabel)}</a>
          </div>
          <div class="detail-block">
            <h4>${escapeHtml(data.dressCode.heading)} · ${escapeHtml(data.dressCode.value)}</h4>
            <p class="muted">${escapeHtml(data.dressCode.note)}</p>
          </div>
          <div class="detail-block">
            <h4>${escapeHtml(data.schedule.heading)}</h4>
            <p class="muted">${escapeHtml(data.schedule.dateDisplay)}</p>
            <ul class="schedule-list">${schedule}</ul>
          </div>
        </article>
      </div>
    </div>
  `;
}

function renderRsvp(data) {
  if (!data.rsvp?.enabled) {
    $("rsvp").hidden = true;
    return;
  }

  const eventChecks = data.events.items
    .map(
      (event) => `
        <label>
          <input type="checkbox" name="events" value="${escapeHtml(event.name)}" />
          ${escapeHtml(event.name)}
        </label>
      `
    )
    .join("");

  $("rsvp").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Reply</p>
      <h2>${escapeHtml(data.rsvp.heading)}</h2>
      ${divider()}
      <p class="lede">${escapeHtml(data.rsvp.intro)}</p>
      <form class="panel" id="rsvp-form">
        <label>${escapeHtml(data.rsvp.fields.name)}
          <input name="name" required maxlength="80" />
        </label>
        <label>${escapeHtml(data.rsvp.fields.guests)}
          <input name="guests" type="number" min="1" max="12" value="1" required />
        </label>
        <fieldset>
          <legend>${escapeHtml(data.rsvp.fields.attending)}</legend>
          <div class="choice-row">
            <label><input type="radio" name="attending" value="yes" checked /> ${escapeHtml(data.rsvp.fields.attendingYes)}</label>
            <label><input type="radio" name="attending" value="no" /> ${escapeHtml(data.rsvp.fields.attendingNo)}</label>
          </div>
        </fieldset>
        <fieldset>
          <legend>${escapeHtml(data.rsvp.fields.events)}</legend>
          <div class="event-checks">${eventChecks}</div>
        </fieldset>
        <label>${escapeHtml(data.rsvp.fields.message)}
          <textarea name="message" maxlength="400"></textarea>
        </label>
        <button class="btn" type="submit">Send RSVP</button>
        <p class="form-status" id="rsvp-status"></p>
      </form>
    </div>
  `;

  $("rsvp-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: form.get("name"),
      guests: form.get("guests"),
      attending: form.get("attending"),
      events: form.getAll("events"),
      message: form.get("message"),
      savedAt: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem(RSVP_KEY) || "[]");
    existing.push(payload);
    localStorage.setItem(RSVP_KEY, JSON.stringify(existing));
    event.currentTarget.reset();
    $("rsvp-status").textContent = data.rsvp.successMessage;
  });
}

function loadGuestbook(data) {
  const stored = JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || "[]");
  return [...stored, ...(data.guestbook.seed || [])];
}

function renderGuestbookEntries(data) {
  const entries = loadGuestbook(data)
    .map(
      (entry) => `
        <article class="wish">
          <strong>${escapeHtml(entry.name)}</strong>
          <time datetime="${escapeHtml(entry.date)}">${escapeHtml(formatDate(entry.date))}</time>
          <p>${escapeHtml(entry.message)}</p>
        </article>
      `
    )
    .join("");

  $("guestbook-list").innerHTML = entries;
}

function renderGuestbook(data) {
  if (!data.guestbook?.enabled) {
    $("guestbook").hidden = true;
    return;
  }

  $("guestbook").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Wishes</p>
      <h2>${escapeHtml(data.guestbook.heading)}</h2>
      ${divider()}
      <p class="lede">${escapeHtml(data.guestbook.intro)}</p>
      <form class="panel" id="guestbook-form">
        <label>Name
          <input name="name" required maxlength="80" placeholder="${escapeHtml(data.guestbook.namePlaceholder)}" />
        </label>
        <label>Message
          <textarea name="message" required maxlength="400" placeholder="${escapeHtml(data.guestbook.messagePlaceholder)}"></textarea>
        </label>
        <button class="btn" type="submit">${escapeHtml(data.guestbook.submitLabel)}</button>
      </form>
      <div class="guestbook-list" id="guestbook-list"></div>
    </div>
  `;

  renderGuestbookEntries(data);

  $("guestbook-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const stored = JSON.parse(localStorage.getItem(GUESTBOOK_KEY) || "[]");
    stored.unshift({
      name: form.get("name"),
      message: form.get("message"),
      date: new Date().toISOString().slice(0, 10),
    });
    localStorage.setItem(GUESTBOOK_KEY, JSON.stringify(stored));
    event.currentTarget.reset();
    renderGuestbookEntries(data);
  });
}

function renderGift(data) {
  if (!data.gift?.enabled) {
    $("gift").hidden = true;
    return;
  }

  const showDetails = data.gift.showDetails !== false && Array.isArray(data.gift.details) && data.gift.details.length;
  const details = showDetails
    ? data.gift.details
        .map((item) => `<p><strong>${escapeHtml(item.label)}:</strong> ${escapeHtml(item.value)}</p>`)
        .join("")
    : "";

  $("gift").innerHTML = `
    <div class="wrap">
      <p class="section-kicker">Gifts</p>
      <h2>${escapeHtml(data.gift.heading)}</h2>
      ${divider()}
      <p class="lede">${escapeHtml(data.gift.message)}</p>
      ${
        showDetails
          ? `<button class="btn btn-ghost" type="button" id="gift-toggle">${escapeHtml(data.gift.revealLabel)}</button>
      <div class="gift-details" id="gift-details">${details}</div>`
          : ""
      }
    </div>
  `;

  if (showDetails) {
    $("gift-toggle").addEventListener("click", () => {
      $("gift-details").classList.toggle("is-open");
    });
  }
}

function renderFooter(data) {
  $("footer").innerHTML = `
    <div class="toran" aria-hidden="true"></div>
    <p class="script">With love &amp; blessings</p>
    <p class="signoff">${escapeHtml(data.footer.line)}</p>
    ${divider()}
    <p class="couple">${escapeHtml(data.couple.displayName)}</p>
    <p>${escapeHtml(data.wedding.dateDisplay)} · ${escapeHtml(data.wedding.city)}</p>
    ${hashtagMarkup(data)}
  `;
}

function bindLightbox() {
  $("lightbox").querySelector(".lightbox-close").addEventListener("click", () => {
    $("lightbox").close();
  });
}

function createPetals() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const field = $("petals");
  const count = window.innerWidth < 760 ? 12 : 22;
  field.innerHTML = Array.from({ length: count }, (_, index) => {
    const left = (index * 17 + 8) % 100;
    const delay = -((index * 1.7) % 14);
    const duration = 11 + (index % 6);
    const size = 0.5 + (index % 4) * 0.12;
    return `<span class="petal p${index % 3}" style="left:${left}%;animation-delay:${delay}s;animation-duration:${duration}s;--s:${size}"></span>`;
  }).join("");
}

function observeReveals() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  items.forEach((item) => observer.observe(item));
}

function navSectionLinks() {
  return [...$("nav").querySelectorAll("a")]
    .map((link) => {
      const id = String(link.getAttribute("href") || "").split("#")[1];
      return { link, section: id ? document.getElementById(id) : null };
    })
    .filter((item) => item.section && !item.section.hidden);
}

function updateActiveNav() {
  const items = navSectionLinks();
  if (!items.length) return;

  const nav = $("nav");
  const marker = window.scrollY + (nav?.offsetHeight || 0) + 28;
  const hero = $("hero");
  const onHero = Boolean(hero) && window.scrollY < hero.offsetHeight - 90;
  let active = items[0];

  items.forEach((item) => {
    if (item.section.offsetTop <= marker) active = item;
  });

  items.forEach(({ link }) => {
    const isActive = !onHero && link === active.link;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });

  if (!onHero && active && nav) {
    const left = active.link.offsetLeft - (nav.clientWidth - active.link.offsetWidth) / 2;
    nav.scrollTo({ left: Math.max(0, left), behavior: "smooth" });
  }
}

function bindNavHighlight() {
  updateActiveNav();
  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  $("nav").addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    window.setTimeout(updateActiveNav, 80);
  });
}

function setScrollHintPinned(pinned) {
  const hint = document.querySelector(".scroll-hint");
  if (!hint) return;
  hint.classList.toggle("is-pinned", pinned);
}

function startAutoScroll() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setScrollHintPinned(true);
  if (reduced) return;

  let stopped = false;
  let frame = 0;
  let last = 0;
  const speed = 34;
  const startDelay = 2400;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    window.cancelAnimationFrame(frame);
    document.documentElement.classList.remove("is-auto-scrolling");
    setScrollHintPinned(window.scrollY < 40);
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("pointerdown", stop);
    window.removeEventListener("keydown", onKey);
  };

  const onKey = (event) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Spacebar"].includes(event.key)) {
      stop();
    }
  };

  window.addEventListener("wheel", stop, { passive: true });
  window.addEventListener("touchstart", stop, { passive: true });
  window.addEventListener("pointerdown", stop);
  window.addEventListener("keydown", onKey);

  window.setTimeout(() => {
    if (stopped) return;
    document.documentElement.classList.add("is-auto-scrolling");
    setScrollHintPinned(false);
    last = performance.now();

    const step = (now) => {
      if (stopped) return;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const next = Math.min(max, window.scrollY + speed * delta);
      window.scrollTo(0, next);
      updateActiveNav();
      if (next >= max - 1) {
        stop();
        return;
      }
      frame = window.requestAnimationFrame(step);
    };

    frame = window.requestAnimationFrame(step);
  }, startDelay);
}

function enterInvitation(musicPlayer) {
  const opening = $("opening");
  if (opening.classList.contains("is-opening")) return;
  opening.classList.add("is-opening");
  musicPlayer.show();
  musicPlayer.play();

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => {
    opening.hidden = true;
    $("app").hidden = false;
    observeReveals();
    window.scrollTo(0, 0);
    bindNavHighlight();
    startAutoScroll();
  }, reduced ? 0 : 1900);
}

async function init() {
  try {
    if (!INVITE_SLUG) throw new Error("Missing invite path");
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`Could not load ${INVITE_SLUG}.json`);
    const data = await response.json();

    document.title = data.meta.title;
    document.querySelector('meta[name="description"]').setAttribute("content", data.meta.description);

    applyTheme(data.theme);
    renderOpening(data);
    renderHero(data);
    renderNav(data);
    renderFamilies(data);
    renderEvents(data);
    renderGallery(data);
    renderCountdownShell(data);
    renderCalendar(data);
    renderDetails(data);
    renderRsvp(data);
    renderGuestbook(data);
    renderGift(data);
    renderFooter(data);
    bindLightbox();
    createPetals();

    const musicPlayer = createMusicPlayer(data.music || {});
    const hasMusic = await musicPlayer.prepare();
    if (hasMusic) {
      const started = await musicPlayer.play();
      if (!started) musicPlayer.armAutoplay();
    }
    $("enter-invite").addEventListener("click", () => enterInvitation(musicPlayer));

    updateCountdown(data);
    setInterval(() => updateCountdown(data), 1000);

    $("status").hidden = true;
    $("opening").hidden = false;
  } catch (error) {
    $("status").innerHTML = `The invitation could not be loaded. Open <a href="${resolveAssetPath("kuldeep/")}">Kuldeep's invite</a> or <a href="${resolveAssetPath("pragati/")}">Pragati's invite</a>.`;
    console.error(error);
  }
}

init();
