const toggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");
const drawer = document.querySelector("#mobile-menu");
const drawerContent = drawer.querySelector(".drawer-content");
const mobile = window.matchMedia("(max-width: 780px)");

const drawerMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
for (const [trigger, panel, outside, openTime, closeTime] of [
  [toggle, drawer, "-100%", 570, 460],
  [document.querySelector(".bag-toggle"), document.querySelector("#bag-menu"), "100%", 500, 420],
]) {
  let animation;

  async function closeDrawer() {
    if (!panel.open || panel.hasAttribute("data-closing")) return;
    if (drawerMotion.matches) {
      const transform = getComputedStyle(panel).transform;
      panel.setAttribute("data-closing", "");
      animation?.cancel();
      animation = panel.animate(
        [{ transform }, { transform: `translateX(${outside})` }],
        { duration: closeTime, easing: "cubic-bezier(.45, 0, .65, 1)", fill: "forwards" },
      );
      await animation.finished.catch(() => {});
    }
    panel.close();
  }

  trigger.addEventListener("click", () => {
    panel.showModal();
    trigger.setAttribute("aria-expanded", "true");
    if (drawerMotion.matches) {
      animation = panel.animate(
        [{ transform: `translateX(${outside})` }, { transform: "none" }],
        { duration: openTime, easing: "cubic-bezier(.25, .7, .25, 1)" },
      );
    }
  });

  panel.querySelector("form").addEventListener("submit", (event) => {
    event.preventDefault();
    closeDrawer();
  });
  panel.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDrawer();
  });
  panel.addEventListener("click", (event) => {
    if (event.target === panel) closeDrawer();
  });
  panel.addEventListener("close", () => {
    animation?.cancel();
    panel.removeAttribute("data-closing");
    trigger.setAttribute("aria-expanded", "false");
    if (panel === drawer) {
      for (const section of sections) section.open = false;
    }
    if (trigger.getClientRects().length) trigger.focus();
  });
}

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const sections = navigation.querySelectorAll("details");

for (const section of sections) {
  section.addEventListener("pointerenter", (event) => {
    if (!mobile.matches && finePointer.matches && event.pointerType === "mouse") section.open = true;
  });
  section.addEventListener("pointerleave", (event) => {
    if (!mobile.matches && finePointer.matches && event.pointerType === "mouse" && !section.contains(document.activeElement)) {
      section.open = false;
    }
  });
  section.querySelector("summary").addEventListener("click", (event) => {
    if (!mobile.matches && finePointer.matches && event.pointerType === "mouse") {
      event.preventDefault();
      section.open = true;
    }
  });
}

document.addEventListener("click", (event) => {
  if (!navigation.contains(event.target)) {
    for (const section of sections) section.open = false;
  }
});

navigation.addEventListener("keydown", (event) => {
  const openSection = navigation.querySelector("details[open]");
  if (event.key !== "Escape" || !openSection) return;
  event.preventDefault();
  event.stopPropagation();
  openSection.open = false;
  openSection.querySelector("summary").focus();
});

function placeNavigation() {
  drawer.close();
  for (const section of sections) section.open = false;
  if (mobile.matches) drawerContent.querySelector(".drawer-socials").before(navigation);
  else toggle.after(navigation);
}

mobile.addEventListener("change", placeNavigation);
placeNavigation();

for (const area of document.querySelectorAll(".magnetic-area")) {
  const button = area.querySelector(".cta");
  function resetMagnet() {
    button.style.removeProperty("--magnet-x");
    button.style.removeProperty("--magnet-y");
  }

  area.addEventListener("pointermove", (event) => {
    if (!drawerMotion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
    const { left, top, width, height } = area.getBoundingClientRect();
    const x = (event.clientX - left) / width - 0.5;
    const y = (event.clientY - top) / height - 0.5;
    if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) {
      resetMagnet();
      return;
    }
    button.style.setProperty("--magnet-x", `${x * 16}px`);
    button.style.setProperty("--magnet-y", `${y * 10}px`);
  });
  area.addEventListener("pointerleave", resetMagnet);
  area.addEventListener("pointercancel", resetMagnet);
  finePointer.addEventListener("change", resetMagnet);
  drawerMotion.addEventListener("change", resetMagnet);
}

async function playIntro() {
  const pending = document.documentElement.classList;
  if (!pending.contains("intro-pending")) return;

  const intro = document.querySelector(".intro");
  const mark = intro.querySelector(".intro-mark");
  const logo = document.querySelector(".brand");

  try {
    await logo.querySelector("img").decode();
    if (!drawerMotion.matches || !pending.contains("intro-pending")) return;
    intro.hidden = false;
    pending.remove("intro-pending");

    const shifts = ["-56px, 0", "0, -40px", "0, 40px", "56px, 0"];
    await Promise.all([...mark.children].map((piece, index) => piece.animate(
      [{ opacity: 0, transform: `translate(${shifts[index]})` }, { opacity: 1, transform: "none" }],
      { duration: 830, delay: 120 + index * 230, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "both" },
    ).finished));

    const glide = { easing: "cubic-bezier(.65, 0, .25, 1)", fill: "forwards" };
    await intro.querySelector(".intro-curtain").animate(
      [{ transform: "none" }, { transform: "translateY(-100%)" }],
      { ...glide, delay: 250, duration: 820 },
    ).finished;

    const from = mark.getBoundingClientRect();
    const to = logo.getBoundingClientRect();
    await mark.animate(
      [{ transform: "none" }, { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` }],
      { ...glide, duration: 1000 },
    ).finished;
  } finally {
    pending.remove("intro-pending");
    intro.hidden = true;
  }

  for (const [selector, offset, delay] of [
    [".navbar > .menu-toggle, .navbar .navigation > *, .utilities > *", -14, 0],
    [".hero h1, .hero .magnetic-area", 20, 80],
  ]) {
    [...document.querySelectorAll(selector)].forEach((element, index) => element.animate(
      [{ opacity: 0, transform: `translateY(${offset}px)` }, { opacity: 1, transform: "none" }],
      { delay: delay + index * 80, duration: 620, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "backwards" },
    ));
  }
}

playIntro().catch(() => {});
