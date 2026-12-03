(() => {
  "use strict";

  const root = document.documentElement;
  const english = root.lang.startsWith("en");
  root.classList.add("js");

  // Use real page links so switching languages also works without JavaScript.
  const languageLinks = [...document.querySelectorAll(".language-switch a[data-language-link]")];
  function keepLanguageAnchor() {
    const hash = window.location.hash;
    const id = hash.slice(1);
    languageLinks.forEach((link) => {
      const destination = new URL(link.href);
      destination.hash = id && document.getElementById(id) ? hash : "";
      link.href = destination.href;
    });
  }
  keepLanguageAnchor();
  window.addEventListener("hashchange", keepLanguageAnchor);
  languageLinks.forEach((link) => link.addEventListener("click", keepLanguageAnchor));

  const menuButton = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (menuButton && nav) {
    function setMenu(open) {
      const label = english ? (open ? "Close navigation" : "Open navigation") : (open ? "关闭导航" : "打开导航");
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", label);
      nav.classList.toggle("is-open", open);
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

    function renderPhoto() {
      const photo = photos[index];
      const alt = photo.querySelector("img")?.alt ?? "";
      photoImage.alt = alt;
      photoImage.src = photo.href;
      const description = photo.closest("figure")?.querySelector("figcaption")?.textContent.trim();
      caption.textContent = description || alt;
      count.textContent = english ? `Photo ${index + 1} / ${photos.length}` : `照片 ${index + 1} / ${photos.length}`;
      previousPhoto.hidden = nextPhoto.hidden = photos.length < 2;
      previousPhoto.disabled = nextPhoto.disabled = photos.length < 2;

    }

    function stepPhoto(direction) {
      if (photos.length < 2) return;
      index = (index + direction + photos.length) % photos.length;
      renderPhoto();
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
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      stepPhoto(event.key === "ArrowLeft" ? -1 : 1);
    });
    dialog.addEventListener("click", ({ target }) => {
      if (target === dialog) dialog.close();
    });
    dialog.addEventListener("close", () => {
      opener?.focus({ preventScroll: true });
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
