const header = document.querySelector("[data-elevate]");
const nav = document.getElementById("primary-nav");
const toggle = document.querySelector(".nav-toggle");

function setHeaderState() {
  if (!header) return;
  const scrolled = window.scrollY > 6;
  header.style.boxShadow = scrolled ? "0 14px 28px rgba(26, 22, 34, 0.06)" : "none";
}

function setNavOpen(isOpen) {
  if (!nav || !toggle) return;
  nav.classList.toggle("is-open", isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
}

function closeNav() {
  setNavOpen(false);
}

function getHeaderOffset() {
  if (!header) return 0;
  return header.getBoundingClientRect().height + 10;
}

function scrollToHash(hash) {
  const target = document.querySelector(hash);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - getHeaderOffset();
  window.scrollTo({ top, behavior: "smooth" });
}

function wireNav() {
  if (!nav || !toggle) return;

  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    setNavOpen(!open);
  });

  nav.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      closeNav();
      scrollToHash(href);
      history.replaceState(null, "", href);
    });
  });

  document.addEventListener("click", (e) => {
    if (!nav.classList.contains("is-open")) return;
    const target = e.target;
    if (!(target instanceof Element)) return;
    if (target.closest("#primary-nav") || target.closest(".nav-toggle")) return;
    closeNav();
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeNav();
  });
}

function wireHashOnLoad() {
  if (!location.hash) return;
  const hash = location.hash;
  setTimeout(() => {
    scrollToHash(hash);
  }, 40);
}

function wireReveal() {
  const els = Array.from(document.querySelectorAll(".reveal"));
  if (els.length === 0) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    els.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -12% 0px" }
  );

  els.forEach((el) => io.observe(el));
}

function validateContactForm(values) {
  const errors = {};

  if (!values.name.trim()) errors.name = "Please enter your name.";
  if (!values.phone.trim()) errors.phone = "Please enter a phone number.";
  if (values.phone.trim() && values.phone.trim().length < 7) errors.phone = "Please enter a valid phone number.";
  if (!values.message.trim()) errors.message = "Please enter a message.";

  return errors;
}

function showFormErrors(form, errors) {
  form.querySelectorAll("[data-error-for]").forEach((el) => {
    const key = el.getAttribute("data-error-for");
    el.textContent = key && errors[key] ? errors[key] : "";
  });
}

function wireContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const success = form.querySelector(".form-success");

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const data = new FormData(form);
    const values = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      message: String(data.get("message") || ""),
    };

    const errors = validateContactForm(values);
    showFormErrors(form, errors);

    if (Object.keys(errors).length > 0) {
      if (success) success.hidden = true;
      return;
    }

    if (success) success.hidden = false;
    form.reset();
  });
}

window.addEventListener("scroll", setHeaderState, { passive: true });
setHeaderState();
wireNav();
wireHashOnLoad();
wireReveal();
wireContactForm();
