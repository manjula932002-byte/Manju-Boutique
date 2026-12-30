// Manju Boutique — Admin Login Script

document.addEventListener("DOMContentLoaded", async () => {
  const loginForm = document.getElementById("login-form");
  const loginFeedback = document.getElementById("login-feedback");

  if (!window.supabaseClient) {
    loginFeedback.textContent =
      "Supabase is not configured. Please update supabase-config.js first.";
    loginFeedback.className = "form-feedback error";
    return;
  }

  // Redirect if already signed in
  const { data: sessionData } = await window.supabaseClient.auth.getSession();
  if (sessionData && sessionData.session) {
    window.location.href = "admin.html";
    return;
  }

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("admin-email").value.trim();
    const password = document.getElementById("admin-password").value;
    const submitBtn = loginForm.querySelector('button[type="submit"]');

    if (!email || !password) {
      loginFeedback.textContent = "Please enter both email and password.";
      loginFeedback.className = "form-feedback error";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Signing in...";
    loginFeedback.textContent = "";

    try {
      const { error } = await window.supabaseClient.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      window.location.href = "admin.html";
    } catch (err) {
      loginFeedback.textContent = err.message || "Invalid login credentials.";
      loginFeedback.className = "form-feedback error";
      submitBtn.disabled = false;
      submitBtn.textContent = "Sign In";
    }
  });
});
