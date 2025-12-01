// productosSupa.js (raíz del proyecto)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { addToCart } from "./public/js/cart.js";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

// Mapeo de categorías → deben existir estos contenedores en producto.html
const categorias = [
  { nombre: "polera", contenedorId: "grid-poleras" },
  { nombre: "chaqueta", contenedorId: "grid-chaquetas" },
  { nombre: "buzo", contenedorId: "grid-buzos" },
  { nombre: "zapatilla", contenedorId: "grid-zapatillas" },
];

async function cargarCategoria(nombreCategoria, contenedorId) {
  const contenedor = document.getElementById(contenedorId);
  if (!contenedor) return;

  contenedor.innerHTML = "<p>Cargando...</p>";

  const { data: productos, error } = await supabase
    .from("producto_othanStore")
    .select("*")
    .eq("categoria", nombreCategoria)
    .order("id", { ascending: true });

  if (error) {
    console.error("Error al cargar", nombreCategoria, error);
    contenedor.innerHTML = "<p>Error al cargar productos.</p>";
    return;
  }

  if (!productos || productos.length === 0) {
    contenedor.innerHTML = "<p>No hay productos en esta categoría aún.</p>";
    return;
  }

  // Pintar tarjetas
  contenedor.innerHTML = productos
    .map(
      (p) => `
      <a
        href="public/html/detalle-producto.html?id=${p.id}"
        class="product-link"
        data-nombre="${p.nombre.toLowerCase()}"
        data-categoria="${p.categoria}"
        data-precio="${p.precio}"
      >
        <article class="product-card">
          <div class="product-image">
            <img src="${p.img_url}" alt="${p.nombre}">
          </div>
          <div class="product-info">
            <h3 class="product-name">${p.nombre}</h3>
            <p class="product-price">$${p.precio}</p>
            <button
              type="button"
              class="btn-card-agregar"
              data-id="${p.id}"
            >
              Agregar al carrito
            </button>
          </div>
        </article>
      </a>
    `
    )
    .join("");

  // Conectar los botones de esta categoría
  productos.forEach((p) => {
    const btn = contenedor.querySelector(
      `.btn-card-agregar[data-id="${p.id}"]`
    );
    if (!btn) return;

    btn.addEventListener("click", (ev) => {
      // que el click NO abra el detalle
      ev.preventDefault();
      ev.stopPropagation();

      // 👉 TALLA POR DEFECTO si el producto tiene tallas ("S, M, L")
      let tallaDefault = null;
      if (p.tallas) {
        const partes = p.tallas
          .split(",")
          .map((t) => t.trim())
          .filter((t) => t.length > 0);
        if (partes.length > 0) {
          tallaDefault = partes[0]; // ej: "S"
        }
      }

      const productoConTalla = {
        ...p,
        talla: tallaDefault,
      };

      // si no tiene tallas, tallaDefault queda null → talla única
      addToCart(productoConTalla, 1, tallaDefault);

      const original = btn.textContent;
      btn.textContent = "Agregado ✔";
      setTimeout(() => (btn.textContent = original), 900);
    });
  });
}

// 🔎 Buscador usando input del header (id="search-input")
function initBuscador() {
  const input = document.getElementById("search-input");
  if (!input) return;

  input.addEventListener("input", () => {
    const termino = input.value.trim().toLowerCase();
    const links = document.querySelectorAll(".product-link");

    if (termino === "") {
      links.forEach((link) => {
        link.style.display = "";
      });
      return;
    }

    links.forEach((link) => {
      const nombre = link.dataset.nombre || "";
      link.style.display = nombre.includes(termino) ? "" : "none";
    });
  });
}

// 🧮 Filtros por categoría y precio (opcional, si ya tienes el HTML)
function initFiltros() {
  const form = document.getElementById("filtro-form");
  const selectCategoria = document.getElementById("filtro-categoria");
  const inputMin = document.getElementById("precio-min");
  const inputMax = document.getElementById("precio-max");
  const btnLimpiar = document.getElementById("btn-limpiar");

  if (!form) return;

  function aplicarFiltros(ev) {
    if (ev) ev.preventDefault();

    const categoria = selectCategoria.value; // "todas" o "polera", etc.
    const min = inputMin.value ? Number(inputMin.value) : null;
    const max = inputMax.value ? Number(inputMax.value) : null;

    const links = document.querySelectorAll(".product-link");

    links.forEach((link) => {
      const cat = link.dataset.categoria;
      const precio = Number(link.dataset.precio || 0);

      let visible = true;

      if (categoria !== "todas" && cat !== categoria) visible = false;
      if (min !== null && precio < min) visible = false;
      if (max !== null && precio > max) visible = false;

      link.style.display = visible ? "" : "none";
    });
  }

  form.addEventListener("submit", aplicarFiltros);

  if (btnLimpiar) {
    btnLimpiar.addEventListener("click", () => {
      selectCategoria.value = "todas";
      inputMin.value = "";
      inputMax.value = "";
      aplicarFiltros();
    });
  }
}

async function init() {
  await Promise.all(
    categorias.map((cat) => cargarCategoria(cat.nombre, cat.contenedorId))
  );

  initBuscador();
  initFiltros(); // si no tienes filtros, no pasa nada
}

init();
