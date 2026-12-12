// Edit the security cat name here.
const CAT_NAME = "Muiza";

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.querySelector("#network-canvas");
  const ctx = canvas.getContext("2d");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const storageKey = "defend-the-network-progress";

  const roomDefinitions = [
    { id: "siem", name: "SIEM Console", rect: [1, 1, 7, 4], door: [4, 5], dossier: "Profile" },
    { id: "education", name: "Mail Gateway", rect: [16, 1, 7, 4], door: [19, 5], dossier: "Education" },
    { id: "interests", name: "Threat Board", rect: [9, 1, 6, 4], door: [12, 5], dossier: "Interests and goals" },
    { id: "skills", name: "Firewall", rect: [16, 9, 7, 4], door: [19, 8], dossier: "Skills" },
    { id: "experience", name: "Domain Controller", rect: [1, 9, 7, 4], door: [4, 8], dossier: "Experience" }
  ];

  const cat = { x: 13, y: 12 };
  const state = {
    solved: [],
    score: 0,
    catMet: false,
    catPetted: false,
    catPets: 0,
    player: { x: 12, y: 13 },
    keys: new Set(),
    running: false,
    lastFrame: 0,
    doorTarget: null,
    catTarget: false
  };

  const threatBar = document.querySelector("#threat-bar");
  const threatValue = document.querySelector("#threat-value");
  const threatTrack = document.querySelector(".threat-track");
  const scoreOutput = document.querySelector("#game-score");
  const rankOutput = document.querySelector("#game-rank");
  const roomsOutput = document.querySelector("#rooms-secured");
  const catStatus = document.querySelector("#cat-status");
  const doorPrompt = document.querySelector("#door-prompt");
  const catSpeech = document.querySelector("#cat-speech");
  const modal = document.querySelector("#game-modal");
  const modalContent = document.querySelector("#modal-content");
  const modalClose = document.querySelector("#modal-close");
  const resumeOverlay = document.querySelector("#resume-overlay");
  const resumeContent = document.querySelector("#resume-content");
  const finalOverlay = document.querySelector("#final-overlay");
  const announcer = document.querySelector("#game-announcer");
  const introOverlay = document.querySelector("#intro-overlay");

  let modalReturnFocus = null;
  let animationFrame = null;

  function loadProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return;
      state.solved = Array.isArray(saved.solved)
        ? saved.solved.filter((id) => roomDefinitions.some((room) => room.id === id))
        : [];
      state.score = Number.isFinite(saved.score) ? saved.score : 0;
      state.catMet = Boolean(saved.catMet);
      state.catPetted = Boolean(saved.catPetted);
      state.catPets = Number.isFinite(saved.catPets) ? saved.catPets : 0;
    } catch (_) {}
  }

  function saveProgress() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        solved: state.solved,
        score: state.score,
        catMet: state.catMet,
        catPetted: state.catPetted,
        catPets: state.catPets
      }));
    } catch (_) {}
  }

  function getRank() {
    const count = state.solved.length;
    if (count >= 5) return "Security Architect";
    if (count >= 3) return "Senior Analyst";
    if (count === 2) return "SOC Analyst";
    return "Junior Analyst";
  }

  function announce(text) {
    announcer.textContent = "";
    window.setTimeout(() => {
      announcer.textContent = text;
    }, 20);
  }

  function updateHUD() {
    const count = state.solved.length;
    const threat = 100 - count * 20;
    scoreOutput.textContent = String(state.score);
    rankOutput.textContent = getRank();
    roomsOutput.textContent = `${count}/5`;
    threatValue.textContent = `${threat}%`;
    threatBar.style.width = `${threat}%`;
    threatBar.style.background = threat <= 20 ? "var(--color-accent)" : "#ef6a70";
    threatTrack.setAttribute("aria-valuenow", String(threat));
    catStatus.classList.toggle("is-active", state.catMet);
    catStatus.setAttribute("aria-label", state.catMet ? "Security cat met" : "Security cat not met");
  }

  function roomSolved(id) {
    return state.solved.includes(id);
  }

  function isWalkable(tileX, tileY) {
    if (tileX < 0 || tileY < 0 || tileX >= 24 || tileY >= 14) return false;
    if (tileX === cat.x && tileY === cat.y) return true;
    if (tileX === cat.x && tileY === cat.y) return true;

    for (const room of roomDefinitions) {
      const [x, y, width, height] = room.rect;
      if (tileX >= x && tileX < x + width && tileY >= y && tileY < y + height) return true;
    }

    if (tileY >= 5 && tileY <= 8) return true;
    if (tileX >= 11 && tileX <= 12 && tileY >= 5 && tileY <= 13) return true;
    if (tileY === 13 && tileX >= 10 && tileX <= 13) return true;
    return false;
  }

  function tileDistance(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function findDoorTarget() {
    let closest = null;
    let closestDistance = Infinity;
    for (const room of roomDefinitions) {
      const distance = tileDistance(state.player, { x: room.door[0], y: room.door[1] });
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = room;
      }
    }
    return closestDistance <= 1.25 ? closest : null;
  }

  function updateNearbyPrompt() {
    state.doorTarget = findDoorTarget();
    const catDistance = tileDistance(state.player, cat);
    state.catTarget = catDistance <= 1.35;

    if (state.catTarget) {
      catSpeech.hidden = false;
      doorPrompt.hidden = false;
      doorPrompt.textContent = "Press E or tap to pet the security cat";
    } else if (state.doorTarget) {
      catSpeech.hidden = true;
      doorPrompt.hidden = false;
      doorPrompt.textContent = roomSolved(state.doorTarget.id)
        ? `${state.doorTarget.name} secured`
        : `Press E to enter ${state.doorTarget.name}`;
    } else {
      catSpeech.hidden = true;
      doorPrompt.hidden = true;
    }

    if (catDistance <= 2 && !state.catMet) {
      state.catMet = true;
      updateHUD();
      saveProgress();
      announce("Security cat met.");
      catSpeech.hidden = false;
    }
  }

  function openModal(trigger) {
    modalReturnFocus = trigger || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (modalReturnFocus && typeof modalReturnFocus.focus === "function") modalReturnFocus.focus();
  }

  function trapFocus(event) {
    if (event.key !== "Tab") return;
    const focusable = Array.from(modal.querySelectorAll("button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])"));
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  modal.addEventListener("keydown", trapFocus);
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });

  function openRoom(room) {
    openModal(document.activeElement);
    if (roomSolved(room.id)) {
      modalContent.innerHTML = `
        <h2 class="modal-title">${room.name}</h2>
        <p class="modal-briefing">System secured. Resume data unlocked.</p>
      `;
      modalClose.focus();
      return;
    }

    const stage = window.GameStages[room.id];
    stage.start(modalContent, {
      solve: () => {
        if (!roomSolved(room.id)) {
          state.solved.push(room.id);
          state.score += 20;
          saveProgress();
          updateHUD();
          renderDossier();
          announce(`${room.dossier} unlocked. Score ${state.score}.`);
        }
        closeModal();
        if (state.solved.length === 5) showFinal();
      },
      wrong: (hintText) => {
        state.score = Math.max(0, state.score - 5);
        saveProgress();
        updateHUD();
        const hint = modalContent.querySelector("#log-hint, .hint-area");
        if (hint) hint.textContent = hintText || "Look for one source IP failing repeatedly in a short time.";
        announce(`Incorrect. 5 points deducted. Score ${state.score}.`);
      }
    });
  }

  function setupCatImage(container) {
    const image = container.querySelector(".cat-modal-photo img");
    if (!image) return;
    const fallback = container.querySelector(".cat-modal-photo .asset-fallback");
    if (fallback) fallback.hidden = true;
    image.style.display = "block";
    const showFallback = () => {
      image.style.display = "none";
      if (fallback) fallback.hidden = false;
    };
    const showImage = () => {
      image.style.display = "block";
      if (fallback) fallback.hidden = true;
    };
    image.addEventListener("error", showFallback);
    image.addEventListener("load", showImage);
    if (image.complete) {
      if (image.naturalWidth > 0) showImage();
      else showFallback();
    }
  }

  let catAudioContext = null;

  function playCatChirp() {
    if (catMuted) return;
    try {
      if (!catAudioContext) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        catAudioContext = new AudioContext();
      }
      if (catAudioContext.state === "suspended") catAudioContext.resume();
      const now = catAudioContext.currentTime;
      const oscillator = catAudioContext.createOscillator();
      const gain = catAudioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(500, now);
      oscillator.frequency.linearRampToValueAtTime(900, now + 0.125);
      oscillator.frequency.linearRampToValueAtTime(620, now + 0.25);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.018, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
      oscillator.connect(gain);
      gain.connect(catAudioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.27);
    } catch (_) {}
  }

  let catMuted = false;
  try {
    catMuted = localStorage.getItem("defend-the-network-cat-muted") === "true";
  } catch (_) {}

  function setupCatPetButton(container) {
    const petButton = container.querySelector("#pet-muiza");
    const petCount = container.querySelector("#pet-count");
    const muteButton = container.querySelector("#mute-cat");
    const photo = container.querySelector(".cat-modal-photo");

    const updateMute = () => {
      muteButton.setAttribute("aria-pressed", String(catMuted));
      muteButton.textContent = catMuted ? "Sound: off" : "Sound: on";
      try {
        localStorage.setItem("defend-the-network-cat-muted", String(catMuted));
      } catch (_) {}
    };

    updateMute();
    muteButton.addEventListener("click", () => {
      catMuted = !catMuted;
      updateMute();
    });

    petButton.addEventListener("click", () => {
      state.catPets += 1;
      petCount.textContent = `Pets: ${state.catPets}`;

      if (!state.catPetted) {
        state.catPetted = true;
        state.catMet = true;
        state.score += 10;
        saveProgress();
        updateHUD();
        announce("Security cat bonus earned. 10 points added.");
      } else {
        saveProgress();
      }

      playCatChirp();

      if (reducedMotion) {
        photo.classList.remove("is-flashing");
        void photo.offsetWidth;
        photo.classList.add("is-flashing");
      } else if (photo.animate) {
        photo.getAnimations().forEach((animation) => animation.cancel());
        photo.animate([
          { transform: "scale(1)", transformOrigin: "50% 100%", offset: 0 },
          { transform: "scaleX(1.12) scaleY(0.82)", transformOrigin: "50% 100%", offset: 0.36 },
          { transform: "scaleX(0.96) scaleY(1.06)", transformOrigin: "50% 100%", offset: 0.72 },
          { transform: "scale(1)", transformOrigin: "50% 100%", offset: 1 }
        ], {
          duration: 400,
          easing: "cubic-bezier(.2,.9,.3,1.2)"
        });

        const float = document.createElement("span");
        float.className = "pet-float";
        float.textContent = "♥";
        photo.appendChild(float);
        float.addEventListener("animationend", () => float.remove());
      }
    });
  }

  function openCat() {
    openModal(document.activeElement);
    modalContent.innerHTML = `
      <h2 class="modal-title">Congrats, you found my cat Muiza!!!</h2>
      <div class="cat-modal-photo">
        <img src="images/cat.jpeg" alt="My cat, the head of security" width="600" height="600">
        <div class="asset-fallback" hidden>Add photo: images/cat.jpeg</div>
      </div>
      <p class="cat-modal-caption">Muiza, head of security</p>
      <div class="pet-controls">
        <button id="pet-muiza" class="pet-button" type="button">Pet Muiza</button>
        <span id="pet-count" class="pet-count" aria-live="polite">Pets: ${state.catPets}</span>
        <button id="mute-cat" class="mute-button" type="button" aria-pressed="false">Sound: on</button>
      </div>
    `;
    setupCatImage(modalContent);
    setupCatPetButton(modalContent);
  }

  function interact() {
    if (state.catTarget) openCat();
    else if (state.doorTarget) openRoom(state.doorTarget);
  }

  const keys = {
    ArrowUp: "up", w: "up", W: "up",
    ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left",
    ArrowRight: "right", d: "right", D: "right"
  };

  window.addEventListener("keydown", (event) => {
    if (!modal.hidden || !resumeOverlay.hidden || !finalOverlay.hidden) return;
    if (keys[event.key]) {
      event.preventDefault();
      state.keys.add(keys[event.key]);
    }
    if (event.key === "e" || event.key === "E" || event.key === "Enter") {
      event.preventDefault();
      interact();
    }
  });

  window.addEventListener("keyup", (event) => {
    if (keys[event.key]) state.keys.delete(keys[event.key]);
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    const direction = button.dataset.direction;
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      state.keys.add(direction);
    });
    const stop = (event) => {
      event.preventDefault();
      state.keys.delete(direction);
    };
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointerleave", stop);
  });

  document.querySelector("#action-button").addEventListener("click", interact);

  function resumeSectionMarkup(title, data) {
    if (title === "Profile") return data.paragraphs.map((text) => `<p>${text}</p>`).join("");
    if (title === "Education") {
      return `<ol>${data.map((entry) => `<li><p>${entry.years}</p><h3>${entry.institution}</h3><p>${entry.program}</p></li>`).join("")}</ol>`;
    }
    if (title === "Skills") return data.map((group) => `<h3>${group.category}</h3><p>${group.tools.join(", ")}</p>`).join("");
    if (title === "Experience") return data.map((item) => `<article><h3>${item.title}</h3><p>${item.subtitle}</p><p>${item.description}</p></article>`).join("");
    return data.interests.map((item) => `<p><strong>${item.title}</strong><br>${item.text}</p>`).join("") + `<p>${data.goals}</p>`;
  }

  function renderDossier() {
    const sections = [
      ["Profile", "siem"], ["Education", "education"], ["Skills", "skills"],
      ["Experience", "experience"], ["Interests and goals", "interests"]
    ];
    const list = document.querySelector("#dossier-list");
    list.innerHTML = sections.map(([title, roomId]) => {
      const unlocked = roomSolved(roomId);
      return `
        <div class="dossier-item">
          <button type="button" ${unlocked ? "" : "disabled"} aria-expanded="false" data-dossier="${title}">
            ${unlocked ? title : "[ENCRYPTED]"}
          </button>
          ${unlocked ? '<div class="dossier-content" hidden></div>' : ""}
        </div>
      `;
    }).join("");

    list.querySelectorAll("[data-dossier]").forEach((button) => {
      if (button.disabled && window.PortfolioScramble) {
        button.dataset.text = "[ENCRYPTED]";
        window.PortfolioScramble(button);
      }
      button.addEventListener("click", () => {
        const item = button.closest(".dossier-item");
        const content = item.querySelector(".dossier-content");
        const isOpen = button.getAttribute("aria-expanded") === "true";
        button.setAttribute("aria-expanded", String(!isOpen));
        content.hidden = isOpen;
        if (!isOpen) {
          content.innerHTML = resumeSectionMarkup(button.dataset.dossier, window.ResumeData[button.dataset.dossier]);
          content.querySelectorAll("h2, h3, p, li").forEach((element) => {
            if (window.PortfolioScramble) {
              element.dataset.text = element.textContent;
              window.PortfolioScramble(element);
            }
          });
        }
      });
    });
  }

  function setupFinalCatImage() {
    const image = finalOverlay.querySelector(".cat-photo-wrap img");
    const fallback = finalOverlay.querySelector(".cat-photo-wrap .asset-fallback");
    if (fallback) fallback.hidden = true;
    const showImage = () => {
      image.style.display = "block";
      fallback.hidden = true;
    };
    const showFallback = () => {
      image.style.display = "none";
      fallback.hidden = false;
    };
    image.addEventListener("load", showImage);
    image.addEventListener("error", showFallback);
    if (image.complete && image.naturalWidth === 0) showFallback();
    else if (image.complete) showImage();
  }

  function openFullResume() {
    introOverlay.hidden = true;
    finalOverlay.hidden = true;
    resumeOverlay.hidden = false;
    resumeContent.innerHTML = Object.keys(window.ResumeData).map((title) => `
      <section class="resume-section">
        <h2>${title}</h2>
        ${resumeSectionMarkup(title, window.ResumeData[title])}
      </section>
    `).join("");
    document.querySelector("#resume-close").focus();
  }

  document.querySelector("#skip-resume").addEventListener("click", openFullResume);
  document.querySelector("#intro-skip").addEventListener("click", openFullResume);
  document.querySelector("#resume-close").addEventListener("click", () => {
    resumeOverlay.hidden = true;
  });
  document.querySelector("#resume-meet-cat").addEventListener("click", openCat);
  document.querySelector("#final-resume").addEventListener("click", openFullResume);

  function showFinal() {
    state.running = false;
    document.querySelector("#final-score").textContent = String(state.score);
    document.querySelector("#final-rank").textContent = getRank();
    finalOverlay.hidden = false;
    setupFinalCatImage();
    document.querySelector("#final-resume").focus();
  }

  document.querySelector("#play-again").addEventListener("click", () => {
    state.solved = [];
    state.score = 0;
    state.player.x = 12;
    state.player.y = 13;
    saveProgress();
    finalOverlay.hidden = true;
    updateHUD();
    renderDossier();
    state.running = true;
  });

  document.querySelector("#reset-progress").addEventListener("click", () => {
    state.solved = [];
    state.score = 0;
    state.catMet = false;
    state.catPetted = false;
    state.catPets = 0;
    state.player.x = 12;
    state.player.y = 13;
    saveProgress();
    updateHUD();
    renderDossier();
    announce("Progress reset.");
  });

  document.querySelector("#start-game").addEventListener("click", () => {
    introOverlay.hidden = true;
    state.running = true;
    state.lastFrame = performance.now();
    canvas.focus();
    animationFrame = requestAnimationFrame(loop);
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = null;
    } else if (state.running && animationFrame === null) {
      state.lastFrame = performance.now();
      animationFrame = requestAnimationFrame(loop);
    }
  });

  function movePlayer(delta) {
    let dx = 0;
    let dy = 0;
    if (state.keys.has("up")) dy -= 1;
    if (state.keys.has("down")) dy += 1;
    if (state.keys.has("left")) dx -= 1;
    if (state.keys.has("right")) dx += 1;
    if (!dx && !dy) return;
    const length = Math.hypot(dx, dy);
    dx /= length;
    dy /= length;
    const speed = 4.2 * delta;
    const nextX = state.player.x + dx * speed;
    const nextY = state.player.y + dy * speed;
    if (isWalkable(Math.floor(nextX + 0.5), Math.floor(state.player.y + 0.5))) state.player.x = nextX;
    if (isWalkable(Math.floor(state.player.x + 0.5), Math.floor(nextY + 0.5))) state.player.y = nextY;
  }

  function drawMap(time) {
    const tile = 40;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#090d10";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(61,232,178,0.045)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= 24; x += 1) {
      ctx.beginPath();
      ctx.moveTo(x * tile + 0.5, 0);
      ctx.lineTo(x * tile + 0.5, 560);
      ctx.stroke();
    }
    for (let y = 0; y <= 14; y += 1) {
      ctx.beginPath();
      ctx.moveTo(0, y * tile + 0.5);
      ctx.lineTo(960, y * tile + 0.5);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(17,24,32,0.82)";
    ctx.fillRect(0, 5 * tile, 24 * tile, 4 * tile);
    ctx.fillRect(11 * tile, 5 * tile, 2 * tile, 9 * tile);

    ctx.strokeStyle = "#26343a";
    ctx.lineWidth = 2;
    ctx.strokeRect(tile, tile, 7 * tile, 4 * tile);
    ctx.strokeRect(16 * tile, tile, 7 * tile, 4 * tile);
    ctx.strokeRect(9 * tile, tile, 6 * tile, 4 * tile);
    ctx.strokeRect(tile, 9 * tile, 7 * tile, 4 * tile);
    ctx.strokeRect(16 * tile, 9 * tile, 7 * tile, 4 * tile);

    roomDefinitions.forEach((room) => {
      const [x, y, width, height] = room.rect;
      const secured = roomSolved(room.id);
      const pulse = reducedMotion ? 1 : 0.7 + Math.sin(time / 260 + x) * 0.3;
      ctx.save();
      ctx.shadowBlur = secured ? 12 : (reducedMotion ? 0 : 16 * pulse);
      ctx.shadowColor = secured ? "#3de8b2" : "#ef6a70";
      ctx.fillStyle = secured ? "rgba(61,232,178,0.10)" : `rgba(239,106,112,${0.08 * pulse})`;
      ctx.fillRect(x * tile + 4, y * tile + 4, width * tile - 8, height * tile - 8);
      ctx.restore();

      ctx.fillStyle = secured ? "#3de8b2" : "#ef9a9f";
      ctx.font = "12px Consolas, monospace";
      ctx.textAlign = "left";
      ctx.fillText(room.name.toUpperCase(), (x + 0.35) * tile, (y + 0.55) * tile);

      const [doorX, doorY] = room.door;
      ctx.fillStyle = secured ? "#3de8b2" : "#ef6a70";
      ctx.fillRect(doorX * tile + 12, doorY * tile + 12, 16, 16);
    });

    ctx.strokeStyle = "rgba(61,232,178,0.38)";
    ctx.setLineDash([6, 7]);
    ctx.beginPath();
    ctx.moveTo(4.5 * tile, 5.5 * tile);
    ctx.lineTo(12 * tile, 7.5 * tile);
    ctx.lineTo(19.5 * tile, 5.5 * tile);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(12 * tile, 7.5 * tile);
    ctx.lineTo(4.5 * tile, 8.5 * tile);
    ctx.moveTo(12 * tile, 7.5 * tile);
    ctx.lineTo(19.5 * tile, 8.5 * tile);
    ctx.stroke();
    ctx.setLineDash([]);

    if (!reducedMotion) {
      const packet = (time / 30) % 24;
      ctx.fillStyle = "#3de8b2";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#3de8b2";
      ctx.fillRect((packet * 40) % 960, 300 + Math.sin(packet / 3) * 8, 5, 5);
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = "#d7e2e7";
    ctx.font = "10px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.fillText("ENTRANCE", 12 * tile, 13.65 * tile);

    drawCat(time);
    drawPlayer();
  }

  function drawCat(time) {
    const tile = 40;
    const x = cat.x * tile + 20;
    const y = cat.y * tile + 20;
    ctx.save();
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#3de8b2";
    ctx.fillStyle = "#3de8b2";
    ctx.beginPath();
    ctx.arc(x, y - 8, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 14);
    ctx.lineTo(x - 4, y - 22);
    ctx.lineTo(x - 1, y - 14);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 14);
    ctx.lineTo(x + 4, y - 22);
    ctx.lineTo(x + 1, y - 14);
    ctx.fill();
    ctx.fillRect(x - 7, y, 14, 12);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 7, y + 8);
    const tailOffset = reducedMotion ? 0 : Math.sin(time / 240) * 5;
    ctx.quadraticCurveTo(x + 18, y + 2 + tailOffset, x + 12, y - 8);
    ctx.stroke();
    ctx.restore();

    if (tileDistance(state.player, cat) <= 6) {
      const pawY = y - 38;
      const pulse = reducedMotion ? 1 : 0.85 + Math.sin(time / 220) * 0.15;
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#3de8b2";
      ctx.shadowBlur = reducedMotion ? 0 : 10;
      ctx.shadowColor = "#3de8b2";
      ctx.beginPath();
      ctx.arc(x - 3, pawY + 3, 4, 0, Math.PI * 2);
      ctx.arc(x + 3, pawY + 3, 4, 0, Math.PI * 2);
      ctx.arc(x, pawY - 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPlayer() {
    const tile = 40;
    const x = state.player.x * tile + 20;
    const y = state.player.y * tile + 20;
    ctx.save();
    ctx.shadowBlur = 14;
    ctx.shadowColor = "#3de8b2";
    ctx.fillStyle = "#3de8b2";
    ctx.beginPath();
    ctx.moveTo(x, y - 12);
    ctx.lineTo(x + 10, y - 4);
    ctx.lineTo(x + 7, y + 12);
    ctx.lineTo(x - 7, y + 12);
    ctx.lineTo(x - 10, y - 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#09100d";
    ctx.beginPath();
    ctx.arc(x, y - 5, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function loop(time) {
    if (document.hidden || !state.running) {
      animationFrame = null;
      return;
    }
    const delta = Math.min((time - state.lastFrame) / 1000, 0.05);
    state.lastFrame = time;
    movePlayer(delta);
    updateNearbyPrompt();
    drawMap(time);
    animationFrame = requestAnimationFrame(loop);
  }

  loadProgress();
  updateHUD();
  renderDossier();
  canvas.tabIndex = 0;
  drawMap(performance.now());
  canvas.addEventListener("click", () => canvas.focus());
});
