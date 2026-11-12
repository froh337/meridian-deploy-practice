const products = window.meridianProducts;

const productGrid = document.querySelector("#product-grid");
const seenCategories = new Set();
const homepageProducts = products.filter((product) => {
  if (seenCategories.has(product.category)) {
    return false;
  }

  seenCategories.add(product.category);
  return true;
});

for (const product of homepageProducts) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";
  const image = document.createElement("img");
  image.className = "product-image";
  image.src = product.image;
  image.alt = product.imageAlt;
  image.loading = "lazy";
  const badge = document.createElement("span");
  badge.className = "product-badge";
  badge.textContent = "EXAMPLE PRODUCT";
  imageWrap.append(image, badge);

  const detail = document.createElement("div");
  detail.className = "product-detail";
  const copy = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = product.category;
  const description = document.createElement("p");
  description.textContent = product.description;
  const categoryLink = document.createElement("a");
  categoryLink.className = "product-category-link";
  categoryLink.href = product.categoryUrl;
  categoryLink.setAttribute("aria-label", `Explore ${product.category}`);
  categoryLink.textContent = "Explore category";
  const categoryArrow = document.createElement("span");
  categoryArrow.setAttribute("aria-hidden", "true");
  categoryArrow.textContent = "↗";
  categoryLink.append(" ", categoryArrow);
  copy.append(title, description, categoryLink);
  const inquiryLink = document.createElement("a");
  inquiryLink.className = "product-inquiry-link";
  inquiryLink.href = "#inquiry";
  inquiryLink.dataset.product = product.category;
  inquiryLink.setAttribute("aria-label", `Inquire about ${product.category}`);
  inquiryLink.textContent = "Make an inquiry";
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  inquiryLink.append(" ", arrow);
  detail.append(copy, inquiryLink);

  card.append(imageWrap, detail);
  productGrid.append(card);
}

const navigation = document.querySelector("#primary-navigation");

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
const inquiryParameters = new URLSearchParams(window.location.search);
const requestedCategory = inquiryParameters.get("product");
if ([...productSelect.options].some((option) => option.value === requestedCategory)) {
  productSelect.value = requestedCategory;
}
const requestedProductId = inquiryParameters.get("item");
const selectedProduct = products.find(
  (product) =>
    product.id === requestedProductId && product.category === requestedCategory,
);
const requestedGroupId =
  inquiryParameters.get("group") ?? inquiryParameters.get("coffeeGroup");
const selectedProductGroup = window.meridianProductGroups?.find(
  (group) =>
    group.id === requestedGroupId &&
    group.category === requestedCategory &&
    group.visible !== false,
);
const messageField = inquiryForm.elements.namedItem("message");
let automaticProductLine = "";
let automaticProductLineStart = -1;
let automaticProductLineIntact = false;
let previousMessageValue = messageField.value;
if (selectedProduct || selectedProductGroup) {
  const selectedInquiryLines = [];
  if (selectedProduct) {
    selectedInquiryLines.push(`Selected product: ${selectedProduct.name}`);
  }
  if (selectedProductGroup) {
    selectedInquiryLines.push(
      `${selectedProductGroup.category} group of interest: ${selectedProductGroup.name}`,
    );
  }
  const selectedInquiryLine = selectedInquiryLines.join("\n");
  if (!messageField.value.includes(selectedInquiryLine)) {
    const separator = messageField.value ? "\n\n" : "";
    automaticProductLineStart = messageField.value.length + separator.length;
    messageField.value += `${separator}${selectedInquiryLine}`;
    automaticProductLine = selectedInquiryLine;
    automaticProductLineIntact = true;
    previousMessageValue = messageField.value;
  }
}
messageField.addEventListener("input", () => {
  if (!automaticProductLineIntact) {
    previousMessageValue = messageField.value;
    return;
  }

  const currentMessageValue = messageField.value;
  let commonPrefixLength = 0;
  while (
    commonPrefixLength < previousMessageValue.length &&
    commonPrefixLength < currentMessageValue.length &&
    previousMessageValue[commonPrefixLength] === currentMessageValue[commonPrefixLength]
  ) {
    commonPrefixLength += 1;
  }

  let commonSuffixLength = 0;
  while (
    commonSuffixLength < previousMessageValue.length - commonPrefixLength &&
    commonSuffixLength < currentMessageValue.length - commonPrefixLength &&
    previousMessageValue[previousMessageValue.length - 1 - commonSuffixLength] ===
      currentMessageValue[currentMessageValue.length - 1 - commonSuffixLength]
  ) {
    commonSuffixLength += 1;
  }

  const removedLength =
    previousMessageValue.length - commonPrefixLength - commonSuffixLength;
  const insertedLength =
    currentMessageValue.length - commonPrefixLength - commonSuffixLength;
  const automaticProductLineEnd =
    automaticProductLineStart + automaticProductLine.length;

  if (commonPrefixLength + removedLength <= automaticProductLineStart) {
    automaticProductLineStart += insertedLength - removedLength;
  } else if (commonPrefixLength < automaticProductLineEnd) {
    automaticProductLineIntact = false;
  }

  const lineStart = automaticProductLineStart;
  const lineEnd = lineStart + automaticProductLine.length;
  if (
    currentMessageValue.slice(lineStart, lineEnd) !== automaticProductLine ||
    (lineStart > 0 && currentMessageValue[lineStart - 1] !== "\n") ||
    (lineEnd < currentMessageValue.length && currentMessageValue[lineEnd] !== "\n")
  ) {
    automaticProductLineIntact = false;
  }

  previousMessageValue = currentMessageValue;
});
productSelect.addEventListener("change", () => {
  if (!automaticProductLine || productSelect.value === requestedCategory) {
    return;
  }

  if (automaticProductLineIntact) {
    const lineStart = automaticProductLineStart;
    const lineEnd = lineStart + automaticProductLine.length;
    const precedingNewlines =
      messageField.value.slice(Math.max(0, lineStart - 2), lineStart) === "\n\n"
        ? 2
        : lineStart > 0
          ? 1
          : 0;
    const followingNewlines =
      lineStart === 0 && messageField.value.slice(lineEnd, lineEnd + 2) === "\n\n"
        ? 2
        : lineStart === 0 && messageField.value[lineEnd] === "\n"
          ? 1
          : 0;

    messageField.value =
      messageField.value.slice(0, lineStart - precedingNewlines) +
      messageField.value.slice(lineEnd + followingNewlines);
  }
  automaticProductLine = "";
  automaticProductLineIntact = false;
});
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

const formStatusMessages = {
  400: "Please check your inquiry details and try again.",
  403: "Your request was blocked by our security checks. Please try again later.",
  404: "The inquiry service is currently unavailable. Please try again later.",
  500: "We couldn't send your inquiry right now. Please try again later.",
  502: "Email delivery is temporarily unavailable. Please try again later.",
};

function setFormFeedback(message, isError = false) {
  formFeedback.textContent = message;
  formFeedback.classList.add("visible");
  formFeedback.classList.toggle("error", isError);
}

inquiryForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = inquiryForm.querySelector('button[type="submit"]');
  if (submitButton.disabled) {
    return;
  }

  validationAttempted = true;
  const isValid = inquiryFields.map(validateInquiryField).every(Boolean);

  if (!isValid) {
    setFormFeedback("Please correct the highlighted fields.", true);
    inquiryForm.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  const inquiry = Object.fromEntries(
    inquiryFields.map((field) => [field.name, field.value.trim()]),
  );
  submitButton.disabled = true;
  inquiryForm.setAttribute("aria-busy", "true");
  setFormFeedback("Sending your inquiry...");

  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...inquiry,
        website: inquiryForm.elements.namedItem("website").value,
      }),
    });

    let result = null;
    try {
      result = await response.json();
    } catch {
      result = null;
    }

    if (!response.ok || result?.success !== true) {
      const errorMessage =
        formStatusMessages[response.status] ||
        "We couldn't send your inquiry right now. Please try again later.";
      setFormFeedback(errorMessage, true);
      return;
    }

    setFormFeedback("Your inquiry was sent successfully. We’ll be in touch soon.");
    inquiryForm.reset();
    validationAttempted = false;
    for (const field of inquiryFields) {
      field.setAttribute("aria-invalid", "false");
    }
  } catch {
    setFormFeedback(
      "We couldn't send your inquiry right now. Please check your connection and try again.",
      true,
    );
  } finally {
    submitButton.disabled = false;
    inquiryForm.removeAttribute("aria-busy");
  }
});
