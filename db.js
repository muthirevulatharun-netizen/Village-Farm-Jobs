/**
 * Cloud database layer — Firebase Firestore with localStorage fallback.
 */
const STORAGE_KEY = "karshaka-jobs";
const JOBS_COLLECTION = "jobs";

let jobsCache = [];
let updateCallbacks = [];
let useCloud = false;
let db = null;
let unsubscribe = null;

function getJobs() {
  return jobsCache;
}

function isCloudEnabled() {
  return useCloud;
}

function onJobsChanged(callback) {
  updateCallbacks.push(callback);
}

function notifyJobsChanged() {
  updateCallbacks.forEach((cb) => cb(jobsCache));
}

function isFirebaseConfigured() {
  const cfg = window.firebaseConfig;
  if (!cfg || !cfg.apiKey || !cfg.projectId) return false;
  if (cfg.apiKey === "YOUR_API_KEY" || cfg.projectId === "YOUR_PROJECT_ID") return false;
  return true;
}

function loadJobsLocal() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveJobsLocal(jobs) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
}

function docToJob(doc) {
  const data = doc.data();
  return {
    id: doc.id,
    farmerName: data.farmerName,
    phone: data.phone,
    crop: data.crop,
    workType: data.workType,
    village: data.village,
    workers: data.workers,
    wage: data.wage,
    startDate: data.startDate,
    duration: data.duration,
    notes: data.notes || "",
    createdAt: data.createdAt || 0,
  };
}

function getDemoJobs() {
  const today = new Date();
  const d = (offset) => {
    const x = new Date(today);
    x.setDate(x.getDate() + offset);
    return x.toISOString().slice(0, 10);
  };
  return [
    {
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
}

async function seedDemoJobsCloud() {
  const batch = db.batch();
  getDemoJobs().forEach((job) => {
    const ref = db.collection(JOBS_COLLECTION).doc();
    batch.set(ref, job);
  });
  await batch.commit();
}

async function seedDemoJobsLocal() {
  const jobs = getDemoJobs().map((j) => ({ ...j, id: crypto.randomUUID() }));
  saveJobsLocal(jobs);
  jobsCache = jobs;
}

async function initDatabase() {
  if (!isFirebaseConfigured()) {
    useCloud = false;
    jobsCache = loadJobsLocal();
    if (jobsCache.length === 0) await seedDemoJobsLocal();
    notifyJobsChanged();
    return { mode: "local" };
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(window.firebaseConfig);
    }
    db = firebase.firestore();
    useCloud = true;

    return new Promise((resolve) => {
      let resolved = false;
      unsubscribe = db
        .collection(JOBS_COLLECTION)
        .orderBy("createdAt", "desc")
        .onSnapshot(
          async (snapshot) => {
            if (snapshot.empty && !snapshot.metadata.fromCache) {
              await seedDemoJobsCloud();
              return;
            }
            jobsCache = snapshot.docs.map(docToJob);
            notifyJobsChanged();
            if (!resolved) {
              resolved = true;
              resolve({ mode: "cloud" });
            }
          },
          async (err) => {
            console.error("Firestore error:", err);
            useCloud = false;
            jobsCache = loadJobsLocal();
            if (jobsCache.length === 0) await seedDemoJobsLocal();
            notifyJobsChanged();
            if (!resolved) {
              resolved = true;
              resolve({ mode: "local", error: err.message });
            }
          }
        );
    });
  } catch (err) {
    console.error("Firebase init error:", err);
    useCloud = false;
    jobsCache = loadJobsLocal();
    if (jobsCache.length === 0) await seedDemoJobsLocal();
    notifyJobsChanged();
    return { mode: "local", error: err.message };
  }
}

async function addJob(job) {
  const payload = {
    farmerName: job.farmerName,
    phone: job.phone,
    crop: job.crop,
    workType: job.workType,
    village: job.village,
    workers: job.workers,
    wage: job.wage,
    startDate: job.startDate,
    duration: job.duration,
    notes: job.notes || "",
    createdAt: Date.now(),
  };

  if (useCloud && db) {
    const ref = await db.collection(JOBS_COLLECTION).add(payload);
    return ref.id;
  }

  const localJob = { ...payload, id: crypto.randomUUID() };
  const jobs = loadJobsLocal();
  jobs.unshift(localJob);
  saveJobsLocal(jobs);
  jobsCache = jobs;
  notifyJobsChanged();
  return localJob.id;
}

function stopDatabase() {
  if (unsubscribe) unsubscribe();
}
