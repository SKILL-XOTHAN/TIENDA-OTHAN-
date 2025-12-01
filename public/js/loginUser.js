import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

// ELEMENTOS DOM
const emailInput = document.getElementById("login-email");
const passInput = document.getElementById("login-password");
const btnLogin = document.getElementById("btn-login");
const msg = document.getElementById("login-msg");

// Mostrar mensaje
function showMsg(text, type = "ok") {
  msg.textContent = text;
  msg.style.color = type === "error" ? "#ff7070" : "#7cf38c";
}

// LOGIN
btnLogin.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passInput.value.trim();

  if (!email || !password) {
    showMsg("Completa todos los campos.", "error");
    return;
  }

  showMsg("Procesando...");

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    console.error(error);
    showMsg("Credenciales incorrectas.", "error");
    return;
  }

  showMsg("Ingreso correcto. Redirigiendo...");

  // Redirigir al home
  setTimeout(() => {
    window.location.href = "/public/html/index.html";
  }, 1200);
});
