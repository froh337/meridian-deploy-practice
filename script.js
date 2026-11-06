const products = [
  {
    name: "Perfumes",
    categoryUrl: "/products/perfumes/",
    origin: "A WORLD OF FRAGRANCE",
    description: "Explore fragrance sourcing opportunities and potential supplier partnerships aligned with evolving buyer needs across retail, hospitality, and private-label markets.",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1100&q=85",
    alt: "Unbranded amber fragrance bottle in warm natural light",
  },
  {
    name: "Coffee",
    categoryUrl: "/products/coffee/",
    origin: "GROWN WITH PURPOSE",
    description: "Explore coffee sourcing opportunities and potential producer partnerships that align with buyer needs across specialty retail, food service, and international markets.",
    image: "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1100&q=85",
    alt: "Freshly brewed coffee served in a ceramic cup",
  },
];

const productGrid = document.querySelector("#product-grid");

for (const product of products) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";
  const image = document.createElement("img");
  image.className = "product-image";
  image.src = product.image;
  image.alt = product.alt;
  image.loading = "lazy";
  const badge = document.createElement("span");
  badge.className = "product-badge";
  badge.textContent = product.origin;
  imageWrap.append(image, badge);

  const detail = document.createElement("div");
  detail.className = "product-detail";
  const copy = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = product.name;
  const description = document.createElement("p");
  description.textContent = product.description;
  const categoryLink = document.createElement("a");
  categoryLink.className = "product-category-link";
  categoryLink.href = product.categoryUrl;
  categoryLink.setAttribute("aria-label", `Explore ${product.name}`);
  categoryLink.textContent = "Explore category";
  const categoryArrow = document.createElement("span");
  categoryArrow.setAttribute("aria-hidden", "true");
  categoryArrow.textContent = "↗";
  categoryLink.append(" ", categoryArrow);
  copy.append(title, description, categoryLink);
  const inquiryLink = document.createElement("a");
  inquiryLink.className = "product-inquiry-link";
  inquiryLink.href = "#inquiry";
  inquiryLink.dataset.product = product.name;
  inquiryLink.setAttribute("aria-label", `Inquire about ${product.name}`);
  inquiryLink.textContent = "Make an inquiry";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  inquiryLink.append(" ", arrow);
  detail.append(copy, inquiryLink);

  card.append(imageWrap, detail);
  productGrid.append(card);
}

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");

  if (!link) {
    return;
  }

  const isPlainClick =
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey;

  if (
    window.matchMedia("(max-width: 680px)").matches &&
    link.hash &&
    isPlainClick
  ) {
    const section = document.getElementById(link.hash.slice(1));
    const target =
      section?.id === "approach"
        ? section.querySelector(".approach-visual")
        : section?.querySelector(".section-label");

    if (target) {
      event.preventDefault();
      if (window.location.hash !== link.hash) {
        window.history.pushState(null, "", link.hash);
      }
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  } else if (
    window.matchMedia("(min-width: 681px)").matches &&
    ["#about", "#products"].includes(link.hash) &&
    isPlainClick
  ) {
    const target = document.getElementById(link.hash.slice(1));

    if (target) {
      event.preventDefault();
      if (window.location.hash !== link.hash) {
        window.history.pushState(null, "", link.hash);
      }
      window.scrollTo({
        top: window.scrollY + target.getBoundingClientRect().top - 15,
        behavior: "smooth",
      });
    }
  }

  menuToggle.setAttribute("aria-expanded", "false");
  navigation.classList.remove("open");
});

const backToTop = document.querySelector(".back-top");
backToTop.addEventListener("click", (event) => {
  event.preventDefault();
  if (window.location.hash !== backToTop.hash) {
    window.history.pushState(null, "", backToTop.hash);
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const inquiryForm = document.querySelector("#inquiry-form");
const formFeedback = document.querySelector("#form-feedback");
const productSelect = inquiryForm.elements.namedItem("product");
const requestedProduct = new URLSearchParams(window.location.search).get("product");
if ([...productSelect.options].some((option) => option.value === requestedProduct)) {
  productSelect.value = requestedProduct;
}
const inquiryFields = [...inquiryForm.querySelectorAll("input:not([name='website']), select, textarea")];
const inquiryFieldLabels = {
  company: "company name",
  contact: "contact person",
  email: "business email",
  country: "country",
  product: "product of interest",
  message: "inquiry details",
};
let validationAttempted = false;

function validateInquiryField(field) {
  const error = document.querySelector(`#${field.getAttribute("aria-describedby")}`);
  const value = field.value.trim();
  let message = "";

  if (!value) {
    message =
      field.name === "product"
        ? "Please select a product of interest."
        : `Please enter your ${inquiryFieldLabels[field.name]}.`;
  } else if (field.validity.typeMismatch) {
    message = "Please enter a valid business email address.";
  } else if (field.validity.tooShort) {
    message = `Please enter at least ${field.minLength} characters.`;
  }

  field.setAttribute("aria-invalid", String(Boolean(message)));
  error.textContent = message;
  return !message;
}

for (const field of inquiryFields) {
  const revalidateIfNeeded = () => {
    if (validationAttempted || field.getAttribute("aria-invalid") === "true") {
      validateInquiryField(field);
    }
  };
  field.addEventListener("input", revalidateIfNeeded);
  field.addEventListener("change", revalidateIfNeeded);
}

productGrid.addEventListener("click", (event) => {
  const inquiryLink = event.target.closest("[data-product]");
  if (inquiryLink) {
    productSelect.value = inquiryLink.dataset.product;
    if (validationAttempted || productSelect.getAttribute("aria-invalid") === "true") {
      validateInquiryField(productSelect);
    }
  }
});

inquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  validationAttempted = true;
  const isValid = inquiryFields.map(validateInquiryField).every(Boolean);

  if (!isValid) {
    formFeedback.textContent = "Please correct the highlighted fields.";
    formFeedback.classList.add("visible", "error");
    inquiryForm.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const submitButton = inquiryForm.querySelector('button[type="submit"]');
  const inquiry = Object.fromEntries(
    inquiryFields.map((field) => [field.name, field.value.trim()]),
  );
  submitButton.disabled = true;
  inquiryForm.setAttribute("aria-busy", "true");
  formFeedback.textContent = "Sending your inquiry...";
  formFeedback.classList.add("visible");
  formFeedback.classList.remove("error");

  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...inquiry,
        website: inquiryForm.elements.namedItem("website").value,
      }),
    });
    const result = await response.json().catch(() => null);

    if (!response.ok || result?.success !== true) {
      formFeedback.textContent =
        response.status === 400
          ? "Please check your inquiry details and try again."
          : "We couldn't send your inquiry right now. Please try again later.";
      formFeedback.classList.add("error");
      return;
    }

    formFeedback.textContent = "Your inquiry was sent successfully. We’ll be in touch soon.";
    inquiryForm.reset();
    validationAttempted = false;
    for (const field of inquiryFields) {
      field.setAttribute("aria-invalid", "false");
    }
  } catch {
    formFeedback.textContent = "We couldn't send your inquiry right now. Please check your connection and try again.";
    formFeedback.classList.add("error");
  } finally {
    submitButton.disabled = false;
    inquiryForm.removeAttribute("aria-busy");
  }
});
