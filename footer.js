const footerMount = document.querySelector("[data-site-footer]");

if (!footerMount) {
  throw new Error("The shared site footer mount point is missing.");
}

footerMount.outerHTML = `
  <footer class="site-footer">
    <div class="footer-main section-wrap">
      <div class="footer-brand">
        <a class="brand brand-footer" href="/#home" aria-label="Meridian World home">
          <span class="brand-mark" aria-hidden="true">M</span>
          <span class="brand-name">MERIDIAN<span>WORLD</span></span>
        </a>
        <p>Connecting good people<br />and good products, everywhere.</p>
      </div>
      <div class="footer-column">
        <h3>Explore</h3>
        <a href="/about/">About Us</a>
        <a href="/#products">Products</a>
        <a href="/#inquiry">Business Inquiry</a>
        <a href="/privacy/">Privacy Policy</a>
      </div>
      <div class="footer-column" id="footer-contact">
        <h3>Get in touch</h3>
        <span>Email:</span>
        <span>Phone:</span>
        <span>Address:</span>
      </div>
      <a class="back-top" href="/#home" aria-label="Back to top">↑</a>
    </div>
    <div class="footer-bottom section-wrap">
      <span>© <span id="current-year">${new Date().getFullYear()}</span> Meridian World Co. All rights reserved.</span>
      <span>Built on trust. Open to the world.</span>
    </div>
  </footer>
`;
