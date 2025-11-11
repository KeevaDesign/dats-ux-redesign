/**
 * Auto-Save Functionality
 * Debounced saving for form fields marked with data-autosave="true"
 */

class AutoSave {
  constructor(options = {}) {
    this.debounceDelay = options.debounceDelay || 1000;
    this.statusElement = document.querySelector(".auto-save-status");
    this.saveEndpoint = options.saveEndpoint || "/api/templates/autosave";
    this.debounceTimer = null;

    this.init();
  }

  init() {
    // Find all fields with data-autosave
    const autoSaveFields = document.querySelectorAll('[data-autosave="true"]');

    autoSaveFields.forEach((field) => {
      field.addEventListener("input", () => this.handleInput(field));
      field.addEventListener("change", () => this.handleInput(field));
    });
  }

  handleInput(field) {
    // Clear existing timer
    clearTimeout(this.debounceTimer);

    // Update status to "saving"
    this.updateStatus("saving");

    // Set new timer
    this.debounceTimer = setTimeout(() => {
      this.saveField(field);
    }, this.debounceDelay);
  }

  async saveField(field) {
    const formData = {
      fieldName: field.name,
      value: field.value,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(this.saveEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRF-Token": document.querySelector('meta[name="csrf-token"]')
            .content,
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        this.updateStatus("saved");
      } else {
        this.updateStatus("error");
      }
    } catch (error) {
      console.error("Auto-save failed:", error);
      this.updateStatus("error");
    }
  }

  updateStatus(status) {
    if (!this.statusElement) return;

    const statusMessages = {
      saving: '<i class="icon-loader"></i> Saving...',
      saved: '<i class="icon-check-circle"></i> All changes saved',
      error: '<i class="icon-alert-circle"></i> Save failed. Please try again.',
    };

    this.statusElement.className = `auto-save-status ${status}`;
    this.statusElement.innerHTML = statusMessages[status];

    // Auto-hide error message after 5 seconds
    if (status === "error") {
      setTimeout(() => {
        this.updateStatus("saved");
      }, 5000);
    }
  }
}

// Initialize auto-save when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new AutoSave({
    debounceDelay: 1000,
    saveEndpoint: "/api/templates/autosave",
  });
});
