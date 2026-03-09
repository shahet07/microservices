window.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("ready");
  initMascotDock();
  bindTypingMascotBehavior();

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("in"));
  }
});

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.style.background = isError ? "#5d1212" : "#10233b";
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

async function request(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}

function listItem(text) {
  const li = document.createElement("li");
  li.textContent = text;
  return li;
}

function initMascotDock() {
  const dock = document.createElement("section");
  dock.className = "mascot-dock";
  dock.innerHTML = `
    <div class="mascot-title">Magic Cheer Squad</div>
    <div class="mascot-row">
      <div class="mascot" data-name="Milo">
        <div class="face">
          <span class="ears"></span>
          <span class="eyes"></span>
          <span class="hands"></span>
        </div>
        <p class="name">Milo</p>
      </div>
      <div class="mascot" data-name="Daisy">
        <div class="face">
          <span class="ears"></span>
          <span class="eyes"></span>
          <span class="hands"></span>
        </div>
        <p class="name">Daisy</p>
      </div>
      <div class="mascot" data-name="Nova">
        <div class="face">
          <span class="ears"></span>
          <span class="eyes"></span>
          <span class="hands"></span>
        </div>
        <p class="name">Nova</p>
      </div>
    </div>
    <div class="praise-bubble" id="praiseBubble">You are doing amazing!</div>
  `;
  document.body.appendChild(dock);
}

function bindTypingMascotBehavior() {
  const praiseBubble = document.getElementById("praiseBubble");
  if (!praiseBubble) return;

  const praiseLines = [
    "You are doing amazing!",
    "Brilliant typing speed!",
    "Great work, keep going!",
    "This looks awesome already!",
    "Wow, that is professional!",
  ];

  let praiseIndex = 0;
  let praiseInterval = null;

  const startTypingMode = () => {
    document.body.classList.add("typing-active");
    if (praiseInterval) return;
    praiseBubble.textContent = praiseLines[praiseIndex];
    praiseInterval = setInterval(() => {
      praiseIndex = (praiseIndex + 1) % praiseLines.length;
      praiseBubble.textContent = praiseLines[praiseIndex];
      praiseBubble.classList.remove("pulse");
      void praiseBubble.offsetWidth;
      praiseBubble.classList.add("pulse");
    }, 1200);
  };

  const stopTypingMode = () => {
    document.body.classList.remove("typing-active");
    if (praiseInterval) {
      clearInterval(praiseInterval);
      praiseInterval = null;
    }
  };

  document.addEventListener("focusin", (event) => {
    if (event.target.matches("input, textarea")) {
      startTypingMode();
    }
  });

  document.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea")) {
      startTypingMode();
    }
  });

  document.addEventListener("focusout", () => {
    setTimeout(() => {
      const active = document.activeElement;
      if (!active || !active.matches("input, textarea")) {
        stopTypingMode();
      }
    }, 0);
  });
}
