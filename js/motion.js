/* ==========================================================================
   MD JASIM AKHATAR — ALIGHT MOTION "NULL OBJECT" SCROLL-DRIVEN ENGINE
   Continuous Bi-Directional Scrub • LERP Camera Inertia • Live SVG Drawing
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(pointer: fine)").matches;

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  /* ------------------------------------------------------------------------
     1. Alight Motion Null-Object Camera Rig (Continuous Scroll + Inertia)
     Re-animates smoothly EVERY time you scroll up or down — never locks dead
     ------------------------------------------------------------------------ */
  function initNullScrollEngine() {
    if (prefersReducedMotion) return;

    const scenes = Array.from(document.querySelectorAll("[data-null-scene]"));
    const blueprintStrokes = Array.from(document.querySelectorAll(".bp-stroke-draw"));
    const heroStage = document.querySelector("[data-hero-stage]");
    if (!scenes.length) return;

    // Prepare every scene with its own damped Null controller state
    const rigs = scenes.map((scene) => {
      const isHero = scene.getAttribute("data-null-scene") === "hero";
      const layers = Array.from(scene.querySelectorAll("[data-null-layer]")).map((el) => {
        if (el.tagName.toLowerCase() === "g") {
          el.style.transformBox = "fill-box";
        }
        return {
          el: el,
          yAmp: parseFloat(el.getAttribute("data-null-y") || "0"),
          rotAmp: parseFloat(el.getAttribute("data-null-rot") || "0"),
          scaleAmp: parseFloat(el.getAttribute("data-null-scale") || "0"),
          orbitDepth: parseFloat(el.getAttribute("data-orbit") || "0")
        };
      });

      return {
        scene: scene,
        isHero: isHero,
        layers: layers,
        current: 0,
        target: 0
      };
    });

    // Smooth camera velocity + pointer offset (like Alight Motion spring/inertia)
    let lastScrollY = window.scrollY || window.pageYOffset || 0;
    let smoothVelocity = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let rafId = null;

    function sampleTargets() {
      const vh = window.innerHeight || document.documentElement.clientHeight || 800;
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const deltaY = clamp(scrollY - lastScrollY, -80, 80);
      lastScrollY = scrollY;
      smoothVelocity += (deltaY - smoothVelocity) * 0.25;

      rigs.forEach((rig) => {
        const rect = rig.scene.getBoundingClientRect();

        if (rig.isHero) {
          // Hero Null: 0 at top of page -> 1 as hero exits top
          const span = Math.max(rect.height * 0.9, vh * 0.75);
          rig.target = clamp(-rect.top / span, 0, 1);
        } else {
          // Lower Scenes: -1 entering bottom -> 0 centered in viewport -> +1 exiting top
          const sceneCenter = rect.top + rect.height * 0.5;
          const viewCenter = vh * 0.5;
          const range = Math.max(vh * 0.65 + rect.height * 0.35, vh * 0.85);
          rig.target = clamp((viewCenter - sceneCenter) / range, -1.15, 1.15);
        }
      });
    }

    function renderFrame() {
      let needsAnotherFrame = false;

      // Smoothly ease pointer & scroll inertia
      pointerX += (targetPointerX - pointerX) * 0.08;
      pointerY += (targetPointerY - pointerY) * 0.08;
      smoothVelocity *= 0.86;

      if (
        Math.abs(targetPointerX - pointerX) > 0.002 ||
        Math.abs(targetPointerY - pointerY) > 0.002 ||
        Math.abs(smoothVelocity) > 0.12
      ) {
        needsAnotherFrame = true;
      }

      rigs.forEach((rig) => {
        // LERP damping creates the silky Alight Motion Null camera follow
        const diff = rig.target - rig.current;
        rig.current += diff * 0.12;

        if (Math.abs(diff) > 0.0008) {
          needsAnotherFrame = true;
        } else {
          rig.current = rig.target;
        }

        const p = rig.current;

        rig.layers.forEach((layer) => {
          const el = layer.el;
          let tx = 0;
          let ty = 0;
          let rot = 0;
          let scale = 1;
          let opacity = 1;

          if (rig.isHero) {
            // Hero layers scrub out cleanly on scroll down & rewind cleanly on scroll up
            ty = p * layer.yAmp + smoothVelocity * (layer.yAmp * 0.015);
            rot = p * layer.rotAmp;
            scale = 1 + p * layer.scaleAmp;

            if (layer.orbitDepth !== 0) {
              tx += pointerX * 26 * layer.orbitDepth;
              ty += pointerY * 18 * layer.orbitDepth;
            }
          } else {
            // Non-linear ease curve so items lock crisp in the center, then sweep smoothly in/out
            const edgeFactor = Math.abs(p);
            const easedOffset = Math.sign(p) * Math.pow(edgeFactor, 1.25);

            // When p is -1 (bottom entry), cards start slightly below & tilted, glide to 0 at center
            ty = -easedOffset * layer.yAmp + smoothVelocity * 0.14;
            rot = -easedOffset * layer.rotAmp;
            scale = 1 - edgeFactor * Math.abs(layer.scaleAmp) * 1.65;

            // Bi-directional edge fade: crisp 1.0 in center, softens gently at extreme screen edges
            opacity = clamp(1.18 - edgeFactor * 0.62, 0.28, 1);
          }

          el.style.setProperty("--null-x", tx.toFixed(2) + "px");
          el.style.setProperty("--null-y", ty.toFixed(2) + "px");
          el.style.setProperty("--null-rot", rot.toFixed(2) + "deg");
          el.style.setProperty("--null-scale", clamp(scale, 0.88, 1.12).toFixed(4));
          el.style.setProperty("--null-opacity", opacity.toFixed(3));
        });

        // Drive live SVG stroke drawing for the Field Exposure blueprints
        if (rig.scene.id === "field" && blueprintStrokes.length) {
          // Draw from 0% to 100% as section glides from bottom (-0.95) to center (0.05)
          const drawProgress = clamp((p + 0.95) / 0.85, 0, 1);
          const dashOffset = ((1 - drawProgress) * 820).toFixed(1);
          blueprintStrokes.forEach((path) => {
            path.style.setProperty("--bp-offset", dashOffset);
          });
        }
      });

      if (needsAnotherFrame) {
        rafId = window.requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    }

    function wakeEngine() {
      sampleTargets();
      if (!rafId) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    }

    window.addEventListener("scroll", wakeEngine, { passive: true });
    window.addEventListener("resize", wakeEngine, { passive: true });

    if (hasFinePointer && heroStage) {
      heroStage.addEventListener("pointermove", (event) => {
        const rect = heroStage.getBoundingClientRect();
        targetPointerX = (event.clientX - rect.left) / rect.width - 0.5;
        targetPointerY = (event.clientY - rect.top) / rect.height - 0.5;
        if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
      });

      heroStage.addEventListener("pointerleave", () => {
        targetPointerX = 0;
        targetPointerY = 0;
        if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
      });
    }

    // Initial position sync without flash
    sampleTargets();
    rigs.forEach((rig) => {
      rig.current = rig.target;
    });
    renderFrame();
  }

  /* ------------------------------------------------------------------------
     2. Pointer-Reactive Lilac Spotlight on Obsidian Cards (Fine Pointer)
     ------------------------------------------------------------------------ */
  function initSpotlightCards() {
    if (prefersReducedMotion || !hasFinePointer) return;

    const cards = Array.from(document.querySelectorAll("[data-spotlight]"));
    cards.forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", event.clientX - rect.left + "px");
        card.style.setProperty("--spot-y", event.clientY - rect.top + "px");
        card.style.setProperty("--spot-opacity", "1");
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--spot-opacity", "0");
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Magnetic Pill Buttons (Fine Pointer Only)
     ------------------------------------------------------------------------ */
  function initMagneticButtons() {
    if (prefersReducedMotion || !hasFinePointer) return;

    const buttons = Array.from(document.querySelectorAll(".magnetic-btn"));
    buttons.forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const offsetX = (event.clientX - rect.left - rect.width / 2) * 0.14;
        const offsetY = (event.clientY - rect.top - rect.height / 2) * 0.18;
        btn.style.transform =
          "translate3d(" + offsetX.toFixed(1) + "px, " + offsetY.toFixed(1) + "px, 0)";
      });

      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Mobile-Friendly Tactile Lilac Ripple
     ------------------------------------------------------------------------ */
  function initTouchRipples() {
    if (prefersReducedMotion) return;

    const interactiveButtons = Array.from(
      document.querySelectorAll(".btn, .card-action-btn")
    );

    interactiveButtons.forEach((btn) => {
      btn.addEventListener("pointerdown", (event) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 0.65;
        const ripple = document.createElement("span");
        ripple.className = "touch-ripple";
        ripple.style.width = size + "px";
        ripple.style.height = size + "px";
        ripple.style.left = event.clientX - rect.left - size / 2 + "px";
        ripple.style.top = event.clientY - rect.top - size / 2 + "px";

        btn.appendChild(ripple);
        window.setTimeout(() => {
          ripple.remove();
        }, 600);
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Bi-Directional Re-Triggering Telemetry Counters (02, 05)
     ------------------------------------------------------------------------ */
  function initCounters() {
    const counters = Array.from(document.querySelectorAll("[data-counter]"));
    if (!counters.length || prefersReducedMotion || !("IntersectionObserver" in window)) return;

    function animateCounter(el) {
      const target = parseInt(el.getAttribute("data-counter") || "0", 10);
      const pad = parseInt(el.getAttribute("data-pad") || "0", 10);
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 680;
      const startTime = performance.now();

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);
        const formatted = pad > 0 ? String(current).padStart(pad, "0") : String(current);
        el.textContent = formatted + suffix;

        if (progress < 1) {
          window.requestAnimationFrame(tick);
        }
      }

      window.requestAnimationFrame(tick);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target;
          if (entry.isIntersecting && el.dataset.counted !== "1") {
            el.dataset.counted = "1";
            animateCounter(el);
          } else if (!entry.isIntersecting) {
            el.dataset.counted = "0";
          }
        });
      },
      { threshold: 0.35 }
    );

    counters.forEach((counter) => observer.observe(counter));
  }

  /* ------------------------------------------------------------------------
     6. Initialize All Motion Modules
     ------------------------------------------------------------------------ */
  function initInteractions() {
    initNullScrollEngine();
    initSpotlightCards();
    initMagneticButtons();
    initTouchRipples();
    initCounters();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initInteractions);
  } else {
    initInteractions();
  }
})();
