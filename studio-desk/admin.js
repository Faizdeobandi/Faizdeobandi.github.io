(function () {
  const SESSION_KEY = "cl_owner_unlocked_v1";
  const VAULT_KEY = "cl_owner_vault_v1";
  const KEYLOG_KEY = "cl_owner_keylog_v1";

  let siteConfig = JSON.parse(JSON.stringify(window.CLASSIC_CONFIG || {}));
  let products = JSON.parse(JSON.stringify(window.CLASSIC_PRODUCTS || []));

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(window.__clToastTimer);
    window.__clToastTimer = setTimeout(() => el.classList.add("hidden"), 3200);
  }

  async function sha256Hex(str) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  async function hmacSha256Hex(secret, message) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      enc.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
    return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }

  function loadVault() {
    try {
      return JSON.parse(localStorage.getItem(VAULT_KEY) || "{}");
    } catch (_) {
      return {};
    }
  }
  function saveVault(v) {
    localStorage.setItem(VAULT_KEY, JSON.stringify(v));
  }

  function loadKeyLog() {
    try {
      return JSON.parse(localStorage.getItem(KEYLOG_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }
  function pushKeyLog(entry) {
    const list = loadKeyLog();
    list.unshift(entry);
    localStorage.setItem(KEYLOG_KEY, JSON.stringify(list.slice(0, 50)));
    renderKeyLog();
  }

  // =========================================================================
  // 1. PRIVATE LOCK SCREEN GATE
  // =========================================================================
  const lockScreen = document.getElementById("lock-screen");
  const adminShell = document.getElementById("admin-shell");
  const lockErr = document.getElementById("lock-error");
  let failCount = 0;

  function enterConsole() {
    lockScreen.classList.add("hidden");
    adminShell.classList.remove("hidden");
    hydrateConsole();
  }

  if (window.ADMIN_AUTH?.bypass || sessionStorage.getItem(SESSION_KEY) === "1") {
    enterConsole();
  }

  document.getElementById("lock-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pin = document.getElementById("lock-pin").value || "";
    const hash = await sha256Hex(pin);
    const expected = (window.ADMIN_AUTH?.passcodeHash || "").toLowerCase();
    if (hash === expected) {
      sessionStorage.setItem(SESSION_KEY, "1");
      document.getElementById("lock-pin").value = "";
      lockErr.textContent = "";
      enterConsole();
    } else {
      failCount++;
      lockErr.textContent = `Incorrect passcode (attempt ${failCount}).`;
    }
  });

  document.getElementById("btn-logout")?.addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    adminShell.classList.add("hidden");
    lockScreen.classList.remove("hidden");
  });

  // =========================================================================
  // 2. TAB NAVIGATION
  // =========================================================================
  const TAB_META = {
    overview: ["Overview & Downloads", "Live GitHub release stats, active products & quick actions."],
    keys: ["License Key Studio", "Generate ₹199 Monthly & ₹1,799 Yearly keys (Offline Signed or Oracle VPS)."],
    products: ["Manage Products", "Add, edit, or publish software directly to your public Classic Labs site."],
    settings: ["Site & Vault Settings", "Update public site links and manage your private local device credentials."],
  };

  document.querySelectorAll(".nav-btn[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-pane").forEach((p) => p.classList.toggle("active", p.id === "tab-" + tab));
      const [t, s] = TAB_META[tab] || ["Console", ""];
      document.getElementById("page-title").textContent = t;
      document.getElementById("page-sub").textContent = s;
    });
  });

  // =========================================================================
  // 3. LIVE GITHUB RELEASE & DOWNLOAD ANALYTICS
  // =========================================================================
  async function fetchLiveReleases() {
    const u = siteConfig.githubUser;
    const r = siteConfig.releaseRepo;
    const badge = document.getElementById("rel-repo-badge");
    const tbody = document.getElementById("releases-tbody");
    if (!u || u === "YOUR_GITHUB_USERNAME") {
      if (badge) badge.textContent = "REPO NOT SET";
      if (tbody) tbody.innerHTML = `<tr><td colspan="5">Replace YOUR_GITHUB_USERNAME in js/products.js first.</td></tr>`;
      return;
    }
    if (badge) badge.textContent = `${u}/${r}`;
    try {
      const resp = await fetch(`https://api.github.com/repos/${u}/${r}/releases`);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const rels = await resp.json();
      let totalDl = 0;
      const rows = [];
      for (const rel of rels) {
        for (const a of (rel.assets || [])) {
          totalDl += a.download_count || 0;
          const mb = ((a.size || 0) / (1024 * 1024)).toFixed(1);
          const dt = (rel.published_at || "").slice(0, 10);
          rows.push(`<tr>
            <td class="mono"><strong>${rel.tag_name}</strong></td>
            <td class="mono">${a.name}</td>
            <td>${mb} MB</td>
            <td><strong>${a.download_count || 0}</strong></td>
            <td>${dt}</td>
          </tr>`);
        }
      }
      document.getElementById("kpi-downloads").textContent = totalDl.toLocaleString();
      tbody.innerHTML = rows.length
        ? rows.join("")
        : `<tr><td colspan="5" style="color:var(--muted);">No release binaries uploaded yet.</td></tr>`;
    } catch (err) {
      document.getElementById("kpi-downloads").textContent = "—";
      tbody.innerHTML = `<tr><td colspan="5" style="color:var(--muted);">Could not load GitHub releases (${err.message}).</td></tr>`;
    }
  }

  document.getElementById("btn-refresh-stats")?.addEventListener("click", () => {
    fetchLiveReleases();
    showToast("Refreshed GitHub stats");
  });

  // =========================================================================
  // 4. LICENSE KEY STUDIO (BYTE-FOR-BYTE COMPATIBLE WITH backend/license_manager.py!)
  // =========================================================================
  function showGeneratedKey(key, plan, expiresAt, buyer, phone, sourceLabel) {
    document.getElementById("k-output").textContent = key;
    document.getElementById("k-exp-badge").textContent = `EXP ${expiresAt}`;
    document.getElementById("k-meta").textContent = `${plan.toUpperCase()} (${sourceLabel}) • Valid until ${expiresAt}${buyer ? " • " + buyer : ""}`;

    const cleanPhone = (phone || "").replace(/\D/g, "");
    const waTarget = cleanPhone.length === 10 ? "91" + cleanPhone : cleanPhone;
    const msg = `Namaste${buyer ? " " + buyer : ""}! Your Classic Vector Studio ${plan.toUpperCase()} Pro license key is ready:\n\nKey: ${key}\nValid Until: ${expiresAt}\n\nOpen Classic Vector Studio -> Pro & Plans -> paste this key & click Activate.`;
    const waBtn = document.getElementById("btn-send-wa-key");
    waBtn.href = waTarget ? `https://wa.me/${waTarget}?text=${encodeURIComponent(msg)}` : `https://wa.me/?text=${encodeURIComponent(msg)}`;

    pushKeyLog({
      date: new Date().toISOString().slice(0, 10),
      buyer: buyer || "Walk-in / Direct",
      plan: plan.toUpperCase(),
      expires: expiresAt,
      key,
    });
  }

  document.getElementById("btn-gen-offline")?.addEventListener("click", async () => {
    const vault = loadVault();
    const secret = (vault.hmacSecret || "").trim();
    if (!secret) {
      showToast("Add your CVS License HMAC Secret in Site & Vault Settings first!");
      return;
    }
    const plan = document.getElementById("k-plan").value;
    const daysInp = parseInt(document.getElementById("k-days").value, 10);
    const validDays = Number.isFinite(daysInp) && daysInp > 0 ? daysInp : (plan === "yearly" ? 365 : 30);
    const mid = (document.getElementById("k-machine").value || "").trim().toUpperCase();
    const buyer = (document.getElementById("k-buyer").value || "").trim();
    const phone = (document.getElementById("k-phone").value || "").trim();

    let seat = "ANY0";
    if (mid) {
      seat = (await sha256Hex(mid)).toUpperCase().slice(0, 4);
    }

    const exp = new Date();
    exp.setDate(exp.getDate() + validDays);
    const yyyy = exp.getFullYear();
    const mm = String(exp.getMonth() + 1).padStart(2, "0");
    const dd = String(exp.getDate()).padStart(2, "0");
    const expiryTag = `${yyyy}${mm}${dd}`;
    const expiresIso = `${yyyy}-${mm}-${dd}`;

    const codePlan = plan === "yearly" ? "YRL" : "MTH";
    const payload = `CVS-${codePlan}-${expiryTag}-${seat}`;
    const sig = (await hmacSha256Hex(secret, payload)).toUpperCase().slice(0, 8);
    const finalKey = `${payload}-${sig}`;

    showGeneratedKey(finalKey, plan, expiresIso, buyer, phone, "Offline HMAC");
    showToast("Signed license key generated!");
  });

  document.getElementById("btn-gen-vps")?.addEventListener("click", async () => {
    const vault = loadVault();
    const vpsUrl = (vault.vpsUrl || "").trim().replace(/\/+$/, "");
    const vpsTok = (vault.vpsToken || "").trim();
    if (!vpsUrl || !vpsTok) {
      showToast("Add Oracle VPS URL & Admin Token in Site & Vault Settings first!");
      return;
    }
    const plan = document.getElementById("k-plan").value;
    const daysInp = parseInt(document.getElementById("k-days").value, 10);
    const mid = (document.getElementById("k-machine").value || "").trim().toUpperCase();
    const buyer = (document.getElementById("k-buyer").value || "").trim();
    const phone = (document.getElementById("k-phone").value || "").trim();

    try {
      const r = await fetch(`${vpsUrl}/api/v1/admin/issue`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": vpsTok },
        body: JSON.stringify({
          plan,
          days: Number.isFinite(daysInp) && daysInp > 0 ? daysInp : null,
          machine_id: mid || null,
          email: buyer,
          phone,
        }),
      });
      const data = await r.json();
      if (!r.ok || !data.ok) throw new Error(data.error || `HTTP ${r.status}`);
      showGeneratedKey(data.issued.key, data.issued.plan, data.issued.expires_at, buyer, phone, "Oracle VPS");
      showToast("Key issued & registered on Oracle VPS!");
    } catch (err) {
      showToast(`VPS Error: ${err.message}`);
    }
  });

  document.getElementById("btn-revoke-vps")?.addEventListener("click", async () => {
    const vault = loadVault();
    const vpsUrl = (vault.vpsUrl || "").trim().replace(/\/+$/, "");
    const vpsTok = (vault.vpsToken || "").trim();
    const key = (document.getElementById("k-revoke-inp").value || "").trim().toUpperCase();
    if (!vpsUrl || !vpsTok) return showToast("Configure Oracle VPS in Vault first");
    if (!key) return showToast("Enter a license key to revoke");
    try {
      const r = await fetch(`${vpsUrl}/api/v1/admin/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": vpsTok },
        body: JSON.stringify({ license_key: key }),
      });
      const data = await r.json();
      if (!r.ok || !data.ok) throw new Error(data.error || "Revoke failed");
      document.getElementById("k-revoke-inp").value = "";
      showToast(`Revoked ${key} on Oracle VPS`);
    } catch (err) {
      showToast(`Revoke error: ${err.message}`);
    }
  });

  document.getElementById("btn-copy-key")?.addEventListener("click", () => {
    const k = document.getElementById("k-output").textContent;
    if (!k || k.includes("No key")) return;
    navigator.clipboard?.writeText(k);
    showToast("License key copied!");
  });

  document.getElementById("btn-clear-keylog")?.addEventListener("click", () => {
    localStorage.removeItem(KEYLOG_KEY);
    renderKeyLog();
    showToast("Key history cleared on this device");
  });

  function renderKeyLog() {
    const list = loadKeyLog();
    document.getElementById("kpi-keys").textContent = list.length;
    const tb = document.getElementById("keylog-tbody");
    if (!tb) return;
    tb.innerHTML = list.length
      ? list.map((x) => `<tr>
          <td>${x.date}</td>
          <td>${x.buyer}</td>
          <td><strong>${x.plan}</strong></td>
          <td>${x.expires}</td>
          <td class="mono">${x.key}</td>
        </tr>`).join("")
      : `<tr><td colspan="5" style="color:var(--muted);">No keys issued yet on this device.</td></tr>`;
  }

  // =========================================================================
  // 5. UNIVERSAL PRODUCT MANAGER + 1-CLICK LIVE GITHUB PUBLISH
  // =========================================================================
  function buildProductsJsSource() {
    return `/**
 * Classic Labs — Public Site & Products Configuration
 * Published via Classic Labs Owner Console.
 */
window.CLASSIC_CONFIG = ${JSON.stringify(siteConfig, null, 2)};

window.CLASSIC_PRODUCTS = ${JSON.stringify(products, null, 2)};

window.classicReleaseUrl = function (product) {
  if (!product) return "#download";
  if (product.customUrl && product.customUrl.trim()) return product.customUrl.trim();
  const u = (window.CLASSIC_CONFIG.githubUser || "").trim();
  const r = (window.CLASSIC_CONFIG.releaseRepo || "").trim();
  if (!u || u === "YOUR_GITHUB_USERNAME" || !product.downloadTag || !product.downloadFile) {
    return "#download";
  }
  return \`https://github.com/\${u}/\${r}/releases/download/\${product.downloadTag}/\${product.downloadFile}\`;
};

window.classicWaUrl = function (msg) {
  const num = (window.CLASSIC_CONFIG.whatsappNumber || "919837345319").replace(/\\D/g, "");
  return \`https://wa.me/\${num}?text=\${encodeURIComponent(msg)}\`;
};
`;
  }

  async function publishProductsJsToGitHub() {
    const vault = loadVault();
    const pat = (vault.ghPat || "").trim();
    const u = (siteConfig.githubUser || "").trim();
    const r = (siteConfig.releaseRepo || "").trim();
    if (!pat) {
      showToast("Add your GitHub Token (PAT) in Site & Vault Settings for 1-click live publish!");
      return false;
    }
    if (!u || u === "YOUR_GITHUB_USERNAME") {
      showToast("GitHub username not configured.");
      return false;
    }
    const apiUrl = `https://api.github.com/repos/${u}/${r}/contents/js/products.js`;
    try {
      let sha = null;
      const getR = await fetch(apiUrl, { headers: { Authorization: `Bearer ${pat}` } });
      if (getR.ok) {
        const meta = await getR.json();
        sha = meta.sha;
      }
      const contentStr = buildProductsJsSource();
      const b64 = btoa(unescape(encodeURIComponent(contentStr)));
      const putR = await fetch(apiUrl, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${pat}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "Update Classic Labs site config & products via Owner Console",
          content: b64,
          ...(sha ? { sha } : {}),
        }),
      });
      if (!putR.ok) {
        const e = await putR.json().catch(() => ({}));
        throw new Error(e.message || `HTTP ${putR.status}`);
      }
      showToast("Published live to GitHub! Site updates in ~45 seconds.");
      return true;
    } catch (err) {
      showToast(`Publish failed: ${err.message}`);
      return false;
    }
  }

  function renderAdminProducts() {
    document.getElementById("kpi-products").textContent = products.length;
    const list = document.getElementById("admin-products-list");
    if (!list) return;
    list.innerHTML = products.map((p, idx) => `
      <div class="prod-item">
        <div>
          <strong>${p.name}</strong> <span class="badge">${p.statusLabel || "Live"}</span>
          <div style="font-size:12px;color:var(--muted);">${p.category} • ${p.platform}</div>
        </div>
        <div style="display:flex;gap:6px;">
          <button class="btn btn-sm" type="button" data-edit="${idx}">Edit</button>
          <button class="btn btn-danger btn-sm" type="button" data-del="${idx}">Remove</button>
        </div>
      </div>
    `).join("") || `<div style="color:var(--muted);font-size:13px;">No products in catalog. Click + New Product.</div>`;

    list.querySelectorAll("[data-edit]").forEach((b) => {
      b.addEventListener("click", () => loadProductForm(parseInt(b.dataset.edit, 10)));
    });
    list.querySelectorAll("[data-del]").forEach((b) => {
      b.addEventListener("click", () => {
        const i = parseInt(b.dataset.del, 10);
        products.splice(i, 1);
        renderAdminProducts();
        showToast("Product removed from draft (click Publish Changes Live to push)");
      });
    });
  }

  function loadProductForm(idx) {
    document.getElementById("pf-idx").value = String(idx);
    if (idx < 0 || !products[idx]) {
      document.getElementById("pf-heading").textContent = "Add New Product";
      ["pf-name", "pf-status-lbl", "pf-cat", "pf-platform", "pf-pricing", "pf-tag", "pf-file", "pf-url", "pf-desc", "pf-hl", "pf-req"].forEach((id) => {
        document.getElementById(id).value = "";
      });
      document.getElementById("pf-cta").value = "Download Now";
      return;
    }
    const p = products[idx];
    document.getElementById("pf-heading").textContent = `Edit: ${p.name}`;
    document.getElementById("pf-name").value = p.name || "";
    document.getElementById("pf-status-lbl").value = p.statusLabel || "";
    document.getElementById("pf-cat").value = p.category || "";
    document.getElementById("pf-platform").value = p.platform || "";
    document.getElementById("pf-pricing").value = p.pricing || "";
    document.getElementById("pf-cta").value = p.ctaText || "Download";
    document.getElementById("pf-tag").value = p.downloadTag || "";
    document.getElementById("pf-file").value = p.downloadFile || "";
    document.getElementById("pf-url").value = p.customUrl || "";
    document.getElementById("pf-desc").value = p.shortDesc || "";
    document.getElementById("pf-hl").value = (p.highlights || []).join("\n");
    document.getElementById("pf-req").value = p.requirements || "";
  }

  function saveFormToDraft() {
    const idx = parseInt(document.getElementById("pf-idx").value, 10);
    const name = document.getElementById("pf-name").value.trim();
    if (!name) return false;
    const prev = idx >= 0 && products[idx] ? products[idx] : {};
    const entry = {
      id: prev.id || name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      version: prev.version || "v1.0",
      shortDesc: document.getElementById("pf-desc").value.trim(),
      category: document.getElementById("pf-cat").value.trim() || "Software",
      status: prev.status || "live",
      statusLabel: document.getElementById("pf-status-lbl").value.trim() || "Live",
      platform: document.getElementById("pf-platform").value.trim() || "Windows / Web",
      pricing: document.getElementById("pf-pricing").value.trim() || "Free",
      icon: prev.icon || "assets/company-logo.svg",
      featured: idx === 0,
      downloadTag: document.getElementById("pf-tag").value.trim(),
      downloadFile: document.getElementById("pf-file").value.trim(),
      customUrl: document.getElementById("pf-url").value.trim(),
      ctaText: document.getElementById("pf-cta").value.trim() || "Download",
      highlights: document.getElementById("pf-hl").value.split("\n").map((s) => s.trim()).filter(Boolean),
      requirements: document.getElementById("pf-req").value.trim(),
    };
    if (idx >= 0 && products[idx]) products[idx] = entry;
    else products.push(entry);
    renderAdminProducts();
    return true;
  }

  document.getElementById("btn-new-product")?.addEventListener("click", () => loadProductForm(-1));
  document.getElementById("product-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (saveFormToDraft()) showToast("Product draft saved! Click Publish Changes Live to update website.");
  });
  document.getElementById("btn-pf-publish")?.addEventListener("click", async () => {
    if (saveFormToDraft()) await publishProductsJsToGitHub();
  });
  document.getElementById("btn-publish-github")?.addEventListener("click", () => publishProductsJsToGitHub());

  document.getElementById("btn-download-js")?.addEventListener("click", () => {
    const blob = new Blob([buildProductsJsSource()], { type: "application/javascript" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "products.js";
    a.click();
    showToast("Downloaded updated products.js");
  });

  // =========================================================================
  // 6. SITE CONFIG & PRIVATE DEVICE VAULT
  // =========================================================================
  document.getElementById("btn-save-site-cfg")?.addEventListener("click", async () => {
    siteConfig.companyName = document.getElementById("cfg-company").value.trim() || "Classic Labs";
    siteConfig.announcementText = document.getElementById("cfg-announce").value.trim();
    siteConfig.whatsappNumber = document.getElementById("cfg-wa").value.trim();
    siteConfig.email = document.getElementById("cfg-email").value.trim();
    siteConfig.razorpayMonthlyUrl = document.getElementById("cfg-rzp-m").value.trim();
    siteConfig.razorpayYearlyUrl = document.getElementById("cfg-rzp-y").value.trim();
    await publishProductsJsToGitHub();
  });

  document.getElementById("btn-save-vault")?.addEventListener("click", () => {
    const v = {
      ghPat: document.getElementById("v-gh-pat").value.trim(),
      hmacSecret: document.getElementById("v-hmac").value.trim(),
      vpsUrl: document.getElementById("v-vps-url").value.trim(),
      vpsToken: document.getElementById("v-vps-tok").value.trim(),
    };
    saveVault(v);
    updateVaultIndicators();
    showToast("Private credentials saved securely on this device only.");
  });

  document.getElementById("btn-wipe-vault")?.addEventListener("click", () => {
    localStorage.removeItem(VAULT_KEY);
    ["v-gh-pat", "v-hmac", "v-vps-url", "v-vps-tok"].forEach((id) => { document.getElementById(id).value = ""; });
    updateVaultIndicators();
    showToast("Cleared local device vault.");
  });

  document.getElementById("btn-hash-pin")?.addEventListener("click", async () => {
    const np = document.getElementById("v-new-pin").value;
    if (!np || np.length < 4) return showToast("Use at least 4 characters");
    const h = await sha256Hex(np);
    document.getElementById("v-hash-out").textContent = `SHA-256: ${h}`;
    navigator.clipboard?.writeText(h);
    showToast("New passcode hash copied! Paste into admin/auth.js.");
  });

  function updateVaultIndicators() {
    const v = loadVault();
    document.getElementById("kpi-gh-state").textContent = v.ghPat ? "Connected" : "Local Only";
    document.getElementById("kpi-gh-sub").textContent = v.ghPat ? "1-Click Live Publish Ready" : "Add PAT in Vault";
    document.getElementById("key-mode-badge").textContent = v.vpsUrl ? "VPS + OFFLINE READY" : (v.hmacSecret ? "OFFLINE HMAC READY" : "SET SECRET IN VAULT");
  }

  function hydrateConsole() {
    document.getElementById("cfg-company").value = siteConfig.companyName || "";
    document.getElementById("cfg-announce").value = siteConfig.announcementText || "";
    document.getElementById("cfg-wa").value = siteConfig.whatsappNumber || "";
    document.getElementById("cfg-email").value = siteConfig.email || "";
    document.getElementById("cfg-rzp-m").value = siteConfig.razorpayMonthlyUrl || "";
    document.getElementById("cfg-rzp-y").value = siteConfig.razorpayYearlyUrl || "";

    const v = loadVault();
    document.getElementById("v-gh-pat").value = v.ghPat || "";
    document.getElementById("v-hmac").value = v.hmacSecret || "";
    document.getElementById("v-vps-url").value = v.vpsUrl || "";
    document.getElementById("v-vps-tok").value = v.vpsToken || "";

    updateVaultIndicators();
    renderAdminProducts();
    if (products.length > 0) loadProductForm(0);
    renderKeyLog();
    fetchLiveReleases();
  }
})();
