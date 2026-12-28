document.addEventListener("DOMContentLoaded", () => {
  const cfg = window.CLASSIC_SITE;
  const projects = window.CLASSIC_PROJECTS || [];
  const grid = document.getElementById("projects-grid");
  let activeFilter = "all";

  // 1. Wire flagship download links cleanly from projects.js config
  const flagship = projects.find((p) => p.id === "classic-vector-studio") || projects[0];
  const flagshipUrl = flagship?.downloadFile
    ? releaseDownloadUrl(flagship.downloadTag, flagship.downloadFile)
    : "#download";

  ["nav-dl-btn", "hero-dl-btn", "terminal-dl-btn", "hub-dl-btn"].forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (cfg.githubUser === "YOUR_GITHUB_USERNAME") {
      el.href = "#download";
      el.addEventListener("click", (e) => {
        e.preventDefault();
        alert("Site Config Pending: Replace YOUR_GITHUB_USERNAME inside js/projects.js via Termux.");
      });
    } else {
      el.href = flagshipUrl;
    }
  });

  // Wire Pricing buttons (Razorpay if set, else WhatsApp pre-filled)
  const mBtn = document.getElementById("price-monthly-btn");
  const yBtn = document.getElementById("price-yearly-btn");
  if (mBtn) mBtn.href = cfg.razorpayMonthlyUrl || waLink("Hi, I want Classic Vector Studio Monthly Pro (Rs 199/mo)");
  if (yBtn) yBtn.href = cfg.razorpayYearlyUrl || waLink("Hi, I want Classic Vector Studio Yearly Pro (Rs 1,799/yr)");

  // 2. Render Universal Projects Grid
  function renderProjects() {
    if (!grid) return;
    const list = activeFilter === "all"
      ? projects
      : projects.filter((p) => p.category === activeFilter);

    grid.innerHTML = list.map((p) => {
      const dlHref = p.downloadFile ? releaseDownloadUrl(p.downloadTag, p.downloadFile) : (p.ctaHref || "#download");
      const isExternal = dlHref.startsWith("http");
      const btnCls = p.featured ? "btn-primary" : "btn-cyan";
      return `
        <article class="project-card ${p.featured ? "is-featured" : ""}" data-pid="${p.id}">
          <div class="p-head">
            <div class="p-icon ${p.accent || "cyan"}">${p.iconText || "APP"}</div>
            <span class="status-tag ${p.status}">${p.statusLabel}</span>
          </div>
          <div>
            <div class="p-title">${p.name}</div>
            <div class="p-tag">${p.tagline}</div>
          </div>
          <div class="p-meta-row">
            <span>${p.platform}</span>
            <span style="color:#67e8f9;">${p.categoryLabel}</span>
          </div>
          <div class="stack-row">
            ${(p.stack || []).map((s) => `<span class="stack-chip">${s}</span>`).join("")}
          </div>
          <div class="p-actions">
            <a class="btn ${btnCls} btn-sm" style="flex:1;" href="${dlHref}" ${isExternal ? 'target="_blank" rel="noopener"' : ""}>${p.ctaPrimary}</a>
            <button class="btn btn-sm" type="button" data-detail="${p.id}">Specs</button>
          </div>
        </article>
      `;
    }).join("");

    // Bind radial spotlight hover + Specs modal trigger
    grid.querySelectorAll(".project-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
        card.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
      });
    });

    grid.querySelectorAll("button[data-detail]").forEach((btn) => {
      btn.addEventListener("click", () => openProjectModal(btn.dataset.detail));
    });
  }

  // Filter Pills
  document.querySelectorAll(".filter-pill").forEach((pill) => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".filter-pill").forEach((x) => x.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.dataset.filter || "all";
      renderProjects();
    });
  });

  // 3. Project Specs Modal
  const modal = document.getElementById("project-modal");
  function openProjectModal(pid) {
    const p = projects.find((x) => x.id === pid);
    if (!p || !modal) return;
    document.getElementById("pm-title").textContent = p.name;
    document.getElementById("pm-status").textContent = p.statusLabel;
    document.getElementById("pm-status").className = `status-tag ${p.status}`;
    document.getElementById("pm-summary").textContent = p.summary;
    document.getElementById("pm-meta").textContent = `${p.platform} • ${p.priceLabel}`;
    document.getElementById("pm-req").textContent = p.requirements;
    document.getElementById("pm-highlights").innerHTML = (p.highlights || [])
      .map((h) => `<li>${h}</li>`)
      .join("");
    const cta = document.getElementById("pm-cta");
    const dlHref = p.downloadFile ? releaseDownloadUrl(p.downloadTag, p.downloadFile) : (p.ctaHref || "#download");
    cta.href = dlHref;
    cta.textContent = p.ctaPrimary;
    modal.classList.remove("hidden");
  }

  document.getElementById("pm-close")?.addEventListener("click", () => modal?.classList.add("hidden"));
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.add("hidden");
  });

  renderProjects();
});
