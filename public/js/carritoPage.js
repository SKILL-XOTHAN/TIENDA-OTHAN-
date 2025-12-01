// public/js/carritoPage.js
import {
  getCart,
  saveCart,
  clearCart,
  updateCartCountUI,
} from "./cart.js";

const contenedor = document.getElementById("carrito-contenido");
const totalEl = document.getElementById("carrito-total");
const btnVaciar = document.getElementById("btn-vaciar");

async function cargarHeader() {
  const headerDiv = document.getElementById("header");
  if (!headerDiv) return;

  const res = await fetch("public/html/header.html");
  const html = await res.text();
  headerDiv.innerHTML = html;

  updateCartCountUI();
}

function renderCart() {
  const cart = getCart();

  if (!cart || cart.length === 0) {
    contenedor.innerHTML = `
      <p class="carrito-vacio">
        Tu carrito está vacío. 😢 <br />
        <a href="producto.html">Volver a la tienda</a>
      </p>
    `;
    totalEl.textContent = "$0";
    return;
  }

  const itemsHTML = cart
    .map(
      (item, index) => `
      <article class="carrito-item" data-index="${index}">
        <div class="carrito-img">
          <img src="${item.img_url}" alt="${item.nombre}">
        </div>

        <div class="carrito-info">
          <h2 class="carrito-nombre">${item.nombre}</h2>

          <!-- precio -->
          <p class="carrito-precio-unit">$${item.precio}</p>

          <!-- 👇 AQUÍ MOSTRAMOS LA TALLA SIEMPRE -->
          <p class="carrito-talla-info">
            Talla: ${
              item.talla && item.talla.trim().length > 0
                ? item.talla
                : "Única"
            }
          </p>
        </div>

        <div class="carrito-cantidad">
          <button class="btn-cant btn-menos" data-accion="menos">-</button>
          <input
            type="number"
            min="1"
            class="input-cant"
            value="${item.cantidad}"
          />
          <button class="btn-cant btn-mas" data-accion="mas">+</button>
        </div>

        <div class="carrito-subtotal">
          Subtotal: $${item.precio * item.cantidad}
        </div>

        <button class="carrito-eliminar" title="Eliminar">Eliminar</button>
      </article>
    `
    )
    .join("");

  contenedor.innerHTML = itemsHTML;

  const total = cart.reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0
  );
  totalEl.textContent = `$${total}`;
}

// eventos (+, -, eliminar)
contenedor.addEventListener("click", (ev) => {
  const cart = getCart();
  const itemEl = ev.target.closest(".carrito-item");
  if (!itemEl) return;

  const index = Number(itemEl.dataset.index);
  if (Number.isNaN(index) || !cart[index]) return;

  if (ev.target.classList.contains("btn-mas")) {
    cart[index].cantidad += 1;
  } else if (ev.target.classList.contains("btn-menos")) {
    cart[index].cantidad = Math.max(1, cart[index].cantidad - 1);
  } else if (ev.target.classList.contains("carrito-eliminar")) {
    cart.splice(index, 1);
  } else {
    return;
  }

  saveCart(cart);
  updateCartCountUI();
  renderCart();
});

// cambios en el input de cantidad
contenedor.addEventListener("change", (ev) => {
  if (!ev.target.classList.contains("input-cant")) return;

  const cart = getCart();
  const itemEl = ev.target.closest(".carrito-item");
  if (!itemEl) return;

  const index = Number(itemEl.dataset.index);
  if (Number.isNaN(index) || !cart[index]) return;

  let nuevaCant = Number(ev.target.value);
  if (Number.isNaN(nuevaCant) || nuevaCant < 1) nuevaCant = 1;

  cart[index].cantidad = nuevaCant;

  saveCart(cart);
  updateCartCountUI();
  renderCart();
});

// vaciar carrito
if (btnVaciar) {
  btnVaciar.addEventListener("click", () => {
    if (!confirm("¿Seguro que quieres vaciar el carrito?")) return;
    clearCart();
    renderCart();
  });
}

(async function init() {
  await cargarHeader();
  renderCart();
})();
