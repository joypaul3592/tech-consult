export type ServiceCategory =
  | "pc_build"
  | "laptop_buying"
  | "smartphone_advice"
  | "display_tv"
  | "server_workstation"
  | "cctv_security"
  | "laptop_repair"
  | "mobile_repair"
  | "software_optimization"
  | "networking_wifi"
  | "accessories_consultation"
  | "general_it";

export type ServiceMode = "online" | "onsite" | "hybrid";

export interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  shortDesc: string;
  fullDesc: string;
  startingPriceBDT: number;
  isCustomQuote: boolean;
  mode: ServiceMode;
  estimatedDuration: string;
  benefits: string[];
  faqs: { question: string; answer: string }[];
  icon: string;
  coverImage?: string;
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
}

export type ProjectCategory =
  | "custom_pc"
  | "hardware_repair"
  | "networking"
  | "cctv"
  | "software_dev"
  | "it_infra"
  | "tech_research";

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  summary: string;
  description: string;
  technologies: string[];
  coverImage?: string;
  galleryImages?: string[];
  challenges?: string;
  solutions?: string;
  results?: string;
  clientType?: string;
  completedDate: string;
  githubUrl?: string;
  liveDemoUrl?: string;
  isFeatured: boolean;
  isPublished: boolean;
}

export interface SkillCategoryGroup {
  id: string;
  name: string;
  skills: {
    name: string;
    level: "Proficient" | "Advanced" | "Expert";
    note?: string;
  }[];
}

export interface ExperienceItem {
  id: string;
  title: string;
  organization: string;
  location: string;
  employmentType: "Full-time" | "Contract" | "Consultant" | "Freelance";
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  description: string;
  achievements: string[];
  technologies: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
  result?: string;
  description?: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  credentialUrl?: string;
  credentialId?: string;
  description: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverImage?: string;
  readingTimeMinutes: number;
  isPublished: boolean;
  publishedAt: string;
  seoTitle?: string;
  seoDescription?: string;
}

export type InquiryStatus =
  "new" | "contacted" | "in_progress" | "quoted" | "completed" | "cancelled";

export interface ConsultationInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  whatsapp?: string;
  serviceCategory: string;
  budgetBDT: number;
  primaryUseCase: string;
  preferredBrands?: string;
  currentDeviceOrSpecs?: string;
  technicalIssueDescription: string;
  location: string;
  urgency: "flexible" | "within_week" | "immediate_48h";
  preferredContactMethod: "phone" | "email" | "whatsapp";
  status: InquiryStatus;
  adminNotes?: string;
  createdAt: string;
  notificationStatus?: {
    emailSent: boolean;
    emailError?: string;
    whatsappSent: boolean;
    whatsappError?: string;
    timestamp?: string;
  };
}

export interface NotificationSettings {
  adminNotificationEmail: string;
  adminNotificationPhone: string;
  notifyByEmail: boolean;
  notifyByWhatsApp: boolean;
  whatsAppGatewayUrl?: string;
  callMeBotApiKey?: string;
  webhookUrl?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
  smtpSecure?: boolean;
}

export interface NotificationLog {
  id: string;
  inquiryId: string;
  channel: "email" | "whatsapp" | "webhook";
  recipient: string;
  status: "sent" | "failed" | "simulated";
  details?: string;
  timestamp: string;
}

export interface SiteSettings {
  brandName: string;
  ownerName: string;
  headline: string;
  shortBio: string;
  fullBio: string;
  location: string;
  contactEmail: string;
  phone: string;
  whatsappNumber: string;
  availabilityStatus: string;
  availabilityColor: "emerald" | "amber" | "sky";
  currencySymbol: string;
  currencyCode?: string;
  resumeUrl?: string;
  profilePhotoUrl?: string;
  githubUrl?: string;
  linkedinUrl?: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  address: string;
  businessHours: string;
  heroKicker: string;
  heroCodeSnippet: string;
  notificationSettings?: NotificationSettings;
  references?: {
    name: string;
    title: string;
    organization: string;
    phone: string;
    email: string;
  }[];
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "admin";
  lastLoginAt?: string;
}
