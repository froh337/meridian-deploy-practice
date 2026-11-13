const productData = window.meridianProducts;
const categoryGrid = document.querySelector("#category-product-grid");
const productDetail = document.querySelector("#product-detail");

function createArrow() {
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  return arrow;
}

function createProductImage(product, badgeText = "EXAMPLE PRODUCT") {
  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";

  const image = document.createElement("img");
  image.className = "product-image";
  image.src = product.image;
  image.alt = product.imageAlt;
  image.loading = "lazy";

  const badge = document.createElement("span");
  badge.className = "product-badge";
  badge.textContent = badgeText;

  imageWrap.append(image, badge);
  return imageWrap;
}

function createCategoryCard(product, group = null) {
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
  const inquiryParameters = new URLSearchParams({ product: product.category });
  if (group) {
    inquiryParameters.set("item", product.id);
    inquiryParameters.set("group", group.id);
  }
  inquiryLink.href = `/?${inquiryParameters.toString()}#inquiry`;
  inquiryLink.textContent = group
    ? `Ask about ${product.name}`
    : `Ask about ${product.category}`;
  inquiryLink.append(" ", createArrow());

  detail.append(copy, inquiryLink);
  card.append(detail);
  return card;
}

function createProductGroupCard(group) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";
  const image = document.createElement("img");
  image.className = "product-image";
  image.src = group.image;
  image.alt = group.imageAlt;
  image.loading = "lazy";
  const badge = document.createElement("span");
  badge.className = "product-badge";
  badge.textContent = "ILLUSTRATIVE GROUP";
  imageWrap.append(image, badge);
  card.append(imageWrap);

  const detail = document.createElement("div");
  detail.className = "product-detail";
  const copy = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = group.name;
  const description = document.createElement("p");
  description.textContent = group.detailDescription;
  const productsLink = document.createElement("a");
  productsLink.className = "product-category-link";
  productsLink.href = group.detailUrl;
  productsLink.setAttribute("aria-label", `View products in ${group.name}`);
  productsLink.textContent = "View Products";
  productsLink.append(" ", createArrow());
  copy.append(title, description, productsLink);
  detail.append(copy);
  card.append(detail);
  return card;
}

function createProductGroupDetail(group) {
  const layout = document.createElement("div");
  layout.className = "product-page-layout";
  layout.append(createProductImage(group, "ILLUSTRATIVE GROUP"));

  const copy = document.createElement("div");
  copy.className = "product-page-copy";
  const title = document.createElement("h1");
  title.className = "product-page-title";
  title.textContent = group.name;
  copy.append(title);
  const illustrativeNote = document.createElement("p");
  illustrativeNote.className = "category-example-note";
  illustrativeNote.textContent =
    "Illustrative group only; this is not a confirmed product or supplier offer, and availability is not implied.";
  copy.append(illustrativeNote);
  const description = document.createElement("p");
  description.className = "product-page-description";
  description.textContent = group.detailDescription;
  copy.append(description);
  layout.append(copy);

  const groupProducts = productData.filter(
    (product) => product.category === group.category && product.groupId === group.id,
  );
  if (groupProducts.length) {
    const productGrid = document.createElement("div");
    productGrid.className = "product-grid category-grid product-group-products-grid";
    productGrid.append(...groupProducts.map((product) => createCategoryCard(product, group)));
    layout.append(productGrid);
  } else {
    const message = document.createElement("p");
    message.className = "product-page-description";
    message.textContent = "Products coming soon.";
    copy.append(message);
  }

  const parameters = new URLSearchParams({
    product: group.category,
    group: group.id,
  });
  const inquiryLink = document.createElement("a");
  inquiryLink.className = "button button-accent product-group-inquiry";
  inquiryLink.href = `/?${parameters.toString()}#inquiry`;
  inquiryLink.textContent = `Ask about ${group.name}`;
  inquiryLink.append(" ", createArrow());

  copy.append(inquiryLink);
  const categoryLink = document.querySelector("#product-group-category-link");
  const backLink = document.querySelector("#product-group-back-link");
  categoryLink.href = `/products/${group.category.toLowerCase().replace(/\s+/g, "-")}/`;
  categoryLink.textContent = group.category;
  backLink.href = categoryLink.href;
  backLink.firstChild.textContent = `Back to ${group.category} `;
  return layout;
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
  const visibleGroups = (window.meridianProductGroups ?? []).filter(
    (group) => group.category === category && group.visible !== false,
  );
  if (visibleGroups.length) {
    const cards = visibleGroups.map(createProductGroupCard);
    if (document.body.dataset.showUngroupedProducts === "true") {
      const categoryProducts = productData.filter(
        (product) => product.category === category && !product.groupId,
      );
      cards.push(...categoryProducts.map(createCategoryCard));
    }
    categoryGrid.replaceChildren(...cards);
  } else {
    const categoryProducts = productData.filter(
      (product) => product.category === category && !product.groupId,
    );
    categoryGrid.replaceChildren(...categoryProducts.map(createCategoryCard));
  }
}

const productGroupDetail = document.querySelector("#product-group-detail");
if (productGroupDetail) {
  const groupId = new URLSearchParams(window.location.search).get("group");
  const group = (window.meridianProductGroups ?? []).find(
    (item) => item.id === groupId && item.visible !== false,
  );

  if (group) {
    document.title = `${group.name} — Meridian World`;
    document.querySelector("#product-group-breadcrumb").textContent = group.name;
    productGroupDetail.append(createProductGroupDetail(group));
  } else {
    const message = document.createElement("p");
    message.textContent = "This illustrative group could not be found.";
    productGroupDetail.append(message);
  }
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
