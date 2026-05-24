const STORAGE_KEY = "karshaka-jobs";

function loadJobs() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveJobs(jobs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

function formatDate(iso, lang) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(lang === "te" ? "te-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function phoneDigits(phone) {
  return phone.replace(/\D/g, "").slice(-10);
}

function seedDemoJobs() {
  const jobs = loadJobs();
  if (jobs.length > 0) return;
  const today = new Date();
  const d = (offset) => {
    const x = new Date(today);
    x.setDate(x.getDate() + offset);
    return x.toISOString().slice(0, 10);
  };
  const demo = [
    {
      id: crypto.randomUUID(),
      farmerName: "Rama Rao",
      phone: "9876543210",
      crop: "rice",
      workType: "harvest",
      village: "Tanuku, West Godavari",
      workers: 10,
      wage: 450,
      startDate: d(2),
      duration: 5,
      notes: "Lunch provided. Start 6 AM.",
      createdAt: Date.now(),
    },
    {
      id: crypto.randomUUID(),
      farmerName: "Lakshmi Devi",
      phone: "9123456789",
      crop: "tomato",
      workType: "harvest",
      village: "Guntur",
      workers: 6,
      wage: 500,
      startDate: d(1),
      duration: 3,
      notes: "",
      createdAt: Date.now() - 1000,
    },
    {
      id: crypto.randomUUID(),
      farmerName: "Venkat",
      phone: "9988776655",
      crop: "cotton",
      workType: "weeding",
      village: "Nandyal",
      workers: 8,
      wage: 400,
      startDate: d(4),
      duration: 7,
      notes: "Transport from bus stand.",
      createdAt: Date.now() - 2000,
    },
  ];
  saveJobs(demo);
}

function renderJobs() {
  const list = document.getElementById("jobsList");
  const empty = document.getElementById("jobsEmpty");
  const search = document.getElementById("searchJobs").value.toLowerCase().trim();
  const cropFilter = document.getElementById("filterCrop").value;
  const lang = currentLang;

  let jobs = loadJobs().sort((a, b) => b.createdAt - a.createdAt);

  if (cropFilter) jobs = jobs.filter((j) => j.crop === cropFilter);
  if (search) {
    jobs = jobs.filter((j) => {
      const hay = [
        j.village,
        j.farmerName,
        labelCrop(j.crop),
        labelWork(j.workType),
        j.notes,
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(search);
    });
  }

  const count = loadJobs().length;
  const statFarmer = document.getElementById("statJobsFarmer");
  const statWorker = document.getElementById("statJobsWorker");
  if (statFarmer) statFarmer.textContent = count;
  if (statWorker) statWorker.textContent = count;

  list.innerHTML = "";
  if (jobs.length === 0) {
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  jobs.forEach((job) => {
    const card = document.createElement("article");
    card.className = "job-card";
    card.setAttribute("role", "listitem");
    const emoji = cropEmoji[job.crop] || "🌱";
    const tel = phoneDigits(job.phone);
    card.innerHTML = `
      <div class="job-card-header">
        <span class="job-crop" aria-hidden="true">${emoji}</span>
        <span class="job-badge">${job.workers} ${t("job.workers")}</span>
      </div>
      <h3>${labelCrop(job.crop)} — ${labelWork(job.workType)}</h3>
      <ul class="job-meta">
        <li>📍 ${escapeHtml(job.village)}</li>
        <li>💰 ₹${job.wage} ${t("job.wage")}</li>
        <li>📅 ${formatDate(job.startDate, lang)} · ${job.duration} ${t("job.days")}</li>
        <li>👤 ${t("job.by")} ${escapeHtml(job.farmerName)}</li>
        ${job.notes ? `<li>📝 ${escapeHtml(job.notes)}</li>` : ""}
      </ul>
      <div class="job-actions">
        <a href="tel:+91${tel}" class="btn btn-primary btn-sm">${t("job.call")}</a>
        <a href="https://wa.me/91${tel}?text=${encodeURIComponent(
          lang === "te"
            ? `నమస్కారం, ${labelCrop(job.crop)} పని (${job.village}) గురించి అడుగుతున్నాను.`
            : `Hello, I am interested in the ${labelCrop(job.crop)} work in ${job.village}.`
        )}" class="btn btn-secondary btn-sm" target="_blank" rel="noopener">${t("job.whatsapp")}</a>
      </div>
    `;
    list.appendChild(card);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

function renderCropTags() {
  const container = document.getElementById("cropTags");
  const crops = ["rice", "cotton", "tomato", "maize", "chilli", "groundnut"];
  container.innerHTML = "";
  crops.forEach((c) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "crop-tag";
    btn.textContent = `${cropEmoji[c] || ""} ${labelCrop(c)}`;
    btn.addEventListener("click", () => {
      document.getElementById("filterCrop").value = c;
      document.getElementById("jobs").scrollIntoView({ behavior: "smooth" });
      renderJobs();
      showToast(`${t("toast.filter")}: ${labelCrop(c)}`);
    });
    container.appendChild(btn);
  });
}

function initForm() {
  const form = document.getElementById("postForm");
  const startDate = document.getElementById("startDate");
  const today = new Date().toISOString().slice(0, 10);
  startDate.min = today;
  startDate.value = today;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const success = document.getElementById("formSuccess");
    const error = document.getElementById("formError");
    success.classList.add("hidden");
    error.classList.add("hidden");

    if (!form.checkValidity()) {
      error.classList.remove("hidden");
      return;
    }

    const job = {
      id: crypto.randomUUID(),
      farmerName: document.getElementById("farmerName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      crop: document.getElementById("crop").value,
      workType: document.getElementById("workType").value,
      village: document.getElementById("village").value.trim(),
      workers: Number(document.getElementById("workers").value),
      wage: Number(document.getElementById("wage").value),
      startDate: document.getElementById("startDate").value,
      duration: Number(document.getElementById("duration").value),
      notes: document.getElementById("notes").value.trim(),
      createdAt: Date.now(),
    };

    const jobs = loadJobs();
    jobs.unshift(job);
    saveJobs(jobs);
    form.reset();
    startDate.value = today;
    document.getElementById("workers").value = 5;
    document.getElementById("wage").value = 400;
    document.getElementById("duration").value = 3;

    success.classList.remove("hidden");
    renderJobs();
    showToast(t("form.success"));
    document.getElementById("post").scrollIntoView({ behavior: "smooth" });
  });
}

function showWelcome() {
  document.getElementById("welcome").classList.remove("hidden");
  document.getElementById("appShell").classList.add("hidden");
  document.getElementById("stepLang").classList.remove("hidden");
  document.getElementById("stepRole").classList.add("hidden");
  document.body.style.overflow = "hidden";
}

function hideWelcome() {
  document.getElementById("welcome").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");
  document.body.style.overflow = "";
}

function goToRoleStep() {
  document.getElementById("stepLang").classList.add("hidden");
  document.getElementById("stepRole").classList.remove("hidden");
  setLanguage(currentLang);
}

function finishOnboarding(role) {
  setRole(role);
  setLanguage(currentLang);
  hideWelcome();
  applyRoleView();
  renderJobs();
  renderCropTags();
  window.scrollTo(0, 0);
}

function initOnboarding() {
  const welcome = document.getElementById("welcome");
  const appShell = document.getElementById("appShell");

  document.querySelectorAll("[data-pick-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.pickLang;
      goToRoleStep();
    });
  });

  document.querySelectorAll("[data-pick-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      finishOnboarding(btn.dataset.pickRole);
    });
  });

  document.getElementById("backToLang").addEventListener("click", () => {
    document.getElementById("stepRole").classList.add("hidden");
    document.getElementById("stepLang").classList.remove("hidden");
  });

  const openSwitch = () => {
    showWelcome();
    document.getElementById("stepLang").classList.remove("hidden");
    document.getElementById("stepRole").classList.add("hidden");
  };

  document.getElementById("switchRole").addEventListener("click", openSwitch);
  document.getElementById("switchRoleMobile").addEventListener("click", openSwitch);

  showWelcome();
}

function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("mobileNav");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    nav.hidden = !open;
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      nav.classList.remove("open");
      nav.hidden = true;
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  seedDemoJobs();
  initOnboarding();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });

  document.getElementById("searchJobs").addEventListener("input", renderJobs);
  document.getElementById("filterCrop").addEventListener("change", renderJobs);

  document.addEventListener("languageChanged", () => {
    renderJobs();
    renderCropTags();
  });

  document.addEventListener("roleChanged", () => {
    renderJobs();
    renderCropTags();
  });

  initForm();
  initMobileMenu();
});
