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



function updateCloudStatus(mode) {

  const el = document.getElementById("cloudStatus");

  if (!el) return;

  el.classList.remove("hidden", "status-cloud", "status-local");

  if (mode === "cloud") {

    el.classList.add("status-cloud");

    el.textContent = t("cloud.online");

  } else {

    el.classList.add("status-local");

    el.textContent = t("cloud.local");

  }

}



function setJobsLoading(loading) {

  const loader = document.getElementById("jobsLoading");

  const list = document.getElementById("jobsList");

  if (loader) loader.classList.toggle("hidden", !loading);

  if (list) list.classList.toggle("jobs-loading", loading);

}



function renderJobs() {

  const list = document.getElementById("jobsList");

  const empty = document.getElementById("jobsEmpty");

  if (!list || !empty) return;



  const search = document.getElementById("searchJobs").value.toLowerCase().trim();

  const cropFilter = document.getElementById("filterCrop").value;

  const lang = currentLang;



  let jobs = [...getJobs()].sort((a, b) => b.createdAt - a.createdAt);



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



  const count = getJobs().length;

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

        <button
          type="button"
          class="btn btn-primary btn-sm js-reveal-contact"
          data-tel="${tel}"
          data-wa-text="${encodeURIComponent(
            lang === "te"
              ? `నమస్కారం, ${labelCrop(job.crop)} పని (${job.village}) గురించి అడుగుతున్నాను.`
              : `Hello, I am interested in the ${labelCrop(job.crop)} work in ${job.village}.`
          )}"
          aria-expanded="false"
        >${t("job.reveal")}</button>

        <a href="#" class="btn btn-secondary btn-sm js-call hidden" rel="nofollow">${t(
          "job.call"
        )}</a>

        <a href="#" class="btn btn-secondary btn-sm js-whatsapp hidden" target="_blank" rel="noopener nofollow">${t(
          "job.whatsapp"
        )}</a>

      </div>

    `;

    list.appendChild(card);

  });

}

function initJobCardActions() {
  const list = document.getElementById("jobsList");
  if (!list) return;

  list.addEventListener("click", (e) => {
    const revealBtn = e.target.closest?.(".js-reveal-contact");
    if (!revealBtn) return;

    const card = revealBtn.closest(".job-card");
    if (!card) return;

    const tel = revealBtn.dataset.tel;
    const waText = revealBtn.dataset.waText || "";

    const callLink = card.querySelector(".js-call");
    const waLink = card.querySelector(".js-whatsapp");
    if (!tel || !callLink || !waLink) return;

    callLink.href = `tel:+91${tel}`;
    waLink.href = `https://wa.me/91${tel}?text=${waText}`;

    callLink.classList.remove("hidden");
    waLink.classList.remove("hidden");
    revealBtn.classList.add("hidden");
    revealBtn.setAttribute("aria-expanded", "true");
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

  if (!container) return;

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

  const submitBtn = form.querySelector('button[type="submit"]');

  const today = new Date().toISOString().slice(0, 10);

  startDate.min = today;

  startDate.value = today;



  form.addEventListener("submit", async (e) => {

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

    };



    submitBtn.disabled = true;

    submitBtn.textContent = t("form.saving");



    try {

      await addJob(job);

      form.reset();

      startDate.value = today;

      document.getElementById("workers").value = 5;

      document.getElementById("wage").value = 400;

      document.getElementById("duration").value = 3;

      success.classList.remove("hidden");

      showToast(t("form.success"));

      document.getElementById("post").scrollIntoView({ behavior: "smooth" });

    } catch (err) {

      console.error(err);

      error.textContent = t("form.errorCloud");

      error.classList.remove("hidden");

      showToast(t("form.errorCloud"));

    } finally {

      submitBtn.disabled = false;

      submitBtn.textContent = t("form.submit");

    }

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



document.addEventListener("DOMContentLoaded", async () => {

  setJobsLoading(true);

  const result = await initDatabase();

  setJobsLoading(false);

  updateCloudStatus(result.mode);



  onJobsChanged(() => {

    renderJobs();

  });



  initOnboarding();



  document.querySelectorAll(".lang-btn").forEach((btn) => {

    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));

  });



  document.getElementById("searchJobs").addEventListener("input", renderJobs);

  document.getElementById("filterCrop").addEventListener("change", renderJobs);



  document.addEventListener("languageChanged", () => {

    updateCloudStatus(isCloudEnabled() ? "cloud" : "local");

    renderJobs();

    renderCropTags();

  });



  document.addEventListener("roleChanged", () => {

    renderJobs();

    renderCropTags();

  });



  initForm();

  initMobileMenu();

  initJobCardActions();

  renderJobs();

  renderCropTags();

});


