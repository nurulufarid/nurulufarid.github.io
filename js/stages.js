window.GameStages = {
  siem: {
    title: "SIEM Console",
    briefing: "Review the log stream and identify the account attack.",
    start(container, api) {
      container.innerHTML = `
        <h2 class="modal-title">Log triage</h2>
        <p class="modal-briefing">Review the log stream and identify the brute-force attack.</p>
        <div class="log-table-wrap">
          <table class="log-table">
            <thead><tr><th>Time</th><th>Source IP</th><th>User</th><th>Event</th></tr></thead>
            <tbody>
              <tr><td>10:08:04</td><td>198.51.100.12</td><td>svc_backup</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">Backup completed</button></td></tr>
              <tr><td>10:11:02</td><td>203.0.113.42</td><td>admin</td><td><button type="button" class="log-row-button" data-attack="true" aria-pressed="false">Failed login</button></td></tr>
              <tr><td>10:11:08</td><td>198.51.100.18</td><td>analyst</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">Session opened</button></td></tr>
              <tr><td>10:11:14</td><td>203.0.113.42</td><td>admin</td><td><button type="button" class="log-row-button" data-attack="true" aria-pressed="false">Failed login</button></td></tr>
              <tr><td>10:11:20</td><td>198.51.100.24</td><td>audit</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">Report downloaded</button></td></tr>
              <tr><td>10:11:26</td><td>203.0.113.42</td><td>admin</td><td><button type="button" class="log-row-button" data-attack="true" aria-pressed="false">Failed login</button></td></tr>
              <tr><td>10:11:31</td><td>198.51.100.31</td><td>helpdesk</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">Ticket updated</button></td></tr>
              <tr><td>10:11:38</td><td>203.0.113.42</td><td>admin</td><td><button type="button" class="log-row-button" data-attack="true" aria-pressed="false">Failed login</button></td></tr>
              <tr><td>10:11:44</td><td>198.51.100.40</td><td>finance</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">File accessed</button></td></tr>
              <tr><td>10:11:52</td><td>198.51.100.47</td><td>guest</td><td><button type="button" class="log-row-button" data-attack="false" aria-pressed="false">Guest access ended</button></td></tr>
            </tbody>
          </table>
        </div>
        <p id="log-hint" class="hint-area" aria-live="polite"></p>
        <div class="puzzle-actions">
          <button id="submit-findings" class="button" type="button">Submit findings</button>
        </div>
      `;
      addDevSkip(container, api);

      const rows = Array.from(container.querySelectorAll(".log-row-button"));
      rows.forEach((button) => {
        button.addEventListener("click", () => {
          const pressed = button.getAttribute("aria-pressed") === "true";
          button.setAttribute("aria-pressed", String(!pressed));
          button.closest("tr").classList.toggle("is-selected", !pressed);
        });
      });

      container.querySelector("#submit-findings").addEventListener("click", () => {
        const selected = rows.filter((button) => button.getAttribute("aria-pressed") === "true");
        const correct = selected.length === 4 && selected.every((button) => button.dataset.attack === "true");
        if (correct) api.solve();
        else api.wrong("Look for one source IP failing repeatedly in a short time.");
      });
    }
  },

  education: {
    title: "Mail Gateway",
    briefing: "A suspicious email reached the mail gateway. Flag every red flag, then submit.",
    start(container, api) {
      const PHISHING_EMAIL = {
        title: "Phishing email",
        briefing: "A suspicious email reached the mail gateway. Flag every red flag, then submit.",
        sender: "IT Support <support@secure-paypa1.example>",
        subject: "URGENT: verify your account within 24 hours",
        greeting: "Dear customer,",
        linkText: "https://portal.company.example/login",
        linkTarget: "http://login.secure-paypa1.example/verify",
        attachment: "invoice_2026.pdf.exe",
        date: "Sent: Mon 09:12",
        footer: "This message was sent to you because you have an account.",
        signature: "IT Department",
        redFlags: ["sender", "subject", "greeting", "link", "attachment"],
        analystNote: "Phishing is usually spotted through small details: the sender domain, the real link target and the attachment type."
      };

      container.innerHTML = `
        <h2 class="modal-title">Phishing email</h2>
        <p class="modal-briefing">${PHISHING_EMAIL.briefing}</p>
        <div class="email-puzzle">
          <button type="button" class="email-toggle" data-id="sender" aria-pressed="false"><span>Sender:</span> ${PHISHING_EMAIL.sender}</button>
          <button type="button" class="email-toggle" data-id="subject" aria-pressed="false"><span>Subject:</span> ${PHISHING_EMAIL.subject}</button>
          <button type="button" class="email-toggle" data-id="greeting" aria-pressed="false"><span>Greeting:</span> ${PHISHING_EMAIL.greeting}</button>
          <button type="button" class="email-toggle" data-id="link" aria-pressed="false">
            <span>Link:</span> ${PHISHING_EMAIL.linkText}
            <small>Link target: ${PHISHING_EMAIL.linkTarget}</small>
          </button>
          <button type="button" class="email-toggle" data-id="attachment" aria-pressed="false"><span>Attachment:</span> ${PHISHING_EMAIL.attachment}</button>
          <button type="button" class="email-toggle" data-id="date" aria-pressed="false"><span>${PHISHING_EMAIL.date}</span></button>
          <button type="button" class="email-toggle" data-id="footer" aria-pressed="false"><span>Footer:</span> ${PHISHING_EMAIL.footer}</button>
          <button type="button" class="email-toggle" data-id="signature" aria-pressed="false"><span>Signature:</span> ${PHISHING_EMAIL.signature}</button>
        </div>
        <p class="hint-area" aria-live="polite"></p>
        <p class="analyst-note" aria-live="polite" hidden></p>
        <div class="puzzle-actions">
          <button class="button submit-puzzle" type="button">Submit</button>
        </div>
      `;
      addDevSkip(container, api);

      container.querySelectorAll(".email-toggle").forEach((button) => {
        button.addEventListener("click", () => {
          const pressed = button.getAttribute("aria-pressed") === "true";
          button.setAttribute("aria-pressed", String(!pressed));
        });
      });

      container.querySelector(".submit-puzzle").addEventListener("click", () => {
        const selected = Array.from(container.querySelectorAll(".email-toggle[aria-pressed=\"true\"]"))
          .map((button) => button.dataset.id);
        const correct = selected.length === PHISHING_EMAIL.redFlags.length &&
          PHISHING_EMAIL.redFlags.every((id) => selected.includes(id));
        if (correct) {
          showAnalystNote(container, PHISHING_EMAIL.analystNote, api);
        } else {
          const harmlessSelected = ["date", "footer", "signature"].some((id) => selected.includes(id));
          const missing = PHISHING_EMAIL.redFlags.some((id) => !selected.includes(id));
          if (missing && !harmlessSelected) {
            api.wrong("You missed some red flags. Check the sender, the link target and the attachment.");
          } else if (harmlessSelected) {
            api.wrong("One of your picks is normal email content.");
          } else {
            api.wrong("You missed some red flags. Check the sender, the link target and the attachment.");
          }
        }
      });
    }
  },

  skills: {
    title: "Firewall",
    briefing: "Set each rule to Allow or Deny so the attacker is blocked and the business keeps running.",
    start(container, api) {
      const FIREWALL_RULES = {
        title: "Firewall rules",
        briefing: "Set each rule to Allow or Deny so the attacker is blocked and the business keeps running.",
        rules: [
          { id: "https", source: "Internet", destination: "Web server", port: "443 (HTTPS)", answer: "Allow" },
          { id: "database", source: "Internet", destination: "Database server", port: "3306", answer: "Deny" },
          { id: "dns", source: "Internal network", destination: "DNS server", port: "53", answer: "Allow" },
          { id: "attacker", source: "203.0.113.50 (known attacker)", destination: "Any", port: "Any", answer: "Deny" },
          { id: "rdp", source: "Internet", destination: "Domain controller", port: "3389 (RDP)", answer: "Deny" },
          { id: "mail", source: "Internal network", destination: "Mail server", port: "587", answer: "Allow" }
        ],
        analystNote: "A good firewall policy allows only what the business needs and blocks the rest."
      };

      container.innerHTML = `
        <h2 class="modal-title">Firewall rules</h2>
        <p class="modal-briefing">${FIREWALL_RULES.briefing}</p>
        <div class="puzzle-table-wrap">
          <table class="puzzle-table">
            <thead><tr><th>Source</th><th>Destination</th><th>Port</th><th>Action</th></tr></thead>
            <tbody>
              ${FIREWALL_RULES.rules.map((rule) => `
                <tr>
                  <td>${rule.source}</td>
                  <td>${rule.destination}</td>
                  <td>${rule.port}</td>
                  <td>
                    <button type="button" class="rule-toggle" data-rule="${rule.id}" data-action="Deny" aria-pressed="false" aria-label="${rule.source} to ${rule.destination}: Deny">
                      Deny
                    </button>
                  </td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        <p class="hint-area" aria-live="polite"></p>
        <p class="analyst-note" aria-live="polite" hidden></p>
        <div class="puzzle-actions">
          <button class="button submit-puzzle" type="button">Apply rules</button>
        </div>
      `;
      addDevSkip(container, api);

      container.querySelectorAll(".rule-toggle").forEach((button) => {
        button.addEventListener("click", () => {
          const next = button.dataset.action === "Deny" ? "Allow" : "Deny";
          button.dataset.action = next;
          button.textContent = next;
          button.setAttribute("aria-pressed", String(next === "Allow"));
          button.setAttribute("aria-label", `${button.closest("tr").querySelector("td").textContent} rule: ${next}`);
        });
      });

      container.querySelector(".submit-puzzle").addEventListener("click", () => {
        const wrongCount = FIREWALL_RULES.rules.reduce((count, rule) => {
          const button = container.querySelector(`[data-rule="${rule.id}"]`);
          return count + (button.dataset.action === rule.answer ? 0 : 1);
        }, 0);
        if (wrongCount === 0) {
          showAnalystNote(container, FIREWALL_RULES.analystNote, api);
        } else {
          api.wrong(`${wrongCount} rule${wrongCount === 1 ? " is" : "s are"} wrong. Public users should only reach public services. Internal services need internal access.`);
        }
      });
    }
  },

  experience: {
    title: "Domain Controller",
    briefing: "An attacker is guessing passwords. Harden the domain policy (GPO) to stop it.",
    start(container, api) {
      const PASSWORD_POLICY = {
        title: "Password policy",
        briefing: "An attacker is guessing passwords. Harden the domain policy (GPO) to stop it.",
        settings: [
          { id: "length", name: "Minimum password length", options: ["6", "8", "14", "20"], answer: "14" },
          { id: "complexity", name: "Password complexity requirements", options: ["Disabled", "Enabled"], answer: "Enabled" },
          { id: "lockout", name: "Account lockout threshold", options: ["Never", "5 failed attempts", "50 failed attempts"], answer: "5 failed attempts" },
          { id: "history", name: "Enforce password history", options: ["Remember 1 password", "Remember 5 passwords", "Remember 24 passwords"], answer: "Remember 24 passwords" },
          { id: "age", name: "Maximum password age", options: ["Never expires", "60 days", "365 days"], answer: "60 days" }
        ],
        analystNote: "Lockout limits guessing attempts, and length and complexity make each guess harder."
      };

      container.innerHTML = `
        <h2 class="modal-title">Password policy</h2>
        <p class="modal-briefing">${PASSWORD_POLICY.briefing}</p>
        <div class="policy-grid">
          ${PASSWORD_POLICY.settings.map((setting) => `
            <label for="policy-${setting.id}">
              <span>${setting.name}</span>
              <select id="policy-${setting.id}" data-setting="${setting.id}">
                ${setting.options.map((option) => `<option>${option}</option>`).join("")}
              </select>
            </label>
          `).join("")}
        </div>
        <p class="hint-area" aria-live="polite"></p>
        <p class="analyst-note" aria-live="polite" hidden></p>
        <div class="puzzle-actions">
          <button class="button submit-puzzle" type="button">Apply policy</button>
        </div>
      `;
      addDevSkip(container, api);

      container.querySelector(".submit-puzzle").addEventListener("click", () => {
        const wrongNames = PASSWORD_POLICY.settings.filter((setting) => {
          const select = container.querySelector(`#policy-${setting.id}`);
          return select.value !== setting.answer;
        }).map((setting) => setting.name);
        if (wrongNames.length === 0) {
          showAnalystNote(container, PASSWORD_POLICY.analystNote, api);
        } else {
          api.wrong(`Wrong setting${wrongNames.length === 1 ? "" : "s"}: ${wrongNames.join(", ")}. Think about how long it takes to guess a password and how many guesses an attacker gets.`);
        }
      });
    }
  },

  interests: {
    title: "Threat Board",
    briefing: "Reconstruct the attack. Put the steps in the order an attacker performs them (MITRE ATT&CK tactics).",
    start(container, api) {
      const ATTACK_CHAIN = {
        title: "Attack chain",
        briefing: "Reconstruct the attack. Put the steps in the order an attacker performs them (MITRE ATT&CK tactics).",
        steps: [
          { id: "initial", name: "Initial Access", example: "A phishing email delivers the first foothold." },
          { id: "execution", name: "Execution", example: "A malicious script runs on the workstation." },
          { id: "persistence", name: "Persistence", example: "A scheduled task keeps the access after reboot." },
          { id: "lateral", name: "Lateral Movement", example: "Stolen credentials are used to reach another server." },
          { id: "exfiltration", name: "Exfiltration", example: "Data is uploaded to an external server." }
        ],
        analystNote: "Knowing the order of an attack helps defenders place detections at every stage."
      };

      let cards = shuffleCards(ATTACK_CHAIN.steps);
      container.innerHTML = `
        <h2 class="modal-title">Attack chain</h2>
        <p class="modal-briefing">${ATTACK_CHAIN.briefing}</p>
        <div class="attack-chain" aria-label="Attack chain cards"></div>
        <p class="hint-area" aria-live="polite"></p>
        <p class="analyst-note" aria-live="polite" hidden></p>
        <div class="puzzle-actions">
          <button class="button submit-puzzle" type="button">Check order</button>
        </div>
      `;
      addDevSkip(container, api);

      const chain = container.querySelector(".attack-chain");

      function renderCards() {
        chain.innerHTML = cards.map((card, index) => `
          <div class="attack-card" data-id="${card.id}">
            <div>
              <strong>${card.name}</strong>
              <p>${card.example}</p>
            </div>
            <div class="move-buttons">
              <button type="button" data-move="up" aria-label="Move ${card.name} up" ${index === 0 ? "disabled" : ""}>&#9650;</button>
              <button type="button" data-move="down" aria-label="Move ${card.name} down" ${index === cards.length - 1 ? "disabled" : ""}>&#9660;</button>
            </div>
          </div>
        `).join("");

        chain.querySelectorAll("[data-move]").forEach((button) => {
          button.addEventListener("click", () => {
            const cardElement = button.closest(".attack-card");
            const index = cards.findIndex((card) => card.id === cardElement.dataset.id);
            const newIndex = button.dataset.move === "up" ? index - 1 : index + 1;
            if (newIndex < 0 || newIndex >= cards.length) return;
            const [moved] = cards.splice(index, 1);
            cards.splice(newIndex, 0, moved);
            renderCards();
            chain.querySelector(`[data-id="${moved.id}"] [data-move="${button.dataset.move}"]`)?.focus();
          });
        });
      }

      renderCards();

      container.querySelector(".submit-puzzle").addEventListener("click", () => {
        const correct = cards.every((card, index) => card.id === ATTACK_CHAIN.steps[index].id);
        if (correct) {
          showAnalystNote(container, ATTACK_CHAIN.analystNote, api);
        } else {
          const rightCount = cards.reduce((count, card, index) =>
            count + (card.id === ATTACK_CHAIN.steps[index].id ? 1 : 0), 0);
          api.wrong(`${rightCount} card${rightCount === 1 ? " is" : "s are"} in the right position. Think of the attacker's journey from entering the network to leaving with data.`);
        }
      });
    }
  }
};

function addDevSkip(container, api) {
  const params = new URLSearchParams(window.location.search);
  if (params.get("dev") !== "1") return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "button button-secondary dev-skip";
  button.textContent = "DEV: skip puzzle";
  button.addEventListener("click", api.solve);
  container.appendChild(button);
}

function showAnalystNote(container, text, api) {
  const note = container.querySelector(".analyst-note");
  if (note) {
    note.hidden = false;
    note.textContent = `Analyst note: ${text}`;
  }
  container.querySelectorAll("button, select").forEach((control) => {
    control.disabled = true;
  });
  window.setTimeout(api.solve, 2000);
}

function shuffleCards(cards) {
  let shuffled;
  do {
    shuffled = cards.slice();
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const otherIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]];
    }
  } while (shuffled.every((card, index) => card.id === cards[index].id));
  return shuffled;
}
