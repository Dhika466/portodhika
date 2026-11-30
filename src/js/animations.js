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

  const animateHero = () => {
    gsap
      .timeline()
      .fromTo(
        ".car-scene",
        { autoAlpha: 0.65, scale: 1.06 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 1.2,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        },
      )
      .fromTo(
        ".hero-copy > *",
        { y: 24, autoAlpha: 0, filter: "blur(5px)" },
        {
          y: 0,
          autoAlpha: 1,
          filter: "blur(0px)",
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility,filter",
        },
        "-=0.75",
      )
      .fromTo(
        ".hero-photo-card",
        {
          x: 36,
          y: 18,
          rotationY: -22,
          rotationX: 8,
          transformPerspective: 900,
          autoAlpha: 0,
          scale: 0.84,
        },
        {
          x: 0,
          y: 0,
          rotationY: 0,
          rotationX: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 1.2,
          ease: "back.out(1.6)",
          clearProps: "transform,opacity,visibility",
        },
        "-=0.55",
      )
      .fromTo(
        ".hero-hud",
        { x: 22, autoAlpha: 0 },
        {
          x: 0,
          autoAlpha: 1,
          duration: 0.7,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility",
        },
        "-=0.65",
      )
      .fromTo(
        ".hero-principle, .hero-bottom",
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: "power2.out",
          clearProps: "transform,opacity,visibility",
        },
        "-=0.4",
      );
  };

  if (document.body.classList.contains("intro-active")) {
    window.addEventListener("cinematic-intro:complete", animateHero, { once: true });
  } else {
    animateHero();
  }

  const staggeredSelector =
    ".career-timeline-card, .academic-card, " +
    ".project-card, .interest-card, .artist-card, .creative-project-card, " +
    ".skills-grid > div, .contact-list > div";
  const staggeredCards = gsap.utils.toArray(staggeredSelector);
  const groupedCards = new Set(staggeredCards);

  gsap.utils
    .toArray(".reveal")
    .filter(
      (element) =>
        !groupedCards.has(element) &&
        !element.matches(".skills-grid, .contact-list"),
    )
    .forEach((element) => {
      gsap.fromTo(
        element,
        { y: 30, scale: 0.975, autoAlpha: 0, filter: "blur(4px)" },
        {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          filter: "blur(0px)",
          duration: 0.82,
          ease: "power3.out",
          clearProps: "transform,opacity,visibility,filter",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            once: true,
          },
        },
      );
    });

  gsap
    .timeline({
      scrollTrigger: {
        trigger: ".portrait-frame",
        start: "top 82%",
        once: true,
      },
    })
    .fromTo(
      ".id-card-photo",
      { clipPath: "inset(0 0 100% 0)" },
      {
        clipPath: "inset(0 0 0 0)",
        duration: 0.9,
        ease: "power3.out",
      },
    )
    .fromTo(
      ".id-card-header > *, .id-card-details > *",
      { y: 10, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.55,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity,visibility",
      },
      "-=0.4",
    );

  gsap.fromTo(
    ".about-facts > div",
    { y: 16, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      clearProps: "transform,opacity,visibility",
      scrollTrigger: {
        trigger: ".about-facts",
        start: "top 88%",
        once: true,
      },
    },
  );

  if (staggeredCards.length) {
    gsap.set(staggeredCards, { y: 28, scale: 0.96, autoAlpha: 0 });
    ScrollTrigger.batch(staggeredCards, {
      start: "top 88%",
      once: true,
      onEnter: (elements) => {
        gsap.to(elements, {
          y: 0,
          scale: 1,
          autoAlpha: 1,
          duration: 0.78,
          stagger: 0.09,
          ease: "back.out(1.25)",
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
