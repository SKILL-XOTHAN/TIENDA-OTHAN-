import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = "https://njxncppzeoeikvvmcisu.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5qeG5jcHB6ZW9laWt2dm1jaXN1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM1ODU4NjYsImV4cCI6MjA3OTE2MTg2Nn0.TyQhg9UKbo_K7Zdb0cmG38mgWXVUb-vM8X785KTlaBk";

const supabase = createClient(supabaseUrl, supabaseKey);

const emailInput = document.getElementById("reg-email");
const passInput = document.getElementById("reg-password");
const btnRegister = document.getElementById("btn-register");
const msg = document.getElementById("reg-msg");

function showMsg(text, type = "ok") {
  msg.textContent = text;
  msg.style.color = type === "error" ? "#ff7070" : "#7cf38c";
}

btnRegister.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passInput.value.trim();

  if (!email || !password) {
    showMsg("Completa todos los campos.", "error");
    return;
  }

  showMsg("Creando cuenta...");

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    console.error(error);
    showMsg("Error al registrar: " + error.message, "error");
    return;
  }

  showMsg("Cuenta creada. Revisa tu correo para confirmar.");
});
