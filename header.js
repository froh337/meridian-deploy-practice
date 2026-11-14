(() => {
  const headerMount = document.querySelector("[data-site-header]");

  if (!headerMount) {
    throw new Error("The shared site header mount point is missing.");
  }

  const isHomePage =
    window.location.pathname === "/" || window.location.pathname === "/index.html";
  const isAboutPage = window.location.pathname.startsWith("/about/");
  const isProductsPage = window.location.pathname.startsWith("/products/");
  const homeHref = (fragment) => (isHomePage ? fragment : `/${fragment}`);
  const activePage = isHomePage ? "home" : isAboutPage ? "about" : isProductsPage ? "products" : "";
  const aboutHref = isHomePage ? "#about" : isAboutPage ? "/about/" : "/#about";
  const navLink = (label, href, page) => {
    const active = page === activePage;
    const destination = new URL(href, window.location.href);
    const isCurrentPage =
      active &&
      destination.pathname === window.location.pathname &&
      destination.search === window.location.search;
    return `<a class="nav-link${active ? " active" : ""}" href="${href}"${
      isCurrentPage ? ' aria-current="page"' : ""
    }>${label}</a>`;
  };

  headerMount.outerHTML = `
    <header class="site-header">
      <a class="brand" href="${homeHref("#home")}" aria-label="Meridian World home">
        <span class="brand-mark" aria-hidden="true">M</span>
        <span class="brand-name">MERIDIAN<span>WORLD</span></span>
      </a>

      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
        <span class="sr-only">Toggle navigation</span>
        <span></span>
        <span></span>
      </button>

      <nav class="navigation" id="primary-navigation" aria-label="Main navigation">
        ${navLink("Home", homeHref("#home"), "home")}
        ${navLink("About Us", aboutHref, "about")}
        ${navLink("Products", isHomePage ? "#products" : "/#products", "products")}
        ${navLink("How We Work", isHomePage ? "#approach" : "/#approach")}
        ${navLink("Business Partners", isHomePage ? "#partners" : "/#partners")}
        ${navLink("Business Inquiry", isHomePage ? "#inquiry" : "/#inquiry")}
        ${navLink("Contact Us", isHomePage ? "#footer-contact" : "/#footer-contact")}
        <a class="nav-cta" href="${homeHref("#inquiry")}">Let’s talk <span aria-hidden="true">↗</span></a>
      </nav>
    </header>
  `;

  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const mobileNavigation = window.matchMedia("(max-width: 840px)");

  function closeMenu({ returnFocus = false } = {}) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("open");
    if (returnFocus) {
      menuToggle.focus();
    }
  }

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

    closeMenu();

    if (!mobileNavigation.matches || !link.hash) {
      return;
    }

    const destinationUrl = new URL(link.href, window.location.href);
    if (
      destinationUrl.origin !== window.location.origin ||
      destinationUrl.pathname !== window.location.pathname ||
      destinationUrl.search !== window.location.search
    ) {
      return;
    }

    const destination = document.getElementById(destinationUrl.hash.slice(1));
    if (!destination) {
      return;
    }

    if (!destination.hasAttribute("tabindex")) {
      destination.setAttribute("tabindex", "-1");
    }
    window.requestAnimationFrame(() => {
      destination.focus({ preventScroll: true });
    });
  });

  document.addEventListener("keydown", (event) => {
    if (mobileNavigation.matches && event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu({ returnFocus: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (
      mobileNavigation.matches &&
      menuToggle.getAttribute("aria-expanded") === "true" &&
      !navigation.contains(event.target) &&
      !menuToggle.contains(event.target)
    ) {
      closeMenu();
    }
  });

  mobileNavigation.addEventListener("change", (event) => {
    if (!event.matches) {
      closeMenu();
    }
  });
})();
