// Navigation toggle for mobile
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });

    // Close nav when a link is clicked (mobile)
    navLinks.addEventListener("click", (event) => {
      if (event.target.tagName === "A" && navLinks.classList.contains("open")) {
        navLinks.classList.remove("open");
      }
    });
  }

  // Smooth scrolling for on-page anchor links
  const internalLinks = document.querySelectorAll('a[href^="#"]');
  internalLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetId = link.getAttribute("href");
      if (!targetId || targetId === "#") return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        event.preventDefault();
        targetElement.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Contact form validation (only if present on page)
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    const nameInput = contactForm.querySelector("#name");
    const emailInput = contactForm.querySelector("#email");
    const messageInput = contactForm.querySelector("#message");

    const nameError = contactForm.querySelector("#name-error");
    const emailError = contactForm.querySelector("#email-error");
    const messageError = contactForm.querySelector("#message-error");

    contactForm.addEventListener("submit", (event) => {
      let hasError = false;

      // Simple helpers
      const setError = (el, errorEl, message) => {
        if (!el || !errorEl) return;
        errorEl.textContent = message;
        el.classList.toggle("input-error", Boolean(message));
      };

      const isEmpty = (value) => !value || !value.trim();

      // Name
      if (isEmpty(nameInput.value)) {
        setError(nameInput, nameError, "Please enter your name.");
        hasError = true;
      } else {
        setError(nameInput, nameError, "");
      }

      // Email
      if (isEmpty(emailInput.value)) {
        setError(emailInput, emailError, "Please enter your email.");
        hasError = true;
      } else {
        // Basic email pattern check
        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!pattern.test(emailInput.value.trim())) {
          setError(emailInput, emailError, "Please enter a valid email address.");
          hasError = true;
        } else {
          setError(emailInput, emailError, "");
        }
      }

      // Message
      if (isEmpty(messageInput.value)) {
        setError(messageInput, messageError, "Please enter your message.");
        hasError = true;
      } else {
        setError(messageInput, messageError, "");
      }

      if (hasError) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      alert("Thank you for your feedback! Your message has been recorded.");
      contactForm.reset();
    });
  }
});

