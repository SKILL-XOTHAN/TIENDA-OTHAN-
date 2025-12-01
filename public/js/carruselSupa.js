// public/js/carruselSupa.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

const track = document.getElementById("carrusel-track");

async function cargarCarrusel() {
  if (!track) return;

  track.innerHTML = "<p style='color:white'>Cargando...</p>";

  const { data: productos, error } = await supabase
    .from("producto_othanStore")
    .select("id, nombre, precio, img_url")
    .eq("en_carrusel", true)
    .order("id", { ascending: true });

  if (error) {
    console.error("Error cargando carrusel:", error);
    track.innerHTML = "<p style='color:white'>Error al cargar carrusel.</p>";
    return;
  }

  if (!productos || productos.length === 0) {
    track.innerHTML =
      "<p style='color:white'>No hay productos destacados por ahora.</p>";
    return;
  }

  track.innerHTML = productos
    .map(
      (p, idx) => `
      <div class="carrusel-item ${idx === 0 ? "activo" : ""}">
        <a href="public/html/detalle-producto.html?id=${p.id}" class="carrusel-link">
          <img src="${p.img_url}" alt="${p.nombre}" class="carrusel-img" />
          <div class="carrusel-caption">
            <h2>${p.nombre}</h2>
            <p>$${p.precio}</p>
          </div>
        </a>
      </div>
    `
    )
    .join("");

  iniciarLogicaCarrusel();
}

function iniciarLogicaCarrusel() {
  const items = Array.from(document.querySelectorAll(".carrusel-item"));
  if (items.length === 0) return;

  let indiceActual = 0;

  function mostrarSlide(index) {
    items.forEach((item, i) => {
      item.classList.toggle("activo", i === index);
    });
    indiceActual = index;
  }

  const btnPrev = document.querySelector(".carrusel-prev");
  const btnNext = document.querySelector(".carrusel-next");

  if (btnPrev) {
    btnPrev.addEventListener("click", () => {
      const nuevoIndex =
        (indiceActual - 1 + items.length) % items.length;
      mostrarSlide(nuevoIndex);
    });
  }

  if (btnNext) {
    btnNext.addEventListener("click", () => {
      const nuevoIndex = (indiceActual + 1) % items.length;
      mostrarSlide(nuevoIndex);
    });
  }

  // autoplay opcional
  setInterval(() => {
    const nuevoIndex = (indiceActual + 1) % items.length;
    mostrarSlide(nuevoIndex);
  }, 5000);
}

// iniciar
cargarCarrusel();
