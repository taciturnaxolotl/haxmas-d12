import './style.css';
import * as THREE from 'three';

// Scene setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);

const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(animate);
renderer.render(scene, camera);

// Christmas Tree
const treeGroup = new THREE.Group();

// Tree layers (cones stacked on top of each other)
const treeLayers = [
  { radius: 3, height: 5, y: 0 },
  { radius: 2.5, height: 4.5, y: 3.5 },
  { radius: 2, height: 4, y: 6.5 },
  { radius: 1.5, height: 3.5, y: 9 }
];

const treeMaterial = new THREE.MeshBasicMaterial({ color: 0x0d5c0d });

treeLayers.forEach(layer => {
  const coneGeometry = new THREE.ConeGeometry(layer.radius, layer.height, 8);
  const cone = new THREE.Mesh(coneGeometry, treeMaterial);
  cone.position.y = layer.y;
  treeGroup.add(cone);
});

// Tree trunk
const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.5, 2, 8);
const trunkMaterial = new THREE.MeshBasicMaterial({ color: 0x4a2511 });
const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
trunk.position.y = -2;
treeGroup.add(trunk);

// Star on top
const starGeometry = new THREE.SphereGeometry(0.5, 8, 8);
const starMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00 });
const treeStar = new THREE.Mesh(starGeometry, starMaterial);
treeStar.position.y = 12;
treeGroup.add(treeStar);

// Twinkle lights
const lights = [];
for (let i = 0; i < 50; i++) {
  const lightGeometry = new THREE.SphereGeometry(0.15, 8, 8);
  const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xffffff];
  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  const lightMaterial = new THREE.MeshBasicMaterial({ color: randomColor });
  const light = new THREE.Mesh(lightGeometry, lightMaterial);
  
  // Random position on tree
  const angle = Math.random() * Math.PI * 2;
  const height = Math.random() * 11 - 2;
  const radiusAtHeight = height < 0 ? 0.4 : (3.5 - height * 0.25);
  const distance = Math.random() * radiusAtHeight;
  
  light.position.x = Math.cos(angle) * distance;
  light.position.y = height;
  light.position.z = Math.sin(angle) * distance;
  
  light.userData.originalIntensity = 1;
  light.userData.twinkleSpeed = Math.random() * 0.05 + 0.02;
  light.userData.twinkleOffset = Math.random() * Math.PI * 2;
  
  treeGroup.add(light);
  lights.push(light);
}

treeGroup.position.set(0, 0, 0);
scene.add(treeGroup);

// Set initial camera position for orbital view
const orbitRadius = 25;
const orbitHeight = 5;
camera.position.set(orbitRadius, orbitHeight, 0);
camera.lookAt(0, 5, 0); // Look at the center of the tree

// Add stars
function add_star() {
  const star_geometry = new THREE.SphereGeometry(0.25, 24, 24);
  const star_material = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const star = new THREE.Mesh(star_geometry, star_material);

  const [x, y, z] = Array(3)
    .fill()
    .map(() => THREE.MathUtils.randFloatSpread(200));

  star.position.set(x, y, z);
  scene.add(star);
}

Array(200).fill().forEach(add_star);

// Animation function
let time = 0;
function animate() {
  time += 0.016;
  
  // Spin the Christmas tree
  treeGroup.rotation.y += 0.005;
  
  // Twinkle the lights
  lights.forEach((light, index) => {
    const twinkle = Math.sin(time * light.userData.twinkleSpeed * 60 + light.userData.twinkleOffset) * 0.5 + 0.5;
    light.material.opacity = twinkle * 0.7 + 0.3;
    light.material.transparent = true;
  });
  
  // Make the star on top glow
  const starGlow = Math.sin(time * 3) * 0.3 + 0.7;
  treeStar.scale.set(starGlow, starGlow, starGlow);

  renderer.render(scene, camera);
}

// Scroll animation - orbit around the tree (infinite)
function moveCamera() {
  const t = document.body.getBoundingClientRect().top;
  
  // Calculate orbit angle based on scroll position (no limit)
  const angle = t / -500; // Continuous rotation, smaller divisor = faster rotation
  
  // Orbit camera around the tree
  const radius = 25;
  const height = 5 + Math.sin(angle) * 3; // Gentle vertical movement
  
  camera.position.x = Math.cos(angle) * radius;
  camera.position.z = Math.sin(angle) * radius;
  camera.position.y = height;
  
  // Always look at the tree center
  camera.lookAt(0, 5, 0);
}

document.body.onscroll = moveCamera;
moveCamera();

// Handle window resize
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
