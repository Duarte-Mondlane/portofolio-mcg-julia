const header = document.querySelector(".site-header");
const navToggle = document.querySelector(".nav-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll(".reveal");
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const heroPhoto = document.getElementById("hero-photo");
const portraitShell = document.getElementById("portrait-shell");
const typewriterHeading = document.querySelector("[data-typewriter]");
const typewriterLine = typewriterHeading?.querySelector(".typewriter-line") ?? null;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let suppressResetStatus = false;

const setMenuState = (isOpen) => {
  if (!navToggle || !navPanel) {
    return;
  }

  navToggle.classList.toggle("is-open", isOpen);
  navPanel.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
};

const setFormStatus = (message, state) => {
  if (!formStatus) {
    return;
  }

  formStatus.textContent = message;
  formStatus.classList.remove("is-error", "is-success", "is-reset");

  if (state) {
    formStatus.classList.add(state);
  }
};

const wait = (duration) => new Promise((resolve) => {
  window.setTimeout(resolve, duration);
});

const revealTypewriterText = () => {
  if (!typewriterLine) {
    return;
  }

  const fullText = typewriterLine.dataset.text ?? typewriterLine.textContent ?? "";
  typewriterLine.textContent = fullText;
  typewriterLine.classList.remove("is-active");
};

const runTypewriter = async () => {
  if (!typewriterLine) {
    return;
  }

  typewriterLine.dataset.text = typewriterLine.textContent?.trim() ?? "";

  if (prefersReducedMotion.matches) {
    revealTypewriterText();
    return;
  }

  const fullText = typewriterLine.dataset.text;
  typewriterLine.classList.add("is-active");

  while (true) {
    typewriterLine.textContent = "";

    for (const character of fullText) {
      typewriterLine.textContent += character;
      await wait(character === " " ? 40 : 75);
    }

    await wait(1200);

    while (typewriterLine.textContent.length) {
      typewriterLine.textContent = typewriterLine.textContent.slice(0, -1);
      await wait(45);
    }

    await wait(340);
  }
};

if (navToggle && navPanel) {
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    setMenuState(!isOpen);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => setMenuState(false));
  });
}

const onScroll = () => {
  const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  const progress = (window.scrollY / maxScroll) * 100;
  document.documentElement.style.setProperty("--scroll-progress", `${Math.min(progress, 100)}%`);

  if (header) {
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
};

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("load", onScroll);
void runTypewriter();

if (revealItems.length) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

if (sections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          const isActive = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", isActive);
        });
      });
    },
    {
      threshold: 0.45
    }
  );

  sections.forEach((section) => sectionObserver.observe(section));
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!form.checkValidity()) {
      form.reportValidity();
      setFormStatus("Preencha todos os campos obrigatórios antes de enviar.", "is-error");
      return;
    }

    const name = form.elements.namedItem("nome")?.value.trim();
    setFormStatus(`Mensagem simulada com sucesso. Obrigada, ${name || "Júlia"}!`, "is-success");
    suppressResetStatus = true;
    form.reset();
  });

  form.addEventListener("reset", () => {
    if (suppressResetStatus) {
      suppressResetStatus = false;
      return;
    }

    window.setTimeout(() => {
      setFormStatus("Campos limpos. Pode escrever uma nova mensagem.", "is-reset");
    }, 0);
  });
}

if (heroPhoto && portraitShell) {
  const enableFallback = () => portraitShell.classList.add("is-fallback");

  if (heroPhoto.complete && heroPhoto.naturalWidth === 0) {
    enableFallback();
  }

  heroPhoto.addEventListener("error", enableFallback);
}
