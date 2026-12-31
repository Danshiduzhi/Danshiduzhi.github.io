(() => {
  "use strict";

  const root = document.documentElement;
  const english = root.lang.startsWith("en");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const localPreview = location.protocol === "file:";
  root.classList.add("js");
  // Let direct links land instantly before enabling smooth in-page navigation.
  window.addEventListener("pageshow", () => requestAnimationFrame(() => root.classList.add("ready")));

  if (!localPreview && typeof document.startViewTransition === "function") {
    const optIn = document.createElement("style");
    optIn.textContent = "@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }";
    document.head.append(optIn);
    // The browser can skip a transition during a rapid navigation or a preference change.
    window.addEventListener("pageswap", (event) => event.viewTransition?.ready.catch(() => {}));
    window.addEventListener("pagereveal", (event) => {
      if (!event.viewTransition) return;
      event.viewTransition.ready.catch(() => {});
      root.classList.remove("page-intro");
    });
  }

  // Use real page links so switching languages also works without JavaScript.
  const languageLinks = [...document.querySelectorAll(".language-switch a[data-language-link]")];
  const header = document.querySelector(".site-header");
  const languageSections = [...document.querySelectorAll("main > section[id], [data-project], #huaikathon, #jihua-internship, #github-projects, #process, #faq")];

  const chapters = document.querySelector(".chapter-bar");
  const chapterIds = [...document.querySelectorAll(".chapter-bar .work-links a")].map(a => a.hash.slice(1));
  const projects = document.getElementById("projects");
  const projectGroups = new Map();
  let group;
  for (const section of languageSections) {
    if (!projects?.contains(section)) continue;
    if (chapterIds.includes(section.id)) group = section.id;
    if (group) projectGroups.set(section, group);
  }

  function groupFor(section) {
    return projectGroups.get(section) || section?.id;
  }

  function visibleSection() {
    const headerEnd = header?.getBoundingClientRect().bottom || 0;
    const bar = chapters?.getBoundingClientRect();
    const line = headerEnd + (bar && bar.top <= headerEnd + 1 && bar.bottom > headerEnd ? bar.height : 0) + Math.min(72, innerHeight * .1);
    if (window.scrollY + innerHeight >= root.scrollHeight - 2) return document.getElementById("contact") || languageSections.at(-1);
    let active;
    let preceding;
    for (const section of languageSections) {
      const rect = section.getBoundingClientRect();
      if (rect.top > line) continue;
      if (rect.bottom > line) {
        if (active?.id === location.hash.slice(1) && active.parentElement === section.parentElement) continue;
        active = section;
      }
      if (projectGroups.has(section)) preceding = section;
    }
    return active === projects && preceding ? preceding : active;
  }

  const sectionLinks = [...document.querySelectorAll("[data-section-link]")].map((link) => ({
    link,
    section: document.getElementById(link.hash.slice(1)),
  }));
  const projectLinks = [...document.querySelectorAll('.work-links a[href^="#"]')];
  let readingFrame = 0;
  let previousProgress = "";
  let previousSection;

  function updateReadingPosition() {
    readingFrame = 0;
    const range = root.scrollHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, range > 0 ? window.scrollY / range : 0)).toFixed(4);
    const active = visibleSection();
    if (progress !== previousProgress) {
      root.style.setProperty("--reading-progress", progress);
      previousProgress = progress;
    }
    if (active === previousSection) return;
    previousSection = active;
    sectionLinks.forEach(({ link, section }) => {
      if (active && section?.contains(active)) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    const projectGroup = groupFor(active);
    projectLinks.forEach((link) => {
      if (projectGroup === link.hash.slice(1)) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function queueReadingUpdate() {
    if (!readingFrame) readingFrame = requestAnimationFrame(updateReadingPosition);
  }

  window.addEventListener("scroll", queueReadingUpdate, { passive: true });
  window.addEventListener("resize", queueReadingUpdate, { passive: true });
  document.addEventListener("toggle", queueReadingUpdate, true);
  document.addEventListener("load", queueReadingUpdate, true);
  queueReadingUpdate();

  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  document.querySelectorAll(".hero, .project-scene, .heritage-scene, .aerospace-scene").forEach((scene) => {
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    scene.addEventListener("pointermove", (event) => {
      if (reducedMotion.matches || !finePointer.matches) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = scene.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width - .5;
        const y = (pointerY - bounds.top) / bounds.height - .5;
        scene.style.setProperty("--media-x", `${(x * 18).toFixed(2)}px`);
        scene.style.setProperty("--media-y", `${(y * 12).toFixed(2)}px`);
      });
    });
    scene.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      frame = 0;
      scene.style.removeProperty("--media-x");
      scene.style.removeProperty("--media-y");
    });
  });

  function languageDestination(link, hash) {
    const destination = new URL(link.href);
    destination.hash = hash;
    return destination;
  }

  function keepLanguageAnchor() {
    const hash = window.location.hash;
    const validHash = document.getElementById(hash.slice(1)) ? hash : "";
    languageLinks.forEach((link) => {
      link.href = languageDestination(link, validHash).href;
    });
  }

  keepLanguageAnchor();
  window.addEventListener("hashchange", keepLanguageAnchor);
  let languageLeaving = false;
  languageLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const anchor = document.getElementById(location.hash.slice(1));
      const current = visibleSection();
      const bounds = anchor?.getBoundingClientRect();
      const anchored = bounds && current?.id !== "contact" && bounds.top < innerHeight && bounds.bottom > header.offsetHeight
        && !anchor.matches("main > section");
      const section = anchored && !(current && anchor.contains(current)) ? anchor : current;
      const hash = section && section.id !== "top" ? section.id : "";
      const destination = languageDestination(link, hash);
      link.href = destination.href;
      if (!localPreview || reducedMotion.matches) return;
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (languageLeaving) return;
      languageLeaving = true;
      root.classList.add("language-leaving");
      window.setTimeout(() => location.assign(destination.href), 140);
    });
  });
  window.addEventListener("pageshow", () => {
    languageLeaving = false;
    root.classList.remove("language-leaving");
  });

  if (!reducedMotion.matches) {
    if (!location.hash || location.hash === "#top") root.classList.add("page-intro");
    if ("IntersectionObserver" in window) {
      const enter = new IntersectionObserver((entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("is-entering");
          enter.unobserve(target);
        }
      }, { threshold: .18 });
      document.querySelectorAll(".section-intro, .belief-statement, .belief-goal, .belief-story, .project-scene, .heritage-scene, .feature-copy, .prototype-intro, .tools-title, .printhead-view, #aerospace, .awards-section-heading, .awards-profile-copy, .award-result, .repository-heading")
        .forEach((section) => enter.observe(section));
      reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) {
          enter.disconnect();
          root.classList.remove("page-intro");
          document.querySelectorAll(".is-entering").forEach((element) => element.classList.remove("is-entering"));
        }
      });
    }
  }

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (menuButton && nav) {
    const menuIcon = menuButton.querySelector("use");
    const menuLabel = menuButton.querySelector("[data-menu-label]");
    function setMenu(open) {
      const label = english ? (open ? "Close navigation" : "Open navigation") : (open ? "关闭导航" : "打开导航");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", label);
      nav.classList.toggle("is-open", open);
      menuIcon?.setAttribute("href", open ? "#x" : "#menu");
      if (menuLabel) menuLabel.textContent = english ? (open ? "Close" : "Menu") : (open ? "关闭" : "菜单");
    }

    menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
    document.addEventListener("click", ({ target }) => {
      if (!nav.classList.contains("is-open")) return;
      if (nav.contains(target) && target.closest("a")) setMenu(false);
      if (!nav.contains(target) && !menuButton.contains(target)) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenu(false);
        menuButton.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (getComputedStyle(menuButton).display === "none") setMenu(false);
    }, { passive: true });
  }

  const directory = document.querySelector("#work-directory");
  const browse = document.querySelector(".index-switch");
  if (browse && typeof directory?.showModal === "function") {
    const closeIndex = directory.querySelector("[data-index-close]");
    const destinations = directory.querySelectorAll(".directory-grid a");
    browse.hidden = false;
    browse.addEventListener("click", () => {
      const active = visibleSection();
      destinations.forEach(link => {
        if (link.hash.slice(1) === active?.id) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      directory.showModal();
      closeIndex.focus({ preventScroll: true });
      const here = directory.querySelector("[aria-current]") ||
        directory.querySelector(`a[href="#${groupFor(active)}"]`);
      directory.scrollTop = here ? here.offsetTop - directory.clientHeight * .45 : 0;
    });
    closeIndex.addEventListener("click", () => directory.close());
    directory.addEventListener("click", event => {
      if (event.target === directory) {
        const { left, top, right, bottom } = directory.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) directory.close();
      }
      const link = event.target.closest("a");
      if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      directory.close();
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
      target.addEventListener("blur", () => target.removeAttribute("tabindex"), { once: true });
    });
  }

  const chartSection = document.querySelector("[data-chart-script]");
  if (chartSection) {
    function loadCharts() {
      const script = document.createElement("script");
      script.src = chartSection.dataset.chartScript;
      document.head.append(script);
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadCharts();
      }, { rootMargin: "500px" });
      observer.observe(chartSection);
    } else {
      loadCharts();
    }
  }

  const finder = document.querySelector(".find-model");
  if (finder) {
    const booth = document.getElementById("ocp-photo");
    finder.hidden = false;
    finder.addEventListener("click", () => {
      const focused = booth.classList.toggle("model-focus");
      finder.setAttribute("aria-pressed", String(focused));
      if (focused && booth.getBoundingClientRect().top < header.offsetHeight) {
        booth.scrollIntoView({ block: "center", behavior: reducedMotion.matches ? "instant" : "smooth" });
      }
    });
  }

  const demo = document.getElementById("beam-demo");
  if (demo) {
    const range = demo.querySelector("#load-x");
    const presets = demo.querySelectorAll("button[data-x]");
    const position = demo.querySelector("#beam-x");
    const left = demo.querySelector("#reaction-a");
    const right = demo.querySelector("#reaction-b");
    const peak = demo.querySelector("#moment-max");
    const curve = demo.querySelector("#moment-curve");

    // Simply supported 4 m span, one 500 N point load. The diagram uses 80 px for 500 N·m.
    function solveBeam() {
      const x = range.valueAsNumber;
      const b = 500 * x / 4;
      const a = 500 - b;
      const moment = Number((a * x).toFixed(2));
      position.textContent = x.toFixed(1);
      left.textContent = a;
      right.textContent = b;
      peak.textContent = moment;
      demo.style.setProperty("--point", x * 25 + "%");
      curve.setAttribute("d", `M0 82L${x * 100} ${82 - moment * .16}L400 82`);
      range.setAttribute("aria-valuetext", english
        ? `${x} m from A. Reactions A ${a} N, B ${b} N. Peak bending moment ${moment} N·m.`
        : `距 A 端 ${x} 米，支反力 A 端 ${a} 牛，B 端 ${b} 牛，最大弯矩 ${moment} 牛米。`);
      presets.forEach(button => button.setAttribute("aria-pressed", String(x === Number(button.dataset.x))));
    }

    range.addEventListener("input", solveBeam);
    presets.forEach(button => button.addEventListener("click", () => {
      range.value = button.dataset.x;
      solveBeam();
    }));
    solveBeam();
    demo.querySelectorAll("[hidden]").forEach(element => { element.hidden = false; });
  }

  const dialog = document.getElementById("photo-dialog");
  const photoImage = dialog?.querySelector("[data-photo-image]");
  const caption = dialog?.querySelector("[data-photo-caption]");
  const closePhoto = dialog?.querySelector("[data-photo-close]");
  const previousPhoto = dialog?.querySelector("[data-photo-prev]");
  const nextPhoto = dialog?.querySelector("[data-photo-next]");
  const count = dialog?.querySelector("[data-photo-count]");

  if (typeof dialog?.showModal === "function" && photoImage && caption && closePhoto && previousPhoto && nextPhoto && count) {
    let photos = [];
    let index = 0;
    let opener;
    let photoAnimation;
    let currentPhoto = 0;
    let swipeStart = null;

    function renderPhoto(animate = false) {
      const photo = photos[index];
      const alt = photo.dataset.photoAlt || photo.querySelector("img")?.alt || "";
      const revision = ++currentPhoto;
      photoAnimation?.cancel();
      photoImage.alt = alt;
      photoImage.src = photo.href;
      const description = photo.closest("figure")?.querySelector("figcaption")?.textContent.trim();
      caption.textContent = description || alt;
      count.textContent = english ? `Photo ${index + 1} / ${photos.length}` : `照片 ${index + 1} / ${photos.length}`;
      previousPhoto.hidden = nextPhoto.hidden = photos.length < 2;
      previousPhoto.disabled = nextPhoto.disabled = photos.length < 2;
      if (animate && !reducedMotion.matches && typeof photoImage.animate === "function") {
        photoImage.decode().then(() => {
          if (!dialog.open || revision !== currentPhoto || reducedMotion.matches) return;
          photoAnimation = photoImage.animate(
            [{ opacity: .58, transform: "scale(.99)" }, { opacity: 1, transform: "none" }],
            { duration: 220, easing: "ease-out" },
          );
        }).catch(() => {});
      }
    }

    function stepPhoto(direction) {
      if (photos.length < 2) return;
      index = (index + direction + photos.length) % photos.length;
      renderPhoto(true);
    }

    document.querySelectorAll("a[data-photo]").forEach((link) => {
      link.setAttribute("aria-haspopup", "dialog");
      link.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const group = link.closest("[data-photo-group]");
        photos = group ? [...group.querySelectorAll("a[data-photo]")] : [link];
        index = photos.indexOf(link);
        renderPhoto();
        dialog.showModal();
        event.preventDefault();
        opener = link;
        closePhoto.focus();
      });
    });

    closePhoto.addEventListener("click", () => dialog.close());
    previousPhoto.addEventListener("click", () => stepPhoto(-1));
    nextPhoto.addEventListener("click", () => stepPhoto(1));
    photoImage.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "touch" || !event.isPrimary || photos.length < 2) return;
      swipeStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
      photoImage.setPointerCapture(event.pointerId);
    });
    photoImage.addEventListener("pointerup", (event) => {
      if (!swipeStart || swipeStart.id !== event.pointerId) return;
      const x = event.clientX - swipeStart.x;
      const y = event.clientY - swipeStart.y;
      swipeStart = null;
      if (Math.abs(x) > 48 && Math.abs(x) > Math.abs(y) * 1.3) stepPhoto(x < 0 ? 1 : -1);
    });
    photoImage.addEventListener("pointercancel", () => { swipeStart = null; });
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      stepPhoto(event.key === "ArrowLeft" ? -1 : 1);
    });
    dialog.addEventListener("click", ({ target }) => {
      if (target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      swipeStart = null;
      photoAnimation?.cancel();
      opener?.focus({ preventScroll: true });
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) photoAnimation?.cancel();
    });
  }

  const toast = document.querySelector(".toast");
  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2200);
  }

  async function copyText(value) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(value);
        return;
      } catch {
        // Fall back when the browser denies Clipboard API access.
      }
    }
    const previousFocus = document.activeElement;
    const field = document.createElement("textarea");
    field.value = value;
    field.readOnly = true;
    field.style.cssText = "position:fixed;inset:0 auto auto 0;opacity:0;pointer-events:none";
    document.body.append(field);
    try {
      field.select();
      if (!document.execCommand("copy")) throw new Error("Clipboard unavailable");
    } finally {
      field.remove();
      previousFocus?.focus({ preventScroll: true });
    }
  }

  const copyTimers = new WeakMap();
  document.querySelectorAll("button[data-copy-value], #copy-booking").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copyValue || document.getElementById("booking-message")?.textContent.trim();
      if (!value) return;
      try {
        await copyText(value);
        showToast(english ? "Copied to clipboard" : "已复制到剪贴板");
        button.classList.add("is-copied");
        window.clearTimeout(copyTimers.get(button));
        copyTimers.set(button, window.setTimeout(() => button.classList.remove("is-copied"), 1800));
      } catch {
        showToast(english ? "Could not copy. Please select the text and copy it manually." : "复制未成功，请选中文字后手动复制。");
      }
    });
  });
})();
