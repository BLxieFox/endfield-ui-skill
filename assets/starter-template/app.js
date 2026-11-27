(() => {
  "use strict";

  const body = document.body;
  const sections = [...document.querySelectorAll(".panel")];
  const navItems = [...document.querySelectorAll("[data-nav]")];
  const loader = document.getElementById("loader");
  const loaderBar = document.getElementById("loader-bar");
  const loaderPercent = document.getElementById("loader-percent");
  const loaderStatus = document.getElementById("loader-status");
  const transition = document.getElementById("transition");
  const hudCurrent = document.getElementById("hud-current");
  const hudProgress = document.getElementById("hud-progress");
  const toast = document.getElementById("toast");
  const clock = document.getElementById("clock");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;

  let activeIndex = 0;
  let transitionLock = false;
  let ready = false;
  let toastTimer = 0;
  let pageContent = null;

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const escapeHtml = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const contentReady = (async () => {
    try {
      const response = await fetch("/api/content", { cache: "no-store" });
      if (!response.ok) throw new Error("API unavailable");
      return await response.json();
    } catch {
      try {
        const response = await fetch("./content.json", { cache: "no-store" });
        return response.ok ? await response.json() : null;
      } catch {
        return null;
      }
    }
  })();

  function lineBreaks(value) {
    return String(value ?? "")
      .split(/\r?\n/)
      .map((line) => escapeHtml(line))
      .join("<br>");
  }

  function highlightWords(text, words) {
    let output = escapeHtml(text);
    (Array.isArray(words) ? words : [])
      .filter(Boolean)
      .forEach((word) => {
        const safeWord = escapeHtml(word);
        output = output.replace(safeWord, `<span>${safeWord}</span>`);
      });
    return output;
  }

  function projectTitleMarkup(title) {
    return escapeHtml(title)
      .split(/\n|\s+/)
      .filter(Boolean)
      .join("<br>");
  }

  function applyContent(nextContent) {
    if (!nextContent?.site) return;
    pageContent = nextContent;
    const { site, nav, hero, profile, skills, experience, work, contact, appearance } = nextContent;

    document.title = site.title || document.title;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content", site.description || "");

    if (appearance) {
      const rootStyle = document.documentElement.style;
      if (appearance.accent) rootStyle.setProperty("--yellow", appearance.accent);
      if (appearance.paper) rootStyle.setProperty("--paper", appearance.paper);
      if (appearance.ink) rootStyle.setProperty("--ink", appearance.ink);
      if (appearance.night) rootStyle.setProperty("--night", appearance.night);
    }

    const brandWord = document.querySelector(".brand__word");
    if (brandWord) brandWord.innerHTML = `${escapeHtml(site.brandCn)}<br>${escapeHtml(site.brandEn)}`;
    const loaderTitle = document.querySelector(".loader h2");
    if (loaderTitle) loaderTitle.textContent = site.brandEn || site.nameEnFirst;

    const navLabels = [...document.querySelectorAll(".rail-nav__label")];
    navLabels.forEach((label, index) => {
      if (nav?.[index]?.label) label.textContent = nav[index].label;
    });

    const railMail = document.querySelector(".rail__mail");
    if (railMail) {
      railMail.textContent = site.email;
      railMail.href = `mailto:${site.email}`;
    }
    const railStatus = document.querySelector(".rail__readout span:nth-child(2)");
    if (railStatus) railStatus.textContent = site.status;
    const edition = document.querySelector(".rail__edition");
    if (edition) edition.textContent = site.edition;

    const topSpans = document.querySelectorAll(".topline > span");
    if (topSpans[0]) topSpans[0].textContent = site.topLabel;
    if (topSpans[1]) topSpans[1].textContent = site.topCenter;
    if (topSpans[2]) topSpans[2].innerHTML = `${escapeHtml(site.topLocation)} <b>${escapeHtml(site.timezone)}</b>`;

    if (hero) {
      const kicker = document.querySelector(".eyebrow > span:first-child");
      if (kicker) kicker.textContent = hero.kicker;
      const availability = document.querySelector(".eyebrow__status");
      if (availability) availability.innerHTML = `<i></i> ${escapeHtml(hero.availability)}`;
      const role = document.querySelector(".hero-role");
      if (role) role.textContent = hero.role;
      const nameCn = document.querySelector(".hero-name__cn");
      if (nameCn) nameCn.textContent = site.nameCn;
      const nameEn = document.querySelector(".hero-name__en");
      if (nameEn) nameEn.innerHTML = `${escapeHtml(site.nameEnFirst)}<br><i>${escapeHtml(site.nameEnSecond)}</i>`;
      const statement = document.querySelector(".hero-statement");
      if (statement) {
        statement.innerHTML = `${escapeHtml(hero.sloganFirst)}<br>${escapeHtml(hero.sloganSecond)}<span>${escapeHtml(hero.sloganAccent)}</span>`;
      }

      const primaryButton = document.querySelector(".button--dark span");
      if (primaryButton) primaryButton.textContent = hero.primaryAction;
      const secondaryButton = document.querySelector(".button--ghost span");
      if (secondaryButton) secondaryButton.textContent = hero.secondaryAction;
      const secondaryLink = document.querySelector(".button--ghost");
      if (secondaryLink) secondaryLink.href = `mailto:${site.email}`;

      const badge = document.querySelectorAll(".hero-badge span, .hero-badge strong, .hero-badge small");
      if (badge[0]) badge[0].textContent = hero.badgeLabel;
      if (badge[1]) badge[1].textContent = hero.badgeYear;
      if (badge[2]) badge[2].textContent = hero.badgeNote;
      const callout = document.querySelectorAll(".hero-callout > span:not(.hero-callout__plus)");
      if (callout[0]) callout[0].innerHTML = `${escapeHtml(hero.calloutTitle)}<br>${escapeHtml(hero.calloutSubtitle)}`;
      const heroDot = document.querySelector(".dot-title--hero");
      if (heroDot) heroDot.dataset.dotText = hero.dotWord;

      const marqueeTrack = document.querySelector(".hero-marquee__track");
      if (marqueeTrack) {
        const items = Array.isArray(hero.marquee) ? hero.marquee : [];
        const sequence = items
          .map((item) => `<span>${escapeHtml(item)}</span><i>✳</i>`)
          .join("");
        marqueeTrack.innerHTML = `${sequence}${sequence}`;
      }
    }

    if (profile) {
      const section = document.getElementById("profile");
      section.querySelector(".section-kicker").textContent = profile.kicker;
      section.querySelector(".section-heading h2").innerHTML = `${escapeHtml(profile.title)}<span>.</span>`;
      section.querySelector(".section-heading__note").innerHTML = lineBreaks(profile.note);
      const dot = section.querySelector(".dot-title--profile");
      if (dot) dot.dataset.dotText = profile.dotWord;
      const spec = section.querySelector(".profile-spec");
      if (spec) {
        spec.innerHTML = (profile.spec || [])
          .map(
            (item, index) =>
              `<span>${escapeHtml(item.label)}</span><strong${index === 2 ? ' class="accent-text"' : ""}>${escapeHtml(item.value)}</strong>`
          )
          .join("");
      }
      const lead = section.querySelector(".profile-lead");
      if (lead) {
        lead.innerHTML = `${highlightWords(profile.leadLineOne, profile.highlightWords)}<br>${highlightWords(profile.leadLineTwo, profile.highlightWords)}`;
      }
      section.querySelector(".profile-body").textContent = profile.body;
      const stats = section.querySelector(".profile-stats");
      if (stats) {
        stats.innerHTML = (profile.stats || [])
          .map((item) => `<div><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.label)}</span></div>`)
          .join("");
      }
      section.querySelector(".profile-manifesto span").textContent = profile.manifestoLabel;
      section.querySelector(".profile-manifesto p").textContent = profile.manifesto;
    }

    if (skills) {
      const section = document.getElementById("skills");
      section.querySelector(".section-kicker").textContent = skills.kicker;
      section.querySelector(".section-heading h2").innerHTML = `${escapeHtml(skills.title)}<span>.</span>`;
      section.querySelector(".section-heading__note").innerHTML = lineBreaks(skills.note);
      const list = section.querySelector(".skills-list");
      if (list) {
        list.innerHTML = (skills.items || [])
          .map(
            (item) => `
              <article class="skill-row" data-skill="${escapeHtml(item.number)}">
                <span class="skill-row__num">${escapeHtml(item.number)}</span>
                <div class="skill-row__title">
                  <strong>${escapeHtml(item.title)}</strong>
                  <small>${escapeHtml(item.subtitle)}</small>
                </div>
                <p>${escapeHtml(item.description)}</p>
                <span class="skill-row__value">${escapeHtml(item.value)}</span>
                <i class="skill-row__arrow">↗</i>
              </article>
            `
          )
          .join("");
      }
      const radarHead = section.querySelectorAll(".capability-panel__head span");
      if (radarHead[0]) radarHead[0].textContent = skills.radarTitle;
      if (radarHead[1]) radarHead[1].textContent = skills.radarMeta;
      const radarCore = section.querySelector(".radar__core");
      if (radarCore) {
        radarCore.innerHTML = `<strong>${escapeHtml(skills.radarScore)}</strong><span>${escapeHtml(skills.radarScoreLabel)}</span>`;
      }
      const legend = section.querySelector(".capability-panel__legend");
      if (legend) {
        legend.innerHTML = (skills.radarLegend || []).map((item) => `<span>${escapeHtml(item)}</span>`).join("");
      }
      const ticker = section.querySelector(".yellow-ticker");
      if (ticker) {
        ticker.innerHTML = (skills.ticker || [])
          .map((item) => `<span>${escapeHtml(item)}</span><b>×</b>`)
          .join("");
      }
    }

    if (experience) {
      const section = document.getElementById("experience");
      section.querySelector(".section-kicker").textContent = experience.kicker;
      section.querySelector(".section-heading h2").innerHTML = `${escapeHtml(experience.title)}<span>.</span>`;
      section.querySelector(".section-heading__note").innerHTML = lineBreaks(experience.note);
      const orbitYear = section.querySelector(".experience-orbit__year");
      if (orbitYear) orbitYear.textContent = experience.orbitYear;
      const orbitLabel = section.querySelector(".experience-orbit > p");
      if (orbitLabel) orbitLabel.innerHTML = lineBreaks(experience.orbitLabel);
      const orbitNodes = section.querySelectorAll(".experience-orbit__node");
      orbitNodes.forEach((node, index) => {
        const value = experience.orbitNodes?.[index];
        node.textContent = value || "";
        node.hidden = !value;
      });
      const list = section.querySelector(".experience-list");
      if (list) {
        list.innerHTML = (experience.items || [])
          .map(
            (item) => `
              <article class="experience-item reveal">
                <span class="experience-item__year">${escapeHtml(item.year)}</span>
                <div>
                  <h3>${escapeHtml(item.title)}</h3>
                  <p>${escapeHtml(item.description)}</p>
                </div>
                <span class="experience-item__no">${escapeHtml(item.index)}</span>
              </article>
            `
          )
          .join("");
      }
      const footer = section.querySelectorAll(".experience-footer span");
      if (footer[0]) footer[0].textContent = experience.footerLeft;
      if (footer[1]) footer[1].innerHTML = `${escapeHtml(experience.footerRight)} <i>→</i>`;
    }

    if (work) {
      const section = document.getElementById("work");
      section.querySelector(".section-kicker").textContent = work.kicker;
      section.querySelector(".section-heading h2").innerHTML = `${escapeHtml(work.title)}<span>.</span>`;
      section.querySelector(".section-heading__note").innerHTML = lineBreaks(work.note);
      const detailLink = section.querySelector(".work-copy__controls a");
      if (detailLink) {
        detailLink.innerHTML = `${escapeHtml(work.detailLink)} ↗`;
        detailLink.href = work.articles?.[0]?.url || "#contact";
      }
      rebuildProjects(work.articles || []);
    }

    if (contact) {
      const section = document.getElementById("contact");
      const topLabels = section.querySelectorAll(".contact-top span");
      if (topLabels[0]) topLabels[0].textContent = contact.topLabel;
      if (topLabels[1]) topLabels[1].textContent = contact.endLabel;
      const kicker = section.querySelector(".contact-kicker");
      if (kicker) kicker.textContent = contact.kicker;
      const title = section.querySelector(".contact-title-wrap h2");
      if (title) {
        const lines = [contact.titleLineOne, contact.titleLineTwo, contact.titleLineThree];
        title.innerHTML = lines
          .map((line, index) =>
            String(index + 1) === String(contact.highlightLine)
              ? `<span>${escapeHtml(line)}</span>`
              : escapeHtml(line)
          )
          .join("<br>");
      }
      const dot = section.querySelector(".dot-title--contact");
      if (dot) dot.dataset.dotText = contact.dotWord;
      const emailLinks = section.querySelectorAll('a[href^="mailto:"]');
      emailLinks.forEach((link) => {
        link.href = `mailto:${contact.email}`;
      });
      const mailText = section.querySelector(".contact-mail span");
      if (mailText) mailText.textContent = contact.email.toUpperCase();
      const copyButton = document.getElementById("copy-mail");
      if (copyButton) {
        copyButton.textContent = contact.copyLabel;
        copyButton.dataset.copy = contact.email;
      }
      const socials = section.querySelector(".contact-footer div");
      if (socials) {
        socials.innerHTML = (contact.socials || [])
          .map((item) => `<a href="${escapeHtml(item.url)}" target="${String(item.url).startsWith("#") ? "_self" : "_blank"}" rel="noreferrer">${escapeHtml(item.label)}</a>`)
          .join("");
      }
      const footer = section.querySelectorAll(".contact-footer > span");
      if (footer[0]) footer[0].textContent = contact.copyright;
      if (footer[1]) footer[1].textContent = contact.footerNote;
    }

    dotTitles.forEach((dotTitle, index) => {
      const selector = [".dot-title--hero", ".dot-title--profile", ".dot-title--contact"][index];
      const canvas = document.querySelector(selector);
      if (canvas?.dataset.dotText) dotTitle.setText(canvas.dataset.dotText);
    });
  }

  function updateClock() {
    if (!clock) return;
    const time = new Intl.DateTimeFormat("zh-CN", {
      timeZone: "Asia/Shanghai",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(new Date());
    clock.textContent = time;
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  function indexFromHash() {
    const hash = window.location.hash.replace("#", "");
    const found = sections.findIndex((section) => section.id === hash);
    return found >= 0 ? found : 0;
  }

  function setSectionActive(index, replay = false) {
    const target = clamp(index, 0, sections.length - 1);
    activeIndex = target;

    sections.forEach((section, sectionIndex) => {
      const isActive = sectionIndex === target;
      if (!isActive) {
        section.classList.remove("is-inview");
        return;
      }

      if (replay) section.classList.remove("is-inview");
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => section.classList.add("is-inview"));
      });
    });

    body.dataset.theme = sections[target].dataset.theme || "paper";
    navItems.forEach((item) => {
      const isActive = Number(item.dataset.nav) === target;
      item.classList.toggle("is-active", isActive);
      if (item.closest(".rail-nav")) {
        if (isActive) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      }
    });

    if (hudCurrent) hudCurrent.textContent = String(target + 1).padStart(2, "0");
    if (hudProgress) hudProgress.style.width = `${((target + 1) / sections.length) * 100}%`;
  }

  function updateHash(index) {
    const section = sections[index];
    if (!section) return;
    try {
      window.history.replaceState(null, "", `#${section.id}`);
    } catch {
      // Local file previews can block history updates; the page still works.
    }
  }

  async function goToSection(index, options = {}) {
    const targetIndex = clamp(index, 0, sections.length - 1);
    if (!ready || transitionLock || targetIndex === activeIndex) return;

    const direction = targetIndex > activeIndex ? "down" : "up";
    body.dataset.scrollDirection = direction;
    transition.dataset.direction = direction;
    const transitionReadout = transition.querySelector(".transition__readout");
    if (transitionReadout) {
      transitionReadout.textContent = direction === "down" ? "SECTOR SHIFT ↓" : "SECTOR RETURN ↑";
    }

    const isMobile = window.innerWidth <= 900 || reduceMotion;
    if (isMobile) {
      sections[targetIndex].scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
      setSectionActive(targetIndex, options.replay);
      updateHash(targetIndex);
      return;
    }

    transitionLock = true;
    transition.classList.remove("is-active");
    void transition.offsetWidth;
    transition.classList.add("is-active");

    await wait(325);
    sections[targetIndex].scrollIntoView({ behavior: "auto", block: "start" });
    setSectionActive(targetIndex, true);
    updateHash(targetIndex);

    await wait(690);
    transition.classList.remove("is-active");
    transitionLock = false;
  }

  navItems.forEach((item) => {
    item.addEventListener("click", (event) => {
      const targetIndex = Number(item.dataset.nav);
      if (Number.isFinite(targetIndex)) {
        event.preventDefault();
        goToSection(targetIndex);
      }
    });
  });

  window.addEventListener(
    "wheel",
    (event) => {
      if (!ready || window.innerWidth <= 900 || reduceMotion) return;
      if (event.ctrlKey) return;
      if (Math.abs(event.deltaY) < 8) return;
      event.preventDefault();
      if (transitionLock) return;
      const direction = event.deltaY > 0 ? 1 : -1;
      const targetIndex = activeIndex + direction;
      if (targetIndex >= 0 && targetIndex < sections.length) goToSection(targetIndex);
    },
    { passive: false }
  );

  window.addEventListener("keydown", (event) => {
    if (!ready || window.innerWidth <= 900) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    const nextKeys = ["ArrowDown", "PageDown", " "];
    const prevKeys = ["ArrowUp", "PageUp"];

    if (nextKeys.includes(event.key)) {
      event.preventDefault();
      goToSection(activeIndex + 1);
    }
    if (prevKeys.includes(event.key)) {
      event.preventDefault();
      goToSection(activeIndex - 1);
    }
    if (event.key === "Home") {
      event.preventDefault();
      goToSection(0);
    }
    if (event.key === "End") {
      event.preventDefault();
      goToSection(sections.length - 1);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      const winner = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!winner) return;
      const index = sections.indexOf(winner.target);
      if (index < 0 || index === activeIndex) return;
      body.dataset.scrollDirection = index > activeIndex ? "down" : "up";
      if (!transitionLock || window.innerWidth <= 900) setSectionActive(index);
    },
    { threshold: [0.45, 0.7, 0.9] }
  );

  sections.forEach((section) => observer.observe(section));

  window.addEventListener("hashchange", () => {
    const index = indexFromHash();
    if (index !== activeIndex) goToSection(index);
  });

  // Loading sequence
  async function boot() {
    const loadedContent = await contentReady;
    if (loadedContent) applyContent(loadedContent);

    const statusMessages = [
      [0, "INITIALIZING CORE"],
      [24, "LOADING VISUAL MEMORY"],
      [53, "CALIBRATING DOT MATRIX"],
      [77, "LINKING PROFILE DATA"],
      [94, "READY"],
    ];
    const duration = reduceMotion ? 220 : 1650;
    const start = performance.now();

    await new Promise((resolve) => {
      function tick(now) {
        const progress = clamp((now - start) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.round(eased * 100);
        if (loaderBar) loaderBar.style.width = `${value}%`;
        if (loaderPercent) loaderPercent.textContent = `${String(value).padStart(3, "0")}%`;
        if (loaderStatus) {
          const current = [...statusMessages].reverse().find(([threshold]) => value >= threshold);
          loaderStatus.textContent = current?.[1] || statusMessages[0][1];
        }
        if (progress < 1) window.requestAnimationFrame(tick);
        else resolve();
      }
      window.requestAnimationFrame(tick);
    });

    await wait(reduceMotion ? 0 : 180);
    loader?.classList.add("is-leaving");
    body.classList.remove("is-loading");
    body.classList.add("is-ready");
    ready = true;

    const initialIndex = indexFromHash();
    if (initialIndex > 0) {
      sections[initialIndex].scrollIntoView({ behavior: "auto", block: "start" });
    }
    setSectionActive(initialIndex, true);

    await wait(reduceMotion ? 0 : 950);
    if (loader) loader.hidden = true;
    dotTitles.forEach((dotTitle) => dotTitle.refresh());
  }

  // Custom cursor
  const cursor = document.querySelector(".cursor");
  const cursorLabel = cursor?.querySelector(".cursor__label");
  let cursorX = -100;
  let cursorY = -100;
  let cursorFrame = 0;

  function drawCursor() {
    cursorFrame = 0;
    if (!cursor) return;
    cursor.style.setProperty("--cursor-x", `${cursorX}px`);
    cursor.style.setProperty("--cursor-y", `${cursorY}px`);
  }

  window.addEventListener(
    "pointermove",
    (event) => {
      cursorX = event.clientX;
      cursorY = event.clientY;
      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(drawCursor);

      const hoverTarget = event.target.closest("[data-cursor], a, button");
      if (!cursor || !hoverTarget) {
        cursor?.classList.remove("is-hovering");
        return;
      }

      cursor.classList.add("is-hovering");
      if (cursorLabel) {
        const customLabel = hoverTarget.closest("[data-cursor]")?.dataset.cursor;
        cursorLabel.textContent = customLabel || (hoverTarget.matches("a, button") ? "OPEN" : "VIEW");
      }
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    cursor?.classList.remove("is-hovering");
  });

  // Full-screen dot field
  class DotField {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.points = [];
      this.pointer = { x: -1000, y: -1000 };
      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.lastDraw = 0;
      this.frame = 0;
      this.onResize = this.onResize.bind(this);
      this.render = this.render.bind(this);
      window.addEventListener("resize", this.onResize, { passive: true });
      window.addEventListener(
        "pointermove",
        (event) => {
          this.pointer.x = event.clientX;
          this.pointer.y = event.clientY;
        },
        { passive: true }
      );
      this.onResize();
      this.frame = window.requestAnimationFrame(this.render);
    }

    onResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.points = [];
      const spacing = this.width < 700 ? 24 : 27;
      for (let y = 16; y < this.height; y += spacing) {
        for (let x = 16; x < this.width; x += spacing) {
          this.points.push({ x, y });
        }
      }
    }

    render(time) {
      if (this.width === 0 || this.height === 0) {
        this.frame = window.requestAnimationFrame(this.render);
        return;
      }

      if (time - this.lastDraw > 32) {
        this.lastDraw = time;
        const theme = body.dataset.theme;
        const lightMode = theme === "paper" || theme === "yellow";
        const baseColor = lightMode ? "17, 19, 18" : "245, 243, 235";
        const accentColor = lightMode ? "17, 19, 18" : "255, 242, 0";
        const ctx = this.ctx;
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        ctx.clearRect(0, 0, this.width, this.height);
        const scanY = ((time * 0.035) % (this.height + 180)) - 90;
        const radius = this.width < 700 ? 95 : 145;

        this.points.forEach((point, index) => {
          const dx = point.x - this.pointer.x;
          const dy = point.y - this.pointer.y;
          const distance = Math.hypot(dx, dy);
          const force = distance < radius ? Math.pow(1 - distance / radius, 2) : 0;
          const offset = force * 9;
          const offsetX = distance > 0 ? (dx / distance) * offset : 0;
          const offsetY = distance > 0 ? (dy / distance) * offset : 0;
          const nearScan = Math.abs(point.y - scanY) < 2.3;
          const slowPulse = 0.04 * Math.sin(time * 0.0007 + index * 0.35);
          const size = 0.65 + force * 1.35 + (nearScan ? 0.5 : 0);

          ctx.beginPath();
          ctx.fillStyle = nearScan
            ? `rgba(${accentColor}, ${lightMode ? 0.5 : 0.65})`
            : `rgba(${baseColor}, ${0.12 + force * 0.38 + slowPulse})`;
          ctx.arc(point.x + offsetX, point.y + offsetY, size, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      this.frame = window.requestAnimationFrame(this.render);
    }
  }

  // Canvas-rendered dot typography, sampled from real font glyphs.
  class DotTitle {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.text = canvas.dataset.dotText || "DOT";
      this.dots = [];
      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.startedAt = 0;
      this.start = this.start.bind(this);
      this.resize = this.resize.bind(this);
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) this.start();
        },
        { threshold: 0.1 }
      );
      this.observer.observe(canvas.closest(".panel") || canvas);
      this.resizeObserver = new ResizeObserver(this.resize);
      this.resizeObserver.observe(canvas);
    }

    color() {
      if (this.canvas.classList.contains("dot-title--profile")) return "255, 242, 0";
      if (this.canvas.classList.contains("dot-title--contact")) return "17, 19, 18";
      return "17, 19, 18";
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.width = Math.round(rect.width);
      this.height = Math.round(rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.buildDots();
      if (this.startedAt) this.render(performance.now(), true);
    }

    buildDots() {
      const offscreen = document.createElement("canvas");
      offscreen.width = this.width;
      offscreen.height = this.height;
      const sampleCtx = offscreen.getContext("2d", { willReadFrequently: true });
      if (!sampleCtx) return;

      const fontSize = Math.min(this.height * 0.94, this.width / Math.max(this.text.length * 0.59, 2.2));
      sampleCtx.clearRect(0, 0, this.width, this.height);
      sampleCtx.fillStyle = "#000";
      sampleCtx.textAlign = "center";
      sampleCtx.textBaseline = "middle";
      sampleCtx.font = `900 ${fontSize}px "Roboto Black Local", "Arial Black", sans-serif`;
      sampleCtx.fillText(this.text, this.width / 2, this.height * 0.53);

      let data;
      try {
        data = sampleCtx.getImageData(0, 0, this.width, this.height).data;
      } catch {
        data = null;
      }

      this.dots = [];
      if (!data) return;
      const gap = this.width < 500 ? 4 : 5;
      for (let y = 0; y < this.height; y += gap) {
        for (let x = 0; x < this.width; x += gap) {
          const alpha = data[(y * this.width + x) * 4 + 3];
          if (alpha > 110) {
            this.dots.push({
              x,
              y,
              delay: (x / this.width) * 0.65 + Math.random() * 0.24,
              size: 0.75 + Math.random() * 0.65,
            });
          }
        }
      }
    }

    start() {
      if (!this.dots.length) this.resize();
      if (!this.dots.length) {
        document.fonts?.ready.then(() => {
          this.resize();
          this.startedAt = performance.now();
          this.render(this.startedAt);
        });
        return;
      }
      this.startedAt = performance.now();
      this.render(this.startedAt);
    }

    refresh() {
      if (reduceMotion) {
        this.startedAt = performance.now() - 1500;
        this.render(performance.now(), true);
        return;
      }
      this.startedAt = performance.now();
      this.render(this.startedAt);
    }

    setText(text) {
      const nextText = String(text || "").trim();
      if (!nextText || nextText === this.text) return;
      this.text = nextText;
      this.canvas.dataset.dotText = nextText;
      this.dots = [];
      this.resize();
      this.refresh();
    }

    render(now, force = false) {
      if (!this.startedAt || !this.dots.length) return;
      const elapsed = now - this.startedAt;
      const progress = reduceMotion ? 1 : clamp(elapsed / 1350, 0, 1);
      const ctx = this.ctx;
      const color = this.color();
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);

      this.dots.forEach((dot, index) => {
        const local = clamp((progress - dot.delay) / 0.7, 0, 1);
        if (local <= 0) return;
        const wave = Math.sin(elapsed * 0.0025 + dot.x * 0.04) * 2.2 * (1 - local);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${color}, ${0.18 + local * 0.72})`;
        ctx.arc(dot.x, dot.y + wave, dot.size * (0.3 + local * 0.7), 0, Math.PI * 2);
        ctx.fill();

        if (index % 31 === 0 && local > 0.8) {
          ctx.fillStyle = `rgba(${color}, ${0.13 + 0.09 * Math.sin(elapsed * 0.003 + index)})`;
          ctx.fillRect(dot.x + 3, dot.y + 3, 1, 1);
        }
      });

      if ((progress < 1 || force) && !reduceMotion) {
        window.requestAnimationFrame((nextNow) => this.render(nextNow));
      }
    }
  }

  if (!reduceMotion) new DotField(document.getElementById("dot-field"));
  const dotTitles = [...document.querySelectorAll(".dot-title")].map((canvas) => new DotTitle(canvas));

  window.addEventListener("message", (event) => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type === "SY_PREVIEW" && event.data.content) {
      applyContent(event.data.content);
    }
  });

  // Subtle pointer parallax in the hero.
  const hero = document.getElementById("home");
  const heroVisual = hero?.querySelector(".hero-visual");
  const portraitWrap = hero?.querySelector(".portrait-wrap");
  const orbit = hero?.querySelector(".orbit");
  const heroDotTitle = hero?.querySelector(".dot-title--hero");

  hero?.addEventListener(
    "pointermove",
    (event) => {
      if (!finePointer || reduceMotion) return;
      const rect = hero.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (heroVisual) heroVisual.style.transform = `translate3d(${x * 5}px, ${y * 4}px, 0)`;
      if (portraitWrap) {
        portraitWrap.style.transform = `translate3d(${x * 13}px, ${y * 9}px, 0) rotate(${-0.45 + x * 0.5}deg)`;
      }
      if (orbit) orbit.style.transform = `translate3d(${x * -18}px, ${y * -14}px, 0)`;
      if (heroDotTitle) heroDotTitle.style.transform = `translate3d(${x * 20}px, ${y * 12}px, 0)`;
    },
    { passive: true }
  );

  hero?.addEventListener(
    "pointerleave",
    () => {
      if (reduceMotion) return;
      if (heroVisual) heroVisual.style.transform = "";
      if (portraitWrap) portraitWrap.style.transform = "";
      if (orbit) orbit.style.transform = "";
      if (heroDotTitle) heroDotTitle.style.transform = "";
    },
    { passive: true }
  );

  // Project viewer
  let projects = [
    {
      title: "设计系统不是组件清单",
      category: "DESIGN SYSTEM",
      date: "2026.11",
      summary: "真正有效的设计系统，不止是按钮和组件，而是一套让团队持续做出一致决策的共同语言。",
      dotWord: "SYSTEM",
      tags: ["SYSTEM", "PRODUCT", "METHOD"],
      caption: "DESIGN SYSTEMS",
      url: "#contact",
    },
    {
      title: "让滚动成为叙事",
      category: "MOTION & UX",
      date: "2026.09",
      summary: "滚动不是进度条，而是节奏。好的页面动效应该帮助理解内容，而不是要求用户等待它表演。",
      dotWord: "MOTION",
      tags: ["MOTION", "INTERACTION", "RHYTHM"],
      caption: "MOTION PRACTICE",
      url: "#contact",
    },
    {
      title: "建立个人表达系统",
      category: "CREATIVE PRACTICE",
      date: "2026.07",
      summary: "把作品、方法与观点放进同一个可持续更新的档案，比单纯陈列项目更容易形成长期识别度。",
      dotWord: "METHOD",
      tags: ["WRITING", "IDENTITY", "PRACTICE"],
      caption: "PERSONAL PRACTICE",
      url: "#contact",
    },
  ];

  let projectImages = [...document.querySelectorAll(".project-image")];
  let projectThumbs = [...document.querySelectorAll(".work-thumb")];
  const projectTitle = document.getElementById("project-title");
  const projectCategory = document.getElementById("project-category");
  const projectYear = document.getElementById("project-year");
  const projectSummary = document.getElementById("project-summary");
  const projectTags = document.getElementById("project-tags");
  const projectCount = document.getElementById("project-count");
  const projectLabel = document.getElementById("project-visual-label");
  const projectCopy = document.querySelector(".work-copy");
  let projectIndex = 0;

  function renderProject(index, direction = 1) {
    if (!projects.length) return;
    projectIndex = (index + projects.length) % projects.length;
    const project = projects[projectIndex];

    if (projectTitle) projectTitle.innerHTML = projectTitleMarkup(project.title);
    if (projectCategory) projectCategory.textContent = project.category;
    if (projectYear) projectYear.textContent = project.date;
    if (projectSummary) projectSummary.textContent = project.summary;
    if (projectCount) {
      projectCount.textContent = `${String(projectIndex + 1).padStart(2, "0")} / ${String(projects.length).padStart(2, "0")}`;
    }
    if (projectLabel) {
      projectLabel.textContent = `${String(projectIndex + 1).padStart(2, "0")} / ${project.caption}`;
    }
    if (projectTags) {
      projectTags.innerHTML = (project.tags || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("");
    }
    const detailLink = document.querySelector(".work-copy__controls a");
    if (detailLink) detailLink.href = project.url || "#contact";

    projectImages.forEach((image, imageIndex) => {
      image.classList.toggle("is-active", imageIndex === projectIndex);
    });
    projectThumbs.forEach((thumb, thumbIndex) => {
      thumb.classList.toggle("is-active", thumbIndex === projectIndex);
    });

    if (projectCopy && !reduceMotion) {
      projectCopy.animate(
        [
          { opacity: 0.35, transform: `translateX(${direction * 15}px)` },
          { opacity: 1, transform: "translateX(0)" },
        ],
        { duration: 480, easing: "cubic-bezier(.16,1,.3,1)" }
      );
    }
  }

  function bindProjectThumbs() {
    projectThumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        const next = Number(thumb.dataset.project);
        renderProject(next, next >= projectIndex ? 1 : -1);
      });
    });
  }

  function rebuildProjects(nextProjects) {
    projects = Array.isArray(nextProjects) ? nextProjects : [];
    const stack = document.getElementById("project-stack");
    const thumbs = document.getElementById("project-thumbs");
    if (!stack || !thumbs || !projects.length) return;

    stack.innerHTML = projects
      .map(
        (project, index) => `
          <figure class="project-image project-image--matrix${index === 0 ? " is-active" : ""}" data-project="${index}">
            <span class="project-image__grid" aria-hidden="true"></span>
            <span class="project-image__number">${String(index + 1).padStart(2, "0")}</span>
            <strong class="project-matrix-word">${escapeHtml(project.dotWord || project.title)}</strong>
            <span class="project-matrix-meta">${escapeHtml(project.category)}</span>
            <span class="project-matrix-scan" aria-hidden="true"></span>
            <figcaption>${String(index + 1).padStart(2, "0")} / ${escapeHtml(project.caption)}</figcaption>
          </figure>
        `
      )
      .join("");

    thumbs.innerHTML = projects
      .map(
        (project, index) => `
          <button class="work-thumb${index === 0 ? " is-active" : ""}" type="button" data-project="${index}">
            <span class="work-thumb__matrix">${escapeHtml(project.dotWord || project.title)}</span>
            <span><b>${String(index + 1).padStart(2, "0")}</b> ${escapeHtml(project.title)}</span>
          </button>
        `
      )
      .join("");

    projectImages = [...document.querySelectorAll(".project-image")];
    projectThumbs = [...document.querySelectorAll(".work-thumb")];
    bindProjectThumbs();
    projectIndex = 0;
    renderProject(0, 1);
  }

  document.getElementById("project-prev")?.addEventListener("click", () => {
    renderProject(projectIndex - 1, -1);
  });
  document.getElementById("project-next")?.addEventListener("click", () => {
    renderProject(projectIndex + 1, 1);
  });
  bindProjectThumbs();

  if (!reduceMotion) {
    window.setInterval(() => {
      if (document.hidden || activeIndex !== 4 || transitionLock) return;
      renderProject(projectIndex + 1, 1);
    }, 9000);
  }

  // Copy email interaction
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const input = document.createElement("textarea");
      input.value = text;
      input.style.position = "fixed";
      input.style.opacity = "0";
      document.body.appendChild(input);
      input.select();
      const success = document.execCommand("copy");
      input.remove();
      return success;
    }
  }

  document.getElementById("copy-mail")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    const email = button.dataset.copy || "hello@shenyan.design";
    const copied = await copyText(email);
    if (toast) {
      toast.textContent = copied ? "EMAIL COPIED" : "COPY FAILED";
      toast.classList.add("is-visible");
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
    }
    const original = button.textContent;
    button.textContent = copied ? "已复制" : "请手动复制";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1600);
  });

  boot();
})();
