/* Wheel of Money — one wheel, 3 tries per round; the highest result is the final prize, then reset. Vanilla JS. */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
   * PRIZE CHANCES (per spin):
   *   PHP 500 = exactly 1%
   *   The other 99% is totally random: PHP 300, 100, 50 and 20 are
   *   equally likely (24.75% each).
   * Each spin is independent. Across 3 tries the chance of landing on
   * PHP 500 at least once is 1 - 0.99^3, about 2.97%.
   * ------------------------------------------------------------------ */
  const JACKPOT = 500;
  const JACKPOT_CHANCE = 0.01;
  const OTHER_PRIZES = [300, 100, 50, 20];
  const MAX_TRIES = 3;

  function rollPrize() {
    if (Math.random() < JACKPOT_CHANCE) return JACKPOT;
    return OTHER_PRIZES[Math.floor(Math.random() * OTHER_PRIZES.length)];
  }

  /* 8 equal slices. Size is visual only; the prize is rolled first,
     then the wheel is aimed at a random slice showing that prize. */
  const SLICES = [
    { prize: 500, color: "#7b2cbf" },
    { prize: 20,  color: "#2a9d8f" },
    { prize: 300, color: "#3a86ff" },
    { prize: 50,  color: "#e8452c" },
    { prize: 100, color: "#f08a00" },
    { prize: 20,  color: "#2b9348" },
    { prize: 300, color: "#d6336c" },
    { prize: 50,  color: "#5c6b73" }
  ];
  const STEP = 360 / SLICES.length;

  const peso = n => "₱" + n.toLocaleString("en-PH");

  const wheel = document.getElementById("wheel");
  const spinBtn = document.getElementById("spinBtn");
  const resetBtn = document.getElementById("resetBtn");
  const message = document.getElementById("message");
  const triesEl = document.getElementById("tries");
  const statSpins = document.getElementById("statSpins");
  const statBest = document.getElementById("statBest");
  const statLatest = document.getElementById("statLatest");

  let rotation = 0, spinning = false;
  let results = []; // prizes won in the current round

  // Build wheel slices once.
  wheel.style.background = "conic-gradient(" + SLICES.map((s, i) =>
    s.color + " " + i * STEP + "deg " + (i + 1) * STEP + "deg").join(",") + ")";
  SLICES.forEach((s, i) => {
    const el = document.createElement("div");
    el.className = "slice";
    el.style.transform = "rotate(" + (i * STEP + STEP / 2) + "deg)";
    el.innerHTML = "<span>" + peso(s.prize) + "</span>";
    wheel.appendChild(el);
  });

  const best = () => (results.length ? Math.max.apply(null, results) : 0);

  function render() {
    const over = results.length >= MAX_TRIES;
    const bestIdx = results.indexOf(best());
    statSpins.textContent = results.length + " / " + MAX_TRIES;
    statLatest.textContent = results.length ? peso(results[results.length - 1]) : "—";
    statBest.textContent = results.length ? peso(best()) : "—";

    triesEl.innerHTML = "";
    for (let i = 0; i < MAX_TRIES; i++) {
      const done = i < results.length;
      const div = document.createElement("div");
      div.className = "try" + (done ? " done" : "") + (over && i === bestIdx ? " win" : "");
      div.innerHTML = '<span class="label">Try ' + (i + 1) + "</span><strong>" +
        (done ? peso(results[i]) : "—") + "</strong>";
      triesEl.appendChild(div);
    }
  }

  function spin() {
    if (spinning || results.length >= MAX_TRIES) return;
    spinning = true;
    spinBtn.disabled = true;
    message.className = "message";
    message.textContent = "Spinning…";

    const prize = rollPrize();
    const options = [];
    SLICES.forEach((s, i) => { if (s.prize === prize) options.push(i); });
    const idx = options[Math.floor(Math.random() * options.length)];

    // Aim the chosen slice at the pointer (top) with a small offset inside the slice.
    const jitter = (Math.random() - 0.5) * STEP * 0.7;
    const target = 360 - (idx * STEP + STEP / 2) + jitter;
    const current = ((rotation % 360) + 360) % 360;
    const delta = ((target - current) % 360 + 360) % 360 + 360 * (5 + Math.floor(Math.random() * 3));
    rotation += delta;
    wheel.style.transform = "rotate(" + rotation + "deg)";

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      wheel.removeEventListener("transitionend", onEnd);
      spinning = false;
      settle(prize);
    };
    const onEnd = e => { if (e.target === wheel) finish(); };
    wheel.addEventListener("transitionend", onEnd);
    setTimeout(finish, 5200); // fallback
  }

  function settle(prize) {
    results.push(prize);
    render();

    if (results.length >= MAX_TRIES) {
      message.className = "message win";
      message.textContent = "Round over! Your prize is " + peso(best()) + ".";
      spinBtn.hidden = true;
      resetBtn.hidden = false;
    } else {
      message.className = "message";
      message.textContent = "You landed on " + peso(prize) + ". Spin again!";
      spinBtn.disabled = false;
    }
  }

  function reset() {
    results = [];
    spinBtn.hidden = false;
    spinBtn.disabled = false;
    resetBtn.hidden = true;
    message.className = "message";
    message.textContent = "Ready to spin";
    render();
  }

  spinBtn.addEventListener("click", spin);
  resetBtn.addEventListener("click", reset);
  render();
})();
