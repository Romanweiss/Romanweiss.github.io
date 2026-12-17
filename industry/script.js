"use strict";

const translations = Array.from(document.querySelectorAll("[data-en]"), (element) => ({
  element,
  ru: element.textContent,
  en: element.dataset.en,
}));

const labels = Array.from(document.querySelectorAll("[data-en-label]"), (element) => ({
  element,
  ru: element.getAttribute("aria-label"),
  en: element.dataset.enLabel,
}));

const languageButtons = document.querySelectorAll("[data-language]");
const themeButton = document.querySelector("[data-theme-toggle]");
const copyStatus = document.querySelector("[data-copy-status]");
const darkPreference = window.matchMedia("(prefers-color-scheme: dark)");
const printMedia = window.matchMedia("print");
const experienceDetails = Array.from(document.querySelectorAll(".experience-list details"));
const storagePrefix = "industry-resume:";

function openMilestone() {
  const job = document.getElementById(location.hash.slice(1));
  if (job?.matches(".experience-list details")) job.open = true;
}

for (const link of document.querySelectorAll(".journey a")) {
  link.addEventListener("click", () => {
    document.getElementById(link.hash.slice(1)).open = true;
  });
}
window.addEventListener("hashchange", openMilestone);
openMilestone();

const viewer = document.querySelector(".viewer");
const viewerContent = viewer.querySelector(".viewer-content");
const zoom = viewer.querySelector(".zoom");
zoom.addEventListener("click", () => {
  const actual = viewerContent.classList.toggle("actual");
  zoom.setAttribute("aria-pressed", String(actual));
  if (actual) viewerContent.focus();
});
for (const preview of document.querySelectorAll(".preview")) {
  preview.addEventListener("click", () => {
    const image = preview.querySelector("img").cloneNode();
    image.loading = "eager";
    viewer.querySelector("#viewer-title").textContent = preview.textContent.trim();
    viewerContent.replaceChildren(image);
    viewer.showModal();
  });
}
viewer.addEventListener("click", (event) => {
  if (event.target === viewer) viewer.close();
});
viewer.addEventListener("close", () => {
  viewerContent.replaceChildren();
  viewerContent.classList.remove("actual");
  zoom.setAttribute("aria-pressed", "false");
});

const menuButton = document.querySelector(".menu-button");
menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!expanded));
});

function closeMenu(event) {
  if (!menuButton.contains(event.target)) menuButton.setAttribute("aria-expanded", "false");
}

document.addEventListener("click", closeMenu);
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".site-nav")) closeMenu(event);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
  }
});

function readPreference(key) {
  try {
    return localStorage.getItem(storagePrefix + key);
  } catch {
    return null;
  }
}

function savePreference(key, value) {
  try {
    localStorage.setItem(storagePrefix + key, value);
  } catch {
    // The controls also work with browser storage disabled.
  }
}

function setLanguage(language) {
  document.documentElement.lang = language;

  for (const translation of translations) {
    translation.element.textContent = translation[language];
  }

  for (const label of labels) {
    label.element.setAttribute("aria-label", label[language]);
  }

  for (const button of languageButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.language === language));
  }

  copyStatus.textContent = "";
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
}

for (const button of languageButtons) {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.language);
    savePreference("language", button.dataset.language);
  });
}

setLanguage(readPreference("language") === "en" ? "en" : "ru");
const storedTheme = readPreference("theme");
setTheme(storedTheme === "light" || storedTheme === "dark" ? storedTheme : darkPreference.matches ? "dark" : "light");

themeButton.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  savePreference("theme", theme);
});

for (const button of document.querySelectorAll("[data-copy]")) {
  button.addEventListener("click", async () => {
    const contact = document.getElementById(button.dataset.copy);
    try {
      await navigator.clipboard.writeText(contact.textContent.trim());
      copyStatus.textContent = document.documentElement.lang === "en" ? "Copied." : "Скопировано.";
    } catch {
      copyStatus.textContent = document.documentElement.lang === "en"
        ? "Copy is unavailable. Select the contact and copy it manually."
        : "Копирование недоступно. Выделите контакт и скопируйте его вручную.";
    }
  });
}

let originalOpenStates;

function preparePrint() {
  if (originalOpenStates) return;
  originalOpenStates = experienceDetails.map((details) => details.open);
  for (const details of experienceDetails) details.open = true;
}

function restoreAfterPrint() {
  if (!originalOpenStates) return;
  experienceDetails.forEach((details, index) => {
    details.open = originalOpenStates[index];
  });
  originalOpenStates = undefined;
}

window.addEventListener("beforeprint", preparePrint);
window.addEventListener("afterprint", restoreAfterPrint);
printMedia.addEventListener("change", (event) => {
  if (event.matches) preparePrint();
  else restoreAfterPrint();
});

for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => window.print());
}

if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("section-enter");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.1 });

  for (const section of document.querySelectorAll(".section")) observer.observe(section);
}
