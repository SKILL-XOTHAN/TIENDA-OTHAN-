// public/js/adminProductos.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

// ⚠️ MISMO correo que en adminLogin.js
const ADMIN_EMAIL = "jonathan.choque.mamani@alumnos.uta.cl";

// Nombre del bucket en Storage
const bucketName = "productos";

// referencias DOM
const form = document.getElementById("producto-form");
const formTitle = document.getElementById("form-title");
const inputId = document.getElementById("producto-id");
const inputNombre = document.getElementById("nombre");
const inputPrecio = document.getElementById("precio");
const inputCategoria = document.getElementById("categoria");
const inputImgUrl = document.getElementById("img_url");
const inputDescripcion = document.getElementById("descripcion");
const inputTallas = document.getElementById("tallas");
const inputImagen = document.getElementById("imagen");
const inputEnCarrusel = document.getElementById("en_carrusel");
const btnCancelar = document.getElementById("btn-cancelar");
const tbody = document.getElementById("tabla-productos");

let modoEdicion = false;

// ================== INICIO: GUARDIA ADMIN ==================

initAdmin();

async function initAdmin() {
  const { data, error } = await supabase.auth.getUser();

  // ❌ No hay sesión → enviar a login admin
  if (error || !data.user) {
    window.location.href =
      "/public/html/admin-login.html";
    return;
  }

  // ❌ El correo no es el admin → echarlo
  if (data.user.email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    alert("No tienes permiso para ver este panel.");
    await supabase.auth.signOut();
    window.location.href = "/index.html";
    return;
  }

  // ✅ Admin verificado → cargar productos
  cargarProductos();
}

// ================== CARGAR PRODUCTOS ==================

async function cargarProductos() {
  tbody.innerHTML = "<tr><td colspan='7'>Cargando...</td></tr>";

  const { data, error } = await supabase
    .from("producto_othanStore")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    console.error("Error al traer productos:", error);
    tbody.innerHTML = "<tr><td colspan='7'>Error al cargar.</td></tr>";
    return;
  }

  if (!data || data.length === 0) {
    tbody.innerHTML =
      "<tr><td colspan='7'>No hay productos aún.</td></tr>";
    return;
  }

  tbody.innerHTML = data
    .map(
      (p) => `
      <tr>
        <td>${p.id}</td>
        <td>${p.nombre}</td>
        <td>${p.categoria}</td>
        <td>$${p.precio}</td>
        <td>${p.tallas || "-"}</td>
        <td>
          <a href="${p.img_url}" target="_blank">Ver imagen</a>
        </td>
        <td>${p.en_carrusel ? "Sí" : "No"}</td>
        <td>
          <button class="btn-tabla editar" data-id="${p.id}">Editar</button>
          <button class="btn-tabla eliminar" data-id="${p.id}">Eliminar</button>
        </td>
      </tr>
    `
    )
    .join("");

  tbody.querySelectorAll(".editar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      editarProducto(id);
    });
  });

  tbody.querySelectorAll(".eliminar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      eliminarProducto(id);
    });
  });
}

// ================== SUBMIT FORM ==================

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nombre = inputNombre.value.trim();
  const precio = Number(inputPrecio.value);
  const categoria = inputCategoria.value;
  const tallas = (inputTallas.value || "").trim();
  const descripcion = inputDescripcion.value.trim() || null;
  const en_carrusel = inputEnCarrusel.checked;

  const archivo = inputImagen.files[0];
  let imgUrlFinal = (inputImgUrl.value || "").trim();

  if (!nombre || !precio || !categoria) {
    alert("Nombre, precio y categoría son obligatorios.");
    return;
  }

  // Si estamos creando: exigir al menos URL o archivo
  if (!modoEdicion && !archivo && !imgUrlFinal) {
    alert("Debes subir una imagen o indicar una URL.");
    return;
  }

  // Si hay archivo → subirlo y usar la URL pública
  if (archivo) {
    const ext = archivo.name.split(".").pop();
    const safeName = nombre.replace(/\s+/g, "-").toLowerCase();
    const fileName = `${Date.now()}_${safeName}.${ext}`;
    const filePath = `productos/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucketName)
      .upload(filePath, archivo, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error("Error subiendo imagen:", uploadError);
      alert("Error al subir la imagen:\n" + uploadError.message);
      return;
    }

    const { data: publicData } = supabase.storage
      .from(bucketName)
      .getPublicUrl(filePath);

    imgUrlFinal = publicData.publicUrl;
  }

  const producto = {
    nombre,
    precio,
    categoria,
    tallas,
    descripcion,
    en_carrusel,
    img_url: imgUrlFinal,
  };

  if (modoEdicion) {
    const id = Number(inputId.value);
    await actualizarProducto(id, producto);
  } else {
    await crearProducto(producto);
  }

  limpiarFormulario();
  cargarProductos();
});

// ================== BOTÓN CANCELAR ==================

btnCancelar.addEventListener("click", () => {
  limpiarFormulario();
});

// ================== CRUD SUPABASE ==================

async function crearProducto(producto) {
  const { error } = await supabase
    .from("producto_othanStore")
    .insert([producto]);

  if (error) {
    console.error("Error creando producto:", error);
    alert("Error al crear producto:\n" + error.message);
  }
}

async function editarProducto(id) {
  const { data, error } = await supabase
    .from("producto_othanStore")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    console.error("Error obteniendo producto:", error);
    alert("No se pudo cargar el producto.");
    return;
  }

  modoEdicion = true;
  formTitle.textContent = "Editar producto";

  inputId.value = data.id;
  inputNombre.value = data.nombre;
  inputPrecio.value = data.precio;
  inputCategoria.value = data.categoria;
  inputImgUrl.value = data.img_url || "";
  inputDescripcion.value = data.descripcion || "";
  inputTallas.value = data.tallas || "";
  inputEnCarrusel.checked = !!data.en_carrusel;
  inputImagen.value = ""; // limpiar file
}

async function actualizarProducto(id, producto) {
  const { error } = await supabase
    .from("producto_othanStore")
    .update(producto)
    .eq("id", id);

  if (error) {
    console.error("Error actualizando producto:", error);
    alert("Error al actualizar producto:\n" + error.message);
  }
}

async function eliminarProducto(id) {
  if (!confirm("¿Eliminar este producto?")) return;

  const { error } = await supabase
    .from("producto_othanStore")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error eliminando producto:", error);
    alert("Error al eliminar producto.");
    return;
  }

  cargarProductos();
}

// ================== LIMPIAR FORMULARIO ==================

function limpiarFormulario() {
  modoEdicion = false;
  formTitle.textContent = "Crear producto";
  inputId.value = "";
  form.reset();
  inputImagen.value = "";
}
