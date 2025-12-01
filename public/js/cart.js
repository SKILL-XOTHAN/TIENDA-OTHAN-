// public/js/cart.js
const STORAGE_KEY = "othan_cart";

// Leer carrito desde localStorage
export function getCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Error leyendo carrito:", e);
    return [];
  }
}

// Guardar carrito
export function saveCart(cart) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

// Cantidad total de unidades
export function getCartCount() {
  const cart = getCart();
  return cart.reduce((sum, item) => sum + item.cantidad, 0);
}

// Actualizar número en el header
export function updateCartCountUI() {
  const el = document.querySelector("#cart-count");
  if (!el) return;
  el.textContent = getCartCount();
}

/**
 * Agregar producto al carrito.
 * producto: objeto con al menos {id, nombre, precio, img_url, categoria}
 * cantidad: número
 * talla: string o null (S, M, L, etc.)
 */
export function addToCart(producto, cantidad = 1, talla = null) {
  const cart = getCart();

  // talla final que vamos a usar
  const tallaKey = talla || producto.talla || null;

  // MISMO producto + MISMA talla -> mismo ítem
  const index = cart.findIndex(
    (item) => item.id === producto.id && item.talla === tallaKey
  );

  if (index >= 0) {
    cart[index].cantidad += cantidad;
  } else {
    cart.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      img_url: producto.img_url,
      categoria: producto.categoria,
      talla: tallaKey,   // 👈 aquí se guarda la talla
      cantidad,
    });
  }

  saveCart(cart);
  updateCartCountUI();
}

// Vaciar carrito
export function clearCart() {
  saveCart([]);
  updateCartCountUI();
}
