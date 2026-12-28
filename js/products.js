/**
 * Classic Labs — Public Site & Products Configuration
 * Universal product & release catalog configuration.
 */
window.CLASSIC_CONFIG = {
  companyName: "Classic Labs",
  tagline: "Independent software crafted for real-world print & digital work.",
  githubUser: \"Faizdeobandi\",
  releaseRepo: \"Faizdeobandi.github.io\",
  whatsappNumber: "919837345319",
  whatsappDisplay: "+91 98373 45319",
  email: "support@classicprints.com",
  location: "Deoband, Uttar Pradesh, India",
  announcementText: "Classic Vector Studio v10.2 for Windows is now available",
  razorpayMonthlyUrl: "",
  razorpayYearlyUrl: "",
};

window.CLASSIC_PRODUCTS = [
  {
    id: "classic-vector-studio",
    name: "Classic Vector Studio",
    version: "v10.2",
    shortDesc:
      "Offline AI print production software for Indian flex, wallpaper, eco-solvent & UV shops. Turn low-resolution WhatsApp photos into sharp 10×20 ft CMYK prints without cloud fees.",
    category: "Desktop Software",
    status: "live",
    statusLabel: "Available Now • v10.2",
    platform: "Windows 10 / 11 (64-bit)",
    pricing: "Free (3 exports/day) • ₹199/mo • ₹1,799/yr",
    icon: "assets/cvs_app_icon.png",
    featured: true,
    downloadTag: "cvs-v10.2",
    downloadFile: "ClassicVectorStudio_Setup_Win64.exe",
    customUrl: "https://github.com/Faizdeobandi/Faizdeobandi.github.io/releases/download/cvs-v10.2/ClassicVectorStudio_Setup_Win64.exe",
    ctaText: "Download for Windows",
    highlights: [
      "Real-ESRGAN NCNN + GFPGAN v1.4 ONNX pre-bundled inside one installer (zero extra downloads)",
      "1-Click Roll Panel Slicer (3 ft, 4 ft, 5 ft, 10 ft) with 0.5\" seam overlap, crop marks & ID labels",
      "True GCR CMYK (≤280% TAC ink cap) and exact physical-feet PDF 1.6 MediaBox",
      "Auto Pro 1-click mastering, full Manual controls & native CorelDRAW .CDR bridge",
    ],
    requirements: "Windows 10/11 64-bit • 8 GB RAM recommended • Runs 100% offline on GPU or CPU",
  },
];

window.classicReleaseUrl = function (product) {
  if (!product) return "#download";
  if (product.customUrl && product.customUrl.trim()) return product.customUrl.trim();
  const u = (window.CLASSIC_CONFIG.githubUser || "").trim();
  const r = (window.CLASSIC_CONFIG.releaseRepo || "").trim();
  if (!u || u === "Faizdeobandi" || !product.downloadTag || !product.downloadFile) {
    return "#download";
  }
  return `https://github.com/${u}/${r}/releases/download/${product.downloadTag}/${product.downloadFile}`;
};

window.classicWaUrl = function (msg) {
  const num = (window.CLASSIC_CONFIG.whatsappNumber || "919837345319").replace(/\D/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
};
