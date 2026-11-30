import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { t } from "./language.js";

const carSpecs = [
  {
    name: "BRIAN'S SKYLINE R34",
    file: "/assets/models/brians_r34_from_2_fast_2_furious.glb",
    x: -8.5,
    z: 5.8,
    scale: 0.88,
    rotation: 0.55,
  },
  {
    name: "TOYOTA SUPRA MK4",
    file: "/assets/models/1994_toyota_supra_mk_iv_bomex_fast__furious.glb",
    x: -2.85,
    z: 3.1,
    scale: 0.92,
    rotation: 0.55,
  },
  {
    name: "VEILSIDE RX-7 FD",
    file: "/assets/models/1997_veilside_fortune_mazda_rx-7_fd_tokyo_drift.glb",
    x: 2.85,
    z: 4.9,
    scale: 0.92,
    rotation: -0.4,
  },
  {
    name: "DODGE CHARGER R/T",
    file: "/assets/models/1970%20Dodge%20Charger%20RT%20Fast%20And%20Furious%20Edition.glb",
    x: 8.5,
    z: 6.2,
    scale: 1,
    rotation: -0.7,
  },
];

export function initCars() {
  const canvas = document.querySelector("#cars-canvas");
  const hero = document.querySelector(".hero");
  const loaderStatus = document.querySelector(".hero-loader");
  const selectionStatus = document.querySelector(".car-selection");
  let loaderMessage = null;
  let selectionMessage = null;
  const setLoaderMessage = (key, variables = {}) => {
    loaderMessage = { key, variables };
    if (loaderStatus) loaderStatus.textContent = t(key, variables);
  };
  const setSelectionMessage = (key, variables = {}) => {
    selectionMessage = { key, variables };
    if (selectionStatus) selectionStatus.textContent = t(key, variables);
  };
  window.addEventListener("languagechange", () => {
    if (loaderMessage && loaderStatus) {
      loaderStatus.textContent = t(loaderMessage.key, loaderMessage.variables);
    }
    if (selectionMessage && selectionStatus) {
      selectionStatus.textContent = t(selectionMessage.key, selectionMessage.variables);
    }
  });
  const reducedMotion =
    document.documentElement.classList.contains("motion-reduced") ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobileLayout = window.matchMedia("(max-width: 700px)").matches;
  const mobileQuality =
    reducedMotion ||
    mobileLayout ||
    (Number(navigator.deviceMemory) > 0 && Number(navigator.deviceMemory) <= 4) ||
    navigator.connection?.saveData === true;

  if (!canvas || !hero) {
    throw new Error("Elemen canvas atau hero untuk mobil 3D tidak ditemukan.");
  }

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 5.8, 23);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !mobileQuality,
      powerPreference: "low-power",
    });
  } catch (error) {
    setLoaderMessage("@cars.unsupported");
    console.error("Gagal membuat renderer mobil 3D", error);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobileQuality ? 0.75 : 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setClearColor(0x080b10, 0);

  scene.add(new THREE.HemisphereLight(0xb7d2f3, 0x17131a, mobileQuality ? 1.7 : 2.1));

  const keyLight = new THREE.DirectionalLight(0xe4efff, mobileQuality ? 2.4 : 3);
  keyLight.position.set(-5, 9, 7);
  scene.add(keyLight);

  if (!mobileQuality) {
    const spotlight = new THREE.SpotLight(0x94c6ff, 38, 35, Math.PI / 7, 0.72, 1.4);
    spotlight.position.set(0, 12, 7);
    spotlight.target.position.set(2.2, 0, 4);
    scene.add(spotlight);
    scene.add(spotlight.target);

    const blueLight = new THREE.PointLight(0x5e91b5, 18, 22, 2);
    blueLight.position.set(-7, 3.4, 1.8);
    scene.add(blueLight);

    const warmLight = new THREE.PointLight(0xd99b67, 12, 20, 2);
    warmLight.position.set(7, 3.1, -0.5);
    scene.add(warmLight);
  }

  const cars = [];
  const activeCarSpecs = mobileLayout ? [carSpecs[2]] : carSpecs;
  let cameraZoom = window.innerWidth < 700 ? 15 : 20;
  let cameraTargetX = window.innerWidth < 700 ? 0 : 2.2;
  let cameraTargetY = window.innerWidth < 700 ? 2.4 : 1.4;
  let cameraTargetZ = window.innerWidth < 700 ? 3.6 : 1.8;
  let cameraAzimuth = 0;
  let compactLayout = window.innerWidth < 700;
  let cameraElevation = compactLayout ? 0.28 : 0.19;
  let lastFrame = 0;
  let heroVisible = true;
  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const activePointers = new Map();
  const pointerState = { down: false, cameraMoved: false, lastX: 0, lastY: 0, dragCar: null };
  let pinchDistance = 0;
  let hoveredCar = null;
  const pointerOffset = new THREE.Vector2();

  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => {
    setLoaderMessage("@cars.progress", { loaded, total });
  };

  const loader = new GLTFLoader(manager);
  loader.setMeshoptDecoder(MeshoptDecoder);

  function loadModel(file) {
    return new Promise((resolve, reject) => {
      loader.load(file, resolve, undefined, reject);
    });
  }

  function addCar(spec, model) {
    const car = new THREE.Group();
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const horizontalLength = Math.max(size.x, size.z);
    if (!horizontalLength) {
      throw new Error(`Ukuran model ${spec.name} tidak valid.`);
    }

    model.scale.setScalar(7.8 / horizontalLength);
    const normalizedBounds = new THREE.Box3().setFromObject(model);
    const center = normalizedBounds.getCenter(new THREE.Vector3());
    model.position.set(-center.x, -normalizedBounds.min.y + 0.04, -center.z);
    model.traverse((object) => {
      if (object.isMesh) object.userData.car = car;
    });

    car.position.set(spec.x, 0, spec.z);
    car.userData.name = spec.name;
    car.userData.spec = spec;
    car.userData.baseRotation = spec.rotation;
    car.userData.targetRotation = spec.rotation;
    car.userData.hoverScale = spec.scale;
    car.add(model);

    const selectionRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.018, 8, 48),
      new THREE.MeshBasicMaterial({
        color: 0x59aaff,
        transparent: true,
        opacity: 0.78,
      }),
    );
    selectionRing.rotation.x = Math.PI / 2;
    selectionRing.scale.set(1.45, 1, 0.85);
    selectionRing.position.y = 0.025;
    selectionRing.visible = false;
    car.add(selectionRing);
    car.userData.selectionRing = selectionRing;

    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 128;
    const shadowContext = shadowCanvas.getContext("2d");
    if (!shadowContext) {
      throw new Error("Gagal membuat bayangan untuk model mobil.");
    }
    const shadowGradient = shadowContext.createRadialGradient(128, 64, 10, 128, 64, 64);
    shadowGradient.addColorStop(0, "rgba(0, 0, 0, 0.68)");
    shadowGradient.addColorStop(0.55, "rgba(0, 0, 0, 0.36)");
    shadowGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    shadowContext.fillStyle = shadowGradient;
    shadowContext.fillRect(0, 0, shadowCanvas.width, shadowCanvas.height);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 4.8),
      new THREE.MeshBasicMaterial({
        map: new THREE.CanvasTexture(shadowCanvas),
        transparent: true,
        depthWrite: false,
        opacity: 0.9,
      }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.025;
    car.add(shadow);

    scene.add(car);
    cars.push(car);
  }

  function setCameraZoom(value) {
    cameraZoom = THREE.MathUtils.clamp(value, 5.5, 32);
  }

  function getCarAtPointer(event) {
    const bounds = canvas.getBoundingClientRect();
    pointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    pointer.y = -((event.clientY - bounds.top) / bounds.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster
      .intersectObjects(cars, true)
      .find((item) => item.object.userData.car);
    return hit?.object.userData.car ?? null;
  }

  function selectCar(car) {
    const alreadySelected = car.visible && car.userData.selectionRing.visible;
    cars.forEach((candidate) => {
      candidate.visible = candidate === car;
      candidate.userData.selectionRing.visible = candidate === car;
    });
    car.userData.targetRotation = car.rotation.y + 0.28;
    if (!alreadySelected) {
      cameraTargetX = car.position.x;
      cameraTargetY = 1.2;
      cameraTargetZ = car.position.z;
      setCameraZoom(9);
    }
    setSelectionMessage("@cars.selected", { name: car.userData.name });
  }

  function resetCarView() {
    cars.forEach((car) => {
      car.visible = true;
      car.userData.selectionRing.visible = false;
      car.userData.targetRotation = car.userData.baseRotation;
    });
    hoveredCar = null;
    cameraTargetX = window.innerWidth < 700 ? 0 : 2.2;
    cameraTargetY = window.innerWidth < 700 ? 2.4 : 1.4;
    cameraTargetZ = window.innerWidth < 700 ? 3.6 : 1.8;
    cameraAzimuth = 0;
    cameraElevation = window.innerWidth < 700 ? 0.28 : 0.19;
    setCameraZoom(window.innerWidth < 700 ? 15 : 21);
    setSelectionMessage("@cars.help");
  }

  canvas.addEventListener("pointerdown", (event) => {
    activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (activePointers.size === 2) {
      const points = [...activePointers.values()];
      pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      pointerState.dragCar = null;
      pointerState.down = false;
      return;
    }
    if (event.button !== 0 && event.pointerType !== "touch") return;
    pointerState.down = true;
    pointerState.cameraMoved = false;
    pointerState.lastX = event.clientX;
    pointerState.lastY = event.clientY;
    pointerState.dragCar = getCarAtPointer(event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointermove", (event) => {
    if (activePointers.has(event.pointerId)) {
      activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (activePointers.size === 2) {
      const points = [...activePointers.values()];
      const nextDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (pinchDistance) setCameraZoom(cameraZoom - (nextDistance - pinchDistance) * 0.025);
      pinchDistance = nextDistance;
      return;
    }
    if (pointerState.down && pointerState.dragCar) {
      pointerState.dragCar.rotation.y += (event.clientX - pointerState.lastX) * 0.012;
      pointerState.lastX = event.clientX;
    } else if (pointerState.down) {
      const deltaX = event.clientX - pointerState.lastX;
      const deltaY = event.clientY - pointerState.lastY;
      if (Math.abs(deltaX) + Math.abs(deltaY) > 0) pointerState.cameraMoved = true;
      cameraAzimuth -= deltaX * 0.006;
      cameraElevation = THREE.MathUtils.clamp(cameraElevation + deltaY * 0.004, -0.15, 1.05);
      pointerState.lastX = event.clientX;
      pointerState.lastY = event.clientY;
    } else if (event.pointerType === "mouse") {
      const bounds = canvas.getBoundingClientRect();
      pointerOffset.x = (event.clientX - bounds.left) / bounds.width - 0.5;
      pointerOffset.y = (event.clientY - bounds.top) / bounds.height - 0.5;
      hoveredCar = getCarAtPointer(event);
      canvas.style.cursor = hoveredCar ? "pointer" : "grab";
      cars.forEach((car) => {
        if (car !== hoveredCar && car.userData.selectionRing.visible === false) {
          car.userData.selectionRing.visible = false;
        }
      });
      if (hoveredCar) {
        hoveredCar.userData.selectionRing.visible = true;
        hoveredCar.userData.selectionRing.material.color.set(0xffaa55);
        hoveredCar.userData.selectionRing.material.opacity = 0.9;
        setSelectionMessage("@cars.hover", { name: hoveredCar.userData.name });
      } else if (selectionStatus) {
        setSelectionMessage("@cars.help");
        cars.forEach((car) => {
          car.userData.selectionRing.material.color.set(0x59aaff);
          car.userData.selectionRing.material.opacity = 0.78;
          car.userData.selectionRing.visible = false;
        });
      }
    }
  });

  function releasePointer(event) {
    activePointers.delete(event.pointerId);
    pinchDistance = activePointers.size === 2 ? pinchDistance : 0;
    if (pointerState.down) {
      if (pointerState.dragCar) selectCar(pointerState.dragCar);
      else if (!pointerState.cameraMoved) resetCarView();
    }
    pointerState.down = false;
    pointerState.dragCar = null;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
  }

  canvas.addEventListener("pointerup", releasePointer);
  canvas.addEventListener("pointercancel", releasePointer);
  canvas.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      setCameraZoom(cameraZoom + Math.sign(event.deltaY) * 1.5);
    },
    { passive: false },
  );

  document.querySelectorAll("[data-car-zoom]").forEach((button) => {
    button.addEventListener("click", () => {
      setCameraZoom(cameraZoom + Number(button.dataset.carZoom) * 2.4);
    });
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "+" || event.key === "=") setCameraZoom(cameraZoom - 1.5);
    if (event.key === "-" || event.key === "_") setCameraZoom(cameraZoom + 1.5);
    if (event.key === "Escape") resetCarView();
  });

  function resize() {
    const { width, height } = hero.getBoundingClientRect();
    if (!width || !height) return;
    const nextCompactLayout = width < 700;
    if (nextCompactLayout !== compactLayout) {
      compactLayout = nextCompactLayout;
      cameraElevation = compactLayout ? 0.28 : 0.19;
      cameraTargetY = compactLayout ? 2.4 : 1.4;
      cameraTargetZ = compactLayout ? 0 : 1.8;
    }
    const compactPositions = mobileLayout
      ? [{ x: 0, z: 3.6, scale: 0.62 }]
      : [
      { x: -1.65, z: 5.6, scale: 0.46 },
      { x: 1.65, z: 5.6, scale: 0.46 },
      { x: -2.1, z: -5.6, scale: 0.63 },
      { x: 2.1, z: -5.6, scale: 0.63 },
      ];
    cars.forEach((car, index) => {
      const compactPosition = compactPositions[index];
      const spec = car.userData.spec;
      car.position.x = compactLayout ? compactPosition.x : spec.x;
      car.position.z = compactLayout ? compactPosition.z : spec.z;
      car.userData.baseScale = compactLayout ? compactPosition.scale : spec.scale;
      car.scale.setScalar(car.userData.baseScale);
      car.rotation.y = car.userData.baseRotation;
      car.userData.targetRotation = car.rotation.y;
    });
    camera.aspect = width / height;
    const horizontalDistance = cameraZoom * Math.cos(cameraElevation);
    camera.position.set(
      cameraTargetX + Math.sin(cameraAzimuth) * horizontalDistance,
      cameraTargetY + Math.sin(cameraElevation) * cameraZoom,
      cameraTargetZ + Math.cos(cameraAzimuth) * horizontalDistance,
    );
    camera.fov = compactLayout ? 47 : 42;
    camera.lookAt(cameraTargetX, cameraTargetY, cameraTargetZ);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, mobileQuality ? 0.75 : 1),
    );
    renderer.setSize(width, height, false);
  }

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    heroVisible = entry.isIntersecting;
  }).observe(hero);
  resize();

  function animate(timestamp) {
    requestAnimationFrame(animate);
    if (!heroVisible || document.hidden || timestamp - lastFrame < (mobileQuality ? 50 : 33)) return;

    const delta = Math.min((timestamp - lastFrame) / 1000, 0.05);
    lastFrame = timestamp;
    const horizontalDistance = cameraZoom * Math.cos(cameraElevation);
    const targetCameraX = cameraTargetX + Math.sin(cameraAzimuth) * horizontalDistance;
    const targetCameraY = cameraTargetY + Math.sin(cameraElevation) * cameraZoom;
    const targetCameraZ = cameraTargetZ + Math.cos(cameraAzimuth) * horizontalDistance;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCameraX, 2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCameraY, 2, delta);
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      targetCameraZ,
      2,
      delta,
    );
    camera.lookAt(cameraTargetX, cameraTargetY, cameraTargetZ);

    keyLight.position.x = THREE.MathUtils.damp(
      keyLight.position.x,
      -5 + pointerOffset.x * 5,
      2,
      delta,
    );
    keyLight.position.y = THREE.MathUtils.damp(
      keyLight.position.y,
      9 - pointerOffset.y * 3,
      2,
      delta,
    );

    cars.forEach((car, index) => {
      car.rotation.y = THREE.MathUtils.damp(
        car.rotation.y,
        car.userData.targetRotation,
        2.2,
        delta,
      );
      const hoverScale = car === hoveredCar ? 1.06 : 1;
      const desiredScale = car.userData.baseScale * hoverScale;
      const restingHeight = reducedMotion
        ? 0
        : Math.sin(timestamp * 0.0011 + index * 1.7) * 0.018;
      car.scale.setScalar(
        THREE.MathUtils.damp(car.scale.x, desiredScale, 5, delta),
      );
      car.position.y = THREE.MathUtils.damp(
        car.position.y,
        car === hoveredCar ? 0.12 : restingHeight,
        4,
        delta,
      );
    });
    renderer.render(scene, camera);
  }

  if (!mobileQuality) requestAnimationFrame(animate);

  const failedModels = [];
  let nextModelIndex = 0;
  const loadWorker = async () => {
    while (nextModelIndex < activeCarSpecs.length) {
      const spec = activeCarSpecs[nextModelIndex];
      nextModelIndex += 1;

      try {
        const { scene: model } = await loadModel(spec.file);
        addCar(spec, model);
        resize();
      } catch (error) {
        console.error(`Gagal memuat ${spec.name}`, error);
        failedModels.push(spec.name);
      }
    }
  };

  const workers = Array.from(
    { length: Math.min(2, activeCarSpecs.length) },
    () => loadWorker(),
  );

  Promise.all(workers).then(() => {
    resize();
    if (mobileQuality) requestAnimationFrame(animate);
    if (loaderStatus) {
      setLoaderMessage(
        failedModels.length ? "@cars.failed" : "@cars.ready",
        failedModels.length
          ? { names: failedModels.join(", ") }
          : { count: cars.length },
      );
      if (!failedModels.length) {
        window.setTimeout(() => loaderStatus.classList.add("is-ready"), 1800);
      }
    }
    if (selectionStatus && cars.length === 0) {
      setSelectionMessage("@cars.none");
    }
  });
}
