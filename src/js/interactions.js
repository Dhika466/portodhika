const projects = {
  arsika: {
    number: "01",
    title: "ARSIKA V2 DIGITAL LIBRARY",
    category: "SISTEM MANAJEMEN PERPUSTAKAAN",
    description:
      "Bagaimana membuat alur perpustakaan lebih tertata? ARSIKA V2 menyatukan pengelolaan akun dan buku dengan proses peminjaman, pengembalian, pemeriksaan kondisi, hingga pencatatan denda.",
    purpose:
      "Mendukung pengelolaan akun, koleksi buku, peminjaman, dan pengembalian dalam satu perpustakaan digital.",
    features: [
      "Katalog koleksi dan informasi ketersediaan buku",
      "Hak akses untuk admin, petugas, dan pengguna",
      "Pengajuan serta persetujuan transaksi peminjaman",
      "Kode transaksi dan alur pengajuan pengembalian",
      "Pemeriksaan kondisi buku serta pencatatan denda",
    ],
  },
  teksika: {
    number: "02",
    title: "TEKSIKA TUKANG",
    category: "PLATFORM LAYANAN RUMAH",
    description:
      "Mencari jasa tukang seharusnya mudah dipahami. TEKSIKA TUKANG dirancang untuk menghubungkan pengajuan layanan, pengelolaan permintaan, informasi lokasi penyedia jasa, dan penilaian pengguna.",
    purpose:
      "Membantu pengguna mengajukan layanan dan pengelola menangani permintaan serta informasi penyedia jasa.",
    features: [
      "Pengajuan kebutuhan layanan perbaikan rumah",
      "Pengelolaan permintaan dan data penyedia jasa",
      "Informasi lokasi penyedia jasa melalui peta",
      "Perhitungan jarak dari titik pusat pengelola",
      "Penilaian pengguna sebagai umpan balik layanan",
    ],
  },
  monitoring: {
    number: "03",
    title: "APLIKASI MONITORING GURU",
    category: "TEKNOLOGI PENDIDIKAN / SISTEM PEMANTAUAN",
    description:
      "Jadwal, kehadiran, dan keterlambatan lebih mudah ditinjau saat informasinya tersusun. Konsep aplikasi ini menyajikannya dalam dashboard; angka pada preview hanyalah data demonstrasi.",
    purpose:
      "Menyajikan data guru, jadwal, kehadiran, dan rekapitulasi kedisiplinan dalam sebuah sistem monitoring.",
    features: [
      "Pengelolaan data guru dan jadwal",
      "Pencatatan waktu kedatangan",
      "Ringkasan status tepat waktu dan keterlambatan",
      "Dashboard dan rekap kehadiran",
      "Informasi yang membantu proses evaluasi",
    ],
  },
};

export function initPortfolioInteractions() {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  const dialog = document.querySelector(".project-dialog");
  const profileImages = document.querySelectorAll("[data-profile-image]");
  const hero = document.querySelector(".hero");
  const heroAmbient = document.querySelector(".hero-ambient");
  const heroPhotoCard = document.querySelector(".hero-photo-card");
  const reducedMotion =
    document.documentElement.classList.contains("motion-reduced") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      if (reducedMotion || event.pointerType !== "mouse") return;
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.setProperty("--tilt-x", `${(-y * 7).toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${(x * 9).toFixed(2)}deg`);
      if (card === heroPhotoCard) {
        card.style.setProperty("--photo-x", `${(-x * 8).toFixed(2)}px`);
        card.style.setProperty("--photo-y", `${(-y * 8).toFixed(2)}px`);
      }
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      if (card === heroPhotoCard) {
        card.style.setProperty("--photo-x", "0");
        card.style.setProperty("--photo-y", "0");
      }
    });
  });

  const toggleHeroPhoto = () => {
    const active = heroPhotoCard.classList.toggle("is-active");
    heroPhotoCard.setAttribute("aria-pressed", String(active));
  };

  heroPhotoCard?.addEventListener("click", toggleHeroPhoto);
  heroPhotoCard?.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    toggleHeroPhoto();
  });

  hero?.addEventListener("pointermove", (event) => {
    if (reducedMotion || !heroAmbient) return;
    const bounds = hero.getBoundingClientRect();
    hero.classList.add("is-pointer-active");
    heroAmbient.style.left = `${event.clientX - bounds.left}px`;
    heroAmbient.style.top = `${event.clientY - bounds.top}px`;
    const normalizedX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const normalizedY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    hero.style.setProperty("--hero-x-px", `${(normalizedX * 7).toFixed(2)}px`);
    hero.style.setProperty("--hero-y-px", `${(normalizedY * 5).toFixed(2)}px`);
  });

  hero?.addEventListener("pointerleave", () => {
    hero.classList.remove("is-pointer-active");
    hero.style.setProperty("--hero-x-px", "0");
    hero.style.setProperty("--hero-y-px", "0");
  });

  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
    menuToggle.setAttribute("aria-label", open ? "Buka navigasi" : "Tutup navigasi");
    navigation.classList.toggle("is-open", !open);
  });

  navigation?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navigation.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
      menuToggle?.setAttribute("aria-label", "Buka navigasi");
    });
  });

  document.querySelectorAll("[data-project]").forEach((button) => {
    button.addEventListener("click", () => {
      const project = projects[button.dataset.project];
      if (!project || !dialog) return;

      dialog.querySelector("[data-dialog-number]").textContent = project.number;
      dialog.querySelector("#dialog-title").textContent = project.title;
      dialog.querySelector(".dialog-category").textContent = project.category;
      dialog.querySelector(".dialog-description").textContent = project.description;
      dialog.querySelector("[data-dialog-purpose]").textContent = project.purpose;
      dialog.querySelector("[data-dialog-context]").textContent =
        "Status proyek: selesai. Rincian kontribusi spesifik belum dicantumkan.";
      dialog.querySelector("[data-dialog-result]").textContent =
        `${project.features.length} area fitur tercatat. Angka hasil uji belum tersedia.`;
      const sourcePreview = document.querySelector(
        `[data-project-card="${button.dataset.project}"] .project-preview`,
      );
      const dialogPreview = dialog.querySelector(".dialog-preview");
      dialogPreview.replaceChildren(sourcePreview.cloneNode(true));
      const previewClone = dialogPreview.firstElementChild;
      previewClone.setAttribute("aria-hidden", "true");
      previewClone.querySelectorAll("a, button").forEach((control) => {
        control.tabIndex = -1;
        if (control instanceof HTMLAnchorElement) {
          control.removeAttribute("href");
        }
      });
      const featureList = dialog.querySelector(".dialog-features");
      featureList.replaceChildren(
        ...project.features.map((feature) => {
          const item = document.createElement("li");
          item.textContent = feature;
          return item;
        }),
      );
      dialog.querySelector(".dialog-tech p").textContent =
        "Stack teknologi belum dikonfirmasi.";
      dialog.showModal();
    });
  });

  dialog?.querySelector(".dialog-close").addEventListener("click", () => {
    dialog.close();
  });

  dialog?.addEventListener("keydown", (event) => {
    if (event.key === "Escape") dialog.close();
  });

  dialog?.addEventListener("cancel", () => {
    dialog.close();
  });

  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  const year = document.querySelector("#current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  loadAvailableProfilePhoto(profileImages);
}

function loadAvailableProfilePhoto(images) {
  images.forEach((image) => {
    const source = image.dataset.profileSrc;
    const placeholder = image.parentElement.querySelector(".profile-placeholder");
    image.addEventListener(
      "load",
      () => {
        image.classList.add("is-loaded");
        placeholder?.setAttribute("hidden", "");
      },
      { once: true },
    );
    image.addEventListener(
      "error",
      () => {
        console.error(`Foto profil tidak dapat dimuat: ${source}`);
      },
      { once: true },
    );
    image.src = source;
  });
}
