const products = [
  {
    name: "Perfumes",
    origin: "A WORLD OF FRAGRANCE",
    description: "Explore fragrance sourcing opportunities and potential supplier partnerships aligned with evolving buyer needs across retail, hospitality, and private-label markets.",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1100&q=85",
    alt: "Unbranded amber fragrance bottle in warm natural light",
  },
  {
    name: "Coffee",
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
  copy.append(title, description);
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
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("open");
  }
});

document.querySelector("#current-year").textContent = String(new Date().getFullYear());

const inquiryForm = document.querySelector("#inquiry-form");
const formFeedback = document.querySelector("#form-feedback");
const productSelect = inquiryForm.elements.namedItem("product");

productGrid.addEventListener("click", (event) => {
  const inquiryLink = event.target.closest("[data-product]");
  if (inquiryLink) {
    productSelect.value = inquiryLink.dataset.product;
  }
});

inquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!inquiryForm.reportValidity()) {
    formFeedback.textContent = "Please check the highlighted fields and try again.";
    formFeedback.classList.add("visible", "error");
    return;
  }

  formFeedback.textContent =
    "Your details pass the required-field checks, but this demo is not connected and nothing was sent.";
  formFeedback.classList.add("visible");
  formFeedback.classList.remove("error");
});
