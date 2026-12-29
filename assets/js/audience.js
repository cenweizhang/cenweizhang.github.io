// The GitHub Action publishes only aggregate counts. No GoatCounter credentials
// or individual visitor records are available to this component.
(() => {
  const section = document.getElementById("audience");
  if (!section) return;
  const find = (selector) => section.querySelector(selector);
  const sky = find("#sky"),
    marks = find("#marks"),
    canvas = find("#land"),
    tip = find("#readout");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const list = find("#locations"),
    filter = find("#filter"),
    rows = find("#location-list"),
    announce = find("#live-status");
  const views = find("#views"),
    regions = find("#regions"),
    updated = find(".aud-updated");
  const buttons = [...section.querySelectorAll("[data-period]")],
    listButton = find(".list-toggle");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fmt = (n) => n.toLocaleString("en-US");
  const label = (p) => fmt(p.count) + (p.count === 1 ? " page view" : " page views");
  const keys = ["7", "30", "all"];
  let map, snapshot, grid, lookup, animation;
  let period = "all",
    pin = null,
    active = null,
    ranked = [],
    mapped = new Map();
  let revision = 0;
  const star =
    '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path fill="currentColor" stroke="var(--global-bg-color)" stroke-width=".7" d="M0-12C1.4-3.1 2.6-1.7 10.9 0C2.5 1.5 1.4 3 0 12C-1.5 3-2.7 1.4-10.9 0C-2.5-1.5-1.4-3 0-12Z"/><path d="M0-5C.5-1.2 1-.6 4.5 0C1 .6 .5 1.2 0 5C-.5 1.2-1 .6-4.5 0C-1-.6-.5-1.2 0-5Z" fill="#ffe0a4"/></svg>';

  async function read(url) {
    const timeout = new AbortController();
    const timer = setTimeout(() => timeout.abort(), 7000);
    try {
      const response = await fetch(url, { signal: timeout.signal, referrerPolicy: "no-referrer", credentials: "omit" });
      if (!response.ok) throw new Error("Data unavailable");
      return await response.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function loadStats() {
    for (const url of [section.dataset.stats, section.dataset.backup]) {
      try {
        const data = await read(url);
        const valid = (n) => Number.isSafeInteger(n) && n >= 0;
        if (!Number.isFinite(Date.parse(data.updated))) continue;
        if (
          keys.every((key) => {
            const { total, countries } = data.ranges[key];
            return valid(total) && countries && typeof countries === "object" && !Array.isArray(countries) && Object.values(countries).every(valid);
          })
        )
          return data;
      } catch {
        /* Retry through the public mirror if the primary host is unavailable. */
      }
    }
    return null;
  }

  function draw() {
    const colors = getComputedStyle(section);
    const width = canvas.clientWidth;
    const paint = (selected, color) => {
      ctx.beginPath();
      const radius = grid.step * (selected ? 0.365 : width < 520 ? 0.335 : 0.303);
      for (const [i, j, id] of grid.dots) {
        if ((id === active?.id) !== selected) continue;
        const x = i * grid.step + 2.5,
          y = j * grid.step + 2.5;
        ctx.moveTo(x + radius, y);
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
      }
      ctx.fillStyle = colors.getPropertyValue(color).trim();
      ctx.fill();
    };
    ctx.clearRect(0, 0, 1000, 420);
    paint(false, "--dust");
    if (active) paint(true, "--focusmap");
  }

  function resize() {
    const width = sky.clientWidth,
      height = sky.clientHeight;
    if (!width || !height) return;
    const next = width < 520 ? map.small : map.large;
    if (grid !== next) {
      grid = next;
      // Index dots by row and column. IDs refer to the full map, not the filtered list.
      lookup = new Map(grid.dots.map(([x, y, id]) => [x + 256 * y, id]));
    }
    const dpr = Math.min(3, Math.max(window.devicePixelRatio || 1, 2));
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(canvas.width / 1000, 0, 0, canvas.height / 420, 0, 0);
    for (const p of ranked) {
      const strength = Math.sqrt(p.count / ranked[0].count);
      p.size = (strength > 0.25 ? 9.5 + 19 * strength : 5.5 + 11 * strength) * Math.max(0.59, Math.pow(width / 1000, 0.79));
      p.el.style.setProperty("--diam", p.size + "px");
      p.el.toggleAttribute("data-strong", strength > 0.36);
      p.el.toggleAttribute("data-small", strength <= 0.25);
    }
    draw();
    locate();
  }

  function locate() {
    if (!active) return;
    const x = (active.x / 1000) * sky.clientWidth,
      y = (active.y / 420) * sky.clientHeight;
    const box = tip.getBoundingClientRect(),
      gap = active.size * 0.5 + 12;
    const left = Math.max(0, Math.min(x - box.width / 2, sky.clientWidth - box.width));
    const under = y + sky.getBoundingClientRect().top - gap - box.height < 85 || (y < box.height + gap - 6 && sky.clientWidth < 600);
    tip.classList.toggle("under", under);
    tip.style.left = left + "px";
    tip.style.top = (under ? y + gap : y - gap - box.height) + "px";
    tip.style.setProperty("--triangle", Math.max(10, Math.min(box.width - 10, x - left)) + "px");
  }
  function highlight(p) {
    if (active === p) return;
    active?.el.classList.remove("active");
    active = p;
    tip.hidden = !p;
    if (p) {
      p.el.classList.add("active");
      tip.querySelector("b").textContent = p.name;
      tip.querySelector("span").textContent = label(p);
      locate();
    }
    draw();
  }
  function tabTo(p) {
    for (const a of ranked) a.el.tabIndex = a === p ? 0 : -1;
  }
  function select(p) {
    pin?.el.setAttribute("aria-pressed", "false");
    pin = p;
    if (p) {
      p.el.setAttribute("aria-pressed", "true");
      tabTo(p);
      announce.textContent = p.name + ", " + label(p);
    }
    highlight(p);
  }
  function hit(e) {
    if (!ranked.length || !grid) return null;
    const rect = sky.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000,
      y = ((e.clientY - rect.top) / rect.height) * 420;
    const distance = (p) => Math.hypot(p.x - x, p.y - y);
    const nearest = ranked.reduce((a, b) => (distance(a) < distance(b) ? a : b));
    if ((distance(nearest) * rect.width) / 1000 <= Math.max(e.pointerType === "touch" ? 15 : 9, nearest.size * 0.67)) return nearest;
    const id = lookup.get(Math.round((x - 2.5) / grid.step) + 256 * Math.round((y - 2.5) / grid.step));
    return mapped.get(id) || null;
  }
  function marker(p, k) {
    const el = document.createElement("button");
    p.el = el;
    el.type = "button";
    el.className = "mark";
    el.style.left = p.x / 10 + "%";
    el.style.top = p.y / 4.2 + "%";
    el.style.setProperty("--wait", 110 + ((k * 123 + Math.floor(p.x)) % 620) + "ms");
    el.style.setProperty("--tempo", 6 + (k % 7) * 1.1 + "s");
    el.style.setProperty("--offset", -k * 0.87 + "s");
    el.innerHTML = '<span class="orb"><span class="ambience"></span><span class="pulse"></span><span class="gem">' + star + "</span></span>";
    el.setAttribute("aria-label", p.name + ", " + label(p));
    el.setAttribute("aria-pressed", "false");
    el.addEventListener("focus", () => highlight(p));
    el.addEventListener("blur", () => highlight(pin));
    el.addEventListener("keydown", (e) => {
      if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      const dir = /Down|Right/.test(e.key) ? 1 : -1;
      const next = ranked[(k + ranked.length + dir) % ranked.length];
      tabTo(next);
      next.el.focus({ preventScroll: true });
    });
    el.addEventListener("click", (e) => {
      e.stopPropagation();
      select(pin === p ? null : p);
    });
    return el;
  }

  function changeRange(key, animate = true) {
    select(null);
    period = key;
    const { countries, total } = snapshot.ranges[key];
    for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.period === key));
    ranked = map.places
      .map((p, i) => ({ ...p, id: i + 1, count: countries[p.code] || 0 }))
      .filter((p) => p.count > 0)
      .sort((a, b) => b.count - a.count);
    mapped = new Map(ranked.map((p) => [p.id, p]));
    marks.replaceChildren(...ranked.map(marker));
    tabTo(ranked[0]);
    listButton.disabled = !ranked.length;
    regions.textContent = ranked.length;
    resize();
    const previous = Number(views.textContent.replace(/,/g, ""));
    cancelAnimationFrame(animation);
    if (!animate || reduce.matches || !Number.isFinite(previous)) views.textContent = fmt(total);
    else {
      const start = performance.now();
      const tick = (now) => {
        const u = Math.min(1, Math.max(0, (now - start) / 395));
        views.textContent = fmt(Math.round(previous + (total - previous) * (1 - (1 - u) ** 3)));
        if (u < 1) animation = requestAnimationFrame(tick);
      };
      animation = requestAnimationFrame(tick);
    }
    const summary = (key === "all" ? "All time" : "Last " + key + " days") + " · " + fmt(total) + " page views";
    find("#selection-label").textContent = summary;
    if (animate) announce.textContent = ranked.length + " countries and regions. " + summary;
  }

  function showRows() {
    const term = filter.value.trim().toLowerCase();
    const matches = ranked.filter((p) => p.name.toLowerCase().includes(term) || p.code.toLowerCase() === term);
    rows.replaceChildren();
    rows.scrollTop = 0;
    if (!matches.length) rows.textContent = "No matches for this time range.";
    for (const p of matches) {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "result-row";
      const name = document.createElement("span"),
        count = document.createElement("span");
      name.textContent = p.name;
      count.textContent = fmt(p.count);
      row.append(name, count);
      row.addEventListener("click", () => {
        list.close();
        select(p);
        sky.scrollIntoView({ block: "nearest", behavior: "instant" });
        locate();
      });
      rows.append(row);
    }
  }

  function listen() {
    sky.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const p = hit(e);
      sky.toggleAttribute("data-hit", !!p);
      highlight(p || pin);
    });
    sky.addEventListener("pointerleave", () => {
      sky.removeAttribute("data-hit");
      highlight(pin);
    });
    sky.addEventListener("click", (e) => {
      const p = hit(e);
      select(p === pin ? null : p);
    });
    document.addEventListener("pointerdown", (e) => {
      if (!sky.contains(e.target) && !list.contains(e.target) && !e.target.closest("#light-toggle")) select(null);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !list.open) select(null);
    });
    for (const b of buttons)
      b.addEventListener("click", () => {
        if (b.dataset.period !== period) changeRange(b.dataset.period);
      });
    filter.addEventListener("input", showRows);
    filter.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        rows.querySelector("button")?.click();
      }
    });
    listButton.addEventListener("click", () => {
      select(null);
      filter.value = "";
      showRows();
      list.showModal();
      filter.focus();
    });
    find(".close-modal").addEventListener("click", () => list.close());
    list.addEventListener("click", (e) => {
      if (e.target !== list) return;
      const b = list.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom) list.close();
    });
    window.addEventListener("scroll", locate, { passive: true });
    new ResizeObserver(resize).observe(sky);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => section.classList.toggle("is-visible", entry.isIntersecting)).observe(section);
    } else section.classList.add("is-visible");
  }

  // Keep the last working map during outages. A missing first snapshot never
  // looks like zero traffic and doesn't block the rest of the homepage.
  async function refresh() {
    if (document.hidden || list.open) return;
    const data = await loadStats();
    if (!data || Date.parse(data.updated) <= revision || list.open) return;
    if (!map) {
      try {
        map = await read(section.dataset.map);
      } catch {
        return;
      }
      section.hidden = false;
      listen();
    }
    snapshot = data;
    revision = Date.parse(data.updated);
    updated.dateTime = data.updated;
    updated.textContent =
      "Updated " +
      new Date(revision).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
    changeRange(period, false);
  }
  refresh();
  setInterval(refresh, 60 * 60 * 1000);
  document.addEventListener("visibilitychange", () => {
    if (Date.now() - revision > 3600000) refresh();
  });
})();
