document.addEventListener("DOMContentLoaded", () => {
  const year = document.querySelector("[data-current-year]");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const toggle = document.querySelector(".nav-toggle");
  const navigation = document.querySelector("#primary-nav");

  if (toggle && navigation) {
    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isOpen));
      navigation.classList.toggle("is-open", !isOpen);
    });
  }

  const serviceParameter = new URLSearchParams(window.location.search).get("service");
  const serviceSelect = document.querySelector("#service");

  if (serviceParameter && serviceSelect) {
    const matchingOption = [...serviceSelect.options].find(
      (option) => option.value === serviceParameter
    );

    if (matchingOption) {
      serviceSelect.value = matchingOption.value;
    }
  }

  const enquiryForm = document.querySelector("#project-form");

  if (enquiryForm) {
    enquiryForm.addEventListener("submit", async (event) => {
      event.preventDefault();

      const status = document.querySelector("#form-status");
      const submitButton = enquiryForm.querySelector('button[type="submit"]');

      if (!enquiryForm.checkValidity()) {
        enquiryForm.reportValidity();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Submitting...";

      try {
        const formData = new FormData(enquiryForm);
        const response = await fetch(enquiryForm.action, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams(formData)
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "The enquiry could not be submitted.");
        }

        enquiryForm.reset();
        status.className = "form-status is-success";
        status.textContent = result.notification?.sent
          ? result.message
          : `${result.message} Email notification is pending because delivery is not yet configured or could not be completed.`;
      } catch (error) {
        status.className = "form-status is-error";
        status.textContent = error.message;
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit project request";
      }
    });
  }
});
