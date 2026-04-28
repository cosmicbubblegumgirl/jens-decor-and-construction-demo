const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const heroSlides = [...document.querySelectorAll(".hero-slide")];
const counters = [...document.querySelectorAll("[data-count]")];
const revealItems = [...document.querySelectorAll(".reveal")];
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const projectTiles = [...document.querySelectorAll(".project-tile")];
const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxTitle = document.querySelector("[data-lightbox-title]");
const lightboxClose = document.querySelector("[data-lightbox-close]");
const reviewImages = [...document.querySelectorAll(".review-image")];
const reviewPrev = document.querySelector("[data-review-prev]");
const reviewNext = document.querySelector("[data-review-next]");
const timelineItems = [...document.querySelectorAll(".timeline-item")];
const processSection = document.querySelector("#process");
const processStageLabel = document.querySelector("[data-process-stage-label]");
const processCaption = document.querySelector("[data-process-caption]");
const processMetric = document.querySelector("[data-process-metric]");
const processProgress = document.querySelector("[data-process-progress]");

let heroIndex = 0;
let reviewIndex = 0;
let countersStarted = false;

const updateHeader = () => {
  header.classList.toggle("scrolled", window.scrollY > 40);
};

const animateCounters = () => {
  if (countersStarted) return;
  countersStarted = true;

  counters.forEach((counter) => {
    const target = Number(counter.dataset.count);
    const start = performance.now();
    const duration = 1200;

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased);

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  });
};

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        if (entry.target.classList.contains("intro")) {
          animateCounters();
        }
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

setInterval(() => {
  heroSlides[heroIndex].classList.remove("active");
  heroIndex = (heroIndex + 1) % heroSlides.length;
  heroSlides[heroIndex].classList.add("active");
}, 5200);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));

    projectTiles.forEach((tile) => {
      const isVisible = filter === "all" || tile.dataset.category.includes(filter);
      tile.classList.toggle("hidden", !isVisible);
    });
  });
});

projectTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    lightboxImage.src = tile.dataset.src;
    lightboxImage.alt = tile.querySelector("img").alt;
    lightboxTitle.textContent = tile.dataset.title;
    lightbox.showModal();
  });
});

lightboxClose.addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    lightbox.close();
  }
});

const showReview = (direction) => {
  reviewImages[reviewIndex].classList.remove("active");
  reviewIndex = (reviewIndex + direction + reviewImages.length) % reviewImages.length;
  reviewImages[reviewIndex].classList.add("active");
};

reviewPrev.addEventListener("click", () => showReview(-1));
reviewNext.addEventListener("click", () => showReview(1));

const applyProcessStage = (item) => {
  timelineItems.forEach((step) => step.classList.toggle("active", step === item));

  if (!processSection) {
    return;
  }

  const stage = item.dataset.stage;
  if (stage) {
    processSection.dataset.processStage = stage;
  }

  if (processStageLabel && item.dataset.stageLabel) {
    processStageLabel.textContent = item.dataset.stageLabel;
  }

  if (processCaption && item.dataset.caption) {
    processCaption.textContent = item.dataset.caption;
  }

  if (processMetric && item.dataset.progress) {
    processMetric.textContent = `${item.dataset.progress}%`;
  }

  if (processProgress && item.dataset.progress) {
    processProgress.style.width = `${item.dataset.progress}%`;
  }
};

timelineItems.forEach((item) => {
  item.addEventListener("click", () => applyProcessStage(item));
});

if (timelineItems.length) {
  const defaultItem = timelineItems.find((item) => item.classList.contains("active")) || timelineItems[0];
  applyProcessStage(defaultItem);
}

let processAutoplay;

const startProcessAutoplay = () => {
  if (timelineItems.length < 2 || processAutoplay) {
    return;
  }

  processAutoplay = setInterval(() => {
    const currentIndex = timelineItems.findIndex((item) => item.classList.contains("active"));
    const nextIndex = (currentIndex + 1) % timelineItems.length;
    applyProcessStage(timelineItems[nextIndex]);
  }, 5600);
};

const stopProcessAutoplay = () => {
  if (!processAutoplay) {
    return;
  }

  clearInterval(processAutoplay);
  processAutoplay = undefined;
};

if (processSection) {
  processSection.addEventListener("mouseenter", stopProcessAutoplay);
  processSection.addEventListener("mouseleave", startProcessAutoplay);
  startProcessAutoplay();
}

menuToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("menu-open");
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    header.classList.remove("menu-open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

window.addEventListener("scroll", updateHeader);
updateHeader();
