const productData = window.meridianProducts;
const categoryGrid = document.querySelector("#category-product-grid");
const productDetail = document.querySelector("#product-detail");

function createArrow() {
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  return arrow;
}

function createProductImage(product) {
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
  return imageWrap;
}

function createCategoryCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";
  card.append(createProductImage(product));

  const detail = document.createElement("div");
  detail.className = "product-detail";
  const copy = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = product.name;
  const description = document.createElement("p");
  description.textContent = product.description;
  const productLink = document.createElement("a");
  productLink.className = "product-category-link";
  productLink.href = product.detailUrl;
  productLink.setAttribute("aria-label", `View ${product.name}`);
  productLink.textContent = "View product";
  productLink.append(" ", createArrow());
  copy.append(title, description, productLink);

  const inquiryLink = document.createElement("a");
  inquiryLink.className = "product-inquiry-link category-inquiry-link";
  inquiryLink.href = `/?product=${encodeURIComponent(product.category)}#inquiry`;
  inquiryLink.textContent = `Ask about ${product.category}`;
  inquiryLink.append(" ", createArrow());

  detail.append(copy, inquiryLink);
  card.append(detail);
  return card;
}

function createSpecificationList(specifications) {
  const list = document.createElement("dl");
  list.className = "product-specifications";

  for (const specification of specifications) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    term.textContent = specification.name;
    const value = document.createElement("dd");
    value.textContent = specification.value;
    row.append(term, value);
    list.append(row);
  }

  return list;
}

function createProductDetail(product) {
  const layout = document.createElement("div");
  layout.className = "product-page-layout";
  layout.append(createProductImage(product));

  const copy = document.createElement("div");
  copy.className = "product-page-copy";
  const title = document.createElement("h1");
  title.className = "product-page-title";
  title.textContent = product.name;
  const description = document.createElement("p");
  description.className = "product-page-description";
  description.textContent = product.description;
  copy.append(title, description);

  if (product.specifications?.length) {
    copy.append(createSpecificationList(product.specifications));
  }

  const inquiryLink = document.createElement("a");
  const parameters = new URLSearchParams({
    product: product.category,
    item: product.id,
  });
  inquiryLink.className = "button button-accent product-page-inquiry";
  inquiryLink.href = `/?${parameters.toString()}#inquiry`;
  inquiryLink.textContent = "Business Inquiry";
  inquiryLink.append(" ", createArrow());
  copy.append(inquiryLink);

  layout.append(copy);
  return layout;
}

if (categoryGrid) {
  const category = document.body.dataset.category;
  const categoryProducts = productData.filter((product) => product.category === category);
  categoryGrid.replaceChildren(...categoryProducts.map(createCategoryCard));
}

if (productDetail) {
  const product = productData.find(
    (item) => item.id === document.body.dataset.productId,
  );

  if (product) {
    document.title = `${product.name} — Meridian World`;
    document.querySelector("#product-breadcrumb").textContent = product.name;
    productDetail.append(createProductDetail(product));
  } else {
    const message = document.createElement("p");
    message.textContent = "This example product could not be found.";
    productDetail.append(message);
  }
}
