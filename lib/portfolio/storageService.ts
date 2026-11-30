import {
  ServiceItem,
  ProjectItem,
  SkillCategoryGroup,
  ExperienceItem,
  EducationItem,
  CertificationItem,
  BlogPost,
  ConsultationInquiry,
  SiteSettings,
} from "@/types/portfolio";

const STORAGE_KEYS = {
  SETTINGS: "habib_tech_settings",
  SERVICES: "habib_tech_services",
  PROJECTS: "habib_tech_projects",
  SKILLS: "habib_tech_skills",
  EXPERIENCE: "habib_tech_experience",
  EDUCATION: "habib_tech_education",
  CERTIFICATIONS: "habib_tech_certifications",
  BLOG_POSTS: "habib_tech_blog_posts",
  INQUIRIES: "habib_tech_inquiries",
};

const INITIAL_SETTINGS: SiteSettings = {
  brandName: "Tech Consult BD",
  ownerName: "Ahsan Habib",
  headline:
    "Product Sales Manager & IT Consultant | Electronic & EEE Engineer | Hardware Specialist",
  shortBio:
    "Product Sales Manager at BrandTECH and Electronic & EEE Engineering scholar. Specialist in mid-level laptop repair & diagnostics, mobile servicing, hardware procurement, and enterprise IT solutions in Bogura, Bangladesh.",
  fullBio:
    "Dedicated, innovative and result-driven technology professional with deep roots in Electronic Engineering (Diploma from Bogura Government Polytechnic Institute) and ongoing BSc in Electrical & Electronic Engineering at Pundra University of Science & Technology. Currently serving as Product Sales Manager at BrandTECH (previously Product Source & Supply Manager at ClickTech). Skilled in mid-level laptop service & repairing, BIOS configuration, hardware diagnostics, and comprehensive IT consultation across Bangladesh.",
  location: "Dhormogasa, Gabtali, Bogura, Bangladesh",
  contactEmail: "ytabhabibbd@gmail.com",
  phone: "+880 1625-384221",
  whatsappNumber: "+8801625384221",
  availabilityStatus: "Available for Consultations & Hardware Solutions",
  availabilityColor: "emerald",
  currencySymbol: "৳",
  resumeUrl: "/api/resume/download",
  profilePhotoUrl: "/assets/aistudio/ahsan_habib_profile.jpg",
  githubUrl: "https://github.com",
  linkedinUrl: "https://linkedin.com",
  facebookUrl: "https://www.facebook.com/abhabib.bd",
  youtubeUrl: "https://youtube.com",
  address: "Dhormogasa, Gabtali, Bogura-5800, Bangladesh",
  businessHours: "Sat - Thu: 09:30 AM - 08:30 PM (GMT+6)",
  heroKicker: "Hardware Specialist · EEE Engineer · BrandTECH Sales Manager",
  notificationSettings: {
    adminNotificationEmail: "ytabhabibbd@gmail.com",
    adminNotificationPhone: "+8801625384221",
    notifyByEmail: true,
    notifyByWhatsApp: true,
    whatsAppGatewayUrl: "",
    callMeBotApiKey: "",
    webhookUrl: "",
    smtpHost: "",
    smtpPort: 465,
    smtpUser: "",
    smtpPass: "",
    smtpSecure: true,
  },
  heroCodeSnippet: `const consultant = {
  name: "Ahsan Habib",
  role: "Product Sales Manager & IT Consultant",
  company: "BrandTECH",
  education: "BSc in EEE (Ongoing) | Diploma in Electronics",
  location: "Bogura, Bangladesh",
  phone: "+880 1625-384221",
  specialties: ["Laptop Repair", "Hardware Procurement", "IT Consultation"],
  availableForConsulting: true,
};`,
  references: [
    {
      name: "Md Abu Taher",
      title: "CEO",
      organization: "BrandTECH",
      phone: "+880 1642-100115",
      email: "brandtaherbd@gmail.com",
    },
    {
      name: "Md. Asadullah Shohag",
      title: "Lecturer (Arabic)",
      organization: "Academic Institution",
      phone: "+880 1722-979458",
      email: "asadshohag199512@gmail.com",
    },
  ],
};

const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: "srv-1",
    slug: "custom-pc-build-consultation",
    title: "Custom PC Build Consultation",
    category: "pc_build",
    categoryLabel: "Custom PC Builds",
    shortDesc:
      "Component selection, compatibility verification, thermal headroom planning, and part sourcing guidance for gaming, 3D rendering, and office rigs.",
    fullDesc:
      "Avoid bottlenecked processors, underpowered power supplies, and thermal throttling. We review every component (CPU, GPU, Motherboard VRMs, RAM timings, NVMe speeds, and PSU 12V rails) tailored to your exact budget in BDT and software workloads.",
    startingPriceBDT: 1500,
    isCustomQuote: false,
    mode: "hybrid",
    estimatedDuration: "1 - 2 Days",
    benefits: [
      "Eliminate component bottlenecks before purchase",
      "Accurate local retail market price comparisons in BD",
      "Balanced airflow and thermal acoustic optimization",
      "Step-by-step assembly guidance or turn-key build oversight",
    ],
    faqs: [
      {
        question: "Do you provide the physical parts or just the list?",
        answer:
          "We provide both comprehensive parts lists with verified BD vendor availability and turn-key build assembly assistance.",
      },
      {
        question: "What budgets do you work with?",
        answer:
          "We cater to entry-level student builds starting from 40,000 BDT up to flagship workstations exceeding 450,000 BDT.",
      },
    ],
    icon: "Cpu",
    isFeatured: true,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: "srv-2",
    slug: "laptop-buying-consultation",
    title: "Laptop Buying Consultation",
    category: "laptop_buying",
    categoryLabel: "Laptops",
    shortDesc:
      "Unbiased evaluation of display color gamut, TGP wattage, thermal cooling design, battery longevity, and upgradability before you spend your money.",
    fullDesc:
      "Laptop spec sheets often mislead buyers regarding GPU TGP wattage, sRGB color gamuts, and soldered memory limitations. We guide you to the highest build quality and reliability for students, coders, and video editors.",
    startingPriceBDT: 800,
    isCustomQuote: false,
    mode: "online",
    estimatedDuration: "Same Day (2 - 4 Hours)",
    benefits: [
      "Detailed screen analysis (100% sRGB vs 45% NTSC warnings)",
      "Verification of upgradable RAM slots and storage expansions",
      "Avoid models with chronic hinge or overheating issues",
      "Direct vendor negotiation and warranty verification tips",
    ],
    faqs: [
      {
        question: "How do we communicate during consultation?",
        answer:
          "Via high-bandwidth WhatsApp call or Google Meet with live screen sharing of verified retail listings.",
      },
    ],
    icon: "Laptop",
    isFeatured: true,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: "srv-3",
    slug: "smartphone-buying-advice",
    title: "Smartphone Buying Advice",
    category: "smartphone_advice",
    categoryLabel: "Smartphones",
    shortDesc:
      "Independent camera sensor analysis, software update longevity, SoC sustained performance, and official vs unofficial warranty considerations in BD.",
    fullDesc:
      "Navigate official BTRC registration, gray-market pricing pitfalls, sensor sizes (OIS vs EIS), battery endurance ratings, and software support cycles for iPhone, Samsung, Xiaomi, and Google Pixel.",
    startingPriceBDT: 600,
    isCustomQuote: false,
    mode: "online",
    estimatedDuration: "2 - 3 Hours",
    benefits: [
      "Camera sensor vs marketing megapixel breakdown",
      "BTRC IMEI validation check guidance",
      "Display PWM dimming evaluation for eye comfort",
      "Maximum resale value retention advice",
    ],
    faqs: [
      {
        question:
          "Can you help choose between official and unofficial handsets?",
        answer:
          "Yes, we explain network band support, repairability, and official warranty value.",
      },
    ],
    icon: "Smartphone",
    isFeatured: false,
    isActive: true,
    displayOrder: 3,
  },
  {
    id: "srv-4",
    slug: "smart-tv-and-monitor-consultation",
    title: "Smart TV & Monitor Consultation",
    category: "display_tv",
    categoryLabel: "Displays",
    shortDesc:
      "Color calibration requirements, IPS vs OLED vs VA panels, HDMI 2.1 bandwidth, and viewing distance ergonomics.",
    fullDesc:
      "Choosing the right monitor or Smart TV requires understanding color accuracy (DCI-P3, AdobeRGB), response times, refresh rates, backlight bleeding, and true HDR brightness capabilities.",
    startingPriceBDT: 1000,
    isCustomQuote: false,
    mode: "online",
    estimatedDuration: "1 Day",
    benefits: [
      "Panel type matching (IPS for color, OLED for contrast)",
      "Refresh rate and GPU sync compatibility (G-Sync/FreeSync)",
      "Subpixel layout inspection for sharp text rendering",
    ],
    faqs: [],
    icon: "Monitor",
    isFeatured: false,
    isActive: true,
    displayOrder: 4,
  },
  {
    id: "srv-5",
    slug: "server-and-workstation-consultation",
    title: "Server & Workstation Consultation",
    category: "server_workstation",
    categoryLabel: "Workstations & Servers",
    shortDesc:
      "High-throughput multi-GPU AI/ML workstations, virtualization hosts (Proxmox/ESXi), ECC RAM configs, and RAID storage architecture.",
    fullDesc:
      "Tailored engineering workstation and departmental server deployment for architects, software studios, and data analysts. We handle compute clustering, IPMI remote management, and redundancy planning.",
    startingPriceBDT: 5000,
    isCustomQuote: true,
    mode: "hybrid",
    estimatedDuration: "3 - 5 Days",
    benefits: [
      "True ECC memory architecture and stability guarantees",
      "NVMe RAID 1/5/10 data protection with automated off-site sync",
      "Multi-GPU PCIe lane allocation calculations",
      "Quiet acoustic tuning for office environments",
    ],
    faqs: [
      {
        question: "Do you support Linux and Proxmox hypervisors?",
        answer:
          "Yes, we specialize in Linux, Ubuntu Server, Debian, TrueNAS SCALE, and Proxmox VE environments.",
      },
    ],
    icon: "Server",
    isFeatured: true,
    isActive: true,
    displayOrder: 5,
  },
  {
    id: "srv-6",
    slug: "cctv-planning-and-installation-guidance",
    title: "CCTV Planning & Security Guidance",
    category: "cctv_security",
    categoryLabel: "CCTV & Security",
    shortDesc:
      "IP camera focal length calculation, NVR PoE channel planning, night vision range assessment, and secure remote mobile monitoring setup.",
    fullDesc:
      "Eliminate blind spots in commercial offices, shops, and residences. We calculate lens millimeter requirements (2.8mm wide vs 6mm targeted), NVR storage retention days in H.265+, and secure VPN access without cloud vulnerabilities.",
    startingPriceBDT: 3500,
    isCustomQuote: true,
    mode: "onsite",
    estimatedDuration: "2 - 4 Days",
    benefits: [
      "Precise camera location blueprint with angle coverage",
      "Bandwidth and Western Digital Purple/Seagate SkyHawk HDD sizing",
      "Hardened remote viewing with dynamic DNS and zero port-forwarding risks",
      "Battery backup calculation for zero blackout downtime",
    ],
    faqs: [],
    icon: "ShieldAlert",
    isFeatured: true,
    isActive: true,
    displayOrder: 6,
  },
  {
    id: "srv-7",
    slug: "laptop-repair-and-troubleshooting",
    title: "Laptop Repair & Troubleshooting",
    category: "laptop_repair",
    categoryLabel: "Hardware Diagnostics",
    shortDesc:
      "Thermal paste renewal with phase-change pads, broken hinge rebuilding, power VRM short-circuit diagnosis, and blue-screen analysis.",
    fullDesc:
      "Restore high thermal performance and fix hardware crashes. We perform precision diagnostics for overheating throttles, fan bearing noise, battery degradation, and keyboard replacements.",
    startingPriceBDT: 1200,
    isCustomQuote: false,
    mode: "onsite",
    estimatedDuration: "1 - 2 Days",
    benefits: [
      "Honeywell PTM7950 or Arctic MX-6 premium thermal interface renewal",
      "Internal acoustic cleaning of fin stacks and fan blowers",
      "BSOD memory dump and driver crash debugging",
    ],
    faqs: [],
    icon: "Wrench",
    isFeatured: false,
    isActive: true,
    displayOrder: 7,
  },
  {
    id: "srv-8",
    slug: "mobile-repair-and-troubleshooting",
    title: "Mobile Diagnostics & Advisory",
    category: "mobile_repair",
    categoryLabel: "Mobile Diagnostics",
    shortDesc:
      "Screen replacement authenticity checks, battery cycle verification, bootloop data recovery, and moisture damage mitigation.",
    fullDesc:
      "Get expert guidance on whether your damaged smartphone is worth repairing or replacing, original OEM parts validation, and emergency data retrieval from bricked devices.",
    startingPriceBDT: 800,
    isCustomQuote: false,
    mode: "hybrid",
    estimatedDuration: "1 Day",
    benefits: [
      "Original OLED vs cheap TFT replacement detection",
      "Battery health verification via hardware logs",
      "Secure data backup before depot repairs",
    ],
    faqs: [],
    icon: "SmartphoneNfc",
    isFeatured: false,
    isActive: true,
    displayOrder: 8,
  },
  {
    id: "srv-9",
    slug: "software-installation-and-optimization",
    title: "Software Installation & Optimization",
    category: "software_optimization",
    categoryLabel: "System Optimization",
    shortDesc:
      "Bloatware debloating, Windows 11 telemetry stripping, driver stability sweeps, and color-calibrated creative software suites setup.",
    fullDesc:
      "Transform a sluggish machine into a lightning-fast workstation. We strip background telemetry, tune virtual memory paging, clean registry bottlenecks, and ensure clean driver installs without conflicting software.",
    startingPriceBDT: 1000,
    isCustomQuote: false,
    mode: "hybrid",
    estimatedDuration: "3 - 6 Hours",
    benefits: [
      "Zero bloatware clean OS installation with official licenses",
      "DDU clean graphics driver installation",
      "Power plan latency and DPC latency reduction for audio/video",
    ],
    faqs: [],
    icon: "Gauge",
    isFeatured: false,
    isActive: true,
    displayOrder: 9,
  },
  {
    id: "srv-10",
    slug: "networking-and-wifi-setup",
    title: "Networking & Wi-Fi Architecture",
    category: "networking_wifi",
    categoryLabel: "Networking",
    shortDesc:
      "MikroTik router configuration, seamless multi-floor Wi-Fi mesh systems, Cat6/Cat6A cabling, and bandwidth bandwidth queue management.",
    fullDesc:
      "Say goodbye to dead zones and gaming lag spikes. We engineer reliable dual-band/tri-band mesh wireless networks, configure MikroTik RouterOS queues for fair bandwidth distribution, and isolate IoT devices.",
    startingPriceBDT: 2500,
    isCustomQuote: true,
    mode: "onsite",
    estimatedDuration: "1 - 3 Days",
    benefits: [
      "Elimination of bufferbloat and latency jitter",
      "Separate secure guest and smart-home IoT VLANs",
      "Gigabit network throughput across every room",
    ],
    faqs: [],
    icon: "Wifi",
    isFeatured: true,
    isActive: true,
    displayOrder: 10,
  },
  {
    id: "srv-11",
    slug: "computer-accessories-consultation",
    title: "Computer Accessories Consultation",
    category: "accessories_consultation",
    categoryLabel: "Peripherals",
    shortDesc:
      "Ergonomic mechanical keyboards, optical mouse sensors, audio DAC/amps, and studio microphone boom arm planning.",
    fullDesc:
      "Complete your productivity or competitive gaming setup. We guide you through mechanical switch choices (linear vs tactile), custom keycaps, mouse weight balance, and studio sound equipment.",
    startingPriceBDT: 500,
    isCustomQuote: false,
    mode: "online",
    estimatedDuration: "1 - 2 Hours",
    benefits: [
      "RSI-preventing ergonomic alignment",
      "Audio interface and studio condenser mic advice",
      "Desk mat and cable channel routing aesthetic",
    ],
    faqs: [],
    icon: "Headphones",
    isFeatured: false,
    isActive: true,
    displayOrder: 11,
  },
  {
    id: "srv-12",
    slug: "general-it-support",
    title: "General IT Support & Retainer",
    category: "general_it",
    categoryLabel: "Managed IT",
    shortDesc:
      "On-demand remote and on-site troubleshooting for small offices, creative agencies, and home workstations.",
    fullDesc:
      "Comprehensive monthly or per-incident IT support. We handle printer network jams, NAS shared folder permissions, automated cloud backups, malware removal, and emergency disaster recovery.",
    startingPriceBDT: 3000,
    isCustomQuote: true,
    mode: "hybrid",
    estimatedDuration: "On Demand",
    benefits: [
      "Guaranteed priority 2-hour response window",
      "Preventative monthly hardware dusting and health audits",
      "Automated 3-2-1 backup strategy implementation",
    ],
    faqs: [],
    icon: "LifeBuoy",
    isFeatured: false,
    isActive: true,
    displayOrder: 12,
  },
];

const INITIAL_PROJECTS: ProjectItem[] = [
  {
    id: "proj-1",
    slug: "dual-loop-workstation-pc",
    title: "Flagship 4K Rendering & Deep Learning Workstation",
    category: "custom_pc",
    categoryLabel: "Custom PC Builds",
    summary:
      "Custom architected dual-chamber workstation for an architectural 3D studio in Banani, Dhaka, featuring optimized thermal airflow and silent acoustic operation under heavy 8-hour rendering loops.",
    description:
      "Designed and assembled a 32-thread high-end workstation with 64GB DDR5 low-latency RAM, PCIe Gen5 NVMe scratch drive, and RTX 4090 GPU. Tuned fan curves and undervolted CPU core offsets to drop peak temperatures by 14°C.",
    technologies: [
      "Intel Core i9 14900K",
      "RTX 4090 24GB",
      "64GB DDR5 6000MHz",
      "Thermalright AIO",
      "Corsair 1000W Platinum",
    ],
    galleryImages: [],
    challenges:
      "High ambient room temperature during Dhaka summer and strict noise thresholds for open studio recording.",
    solutions:
      "Installed high static pressure intake fans, tuned custom BIOS power limits (PL1/PL2 at 253W locked), and verified thermal stability using Cinebench and OCCT stress passes.",
    results:
      "Zero thermal throttling under 100% compute load with fan acoustics remaining below 38 dBA.",
    completedDate: "September 2026",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "proj-2",
    slug: "commercial-mesh-wifi-mikrotik",
    title: "3-Story Commercial Space Seamless Wi-Fi & MikroTik Setup",
    category: "networking",
    categoryLabel: "Networking",
    summary:
      "Engineered an enterprise-grade dual-band Wi-Fi network with seamless 802.11r roaming and MikroTik bandwidth queuing for a 45-person digital marketing agency in Uttara.",
    description:
      "Replaced erratic consumer routers with a central MikroTik hEX S router running RouterOS with PCQ bandwidth balancing and 4 ceiling-mounted PoE access points across three building levels.",
    technologies: [
      "MikroTik RouterOS",
      "PoE Gigabit Switches",
      "Cat6A Shielded Cabling",
      "VLAN Segmentation",
      "Fast Roaming",
    ],
    challenges:
      "Heavy concrete walls caused severe packet drops and video call disconnects during employee movement between floors.",
    solutions:
      "Conducted RF channel analysis to avoid co-channel interference, mounted APs centrally, and deployed fast 802.11k/v/r BSS transition roaming.",
    results:
      "100% coverage with latency under 12ms and seamless roaming without dropped calls across all 3 floors.",
    completedDate: "August 2026",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "proj-3",
    slug: "warehouse-16ch-ip-cctv",
    title: "16-Channel 4MP IP CCTV Infrastructure for Logistics Hub",
    category: "cctv",
    categoryLabel: "CCTV & Security",
    summary:
      "Planned, deployed, and configured a high-definition 16-channel IP surveillance system with Smart IR night vision and redundant UPS backup in Gazipur.",
    description:
      "Engineered camera placements covering perimeter fencing, loading bays, and cash registers. Deployed NVR with 16TB Western Digital Purple storage and isolated CCTV LAN to prevent internet snooping.",
    technologies: [
      "4MP Starlight IP Cameras",
      "16-Channel PoE NVR",
      "16TB Surveillance Storage",
      "H.265+ Codec",
      "Smart Motion Intrusion",
    ],
    challenges:
      "Frequent area power fluctuations and severe low-light conditions at exterior loading docks.",
    solutions:
      "Installed online pure-sine wave UPS with surge arrestors and deployed Starlight sensor cameras with 40-meter infrared night illumination.",
    results:
      "30-day continuous archive with instant smartphone alerts upon unauthorized perimeter tripwire breaches.",
    completedDate: "July 2026",
    isFeatured: true,
    isPublished: true,
  },
  {
    id: "proj-4",
    slug: "gaming-laptop-vrm-repaste-restoration",
    title: "High-Performance Gaming Laptop Thermal & VRM Overhaul",
    category: "hardware_repair",
    categoryLabel: "Hardware Diagnostics",
    summary:
      "Complete thermal rescue and VRM cooling restoration for a throttling gaming laptop suffering from thermal shutdowns during competitive gaming sessions.",
    description:
      "Disassembled clogged copper heat sink fins, removed dried factory paste, installed Honeywell PTM7950 phase-change thermal pad, replaced VRM thermal putty with high-thermal-conductivity K5 Pro, and rebuilt fractured hinge mounting.",
    technologies: [
      "Honeywell PTM7950",
      "K5 Pro Thermal Putty",
      "Precision Ultrasonic Cleaning",
      "Copper Heatpipe Lap Tuning",
    ],
    challenges:
      "Factory thermal pads had dried and cracked, causing GPU hotspot temperatures to hit 104°C and triggering emergency throttles.",
    solutions:
      "Cleaned surfaces using 99% isopropyl alcohol, applied phase-change interface, and reinforced structural hinge posts with epoxy resin.",
    results:
      "GPU hotspot temperature dropped from 104°C to 78°C, sustaining stable 165 FPS without stutter.",
    completedDate: "May 2026",
    isFeatured: false,
    isPublished: true,
  },
  {
    id: "proj-5",
    slug: "proxmox-homelab-virtualization",
    title: "Redundant Proxmox VE Server & Media Cloud Deployment",
    category: "it_infra",
    categoryLabel: "IT Infrastructure",
    summary:
      "Assembled and deployed a power-efficient 24/7 home server running Proxmox VE, TrueNAS ZFS storage pool, Nextcloud, and automated encrypted off-site backups.",
    description:
      "Repurposed workstation hardware into an enterprise hypervisor hosting Docker containers, local DNS ad-blocking (Pi-hole), automated surveillance archiving, and personal cloud syncing.",
    technologies: [
      "Proxmox VE",
      "TrueNAS ZFS",
      "Docker",
      "WireGuard VPN",
      "ZFS Mirror Array",
    ],
    challenges:
      "Achieving sub-45W idle power consumption while ensuring zero data loss across mirror drive failures.",
    solutions:
      "Configured C-state BIOS sleep parameters, configured ZFS scrub schedules, and automated overnight encrypted snapshots to cloud storage.",
    results:
      "Reliable 99.98% uptime with instantaneous remote file access via WireGuard VPN.",
    completedDate: "March 2026",
    isFeatured: false,
    isPublished: true,
  },
];

const INITIAL_SKILLS: SkillCategoryGroup[] = [
  {
    id: "cat-1",
    name: "Hardware Service & Repairing",
    skills: [
      {
        name: "Mid-Level Laptop Service & Repairing",
        level: "Expert",
        note: "Certified by IBM Solution",
      },
      {
        name: "Basic Mobile Service & Repairing",
        level: "Advanced",
        note: "Certified by Tech Gurus",
      },
      {
        name: "BIOS Diagnostics & Firmware Recovery",
        level: "Advanced",
        note: "Hardware chip-level setup",
      },
      {
        name: "Hardware Component Assembly & Testing",
        level: "Expert",
        note: "Thermal tuning & multi-meter test",
      },
      {
        name: "Error Fixing & Hardware Troubleshooting",
        level: "Expert",
        note: "Diagnostic root cause isolation",
      },
    ],
  },
  {
    id: "cat-2",
    name: "Product & Supply Chain Management",
    skills: [
      {
        name: "Product Sales Management",
        level: "Expert",
        note: "BrandTECH Manager",
      },
      {
        name: "Product Sourcing & Supply Chain",
        level: "Expert",
        note: "Former ClickTech Lead",
      },
      {
        name: "Market Pricing & Vendor Negotiation",
        level: "Advanced",
        note: "Bogura tech market lead",
      },
      {
        name: "Inventory & Stock Logistics",
        level: "Advanced",
        note: "Commercial tracking & warranty",
      },
    ],
  },
  {
    id: "cat-3",
    name: "Software, Development & Office Productivity",
    skills: [
      {
        name: "Mobile App Development",
        level: "Advanced",
        note: "Learn With Rabbil Hasan",
      },
      {
        name: "Data Entry, Spreadsheets & Excel Formulas",
        level: "Expert",
        note: "Functions, charts & analysis",
      },
      {
        name: "Presentation Design (PowerPoint, Google Slides)",
        level: "Advanced",
        note: "Commercial pitch decks",
      },
      {
        name: "Productivity Suites (Google Workspace, MS Office)",
        level: "Expert",
        note: "Docs, Sheets, Cloud sync",
      },
      {
        name: "Basic Software Installation & OS Optimization",
        level: "Expert",
        note: "OS debloating & setup",
      },
    ],
  },
  {
    id: "cat-4",
    name: "Language & Professional Leadership",
    skills: [
      { name: "Bangla (Native)", level: "Expert", note: "Mother tongue" },
      {
        name: "English (Intermediate)",
        level: "Advanced",
        note: "Technical & client communication",
      },
      {
        name: "Team Leadership & Customer Relationship",
        level: "Expert",
        note: "Client consulting & store leadership",
      },
    ],
  },
];

const INITIAL_EXPERIENCE: ExperienceItem[] = [
  {
    id: "exp-1",
    title: "Product Sales Manager",
    organization: "BrandTECH",
    location: "Joleswaritola, Bogura-5800, Bangladesh",
    employmentType: "Full-time",
    startDate: "2026",
    endDate: "Present",
    isCurrent: true,
    description:
      "Directing product sales operations, client tech advisory, hardware inventory, and customer tech consulting for IT systems, mobile gadgets, and computer hardware at BrandTECH.",
    achievements: [
      "Managing commercial sales and hardware consultation pipelines with sustained retail and corporate client satisfaction.",
      "Providing hands-on hardware selection, warranty processing, and diagnostic advisory to customers across the northern region.",
      "Coordinating direct vendor distribution and quality inspection for computing hardware.",
    ],
    technologies: [
      "Sales Management",
      "Hardware Diagnostics",
      "Client Advisory",
      "Retail IT Management",
      "Tech Consultation",
    ],
  },
  {
    id: "exp-2",
    title: "Product Source & Supply Manager",
    organization: "ClickTech",
    location: "Shah Tower, Romena Road, Bogura, Bangladesh",
    employmentType: "Full-time",
    startDate: "2024",
    endDate: "2026",
    isCurrent: false,
    description:
      "Spearheaded product sourcing, wholesale procurement logistics, component verification, and client delivery pipelines for IT accessories and hardware.",
    achievements: [
      "Successfully optimized component procurement costs while upholding strict hardware quality benchmarks.",
      "Maintained consistent availability of high-demand computer parts, mobile accessories, and service components.",
      "Strengthened supply partnerships with national tech distributors.",
    ],
    technologies: [
      "Supply Chain Logistics",
      "Procurement Strategy",
      "Vendor Relations",
      "Inventory Quality Assurance",
    ],
  },
];

const INITIAL_EDUCATION: EducationItem[] = [
  {
    id: "edu-1",
    institution: "Pundra University of Science & Technology, Bogura",
    degree:
      "Bachelor of Science (B.Sc.) in Electrical & Electronic Engineering (EEE)",
    field: "Electrical & Electronic Engineering",
    startDate: "Ongoing",
    endDate: "Present",
    result: "2nd Semester (Ongoing)",
    description:
      "Comprehensive study covering circuit analysis, electronics, power systems, digital logic, and semiconductor engineering.",
  },
  {
    id: "edu-2",
    institution: "Bogura Government Polytechnic Institute",
    degree: "Diploma in Electronic Engineering",
    field: "Electronic Engineering",
    startDate: "2021",
    endDate: "2025",
    result: "Completed (2025)",
    description:
      "Rigorous practical and theoretical curriculum in semiconductor devices, microprocessors, embedded circuitry, circuit troubleshooting, and consumer electronics repair.",
  },
];

const INITIAL_CERTIFICATIONS: CertificationItem[] = [
  {
    id: "cert-1",
    title: "Mid-Level Laptop Service and Repairing",
    issuingOrganization: "IBM Solution",
    issueDate: "Certified",
    credentialId: "IBM-LSR-MID",
    credentialUrl: "",
    description:
      "Professional training in laptop motherboard diagnostics, power rail tracing, BIOS reprogramming, component soldering, screen replacement, and thermal architecture.",
  },
  {
    id: "cert-2",
    title: "Basic Service and Repairing",
    issuingOrganization: "Tech Gurus",
    issueDate: "Certified",
    credentialId: "TG-BSR-CERT",
    credentialUrl: "",
    description:
      "Foundation in electronic device diagnostics, mobile hardware inspection, component testing, multimeter measurement, and safety protocols.",
  },
  {
    id: "cert-3",
    title: "Mobile App Development",
    issuingOrganization: "Learn With Rabbil Hasan",
    issueDate: "Certified",
    credentialId: "LWRH-MAD-CERT",
    credentialUrl: "",
    description:
      "Modern application development covering architecture, state management, REST API integration, and cross-platform UI engineering.",
  },
];

const INITIAL_BLOG_POSTS: BlogPost[] = [
  {
    id: "post-1",
    slug: "pc-building-guide-bangladesh-2026",
    title:
      "Building a High-Performance PC in Bangladesh (2026): Avoiding Common Retail Pitfalls",
    excerpt:
      "A practical guide to navigating local PC hardware markets in Multiplan Center and IDB Bhaban. Learn how to verify authentic warranties, balance CPU-GPU ratios, and avoid overpaying for underperforming components.",
    content: `Building a desktop computer in Bangladesh has evolved significantly in 2026. While component availability in major tech hubs like Multiplan Center (Elephant Road) and BCS Computer City (IDB Bhaban) is abundant, buyers frequently fall victim to deceptive marketing tactics.

### 1. The Power Supply Unit (PSU) Trap
The single most common mistake local buyers make is purchasing uncertified "750W" generic power supplies bundled with cheap cases. A poor quality PSU lacks over-voltage (OVP) and over-power (OPP) protection, meaning a voltage transient from local power fluctuations can permanently fry your expensive GPU and motherboard. Always insist on a certified 80 PLUS Bronze or Gold power supply from reputable tier-A/tier-B manufacturers (such as Corsair, Seasonic, or Cooler Master).

### 2. Motherboard VRMs: Why Specifications Matter
Local retailers often pair an unlocked Intel Core i7 or high-end AMD Ryzen processor with the cheapest entry-level H-series or A-series motherboard. While the CPU physically fits the socket, the low-phase voltage regulator modules (VRMs) without heatsinks will overheat within 15 minutes of heavy load, causing your processor to throttle down to half its rated clock speed.

### 3. RAM Configurations: Dual Channel is Mandatory
Never buy a single 16GB stick to save a few hundred Taka. Running RAM in dual-channel mode (two 8GB or two 16GB modules in alternating slots 2 and 4) literally doubles your memory bandwidth, boosting gaming minimum 1% framerates by up to 25%.

If you'd like custom parts advice tailored to your exact budget in BDT, check out our Custom PC Build Consultation service.`,
    category: "PC Building Guides",
    tags: [
      "PC Building",
      "Hardware Guide",
      "Bangladesh Tech",
      "Thermal Optimization",
    ],
    readingTimeMinutes: 5,
    isPublished: true,
    publishedAt: "2026-10-15",
    seoTitle: "Building a PC in Bangladesh (2026) | Tech Consult BD",
    seoDescription:
      "Expert guide to building a custom PC in Bangladesh without getting ripped off on warranties, weak VRMs, or cheap PSUs.",
  },
  {
    id: "post-2",
    slug: "laptop-tgp-wattage-explained",
    title: "Why Laptop GPU TGP Wattage Matters More Than the Model Name",
    excerpt:
      "Why a 100W RTX 4060 laptop frequently crushes a throttled 45W RTX 4070. What manufacturers hide on the box and how to inspect thermal ceilings before purchase.",
    content: `When shopping for a gaming or creative workstation laptop in Bangladesh, looking only at the graphics card badge (e.g., "RTX 4070") will often mislead you.

### What is Total Graphics Power (TGP)?
TGP represents the maximum continuous electrical power in watts that a laptop's cooling chassis can deliver to the GPU. Modern mobile chips dynamically adjust their clock speeds according to available wattage and temperature.

For example, a high-airflow chassis delivering 140W of TGP to an RTX 4060 will regularly outperform a slim ultra-thin laptop that throttles an RTX 4070 down to a starved 45W limit.

### Key Factors to Check Before Buying:
1. **Manufacturer Whitepapers**: Verify the exact TGP wattage in the fine print.
2. **Display Color Gamut**: Ensure the panel covers at least 100% sRGB (or 72% NTSC) rather than washed-out 45% NTSC panels.
3. **RAM Upgradability**: Look out for soldered LPDDR RAM vs standard SO-DIMM slots.

Book our Laptop Buying Consultation for an unbiased evaluation of any model before you commit.`,
    category: "Laptop Buying Guides",
    tags: ["Laptops", "GPU Wattage", "TGP", "Buying Advice"],
    readingTimeMinutes: 4,
    isPublished: true,
    publishedAt: "2026-09-28",
    seoTitle: "Laptop GPU TGP Wattage Guide | Tech Consult BD",
    seoDescription:
      "Understand laptop TGP wattage and avoid buying underpowered GPUs.",
  },
  {
    id: "post-3",
    slug: "eliminating-wifi-dead-zones-dhaka-apartments",
    title:
      "Eliminating Wi-Fi Dead Zones in Reinforced Concrete Dhaka Apartments",
    excerpt:
      "Understanding 5GHz wall penetration physics, why cheap single-band repeaters worsen latency, and how to configure a rock-solid mesh or wired backhaul network.",
    content: `Apartments across Dhaka and major cities in Bangladesh feature thick brick and reinforced concrete structural beams. These materials absorb high-frequency 5GHz Wi-Fi waves rapidly, leading to the infamous "full signal in the drawing room, zero connection in the bedroom" problem.

### The Illusion of Wi-Fi Repeaters
Cheap plug-in Wi-Fi repeaters receive an already weakened signal and re-broadcast it on the same radio channel, halving your bandwidth and doubling ping latency.

### The Real Solutions:
1. **Wired Ethernet Backhaul**: The gold standard. Running Cat6 cables from your main router to access points in distant rooms ensures full Gigabit throughput.
2. **Tri-Band Dedicated Mesh**: If cabling is not possible, a tri-band mesh system with a dedicated wireless backhaul band delivers smooth roaming without dropped Zoom or gaming sessions.
3. **Bandwidth Management with MikroTik**: Eliminate bufferbloat so one person downloading a large file doesn't freeze everyone else's video stream.`,
    category: "Networking",
    tags: ["Networking", "Wi-Fi", "MikroTik", "Mesh Network"],
    readingTimeMinutes: 4,
    isPublished: true,
    publishedAt: "2026-08-12",
    seoTitle: "Eliminate Wi-Fi Dead Zones in Concrete Homes | Tech Consult BD",
    seoDescription:
      "Practical networking architecture to overcome thick concrete walls and eliminate Wi-Fi lag.",
  },
];

const INITIAL_INQUIRIES: ConsultationInquiry[] = [
  {
    id: "inq-101",
    fullName: "Tanvir Ahmed",
    email: "tanvir.creative@gmail.com",
    phone: "+880 1819 112233",
    whatsapp: "+8801819112233",
    serviceCategory: "pc_build",
    budgetBDT: 185000,
    primaryUseCase:
      "4K Premiere Pro & After Effects motion design rig with dual monitor setup",
    preferredBrands: "AMD Ryzen 9, ASUS or MSI motherboard, NVIDIA GPU",
    currentDeviceOrSpecs:
      "Old Core i7-7700K desktop that keeps freezing during 4K exports",
    technicalIssueDescription:
      "Need a stable rendering build that will not overheat during long night render queues. Need advice on best local parts pricing.",
    location: "Dhanmondi, Dhaka",
    urgency: "within_week",
    preferredContactMethod: "whatsapp",
    status: "new",
    adminNotes:
      "High priority customer. Recommend Ryzen 7900X + 64GB DDR5 + RTX 4070 Super configuration.",
    createdAt: "2026-10-30T14:32:00.000Z",
  },
  {
    id: "inq-102",
    fullName: "Dr. Shahriar Kabir",
    email: "dr.shahriar@consultant.org",
    phone: "+880 1712 445566",
    whatsapp: "+8801712445566",
    serviceCategory: "cctv_security",
    budgetBDT: 85000,
    primaryUseCase:
      "Private clinic waiting room and entrance monitoring with 8 HD cameras",
    technicalIssueDescription:
      "Need 8 IP cameras with audio recording and 3 weeks continuous recording backup. Zero open ports on router for patient privacy.",
    location: "Uttara Sector 11, Dhaka",
    urgency: "immediate_48h",
    preferredContactMethod: "phone",
    status: "contacted",
    adminNotes:
      "Called on Oct 30 afternoon. Clinic inspection scheduled for Saturday 11 AM.",
    createdAt: "2026-10-29T09:15:00.000Z",
  },
];

class StorageService {
  private notifyListeners() {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("habib_content_updated"));
    }
  }

  // Initial sync from persistent server disk database
  async syncWithServer(): Promise<void> {
    try {
      const res = await fetch("/api/data");
      if (res.ok) {
        const data = await res.json();
        if (data.settings)
          localStorage.setItem(
            STORAGE_KEYS.SETTINGS,
            JSON.stringify(data.settings),
          );
        if (data.services)
          localStorage.setItem(
            STORAGE_KEYS.SERVICES,
            JSON.stringify(data.services),
          );
        if (data.projects)
          localStorage.setItem(
            STORAGE_KEYS.PROJECTS,
            JSON.stringify(data.projects),
          );
        if (data.skills)
          localStorage.setItem(
            STORAGE_KEYS.SKILLS,
            JSON.stringify(data.skills),
          );
        if (data.experience)
          localStorage.setItem(
            STORAGE_KEYS.EXPERIENCE,
            JSON.stringify(data.experience),
          );
        if (data.education)
          localStorage.setItem(
            STORAGE_KEYS.EDUCATION,
            JSON.stringify(data.education),
          );
        if (data.certifications)
          localStorage.setItem(
            STORAGE_KEYS.CERTIFICATIONS,
            JSON.stringify(data.certifications),
          );
        if (data.blogPosts)
          localStorage.setItem(
            STORAGE_KEYS.BLOG_POSTS,
            JSON.stringify(data.blogPosts),
          );
        if (data.inquiries)
          localStorage.setItem(
            STORAGE_KEYS.INQUIRIES,
            JSON.stringify(data.inquiries),
          );
        this.notifyListeners();
      }
    } catch {
      // Local fallback in case network unavailable
    }
  }

  // --- SETTINGS ---
  getSettings(): SiteSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_SETTINGS;
  }

  saveSettings(settings: SiteSettings): void {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    this.notifyListeners();
    fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    }).catch(() => {});
  }

  // --- SERVICES ---
  getServices(): ServiceItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SERVICES);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_SERVICES;
  }

  saveService(service: ServiceItem): void {
    const list = this.getServices();
    const idx = list.findIndex((s) => s.id === service.id);
    if (idx >= 0) {
      list[idx] = service;
    } else {
      list.push(service);
    }
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(service),
    }).catch(() => {});
  }

  deleteService(id: string): void {
    const list = this.getServices().filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/services/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- PROJECTS ---
  getProjects(): ProjectItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_PROJECTS;
  }

  saveProject(project: ProjectItem): void {
    const list = this.getProjects();
    const idx = list.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      list[idx] = project;
    } else {
      list.push(project);
    }
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(project),
    }).catch(() => {});
  }

  deleteProject(id: string): void {
    const list = this.getProjects().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/projects/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- SKILLS ---
  getSkills(): SkillCategoryGroup[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SKILLS);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_SKILLS;
  }

  saveSkills(groups: SkillCategoryGroup[]): void {
    localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(groups));
    this.notifyListeners();
    fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(groups),
    }).catch(() => {});
  }

  // --- EXPERIENCE ---
  getExperience(): ExperienceItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EXPERIENCE);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_EXPERIENCE;
  }

  saveExperience(item: ExperienceItem): void {
    const list = this.getExperience();
    const idx = list.findIndex((e) => e.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.unshift(item);
    }
    localStorage.setItem(STORAGE_KEYS.EXPERIENCE, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/experience", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  }

  deleteExperience(id: string): void {
    const list = this.getExperience().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EXPERIENCE, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/experience/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- EDUCATION ---
  getEducation(): EducationItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.EDUCATION);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_EDUCATION;
  }

  saveEducation(item: EducationItem): void {
    const list = this.getEducation();
    const idx = list.findIndex((e) => e.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    localStorage.setItem(STORAGE_KEYS.EDUCATION, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/education", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  }

  deleteEducation(id: string): void {
    const list = this.getEducation().filter((e) => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EDUCATION, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/education/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- CERTIFICATIONS ---
  getCertifications(): CertificationItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CERTIFICATIONS);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_CERTIFICATIONS;
  }

  saveCertification(item: CertificationItem): void {
    const list = this.getCertifications();
    const idx = list.findIndex((c) => c.id === item.id);
    if (idx >= 0) {
      list[idx] = item;
    } else {
      list.push(item);
    }
    localStorage.setItem(STORAGE_KEYS.CERTIFICATIONS, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/certifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    }).catch(() => {});
  }

  deleteCertification(id: string): void {
    const list = this.getCertifications().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CERTIFICATIONS, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/certifications/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- BLOG POSTS ---
  getBlogPosts(): BlogPost[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BLOG_POSTS);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_BLOG_POSTS;
  }

  saveBlogPost(post: BlogPost): void {
    const list = this.getBlogPosts();
    const idx = list.findIndex((p) => p.id === post.id);
    if (idx >= 0) {
      list[idx] = post;
    } else {
      list.unshift(post);
    }
    localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/blog", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(post),
    }).catch(() => {});
  }

  deleteBlogPost(id: string): void {
    const list = this.getBlogPosts().filter((p) => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.BLOG_POSTS, JSON.stringify(list));
    this.notifyListeners();
    fetch(`/api/blog/${id}`, { method: "DELETE" }).catch(() => {});
  }

  // --- INQUIRIES ---
  getInquiries(): ConsultationInquiry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.INQUIRIES);
      if (data) return JSON.parse(data);
    } catch {
      // Fallback
    }
    return INITIAL_INQUIRIES;
  }

  createInquiry(
    inquiry: Omit<ConsultationInquiry, "id" | "status" | "createdAt">,
  ): ConsultationInquiry {
    const newInquiry: ConsultationInquiry = {
      ...inquiry,
      id: `inq-${Date.now()}`,
      status: "new",
      createdAt: new Date().toISOString(),
    };
    const list = this.getInquiries();
    list.unshift(newInquiry);
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(list));
    this.notifyListeners();
    fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newInquiry),
    }).catch(() => {});
    return newInquiry;
  }

  updateInquiryStatus(
    id: string,
    status: ConsultationInquiry["status"],
    adminNotes?: string,
  ): void {
    const list = this.getInquiries();
    const idx = list.findIndex((i) => i.id === id);
    if (idx >= 0) {
      list[idx].status = status;
      if (adminNotes !== undefined) {
        list[idx].adminNotes = adminNotes;
      }
      localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(list));
      this.notifyListeners();
      fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes }),
      }).catch(() => {});
    }
  }

  async deleteInquiry(id: string): Promise<boolean> {
    const list = this.getInquiries().filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEYS.INQUIRIES, JSON.stringify(list));
    this.notifyListeners();
    try {
      const res = await fetch(`/api/inquiries/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  // --- BACKUP & RESET ---
  resetAllToDefaults(): void {
    localStorage.setItem(
      STORAGE_KEYS.SETTINGS,
      JSON.stringify(INITIAL_SETTINGS),
    );
    localStorage.setItem(
      STORAGE_KEYS.SERVICES,
      JSON.stringify(INITIAL_SERVICES),
    );
    localStorage.setItem(
      STORAGE_KEYS.PROJECTS,
      JSON.stringify(INITIAL_PROJECTS),
    );
    localStorage.setItem(STORAGE_KEYS.SKILLS, JSON.stringify(INITIAL_SKILLS));
    localStorage.setItem(
      STORAGE_KEYS.EXPERIENCE,
      JSON.stringify(INITIAL_EXPERIENCE),
    );
    localStorage.setItem(
      STORAGE_KEYS.EDUCATION,
      JSON.stringify(INITIAL_EDUCATION),
    );
    localStorage.setItem(
      STORAGE_KEYS.CERTIFICATIONS,
      JSON.stringify(INITIAL_CERTIFICATIONS),
    );
    localStorage.setItem(
      STORAGE_KEYS.BLOG_POSTS,
      JSON.stringify(INITIAL_BLOG_POSTS),
    );
    localStorage.setItem(
      STORAGE_KEYS.INQUIRIES,
      JSON.stringify(INITIAL_INQUIRIES),
    );
    this.notifyListeners();
  }

  exportDataJson(): string {
    return JSON.stringify(
      {
        settings: this.getSettings(),
        services: this.getServices(),
        projects: this.getProjects(),
        skills: this.getSkills(),
        experience: this.getExperience(),
        education: this.getEducation(),
        certifications: this.getCertifications(),
        blogPosts: this.getBlogPosts(),
        inquiries: this.getInquiries(),
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    );
  }
}

export const storageService = new StorageService();

/** Seed content, used for server rendering and the first client render. */
export const DEFAULT_PORTFOLIO_DATA = {
  settings: INITIAL_SETTINGS,
  services: INITIAL_SERVICES,
  projects: INITIAL_PROJECTS,
  skills: INITIAL_SKILLS,
  experience: INITIAL_EXPERIENCE,
  education: INITIAL_EDUCATION,
  certifications: INITIAL_CERTIFICATIONS,
  blogPosts: INITIAL_BLOG_POSTS,
  inquiries: INITIAL_INQUIRIES,
};
