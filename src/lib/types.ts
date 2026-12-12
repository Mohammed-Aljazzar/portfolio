export type Language = "ar" | "en";
export type Theme = "light" | "dark";
export type ProjectStatus = "delivered" | "in_progress" | "maintenance" | "paused";

export interface SiteConfig {
  id: number;
  nameAr: string;
  nameEn: string;
  titleAr: string;
  titleEn: string;
  bioAr: string;
  bioEn: string;
  heroTitlesAr?: string[];
  heroTitlesEn?: string[];
  availabilityStatusAr: string;
  availabilityStatusEn: string;
  isAvailable: boolean;
  email: string;
  phone: string;
  locationAr: string;
  locationEn: string;
  cvUrlAr: string;
  cvUrlEn: string;
  avatarUrl: string;
  aboutAvatarUrl?: string;
  yearsOfExperience: number;
  completedProjects: number;
  trainingProgramsCount: number;
  workshopsCount: number;
  traineesCount: number;
  trainingHours: number;
  socialLinks?: Record<string, string>;
  heroChannels?: string[];
  footerChannels?: string[];
  certifications?: CertificationItem[];
}

export interface Pillar {
  number: string;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  descriptionAr: string;
  descriptionEn: string;
  technologies: string[];
  icon: string;
  order: number;
}

export interface Project {
  id: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  category: "erp" | "backend" | "frontend" | "uiux";
  isFeatured: boolean;
  /** Defaults to delivered for projects created before status management. */
  projectStatus?: ProjectStatus;
  year?: string;
  roleAr?: string;
  roleEn?: string;
  clientAr?: string;
  clientEn?: string;
  projectTypeAr?: string;
  projectTypeEn?: string;
  summaryAr: string;
  summaryEn: string;
  challengeAr?: string;
  challengeEn?: string;
  solutionAr?: string;
  solutionEn?: string;
  architectureAr?: string;
  architectureEn?: string;
  keyFeaturesAr?: string[];
  keyFeaturesEn?: string[];
  myContributionsAr?: string[];
  myContributionsEn?: string[];
  outcomesAr?: string[];
  outcomesEn?: string[];
  galleryImages?: string[];
  techStack: string[];
  githubUrl?: string | null;
  liveDemoUrl?: string | null;
  behanceUrl?: string | null;
  coverImage: string;
  order: number;
  isHidden?: boolean;
}

export interface Experience {
  id: string;
  roleAr: string;
  roleEn: string;
  companyAr: string;
  companyEn: string;
  locationAr: string;
  locationEn: string;
  type: "remote" | "onsite" | "hybrid";
  startDate: string;
  endDate: string;
  startDateAr?: string;
  startDateEn?: string;
  endDateAr?: string;
  endDateEn?: string;
  isCurrent: boolean;
  highlightsAr: string[];
  highlightsEn: string[];
  techStack: string[];
  category: "engineering" | "operations";
  order: number;
  isHidden?: boolean;
}

export interface TrainingPartner {
  id?: string;
  nameAr: string;
  nameEn: string;
  roleAr?: string;
  roleEn?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  logoUrl?: string;
  websiteUrl?: string | null;
  isHidden?: boolean;
}

export interface TrainingProgram {
  id: string;
  titleAr: string;
  titleEn: string;
  organizationAr: string;
  organizationEn: string;
  category: string;
  batchesCount: number;
  totalHours: number;
  traineesCount: number;
  descriptionAr: string;
  descriptionEn: string;
  topicsAr: string[];
  topicsEn: string[];
  order: number;
  isHidden?: boolean;
}

export interface Workshop {
  id: string;
  titleAr: string;
  titleEn: string;
  organizationAr: string;
  organizationEn: string;
  date: string;
  hours?: number;
  totalHours?: number;
  beneficiariesCount: number;
  beneficiaries?: number;
  descriptionAr?: string;
  descriptionEn?: string;
  summaryAr?: string;
  summaryEn?: string;
  topicsAr?: string[];
  topicsEn?: string[];
  order: number;
  isHidden?: boolean;
}

export interface SkillItem {
  nameAr: string;
  nameEn: string;
  level: string;
  isCore: boolean;
}

export interface EducationItem {
  id: string;
  degreeAr: string;
  degreeEn: string;
  fieldAr: string;
  fieldEn: string;
  institutionAr: string;
  institutionEn: string;
  locationAr: string;
  locationEn: string;
  period: string;
  gradeAr: string;
  gradeEn: string;
  detailsAr?: string;
  detailsEn?: string;
}

export interface CertificationItem {
  id: string;
  titleAr: string;
  titleEn: string;
  issuerAr: string;
  issuerEn: string;
  dateAr: string;
  dateEn: string;
  credentialUrl?: string;
  badge?: string;
  categoryKey?: "erp_ai" | "web" | "uiux" | "mentorship" | string;
  isHidden?: boolean;
}

export interface SocialLinkItem {
  platform: string;
  labelAr: string;
  labelEn: string;
  url: string;
  isVisible: boolean;
  order: number;
}

export interface ContactMessageItem {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  requestType: string;
  requestTypeLabel?: string;
  message: string;
  lang?: string;
  status: "unread" | "read" | "replied";
  emailStatus?: "sent" | "failed" | "not_configured";
  emailError?: string;
  adminReply?: string;
  repliedAt?: string;
  createdAt: string;
}
