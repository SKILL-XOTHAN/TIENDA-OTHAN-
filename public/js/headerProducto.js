// public/js/headerProducto.js
import { updateCartCountUI } from "./cart.js";

// Cargar header y luego activar buscador + carrito
fetch("public/html/header.html")
  .then((r) => r.text())
  .then((html) => {
    document.getElementById("header").innerHTML = html;
    updateCartCountUI();
    iniciarBusqueda();
  });

function iniciarBusqueda() {
  const input = document.getElementById("search-input");
  const btn = document.getElementById("search-btn");

  if (!input) {
    console.warn("No se encontró #search-input en el header");
    return;
  }

  const aplicarFiltro = () => {
    const query = input.value.toLowerCase().trim();
    filtrarProductosPorNombre(query);
  };

  input.addEventListener("input", aplicarFiltro);

  if (btn) btn.addEventListener("click", aplicarFiltro);

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      aplicarFiltro();
    }
  });
}

function filtrarProductosPorNombre(query) {
  const links = document.querySelectorAll(".product-link");
  if (!links.length) {
    console.warn("No hay .product-link en la página todavía");
    return;
  }

  links.forEach((link) => {
    const nameEl = link.querySelector(".product-name");
    const nombre = nameEl ? nameEl.textContent.toLowerCase() : "";

    if (!query || nombre.includes(query)) {
      link.style.display = "";
    } else {
      link.style.display = "none";
    }
  });
}
