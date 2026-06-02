// ── CONFIG ──────────────────────────────────────
// Replace this with your actual Render backend URL after deployment
const API_BASE = "https://hamisi-portfolio-api.onrender.com";

// ── NAV: scroll effect + mobile toggle ──────────
const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 50);
});

menuToggle.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Close menu on link click
navLinks.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navLinks.classList.remove("open"));
});

// ── COUNTER ANIMATION ────────────────────────────
function animateCount(el) {
  const target = parseInt(el.dataset.target);
  let current = 0;
  const step = Math.ceil(target / 40);
  const interval = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(interval);
  }, 35);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll(".stat-num").forEach(animateCount);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });

const statsSection = document.querySelector(".about-stats");
if (statsSection) observer.observe(statsSection);

// ── FETCH SKILLS FROM BACKEND ────────────────────
async function loadSkills() {
  const grid = document.getElementById("skillsGrid");
  try {
    const res = await fetch(`${API_BASE}/api/skills`);
    if (!res.ok) throw new Error("Network response not ok");
    const skills = await res.json();

    grid.innerHTML = "";
    skills.forEach((skill, i) => {
      const card = document.createElement("div");
      card.className = "skill-card";
      card.style.animationDelay = `${i * 0.07}s`;
      card.innerHTML = `
        <div class="skill-icon">${skill.icon}</div>
        <div class="skill-name">${skill.name}</div>
        <div class="skill-cat">${skill.category}</div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    grid.innerHTML = `<div class="skill-loading">⚠ Could not load skills — check backend connection.</div>`;
    console.error("Skills fetch error:", err);
  }
}

// ── FETCH PROJECTS FROM BACKEND ──────────────────
async function loadProjects() {
  const grid = document.getElementById("projectsGrid");
  try {
    const res = await fetch(`${API_BASE}/api/projects`);
    if (!res.ok) throw new Error("Network response not ok");
    const projects = await res.json();

    grid.innerHTML = "";
    projects.forEach((proj, i) => {
      const card = document.createElement("div");
      card.className = "project-card";
      card.style.animationDelay = `${i * 0.1}s`;

      const links = proj.links
        .map(l => `<a href="${l.url}" target="_blank">${l.label} →</a>`)
        .join("");

      card.innerHTML = `
        <span class="project-tag">${proj.category}</span>
        <h3>${proj.title}</h3>
        <p>${proj.description}</p>
        <div class="project-links">${links}</div>
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    grid.innerHTML = `<div class="skill-loading">⚠ Could not load projects — check backend connection.</div>`;
    console.error("Projects fetch error:", err);
  }
}

// ── CONTACT FORM ─────────────────────────────────
const contactForm = document.getElementById("contactForm");
const formMsg = document.getElementById("formMsg");
const sendBtn = document.getElementById("sendBtn");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const body = {
    name: document.getElementById("fname").value.trim(),
    email: document.getElementById("femail").value.trim(),
    message: document.getElementById("fmessage").value.trim(),
  };

  if (!body.name || !body.email || !body.message) return;

  sendBtn.textContent = "Sending...";
  sendBtn.disabled = true;

  try {
    const res = await fetch(`${API_BASE}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    formMsg.className = "form-msg success";
    formMsg.textContent = data.message || "Message sent! I'll get back to you soon.";
    contactForm.reset();
  } catch (err) {
    formMsg.className = "form-msg error";
    formMsg.textContent = "Something went wrong. Try again later.";
    console.error("Contact form error:", err);
  } finally {
    sendBtn.textContent = "Send Message";
    sendBtn.disabled = false;
  }
});

// ── INIT ─────────────────────────────────────────
loadSkills();
loadProjects();
