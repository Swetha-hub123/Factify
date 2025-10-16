/* app.js
   Handles:
    - theme toggle
    - 3D canvas background (three.js simple particles + parallax)
    - login/register localStorage
    - show/hide password
    - 3D notification animation (CSS + JS)
    - resume autofill stub (text/json parse)
    - loads data/companies.json if present and lists samples
    - mailto demo
*/

// ===== DOM helpers =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== Theme toggle =====
const body = document.body;
const themeSwitch = $('#theme-switch');
const themeKnob = $('#theme-knob');

// Load stored theme (persist)
const storedTheme = localStorage.getItem('factify_theme');
if (storedTheme === 'light') body.classList.add('light-theme');

function updateThemeToggleUI() {
  const isLight = body.classList.contains('light-theme');
  themeSwitch.setAttribute('aria-pressed', isLight ? 'true' : 'false');
  themeKnob.style.transform = isLight ? 'translateX(26px)' : 'translateX(0)';
}
updateThemeToggleUI();

themeSwitch.addEventListener('click', () => {
  body.classList.toggle('light-theme');
  localStorage.setItem('factify_theme', body.classList.contains('light-theme') ? 'light' : 'dark');
  updateThemeToggleUI();
});

// ===== Basic panel switching (login/register) =====
const btnLogin = $('#btn-show-login');
const btnRegister = $('#btn-show-register');
const loginForm = $('#login-form');
const registerForm = $('#register-form');

function showLogin() {
  loginForm.style.display = 'block';
  registerForm.style.display = 'none';
  btnLogin.classList.remove('ghost');
  btnRegister.classList.add('ghost');
}
function showRegister() {
  loginForm.style.display = 'none';
  registerForm.style.display = 'block';
  btnLogin.classList.add('ghost');
  btnRegister.classList.remove('ghost');
}
btnLogin.addEventListener('click', showLogin);
btnRegister.addEventListener('click', showRegister);

// default show register (as in index)
showRegister();

// ===== Password toggle =====
function bindPwToggle(btnId, inputId) {
  const btn = $(btnId);
  const input = $(inputId);
  btn.addEventListener('click', () => {
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = '🙈';
    } else {
      input.type = 'password';
      btn.textContent = '👁️';
    }
  });
}
bindPwToggle('#reg-pw-toggle', '#reg-password');
bindPwToggle('#login-pw-toggle', '#login-password');

// ===== LocalStorage: users array =====
function getUsers() {
  try {
    return JSON.parse(localStorage.getItem('factify_users') || '[]');
  } catch (e) {
    return [];
  }
}
function saveUsers(users) {
  localStorage.setItem('factify_users', JSON.stringify(users, null, 2));
}

// ===== Register handler =====
$('#register-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const name = $('#reg-name').value.trim();
  const email = $('#reg-email').value.trim().toLowerCase();
  const pw = $('#reg-password').value;
  const confirm = $('#reg-confirm').value;

  if (!name || !email || !pw) {
    alert('Please fill name, email and password.');
    return;
  }
  if (pw !== confirm) {
    alert('Passwords do not match.');
    return;
  }

  const users = getUsers();
  if (users.some(u => u.email === email)) {
    alert('Email already registered (local demo). Try login or a different email.');
    return;
  }

  const newUser = {
    id: Date.now(),
    name, email,
    passwordHash: btoa(pw), // NOT secure: demo only — base64 as placeholder
    createdAt: new Date().toISOString()
  };
  users.push(newUser);
  saveUsers(users);

  showNotify(`${name.split(' ')[0]} — account created`, 'Welcome to Factify! Your account is saved locally.');

  // clear small fields
  $('#reg-password').value = '';
  $('#reg-confirm').value = '';
  // switch to login
  showLogin();
  $('#login-email').value = email;
});

// ===== Login handler (demo) =====
$('#login-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const email = $('#login-email').value.trim().toLowerCase();
  const pw = $('#login-password').value;
  const users = getUsers();
  const u = users.find(x => x.email === email);
  if (!u || u.passwordHash !== btoa(pw)) {
    alert('Invalid credentials (demo).');
    return;
  }
  // simulate successful login -> redirect to home page (placeholder)
  showNotify(`Welcome back, ${u.name.split(' ')[0]}`, 'Redirecting to Home (demo).');
  // store current user
  localStorage.setItem('factify_current_user', JSON.stringify(u));
  // in real project: window.location.href = '/home.html'
});

// ===== Notification 3D (animated CSS block) =====
const notifyElem = $('#notify-sample');
function showNotify(title, sub) {
  $('#notify-title').textContent = title;
  $('#notify-sub').textContent = sub;
  notifyElem.style.display = 'flex';
  notifyElem.animate([
    { transform: 'translateY(24px) scale(0.9)', opacity: 0 },
    { transform: 'translateY(0px) scale(1)', opacity: 1 }
  ], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });

  // hide automatically after 4s
  setTimeout(() => {
    notifyElem.animate([
      { transform: 'translateY(0px) scale(1)', opacity: 1 },
      { transform: 'translateY(28px) scale(0.92)', opacity: 0 }
    ], { duration: 300, easing: 'ease' }).onfinish = () => {
      notifyElem.style.display = 'none';
    };
  }, 3600);
}

// ===== Resume autofill (very simple heuristic demo) =====
const resumeInput = $('#resume-file');
const resumeResult = $('#resume-scan-result');

resumeInput.addEventListener('change', async (ev) => {
  const file = ev.target.files && ev.target.files[0];
  if (!file) return;
  const name = file.name.toLowerCase();
  if (name.endsWith('.json')) {
    try {
      const txt = await file.text();
      const data = JSON.parse(txt);
      // try to extract
      const extracted = {
        name: data.name || data.fullName || data.full_name || '',
        email: data.email || data.mail || ''
      };
      resumeResult.textContent = `Parsed JSON resume: ${extracted.name || '-'} ${extracted.email ? '• ' + extracted.email : ''}`;
      // store parsed profile as draft dashboard
      localStorage.setItem('factify_resume_draft', JSON.stringify(extracted));
    } catch (e) {
      resumeResult.textContent = 'Error parsing JSON resume.';
    }
  } else if (name.endsWith('.txt')) {
    const txt = await file.text();
    // basic regex for name / email
    const emailMatch = txt.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    // try to guess a name as first non-empty line
    const lines = txt.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const possibleName = lines.length ? lines[0] : '';
    resumeResult.textContent = `Parsed TXT resume: ${possibleName || '-'} ${emailMatch ? '• ' + emailMatch[0] : ''}`;
    const extracted = { name: possibleName, email: emailMatch ? emailMatch[0] : '' };
    localStorage.setItem('factify_resume_draft', JSON.stringify(extracted));
  } else {
    resumeResult.textContent = 'Unsupported file type (demo: use .txt or .json).';
  }
});

// ===== Sample companies loader (fetch local JSON) =====
async function loadSampleCompanies() {
  const list = $('#sample-companies');
  list.innerHTML = '<li class="text-muted">Loading...</li>';
  try {
    const resp = await fetch('data/companies.json');
    if (!resp.ok) throw new Error('no data');
    const arr = await resp.json();
    list.innerHTML = '';
    arr.slice(0, 10).forEach(c => {
      const li = document.createElement('li');
      li.textContent = `${c.name} — ${c.type} ${c.flags ? '('+c.flags.join(', ')+')' : ''}`;
      list.appendChild(li);
    });
  } catch (e) {
    list.innerHTML = '<li class="text-muted">No sample data found. Click "Load samples" to create demo data locally.</li>';
  }
}
loadSampleCompanies();

// create sample data into localStorage (if user clicks)
$('#btn-sample-data').addEventListener('click', () => {
  // copy companies.json into localStorage as fallback for demo
  const demo = [
    {"name":"TuringTech Pvt Ltd","type":"real","notes":"Hiring portal link and domain match","flags":[]},
    {"name":"GlobeSoft","type":"real","notes":"Verified job listing and LinkedIn presence","flags":[]},
    {"name":"GreenWave Solutions","type":"real","notes":"Recruiter email matches company domain","flags":[]},
    {"name":"EduFuture Inc","type":"real","notes":"Has interview schedule and contact info","flags":[]},
    {"name":"ByteLabs","type":"real","notes":"Patent/press mentions","flags":[]},
    {"name":"QuickHire Remote","type":"scam","notes":"Generic gmail recruiter, asks for fees","flags":["asks-money","free-email"]},
    {"name":"Work-from-home FastPay","type":"scam","notes":"Promise high pay for small effort; suspicious domain","flags":["too-good","suspicious-domain"]},
    {"name":"InterviewAssist Offers","type":"scam","notes":"Requires payment for 'interview slot'","flags":["asks-money"]},
    {"name":"PayRoll Now","type":"scam","notes":"Unverified, no company page","flags":["no-web-presence"]},
    {"name":"Remote-Grant","type":"scam","notes":"Immediate acceptance and asks for bank details","flags":["asks-bank-details"]}
  ];
  localStorage.setItem('factify_companies_demo', JSON.stringify(demo, null, 2));
  alert('Demo sample companies saved in localStorage (for this browser). Reload page to see them in the right panel if you also created data/companies.json.');
  loadSampleCompanies();
});

// also try to list from localStorage fallback
function listFromLocalStorageFallback() {
  const list = $('#sample-companies');
  const raw = localStorage.getItem('factify_companies_demo');
  if (!raw) return;
  const arr = JSON.parse(raw);
  list.innerHTML = '';
  arr.forEach(c => {
    const li = document.createElement('li');
    li.textContent = `${c.name} — ${c.type} ${c.flags ? '('+c.flags.join(', ')+')' : ''}`;
    list.appendChild(li);
  });
}
setTimeout(listFromLocalStorageFallback, 600);

// ===== mailto demo button =====
$('#mailto-btn').addEventListener('click', () => {
  const subject = encodeURIComponent('Factify — Test query from demo');
  const body = encodeURIComponent('This is a test message from the Factify demo. Please ignore.');
  window.location.href = `mailto:swethaupwork@gmail.com?subject=${subject}&body=${body}`;
});

// ===== three.js background: simple floating particles + parallax =====
(function initThreeBG() {
  try {
    const canvas = document.getElementById('bg-canvas');
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    renderer.setPixelRatio(dpr);

    let w = innerWidth, h = innerHeight;
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 1000);
    camera.position.z = 60;

    // create particle geometry
    const count = 120;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      positions[i*3] = (Math.random() - 0.5) * 200;
      positions[i*3+1] = (Math.random() - 0.5) * 120;
      positions[i*3+2] = (Math.random() - 0.5) * 80;
      sizes[i] = 2 + Math.random() * 10;
    }
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 2.4,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      // color will adapt to theme via CSS variable read
      color: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#6ee7b7'
    });
    const points = new THREE.Points(geometry, material);
    scene.add(points);

    // subtle rotation animation
    function animate() {
      const t = Date.now() * 0.0002;
      points.rotation.y = t * 0.6;
      points.rotation.x = Math.sin(t * 0.3) * 0.08;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    }
    animate();

    // resize handling
    window.addEventListener('resize', () => {
      w = innerWidth; h = innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });

    // parallax with pointer
    let px = 0, py = 0;
    window.addEventListener('pointermove', (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * -2;
      points.rotation.y = px * 0.3;
      points.rotation.x = py * 0.2;
    });
  } catch (e) {
    // three.js failed — silently ignore (demo)
    console.warn('three.js init error (demo):', e);
  }
})();

// ===== try load companies.json into local preview area (if available) =====
(async function tryLoadLocalJSON() {
  try {
    const resp = await fetch('data/companies.json');
    if (!resp.ok) return;
    const arr = await resp.json();
    // also cache into local storage as source of truth for this demo
    localStorage.setItem('factify_companies_file', JSON.stringify(arr, null, 2));
    console.log('companies.json loaded');
  } catch (e) { /* ignore */ }
})();
