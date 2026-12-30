import "./style.css";
import "lenis/dist/lenis.css";
import { lenis, reducedMotion } from "./scroll.ts";
import { copy, type Language } from "./i18n.ts";
import { icon } from "./icons.ts";
import { comparisonTable } from "./comparison.ts";
import { Downloads } from "./downloads.ts";
import "./button-motion.ts";


function detectLanguage(): Language {
  try {
    const saved = localStorage.getItem("slh-language");
    if (saved === "RU" || saved === "EN") return saved;
  } catch {
    /* Storage may be unavailable. */
  }

  const browserLang = (
    typeof navigator !== "undefined"
      ? navigator.language || (navigator.languages && navigator.languages[0]) || ""
      : ""
  ).toLowerCase();

  if (browserLang.startsWith("ru")) {
    return "RU";
  }
  return "EN";
}

let language: Language = detectLanguage();
const downloads = new Downloads(language);
const app = document.querySelector<HTMLDivElement>("#app")!;
window.addEventListener("message", (event) => {
  const frame = document.querySelector<HTMLIFrameElement>(".interactive-launcher-frame");
  if (!frame || event.origin !== window.location.origin || event.source !== frame.contentWindow || event.data?.type !== "slh-demo-window-action") return;
  if (frame.classList.contains("is-expanded")) {
    frame.classList.remove("is-expanded");
    document.body.classList.remove("launcher-demo-expanded");
  } else if (event.data.action === "maximize") {
    frame.classList.add("is-expanded");
    document.body.classList.add("launcher-demo-expanded");
  }
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    document.querySelector(".interactive-launcher-frame")?.classList.remove("is-expanded");
    document.body.classList.remove("launcher-demo-expanded");
  }
});
const sectionIds = ["about", "preview", "benefits", "download"];
let revealObserver: IntersectionObserver;
let navObserver: IntersectionObserver;

function changeLanguage(next: Language) {
  language = next;
  try {
    localStorage.setItem("slh-language", language);
  } catch {
    /* Keep session language. */
  }
  const scroll = window.scrollY;
  render();
  window.scrollTo({ top: scroll, behavior: "instant" });
  document.querySelector<HTMLButtonElement>("#language-switch")!.focus({ preventScroll: true });
}

function setHeaderMenu(trigger: HTMLButtonElement | null) {
  const menu = document.querySelector<HTMLButtonElement>("#menu-switch")!;
  const picker = document.querySelector<HTMLButtonElement>("#language-switch")!;
  menu.setAttribute("aria-expanded", String(trigger === menu));
  picker.setAttribute("aria-expanded", String(trigger === picker));
  document.querySelector("#site-nav")!.classList.toggle("open", trigger === menu);
  document.querySelector<HTMLElement>("#languages")!.hidden = trigger !== picker;
  if (trigger === menu) document.querySelector<HTMLAnchorElement>("#site-nav a")!.focus({ preventScroll: true });
}

function activeTrigger() {
  return document.querySelector<HTMLButtonElement>('.site-header [aria-expanded="true"]');
}

document.addEventListener("click", event => {
  const target = event.target as Element;
  const trigger = target.closest<HTMLButtonElement>("#menu-switch, #language-switch");
  const active = activeTrigger();
  if (trigger || active) setHeaderMenu(active === trigger ? null : trigger);
  const next = target.closest<HTMLButtonElement>("#languages button")?.dataset.language;
  if (next === "RU" || next === "EN") {
    active?.focus({ preventScroll: true });
    if (next !== language) changeLanguage(next);
  }
});

document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const active = activeTrigger();
  if (active) {
    setHeaderMenu(null);
    active.focus({ preventScroll: true });
  }
});
document.addEventListener("focusin", event => {
  if (!(event.target as Element).closest(".site-header") && activeTrigger()) setHeaderMenu(null);
});
matchMedia("(max-width: 960px)").addEventListener("change", () => setHeaderMenu(null));

function render() {
  const t = copy[language];
  document.documentElement.lang = language.toLowerCase();
  document.title = "SLH";
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", t.intro);
  app.innerHTML = `
    <a class="skip-link" href="#about">${t.skip}</a>
    <header class="site-header" id="site-header">
      <div class="header-inner">
        <a class="brand" href="#about" aria-label="Smile LauncHer"><img src="/assets/Smile_LauncHer_logo.png" width="44" height="44" alt=""/><span>Smile LauncHer</span></a>
        <nav id="site-nav" data-lenis-prevent class="site-nav" aria-label="${language === "RU" ? "Навигация по странице" : "Page navigation"}">${sectionIds.map((id, i) => `<a href="#${id}" ${i === 0 ? 'class="active" aria-current="location"' : ""}>${t.nav[i]}</a>`).join("")}</nav>
        <div class="header-actions">
          <div class="language-picker">
            <button id="language-switch" aria-label="${t.language} · ${language}" aria-expanded="false" aria-controls="languages">
              ${icon("globe")}${language}${icon("chevronDown")}
            </button>
            <div id="languages" hidden>
              ${(["RU", "EN"] as const).map(code => `
                <button lang="${code.toLowerCase()}" data-language="${code}" aria-pressed="${code === language}">
                  ${code === "RU" ? "Русский" : "English"}${code === language ? icon("check") : ""}
                </button>`).join("")}
            </div>
          </div>
          <a class="header-download" href="#download">${icon("down")}${t.nav[3]}</a>
          <button id="menu-switch" aria-expanded="false" aria-controls="site-nav" aria-label="${language === "RU" ? "Меню" : "Menu"}">${icon("menu")}${icon("close")}</button>
        </div>
      </div>
    </header>
    <main>
      <section id="about" class="hero section">
        <div class="hero-stage" id="hero-stage">
          <div class="hero-aura" aria-hidden="true"></div>
          <div class="hero-content" id="hero-content">
            <p class="eyebrow hero-eyebrow hero-reveal-item" id="hero-eyebrow"><span class="tiny-square"></span>${t.tagline}</p>
            <div class="hero-logo-box" id="hero-logo-box">
              <img class="hero-logo" id="hero-logo" src="/assets/SLHmain.png" alt="Smile LauncHer — SLH" width="1682" height="500" fetchpriority="high" />
            </div>
            <div class="hero-reveal-block" id="hero-reveal-block">
              <h1>${t.title}<br/><span>${t.titleAccent}</span></h1>
              <p class="hero-description">${t.intro}</p>
              <div class="hero-buttons">
                <a class="button primary" href="#download">${icon("down")}${t.download}</a>
                <a class="button secondary" href="https://github.com/slhmc/slh">${icon("github")}GitHub${icon("arrow")}</a>
                <a class="button secondary" href="#preview">${icon("play")}${t.try}</a>
              </div>
              <ul class="trust-line"><li>${icon("check")}${t.free}</li><li>${icon("check")}${t.noAds}</li><li>${icon("check")}${t.open}</li></ul>
            </div>
          </div>
          <button class="hero-scroll-hint" id="hero-scroll-hint" type="button" aria-label="${t.scrollHint}">
            <span class="scroll-hint-arrow" aria-hidden="true">${icon("arrowDown")}</span>
          </button>
        </div>
        <div class="intro-features content-width">${t.featureTitles.map((title, i) => `<article><span class="feature-icon">${icon(["cube", "bolt", "java"][i])}</span><h2>${title}</h2><p>${t.featureTexts[i]}</p></article>`).join("")}</div>
      </section>
      <section id="preview" class="section preview-section content-width">
        <div class="section-heading reveal"><p class="eyebrow">${t.previewEyebrow}</p><h2>${t.previewTitle}<span>${t.previewAccent}</span></h2><p>${t.previewText}</p></div>
        <div id="demo-mount"></div>
      </section>
      <section id="benefits" class="section benefits-section content-width">
        <div class="section-heading reveal"><p class="eyebrow">${t.benefitsEyebrow}</p><h2 id="comparison-title">${t.benefitsTitle}<br/><span>${t.benefitsAccent}</span></h2><p>${t.benefitsText}</p></div>
        ${comparisonTable(language)}
      </section>
      <section id="download" class="section download-section content-width">
        <div class="download-panel reveal"><span class="corner corner-tl"></span><span class="corner corner-tr"></span><span class="corner corner-bl"></span><span class="corner corner-br"></span>
          <div class="download-heading"><h2>${t.downloads.title} <strong>${t.downloads.titleAccent}</strong></h2></div>
          <div id="downloads-mount"></div>
          <section class="signing-policy" id="code-signing" aria-labelledby="signing-title">
            <h3 id="signing-title">${icon("shield")}${t.signing.title}</h3>
            <p>${t.signing.before} <a href="https://signpath.org/">SignPath Foundation</a> ${t.signing.after}</p>
            <a href="${language === "RU" ? "/privacy/ru/" : "/privacy/"}">${t.privacy}</a>
          </section>
          <div class="download-community"><a class="source-link" href="https://github.com/slhmc/slh">${icon("github")}${t.source}</a><a class="source-link" href="https://discord.gg/96TSZg9ZeA">${icon("discord")}Discord</a><a class="source-link" href="https://t.me/smile_launcher">${icon("telegram")}Telegram</a></div>
        </div>
      </section>
    </main>
    <footer class="site-footer content-width"><div class="footer-identity"><a class="footer-brand" href="#about"><img src="/assets/Smile_LauncHer_logo.png" width="36" height="36" alt=""/>Smile LauncHer</a></div><p>${t.independent}<br><a class="privacy-link" href="${language === "RU" ? "/privacy/ru/" : "/privacy/"}">${t.privacy}</a></p><div class="footer-connect"><nav class="footer-links" aria-label="${language === 'RU' ? 'Сообщество и исходный код' : 'Community and source code'}"><a href="https://t.me/smile_launcher">${icon('telegram')}Telegram</a><a href="https://discord.gg/96TSZg9ZeA">${icon('discord')}Discord</a><a href="https://github.com/slhmc/slh">${icon('github')}GitHub</a></nav><a class="footer-author" href="https://grld.pages.dev/" target="_blank" rel="noopener noreferrer"><img src="/assets/gareld-head.png" width="48" height="48" alt="" loading="lazy"/><span>${language === "RU" ? "Автор" : "Author"} — <strong>Gareld</strong></span></a></div></footer>`;
  downloads.setLanguage(language);
  document.querySelector("#downloads-mount")!.replaceWith(downloads.element);
  const previewFrame = document.createElement("iframe");
  previewFrame.className = "interactive-launcher-frame";
  previewFrame.src = "/launcher-demo/index.html#/home";
  previewFrame.title = language === "RU" ? "Интерактивное демо Smile LauncHer" : "Interactive Smile LauncHer demo";
  previewFrame.loading = "lazy";
  previewFrame.allowFullscreen = true;
  document.querySelector("#demo-mount")!.replaceWith(previewFrame);
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 },
  );
  document
    .querySelectorAll(".reveal")
    .forEach((el) => revealObserver.observe(el));
  navObserver?.disconnect();
  navObserver = new IntersectionObserver(() => updateNav(), {
    rootMargin: "-15% 0px -60% 0px",
    threshold: 0,
  });
  sectionIds.forEach((id) => navObserver.observe(document.getElementById(id)!));
  updateHeroScrollFn = initHeroScroll();
  updateHeroScrollFn();
  updateNav();
}

let updateHeroScrollFn: (() => void) | null = null;
let introCompleted = false;
try {
  if (sessionStorage.getItem("slh-intro-seen") === "true" || window.scrollY > 100) {
    introCompleted = true;
  }
} catch {
  /* Storage may be unavailable. */
}

function initHeroScroll(): () => void {
  const heroStage = document.getElementById("hero-stage");
  const logoBox = document.getElementById("hero-logo-box");
  const logo = document.getElementById("hero-logo");
  const siteHeader = document.getElementById("site-header");
  const eyebrow = document.getElementById("hero-eyebrow");
  const revealBlock = document.getElementById("hero-reveal-block");
  const hint = document.getElementById("hero-scroll-hint");

  if (
    !heroStage ||
    !logoBox ||
    !logo ||
    !siteHeader ||
    !eyebrow ||
    !revealBlock ||
    !hint
  ) {
    return () => {};
  }

  function setFullyRevealed() {
    logo!.style.transform = "none";
    siteHeader!.style.transform = "none";
    siteHeader!.style.opacity = "1";
    siteHeader!.style.pointerEvents = "auto";
    eyebrow!.style.transform = "none";
    eyebrow!.style.opacity = "1";
    revealBlock!.style.transform = "none";
    revealBlock!.style.opacity = "1";
    hint!.style.opacity = "0";
    hint!.style.pointerEvents = "none";
    hint!.style.display = "none";
    document.body.classList.add("intro-completed");
  }

  hint.onclick = () => {
    lenis.scrollTo(Math.min(280, window.innerHeight * 0.4), { immediate: reducedMotion.matches });
  };

  function update() {
    if (introCompleted || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFullyRevealed();
      return;
    }

    const scrollY = window.scrollY;
    const revealThreshold = Math.min(280, window.innerHeight * 0.4);
    const p = Math.min(1, Math.max(0, scrollY / revealThreshold));

    if (p >= 1) {
      introCompleted = true;
      try {
        sessionStorage.setItem("slh-intro-seen", "true");
      } catch {
        /* Storage may be unavailable. */
      }
      setFullyRevealed();
      return;
    }

    const vh = window.innerHeight;
    const boxRect = logoBox!.getBoundingClientRect();
    const untransformedViewportY = boxRect.top + boxRect.height / 2;
    const startViewportY = vh / 2;
    const desiredViewportY = startViewportY * (1 - p) + untransformedViewportY * p;
    const currentTy = desiredViewportY - untransformedViewportY;

    const targetWidth = Math.min(
      window.innerWidth * 0.86,
      920,
      vh * 0.42 * (1682 / 500),
    );
    const baseWidth = boxRect.width || 430;
    const maxScale = Math.max(1, targetWidth / baseWidth);

    const t = 1 - p;
    const currentScale = 1 + (maxScale - 1) * t;

    const hdrP = Math.min(1, Math.max(0, (p - 0.15) / 0.65));
    const hdrTy = (1 - hdrP) * -20;

    const uiP = Math.min(1, Math.max(0, (p - 0.25) / 0.7));
    const uiTy = (1 - uiP) * 20;

    const hintOpacity = Math.max(0, 1 - p / 0.15);

    logo!.style.transform = `translate3d(0, ${currentTy.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;

    siteHeader!.style.opacity = hdrP.toFixed(3);
    siteHeader!.style.transform = `translate3d(0, ${hdrTy.toFixed(2)}px, 0)`;
    siteHeader!.style.pointerEvents = hdrP > 0.4 ? "auto" : "none";

    eyebrow!.style.opacity = uiP.toFixed(3);
    eyebrow!.style.transform = `translate3d(0, ${uiTy.toFixed(2)}px, 0)`;

    revealBlock!.style.opacity = uiP.toFixed(3);
    revealBlock!.style.transform = `translate3d(0, ${uiTy.toFixed(2)}px, 0)`;

    hint!.style.opacity = hintOpacity.toFixed(3);
    hint!.style.pointerEvents = hintOpacity > 0.1 ? "auto" : "none";
  }

  return update;
}

function updateNav() {
  let active = sectionIds[0];
  for (const id of sectionIds)
    if (
      document.getElementById(id)!.getBoundingClientRect().top <=
      window.innerHeight * 0.4
    )
      active = id;
  if (
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 8
  )
    active = "download";
  document
    .querySelectorAll<HTMLAnchorElement>(".site-nav a, .header-download")
    .forEach((link) => {
      const selected = link.hash === `#${active}`;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
}
render();
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    downloads.destroy();
  });
}

let scrollQueued = false;
window.addEventListener(
  "scroll",
  () => {
    if (!scrollQueued) {
      scrollQueued = true;
      requestAnimationFrame(() => {
        updateHeroScrollFn?.();
        updateNav();
        scrollQueued = false;
      });
    }
  },
  { passive: true },
);

window.addEventListener(
  "resize",
  () => {
    lenis.resize();
    updateHeroScrollFn?.();
    updateNav();
  },
  { passive: true },
);

document.addEventListener("click", (e) => {
  const anchor = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
  if (anchor) {
    const href = anchor.getAttribute("href");
    if (href && href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target as HTMLElement, {
          offset: href === "#about" ? 0 : -20,
          immediate: reducedMotion.matches,
        });
      }
    }
  }
});
