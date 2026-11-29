import "../css/style.css";
import "../css/animations.css";
import "../css/responsive.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initPortfolioInteractions } from "./interactions.js";
import { initScrollAnimations } from "./animations.js";
import { initCinematicIntro } from "./intro.js";

gsap.registerPlugin(ScrollTrigger);

const motionPreferenceKey = "andhika-reduced-motion";
const systemPrefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;
const reducedMotion =
  systemPrefersReducedMotion ||
  window.localStorage.getItem(motionPreferenceKey) === "true";
const motionToggle = document.querySelector("[data-motion-toggle]");

document.documentElement.classList.toggle("motion-reduced", reducedMotion);

if (motionToggle) {
  motionToggle.setAttribute("aria-pressed", String(reducedMotion));

  if (systemPrefersReducedMotion) {
    motionToggle.textContent = "Pengurangan animasi aktif";
    motionToggle.disabled = true;
    motionToggle.title = "Pengaturan animasi mengikuti preferensi perangkat.";
  } else {
    motionToggle.textContent = reducedMotion
      ? "Pulihkan animasi"
      : "Kurangi animasi";
    motionToggle.addEventListener("click", () => {
      window.localStorage.setItem(motionPreferenceKey, String(!reducedMotion));
      window.location.reload();
    });
  }
}

initPortfolioInteractions();
initScrollAnimations(gsap, ScrollTrigger);
initCinematicIntro(gsap);

const loadCars = () => {
  import("./cars.js")
    .then(({ initCars }) => initCars())
    .catch((error) => {
      const status = document.querySelector(".hero-loader");
      if (status) {
        status.textContent = "TAMPILAN 3D MOBIL TIDAK DAPAT DIMUAT";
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
