// public/js/carrito.js
import { getCart, saveCart, clearCart, updateCartCountUI } from "./cart.js";

const itemsContainer = document.getElementById("carrito-items");
const resumenContainer = document.getElementById("carrito-resumen");

renderCarrito();

function renderCarrito() {
  const cart = getCart();

  if (!cart.length) {
    itemsContainer.innerHTML = "<p>Tu carrito está vacío.</p>";
    resumenContainer.innerHTML = "";
    return;
  }

  itemsContainer.innerHTML = cart
    .map(
      (item) => `
      <article class="carrito-item">
        <div class="carrito-item-img">
          <img src="${item.img_url}" alt="${item.nombre}">
        </div>
        <div class="carrito-item-info">
          <h2>${item.nombre}</h2>
          <p class="carrito-precio-unit">$${item.precio}</p>
          <div class="carrito-cantidad">
            <button class="btn-cant" data-id="${item.id}" data-action="menos">-</button>
            <span>${item.cantidad}</span>
            <button class="btn-cant" data-id="${item.id}" data-action="mas">+</button>
          </div>
          <p class="carrito-subtotal">Subtotal: $${item.precio * item.cantidad}</p>
          <button class="btn-eliminar" data-id="${item.id}">Eliminar</button>
        </div>
      </article>
    `
    )
    .join("");

  const total = cart.reduce(
    (sum, item) => sum + item.precio * item.cantidad,
    0
  );

  resumenContainer.innerHTML = `
    <div class="carrito-total">
      <p>Total: <strong>$${total}</strong></p>
      <button id="btn-vaciar">Vaciar carrito</button>
      <button id="btn-comprar">Proceder al pago</button>
    </div>
  `;

  // Eventos de cantidad
  itemsContainer.querySelectorAll(".btn-cant").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const action = btn.dataset.action;
      actualizarCantidad(id, action === "mas" ? 1 : -1);
    });
  });

  // Eliminar
  itemsContainer.querySelectorAll(".btn-eliminar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      eliminarItem(id);
    });
  });

  // Vaciar
  document
    .getElementById("btn-vaciar")
    .addEventListener("click", () => {
      clearCart();
      renderCarrito();
    });

  // Comprar (por ahora solo mensaje)
  document
    .getElementById("btn-comprar")
    .addEventListener("click", () => {
      alert("Aquí iría el flujo de pago 😎");
    });
}

function actualizarCantidad(id, delta) {
  const cart = getCart();
  const index = cart.findIndex((i) => i.id === id);
  if (index === -1) return;

  cart[index].cantidad += delta;
  if (cart[index].cantidad <= 0) {
    cart.splice(index, 1);
  }

  saveCart(cart);
  updateCartCountUI();
  renderCarrito();
}

function eliminarItem(id) {
  const cart = getCart().filter((i) => i.id !== id);
  saveCart(cart);
  updateCartCountUI();
  renderCarrito();
}
