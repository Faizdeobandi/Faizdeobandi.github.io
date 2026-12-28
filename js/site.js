document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.CLASSIC_CONFIG || {};
  const products = window.CLASSIC_PRODUCTS || [];

  // Mobile Menu Toggle
  const menuBtn = document.getElementById("btn-menu");
  const mobileNav = document.getElementById("mobile-nav");
  menuBtn?.addEventListener("click", () => mobileNav?.classList.toggle("open"));
  mobileNav?.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => mobileNav.classList.remove("open"));
  });

  // Interactive Before / After Clarity Slider in Hero
  const box = document.getElementById("hero-compare");
  if (box) {
    let dragging = false;
    function moveSplit(clientX) {
      const r = box.getBoundingClientRect();
      if (r.width <= 0) return;
      const pct = Math.max(4, Math.min(96, ((clientX - r.left) / r.width) * 100));
      box.style.setProperty("--pos", `${pct.toFixed(1)}%`);
    }
    box.addEventListener("pointerdown", (e) => {
      dragging = true;
      try { box.setPointerCapture(e.pointerId); } catch (_) {}
      moveSplit(e.clientX);
    });
    box.addEventListener("pointermove", (e) => {
      if (dragging) moveSplit(e.clientX);
    });
    window.addEventListener("pointerup", () => { dragging = false; });
  }

  // Wire Flagship Download URLs
  const flagship = products.find((p) => p.featured) || products[0];
  const dlUrl = window.classicReleaseUrl(flagship);

  const annEl = document.getElementById("hero-announce");
  if (annEl && cfg.announcementText) annEl.textContent = cfg.announcementText;

  ["hero-dl-btn", "band-dl-btn"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (dlUrl === "#download") {
      el.href = "#download";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        window.location.href = "https://github.com/Faizdeobandi/Faizdeobandi.github.io/releases/download/cvs-v10.2/ClassicVectorStudio_Setup_Win64.exe";
      });
    } else {
      el.href = dlUrl;
    }
  });

  // Wire Pricing Buttons
  const mBtn = document.getElementById("buy-monthly-btn");
  const yBtn = document.getElementById("buy-yearly-btn");
  if (mBtn) mBtn.href = cfg.razorpayMonthlyUrl || window.classicWaUrl("Hi Classic Labs, I want Classic Vector Studio Monthly Pro (Rs 199/mo).");
  if (yBtn) yBtn.href = cfg.razorpayYearlyUrl || window.classicWaUrl("Hi Classic Labs, I want Classic Vector Studio Yearly Pro (Rs 1,799/yr).");

  // Render Universal Software Directory (Cleanly scales from 1 product to 20+!)
  const listEl = document.getElementById("software-catalog");
  if (listEl) {
    listEl.innerHTML = products.map((p) => {
      const href = window.classicReleaseUrl(p);
      const isExt = href.startsWith("http");
      return `
        <article class="software-card">
          <div>
            <div class="sw-head">
              <img class="sw-icon" src="${p.icon || 'assets/company-logo.svg'}" alt="${p.name}" />
              <div>
                <span class="sw-badge">${p.statusLabel || p.version || "Live"}</span>
                <h3 class="sw-title">${p.name}</h3>
              </div>
            </div>
            <p class="sw-desc">${p.shortDesc}</p>
            <ul class="sw-bullets">
              ${(p.highlights || []).map((h) => `<li><span>${h}</span></li>`).join("")}
            </ul>
          </div>
          <div class="sw-aside">
            <div class="sw-meta-row"><span>Category</span><strong>${p.category || "Software"}</strong></div>
            <div class="sw-meta-row"><span>Platform</span><strong>${p.platform || "Windows"}</strong></div>
            <div class="sw-meta-row"><span>Plans</span><strong>${p.pricing || "Free & Pro"}</strong></div>
            <div style="font-size:12px;color:var(--muted);line-height:1.45;">${p.requirements || ""}</div>
            <a class="btn btn-copper btn-full" style="margin-top:4px;" href="${href}" ${isExt ? 'target="_blank" rel="noopener"' : ""}>&#8681; ${p.ctaText || "Download"}</a>
          </div>
        </article>
      `;
    }).join("");
  }
});
