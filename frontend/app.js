const API_URL = "https://6vfymx6bb5.execute-api.eu-central-1.amazonaws.com/prod/counter";
const COUNTER_CACHE_KEY = "visitor-count";

async function loadCounter() {
  const counterEl = document.getElementById("visitor-count");

  // The counter Lambda increments on every GET, so calling it on each page
  // load would count refreshes and in-page navigation as new visits. Call it
  // once per browser session and reuse the value afterwards.
  const cached = sessionStorage.getItem(COUNTER_CACHE_KEY);
  if (cached !== null) {
    animateCounter(counterEl, Number(cached));
    return;
  }

  try {
    // No custom headers: a plain GET is a CORS "simple request", so the
    // browser skips the OPTIONS preflight round trip.
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const finalValue = Number(data.views ?? 0);

    sessionStorage.setItem(COUNTER_CACHE_KEY, String(finalValue));
    animateCounter(counterEl, finalValue);
  } catch (error) {
    console.error("Counter load failed:", error);
    counterEl.textContent = "not available";
  }
}

function animateCounter(element, target) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    element.textContent = target.toLocaleString();
    return;
  }

  const duration = 1200;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value = Math.floor(progress * target);

    element.textContent = value.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = target.toLocaleString();
    }
  }

  requestAnimationFrame(update);
}

function setupThemeToggle() {
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const systemPrefersLight = window.matchMedia("(prefers-color-scheme: light)");

  function applyTheme(isLight) {
    document.body.classList.toggle("light-theme", isLight);
    themeIcon.textContent = isLight ? "🌙" : "☀️";
    themeToggle.setAttribute(
      "aria-label",
      isLight ? "Switch to dark theme" : "Switch to light theme"
    );
  }

  // An explicit choice wins; otherwise follow the operating system setting.
  const savedTheme = localStorage.getItem("theme");
  applyTheme(savedTheme ? savedTheme === "light" : systemPrefersLight.matches);

  systemPrefersLight.addEventListener("change", (event) => {
    if (!localStorage.getItem("theme")) {
      applyTheme(event.matches);
    }
  });

  themeToggle.addEventListener("click", () => {
    const isLight = !document.body.classList.contains("light-theme");
    localStorage.setItem("theme", isLight ? "light" : "dark");
    applyTheme(isLight);
  });
}

function setupRevealAnimations() {
  const revealElements = document.querySelectorAll(".reveal");

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12
    }
  );

  revealElements.forEach((element) => observer.observe(element));
}

setupThemeToggle();
setupRevealAnimations();
loadCounter();
