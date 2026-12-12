document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  const activeLink = document.querySelector(`[data-nav="${page}"]`);
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const year = document.querySelector("[data-current-year]");

  if (activeLink) {
    activeLink.setAttribute("aria-current", "page");
  }

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      }

      document.querySelectorAll(".media-frame img").forEach((image) => {
        const fallback = image.parentElement.querySelector(".asset-fallback");
        const revealImage = () => {
          image.classList.add("is-hidden");
          if (fallback) fallback.classList.remove("is-hidden");
        };

        const hideFallback = () => {
          image.classList.remove("is-hidden");
          if (fallback) fallback.classList.add("is-hidden");
        };

        image.addEventListener("error", revealImage);
        image.addEventListener("load", hideFallback);
        if (image.complete && image.naturalWidth === 0) {
          revealImage();
        } else if (image.complete) {
          hideFallback();
        }
      });
    });
  }
});
