document.addEventListener("DOMContentLoaded", () => {
  const target = document.querySelector("#game-target");
  const scoreOutput = document.querySelector("#score");
  const timeOutput = document.querySelector("#time");
  const message = document.querySelector("#game-message");

  if (!target || !scoreOutput || !timeOutput || !message) {
    return;
  }

  let score = 0;
  let timeLeft = 30;
  let timerId = null;
  let playing = false;
  const colors = ["#d85d3f", "#277da1", "#43aa8b", "#577590", "#f9844a"];

  function moveTarget() {
    const panel = target.parentElement;
    const maxX = Math.max(0, panel.clientWidth - target.offsetWidth - 48);
    const maxY = Math.max(0, panel.clientHeight - target.offsetHeight - 48);
    const x = Math.floor(Math.random() * maxX);
    const y = Math.floor(Math.random() * maxY);

    target.style.position = "relative";
    target.style.left = `${x - maxX / 2}px`;
    target.style.top = `${y - maxY / 2}px`;
  }

  function endGame() {
    playing = false;
    window.clearInterval(timerId);
    timerId = null;
    target.textContent = "Again";
    target.style.position = "static";
    message.textContent = `Finished - final score: ${score}.`;
  }

  function startGame() {
    score = 0;
    timeLeft = 30;
    playing = true;
    scoreOutput.textContent = String(score);
    timeOutput.textContent = String(timeLeft);
    message.textContent = "Catch the circle.";
    target.textContent = "Catch";
    moveTarget();

    timerId = window.setInterval(() => {
      timeLeft -= 1;
      timeOutput.textContent = String(timeLeft);
      if (timeLeft <= 0) {
        endGame();
      }
    }, 1000);
  }

  target.addEventListener("click", () => {
    if (!playing) {
      startGame();
      return;
    }

    score += 1;
    scoreOutput.textContent = String(score);
    target.style.background = colors[Math.floor(Math.random() * colors.length)];
    moveTarget();
  });
});
