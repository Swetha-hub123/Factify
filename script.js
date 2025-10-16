// ======== 🌈 NEON THEME TOGGLE + MEMORY ========
const themeSwitch = document.getElementById("themeSwitch");

window.addEventListener("load", () => {
  const savedTheme = localStorage.getItem("theme") || "dark";
  if (savedTheme === "dark") {
    document.body.classList.add("dark-theme");
    if (themeSwitch) themeSwitch.checked = true;
  } else {
    document.body.classList.add("light-theme");
    if (themeSwitch) themeSwitch.checked = false;
  }
});

if (themeSwitch) {
  themeSwitch.addEventListener("change", () => {
    const dark = themeSwitch.checked;
    document.body.classList.toggle("dark-theme", dark);
    document.body.classList.toggle("light-theme", !dark);
    localStorage.setItem("theme", dark ? "dark" : "light");

    // Neon pulse glow
    themeSwitch.parentElement.classList.add("pulse");
    setTimeout(() => themeSwitch.parentElement.classList.remove("pulse"), 500);
  });
}

// ======== 💫 THREE.JS 3D BACKGROUND ========
import * as THREE from "https://unpkg.com/three@0.157.0/build/three.module.js";

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.domElement.style.position = "fixed";
renderer.domElement.style.top = "0";
renderer.domElement.style.left = "0";
renderer.domElement.style.zIndex = "-1";
document.body.appendChild(renderer.domElement);

// Lights
const light = new THREE.PointLight(0xffffff, 1.5);
light.position.set(10, 10, 10);
scene.add(light);
scene.add(new THREE.AmbientLight(0x404040, 2));

// Main Shape
const geometry = new THREE.IcosahedronGeometry(2, 1);
const material = new THREE.MeshStandardMaterial({
  color: 0x00bcd4,
  metalness: 0.6,
  roughness: 0.2
});
const shape = new THREE.Mesh(geometry, material);
scene.add(shape);

// Floating particles
const particleGeometry = new THREE.BufferGeometry();
const particleCount = 400;
const posArray = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount * 3; i++) posArray[i] = (Math.random() - 0.5) * 30;
particleGeometry.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
const particleMaterial = new THREE.PointsMaterial({ size: 0.03, color: 0x00bcd4 });
const particles = new THREE.Points(particleGeometry, particleMaterial);
scene.add(particles);

camera.position.z = 5;

function animate() {
  requestAnimationFrame(animate);
  shape.rotation.x += 0.005;
  shape.rotation.y += 0.007;
  particles.rotation.y += 0.002;
  renderer.render(scene, camera);
}
animate();

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ======== 3D Color Reactivity (Theme Aware) ========
const observer = new MutationObserver(() => {
  const dark = document.body.classList.contains("dark-theme");
  if (dark) {
    material.color.set(0x00bcd4);
    particleMaterial.color.set(0x00bcd4);
  } else {
    material.color.set(0xff4081);
    particleMaterial.color.set(0xff4081);
  }
});
observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });

// ======== 🧾 LOGIN & REGISTER ========
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const notification = document.getElementById("notification");

    if (password !== confirmPassword) {
      notification.textContent = "Passwords do not match!";
      notification.style.color = "red";
      return;
    }

    const user = { name, email, password };
    localStorage.setItem("factify_user", JSON.stringify(user));
    notification.textContent = "Account Created Successfully!";
    notification.style.color = "lime";

    setTimeout(() => (window.location.href = "home.html"), 1200);
  });
}

// ======== 💼 JOB RECOMMENDATION ========
const jobList = document.getElementById("jobList");
if (jobList) {
  const companies = [
    "Google", "Microsoft", "Amazon", "Adobe", "Netflix", "Meta", "OpenAI", "Tesla",
    "IBM", "Intel", "Oracle", "Salesforce", "Atlassian", "Spotify", "Zoom",
    "Apple", "Stripe", "Uber", "Airbnb", "Dropbox"
  ];
  const roles = ["SDE", "Frontend Developer", "Backend Engineer", "Full Stack Developer", "AI Engineer"];
  
  jobList.innerHTML = `<h2 style="color:#6366f1;">Recommended Jobs</h2>`;
  companies.forEach((company, i) => {
    const role = roles[i % roles.length];
    jobList.innerHTML += `
      <div class="job-card">
        <h3>${role}</h3>
        <p><strong>Company:</strong> ${company}</p>
        <p><strong>Type:</strong> Remote / Hybrid</p>
        <p><strong>Apply:</strong> careers@${company.toLowerCase()}.com</p>
      </div>`;
  });
  jobList.style.overflowY = "scroll";
  jobList.style.maxHeight = "80vh";
}

// ======== 📩 CONTACT FORM ========
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("userName").value;
    const email = document.getElementById("userEmail").value;
    const message = document.getElementById("userMessage").value;

    alert(`Thanks, ${name}! Your message has been sent.`);
    window.location.href = `mailto:swethaupwork@gmail.com?subject=Factify Query from ${name}&body=${message}`;
  });
}

// ======== 🔐 LOGOUT ========
const logoutBtn = document.getElementById("logout");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("factify_user");
    window.location.href = "index.html";
  });
}

// ======== 📱 SIDEBAR TOGGLE ========
function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("active");
}
window.toggleSidebar = toggleSidebar;

// ======== 🧭 LOAD PAGES DYNAMICALLY ========
async function loadPage(page) {
  const response = await fetch(page);
  const content = await response.text();
  document.getElementById("content").innerHTML = content;
  document.getElementById("sidebar").classList.remove("active");
}
window.loadPage = loadPage;
window.onload = () => loadPage("home.html");
