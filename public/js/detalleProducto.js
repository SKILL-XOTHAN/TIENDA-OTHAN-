// public/js/detalleProducto.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { addToCart, updateCartCountUI } from "../js/cart.js";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

const params = new URLSearchParams(window.location.search);
const id = params.get("id");

const contenedor = document.getElementById("detalle-producto");

async function cargarHeader() {
  const headerDiv = document.getElementById("header");
  if (!headerDiv) return;
  const res = await fetch("header.html");
  const html = await res.text();
  headerDiv.innerHTML = html;
  updateCartCountUI();
}

async function cargarProducto(idProducto) {
  contenedor.innerHTML = "<p>Cargando producto...</p>";

  const { data: producto, error } = await supabase
    .from("producto_othanStore")
    .select("*")
    .eq("id", idProducto)
    .single();

  if (error || !producto) {
    console.error("Error al cargar producto:", error);
    contenedor.innerHTML = "<p>No se encontró el producto.</p>";
    return;
  }

  const tallasDisponibles = (producto.tallas || "")
    .split(",")
    .map((t) => t.trim())
    .filter((t) => t.length > 0);

  const tieneTallas = tallasDisponibles.length > 0;

  contenedor.innerHTML = `
    <article class="detalle-card">
      <div class="detalle-img">
        <img src="${producto.img_url}" alt="${producto.nombre}">
      </div>
      <div class="detalle-info">
        <h1>${producto.nombre}</h1>
        <p class="detalle-precio">$${producto.precio}</p>
        <p class="detalle-categoria">Categoría: ${producto.categoria}</p>
        ${
          producto.descripcion
            ? `<p class="detalle-desc">${producto.descripcion}</p>`
            : `<p class="detalle-desc">Producto exclusivo de Othan Store.</p>`
        }

        ${
          tieneTallas
            ? `
          <div class="detalle-tallas">
            <label for="select-talla">Talla:</label>
            <select id="select-talla">
              ${tallasDisponibles
                .map((t) => `<option value="${t}">${t}</option>`)
                .join("")}
            </select>
          </div>
        `
            : `<p class="detalle-talla-unica">Talla única</p>`
        }

        <button class="btn-agregar">Agregar al carrito</button>
      </div>
    </article>
  `;

  const btn = document.querySelector(".btn-agregar");
  const selectTalla = document.getElementById("select-talla");

  if (btn) {
    btn.addEventListener("click", () => {
      const tallaSeleccionada = selectTalla ? selectTalla.value : null;

      const productoConTalla = {
        ...producto,
        talla: tallaSeleccionada,   // 👈 guardamos la talla en el objeto
      };

      addToCart(productoConTalla, 1, tallaSeleccionada);

      btn.textContent = "Agregado ✔";
      setTimeout(() => (btn.textContent = "Agregar al carrito"), 1000);
    });
  }
}

// inicio
(async function init() {
  await cargarHeader();

  if (!id) {
    contenedor.innerHTML = "<p>No se indicó ningún producto.</p>";
    return;
  }

  await cargarProducto(+id);
})();
