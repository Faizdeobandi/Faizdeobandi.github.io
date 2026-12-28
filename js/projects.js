/**
 * ============================================================================
 * CLASSIC LABS — UNIVERSAL SITE & PROJECTS CONFIG
 * Add, edit, or launch ANY new software, app, APK, or game right here!
 * ============================================================================
 */
window.CLASSIC_SITE = {
  brandName: "Classic Labs",
  brandTagline: "Software • Offline AI • Automation • Games",
  githubUser: "Faizdeobandi",
  releaseRepo: "Faizdeobandi.github.io",
  whatsappNumber: "919837345319",
  whatsappDisplay: "+91 98373 45319",
  email: "support@classicprints.com",
  razorpayMonthlyUrl: "",
  razorpayYearlyUrl: "",
};

function releaseDownloadUrl(tag, filename) {
  const u = window.CLASSIC_SITE.githubUser;
  const r = window.CLASSIC_SITE.releaseRepo;
  if (!u || u === "Faizdeobandi") return "#download";
  return `https://github.com/${u}/${r}/releases/download/${tag}/${filename}`;
}

function waLink(message) {
  return `https://wa.me/${window.CLASSIC_SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

window.CLASSIC_PROJECTS = [
  {
    id: "classic-vector-studio",
    name: "Classic Vector Studio",
    tagline: "Offline AI Super-Resolution, 10×20 ft Roll Panel Slicer & Vector Print Production Suite",
    category: "desktop",
    categoryLabel: "Desktop Software",
    status: "live",
    statusLabel: "LIVE • v10.2",
    platform: "Windows 10 / 11 (64-bit)",
    priceLabel: "Free (3/day) • ₹199/mo • ₹1,799/yr",
    featured: true,
    accent: "cyan",
    iconText: "CVS",
    previewImg: "assets/demo_wallpaper.jpg",
    downloadTag: "cvs-v10.2",
    downloadFile: "ClassicVectorStudio_Setup_Win64.exe",
    ctaPrimary: "Download Windows .EXE",
    stack: ["Python", "Real-ESRGAN NCNN", "GFPGAN ONNX", "VTracer", "GCR CMYK", "CorelDRAW COM"],
    summary:
      "Built for Indian flex, wallpaper, UV & eco-solvent print shops. Converts low-res WhatsApp or camera photos into razor-sharp large-format prints with 100% offline local AI, true Black (K) CMYK separation, and 1-click roll panel slicing.",
    highlights: [
      "Pre-bundled Real-ESRGAN NCNN Vulkan + GFPGAN v1.4 ONNX (Zero extra downloads)",
      "1-Click Roll Panel Slicer (3 ft, 4 ft, 5 ft, 10 ft) with 0.5\" overlap, crop marks & labels",
      "True GCR CMYK (≤280% TAC ink limit) + Exact Physical Feet PDF 1.6 MediaBox",
      "Auto Pro 1-click mastering + full Manual fine-tuning + CorelDRAW .CDR bridge",
    ],
    requirements: "Windows 10/11 64-bit • 8 GB RAM recommended • Works on GPU (Vulkan) or CPU offline",
  },
  {
    id: "affilpro-engine",
    name: "AffilPro Engine",
    tagline: "Automated Trend-Hunting, Deal Discovery & Multi-Platform Social Reels Pipeline",
    category: "automation",
    categoryLabel: "AI & Automation",
    status: "beta",
    statusLabel: "PRIVATE BETA • v2.4",
    platform: "Web Dashboard + Android / Cloud",
    priceLabel: "Early Access",
    featured: false,
    accent: "violet",
    iconText: "AF",
    previewImg: "assets/cyber_bg.jpg",
    downloadTag: null,
    downloadFile: null,
    ctaPrimary: "Request Beta Access",
    ctaHref: waLink("Hi, I want early access to AffilPro Engine"),
    stack: ["Automation", "Reels / Shorts Engine", "Analytics", "Telegram & WhatsApp"],
    summary:
      "High-velocity affiliate & deal automation suite that tracks trending products, builds crisp short-form product reels automatically, enforces smart music/post cooldowns, and publishes across Instagram, YouTube Shorts, WhatsApp & Telegram.",
    highlights: [
      "Automated trend-hunting and high-converting affiliate deal curation",
      "Smart video reel assembly with audio cooldown & anti-spam scheduling",
      "Multi-channel publishing across Instagram, Shorts, WhatsApp & Telegram",
      "Clean dark glassmorphic web manager with live performance tracking",
    ],
    requirements: "Browser / Cloud Web Manager • Zero heavy local hardware required",
  },
  {
    id: "project-monkey-king",
    name: "Project Monkey King",
    tagline: "Stylised 3D Action RPG Built in Godot with Custom Procedural Art & Combat Systems",
    category: "games",
    categoryLabel: "Games & 3D",
    status: "dev",
    statusLabel: "IN DEVELOPMENT • ALPHA",
    platform: "PC & Mobile (Godot Engine)",
    priceLabel: "Upcoming Release",
    featured: false,
    accent: "amber",
    iconText: "MK",
    previewImg: "assets/demo_botanical.jpg",
    downloadTag: null,
    downloadFile: null,
    ctaPrimary: "Get Alpha Updates",
    ctaHref: waLink("Hi, please notify me when Project Monkey King Alpha playtest opens"),
    stack: ["Godot Engine", "3D Action RPG", "GDScript", "Custom Combat"],
    summary:
      "An ambitious original 3D action-adventure RPG inspired by mythic martial combat, responsive melee physics, atmospheric environments, and custom procedural 3D asset workflows.",
    highlights: [
      "Fluid melee staff combat, dodge mechanics & boss encounter architecture",
      "Custom lightweight 3D polygon & texture pipeline built for high FPS",
      "Designed for crisp performance across mid-range PCs and Android devices",
      "Playable Alpha showcase & devlog updates coming soon",
    ],
    requirements: "Target Platforms: Windows PC & Android • Alpha build in active development",
  },
];
