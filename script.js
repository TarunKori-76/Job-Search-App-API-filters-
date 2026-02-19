const API_URL = "https://remotive.com/api/remote-jobs";

let allJobs = [];
let filteredJobs = [];
let activeCategory = "";
let lastSearch = "";

const el = (id) => document.getElementById(id);

const jobsGrid = el("jobsGrid");
const emptyState = el("emptyState");

const searchInput = el("searchInput");
const searchBtn = el("searchBtn");
const refreshBtn = el("refreshBtn");

const locationInput = el("locationInput");
const typeSelect = el("typeSelect");
const remoteSelect = el("remoteSelect");
const levelSelect = el("levelSelect");
const salaryInput = el("salaryInput");
const sortSelect = el("sortSelect");

const applyFiltersBtn = el("applyFiltersBtn");
const resetBtn = el("resetBtn");

const resultsTitle = el("resultsTitle");
const resultsMeta = el("resultsMeta");
const countPill = el("countPill");

const savedBtn = el("savedBtn");
const savedDrawer = el("savedDrawer");
const closeSaved = el("closeSaved");
const savedList = el("savedList");

// -------------------------------
// INR Formatter
// -------------------------------
function formatINR(num) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(num);
  } catch {
    return "₹" + num.toLocaleString("en-IN");
  }
}

// -------------------------------
// Saved Jobs
// -------------------------------
function getSavedJobs() {
  return JSON.parse(localStorage.getItem("saved_jobs") || "[]");
}

function saveJob(job) {
  const saved = getSavedJobs();
  if (saved.some((x) => x.id === job.id)) return;
  saved.push(job);
  localStorage.setItem("saved_jobs", JSON.stringify(saved));
}

function removeSaved(jobId) {
  const saved = getSavedJobs().filter((x) => x.id !== jobId);
  localStorage.setItem("saved_jobs", JSON.stringify(saved));
}

function isSaved(jobId) {
  return getSavedJobs().some((x) => x.id === jobId);
}

// -------------------------------
// Helpers
// -------------------------------
function safeText(s) {
  return (s || "").toString().trim();
}

function normalize(str) {
  return safeText(str).toLowerCase();
}

function randomSalaryINR() {
  // Indian salary ranges (annual)
  const mins = [250000, 350000, 450000, 600000, 800000, 1200000];
  const min = mins[Math.floor(Math.random() * mins.length)];
  const max = min + [100000, 150000, 200000, 300000, 500000][Math.floor(Math.random() * 5)];
  return { min, max };
}

function guessType(title) {
  const t = normalize(title);
  if (t.includes("intern")) return "Internship";
  if (t.includes("contract")) return "Contract";
  if (t.includes("part")) return "Part-time";
  return "Full-time";
}

function guessLevel(title) {
  const t = normalize(title);
  if (t.includes("senior") || t.includes("lead") || t.includes("principal")) return "Senior";
  if (t.includes("junior") || t.includes("entry") || t.includes("associate")) return "Entry";
  return "Mid";
}

function guessRemote(job) {
  const t = normalize(job.candidate_required_location);
  if (t.includes("anywhere") || t.includes("worldwide")) return "Remote";
  if (t.includes("hybrid")) return "Hybrid";
  return "Remote";
}

function guessCategory(job) {
  const cat = normalize(job.category);
  const title = normalize(job.title);

  if (cat.includes("software") || title.includes("developer") || title.includes("engineer")) return "engineering";
  if (cat.includes("design") || title.includes("designer") || title.includes("ux")) return "design";
  if (cat.includes("marketing") || title.includes("seo") || title.includes("growth")) return "marketing";
  if (cat.includes("data") || title.includes("data") || title.includes("analyst")) return "data";
  if (cat.includes("product") || title.includes("product")) return "product";
  return "";
}

// -------------------------------
// Fetch Jobs
// -------------------------------
async function fetchJobs() {
  resultsMeta.textContent = "Fetching jobs from API...";
  jobsGrid.innerHTML = "";
  emptyState.classList.add("hidden");

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("API error");
    const data = await res.json();

    allJobs = (data.jobs || []).map((j) => {
      const salary = randomSalaryINR();
      return {
        id: j.id,
        title: safeText(j.title),
        company: safeText(j.company_name),
        location: safeText(j.candidate_required_location || "Remote"),
        posted: safeText(j.publication_date),
        url: safeText(j.url),
        category: guessCategory(j),
        type: guessType(j.title),
        level: guessLevel(j.title),
        remote: guessRemote(j),
        salaryMin: salary.min,
        salaryMax: salary.max
      };
    });

    filteredJobs = [...allJobs];
    applyAllFilters();
  } catch (err) {
    console.log(err);
    loadFallbackJobs();
  }
}

// -------------------------------
// Fallback Data
// -------------------------------
function loadFallbackJobs() {
  resultsMeta.textContent = "API unavailable — loaded demo jobs.";
  allJobs = [
    {
      id: 1,
      title: "Frontend Developer (React)",
      company: "Hyderabad Tech Labs",
      location: "Hyderabad, India",
      posted: "2026-02-10",
      url: "https://example.com",
      category: "engineering",
      type: "Full-time",
      level: "Mid",
      remote: "Hybrid",
      salaryMin: 600000,
      salaryMax: 1000000
    },
    {
      id: 2,
      title: "UI/UX Designer",
      company: "Bengaluru Studio",
      location: "Bengaluru, India",
      posted: "2026-02-12",
      url: "https://example.com",
      category: "design",
      type: "Full-time",
      level: "Entry",
      remote: "Onsite",
      salaryMin: 350000,
      salaryMax: 650000
    },
    {
      id: 3,
      title: "Marketing Specialist (SEO)",
      company: "Delhi Growth Agency",
      location: "New Delhi, India",
      posted: "2026-02-08",
      url: "https://example.com",
      category: "marketing",
      type: "Contract",
      level: "Mid",
      remote: "Remote",
      salaryMin: 450000,
      salaryMax: 850000
    },
    {
      id: 4,
      title: "Data Analyst (Power BI)",
      company: "Chennai Analytics",
      location: "Chennai, India",
      posted: "2026-02-11",
      url: "https://example.com",
      category: "data",
      type: "Full-time",
      level: "Entry",
      remote: "Hybrid",
      salaryMin: 500000,
      salaryMax: 900000
    },
    {
      id: 5,
      title: "Product Manager",
      company: "Mumbai Product House",
      location: "Mumbai, India",
      posted: "2026-02-09",
      url: "https://example.com",
      category: "product",
      type: "Full-time",
      level: "Senior",
      remote: "Hybrid",
      salaryMin: 1200000,
      salaryMax: 2200000
    }
  ];

  filteredJobs = [...allJobs];
  applyAllFilters();
}

// -------------------------------
// Filtering + Sorting
// -------------------------------
function applyAllFilters() {
  const search = normalize(lastSearch);
  const loc = normalize(locationInput.value);
  const type = typeSelect.value;
  const remote = remoteSelect.value;
  const level = levelSelect.value;
  const minSalary = Number(salaryInput.value || 0);
  const sort = sortSelect.value;

  filteredJobs = allJobs.filter((job) => {
    if (activeCategory && job.category !== activeCategory) return false;

    if (search) {
      const hay = normalize(job.title + " " + job.company + " " + job.location);
      if (!hay.includes(search)) return false;
    }

    if (loc) {
      const locHay = normalize(job.location);
      if (!locHay.includes(loc)) return false;
    }

    if (type && job.type !== type) return false;
    if (remote && job.remote !== remote) return false;
    if (level && job.level !== level) return false;

    if (minSalary && job.salaryMax < minSalary) return false;

    return true;
  });

  if (sort === "newest") {
    filteredJobs.sort((a, b) => new Date(b.posted) - new Date(a.posted));
  } else if (sort === "salary") {
    filteredJobs.sort((a, b) => b.salaryMax - a.salaryMax);
  }

  renderJobs();
}

// -------------------------------
// Render Jobs
// -------------------------------
function renderJobs() {
  jobsGrid.innerHTML = "";
  emptyState.classList.add("hidden");

  countPill.textContent = filteredJobs.length;

  resultsTitle.textContent = activeCategory
    ? `Category: ${activeCategory.toUpperCase()}`
    : "Recommended Jobs";

  if (filteredJobs.length === 0) {
    resultsMeta.textContent = "No jobs matched your filters.";
    emptyState.classList.remove("hidden");
    return;
  }

  resultsMeta.textContent = `Showing ${filteredJobs.length} jobs • Updated just now`;

  filteredJobs.slice(0, 40).forEach((job) => {
    const saved = isSaved(job.id);

    const card = document.createElement("div");
    card.className = "jobCard";

    card.innerHTML = `
      <div class="jobTop">
        <div>
          <div class="jobTitle">${job.title}</div>
          <div class="company">${job.company} • ${job.location}</div>
        </div>
        <div class="badge">${job.category ? job.category.toUpperCase() : "GENERAL"}</div>
      </div>

      <div class="badges">
        <span class="badge">${job.type}</span>
        <span class="badge">${job.remote}</span>
        <span class="badge">${job.level}</span>
      </div>

      <div class="salary">${formatINR(job.salaryMin)} - ${formatINR(job.salaryMax)}</div>

      <div class="metaLine">
        <span>Posted: ${new Date(job.posted).toLocaleDateString("en-IN")}</span>
        <span>ID: ${job.id}</span>
      </div>

      <div class="jobBottom">
        <button class="applyBtn">Apply</button>
        <button class="saveBtn" title="Save job">${saved ? "★" : "☆"}</button>
      </div>
    `;

    card.querySelector(".applyBtn").addEventListener("click", () => {
      window.open(job.url, "_blank");
    });

    card.querySelector(".saveBtn").addEventListener("click", (e) => {
      const btn = e.target;
      if (isSaved(job.id)) {
        removeSaved(job.id);
        btn.textContent = "☆";
      } else {
        saveJob(job);
        btn.textContent = "★";
      }
      renderSaved();
    });

    jobsGrid.appendChild(card);
  });
}

// -------------------------------
// Saved Drawer
// -------------------------------
function renderSaved() {
  const saved = getSavedJobs();
  savedList.innerHTML = "";

  if (saved.length === 0) {
    savedList.innerHTML = `
      <div class="empty">
        <h3>No saved jobs</h3>
        <p>Click ☆ on any job to save it here.</p>
      </div>
    `;
    return;
  }

  saved.forEach((job) => {
    const div = document.createElement("div");
    div.className = "savedItem";

    div.innerHTML = `
      <h4>${job.title}</h4>
      <p>${job.company} • ${job.location}</p>
      <div class="row">
        <button class="smallBtn">Apply</button>
        <button class="smallGhost">Remove</button>
      </div>
    `;

    div.querySelector(".smallBtn").addEventListener("click", () => {
      window.open(job.url, "_blank");
    });

    div.querySelector(".smallGhost").addEventListener("click", () => {
      removeSaved(job.id);
      renderSaved();
      renderJobs();
    });

    savedList.appendChild(div);
  });
}

// -------------------------------
// Events
// -------------------------------
searchBtn.addEventListener("click", () => {
  lastSearch = searchInput.value;
  applyAllFilters();
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    lastSearch = searchInput.value;
    applyAllFilters();
  }
});

applyFiltersBtn.addEventListener("click", () => applyAllFilters());

resetBtn.addEventListener("click", () => {
  searchInput.value = "";
  locationInput.value = "";
  typeSelect.value = "";
  remoteSelect.value = "";
  levelSelect.value = "";
  salaryInput.value = "";
  sortSelect.value = "relevance";

  activeCategory = "";
  document.querySelectorAll(".cat").forEach((c) => c.classList.remove("active"));
  document.querySelector('.cat[data-cat=""]').classList.add("active");

  lastSearch = "";
  applyAllFilters();
});

refreshBtn.addEventListener("click", () => {
  fetchJobs();
});

document.querySelectorAll(".cat").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".cat").forEach((c) => c.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.cat;
    applyAllFilters();
  });
});

savedBtn.addEventListener("click", () => {
  savedDrawer.classList.remove("hidden");
  renderSaved();
});

closeSaved.addEventListener("click", () => {
  savedDrawer.classList.add("hidden");
});

fetchJobs();
