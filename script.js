(() => {
  const root = document.documentElement;
  const themeToggle = document.querySelector(".theme-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector(".primary-nav");
  const track = document.querySelector(".project-track");
  const sliderWindow = document.querySelector(".projects-window");
  const slideCount = document.querySelector(".slide-count");
  const form = document.querySelector("#contact-form");
  const formStatus = document.querySelector("#form-status");

  try {
    const storedTheme = localStorage.getItem("portfolio-theme");
    if (storedTheme === "light" || storedTheme === "dark") {
      root.dataset.theme = storedTheme === "dark" ? "dark" : "light";
    }
  } catch (error) {
    console.warn("Theme preference could not be loaded.", error);
  }

  const updateThemeButton = () => {
    const darkMode = root.dataset.theme === "dark";
    themeToggle.setAttribute("aria-label", darkMode ? "Switch to light theme" : "Switch to dark theme");
  };
  updateThemeButton();

  themeToggle.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = nextTheme;
    updateThemeButton();
    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      console.warn("Theme preference could not be saved.", error);
    }
  });

  const closeMenu = () => {
    primaryNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open menu" : "Close menu");
    primaryNav.classList.toggle("is-open", !isOpen);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!primaryNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menuToggle.getAttribute("aria-expanded") !== "true") return;
    closeMenu();
    menuToggle.focus();
  });

  if (track && sliderWindow && slideCount) {
    const projects = Array.from(track.children);
    let slideIndex = 0;
    let touchStartX = 0;

    const visibleProjectCount = () => window.matchMedia("(max-width: 760px)").matches ? 1 : 2;
    const maxIndex = () => Math.max(0, projects.length - visibleProjectCount());
    const renderSlides = () => {
      slideIndex = Math.min(slideIndex, maxIndex());
      const cardWidth = projects[0].getBoundingClientRect().width;
      const gap = Number.parseFloat(getComputedStyle(track).columnGap);
      track.style.transform = `translateX(${-slideIndex * (cardWidth + gap)}px)`;
      slideCount.textContent = `${String(slideIndex + 1).padStart(2, "0")} — ${String(Math.min(slideIndex + visibleProjectCount(), projects.length)).padStart(2, "0")}`;
      document.querySelector(".previous").disabled = slideIndex === 0;
      document.querySelector(".next").disabled = slideIndex === maxIndex();
    };

    document.querySelector(".previous").addEventListener("click", () => {
      slideIndex = Math.max(0, slideIndex - 1);
      renderSlides();
    });
    document.querySelector(".next").addEventListener("click", () => {
      slideIndex = Math.min(maxIndex(), slideIndex + 1);
      renderSlides();
    });
    sliderWindow.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        slideIndex = Math.max(0, slideIndex - 1);
        renderSlides();
      }
      if (event.key === "ArrowRight") {
        slideIndex = Math.min(maxIndex(), slideIndex + 1);
        renderSlides();
      }
    });
    sliderWindow.addEventListener("touchstart", (event) => {
      touchStartX = event.changedTouches[0].clientX;
    }, { passive: true });
    sliderWindow.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) < 40) return;
      slideIndex = delta < 0 ? Math.min(maxIndex(), slideIndex + 1) : Math.max(0, slideIndex - 1);
      renderSlides();
    }, { passive: true });
    window.addEventListener("resize", renderSlides);
    renderSlides();

    document.querySelectorAll("[data-project-link]").forEach((link) => {
      link.addEventListener("click", () => {
        const targetIndex = Number(link.dataset.projectLink);
        slideIndex = Math.min(targetIndex, maxIndex());
        renderSlides();
      });
    });
  }

  const scrollRevealGroups = [
    {
      container: document.querySelector(".about-process-grid"),
      items: Array.from(document.querySelectorAll(".about-solving-card"))
    },
    {
      container: document.querySelector(".skill-groups"),
      items: Array.from(document.querySelectorAll(".skill-group"))
    }
  ].filter((group) => group.container && group.items.length);
  const revealMotion = window.matchMedia("(prefers-reduced-motion: no-preference)");
  if ("IntersectionObserver" in window && revealMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.12 });

    scrollRevealGroups.forEach((group) => {
      group.container.classList.add("has-scroll-reveal");
      group.items.forEach((item, index) => {
        item.style.setProperty("--reveal-order", String(index));
        revealObserver.observe(item);
      });
    });
  }

  const homeStoryNode = document.querySelector(".home-scroll-node");
  const homeStory = document.querySelector(".hero-blurb");
  const desktopScrollMode = window.matchMedia("(min-width: 1025px) and (prefers-reduced-motion: no-preference)");

  if (homeStoryNode && homeStory) {
    let scrollFrame = 0;
    const updateScrollScenes = () => {
      const desktop = desktopScrollMode.matches;
      homeStory.classList.toggle("is-scroll-story", desktop);
      const sceneTop = homeStoryNode.getBoundingClientRect().top + window.scrollY;
      const progress = (window.scrollY - sceneTop) / homeStoryNode.offsetHeight;
      homeStory.classList.toggle("is-second", desktop && progress >= 0.9);
    };
    const scheduleScrollUpdate = () => {
      if (scrollFrame) return;
      scrollFrame = window.requestAnimationFrame(() => {
        scrollFrame = 0;
        updateScrollScenes();
      });
    };

    window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", scheduleScrollUpdate);
    desktopScrollMode.addEventListener("change", scheduleScrollUpdate);
    updateScrollScenes();
  }

  if (form && formStatus) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const formData = new FormData(form);
      const name = String(formData.get("name")).trim();
      const email = String(formData.get("email")).trim();
      const message = String(formData.get("message")).trim();
      const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
      const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
      formStatus.textContent = "Opening your email app to send this message…";
      window.location.href = `mailto:favourowoicho208@gmail.com?subject=${subject}&body=${body}`;
    });
  }
})();
