import * as THREE from 'three';
import './style.css';

// Three.js landing page interactions for Synergy Solar
// Modular setup: scene, camera, renderer, lighting, animation, page interactions.

const canvas = document.getElementById('solarCanvas');
const loader = document.getElementById('loader');
const heroParticles = document.getElementById('heroParticles');
const mobileMenu = document.getElementById('mobileMenu');
const hamburger = document.getElementById('hamburger');
const navbar = document.getElementById('navbar');
const testiTrack = document.getElementById('testiTrack');
const testiDots = document.getElementById('testiDots');
const contactForm = document.getElementById('contactForm');
const formSuccess = document.getElementById('formSuccess');

let renderer, scene, camera, panelGroup;
let targetRotation = { x: 0, y: 0 };
let mouse = { x: 0, y: 0 };
let scrollPosition = 0;
let lastScrollY = 0;
let testimonialIndex = 0;
const testimonialCount = document.querySelectorAll('.testi-card').length;
let heroTitle;
let premiumTiltCards = [];

const themeColor = 0xF9B42B;

function createRenderer() {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x05060f, 1);
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
}

function createCamera() {
  camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.4, 8);
}

function createLights() {
  const ambient = new THREE.AmbientLight(0xffffff, 0.28);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(4, 8, 5);
  keyLight.castShadow = false;
  scene.add(keyLight);

  const fillLight = new THREE.PointLight(0x6a9cff, 0.8, 16);
  fillLight.position.set(-6, 3, 4);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(themeColor, 0.45, 18);
  rimLight.position.set(5, -1, 6);
  scene.add(rimLight);

  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0.24 })
  );
  sunBall.position.set(4.5, 6, -3);
  scene.add(sunBall);

  const flare = new THREE.Mesh(
    new THREE.CircleGeometry(1.8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffe38a, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending })
  );
  flare.rotation.x = Math.PI / 2;
  flare.position.set(4.5, 6, -2.6);
  scene.add(flare);
}

function createPanelMesh(width, height, depth, color) {
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(width, depth, height),
    new THREE.MeshPhysicalMaterial({
      color: 0x091d34,
      metalness: 0.45,
      roughness: 0.22,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
      reflectivity: 0.5,
      emissive: 0x001a36,
      emissiveIntensity: 0.05,
    })
  );

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.94, height * 0.94),
    new THREE.MeshPhysicalMaterial({
      color: 0x0b2c45,
      metalness: 0.25,
      roughness: 0.1,
      transparent: true,
      opacity: 0.55,
      transmission: 0.7,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    })
  );
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = depth / 2 + 0.01;

  const lines = new THREE.Group();
  const lineMaterial = new THREE.MeshBasicMaterial({ color: 0x4dabf7, transparent: true, opacity: 0.28 });
  for (let i = -2; i <= 2; i += 1) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.9, 0.04), lineMaterial);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(0, depth / 2 + 0.02, i * 0.28);
    lines.add(bar);
  }

  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.18, depth + 0.04, height + 0.18),
    new THREE.MeshStandardMaterial({ color: 0x111f34, metalness: 0.9, roughness: 0.15 })
  );

  const group = new THREE.Group();
  group.add(base, glass, lines, frame);
  return group;
}

function createPanelArray() {
  panelGroup = new THREE.Group();
  const panelCount = 4;
  for (let i = 0; i < panelCount; i += 1) {
    const panel = createPanelMesh(3.2, 1.75, 0.12, 0x081a2d);
    panel.position.set((i - 1.5) * 3.8, 0, (i % 2) * 0.4);
    panel.rotation.x = -0.12;
    panel.rotation.y = Math.PI / 20;
    panelGroup.add(panel);
  }

  const carrier = new THREE.Mesh(
    new THREE.BoxGeometry(13.8, 0.08, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x101a2b, metalness: 0.4, roughness: 0.35 })
  );
  carrier.position.set(0, -0.08, 0);
  panelGroup.add(carrier);

  scene.add(panelGroup);
}

function initScene() {
  scene = new THREE.Scene();
  createRenderer();
  createCamera();
  createLights();
  createPanelArray();
}

function resize() {
  if (!renderer || !camera) return;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
  if (!renderer) return;

  scrollPosition = window.scrollY / window.innerHeight;
  const targetZ = 8 - Math.min(scrollPosition * 3.2, 3.5);
  const targetY = 1.4 - Math.min(scrollPosition * 0.9, 0.85);
  camera.position.z += (targetZ - camera.position.z) * 0.08;
  camera.position.y += (targetY - camera.position.y) * 0.08;
  camera.position.x += (Math.sin(performance.now() * 0.00022) * 0.18 - camera.position.x) * 0.04;

  panelGroup.rotation.y += 0.0025;
  panelGroup.rotation.y += (targetRotation.x - panelGroup.rotation.y) * 0.06;
  panelGroup.rotation.x += (targetRotation.y - panelGroup.rotation.x) * 0.06;
  panelGroup.position.y += (-scrollPosition * 0.75 - panelGroup.position.y) * 0.06;

  const sunAngle = performance.now() * 0.00012;
  scene.children.forEach((child) => {
    if (child.type === 'DirectionalLight') {
      child.position.x = 5 + Math.cos(sunAngle) * 3;
      child.position.y = 7 + Math.sin(sunAngle) * 1.3;
    }
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

function createParticles() {
  const count = 40;
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    const size = Math.random() * 2 + 1;
    particle.style.width = `${size}px`;
    particle.style.height = `${size}px`;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.animationDuration = `${Math.random() * 18 + 10}s`;
    particle.style.animationDelay = `${-Math.random() * 12}s`;
    heroParticles.appendChild(particle);
  }
}

function bindEvents() {
  heroTitle = document.querySelector('.hero-title');
  premiumTiltCards = Array.from(document.querySelectorAll('.feature-card, .product-card, .install-card'));

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (event) => {
    mouse.x = (event.clientX / window.innerWidth - 0.5) * 2;
    mouse.y = (event.clientY / window.innerHeight - 0.5) * 2;
    targetRotation.x = -mouse.x * 0.22;
    targetRotation.y = mouse.y * 0.12;
  });

  window.addEventListener('scroll', () => {
    lastScrollY = window.scrollY;
    const active = window.scrollY > 20;
    navbar.classList.toggle('scrolled', active);
    if (heroTitle) {
      heroTitle.classList.toggle('scrolled', window.scrollY > 30);
    }
  });

  premiumTiltCards.forEach((card) => {
    card.addEventListener('pointermove', (event) => applyCardTilt(card, event));
    card.addEventListener('pointerleave', resetCardTilt);
  });

  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
  });

  document.querySelectorAll('.mobile-menu a').forEach((link) => {
    link.addEventListener('click', closeMobile);
  });

  const testiPrev = document.getElementById('testiPrev');
  const testiNext = document.getElementById('testiNext');
  if (testiPrev) testiPrev.addEventListener('click', () => slideTesti(testimonialIndex - 1));
  if (testiNext) testiNext.addEventListener('click', () => slideTesti(testimonialIndex + 1));

  contactForm.addEventListener('submit', submitForm);
}

function applyCardTilt(card, event) {
  const rect = card.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;
  const rotateX = (-y * 10).toFixed(2);
  const rotateY = (x * 10).toFixed(2);
  card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0px)`;
}

function resetCardTilt(event) {
  const card = event.currentTarget;
  card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
  card.style.transition = 'transform 0.45s ease';
  setTimeout(() => { card.style.transition = ''; }, 450);
}

function closeMobile() {
  mobileMenu.classList.remove('open');
}

function fadeInSections() {
  const sections = document.querySelectorAll('[data-aos]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.2 });
  sections.forEach((section) => observer.observe(section));
}

function setupTestimonials() {
  const dots = [];
  for (let i = 0; i < testimonialCount; i += 1) {
    const dot = document.createElement('button');
    dot.className = 'testi-dot';
    dot.onclick = () => slideTesti(i);
    testiDots.appendChild(dot);
    dots.push(dot);
  }
  updateTestimonialDots();
}

function slideTesti(index) {
  testimonialIndex = (index + testimonialCount) % testimonialCount;
  const width = document.querySelector('.testi-card').clientWidth + 24;
  testiTrack.style.transform = `translateX(-${testimonialIndex * width}px)`;
  updateTestimonialDots();
}

function updateTestimonialDots() {
  const dots = testiDots.querySelectorAll('.testi-dot');
  dots.forEach((dot, index) => {
    dot.classList.toggle('active', index === testimonialIndex);
  });
}

function submitForm(event) {
  event.preventDefault();
  contactForm.style.display = 'none';
  formSuccess.style.display = 'block';
  setTimeout(() => {
    contactForm.reset();
    contactForm.style.display = 'block';
    formSuccess.style.display = 'none';
  }, 6000);
}

function init() {
  createParticles();
  initScene();
  bindEvents();
  fadeInSections();
  setupTestimonials();
  resize();
  animate();
  window.setTimeout(() => loader.classList.add('hidden'), 700);
}

window.addEventListener('DOMContentLoaded', init);
