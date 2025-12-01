// public/js/adminLogin.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

// ⬇️ pon aquí TU correo de admin
const ADMIN_EMAIL = "jonathan.choque.mamani@alumnos.uta.cl";

const form = document.getElementById("admin-login-form");
const emailInput = document.getElementById("login-email");
const passInput = document.getElementById("login-password");
const msgEl = document.getElementById("login-msg");

function setMsg(texto, tipo = "") {
  msgEl.textContent = texto;
  msgEl.style.color = tipo === "error" ? "#ff7070" : "#7cf38c";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMsg("Iniciando sesión...");

  const email = emailInput.value.trim();
  const password = passInput.value;

  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    setMsg("Este correo no está autorizado como admin.", "error");
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error("Error login admin:", error);
    setMsg("Credenciales incorrectas.", "error");
    return;
  }

  setMsg("Login correcto, redirigiendo...");
  // ir al panel admin
    window.location.href = "./admin-productos.html";


});
