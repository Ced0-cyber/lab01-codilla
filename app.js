const bar = document.getElementById("beadBar");
const indicator = document.getElementById("beadIndicator");
const beadIcon = document.getElementById("beadIcon");
const beadLabel = document.getElementById("beadLabel");
const stageTitle = document.getElementById("stageTitle");
const stageSubtitle = document.getElementById("stageSubtitle");
const profileSpotlight = document.getElementById("profileSpotlight");
const gallerySection = document.getElementById("gallery");
const cardsRow = document.getElementById("cardsRow");
const buttons = Array.from(document.querySelectorAll(".bead-btn"));

let dragging = false;
let lastX = null;

function replayStageAnimation() {
  const targets = [stageTitle, stageSubtitle, cardsRow];
  if (profileSpotlight && !profileSpotlight.classList.contains("d-none")) {
    targets.push(profileSpotlight);
  }
  if (gallerySection && !gallerySection.classList.contains("d-none")) {
    targets.push(gallerySection);
  }

  targets.forEach((el) => {
    if (!el) return;
    el.classList.remove("stage-swap");
    void el.offsetWidth;
    el.classList.add("stage-swap");
  });
}

function toggleTabSections(btn) {
  const tabName = btn.dataset.tab;
  if (profileSpotlight) {
    profileSpotlight.classList.toggle("d-none", tabName !== "profile");
  }
  if (gallerySection) {
    gallerySection.classList.toggle("d-none", tabName !== "gallery");
  }
}

function renderCards(btn) {
  if (!cardsRow || !btn.dataset.cards) return;
  try {
    const items = JSON.parse(btn.dataset.cards);
    cardsRow.innerHTML = items.map((item) => `
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card meniscus-card h-100">
          <div class="card-body">
            <h2 class="h6 card-title fw-semibold">${item.title}</h2>
            <p class="card-text small text-secondary mb-0">${item.text}</p>
          </div>
        </div>
      </div>
    `).join("");
  } catch (_) {
    // Keep existing cards if JSON attribute is malformed
  }
}

function setStretch(scaleX = 1, scaleY = 1) {
  document.documentElement.style.setProperty("--bead-scale-x", scaleX.toFixed(3));
  document.documentElement.style.setProperty("--bead-scale-y", scaleY.toFixed(3));
}

function moveBeadToButton(btn, animate = true) {
  if (!btn) return;
  const barRect = bar.getBoundingClientRect();
  const btnRect = btn.getBoundingClientRect();
  const centerX = btnRect.left - barRect.left + btnRect.width / 2 - indicator.offsetWidth / 2;

  indicator.style.transition = animate
    ? "transform 0.36s cubic-bezier(0.34, 1.45, 0.64, 1), background-color 0.25s ease, box-shadow 0.25s ease"
    : "none";
  indicator.style.setProperty("--bead-x", `${centerX}px`);
}

function selectTab(btn, animate = true) {
  const alreadyActive = btn.classList.contains("active");
  buttons.forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");

  const color = btn.dataset.color || "#a3e635";
  document.documentElement.style.setProperty("--bead-color", color);
  beadIcon.textContent = btn.dataset.icon || "";
  beadLabel.textContent = btn.dataset.label || "";
  toggleTabSections(btn);

  if (!alreadyActive) {
    stageTitle.textContent = btn.dataset.title || "";
    stageSubtitle.textContent = btn.dataset.subtitle || "";
    renderCards(btn);
    replayStageAnimation();

    beadIcon.style.transform = "scale(0.75) rotate(-12deg)";
    requestAnimationFrame(() => {
      beadIcon.style.transform = "scale(1.08) rotate(0deg)";
      setTimeout(() => {
        beadIcon.style.transform = "scale(1)";
      }, 180);
    });
  }

  moveBeadToButton(btn, animate);
}

function nearestButton(clientX) {
  return buttons.reduce((closest, btn) => {
    const rect = btn.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const dist = Math.abs(clientX - center);
    return dist < closest.dist ? { btn, dist } : closest;
  }, { btn: buttons[0], dist: Infinity }).btn;
}

buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setStretch(1.12, 0.9);
    selectTab(btn, true);
    setTimeout(() => setStretch(1, 1), 160);
  });
});

bar.addEventListener("pointerdown", (e) => {
  dragging = true;
  lastX = e.clientX;
  bar.setPointerCapture(e.pointerId);
  indicator.classList.add("is-dragging");
  setStretch(1.1, 0.92);

  const target = nearestButton(e.clientX);
  selectTab(target, false);
});

bar.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const rect = bar.getBoundingClientRect();
  const clampedX = Math.max(rect.left + 24, Math.min(rect.right - 24, e.clientX));

  const deltaX = lastX === null ? 0 : Math.abs(e.clientX - lastX);
  lastX = e.clientX;
  const stretch = Math.min(1.24, 1 + deltaX * 0.015);
  const squash = Math.max(0.84, 2 - stretch);
  setStretch(stretch, squash);

  const target = nearestButton(clampedX);
  if (!target.classList.contains("active")) {
    selectTab(target, false);
  }
});

function endDrag() {
  if (!dragging) return;
  dragging = false;
  lastX = null;
  indicator.classList.remove("is-dragging");
  setStretch(1, 1);

  const active = document.querySelector(".bead-btn.active") || buttons[0];
  moveBeadToButton(active, true);
}

bar.addEventListener("pointerup", endDrag);
bar.addEventListener("pointercancel", endDrag);

window.addEventListener("resize", () => {
  const active = document.querySelector(".bead-btn.active") || buttons[0];
  moveBeadToButton(active, false);
});

selectTab(buttons[0], false);