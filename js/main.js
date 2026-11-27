/**
 * Tag-Away — Interactive Behaviors
 * Pure Vanilla JS (no framework dependencies).
 */
(function () {
  "use strict";

  /* --------------------------------------------------------------------------
     1. Hydrate Contact Details from js/config.js
     -------------------------------------------------------------------------- */
  function hydrateConfig() {
    const cfg = window.TAG_AWAY_CONFIG;
    if (!cfg) return;

    document.querySelectorAll("[data-config-text]").forEach((el) => {
      const key = el.getAttribute("data-config-text");
      if (cfg[key]) el.textContent = cfg[key];
    });

    document.querySelectorAll("[data-config-phone]").forEach((el) => {
      if (cfg.phoneDisplay) el.textContent = cfg.phoneDisplay;
      if (cfg.phoneHref && el.tagName === "A") el.setAttribute("href", cfg.phoneHref);
    });

    document.querySelectorAll("[data-config-email]").forEach((el) => {
      if (cfg.email) {
        el.textContent = cfg.email;
        if (el.tagName === "A") el.setAttribute("href", "mailto:" + cfg.email);
      }
    });

    if (cfg.social) {
      document.querySelectorAll("[data-config-social]").forEach((el) => {
        const network = el.getAttribute("data-config-social");
        if (cfg.social[network]) el.setAttribute("href", cfg.social[network]);
      });
    }

    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* --------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     -------------------------------------------------------------------------- */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.classList.toggle("is-open", open);
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isOpen);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* --------------------------------------------------------------------------
     3. Commercial Film Spec Tabs
     -------------------------------------------------------------------------- */
  function initSpecTabs() {
    const tablist = document.getElementById("spec-tablist");
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = tabs
      .map((tab) => document.getElementById(tab.getAttribute("aria-controls")))
      .filter(Boolean);

    function activateTab(nextTab, moveFocus) {
      tabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute("aria-selected", String(selected));
        tab.setAttribute("tabindex", selected ? "0" : "-1");
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== nextTab.getAttribute("aria-controls");
      });

      if (moveFocus) nextTab.focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab, false));

      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activateTab(tabs[(index + 1) % tabs.length], true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activateTab(tabs[(index - 1 + tabs.length) % tabs.length], true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activateTab(tabs[0], true);
        } else if (event.key === "End") {
          event.preventDefault();
          activateTab(tabs[tabs.length - 1], true);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. Interactive Before & After Comparison Slider + Case Switcher
     -------------------------------------------------------------------------- */
  const WORK_CASES = {
    graffiti: {
      tag: "Storefront Restoration & Protection",
      title: "Retail Storefront Graffiti Removal & 6-Mil Sacrificial Film",
      summary:
        "Removed layered spray paint and marker vandalism without scratching the tempered storefront glass, then sealed the exterior pane with optically clear sacrificial anti-graffiti film so future tagging peels off in minutes.",
      beforeSrc: "assets/images/graffiti-before.jpg",
      beforeAlt: "Commercial retail storefront glass vandalized with black and white spray paint graffiti",
      afterSrc: "assets/images/graffiti-after.jpg",
      afterAlt: "Same commercial retail storefront glass completely spotless after graffiti removal and anti-graffiti film installation",
      specs: [
        { label: "Property Type", value: "Street-Level Retail Storefront" },
        { label: "Film Installed", value: "6-Mil Clear Anti-Graffiti Film" },
        { label: "Turnaround", value: "Same-Morning Dispatch (2.5 hrs)" },
        { label: "Glass Replaced", value: "0 Panes (Saved ~$3,400)" },
      ],
    },
    tint: {
      tag: "Failed Film Strip & Solar Upgrade",
      title: "Commercial Office Bubbled Tint Removal & Neutral Solar Film",
      summary:
        "Stripped severely blistered, purpled legacy tint and adhesive residue across three south-facing office bays, restoring crystal-clear street views with modern neutral charcoal commercial solar film.",
      beforeSrc: "assets/images/tint-before.jpg",
      beforeAlt: "Commercial office windows with badly bubbling, faded purplish peeling window tint",
      afterSrc: "assets/images/tint-after.jpg",
      afterAlt: "Same commercial office windows restored with clean, uniform neutral charcoal commercial solar window film",
      specs: [
        { label: "Property Type", value: "2nd-Floor Commercial Office Suite" },
        { label: "Film Installed", value: "35% VLT Neutral Commercial Ceramic" },
        { label: "Heat & UV Control", value: "62% TSER · 99.9% UV Rejection" },
        { label: "Schedule", value: "After-Hours (Zero Office Downtime)" },
      ],
    },
  };

  function initBeforeAfter() {
    const slider = document.getElementById("ba-slider");
    const handle = document.getElementById("ba-handle");
    const beforeImg = document.getElementById("ba-before-img");
    const afterImg = document.getElementById("ba-after-img");
    const caseTag = document.getElementById("case-tag");
    const caseTitle = document.getElementById("case-title");
    const caseSummary = document.getElementById("case-summary");
    const caseSpecs = document.getElementById("case-specs");
    const caseButtons = document.querySelectorAll("[data-case]");

    if (!slider || !handle || !beforeImg || !afterImg) return;

    let currentPos = 50;
    let dragging = false;

    function setPosition(pct) {
      currentPos = Math.max(4, Math.min(96, pct));
      slider.style.setProperty("--pos", currentPos.toFixed(2) + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(currentPos)));
    }

    function updateFromClientX(clientX) {
      const rect = slider.getBoundingClientRect();
      if (rect.width <= 0) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPosition(pct);
    }

    slider.addEventListener("pointerdown", (event) => {
      dragging = true;
      slider.setPointerCapture(event.pointerId);
      updateFromClientX(event.clientX);
    });

    slider.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      updateFromClientX(event.clientX);
    });

    function stopDrag(event) {
      if (!dragging) return;
      dragging = false;
      if (slider.hasPointerCapture && slider.hasPointerCapture(event.pointerId)) {
        slider.releasePointerCapture(event.pointerId);
      }
    }

    slider.addEventListener("pointerup", stopDrag);
    slider.addEventListener("pointercancel", stopDrag);

    handle.addEventListener("keydown", (event) => {
      const step = event.shiftKey ? 10 : 4;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setPosition(currentPos - step);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setPosition(currentPos + step);
      } else if (event.key === "Home") {
        event.preventDefault();
        setPosition(4);
      } else if (event.key === "End") {
        event.preventDefault();
        setPosition(96);
      }
    });

    function loadCase(key) {
      const data = WORK_CASES[key];
      if (!data) return;

      beforeImg.src = data.beforeSrc;
      beforeImg.alt = data.beforeAlt;
      afterImg.src = data.afterSrc;
      afterImg.alt = data.afterAlt;

      if (caseTag) caseTag.textContent = data.tag;
      if (caseTitle) caseTitle.textContent = data.title;
      if (caseSummary) caseSummary.textContent = data.summary;

      if (caseSpecs) {
        caseSpecs.innerHTML = "";
        data.specs.forEach((item) => {
          const row = document.createElement("div");
          row.className = "case-specs__row";

          const dt = document.createElement("dt");
          dt.textContent = item.label;

          const dd = document.createElement("dd");
          dd.textContent = item.value;

          row.appendChild(dt);
          row.appendChild(dd);
          caseSpecs.appendChild(row);
        });
      }

      caseButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-case") === key));
      });

      setPosition(50);
    }

    caseButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        loadCase(btn.getAttribute("data-case"));
      });
    });

    setPosition(50);
  }

  /* --------------------------------------------------------------------------
     5. FAQ Accordion
     -------------------------------------------------------------------------- */
  function initFaq() {
    const triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const expanded = trigger.getAttribute("aria-expanded") === "true";
        const panelId = trigger.getAttribute("aria-controls");
        const panel = panelId ? document.getElementById(panelId) : null;

        trigger.setAttribute("aria-expanded", String(!expanded));
        if (panel) panel.hidden = expanded;
      });
    });
  }

  /* --------------------------------------------------------------------------
     6. Walkthrough & Quote Request Form (Static-Friendly with Email & Copy)
     -------------------------------------------------------------------------- */
  function initQuoteForm() {
    const form = document.getElementById("quote-form");
    const errorEl = document.getElementById("quote-form-error");
    const confirmBox = document.getElementById("quote-confirmation");
    const summaryEl = document.getElementById("quote-summary-text");
    const mailtoBtn = document.getElementById("quote-mailto-btn");
    const copyBtn = document.getElementById("quote-copy-btn");
    const resetBtn = document.getElementById("quote-reset-btn");

    if (!form || !confirmBox || !summaryEl) return;

    function showError(msg) {
      if (!errorEl) return;
      errorEl.textContent = msg;
      errorEl.hidden = false;
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = "";
      errorEl.hidden = true;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      clearError();

      const name = form.querySelector("#client-name").value.trim();
      const business = form.querySelector("#business-name").value.trim();
      const contact = form.querySelector("#client-contact").value.trim();
      const scope = form.querySelector("#glass-scope").value;
      const urgency = form.querySelector("#project-urgency").value;
      const notes = form.querySelector("#project-notes").value.trim();
      const services = Array.from(form.querySelectorAll('input[name="services[]"]:checked')).map(
        (input) => input.value
      );

      if (!name) {
        showError("Please enter your name so I know who to ask for.");
        form.querySelector("#client-name").focus();
        return;
      }

      if (!contact) {
        showError("Please provide a phone number or email address so I can reply.");
        form.querySelector("#client-contact").focus();
        return;
      }

      if (services.length === 0) {
        showError("Please select at least one commercial service you need help with.");
        return;
      }

      const lines = [
        "Tag-Away Commercial Walkthrough Request",
        "---------------------------------------",
        "Name: " + name,
        "Business / Property: " + (business || "Not specified"),
        "Phone / Email: " + contact,
        "Services Needed: " + services.join(", "),
        "Estimated Scope: " + scope,
        "Timeline: " + urgency,
        "Notes: " + (notes || "None provided"),
      ];

      const summaryText = lines.join("\n");
      summaryEl.textContent = summaryText;

      const email = (window.TAG_AWAY_CONFIG && window.TAG_AWAY_CONFIG.email) || "tagawayguys@tag-away.com";
      const subject = encodeURIComponent(
        "Commercial Film / Graffiti Request — " + (business || name)
      );
      const body = encodeURIComponent(summaryText);
      if (mailtoBtn) {
        mailtoBtn.setAttribute("href", "mailto:" + email + "?subject=" + subject + "&body=" + body);
      }

      form.hidden = true;
      confirmBox.hidden = false;
      confirmBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(summaryEl.textContent);
          copyBtn.textContent = "Copied to Clipboard";
          window.setTimeout(() => {
            copyBtn.textContent = "Copy Request Details";
          }, 2400);
        } catch (_err) {
          copyBtn.textContent = "Select & Copy Above";
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        confirmBox.hidden = true;
        form.hidden = false;
        form.reset();
        clearError();
      });
    }
  }

  /* --------------------------------------------------------------------------
     7. Subtle Scroll Reveal
     -------------------------------------------------------------------------- */
  function initScrollReveal() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.02, rootMargin: "0px 0px 60px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* --------------------------------------------------------------------------
     Initialize
     -------------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    hydrateConfig();
    initMobileNav();
    initSpecTabs();
    initBeforeAfter();
    initFaq();
    initQuoteForm();
    initScrollReveal();
  });
})();
