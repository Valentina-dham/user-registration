const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector("#site-nav");
const main = document.querySelector("#main");
const skip = document.querySelector(".skip");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

function closeMenu() {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}

function setCurrent(id) {
  navLinks.forEach((link) => {
    const current = link.getAttribute("href") === `#${id}`;
    if (current) link.setAttribute("aria-current", "true");
    else link.removeAttribute("aria-current");
  });
}

function updateCurrentSection() {
  const marker = 120;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
  if (atBottom) {
    setCurrent(sections[sections.length - 1].id);
    return;
  }

  let current = null;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) current = section;
  }
  if (current) setCurrent(current.id);
  else setCurrent("");
}

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(open));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu();
    setCurrent(link.getAttribute("href").slice(1));
  });
});

skip.addEventListener("click", () => {
  main.focus();
});

window.addEventListener("scroll", updateCurrentSection, { passive: true });
window.addEventListener("resize", updateCurrentSection);
updateCurrentSection();
