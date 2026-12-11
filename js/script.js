/* ==========================================================================
   MD JASIM AKHATAR — V2 APPLICATION CONTROLLER
   Navigation • Drawer • Field Log Modal • 3D Bookshelf • Pitch Icons • Form
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Verified Civil Field Exposure Data Store
     ------------------------------------------------------------------------ */
  const FIELD_LOGS = {
    irrigation: {
      meta: "INDUSTRIAL TRAINING // L&T CONSTRUCTION",
      title: "Masaliya–Raniswar Mega Lift Irrigation",
      sub: "L&T Construction • Dumka, Jharkhand • 05 June 2025 – 18 July 2025",
      scope: [
        "1 Barrage & 1 Intake Pump House at the primary source",
        "2 Intermediate Pumping Stations (IPS) & 5 Delivery Chambers",
        "Approximately 1,000 km pipeline laying & 68 km transmission line",
        "Water supply coverage planned across 229 villages"
      ],
      learning: [
        "Multi-stage lift irrigation layout & water conveyance hierarchy",
        "Pumping station operations & pipeline trenching/laying alignment",
        "On-site engineering coordination & execution workflow",
        "Construction safety discipline & standard field practices"
      ],
      tags: ["L&T Construction", "Lift Irrigation", "~1,000 km Pipeline", "229 Villages"]
    },
    canal: {
      meta: "FIELD INTERNSHIP // JAL SANSADHAN VIBHAG",
      title: "Raneshwar Vistariya Main Canal",
      sub: "Jharkhand Jal Sansadhan Vibhag • 01 May 2026 – 12 July 2026",
      scope: [
        "Approximately 8.2 km RCC-lined main canal stretch",
        "Channel profiling, earthwork excavation & sub-grade preparation",
        "Steel reinforcement layout, shuttering & formwork alignment",
        "Cast-in-situ RCC concreting, finishing & controlled curing"
      ],
      learning: [
        "Practical surveying & levelling for alignment and canal bed slope",
        "Excavation observation & reinforcement bar checks on site",
        "RCC lining quality control, curing & formwork practices",
        "Field safety coordination & site machinery operations"
      ],
      tags: ["RCC Lining", "~8.2 km Canal", "Surveying & Levelling", "10 Weeks"]
    }
  };

  /* ------------------------------------------------------------------------
     2. Utility: Non-Blocking Toast Banner & Safe Clipboard Copy
     ------------------------------------------------------------------------ */
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toastBanner");
    const toastText = document.getElementById("toastText");
    if (!toast || !toastText) return;

    toastText.textContent = message;
    toast.classList.add("is-visible");
    toast.setAttribute("aria-hidden", "false");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      toast.setAttribute("aria-hidden", "true");
    }, 2600);
  }

  function copyTextSafely(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    textarea.style.pointerEvents = "none";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (_err) {
      copied = false;
    }
    document.body.removeChild(textarea);

    if (copied) {
      showToast("Email copied: " + text);
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast("Email copied: " + text))
        .catch(() => showToast("Email: " + text));
    } else {
      showToast("Email: " + text);
    }
  }

  /* ------------------------------------------------------------------------
     3. Header Morph State, Progress Rail & Active Section Spy
     ------------------------------------------------------------------------ */
  function initScrollTracking() {
    const header = document.getElementById("siteHeader");
    const progressBar = document.getElementById("scrollProgress");
    const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link"));
    const sections = Array.from(document.querySelectorAll("section[id]"));

    let ticking = false;

    function updateScrollUI() {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

      if (progressBar) {
        progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      if (header) {
        header.classList.toggle("is-scrolled", scrollY > 36);
      }

      let currentId = sections[0] ? sections[0].id : "hero";
      const offsetTrigger = scrollY + window.innerHeight * 0.36;

      for (let i = 0; i < sections.length; i += 1) {
        const sec = sections[i];
        if (offsetTrigger >= sec.offsetTop) {
          currentId = sec.id;
        }
      }

      navLinks.forEach((link) => {
        const isMatch = link.getAttribute("data-section") === currentId;
        link.classList.toggle("is-active", isMatch);
      });

      ticking = false;
    }

    function requestUpdate() {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    updateScrollUI();
  }

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function initMobileDrawer() {
    const toggleBtn = document.getElementById("menuToggle");
    const drawer = document.getElementById("mobileDrawer");
    const closeBtn = document.getElementById("drawerClose");
    const backdrop = drawer ? drawer.querySelector("[data-close-drawer]") : null;
    const drawerLinks = drawer ? drawer.querySelectorAll("[data-drawer-link]") : [];

    if (!toggleBtn || !drawer) return;

    function setDrawerOpen(open) {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggleBtn.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("is-locked", open);
    }

    toggleBtn.addEventListener("click", () => {
      setDrawerOpen(!drawer.classList.contains("is-open"));
    });

    if (closeBtn) closeBtn.addEventListener("click", () => setDrawerOpen(false));
    if (backdrop) backdrop.addEventListener("click", () => setDrawerOpen(false));

    drawerLinks.forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        toggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Interactive 3D Bookshelf (Tap + Mobile Swipe Auto-Focus)
     ------------------------------------------------------------------------ */
  function initBookshelf() {
    const stage = document.getElementById("bookshelfStage");
    const books = Array.from(document.querySelectorAll("[data-book]"));
    if (!stage || !books.length) return;

    function setFocusedBook(target) {
      books.forEach((book) => {
        book.classList.toggle("is-focused", book === target);
      });
    }

    books.forEach((book) => {
      book.addEventListener("click", () => {
        setFocusedBook(book);
        if (window.innerWidth < 860) {
          book.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });
    });

    let scrollTimer = null;
    stage.addEventListener(
      "scroll",
      () => {
        if (window.innerWidth >= 860) return;
        window.clearTimeout(scrollTimer);
        scrollTimer = window.setTimeout(() => {
          const stageRect = stage.getBoundingClientRect();
          const centerX = stageRect.left + stageRect.width / 2;
          let closest = books[0];
          let minDist = Infinity;

          books.forEach((book) => {
            const rect = book.getBoundingClientRect();
            const dist = Math.abs(rect.left + rect.width / 2 - centerX);
            if (dist < minDist) {
              minDist = dist;
              closest = book;
            }
          });

          setFocusedBook(closest);
        }, 70);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. Pitch Icons: Expanding Football Cards (Tap, Hover & Swipe Auto-Spotlight)
     ------------------------------------------------------------------------ */
  function initPitchDeck() {
    const deck = document.getElementById("pitchDeck");
    const players = Array.from(document.querySelectorAll("[data-player]"));
    if (!deck || !players.length) return;

    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

    function setActivePlayer(target) {
      players.forEach((card) => {
        const active = card === target;
        card.classList.toggle("is-active", active);
        card.setAttribute("aria-pressed", String(active));
      });
    }

    players.forEach((card) => {
      card.addEventListener("click", () => {
        setActivePlayer(card);
        if (window.innerWidth < 860) {
          card.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
        }
      });

      if (hasFinePointer) {
        card.addEventListener("mouseenter", () => {
          if (window.innerWidth >= 860) {
            setActivePlayer(card);
          }
        });
      }
    });

    let swipeTimer = null;
    deck.addEventListener(
      "scroll",
      () => {
        if (window.innerWidth >= 860) return;
        window.clearTimeout(swipeTimer);
        swipeTimer = window.setTimeout(() => {
          const deckRect = deck.getBoundingClientRect();
          const centerX = deckRect.left + deckRect.width / 2;
          let closest = players[0];
          let minDist = Infinity;

          players.forEach((card) => {
            const rect = card.getBoundingClientRect();
            const dist = Math.abs(rect.left + rect.width / 2 - centerX);
            if (dist < minDist) {
              minDist = dist;
              closest = card;
            }
          });

          setActivePlayer(closest);
        }, 65);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     7. Field Exposure Log Modal Controller
     ------------------------------------------------------------------------ */
  function initFieldModal() {
    const modal = document.getElementById("studyModal");
    if (!modal) return;

    const modalMeta = document.getElementById("modalMeta");
    const modalTitle = document.getElementById("modalTitle");
    const modalSub = document.getElementById("modalSub");
    const modalScope = document.getElementById("modalScope");
    const modalLearning = document.getElementById("modalLearning");
    const modalTags = document.getElementById("modalTags");
    const closeTriggers = modal.querySelectorAll("[data-close-modal], #modalClose");

    let lastFocusedElement = null;

    function fillList(ul, items) {
      if (!ul) return;
      ul.innerHTML = "";
      items.forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        ul.appendChild(li);
      });
    }

    function openLog(id) {
      const data = FIELD_LOGS[id];
      if (!data) return;

      lastFocusedElement = document.activeElement;

      if (modalMeta) modalMeta.textContent = data.meta;
      if (modalTitle) modalTitle.textContent = data.title;
      if (modalSub) modalSub.textContent = data.sub;
      fillList(modalScope, data.scope);
      fillList(modalLearning, data.learning);

      if (modalTags) {
        modalTags.innerHTML = "";
        data.tags.forEach((tag, idx) => {
          const span = document.createElement("span");
          span.className = idx % 2 === 1 ? "micro-tag micro-tag--lilac" : "micro-tag";
          span.textContent = tag;
          modalTags.appendChild(span);
        });
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");

      const closeBtn = document.getElementById("modalClose");
      if (closeBtn) closeBtn.focus();
    }

    function closeLog() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-open-project]");
      if (!trigger) return;
      const id = trigger.getAttribute("data-open-project");
      if (id) openLog(id);
    });

    closeTriggers.forEach((el) => {
      el.addEventListener("click", closeLog);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeLog();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Static Contact Draft Composer & Copy Email Triggers
     ------------------------------------------------------------------------ */
  function initContactActions() {
    const copyButtons = document.querySelectorAll("[data-copy-email]");
    copyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const email = btn.getAttribute("data-copy-email") || "Jasimmr079@gmail.com";
        copyTextSafely(email);
      });
    });

    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("formFeedback");
    if (!form) return;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("senderName");
      const topicInput = document.getElementById("senderTopic");
      const messageInput = document.getElementById("senderMessage");

      const name = nameInput ? nameInput.value.trim() : "";
      const topic = topicInput ? topicInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      if (!name || !topic || !message) {
        if (feedback) {
          feedback.textContent = "Please fill in your name, topic, and message first.";
          feedback.classList.add("is-error");
        }
        return;
      }

      if (feedback) {
        feedback.classList.remove("is-error");
        feedback.textContent = "Opening email draft to Jasimmr079@gmail.com...";
      }

      const subject = encodeURIComponent("[Portfolio] " + topic + " — " + name);
      const body = encodeURIComponent(
        "Hi Md Jasim Akhatar,\n\n" + message + "\n\nBest regards,\n" + name
      );

      window.location.href = "mailto:Jasimmr079@gmail.com?subject=" + subject + "&body=" + body;
      showToast("Email draft ready!");
    });
  }

  /* ------------------------------------------------------------------------
     9. Live IST Clock & Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  function initTelemetry() {
    const clockEl = document.getElementById("liveClock");
    const yearEl = document.getElementById("currentYear");

    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    if (!clockEl) return;

    function updateClock() {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: true
        }).format(now);
        clockEl.textContent = formatted.toUpperCase();
      } catch (_err) {
        const d = new Date();
        clockEl.textContent =
          String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      }
    }

    updateClock();
    window.setInterval(updateClock, 30000);
  }

  /* ------------------------------------------------------------------------
     10. Bootstrap Application
     ------------------------------------------------------------------------ */
  function initApp() {
    initScrollTracking();
    initMobileDrawer();
    initBookshelf();
    initPitchDeck();
    initFieldModal();
    initContactActions();
    initTelemetry();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
