import * as THREE from "three";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const layer = document.getElementById("bg-layer");

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.01, 1000);
camera.position.set(0, 0, 4); // nhìn thẳng để mô hình nằm giữa vòng HUD

// alpha: true để nền trong suốt, thấy được vòng HUD phía sau
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.domElement.id = "model-canvas";
layer.appendChild(renderer.domElement);

const model = new THREE.Group();
scene.add(model);

// Xoay, thu phóng bằng chuột
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

function makeDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(32, 32, 30, 0, Math.PI * 2);
  ctx.fill();
  return new THREE.CanvasTexture(c);
}

new OBJLoader().load("./assets/maltese.obj", (obj) => {
  const parts = [];
  obj.traverse((child) => {
    if (!child.isMesh) return;
    const src = child.geometry;
    if (!src.getAttribute("normal")) src.computeVertexNormals();
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", src.getAttribute("position"));
    g.setAttribute("normal", src.getAttribute("normal"));
    parts.push(g);
  });

  const merged = mergeGeometries(parts);
  merged.center();
  merged.computeBoundingBox();
  const size = merged.boundingBox.getSize(new THREE.Vector3());
  const s = 1.6 / Math.max(size.x, size.y, size.z); // đổi 1.6 để to/nhỏ
  merged.scale(s, s, s);

  const COUNT = 60000;
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(merged)).build();
  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const lightDir = new THREE.Vector3(1, 1, 0.2).normalize();

  for (let i = 0; i < COUNT; i++) {
    sampler.sample(p, n);
    p.toArray(positions, i * 3);
    const brightness = 0.08 + 0.92 * Math.max(n.dot(lightDir), 0);
    colors.fill(brightness, i * 3, i * 3 + 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    color: 0xff007a,
    vertexColors: true,
    size: 0.015,
    map: makeDotTexture(),
    alphaTest: 0.5
  });

  // Khối vô hình che các chấm ở mặt sau
  const blocker = new THREE.Mesh(merged, new THREE.MeshBasicMaterial({
    colorWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 4,
    polygonOffsetUnits: 4
  }));

  model.add(blocker, new THREE.Points(geometry, material));
});

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

renderer.setAnimationLoop(() => {
  model.rotation.y = -0.2;
  model.rotation.x = 0.2;
  renderer.render(scene, camera);
});