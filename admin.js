// Manju Boutique — Admin Dashboard Script

document.addEventListener("DOMContentLoaded", async () => {
  if (!window.supabaseClient) {
    window.location.href = "admin-login.html";
    return;
  }

  // Verify authenticated session
  const { data: sessionData } = await window.supabaseClient.auth.getSession();
  if (!sessionData || !sessionData.session) {
    window.location.href = "admin-login.html";
    return;
  }

  // Logout
  document.getElementById("logout-btn").addEventListener("click", async () => {
    await window.supabaseClient.auth.signOut();
    window.location.href = "admin-login.html";
  });

  // Tab switching
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanels = document.querySelectorAll(".tab-panel");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  // =========================================================================
  // Phase 2: Customer Enquiries
  // =========================================================================
  const enquiriesTbody = document.getElementById("enquiries-tbody");

  const loadEnquiries = async () => {
    const { data, error } = await window.supabaseClient
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      enquiriesTbody.innerHTML = `<tr><td colspan="6">Error loading enquiries: ${error.message}</td></tr>`;
      return;
    }

    if (!data || data.length === 0) {
      enquiriesTbody.innerHTML = `<tr><td colspan="6">No customer enquiries yet.</td></tr>`;
      return;
    }

    enquiriesTbody.innerHTML = "";
    data.forEach((item) => {
      const tr = document.createElement("tr");
      const dateStr = new Date(item.created_at).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      tr.innerHTML = `
        <td>${dateStr}</td>
        <td><strong>${escapeHtml(item.name)}</strong></td>
        <td>${escapeHtml(item.interest)}</td>
        <td>${escapeHtml(item.message)}</td>
        <td>
          <select class="status-select" data-id="${item.id}">
            <option value="New" ${item.status === "New" ? "selected" : ""}>New</option>
            <option value="Contacted" ${item.status === "Contacted" ? "selected" : ""}>Contacted</option>
            <option value="Completed" ${item.status === "Completed" ? "selected" : ""}>Completed</option>
          </select>
        </td>
        <td>
          <button class="btn-sm btn-danger delete-enquiry-btn" data-id="${item.id}">Delete</button>
        </td>
      `;
      enquiriesTbody.appendChild(tr);
    });

    // Status update listeners
    document.querySelectorAll(".status-select").forEach((select) => {
      select.addEventListener("change", async (e) => {
        const id = e.target.dataset.id;
        const status = e.target.value;
        const { error: updateErr } = await window.supabaseClient
          .from("enquiries")
          .update({ status })
          .eq("id", id);

        if (updateErr) {
          alert("Failed to update status: " + updateErr.message);
        }
      });
    });

    // Delete enquiry listeners
    document.querySelectorAll(".delete-enquiry-btn").forEach((btn) => {
      btn.addEventListener("click", async (e) => {
        const id = e.target.dataset.id;
        if (!confirm("Delete this customer enquiry?")) return;

        const { error: delErr } = await window.supabaseClient
          .from("enquiries")
          .delete()
          .eq("id", id);

        if (delErr) {
          alert("Failed to delete enquiry: " + delErr.message);
        } else {
          loadEnquiries();
        }
      });
    });
  };

  // =========================================================================
  // Phase 3: Products & Gallery
  // =========================================================================
  const productForm = document.getElementById("product-form");
  const productFeedback = document.getElementById("product-feedback");
  const productsGrid = document.getElementById("admin-products-grid");
  const productCancelBtn = document.getElementById("product-cancel-btn");
  const productFormTitle = document.getElementById("product-form-title");

  const resetProductForm = () => {
    productForm.reset();
    document.getElementById("product-id").value = "";
    document.getElementById("product-existing-image").value = "";
    productFormTitle.textContent = "Add New Design";
    productCancelBtn.style.display = "none";
  };

  productCancelBtn.addEventListener("click", resetProductForm);

  const loadProducts = async () => {
    const { data, error } = await window.supabaseClient
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      productsGrid.innerHTML = `<p>Error loading designs: ${error.message}</p>`;
      return;
    }

    if (!data || data.length === 0) {
      productsGrid.innerHTML = `<p>No designs added yet. Use the form to add your first boutique design.</p>`;
      return;
    }

    productsGrid.innerHTML = "";
    data.forEach((product) => {
      const card = document.createElement("div");
      card.className = "admin-product-card";
      card.innerHTML = `
        <img src="${escapeHtml(product.image_url)}" alt="${escapeHtml(product.name)}" />
        <div class="admin-product-body">
          <span class="gallery-cat" style="color: var(--maroon);">${escapeHtml(product.category)}</span>
          <h3 style="font-size:1.2rem; margin: 0.25rem 0;">${escapeHtml(product.name)}</h3>
          <p style="font-weight:600; color: var(--maroon-dark);">₹${Number(product.price).toLocaleString("en-IN")}</p>
          <p style="font-size:0.85rem; color: var(--text-muted); margin-top:0.3rem;">${escapeHtml(product.description)}</p>
          <div class="admin-product-actions">
            <button class="btn-sm btn-edit edit-product-btn">Edit</button>
            <button class="btn-sm btn-danger delete-product-btn">Delete</button>
          </div>
        </div>
      `;

      card.querySelector(".edit-product-btn").addEventListener("click", () => {
        document.getElementById("product-id").value = product.id;
        document.getElementById("product-name").value = product.name;
        document.getElementById("product-category").value = product.category;
        document.getElementById("product-price").value = product.price;
        document.getElementById("product-description").value = product.description;
        document.getElementById("product-existing-image").value = product.image_url;
        productFormTitle.textContent = "Edit Design";
        productCancelBtn.style.display = "block";
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      card.querySelector(".delete-product-btn").addEventListener("click", async () => {
        if (!confirm(`Delete "${product.name}"?`)) return;
        const { error: delErr } = await window.supabaseClient
          .from("products")
          .delete()
          .eq("id", product.id);

        if (delErr) {
          alert("Failed to delete design: " + delErr.message);
        } else {
          loadProducts();
        }
      });

      productsGrid.appendChild(card);
    });
  };

  productForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("product-id").value;
    const name = document.getElementById("product-name").value.trim();
    const category = document.getElementById("product-category").value;
    const price = document.getElementById("product-price").value;
    const description = document.getElementById("product-description").value.trim();
    const imageFile = document.getElementById("product-image").files[0];
    let imageUrl = document.getElementById("product-existing-image").value;

    if (!name || !category || !price || !description) {
      productFeedback.textContent = "Please fill in all required fields.";
      productFeedback.className = "form-feedback error";
      return;
    }

    if (!id && !imageFile) {
      productFeedback.textContent = "Please select an image for the new design.";
      productFeedback.className = "form-feedback error";
      return;
    }

    const submitBtn = document.getElementById("product-submit-btn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Saving...";
    productFeedback.textContent = "";

    try {
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

        const { error: uploadErr } = await window.supabaseClient.storage
          .from("boutique-images")
          .upload(fileName, imageFile);

        if (uploadErr) throw uploadErr;

        const { data: urlData } = window.supabaseClient.storage
          .from("boutique-images")
          .getPublicUrl(fileName);

        imageUrl = urlData.publicUrl;
      }

      if (id) {
        const { error: updateErr } = await window.supabaseClient
          .from("products")
          .update({ name, category, price: Number(price), description, image_url: imageUrl })
          .eq("id", id);
        if (updateErr) throw updateErr;
      } else {
        const { error: insertErr } = await window.supabaseClient
          .from("products")
          .insert([{ name, category, price: Number(price), description, image_url: imageUrl }]);
        if (insertErr) throw insertErr;
      }

      productFeedback.textContent = "Design saved successfully!";
      productFeedback.className = "form-feedback success";
      resetProductForm();
      loadProducts();
    } catch (err) {
      productFeedback.textContent = err.message || "Failed to save design.";
      productFeedback.className = "form-feedback error";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Save Design";
    }
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  loadEnquiries();
  loadProducts();
});
