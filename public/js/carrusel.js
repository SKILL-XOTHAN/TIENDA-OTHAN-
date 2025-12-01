// public/js/carrusel.js
document.addEventListener("DOMContentLoaded", () => {
  const track = document.getElementById("hero-track");
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const btnPrev = document.getElementById("hero-prev");
  const btnNext = document.getElementById("hero-next");
  const dotsContainer = document.getElementById("hero-dots");

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  const total = slides.length;
  let autoPlayId = null;

  // Crear puntos
  slides.forEach((_, i) => {
    const dot = document.createElement("button");
    dot.className = "hero-dot" + (i === 0 ? " active" : "");
    dot.dataset.index = i;
    dotsContainer.appendChild(dot);
  });

  const dots = Array.from(document.querySelectorAll(".hero-dot"));

  function goToSlide(index) {
    currentIndex = (index + total) % total; // evita salir de rango
    track.style.transform = `translateX(-${currentIndex * 100}%)`;

    dots.forEach((d) => d.classList.remove("active"));
    dots[currentIndex].classList.add("active");
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function prevSlide() {
    goToSlide(currentIndex - 1);
  }

  // Botones
  if (btnNext) btnNext.addEventListener("click", () => {
    nextSlide();
    restartAutoPlay();
  });

  if (btnPrev) btnPrev.addEventListener("click", () => {
    prevSlide();
    restartAutoPlay();
  });

  // Click en puntos
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = Number(dot.dataset.index);
      goToSlide(idx);
      restartAutoPlay();
    });
  });

  // Auto play
  function startAutoPlay() {
    autoPlayId = setInterval(nextSlide, 5000); // cada 5 segundos
  }

  function restartAutoPlay() {
    if (autoPlayId) clearInterval(autoPlayId);
    startAutoPlay();
  }

  startAutoPlay();
});
