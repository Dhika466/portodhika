import "../css/style.css";
import "../css/color-story.css";
import "../css/animations.css";
import "../css/responsive.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initPortfolioInteractions } from "./interactions.js";
import { initScrollAnimations } from "./animations.js";
import { initCinematicIntro } from "./intro.js";
import { initLocalization } from "./language.js";

gsap.registerPlugin(ScrollTrigger);

const motionPreferenceKey = "andhika-reduced-motion";
const systemPrefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const reducedMotion =
  systemPrefersReducedMotion ||
  window.localStorage.getItem(motionPreferenceKey) === "true";
const motionToggle = document.querySelector("[data-motion-toggle]");
const localization = initLocalization();

document.documentElement.classList.toggle("motion-reduced", reducedMotion);

const updateMotionToggle = () => {
  if (!motionToggle) return;

  motionToggle.setAttribute("aria-pressed", String(reducedMotion));

  if (systemPrefersReducedMotion) {
    motionToggle.textContent = localization.t("@motion.system");
    motionToggle.disabled = true;
    motionToggle.title = localization.t("@motion.title");
  } else {
    motionToggle.textContent = reducedMotion
      ? localization.t("@motion.restore")
      : localization.t("@motion.reduce");
  }
};

updateMotionToggle();
window.addEventListener("languagechange", updateMotionToggle);

motionToggle?.addEventListener("click", () => {
  window.localStorage.setItem(motionPreferenceKey, String(!reducedMotion));
  window.location.reload();
});

initPortfolioInteractions(localization);
initCinematicIntro(gsap);
initScrollAnimations(gsap, ScrollTrigger);

const loadCars = () => {
  import("./cars.js")
    .then(({ initCars }) => initCars())
    .catch((error) => {
      const status = document.querySelector(".hero-loader");
      if (status) {
        status.textContent = localization.t("@cars.loadFailure");
        status.classList.remove("is-ready");
      }
      console.error("Gagal menginisialisasi mobil 3D", error);
    });
};

if ("requestIdleCallback" in window) {
  window.requestIdleCallback(loadCars, { timeout: 1800 });
} else {
  window.setTimeout(loadCars, 500);
}
