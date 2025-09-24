/* assets/js/main.js */
(() => {
  "use strict";

  // ---------- helpers ----------
  const qs  = (sel, ctx = document) => ctx.querySelector(sel);
  const qsa = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const on  = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

  const isMobile = () => window.matchMedia("(max-width: 992px)").matches;

  // ---------- MOBILE NAV ----------
  function setupMobileNav() {
    const headerMain = qs(".header-main");
    const nav        = qs("#site-navigation");
    const menu       = nav ? qs(".nav-menu", nav) : null;
    if (!headerMain || !nav || !menu) return;

    // Create toggle button if not present
    let toggle = qs(".menu-toggle", headerMain);
    if (!toggle) {
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "menu-toggle";
      toggle.setAttribute("aria-controls", "site-navigation");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Toggle menu");
      toggle.innerHTML = "☰";
      // put it at the end of .header-main (right side)
      headerMain.appendChild(toggle);
    }

    function openMenu() {
      menu.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
      document.body.classList.add("is-nav-open");
    }
    function closeMenu() {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      document.body.classList.remove("is-nav-open");
    }
    function toggleMenu() {
      menu.classList.contains("open") ? closeMenu() : openMenu();
    }

    on(toggle, "click", toggleMenu);

    // Close on ESC
    on(document, "keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    // Close when a menu link is clicked (mobile only)
    qsa(".nav-menu a", nav).forEach((a) =>
      on(a, "click", () => { if (isMobile()) closeMenu(); })
    );

    // Close if clicking outside the nav (mobile only)
    on(document, "click", (e) => {
      if (!isMobile()) return;
      const clickInside =
        nav.contains(e.target) ||
        (toggle && toggle.contains(e.target));
      if (!clickInside) closeMenu();
    });

    // Ensure state resets on resize
    let lastMobile = isMobile();
    on(window, "resize", () => {
      const nowMobile = isMobile();
      if (lastMobile !== nowMobile) {
        // leaving mobile → ensure closed
        if (!nowMobile) closeMenu();
        lastMobile = nowMobile;
      }
    });
  }

  // ---------- SEARCH OVERLAY ----------
  function setupSearchOverlay() {
    const openBtn  = qs(".search-toggle");
    const overlay  = qs("#search-overlay");
    if (!overlay) return;

    // If you add a close button inside overlay, give it class .search-close
    const closeBtn = qs(".search-close", overlay);

    const HIDDEN_CLASS = "hidden";

    function openOverlay() {
      overlay.classList.remove(HIDDEN_CLASS);
      overlay.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-search-open");
      // Focus the first input if available
      const input = qs("input, [contenteditable='true'], textarea, select", overlay);
      if (input) input.focus({ preventScroll: true });
    }
    function closeOverlay() {
      overlay.classList.add(HIDDEN_CLASS);
      overlay.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-search-open");
      // return focus to opener
      if (openBtn) openBtn.focus({ preventScroll: true });
    }

    on(openBtn, "click", (e) => { e.preventDefault(); openOverlay(); });
    on(closeBtn, "click", (e) => { e.preventDefault(); closeOverlay(); });

    // Click outside to close (clicking the semi-transparent backdrop)
    on(overlay, "click", (e) => {
      if (e.target === overlay) closeOverlay();
    });

    // ESC to close
    on(document, "keydown", (e) => {
      if (e.key === "Escape") closeOverlay();
    });
  }

  // ---------- CART BADGE (WooCommerce optional) ----------
  function setupCartBadgeSync() {
    const badge = qs(".cart-btn .cart-count");
    if (!badge) return;

    // If Woo + jQuery present, sync with mini-cart fragments
    if (window.jQuery && jQuery(document.body)) {
      const $ = window.jQuery;

      function readMiniCartCountFromFragments(fragmentsHtml) {
        // Try to count items from mini cart HTML (covers most themes)
        const div = document.createElement("div");
        div.innerHTML = fragmentsHtml;
        let count = div.querySelectorAll(".mini_cart_item, .woocommerce-mini-cart-item").length;
        // Fallback: try quantity badges
        if (!count) {
          const qtyEls = div.querySelectorAll(".quantity, .qty");
          count = qtyEls.length || 0;
        }
        return count;
      }

      function setCount(n) {
        if (typeof n === "number" && !Number.isNaN(n)) {
          badge.textContent = String(n);
        }
      }

      // When Woo updates fragments after add-to-cart
      $(document.body).on("wc_fragments_refreshed wc_fragments_loaded added_to_cart", function(e, fragments) {
        try {
          // fragments may be an object map; try the common keys
          if (fragments && typeof fragments === "object") {
            const keys = Object.keys(fragments);
            for (const k of keys) {
              const html = fragments[k];
              if (typeof html === "string" && /mini[-_]cart/i.test(k)) {
                const c = readMiniCartCountFromFragments(html);
                if (c >= 0) { setCount(c); return; }
              }
            }
          }
          // Last resort: count items from any mini-cart already in DOM
          const $mini = $(".widget_shopping_cart_content, .woocommerce-mini-cart");
          if ($mini.length) {
            const c = $mini.find(".mini_cart_item, .woocommerce-mini-cart-item").length;
            if (c >= 0) setCount(c);
          }
        } catch(_) {}
      });
    }
  }

  // ---------- INIT ----------
  function init() {
    setupMobileNav();
    setupSearchOverlay();
    setupCartBadgeSync();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();