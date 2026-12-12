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
              <tr data-attack="false" tabindex="0"><td>10:08:04</td><td>198.51.100.12</td><td>svc_backup</td><td>Backup completed</td></tr>
              <tr data-attack="true" tabindex="0"><td>10:11:02</td><td>203.0.113.42</td><td>admin</td><td>Failed login</td></tr>
              <tr data-attack="false" tabindex="0"><td>10:11:08</td><td>198.51.100.18</td><td>analyst</td><td>Session opened</td></tr>
              <tr data-attack="true" tabindex="0"><td>10:11:14</td><td>203.0.113.42</td><td>admin</td><td>Failed login</td></tr>
              <tr data-attack="false" tabindex="0"><td>10:11:20</td><td>198.51.100.24</td><td>audit</td><td>Report downloaded</td></tr>
              <tr data-attack="true" tabindex="0"><td>10:11:26</td><td>203.0.113.42</td><td>admin</td><td>Failed login</td></tr>
              <tr data-attack="false" tabindex="0"><td>10:11:31</td><td>198.51.100.31</td><td>helpdesk</td><td>Ticket updated</td></tr>
              <tr data-attack="true" tabindex="0"><td>10:11:38</td><td>203.0.113.42</td><td>admin</td><td>Failed login</td></tr>
              <tr data-attack="false" tabindex="0"><td>10:11:44</td><td>198.51.100.40</td><td>finance</td><td>File accessed</td></tr>
              <tr data-attack="false" tabindex="0"><td>10:11:52</td><td>198.51.100.47</td><td>guest</td><td>Guest access ended</td></tr>
            </tbody>
          </table>
        </div>
        <p id="log-hint" class="hint-area" aria-live="polite"></p>
        <div class="puzzle-actions">
          <button id="submit-findings" class="button" type="button">Submit findings</button>
        </div>
      `;

      const rows = Array.from(container.querySelectorAll(".log-table tbody tr"));
      const toggleRow = (row) => row.classList.toggle("is-selected");

      rows.forEach((row) => {
        row.addEventListener("click", () => toggleRow(row));
        row.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleRow(row);
          }
        });
      });

      container.querySelector("#submit-findings").addEventListener("click", () => {
        const selected = rows.filter((row) => row.classList.contains("is-selected"));
        const correct = selected.length === 4 && selected.every((row) => row.dataset.attack === "true");
        if (correct) {
          api.solve();
        } else {
          api.wrong("Look for one source IP failing repeatedly in a short time.");
        }
      });
    }
  },
  education: {
    title: "Mail Gateway",
    briefing: "Puzzle coming soon",
    start(container, api) {
      container.innerHTML = `
        <h2 class="modal-title">Mail Gateway</h2>
        <p class="modal-briefing">Puzzle coming soon</p>
        <button class="button stub-dev" type="button">DEV: mark as solved</button>
      `;
      container.querySelector(".stub-dev").addEventListener("click", api.solve);
    }
  },
  skills: {
    title: "Firewall",
    briefing: "Puzzle coming soon",
    start(container, api) {
      container.innerHTML = `
        <h2 class="modal-title">Firewall</h2>
        <p class="modal-briefing">Puzzle coming soon</p>
        <button class="button stub-dev" type="button">DEV: mark as solved</button>
      `;
      container.querySelector(".stub-dev").addEventListener("click", api.solve);
    }
  },
  experience: {
    title: "Domain Controller",
    briefing: "Puzzle coming soon",
    start(container, api) {
      container.innerHTML = `
        <h2 class="modal-title">Domain Controller</h2>
        <p class="modal-briefing">Puzzle coming soon</p>
        <button class="button stub-dev" type="button">DEV: mark as solved</button>
      `;
      container.querySelector(".stub-dev").addEventListener("click", api.solve);
    }
  },
  interests: {
    title: "Threat Board",
    briefing: "Puzzle coming soon",
    start(container, api) {
      container.innerHTML = `
        <h2 class="modal-title">Threat Board</h2>
        <p class="modal-briefing">Puzzle coming soon</p>
        <button class="button stub-dev" type="button">DEV: mark as solved</button>
      `;
      container.querySelector(".stub-dev").addEventListener("click", api.solve);
    }
  }
};
