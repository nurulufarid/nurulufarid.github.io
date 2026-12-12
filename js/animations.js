// Edit the phrases below to change the rotating typing animation.
const TYPING_PHRASES = [
  "Cybersecurity student",
  "SOC / Blue Team track",
  "Future security specialist"
];

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.prepend(progress);

  const updateProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(amount, 100)}%`;
  };

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });

  const scrambleChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/\\<>-_";

  function scrambleText(element, immediate = false) {
    if (reducedMotion || immediate) {
      element.textContent = element.dataset.text || element.textContent;
      return;
    }

    const finalText = element.dataset.text || element.textContent;
    element.dataset.text = finalText;
    let frame = 0;

    const animate = () => {
      frame += 1;
      const progressAmount = frame / 24;
      let result = "";

      for (let index = 0; index < finalText.length; index += 1) {
        if (index / finalText.length < progressAmount) {
          result += finalText[index];
        } else if (finalText[index] === " ") {
          result += " ";
        } else {
          result += scrambleChars[Math.floor(Math.random() * scrambleChars.length)];
        }
      }

      element.textContent = result;
      if (frame < 24) {
        window.requestAnimationFrame(animate);
      } else {
        element.textContent = finalText;
      }
    };

    window.requestAnimationFrame(animate);
  }

  window.PortfolioScramble = scrambleText;

  document.querySelectorAll("[data-scramble]").forEach((element) => {
    element.dataset.text = element.textContent;
  });

  document.querySelectorAll("[data-scramble]:not(.scramble-on-view)").forEach((element) => {
    scrambleText(element);
  });

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      if (entry.target.matches("[data-scramble]")) {
        scrambleText(entry.target);
      }
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18 });

  document.querySelectorAll(".reveal, .scramble-on-view, .skill-category").forEach((element) => {
    revealObserver.observe(element);
  });

  document.querySelectorAll("[data-scramble].scramble-on-view").forEach((element) => {
    element.dataset.text = element.textContent;
  });

  const typingElement = document.querySelector("[data-type-phrases]");
  if (typingElement) {
    if (reducedMotion) {
      typingElement.textContent = TYPING_PHRASES[0];
    } else {
      let phraseIndex = 0;
      let characterIndex = 0;
      let deleting = false;

      const type = () => {
        const phrase = TYPING_PHRASES[phraseIndex];

        if (deleting) {
          characterIndex -= 1;
        } else {
          characterIndex += 1;
        }

        typingElement.textContent = phrase.slice(0, characterIndex);

        if (!deleting && characterIndex === phrase.length) {
          deleting = true;
          window.setTimeout(type, 1500);
        } else if (deleting && characterIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % TYPING_PHRASES.length;
          window.setTimeout(type, 350);
        } else {
          window.setTimeout(type, deleting ? 35 : 65);
        }
      };

      type();
    }
  }
});
