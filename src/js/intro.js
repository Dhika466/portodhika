import { t } from "./language.js";

export function initCinematicIntro(gsap) {
  const intro = document.querySelector(".cinematic-intro");
  if (!intro) return null;

  const reducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("motion-reduced");
  if (reducedMotion) {
    intro.remove();
    return null;
  }

  const seen = sessionStorage.getItem("andhika-cinematic-intro");
  if (seen) {
    intro.remove();
    return null;
  }

  let closing = false;
  let finished = false;
  const startedAt = Date.now();

  const percent = intro.querySelector("[data-intro-percent]");
  const bar = intro.querySelector("[data-intro-bar]");
  const status = intro.querySelector("[data-intro-status]");
  let ready = false;

  window.addEventListener("languagechange", () => {
    if (ready) status.textContent = t("@intro.ready");
  });

  document.body.classList.add("intro-active");

  const finishIntro = () => {
    if (finished) return;
    finished = true;
    intro.remove();
    document.body.classList.remove("intro-active");
    window.dispatchEvent(new Event("cinematic-intro:complete"));
  };

  const setProgress = (value) => {
    const target = Math.max(0, Math.min(100, value));
    bar.style.width = `${target}%`;
    percent.textContent = `${target}%`;

    if (target >= 100) {
      ready = true;
      status.textContent = t("@intro.ready");
    }
  };

  const closeIntro = (force = false) => {
    if (force) {
      closing = true;
      sessionStorage.setItem("andhika-cinematic-intro", "true");
      gsap.timeline({
        onComplete: finishIntro,
      })
        .to(intro.querySelector(".intro-copy"), {
          opacity: 0,
          y: -14,
          duration: 0.22,
        })
        .to(intro, {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.62,
          ease: "power4.inOut",
        }, "-=0.1");
      window.setTimeout(finishIntro, 1000);
      return;
    }
    const remaining = 4600 - (Date.now() - startedAt);
    if (remaining > 0) {
      window.setTimeout(closeIntro, remaining);
      return;
    }
    if (closing) return;
    closing = true;
    sessionStorage.setItem("andhika-cinematic-intro", "true");

    gsap
      .timeline({
        onComplete: finishIntro,
      })
      .to(intro.querySelector(".intro-copy"), {
        opacity: 0,
        y: -18,
        scale: 1.04,
        duration: 0.35,
        ease: "power2.in",
      })
      .to(intro, {
        clipPath: "inset(0 0 100% 0)",
        duration: 0.9,
        ease: "power4.inOut",
      }, "-=0.15");
    window.setTimeout(finishIntro, 1400);
  };

  intro.querySelector("[data-intro-skip]").addEventListener("click", () => closeIntro(true));

  const timeline = gsap.timeline();
  timeline
    .set(intro, { clipPath: "inset(0 0 0 0)" })
    .fromTo(intro, { backgroundColor: "#000" }, {
      backgroundColor: "#05070a",
      duration: 1.2,
      ease: "power2.out",
    })
    .from(".intro-kicker", {
      opacity: 0,
      y: 12,
      letterSpacing: "0.5em",
      duration: 0.7,
      ease: "power2.out",
    }, "-=0.45")
    .from(".intro-name span", {
      opacity: 0,
      y: 70,
      skewY: 5,
      filter: "blur(12px)",
      duration: 1,
      ease: "power4.out",
    }, "-=0.45")
    .from(".intro-subline", {
      opacity: 0,
      letterSpacing: "0.5em",
      duration: 0.65,
    }, "-=0.5")
    .from(".intro-welcome", {
      opacity: 0,
      y: 8,
      duration: 0.5,
      ease: "power2.out",
    }, "-=0.28")
    .from(".intro-progress, .intro-controls", {
      opacity: 0,
      y: 10,
      duration: 0.55,
      stagger: 0.08,
    }, "-=0.35")
    .from(".intro-rings", {
      opacity: 0,
      scale: 0.78,
      rotation: -20,
      duration: 1.2,
      ease: "power3.out",
    }, "-=2.8")
    .from(".intro-grid", {
      opacity: 0,
      scale: 1.12,
      duration: 1.2,
    }, "-=1.1")
    .from(".intro-blueprint", {
      opacity: 0,
      y: 22,
      duration: 1.05,
      ease: "power3.out",
    }, "-=1.1")
    .from(".intro-index", {
      opacity: 0,
      x: -12,
      duration: 0.55,
    }, "-=2.7");
  timeline
    .fromTo(
      ".intro-car-art",
      { x: -52, y: 18, scale: 0.94, autoAlpha: 0 },
      {
        x: 0,
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 1.3,
        ease: "power3.out",
      },
      "-=2.4",
    )
    .fromTo(
      ".intro-light-sweep",
      { x: "-18vw", autoAlpha: 0 },
      {
        x: "118vw",
        autoAlpha: 0.8,
        duration: 1.15,
        ease: "power2.inOut",
      },
      "-=1.15",
    )
    .to(".intro-light-sweep", { autoAlpha: 0, duration: 0.3 }, "-=0.2");

  setProgress(18);
  window.setTimeout(() => setProgress(56), 900);
  window.setTimeout(() => setProgress(84), 1800);
  window.setTimeout(() => setProgress(100), 2800);

  window.setTimeout(() => {
    if (!closing) closeIntro();
  }, 6000);
}
