import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export type SceneVariant = "exterior" | "platform";
export type SceneView = {
  turn: (delta: number) => void;
  reset: () => void;
  setProgress: (progress: number) => void;
  dispose: () => void;
};

type Options = {
  canvas: HTMLCanvasElement;
  variant: SceneVariant;
  progress: number;
  onReady: () => void;
  onError: () => void;
};

/** A small scene with no render loop while the learner is answering. */
export function createStationView({
  canvas,
  variant,
  progress,
  onReady,
  onError,
}: Options): SceneView {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.35;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const world = new THREE.Group();
  scene.add(world);
  scene.add(new THREE.HemisphereLight(0xe5f0ff, 0xd1ac79, 2.3));
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const key = new THREE.DirectionalLight(0xffe2b3, 3.3);
  key.position.set(-7, 14, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = key.shadow.camera.bottom = -11;
  key.shadow.camera.right = key.shadow.camera.top = 11;
  key.shadow.camera.far = 38;
  key.shadow.normalBias = 0.04;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc8e4ff, 1.5);
  fill.position.set(9, 7, -6);
  scene.add(fill);
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 100);
  const abort = new AbortController();
  const loader = new GLTFLoader();
  const target = new THREE.Vector3();
  const bounds = new THREE.Box3();
  const corners: THREE.Vector3[] = [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let disposed = false;
  let initialized = false;
  let reportedReady = false;
  let angle = 0.46;
  let renderFrame = 0;
  let travelFrame = 0;
  let train: THREE.Object3D | null = null;
  let trainX = -0.55;
  let desiredProgress = THREE.MathUtils.clamp(progress, 0, 1);

  function disposeObject(object: THREE.Object3D) {
    const textures = new Set<THREE.Texture>();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    object.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      geometries.add(child.geometry);
      const childMaterials = Array.isArray(child.material)
        ? child.material
        : [child.material];
      childMaterials.forEach((material) => {
        materials.add(material);
        Object.values(material).forEach((value) => {
          if (value instanceof THREE.Texture) textures.add(value);
        });
      });
    });
    textures.forEach((texture) => {
      const image = texture.source?.data;
      if (typeof ImageBitmap !== "undefined" && image instanceof ImageBitmap)
        image.close();
      texture.dispose();
    });
    materials.forEach((material) => material.dispose());
    geometries.forEach((geometry) => geometry.dispose());
  }

  async function model(name: string) {
    const response = await fetch(`/models/subway/${name}.glb`, {
      signal: abort.signal,
      cache: "force-cache",
    });
    if (!response.ok) throw new Error(`Unable to load ${name}`);
    const bytes = await response.arrayBuffer();
    if (disposed) return null;
    const gltf = await loader.parseAsync(bytes, "/models/subway/");
    if (disposed) {
      disposeObject(gltf.scene);
      return null;
    }
    gltf.scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return gltf.scene;
  }

  function updateCamera() {
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    camera.position.set(
      target.x + Math.sin(angle) * 22,
      target.y + 12,
      target.z + Math.cos(angle) * 22,
    );
    camera.lookAt(target);
    camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(
      camera.matrixWorld,
      0,
    );
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    let horizontal = 0;
    let vertical = 0;
    corners.forEach((point) => {
      const relative = point.clone().sub(target);
      horizontal = Math.max(horizontal, Math.abs(relative.dot(right)));
      vertical = Math.max(vertical, Math.abs(relative.dot(up)));
    });
    const aspect = width / height;
    const halfHeight = Math.max(vertical, horizontal / aspect, 0.1) * 1.1;
    camera.left = -halfHeight * aspect;
    camera.right = halfHeight * aspect;
    camera.top = halfHeight;
    camera.bottom = -halfHeight;
    camera.updateProjectionMatrix();
  }

  function draw() {
    renderFrame = 0;
    if (disposed || !initialized) return;
    try {
      renderer.render(scene, camera);
      if (!reportedReady) {
        reportedReady = true;
        onReady();
      }
    } catch {
      fail();
    }
  }
  function requestDraw() {
    if (!renderFrame && !disposed && initialized)
      renderFrame = window.requestAnimationFrame(draw);
  }
  function resize() {
    if (disposed || !initialized) return;
    updateCamera();
    requestDraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function moveTrain(next: number) {
    desiredProgress = THREE.MathUtils.clamp(next, 0, 1);
    if (!train || disposed) return;
    window.cancelAnimationFrame(travelFrame);
    const destination = -0.55 + desiredProgress * 1.1;
    const start = trainX;
    const startedAt = performance.now();
    function step(now: number) {
      if (!train || disposed) return;
      const t = reducedMotion.matches
        ? 1
        : Math.min(1, (now - startedAt) / 700);
      trainX = THREE.MathUtils.lerp(start, destination, 1 - (1 - t) ** 3);
      train.position.x = trainX;
      requestDraw();
      travelFrame = t < 1 ? window.requestAnimationFrame(step) : 0;
    }
    travelFrame = window.requestAnimationFrame(step);
  }

  function lost(event: Event) {
    event.preventDefault();
    fail();
  }
  canvas.addEventListener("webglcontextlost", lost);
  const loadTimer = window.setTimeout(fail, 20000);

  async function build() {
    // Promise results enter the scene as soon as they arrive, so cleanup also
    // covers a partial failure after another model has completed.
    const load = async (
      id: string,
      position: [number, number, number] = [0, 0, 0],
      scale = 1,
      rotation = 0,
    ) => {
      const object = await model(id);
      if (!object) return;
      if (disposed) {
        disposeObject(object);
        return;
      }
      object.position.set(...position);
      object.scale.setScalar(scale);
      object.rotation.y = rotation;
      world.add(object);
      if (id === "friendly_train") train = object;
    };
    try {
      if (variant === "exterior") {
        await Promise.all([
          load("station_exterior"),
          load("station_conductor", [-2.1, 0.71, 3.0]),
          load("traveler", [1.85, 0.71, 3.0]),
        ]);
      } else {
        await Promise.all([
          load("station_platform"),
          load("friendly_train", [trainX, 0.715, 1.85], 0.65, Math.PI / 2),
        ]);
      }
      if (disposed) return;
      bounds.setFromObject(world);
      bounds.getCenter(target);
      for (const x of [bounds.min.x, bounds.max.x])
        for (const y of [bounds.min.y, bounds.max.y])
          for (const z of [bounds.min.z, bounds.max.z])
            corners.push(new THREE.Vector3(x, y, z));
      initialized = true;
      window.clearTimeout(loadTimer);
      updateCamera();
      requestDraw();
      moveTrain(desiredProgress);
    } catch {
      if (!disposed) fail();
    }
  }

  function cleanup() {
    if (disposed) return;
    disposed = true;
    abort.abort();
    window.clearTimeout(loadTimer);
    window.cancelAnimationFrame(renderFrame);
    window.cancelAnimationFrame(travelFrame);
    observer.disconnect();
    canvas.removeEventListener("webglcontextlost", lost);
    disposeObject(world);
    key.shadow.map?.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    world.clear();
    scene.clear();
  }
  function fail() {
    cleanup();
    onError();
  }
  void build();

  return {
    turn(delta) {
      angle = THREE.MathUtils.clamp(angle + delta, -0.35, 0.95);
      resize();
    },
    reset() {
      angle = 0.46;
      resize();
    },
    setProgress: moveTrain,
    dispose: cleanup,
  };
}
