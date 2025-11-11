/**
 * Collapsible Section Management
 * Handles section expansion/collapse with accessibility
 */

class SectionManager {
  constructor() {
    this.sections = document.querySelectorAll(".form-section");
    this.init();
  }

  init() {
    this.sections.forEach((section) => {
      const header = section.querySelector(".section-header");
      const content = section.querySelector(".section-content");
      const toggle = header.querySelector(".section-toggle");

      // Click handler
      header.addEventListener("click", () => {
        this.toggleSection(header, content, toggle);
      });

      // Keyboard handler (Enter/Space)
      header.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.toggleSection(header, content, toggle);
        }
      });
    });
  }

  toggleSection(header, content, toggle) {
    const isExpanded = header.getAttribute("aria-expanded") === "true";

    // Update ARIA attribute
    header.setAttribute("aria-expanded", !isExpanded);

    // Toggle Bootstrap collapse
    const bsCollapse = new bootstrap.Collapse(content, {
      toggle: true,
    });

    // Update icon
    if (isExpanded) {
      toggle.classList.remove("icon-chevron-down");
      toggle.classList.add("icon-chevron-right");
    } else {
      toggle.classList.remove("icon-chevron-right");
      toggle.classList.add("icon-chevron-down");
    }
  }
}

// Initialize section management
document.addEventListener("DOMContentLoaded", () => {
  new SectionManager();
});

// Form submission handler
document
  .getElementById("templateForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    // Validate form
    if (!e.target.checkValidity()) {
      e.target.classList.add("was-validated");
      return;
    }

    // Show loading state
    const saveBtn = document.getElementById("saveBtn");
    const originalText = saveBtn.innerHTML;
    saveBtn.disabled = true;
    saveBtn.innerHTML =
      '<span class="spinner-border spinner-border-sm me-2"></span>Saving...';

    try {
      // Submit form data
      const formData = new FormData(e.target);
      const response = await fetch("/api/templates", {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        // Show success modal
        const successModal = new bootstrap.Modal(
          document.getElementById("successModal")
        );
        successModal.show();
      }
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save template. Please try again.");
    } finally {
      // Restore button state
      saveBtn.disabled = false;
      saveBtn.innerHTML = originalText;
    }
  });
