const state = {
  courses: [],
  activeFilter: "all"
};

const courseGrid = document.querySelector("#course-grid");
const courseSelects = document.querySelectorAll('select[name="course"]');
const header = document.querySelector("[data-elevate]");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function renderCourses() {
  const courses = state.activeFilter === "all"
    ? state.courses
    : state.courses.filter(course => course.level === state.activeFilter);

  courseGrid.innerHTML = courses.map(course => `
    <article class="course-card reveal is-visible">
      <div class="course-meta">
        <span>${course.level}</span>
        <span>${course.duration}</span>
      </div>
      <h3>${course.title}</h3>
      <p>${course.summary}</p>
      <div class="tag-row">
        ${course.tags.map(tag => `<span>${tag}</span>`).join("")}
      </div>
    </article>
  `).join("");
}

function hydrateCourseSelects() {
  const options = state.courses
    .map(course => `<option value="${course.title}">${course.title}</option>`)
    .join("");

  courseSelects.forEach(select => {
    if (select.options.length <= 1) {
      select.insertAdjacentHTML("beforeend", options);
    } else if (select.value === "General enquiry") {
      select.insertAdjacentHTML("beforeend", options);
    }
  });
}

async function loadCourses() {
  const data = await fetchJson("/api/courses");
  state.courses = data.courses;
  hydrateCourseSelects();
  renderCourses();
}

function setupFilters() {
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-filter]").forEach(item => item.classList.remove("active"));
      button.classList.add("active");
      state.activeFilter = button.dataset.filter;
      renderCourses();
    });
  });
}

function setupForms() {
  document.querySelectorAll("[data-form]").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      const status = form.querySelector(".form-status");
      status.classList.remove("error");
      status.textContent = "Sending...";

      const payload = Object.fromEntries(new FormData(form).entries());

      try {
        const data = await fetchJson(`/api/${form.dataset.form}`, {
          method: "POST",
          body: JSON.stringify(payload)
        });
        status.textContent = `${data.message} Reference: ${data.reference}`;
        form.reset();
      } catch (error) {
        status.classList.add("error");
        status.textContent = error.message;
      }
    });
  });
}

function setupVerification() {
  const form = document.querySelector(".verify-form");
  const result = document.querySelector(".verify-result");

  form.addEventListener("submit", async event => {
    event.preventDefault();
    result.className = "verify-result visible";
    result.textContent = "Checking...";

    const id = new FormData(form).get("verifyId");

    try {
      const data = await fetchJson(`/api/verify?id=${encodeURIComponent(id)}`);
      result.innerHTML = `
        <strong>${data.status}</strong><br>
        ${data.name} - ${data.course}<br>
        Issued: ${data.issued}
      `;
    } catch (error) {
      result.classList.add("error");
      result.textContent = error.message;
    }
  });
}

function setupReveals() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}

function setupNavigation() {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.addEventListener("click", event => {
    if (event.target.tagName === "A") {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });

  window.addEventListener("scroll", () => {
    header.classList.toggle("is-elevated", window.scrollY > 12);
  }, { passive: true });
}

function setupShareLinks() {
  const shareUrl = window.location.href.split("#")[0];
  const shareText = `Gurukul Technical & Non-Technical Coaching Institution - ${shareUrl}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  document.querySelectorAll("[data-share-website]").forEach(link => {
    link.href = whatsappUrl;
    link.target = "_blank";
    link.rel = "noreferrer";

    link.addEventListener("click", async event => {
      if (!navigator.share) return;

      event.preventDefault();
      try {
        await navigator.share({
          title: "Gurukul Coaching Institution",
          text: "Gurukul Technical & Non-Technical Coaching Institution",
          url: shareUrl
        });
      } catch (error) {
        if (error.name !== "AbortError") {
          window.open(whatsappUrl, "_blank", "noreferrer");
        }
      }
    });
  });
}

async function init() {
  setupNavigation();
  setupShareLinks();
  setupFilters();
  setupForms();
  setupVerification();
  setupReveals();
  await loadCourses();
}

init().catch(error => {
  courseGrid.innerHTML = `<p class="form-status error">${error.message}</p>`;
});
