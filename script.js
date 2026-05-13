/**
 * Page behaviour for the Mangalam / HOPE Pipes landing.
 * Nothing fancy — mostly wiring up DOM bits and scroll behaviour.
 */
(function () {
  "use strict";

  const stickyStrip = document.getElementById("stickyStrip");
  const siteHeader = document.getElementById("siteHeader");
  const hero = document.getElementById("hero");
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");

  const heroMainImg = document.getElementById("heroMainImg");
  const heroZoomWrap = document.getElementById("heroZoomWrap");
  const heroZoomPreview = document.getElementById("heroZoomPreview");

  const appTrack = document.getElementById("appTrack");
  const appScrollPrev = document.getElementById("appScrollPrev");
  const appScrollNext = document.getElementById("appScrollNext");

  const faqList = document.getElementById("faqList");
  const processTabs = document.getElementById("processTabs");
  const processCopy = document.getElementById("processCopy");
  const processImg = document.getElementById("processImg");

  const catalogForm = document.getElementById("catalogForm");
  const catalogStatus = document.getElementById("catalogStatus");
  const contactForm = document.getElementById("contactForm");
  const contactStatus = document.getElementById("contactStatus");
  const yearEl = document.getElementById("year");

  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* mobile menu */
  function setNav(open) {
    document.body.classList.toggle("nav-open", open);
    if (navToggle) navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) siteHeader?.classList.remove("site-header--hidden");
    else queueMicrotask(() => syncChrome());
  }

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => setNav(!document.body.classList.contains("nav-open")));
    primaryNav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setNav(false);
    });
  }

  window.addEventListener("resize", () => {
    if (window.matchMedia("(min-width: 961px)").matches) setNav(false);
  });

  /*
   * sticky product strip + header hide/show on scroll.
   * strip: only after hero is off-screen; header: hide on scroll down unless you're near the top.
   */
  const TOP_REVEAL = 80;
  const SCROLL_DELTA = 4;
  let lastY = window.scrollY || 0;
  let ticking = false;

  function pastHero() {
    if (!hero) return false;
    return hero.getBoundingClientRect().bottom <= 0;
  }

  function syncChrome() {
    const y = window.scrollY || 0;
    const d = y - lastY;
    const down = d > SCROLL_DELTA;
    const up = d < -SCROLL_DELTA;
    lastY = y;

    const past = pastHero();

    if (stickyStrip) {
      if (!past) {
        document.body.classList.remove("has-sticky");
        stickyStrip.classList.remove("is-visible");
        stickyStrip.setAttribute("aria-hidden", "true");
      } else if (down) {
        document.body.classList.add("has-sticky");
        stickyStrip.classList.add("is-visible");
        stickyStrip.setAttribute("aria-hidden", "false");
      } else if (up) {
        document.body.classList.remove("has-sticky");
        stickyStrip.classList.remove("is-visible");
        stickyStrip.setAttribute("aria-hidden", "true");
      }
    } else {
      document.body.classList.remove("has-sticky");
    }

    if (siteHeader) {
      if (y < TOP_REVEAL) {
        siteHeader.classList.remove("site-header--hidden");
      } else if (down) {
        siteHeader.classList.add("site-header--hidden");
      } else if (up) {
        siteHeader.classList.remove("site-header--hidden");
      }
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      syncChrome();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    lastY = window.scrollY || 0;
    syncChrome();
  });
  syncChrome();

  // asset paths can have spaces — encode each segment for src/href
  function escPath(rel) {
    return rel
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
  }

  /* hero zoom lens — desktop only, kills itself if window is narrow or user wants reduced motion */
  (function initHeroZoom() {
    if (!heroZoomWrap || !heroMainImg || !heroZoomPreview) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const wide = window.matchMedia("(min-width: 961px)");
    const ZOOM = 2.35; // how much we blow up the bg image inside the preview box

    function zoomSrc() {
      return heroMainImg.currentSrc || heroMainImg.src || "";
    }

    function movePreview(e) {
      const img = heroMainImg.getBoundingClientRect();
      const x = e.clientX - img.left;
      const y = e.clientY - img.top;
      if (x < 0 || y < 0 || x > img.width || y > img.height) {
        heroZoomPreview.classList.remove("is-visible");
        return;
      }

      const pw = heroZoomPreview.offsetWidth || 240;
      const ph = heroZoomPreview.offsetHeight || 240;
      const bgW = img.width * ZOOM;
      const bgH = img.height * ZOOM;
      const src = zoomSrc();
      if (!src) return;

      heroZoomPreview.style.backgroundImage = 'url("' + src.replace(/"/g, '\\"') + '")';
      heroZoomPreview.style.backgroundRepeat = "no-repeat";
      heroZoomPreview.style.backgroundSize = bgW + "px " + bgH + "px";

      let bx = (x / img.width) * bgW - pw / 2;
      let by = (y / img.height) * bgH - ph / 2;
      bx = Math.max(0, Math.min(bx, bgW - pw));
      by = Math.max(0, Math.min(by, bgH - ph));
      heroZoomPreview.style.backgroundPosition = -bx + "px " + -by + "px";
      heroZoomPreview.classList.add("is-visible");
    }

    function enable() {
      if (!wide.matches || reduce.matches) return;
      heroZoomWrap.classList.add("is-zoomable");
    }

    function disable() {
      heroZoomWrap.classList.remove("is-zoomable");
      heroZoomPreview.classList.remove("is-visible");
    }

    heroZoomWrap.addEventListener("mouseenter", function (e) {
      if (!wide.matches || reduce.matches) return;
      movePreview(e);
    });
    heroZoomWrap.addEventListener("mousemove", function (e) {
      if (!heroZoomWrap.classList.contains("is-zoomable")) return;
      movePreview(e);
    });
    heroZoomWrap.addEventListener("mouseleave", function () {
      heroZoomPreview.classList.remove("is-visible");
    });

    wide.addEventListener("change", function () {
      if (wide.matches && !reduce.matches) enable();
      else disable();
    });
    reduce.addEventListener("change", function () {
      if (reduce.matches) disable();
      else enable();
    });

    enable();
  })();

  /* applications carousel arrows */
  const scrollAmount = 320;
  appScrollPrev?.addEventListener("click", () => {
    appTrack?.scrollBy({ left: -scrollAmount, behavior: "smooth" });
  });
  appScrollNext?.addEventListener("click", () => {
    appTrack?.scrollBy({ left: scrollAmount, behavior: "smooth" });
  });

  /* FAQ accordion — only one item open at a time */
  const FAQ_ITEMS = [
    {
      q: "What is the purpose of a laser cutter for sheet metal?",
      a: "Laser cutters provide precision cutting for complex patterns in sheet metal with minimal material waste, reduced tooling cost, and repeatable accuracy for high-volume production.",
      open: true,
    },
    {
      q: "What are the benefits of using aluminum tubing in manufacturing?",
      a: "Aluminum tubing offers high strength-to-weight ratio, corrosion resistance, and excellent thermal conductivity—ideal for lightweight assemblies and heat-sensitive processes.",
    },
    {
      q: "How is aluminum tubing produced?",
      a: "Common methods include extrusion and drawing, where aluminum billet is forced through a die to achieve consistent wall thickness and diameter tolerances.",
    },
    {
      q: "What are the common applications of aluminum tubing?",
      a: "Applications range from fluid transport and heat exchangers to structural frames and cable management in industrial equipment.",
    },
    {
      q: "Can aluminum tubing be customized?",
      a: "Yes—length, alloy grade, wall thickness, and surface finish can be tailored to project specifications with appropriate MOQs.",
    },
  ];

  function renderFaq() {
    if (!faqList) return;
    faqList.innerHTML = "";
    FAQ_ITEMS.forEach((item, i) => {
      const wrap = document.createElement("div");
      wrap.className = "faq__item" + (item.open ? " is-open" : "");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "faq__btn";
      btn.setAttribute("aria-expanded", item.open ? "true" : "false");
      const panelId = "faq-panel-" + i;
      btn.setAttribute("aria-controls", panelId);
      btn.innerHTML =
        "<span>" +
        item.q +
        '</span><span class="faq__arrow" aria-hidden="true">▼</span>';
      const panel = document.createElement("div");
      panel.className = "faq__panel";
      panel.id = panelId;
      panel.hidden = !item.open;
      panel.innerHTML = "<p>" + item.a + "</p>";
      btn.addEventListener("click", () => {
        const open = wrap.classList.contains("is-open");
        faqList.querySelectorAll(".faq__item").forEach((el) => {
          el.classList.remove("is-open");
          const b = el.querySelector(".faq__btn");
          const p = el.querySelector(".faq__panel");
          if (b) b.setAttribute("aria-expanded", "false");
          if (p) p.hidden = true;
        });
        if (!open) {
          wrap.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      });
      wrap.appendChild(btn);
      wrap.appendChild(panel);
      faqList.appendChild(wrap);
    });
  }
  renderFaq();

  /*
   * manufacturing process tabs.
   * first step has full copy + image; I still need to flesh out the rest of the PROCESS array.
   */
  const PROCESS = [
    {
      id: "raw",
      label: "Raw Material",
      title: "High-Grade Raw Material Selection",
      body:
        "Vacuum sizing tanks ensure precise outer diameter while internal pressure maintains perfect roundness and wall thickness uniformity.",
      bullets: ["PE100 grade material", "Optimal molecular weight distribution"],
      img: escPath("assets/Frame 2147223897.png"),
    },
    {
      id: "extrusion",
      label: "Extrusion",
      title: "Precision extrusion",
      
    },
    {
      id: "cooling",
      label: "Cooling",
      title: "Controlled cooling",
      
    },
    {
      id: "sizing",
      label: "Sizing",
      title: "Vacuum calibration",
    },
    {
      id: "qc",
      label: "Quality Control",
      title: "In-line quality checks",
      
    },
    {
      id: "marking",
      label: "Marking",
      title: "Marking & traceability",
     
    },
    {
      id: "cutting",
      label: "Cutting",
      title: "Precision cutting",
      
    },
    {
      id: "packaging",
      label: "Packaging",
      title: "Packaging & dispatch",
     
    },
  ];

  let processIndex = 0;

  function renderProcess() {
    if (!processTabs || !processCopy || !processImg) return;
    processTabs.innerHTML = "";
    PROCESS.forEach((step, i) => {
      const t = document.createElement("button");
      t.type = "button";
      t.className = "process-tab" + (i === 0 ? " is-active" : "");
      t.textContent = step.label;
      t.setAttribute("role", "tab");
      t.setAttribute("aria-selected", i === 0 ? "true" : "false");
      t.addEventListener("click", () => {
        processIndex = i;
        processTabs.querySelectorAll(".process-tab").forEach((b, j) => {
          b.classList.toggle("is-active", j === i);
          b.setAttribute("aria-selected", j === i ? "true" : "false");
        });
        applyProcessStep();
      });
      processTabs.appendChild(t);
    });
    applyProcessStep();
  }

  // expects each step to have title, body, bullets[], img — fill those in before shipping more tabs
  function applyProcessStep() {
    const step = PROCESS[processIndex];
    if (!step || !processCopy || !processImg) return;
    processCopy.innerHTML =
      "<h3>" +
      step.title +
      "</h3><p>" +
      step.body +
      '</p><ul class="process-bullets">' +
      step.bullets.map((b) => "<li>" + b + "</li>").join("") +
      "</ul>";
    processImg.src = step.img;
    processImg.alt = step.title;
  }

  renderProcess();

  /* contact + catalogue forms — front-end only for now */
  catalogForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = catalogForm.querySelector("#catalogEmail");
    if (!email || !email.value.trim()) {
      if (catalogStatus) catalogStatus.textContent = "Please enter your email.";
      return;
    }
    if (catalogStatus) catalogStatus.textContent = "Thank you — we’ll send the catalogue shortly.";
    catalogForm.reset();
  });

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = contactForm.querySelector('[name="name"]');
    const em = contactForm.querySelector('[name="email"]');
    if (!name?.value.trim() || !em?.value.trim()) {
      if (contactStatus) contactStatus.textContent = "Please complete name and email.";
      return;
    }
    if (contactStatus) contactStatus.textContent = "Request received — our team will contact you.";
    contactForm.reset();
  });

  /* brochure + quote modals (open from resource links / CTAs) */
  const brochureModal = document.getElementById("brochureModal");
  const brochureForm = document.getElementById("brochureModalForm");
  const brochureEmail = document.getElementById("brochureEmail");
  const brochureSubmit = document.getElementById("brochureSubmit");
  const brochureStatus = document.getElementById("brochureModalStatus");

  const quoteModal = document.getElementById("quoteModal");
  const quoteForm = document.getElementById("quoteModalForm");
  const quoteStatus = document.getElementById("quoteModalStatus");
  const quoteName = quoteForm?.querySelector('[name="name"]');
  const quoteEmail = quoteForm?.querySelector('[name="email"]');

  let brochureLastFocus = null;
  let quoteLastFocus = null;

  // lock page scroll when either dialog is open
  function syncBodyScrollLock() {
    const brOpen = brochureModal && brochureModal.hidden === false;
    const qtOpen = quoteModal && quoteModal.hidden === false;
    document.body.style.overflow = brOpen || qtOpen ? "hidden" : "";
  }

  function brochureEmailOk() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(brochureEmail?.value || "").trim());
  }

  function syncBrochureSubmit() {
    if (!brochureSubmit) return;
    brochureSubmit.disabled = !brochureEmailOk();
  }

  function closeQuoteModal(restoreFocus) {
    if (!quoteModal) return;
    const restore = restoreFocus !== false;
    quoteModal.hidden = true;
    quoteModal.setAttribute("aria-hidden", "true");
    quoteForm?.reset();
    if (quoteStatus) quoteStatus.textContent = "";
    syncBodyScrollLock();
    if (restore && quoteLastFocus && typeof quoteLastFocus.focus === "function") {
      quoteLastFocus.focus();
    }
  }

  function openBrochureModal() {
    if (!brochureModal) return;
    closeQuoteModal(false);
    brochureLastFocus = document.activeElement;
    brochureModal.hidden = false;
    brochureModal.setAttribute("aria-hidden", "false");
    if (brochureStatus) brochureStatus.textContent = "";
    syncBrochureSubmit();
    syncBodyScrollLock();
    queueMicrotask(() => brochureEmail?.focus());
  }

  function closeBrochureModal(restoreFocus) {
    if (!brochureModal) return;
    const restore = restoreFocus !== false;
    brochureModal.hidden = true;
    brochureModal.setAttribute("aria-hidden", "true");
    brochureForm?.reset();
    syncBrochureSubmit();
    if (brochureStatus) brochureStatus.textContent = "";
    syncBodyScrollLock();
    if (restore && brochureLastFocus && typeof brochureLastFocus.focus === "function") {
      brochureLastFocus.focus();
    }
  }

  function openQuoteModal() {
    if (!quoteModal) return;
    closeBrochureModal(false);
    quoteLastFocus = document.activeElement;
    quoteModal.hidden = false;
    quoteModal.setAttribute("aria-hidden", "false");
    if (quoteStatus) quoteStatus.textContent = "";
    syncBodyScrollLock();
    queueMicrotask(() => quoteName?.focus());
  }

  document.querySelectorAll(".js-brochure-open").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openBrochureModal();
    });
  });

  document.querySelectorAll(".js-quote-modal-open").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      openQuoteModal();
    });
  });

  brochureModal?.querySelectorAll(".js-brochure-close").forEach((el) => {
    el.addEventListener("click", () => closeBrochureModal());
  });

  quoteModal?.querySelectorAll(".js-quote-close").forEach((el) => {
    el.addEventListener("click", () => closeQuoteModal());
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (quoteModal && quoteModal.hidden === false) {
      closeQuoteModal();
      e.preventDefault();
      return;
    }
    if (brochureModal && brochureModal.hidden === false) {
      closeBrochureModal();
      e.preventDefault();
    }
  });

  brochureEmail?.addEventListener("input", syncBrochureSubmit);

  brochureForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!brochureEmailOk()) {
      if (brochureStatus) brochureStatus.textContent = "Please enter a valid email.";
      return;
    }
    if (brochureStatus) brochureStatus.textContent = "Thank you — we’ll email the brochure shortly.";
    brochureForm.reset();
    syncBrochureSubmit();
    setTimeout(() => closeBrochureModal(), 1400);
  });

  function quoteEmailOk() {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(quoteEmail?.value || "").trim());
  }

  quoteForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!quoteName?.value.trim()) {
      if (quoteStatus) quoteStatus.textContent = "Please enter your full name.";
      return;
    }
    if (!quoteEmailOk()) {
      if (quoteStatus) quoteStatus.textContent = "Please enter a valid email address.";
      return;
    }
    if (quoteStatus) quoteStatus.textContent = "Thank you — we’ll call you back shortly.";
    quoteForm.reset();
    setTimeout(() => closeQuoteModal(), 1400);
  });
})();
