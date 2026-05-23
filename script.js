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
  const ambient = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambient);

  // Main sun light - simulating natural sunlight on solar panels
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
  keyLight.position.set(5, 9, 6);
  keyLight.castShadow = false;
  scene.add(keyLight);

  // Fill light - soft light from sky
  const fillLight = new THREE.PointLight(0x87ceeb, 0.9, 20);
  fillLight.position.set(-8, 6, 5);
  scene.add(fillLight);

  // Rim light - highlighting panel edges
  const rimLight = new THREE.PointLight(0xffd700, 0.6, 22);
  rimLight.position.set(6, 2, 8);
  scene.add(rimLight);

  // Golden hour glow
  const warmLight = new THREE.PointLight(0xffa500, 0.4, 18);
  warmLight.position.set(-5, 5, -6);
  scene.add(warmLight);

  // Sun ball - bright center
  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 0.28 })
  );
  sunBall.position.set(5, 7.5, -2.5);
  scene.add(sunBall);

  // Sun glow halo
  const flare = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 40),
    new THREE.MeshBasicMaterial({ color: 0xffe38a, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending })
  );
  flare.rotation.x = Math.PI / 2;
  flare.position.set(5, 7.5, -2.5);
  scene.add(flare);
}

function createPanelMesh(width, height, depth, color) {
  // Frame - aluminum
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.22, depth + 0.06, height + 0.22),
    new THREE.MeshStandardMaterial({ 
      color: 0x888888, 
      metalness: 0.85, 
      roughness: 0.12,
      map: createMetalTexture()
    })
  );

  // Back sheet - dark aluminum
  const backSheet = new THREE.Mesh(
    new THREE.BoxGeometry(width * 0.96, depth * 0.8, height * 0.96),
    new THREE.MeshPhysicalMaterial({
      color: 0x1a1a1a,
      metalness: 0.4,
      roughness: 0.3,
      emissive: 0x0a0a0a,
      emissiveIntensity: 0.02,
    })
  );
  backSheet.position.y = -depth / 2 + 0.01;

  // Glass surface with realistic PV cell appearance
  const glassGeometry = new THREE.PlaneGeometry(width * 0.94, height * 0.94);
  
  // Create cell grid texture
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a1929';
  ctx.fillRect(0, 0, 256, 256);
  
  // Draw grid pattern for solar cells
  ctx.strokeStyle = '#1a2a3a';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 10; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 25.6, 0);
    ctx.lineTo(i * 25.6, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 25.6);
    ctx.lineTo(256, i * 25.6);
    ctx.stroke();
  }
  
  // Add some subtle variations
  ctx.fillStyle = 'rgba(10, 25, 41, 0.3)';
  for (let i = 0; i < 100; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  
  const glass = new THREE.Mesh(
    glassGeometry,
    new THREE.MeshPhysicalMaterial({
      map: texture,
      metalness: 0.15,
      roughness: 0.08,
      transparent: true,
      opacity: 0.9,
      transmission: 0.4,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      ior: 1.52,
    })
  );
  glass.rotation.x = -Math.PI / 2;
  glass.position.y = depth / 2 + 0.02;

  // Bus bar lines - copper colored
  const busLines = new THREE.Group();
  const busMaterial = new THREE.MeshBasicMaterial({ color: 0xb87333, transparent: true, opacity: 0.6 });
  
  // Horizontal bus bars
  for (let i = 0; i < 3; i++) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.88, 0.025), busMaterial);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set(0, depth / 2 + 0.025, (i - 1) * 0.35);
    busLines.add(bar);
  }
  
  // Vertical bus bars
  for (let i = 0; i < 4; i++) {
    const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.025, height * 0.88), busMaterial);
    bar.rotation.x = -Math.PI / 2;
    bar.position.set((i - 1.5) * 0.45, depth / 2 + 0.025, 0);
    busLines.add(bar);
  }

  const group = new THREE.Group();
  group.add(frame, backSheet, glass, busLines);
  return group;
}

function createMetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  
  for (let i = 0; i < 128; i++) {
    for (let j = 0; j < 128; j++) {
      const noise = Math.random() * 40;
      const grayValue = 130 + noise;
      ctx.fillStyle = `rgb(${grayValue}, ${grayValue}, ${grayValue})`;
      ctx.fillRect(i, j, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

function createPanelArray() {
  panelGroup = new THREE.Group();
  
  // Create a realistic solar panel array - 6 panels (2 rows x 3 columns)
  const panelsPerRow = 3;
  const rowCount = 2;
  const panelSpacingX = 3.85;
  const panelSpacingZ = 2.2;
  
  for (let row = 0; row < rowCount; row++) {
    for (let col = 0; col < panelsPerRow; col++) {
      const panel = createPanelMesh(3.2, 1.75, 0.12, 0x081a2d);
      const xPos = (col - (panelsPerRow - 1) / 2) * panelSpacingX;
      const zPos = row * panelSpacingZ - (rowCount - 1) * panelSpacingZ / 2;
      
      panel.position.set(xPos, 0.2, zPos);
      panel.rotation.x = -0.18;
      panel.rotation.y = Math.PI / 25;
      panelGroup.add(panel);
    }
  }

  // Mounting structure - metal rails
  const railMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x666666, 
    metalness: 0.7, 
    roughness: 0.25 
  });
  
  // Horizontal rails
  for (let i = 0; i < rowCount; i++) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(panelsPerRow * panelSpacingX + 0.5, 0.06, 0.08),
      railMaterial
    );
    rail.position.set(0, -0.15 + i * 2.0, -0.8);
    panelGroup.add(rail);
  }
  
  // Vertical supports
  for (let i = 0; i <= panelsPerRow; i++) {
    const support = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.8, 0.08),
      railMaterial
    );
    support.position.set((i - 1.5) * panelSpacingX, 0.8, 0);
    panelGroup.add(support);
  }

  // Main carrier base
  const carrier = new THREE.Mesh(
    new THREE.BoxGeometry(panelsPerRow * panelSpacingX + 1.2, 0.1, rowCount * panelSpacingZ + 0.8),
    new THREE.MeshStandardMaterial({ 
      color: 0x555555, 
      metalness: 0.5, 
      roughness: 0.4 
    })
  );
  carrier.position.set(0, -0.3, 0);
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

function setupFAQ() {
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const question = item.querySelector('.faq-question');
    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all other items
      faqItems.forEach((otherItem) => {
        otherItem.classList.remove('open');
      });
      // Toggle current item
      if (!isOpen) {
        item.classList.add('open');
      }
    });
  });
}

function init() {
  createParticles();
  initScene();
  bindEvents();
  fadeInSections();
  setupTestimonials();
  setupFAQ();
  resize();
  animate();
  window.setTimeout(() => loader.classList.add('hidden'), 700);
}

window.addEventListener('DOMContentLoaded', init);
