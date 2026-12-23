(function () {
  "use strict";

  const tag = document.currentScript;
  const measurementId = tag.dataset.ga4;
  if (!/^G-[A-Z0-9]+$/.test(measurementId)) return;

  const storageKey = "ndv-analytics-consent-v1";
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const banner = document.querySelector("[data-analytics-banner]");
  const settings = document.querySelector("[data-analytics-settings]");
  const status = document.querySelector("[data-analytics-status]");
  const disabledKey = "ga-disable-" + measurementId;
  let loaded = false;
  let sessionChoice;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && saved.until > Date.now()) return saved.choice;
    } catch {
      // The current page can still remember the choice in memory.
    }
    return sessionChoice;
  }

  function loadAnalytics() {
    window[disabledKey] = false;
    if (loaded) {
      window.gtag("consent", "update", {analytics_storage: "granted"});
      return;
    }
    loaded = true;
    const deny = {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    };
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () {
      window.dataLayer.push(arguments);
    };
    const pageLocation = new URL(location.pathname, location.origin);
    for (const [key, value] of new URLSearchParams(location.search)) {
      if (/^utm_(source|medium|campaign|id|content|term)$/.test(key) && /^[a-z0-9_.-]{1,100}$/i.test(value)) {
        pageLocation.searchParams.set(key, value);
      }
    }
    window.gtag("consent", "default", deny);
    window.gtag("consent", "update", {analytics_storage: "granted"});
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: pageLocation.href,
      send_page_view: true
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    document.head.appendChild(script);
  }

  function removeAnalyticsCookies() {
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.split("=")[0].trim();
      if (!/^_ga(?:_[A-Z0-9]+)?$/i.test(name)) continue;
      const expired = name + "=; Max-Age=0; Path=/";
      document.cookie = expired;
      document.cookie = expired + "; Domain=" + location.hostname;
      if (location.hostname.startsWith("www.")) {
        document.cookie = expired + "; Domain=" + location.hostname.slice(4);
      }
    }
  }

  function applyChoice(choice) {
    sessionChoice = choice;
    const value = JSON.stringify({choice, until: Date.now() + lifetime});
    try {
      localStorage.setItem(storageKey, value);
    } catch {
      // Analytics starts on this page only if the choice cannot be saved.
    }
    banner.hidden = true;
    if (choice === "accepted") {
      loadAnalytics();
      return;
    }
    window[disabledKey] = true;
    if (loaded) window.gtag("consent", "update", {analytics_storage: "denied"});
    removeAnalyticsCookies();
  }

  settings.hidden = false;
  settings.addEventListener("click", () => {
    banner.hidden = false;
    banner.querySelector("button").focus();
  });
  banner.addEventListener("click", (event) => {
    const button = event.target.closest("[data-analytics-choice]");
    if (!button) return;
    const choice = button.dataset.analyticsChoice;
    applyChoice(choice);
    status.textContent = choice === "accepted" ? "Cookies de analítica aceptadas." : "Cookies de analítica rechazadas.";
    settings.focus();
  });

  const savedChoice = readChoice();
  if (savedChoice === "accepted") loadAnalytics();
  else if (savedChoice !== "rejected") banner.hidden = false;
})();
