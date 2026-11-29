export function initScrollAnimations(gsap, ScrollTrigger) {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches || document.documentElement.classList.contains("motion-reduced");

  if (reducedMotion) {
    document.querySelectorAll(".reveal").forEach((element) => {
      element.classList.add("is-visible");
    });
    return;
  }

  gsap.from(".hero-copy > *", {
    y: 20,
    autoAlpha: 0,
    duration: 0.75,
    stagger: 0.09,
    ease: "power3.out",
    delay: 0.15,
    clearProps: "transform,opacity,visibility",
  });

  const staggeredSelector =
    ".career-timeline-card, .career-evidence-card, .academic-card, " +
    ".project-card, .interest-card, .artist-card, .creative-project-card";
  const staggeredCards = gsap.utils.toArray(staggeredSelector);
  const groupedCards = new Set(staggeredCards);

  gsap.utils
    .toArray(".reveal")
    .filter((element) => !groupedCards.has(element))
    .forEach((element) => {
      gsap.fromTo(
        element,
        { y: 28, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    });

  if (staggeredCards.length) {
    gsap.set(staggeredCards, { y: 24, autoAlpha: 0 });
    ScrollTrigger.batch(staggeredCards, {
      start: "top 88%",
      once: true,
      onEnter: (elements) => {
        gsap.to(elements, {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        });
      },
    });
  }

  gsap.utils.toArray(".section-heading, .contact-copy").forEach((heading) => {
    const accent = heading.querySelector(".eyebrow > span:first-child");
    if (!accent) return;
    gsap.fromTo(
      accent,
      { scaleX: 0, transformOrigin: "left center" },
      {
        scaleX: 1,
        duration: 0.6,
        ease: "power2.out",
        scrollTrigger: {
          trigger: heading,
          start: "top 84%",
          once: true,
        },
      },
    );
  });

  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    gsap.utils.toArray(".artist-card").forEach((card) => {
      const image = card.querySelector(".artist-card-image");
      if (!image) return;

      const moveX = gsap.quickTo(image, "x", { duration: 0.45, ease: "power2.out" });
      const moveY = gsap.quickTo(image, "y", { duration: 0.45, ease: "power2.out" });

      card.addEventListener("pointerenter", () => {
        gsap.to(image, {
          scale: 1.07,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      });

      card.addEventListener("pointermove", (event) => {
        const bounds = card.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;
        moveX(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
        moveY(((event.clientY - bounds.top) / bounds.height - 0.5) * 8);
      });

      card.addEventListener("pointerleave", () => {
        moveX(0);
        moveY(0);
        gsap.to(image, {
          scale: 1.03,
          duration: 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      });
    });
  }

  const navLinks = [...document.querySelectorAll(".main-nav a")];
  navLinks.forEach((link) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (!section) return;
    ScrollTrigger.create({
      trigger: section,
      start: "top 38%",
      end: "bottom 38%",
      onToggle: (self) => {
        if (!self.isActive) return;
        navLinks.forEach((item) => item.classList.toggle("active", item === link));
      },
    });
  });

  gsap.utils.toArray(".content-section, .contact-section").forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => section.classList.toggle("ambient-active", self.isActive),
    });
  });
}
