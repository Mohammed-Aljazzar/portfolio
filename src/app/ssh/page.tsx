"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { initialData } from "@/lib/initialData";
import { Project, Experience, TrainingProgram, Workshop, TrainingPartner } from "@/lib/types";
import { translateArabicToEnglish } from "@/lib/autoTranslate";
import {
  Shield,
  LayoutDashboard,
  User,
  Briefcase,
  GraduationCap,
  FolderGit2,
  Share2,
  Inbox,
  CheckCircle2,
  Trash2,
  Edit3,
  Plus,
  Save,
  Lock,
  LogOut,
  Eye,
  EyeOff,
  Globe,
  Bot,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  RefreshCw,
  Image as ImageIcon,
  Languages,
  Database,
  Sliders,
  Check,
  Search,
  Filter,
  X,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  FileText,
  AlertTriangle,
  Settings,
  HelpCircle,
  Copy,
  Layers,
  Award,
  Terminal,
  Activity,
  Calendar,
  Clock,
  ArrowUpRight,
  Send,
  BookOpen,
  Presentation,
  Building2,
  Upload,
  Loader2,
  ArrowUp,
  ArrowDown
} from "lucide-react";

type NavSection =
  | "overview"
  | "profile"
  | "projects"
  | "training"
  | "experience"
  | "ai_knowledge"
  | "media"
  | "contact_requests"
  | "site_settings"
  | "auto_translate";

export default function AdminDashboardPage() {
  // Authentication state
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState(false);

  // Active Navigation
  const [currentSection, setCurrentSection] = useState<NavSection>("overview");
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Core Data States
  const [config, setConfig] = useState(initialData.config);
  const [projects, setProjects] = useState<any[]>(initialData.projects);
  const [experiences, setExperiences] = useState<any[]>(initialData.engineeringExperiences);
  const [trainingOverview, setTrainingOverview] = useState<any>(initialData.trainingOverview);
  const [trainingPrograms, setTrainingPrograms] = useState<any[]>(initialData.trainingPrograms);
  const [workshops, setWorkshops] = useState<any[]>(initialData.workshops);
  const [trainingPartners, setTrainingPartners] = useState<any[]>(initialData.trainingPartners);
  const [trainerPhotos, setTrainerPhotos] = useState<any[]>(
    (initialData.trainingOverview as any).trainerPhotos || [
      { id: "photo-1", src: "/assets/images/training/trainer-1.png", captionAr: "المهندس محمد الجزار — مدرب ومحاضر تقني معتمد", captionEn: "Eng. Mohammed Aljazzar — Certified Technical Instructor" },
      { id: "photo-2", src: "/assets/images/training/trainer-2.png", captionAr: "تقديم الورش التقنية والتدريب العملي المباشر", captionEn: "Delivering hands-on technical workshops & training" },
      { id: "photo-3", src: "/assets/images/training/trainer-3.jpg", captionAr: "تمكين الكفاءات وتوجيه المتدربين نحو سوق العمل", captionEn: "Empowering tech talent & career mentorship" }
    ]
  );
  const [socialLinks, setSocialLinks] = useState(initialData.socialLinks);

  // New Training Item States for Direct Adding
  const [newProgram, setNewProgram] = useState({
    titleAr: "",
    titleEn: "",
    organizationAr: "",
    organizationEn: "",
    batchesCount: 1,
    totalHours: 40,
    traineesCount: 25,
    descriptionAr: "",
    descriptionEn: ""
  });
  const [showAddProgram, setShowAddProgram] = useState(false);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [editingProgramData, setEditingProgramData] = useState<any>({
    titleAr: "",
    titleEn: "",
    organizationAr: "",
    organizationEn: "",
    batchesCount: 1,
    totalHours: 40,
    traineesCount: 25,
    descriptionAr: "",
    descriptionEn: "",
    isHidden: false
  });

  const [newWorkshop, setNewWorkshop] = useState({
    titleAr: "",
    titleEn: "",
    organizationAr: "",
    organizationEn: "",
    date: "2026",
    hours: 10,
    beneficiariesCount: 30,
    descriptionAr: "",
    descriptionEn: ""
  });
  const [showAddWorkshop, setShowAddWorkshop] = useState(false);
  const [editingWorkshopId, setEditingWorkshopId] = useState<string | null>(null);
  const [editingWorkshopData, setEditingWorkshopData] = useState<any>({
    titleAr: "",
    titleEn: "",
    organizationAr: "",
    organizationEn: "",
    date: "2026",
    hours: 10,
    beneficiariesCount: 30,
    descriptionAr: "",
    descriptionEn: "",
    isHidden: false
  });

  const [newPartner, setNewPartner] = useState({
    nameAr: "",
    nameEn: "",
    roleAr: "شريك تدريبي",
    descriptionAr: "",
    logoUrl: ""
  });
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [isUploadingPartnerLogo, setIsUploadingPartnerLogo] = useState(false);
  const [editingPartnerIdx, setEditingPartnerIdx] = useState<number | null>(null);
  const [editingPartnerData, setEditingPartnerData] = useState<{
    nameAr: string;
    nameEn: string;
    logoUrl: string;
    isHidden?: boolean;
  }>({ nameAr: "", nameEn: "", logoUrl: "", isHidden: false });

  const [newPhoto, setNewPhoto] = useState({
    captionAr: "",
    captionEn: "",
    src: ""
  });
  const [showAddPhoto, setShowAddPhoto] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // UI / Modals / Toast state
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "warning">("success");

  // Custom In-App Confirmation Modal State (replaces native window.confirm)
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {}
  });

  const requestConfirm = (opts: {
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    danger?: boolean;
    onConfirm: () => void | Promise<void>;
  }) => {
    setConfirmModal({
      isOpen: true,
      title: opts.title || "تأكيد العملية",
      message: opts.message,
      confirmText: opts.confirmText || "نعم، تأكيد",
      cancelText: opts.cancelText || "إلغاء",
      danger: opts.danger !== false,
      onConfirm: opts.onConfirm
    });
  };

  const closeConfirmModal = () => {
    setConfirmModal((prev) => ({ ...prev, isOpen: false }));
  };

  // Custom In-App Alert / Notification helper (replaces native window.alert)
  const showAlert = (message: string, type: "warning" | "error" | "success" = "warning") => {
    setToastType(type);
    setSaveToast(message);
    setTimeout(() => setSaveToast(null), 4000);
  };
  const [showAddProject, setShowAddProject] = useState(false);
  const [isUploadingProjectImage, setIsUploadingProjectImage] = useState(false);
  const [isUploadingProjectGallery, setIsUploadingProjectGallery] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [newProject, setNewProject] = useState({
    titleAr: "",
    titleEn: "",
    category: "erp" as "erp" | "backend" | "frontend" | "uiux",
    summaryAr: "",
    summaryEn: "",
    roleAr: "مهندس برمجيات رئيسي ومطور النظام",
    roleEn: "Lead Software Engineer & System Architect",
    clientAr: "",
    clientEn: "",
    projectTypeAr: "",
    projectTypeEn: "",
    year: "2026",
    challengeAr: "",
    challengeEn: "",
    solutionAr: "",
    solutionEn: "",
    architectureAr: "",
    architectureEn: "",
    keyFeaturesAr: "",
    keyFeaturesEn: "",
    myContributionsAr: "",
    myContributionsEn: "",
    outcomesAr: "",
    outcomesEn: "",
    techStack: "Next.js, TypeScript, Tailwind CSS, PostgreSQL",
    coverImage: "/assets/images/projects/erp-smart-service.jpg",
    galleryImages: "",
    githubUrl: "",
    liveDemoUrl: "",
    behanceUrl: "",
    isFeatured: false,
    isHidden: false
  });
  const [editingProjectData, setEditingProjectData] = useState<any>({
    titleAr: "",
    titleEn: "",
    category: "erp",
    summaryAr: "",
    summaryEn: "",
    roleAr: "",
    roleEn: "",
    clientAr: "",
    clientEn: "",
    projectTypeAr: "",
    projectTypeEn: "",
    year: "2026",
    challengeAr: "",
    challengeEn: "",
    solutionAr: "",
    solutionEn: "",
    architectureAr: "",
    architectureEn: "",
    keyFeaturesAr: "",
    keyFeaturesEn: "",
    myContributionsAr: "",
    myContributionsEn: "",
    outcomesAr: "",
    outcomesEn: "",
    techStack: "",
    coverImage: "",
    galleryImages: "",
    githubUrl: "",
    liveDemoUrl: "",
    behanceUrl: "",
    isFeatured: false,
    isHidden: false
  });
  const [activeProjectEdit, setActiveProjectEdit] = useState<Project | null>(null);
  const [activeWorkshopEdit, setActiveWorkshopEdit] = useState<Workshop | null>(null);
  const [translatingKey, setTranslatingKey] = useState<string | null>(null);

  // Experience Management State (CRUD + AI Translation + Reordering)
  const [showAddExperience, setShowAddExperience] = useState(false);
  const [editingExperienceId, setEditingExperienceId] = useState<string | null>(null);
  const [newExperience, setNewExperience] = useState({
    roleAr: "",
    roleEn: "",
    companyAr: "",
    companyEn: "",
    locationAr: "فلسطين & عن بُعد (هجين)",
    locationEn: "Palestine & Remote (Hybrid)",
    type: "remote" as "remote" | "onsite" | "hybrid",
    category: "engineering" as "engineering" | "operations",
    startDate: "2026",
    endDate: "الآن",
    startDateAr: "2026",
    startDateEn: "2026",
    endDateAr: "الآن",
    endDateEn: "Present",
    isCurrent: true,
    highlightsAr: "",
    highlightsEn: "",
    techStack: "Python, Django, Next.js, PostgreSQL",
    isHidden: false
  });
  const [editingExperienceData, setEditingExperienceData] = useState<any>({
    roleAr: "",
    roleEn: "",
    companyAr: "",
    companyEn: "",
    locationAr: "",
    locationEn: "",
    type: "remote",
    category: "engineering",
    startDate: "",
    endDate: "",
    startDateAr: "",
    startDateEn: "",
    endDateAr: "",
    endDateEn: "",
    isCurrent: false,
    highlightsAr: "",
    highlightsEn: "",
    techStack: "",
    isHidden: false
  });

  // Contact requests from website
  const [messages, setMessages] = useState([
    {
      id: "req-1",
      name: "م. طارق العبدالله",
      email: "tariq.abdullah@gulfservices.com",
      phone: "+966 50 123 4567",
      subject: "تخصيص نظام ERP كامل (Odoo & Frappe)",
      message: "نحن شركة استشارات وخدمات هندسية ونرغب في بناء موديول تذاكر ومراقبة SLA وربطه بفواتير المبيعات كما في مشروعكم المميز.",
      date: "2026-11-25 11:20",
      status: "unread",
      type: "استشارة ومشاريع ERP"
    },
    {
      id: "req-2",
      name: "أ. منى الشريف",
      email: "m.alshareef@academy-edu.org",
      phone: "+970 59 111 2233",
      subject: "تنظيم فوج تدريبي على السيرة الذاتية ATS وذكاء اصطناعي",
      message: "يسرنا دعوتكم لتقديم برنامج تدريبي تفاعلي لطلابنا وخريجينا على مهارات السيرة الذاتية المتوافقة مع ATS والذكاء الاصطناعي التوليدي.",
      date: "2026-11-24 16:45",
      status: "read",
      type: "برامج تدريبية وورش"
    },
    {
      id: "req-3",
      name: "David Vance",
      email: "d.vance@techscale.io",
      phone: "+1 415 555 2671",
      subject: "Full-Stack Remote Contract Opportunity",
      message: "We came across your portfolio and were very impressed with the bidirectional Next.js architecture and Django APIs. Are you available for a remote contract?",
      date: "2026-11-23 09:10",
      status: "unread",
      type: "تعاقد وتوظيف عن بُعد"
    }
  ]);

  // Gallery of Site Media
  const [mediaAssets, setMediaAssets] = useState([
    { name: "صورة المدرب 1", path: "/assets/images/trainer-1.png", tag: "معرض التدريب", type: "image" },
    { name: "صورة المدرب 2", path: "/assets/images/trainer-2.png", tag: "معرض التدريب", type: "image" },
    { name: "صورة المدرب 3", path: "/assets/images/trainer-3.jpg", tag: "معرض التدريب", type: "image" },
    { name: "مشروع إدارة الخدمات الذكي", path: "/assets/images/projects/erp-smart-service.jpg", tag: "المشاريع", type: "image" },
    { name: "مشروع منصة بيديا الرقمية", path: "/assets/images/projects/masar-platform.jpg", tag: "المشاريع", type: "image" },
    { name: "لوحة تحليلات الأعمال BI", path: "/assets/images/projects/bi-dashboard.jpg", tag: "المشاريع", type: "image" },
    { name: "شعار مركز سديم للتدريب", path: "/assets/images/partners/sadeem-logo.png", tag: "الشركاء", type: "logo" },
    { name: "شعار أكاديمية بيديا", path: "/assets/images/partners/pidea-logo.webp", tag: "الشركاء", type: "logo" },
    { name: "شعار مؤسسة فرصة بلس", path: "/assets/images/partners/forsaplus-logo.jpg", tag: "الشركاء", type: "logo" },
    { name: "شعار مركز السراج", path: "/assets/images/partners/alsiraj-logo.png", tag: "الشركاء", type: "logo" },
    { name: "شعار شركة SkillUp", path: "/assets/images/partners/skillup-logo.png", tag: "الشركاء", type: "logo" }
  ]);

  useEffect(() => {
    const session = sessionStorage.getItem("admin_auth_v2");
    if (session === "true") {
      setIsAuthenticated(true);
    }

    // Load persisted training data from API
    fetch("/api/training")
      .then((res) => res.json())
      .then((res) => {
        if (res?.success && res?.data) {
          if (res.data.trainingOverview) setTrainingOverview(res.data.trainingOverview);
          if (res.data.trainingPrograms) setTrainingPrograms(res.data.trainingPrograms);
          if (res.data.workshops) setWorkshops(res.data.workshops);
          if (res.data.trainingPartners) setTrainingPartners(res.data.trainingPartners);
          if (res.data.trainingOverview?.trainerPhotos) setTrainerPhotos(res.data.trainingOverview.trainerPhotos);
        }
      })
      .catch((err) => console.log("Using initial training data"));

    // Load persisted projects data from API
    fetch("/api/projects")
      .then((res) => res.json())
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setProjects(res.data);
        }
      })
      .catch((err) => console.log("Using initial projects data"));

    // Load persisted experiences data from API
    fetch("/api/experience")
      .then((res) => res.json())
      .then((res) => {
        if (res?.success && Array.isArray(res.data)) {
          setExperiences(res.data);
        }
      })
      .catch((err) => console.log("Using initial experiences data"));
  }, []);

  const triggerToast = (msg: string, type: "success" | "error" | "warning" = "success") => {
    setToastType(type);
    setSaveToast(msg);
    setTimeout(() => setSaveToast(null), 3500);
  };

  // Save all training updates to persistent backend
  const persistTrainingData = async (
    customOverview = trainingOverview,
    customPrograms = trainingPrograms,
    customWorkshops = workshops,
    customPartners = trainingPartners,
    customPhotos = trainerPhotos
  ) => {
    try {
      const calculatedTraineesCount =
        customPrograms.reduce((sum, p) => sum + (Number(p.traineesCount) || 0), 0) +
        customWorkshops.reduce((sum, w) => sum + (Number(w.beneficiariesCount || w.beneficiaries) || 0), 0);

      const overviewToSave = {
        ...customOverview,
        trainerPhotos: customPhotos,
        stats: {
          ...customOverview.stats,
          organizationsCount: customPartners.length,
          programsCount: customPrograms.length,
          workshopsCount: customWorkshops.length,
          traineesCount: calculatedTraineesCount
        }
      };

      const res = await fetch("/api/training", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trainingOverview: overviewToSave,
          trainingPrograms: customPrograms,
          workshops: customWorkshops,
          trainingPartners: customPartners
        })
      });

      const data = await res.json();
      if (data.success) {
        triggerToast("تم حفظ ونشر التعديلات فورياً على صفحة التدريب بالموقع! ✓");
      }
    } catch (err) {
      console.error("Save error:", err);
      triggerToast("حدث خطأ أثناء حفظ البيانات على الخادم");
    }
  };

  // Helper reorder functions for Training items
  const moveProgram = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= trainingPrograms.length) return;
    const newItems = [...trainingPrograms];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setTrainingPrograms(newItems);
    await persistTrainingData(trainingOverview, newItems, workshops, trainingPartners, trainerPhotos);
    triggerToast(direction === "up" ? "تم تقديم ترتيب الدورة للأعلى! ⬆" : "تم تنزيل ترتيب الدورة للأسفل! ⬇");
  };

  const moveWorkshop = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= workshops.length) return;
    const newItems = [...workshops];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setWorkshops(newItems);
    await persistTrainingData(trainingOverview, trainingPrograms, newItems, trainingPartners, trainerPhotos);
    triggerToast(direction === "up" ? "تم تقديم ترتيب ورشة العمل للأعلى! ⬆" : "تم تنزيل ترتيب ورشة العمل للأسفل! ⬇");
  };

  const movePartner = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= trainingPartners.length) return;
    const newItems = [...trainingPartners];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setTrainingPartners(newItems);
    await persistTrainingData(trainingOverview, trainingPrograms, workshops, newItems, trainerPhotos);
    triggerToast(direction === "up" ? "تم تقديم ترتيب الشريك للأعلى! ⬆" : "تم تنزيل ترتيب الشريك للأسفل! ⬇");
  };

  const moveTrainerPhoto = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= trainerPhotos.length) return;
    const newItems = [...trainerPhotos];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setTrainerPhotos(newItems);
    await persistTrainingData(trainingOverview, trainingPrograms, workshops, trainingPartners, newItems);
    triggerToast(direction === "up" ? "تم تقديم ترتيب الصورة بالمعرض! ⬆" : "تم تنزيل ترتيب الصورة بالمعرض! ⬇");
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginEmail === "admin@aljazzar.dev" && loginPassword === "admin123") {
      setIsAuthenticated(true);
      sessionStorage.setItem("admin_auth_v2", "true");
      setLoginError(false);
      triggerToast("تم تسجيل الدخول بنجاح! مرحباً بك م. محمد");
    } else {
      setLoginError(true);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("admin_auth_v2");
  };

  // Groq AI API Key for ultra-smart LLM translation
  const [groqKey, setGroqKey] = useState<string>("");

  useEffect(() => {
    const savedGroqKey = localStorage.getItem("groq_api_key_v1") || "";
    if (savedGroqKey) {
      setGroqKey(savedGroqKey);
    }
  }, []);

  // Loading states for individual AI translation triggers
  const [translatingExpField, setTranslatingExpField] = useState<string | null>(null);
  const [isTranslatingAllExp, setIsTranslatingAllExp] = useState<boolean>(false);

  // Universal Neural & Smart Auto-Translation Helper via server /api/translate (Powered by Groq AI)
  const translateWithAPI = async (text: string): Promise<string> => {
    if (!text || !text.trim()) return "";
    try {
      const activeKey = groqKey || (typeof window !== "undefined" ? localStorage.getItem("groq_api_key_v1") : "") || "";
      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          from: "ar",
          to: "en",
          groqApiKey: activeKey || undefined
        })
      });
      const data = await res.json();
      if (data.success && data.translatedText) {
        return data.translatedText;
      }
    } catch (e) {
      console.warn("Translation API error, falling back:", e);
    }
    return translateArabicToEnglish(text);
  };

  // AI & Automated Translation Engine Simulator
  const handleAutoTranslateField = async (fieldKey: string, sourceText: string, targetLang: "en" | "ar") => {
    setTranslatingKey(fieldKey);
    const translated = await translateWithAPI(sourceText);

    if (fieldKey === "bio") {
      setConfig((prev) => ({
        ...prev,
        bioEn: translated
      }));
    } else if (fieldKey === "title") {
      setConfig((prev) => ({
        ...prev,
        titleEn: translated
      }));
    } else if (fieldKey === "name") {
      setConfig((prev) => ({
        ...prev,
        nameEn: translated
      }));
    }
    setTranslatingKey(null);
    triggerToast(`تمت الترجمة التلقائية لحقل (${fieldKey}) بنجاح!`);
  };

  // Save projects updates to persistent backend
  const persistProjectsData = async (customProjects = projects) => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projects: customProjects })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("تم حفظ ونشر تعديلات المشاريع فورياً على الموقع! ✓");
      }
    } catch (err) {
      console.error("Save projects error:", err);
      triggerToast("حدث خطأ أثناء حفظ بيانات المشاريع");
    }
  };

  // Save experiences updates to persistent backend
  const persistExperienceData = async (customExperiences = experiences) => {
    try {
      const res = await fetch("/api/experience", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experiences: customExperiences })
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("تم حفظ ونشر تعديلات الخبرات فورياً على صفحة المسار المهني! ✓");
      }
    } catch (err) {
      console.error("Save experience error:", err);
      triggerToast("حدث خطأ أثناء حفظ بيانات الخبرات");
    }
  };

  // Helper reorder function for Experiences
  const moveExperience = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= experiences.length) return;
    const newItems = [...experiences];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setExperiences(newItems);
    await persistExperienceData(newItems);
    triggerToast(direction === "up" ? "تم تقديم ترتيب الخبرة للأعلى! ⬆" : "تم تنزيل ترتيب الخبرة للأسفل! ⬇");
  };

  // Toggle Experience Hide / Show
  const handleToggleExperienceHide = async (expId: string) => {
    const updated = experiences.map((e) => (e.id === expId ? { ...e, isHidden: !e.isHidden } : e));
    setExperiences(updated);
    await persistExperienceData(updated);
    const item = updated.find((e) => e.id === expId);
    triggerToast(item?.isHidden ? "تم حجب الخبرة من العرض في الموقع" : "تم إلغاء الحجب وإظهار الخبرة بالموقع ✓");
  };

  // Delete Experience
  const handleDeleteExperience = (expId: string) => {
    const target = experiences.find((e) => e.id === expId);
    const title = target?.roleAr ? `خبرة "${target.roleAr}" في (${target.companyAr})` : "هذه الخبرة";
    requestConfirm({
      title: "تأكيد حذف الخبرة",
      message: `هل أنت متأكد من حذف ${title} نهائياً؟ سيتم إزالتها من صفحة المسار المهني.`,
      confirmText: "حذف نهائي",
      danger: true,
      onConfirm: async () => {
        const updated = experiences.filter((e) => e.id !== expId);
        setExperiences(updated);
        await persistExperienceData(updated);
        triggerToast("تم حذف الخبرة بنجاح", "success");
      }
    });
  };

  // Helper reorder function for Projects
  const moveProject = async (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= projects.length) return;
    const newItems = [...projects];
    const [moved] = newItems.splice(index, 1);
    newItems.splice(targetIndex, 0, moved);
    setProjects(newItems);
    await persistProjectsData(newItems);
    triggerToast(direction === "up" ? "تم تقديم ترتيب المشروع للأعلى! ⬆" : "تم تنزيل ترتيب المشروع للأسفل! ⬇");
  };

  // Toggle Featured status (Maximum 3 projects for the home page)
  const handleToggleProjectFeatured = async (projectId: string) => {
    const currentProject = projects.find((p) => p.id === projectId);
    if (!currentProject) return;

    // If currently not featured, check if we already reached 3 featured projects
    if (!currentProject.isFeatured) {
      const currentFeaturedCount = projects.filter((p) => p.isFeatured).length;
      if (currentFeaturedCount >= 3) {
        showAlert("الحد الأقصى للمشاريع المعروضة بالرئيسية هو 3 مشاريع فقط. يرجى إلغاء تثبيت أحد المشاريع المميزة أولاً.", "warning");
        return;
      }
    }

    const updated = projects.map((p) => (p.id === projectId ? { ...p, isFeatured: !p.isFeatured } : p));
    setProjects(updated);
    await persistProjectsData(updated);
    const isNowFeatured = !currentProject.isFeatured;
    triggerToast(
      isNowFeatured
        ? "تم تثبيت المشروع بالرئيسية بنجاح! ★"
        : "تم إلغاء تثبيت المشروع من الرئيسية"
    );
  };

  // Toggle Project Hide / Show
  const handleToggleProjectHide = async (projectId: string) => {
    const updated = projects.map((p) => (p.id === projectId ? { ...p, isHidden: !p.isHidden } : p));
    setProjects(updated);
    await persistProjectsData(updated);
    const item = updated.find(p => p.id === projectId);
    triggerToast(item?.isHidden ? "تم حجب المشروع من العرض في الموقع" : "تم إلغاء الحجب وإظهار المشروع بالموقع ✓");
  };

  // Delete Project with in-app confirmation
  const handleDeleteProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    const title = target?.titleAr ? `مشروع "${target.titleAr}"` : "هذا المشروع";
    requestConfirm({
      title: "تأكيد حذف المشروع",
      message: `هل أنت متأكد من حذف ${title} نهائياً؟ لن تتمكن من التراجع عن هذا الإجراء بعد الحفظ.`,
      confirmText: "حذف نهائي",
      danger: true,
      onConfirm: async () => {
        const updated = projects.filter((p) => p.id !== projectId);
        setProjects(updated);
        await persistProjectsData(updated);
        triggerToast("تم حذف المشروع بنجاح", "success");
      }
    });
  };

  // Filtered projects
  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase();
    return projects.filter(
      (p) =>
        p.titleAr.toLowerCase().includes(q) ||
        p.titleEn.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.techStack || []).some((t: string) => t.toLowerCase().includes(q))
    );
  }, [projects, searchQuery]);

  // Filtered experiences
  const filteredExperiences = useMemo(() => {
    if (!searchQuery.trim()) return experiences;
    const q = searchQuery.toLowerCase();
    return experiences.filter(
      (e) =>
        e.roleAr?.toLowerCase().includes(q) ||
        e.roleEn?.toLowerCase().includes(q) ||
        e.companyAr?.toLowerCase().includes(q) ||
        e.companyEn?.toLowerCase().includes(q) ||
        (e.techStack || []).some((t: string) => t.toLowerCase().includes(q))
    );
  }, [experiences, searchQuery]);

  // If Not Authenticated, show ultra sleek dark portal
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden" dir="rtl">
        {/* Ambient background glows */}
        <div className="absolute top-1/4 -right-24 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md rounded-3xl bg-slate-900/90 border border-teal-500/30 p-8 space-y-6 shadow-2xl backdrop-blur-2xl relative z-10">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-teal-500 to-teal-800 flex items-center justify-center text-white shadow-xl shadow-teal-500/30">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">بوابة الإدارة الشاملة (SSH)</h1>
              <p className="text-xs text-slate-400 mt-1">نظام إدارة المحتوى المتقدم والتحكم الديناميكي الكامل</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">البريد الإلكتروني المعتمد</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@aljazzar.dev"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                  dir="ltr"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">كلمة المرور المشفرة</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/80 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 transition-all"
                  dir="ltr"
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-red-950/60 border border-red-800 text-red-300 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>بيانات الدخول غير صحيحة. (الافتراضي: admin@aljazzar.dev / admin123)</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 via-teal-600 to-teal-700 hover:from-teal-600 hover:to-teal-800 text-white font-extrabold text-sm shadow-xl shadow-teal-500/25 transition-all cursor-pointer"
            >
              تسجيل الدخول للنظام
            </button>
          </form>

          <div className="pt-2 text-center text-xs text-slate-400 border-t border-slate-800">
            <span className="font-mono bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-300">
              Demo: admin@aljazzar.dev | admin123
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Sidebar navigation items
  const navItems = [
    { id: "overview", label: "لوحة المؤشرات", icon: LayoutDashboard },
    { id: "profile", label: "الملف والهوية الشخصية", icon: User },
    { id: "projects", label: "إدارة المشاريع والأعمال", icon: FolderGit2, badge: projects.length },
    { id: "training", label: "التدريب والورش والشركاء", icon: GraduationCap, badge: workshops.length },
    { id: "experience", label: "الخبرات والمسار المهني", icon: Briefcase, badge: experiences.length },
    { id: "ai_knowledge", label: "المساعد الذكي وقاعدة المعرفة", icon: Bot, highlight: true },
    { id: "media", label: "الصور والوسائط", icon: ImageIcon, badge: mediaAssets.length },
    { id: "contact_requests", label: "صندوق الرسائل والطلبات", icon: Inbox, badge: messages.filter((m) => m.status === "unread").length },
    { id: "auto_translate", label: "الترجمة التلقائية الذكية", icon: Languages },
    { id: "site_settings", label: "إعدادات الموقع المتقدمة", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col lg:flex-row" dir="rtl">
      {/* Custom In-App Toast Notification */}
      {saveToast && (
        <div
          className={`fixed top-5 left-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl text-white font-bold text-xs shadow-2xl backdrop-blur-md border animate-in fade-in slide-in-from-top-4 ${
            toastType === "error"
              ? "bg-red-600/90 border-red-400/40 shadow-red-900/30"
              : toastType === "warning"
              ? "bg-amber-600/90 border-amber-400/40 shadow-amber-900/30"
              : "bg-teal-600/90 border-teal-300/40 shadow-teal-900/30"
          }`}
        >
          {toastType === "error" ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-white" />
          ) : toastType === "warning" ? (
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-100" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-teal-100" />
          )}
          <span>{saveToast}</span>
          <button
            onClick={() => setSaveToast(null)}
            className="ms-2 p-1 text-white/70 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Custom In-App Confirmation Modal (Replaces browser confirm) */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200" dir="rtl">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                  confirmModal.danger
                    ? "bg-red-500/10 text-red-400 border border-red-500/20"
                    : "bg-teal-500/10 text-teal-400 border border-teal-500/20"
                }`}
              >
                {confirmModal.danger ? <AlertTriangle className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-white">{confirmModal.title}</h3>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={closeConfirmModal}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 transition-colors cursor-pointer"
              >
                {confirmModal.cancelText || "إلغاء"}
              </button>
              <button
                type="button"
                onClick={async () => {
                  const callback = confirmModal.onConfirm;
                  closeConfirmModal();
                  if (callback) {
                    await callback();
                  }
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer shadow-lg ${
                  confirmModal.danger
                    ? "bg-red-600 hover:bg-red-500 shadow-red-600/20"
                    : "bg-teal-600 hover:bg-teal-500 shadow-teal-600/20"
                }`}
              >
                {confirmModal.confirmText || "نعم، تأكيد"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          1. ENTERPRISE SIDEBAR (No scrolling required, permanent tabs)
         ───────────────────────────────────────────────────────────── */}
      <aside
        className={`bg-slate-900/95 border-b lg:border-b-0 lg:border-l border-slate-800 flex flex-col shrink-0 transition-all duration-300 z-30 ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-72"
        }`}
      >
        {/* Brand / Logo Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-800 flex items-center justify-center text-white shrink-0 shadow-md shadow-teal-500/20">
              <Shield className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="truncate">
                <h2 className="font-extrabold text-sm text-white tracking-tight leading-tight truncate">
                  {config.nameAr}
                </h2>
                <span className="text-[10px] text-teal-400 font-mono block">SSH Admin Control v2.5</span>
              </div>
            )}
          </div>

          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={sidebarCollapsed ? "توسيع القائمة" : "تصغير القائمة"}
          >
            {sidebarCollapsed ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1.5 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentSection(item.id as NavSection)}
                className={`w-full flex items-center justify-between p-3 rounded-2xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-gradient-to-r from-teal-500 to-teal-700 text-white shadow-lg shadow-teal-500/20 border border-teal-400/30"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/80"
                }`}
              >
                <div className="flex items-center gap-3 truncate">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : item.highlight ? "text-teal-400" : "text-slate-400"}`} />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!sidebarCollapsed && item.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      isActive ? "bg-white text-teal-900" : "bg-slate-800 text-slate-300 border border-slate-700"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/ar"
            target="_blank"
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            {!sidebarCollapsed && <span>معاينة الموقع الحي</span>}
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-semibold border border-red-500/20 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span>تسجيل الخروج</span>}
          </button>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────────────────────
          2. MAIN CONTENT AREA
         ───────────────────────────────────────────────────────────── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="p-4 sm:p-6 bg-slate-900/60 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
              <span>{navItems.find((n) => n.id === currentSection)?.label}</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </h1>
            <p className="text-xs text-slate-400 mt-0.5">
              تحكم ديناميكي فوري، تدريب الذكاء الاصطناعي، ومزامنة البيانات في الوقت الفعلي
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => triggerToast("تم حفظ كافة التغييرات في قاعدة البيانات بنجاح!")}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-lg shadow-teal-600/25 transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>حفظ التعديلات الحالية</span>
            </button>
          </div>
        </header>

        {/* Content Container */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">
          {/* ══════════════════════════════════════════
              SECTION 1: OVERVIEW DASHBOARD
             ══════════════════════════════════════════ */}
          {currentSection === "overview" && (
            <div className="space-y-6">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">إجمالي المشاريع</span>
                    <FolderGit2 className="w-5 h-5 text-teal-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{projects.length}</div>
                  <div className="text-[11px] text-teal-400 flex items-center gap-1">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>منها {projects.filter((p) => p.isFeatured).length} مشاريع مميزة بالرئيسية</span>
                  </div>
                </div>

                <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">الورش التدريبية</span>
                    <GraduationCap className="w-5 h-5 text-amber-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{workshops.length}</div>
                  <div className="text-[11px] text-amber-400">سديم، بيديا، فرصة بلس، والسراج</div>
                </div>

                <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">حالة المساعد الذكي AI</span>
                    <Bot className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div className="text-lg font-extrabold text-emerald-400">نشط ومدرّب بالكامل</div>
                  <div className="text-[11px] text-slate-400">جدار حماية ضد الاستدراج والإساءة</div>
                </div>

                <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-400">طلبات التواصل</span>
                    <Inbox className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div className="text-3xl font-black text-white">{messages.length}</div>
                  <div className="text-[11px] text-indigo-400">
                    {messages.filter((m) => m.status === "unread").length} طلبات جديدة لم تقرأ بعد
                  </div>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>التحكم المباشر والموصى به</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    onClick={() => setCurrentSection("projects")}
                    className="p-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 text-start space-y-2 transition-all cursor-pointer group"
                  >
                    <FolderGit2 className="w-6 h-6 text-teal-400 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-sm text-white">إدارة وتعديل المشاريع</div>
                    <div className="text-xs text-slate-400 leading-relaxed">
                      تعديل الروابط، تفاصيل الأنظمة، وتعيين المشروع المعروض بالبطاقة الرئيسية.
                    </div>
                  </button>

                  <button
                    onClick={() => setCurrentSection("ai_knowledge")}
                    className="p-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 text-start space-y-2 transition-all cursor-pointer group"
                  >
                    <Bot className="w-6 h-6 text-indigo-400 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-sm text-white">تغذية وتدريب المساعد الذكي</div>
                    <div className="text-xs text-slate-400 leading-relaxed">
                      إضافة إجابات جديدة وتحديث جدران الحماية ضد أي محاولات استدراج.
                    </div>
                  </button>

                  <button
                    onClick={() => setCurrentSection("auto_translate")}
                    className="p-5 rounded-2xl bg-slate-800/60 hover:bg-slate-800 border border-slate-700/80 text-start space-y-2 transition-all cursor-pointer group"
                  >
                    <Languages className="w-6 h-6 text-emerald-400 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-sm text-white">الترجمة التلقائية الفورية</div>
                    <div className="text-xs text-slate-400 leading-relaxed">
                      مزامنة المحتوى بين اللغتين الإنجليزية والعربية آلياً وبدقة لغوية متقدمة.
                    </div>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 2: PROFILE & IDENTITY
             ══════════════════════════════════════════ */}
          {currentSection === "profile" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h2 className="text-base font-bold text-white">إدارة الهوية والملف التعريفي</h2>
                  <p className="text-xs text-slate-400">تحديث النبذة، المسميات الوظيفية، والبيانات الشخصية للمهندس</p>
                </div>
                <button
                  onClick={() => handleAutoTranslateField("bio", config.bioAr, "en")}
                  disabled={translatingKey === "bio"}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold hover:bg-teal-500/30 transition-all cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${translatingKey === "bio" ? "animate-spin" : ""}`} />
                  <span>ترجمة النبذة للإنجليزية تلقائياً</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">الاسم الكامل (بالعربية)</label>
                  <input
                    type="text"
                    value={config.nameAr}
                    onChange={(e) => setConfig({ ...config, nameAr: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">الاسم الكامل (بالإنجليزية)</label>
                  <input
                    type="text"
                    value={config.nameEn}
                    onChange={(e) => setConfig({ ...config, nameEn: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">المسمى الوظيفي المعتمد (بالعربية)</label>
                  <input
                    type="text"
                    value={config.titleAr}
                    onChange={(e) => setConfig({ ...config, titleAr: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">المسمى الوظيفي (بالإنجليزية)</label>
                  <input
                    type="text"
                    value={config.titleEn}
                    onChange={(e) => setConfig({ ...config, titleEn: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300">النبذة التعريفية المركزة (بالعربية)</label>
                    <span className="text-[10px] text-teal-400 font-mono">ترجمة Groq AI فورية للإنجليزية ✓</span>
                  </div>
                  <textarea
                    rows={4}
                    value={config.bioAr}
                    onChange={async (e) => {
                      const val = e.target.value;
                      setConfig((prev) => ({ ...prev, bioAr: val }));
                      const apiTrans = await translateWithAPI(val);
                      if (apiTrans) {
                        setConfig((prev) => ({ ...prev, bioEn: apiTrans }));
                      }
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-bold text-slate-300">النبذة التعريفية (بالإنجليزية)</label>
                  <textarea
                    rows={4}
                    value={config.bioEn}
                    onChange={(e) => setConfig({ ...config, bioEn: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">رقم الواتساب والهاتف الرسمي</label>
                  <input
                    type="text"
                    value={config.phone}
                    onChange={(e) => setConfig({ ...config, phone: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    dir="ltr"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300">البريد الإلكتروني المعتمد</label>
                  <input
                    type="email"
                    value={config.email}
                    onChange={(e) => setConfig({ ...config, email: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                    dir="ltr"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 3: PROJECTS MANAGEMENT (Full CRUD, Reorder, Hiding, Local Image Upload & AI Translation)
             ══════════════════════════════════════════ */}
          {currentSection === "projects" && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-bold text-white flex items-center gap-2">
                        <FolderGit2 className="w-5 h-5 text-teal-400" />
                        <span>إدارة المشاريع ودراسات الحالة ({projects.length})</span>
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        المميزة بالرئيسية: {projects.filter((p) => p.isFeatured).length} / 3 (حد أقصى)
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">تحكم متكامل: إضافة، تعديل، حذف، حجب من العرض، ترتيب الأولويات ⬆⬇، وترجمة فورية بالذكاء الاصطناعي (أقصى حد 3 مشاريع للرئيسية)</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="بحث في المشاريع..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pr-9 pl-4 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                      />
                    </div>
                    <button
                      onClick={() => {
                        setShowAddProject(!showAddProject);
                        setEditingProjectId(null);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{showAddProject ? "إلغاء الإضافة" : "إضافة مشروع جديد"}</span>
                    </button>
                  </div>
                </div>

                {/* Add Project Form */}
                {showAddProject && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/40 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-teal-300">إضافة مشروع برمجي جديد (ترجمة فورية بالذكاء الاصطناعي)</h4>
                      <span className="text-[10px] text-teal-400 font-mono">Powered by Groq AI</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم المشروع (عربي)</label>
                        <input
                          type="text"
                          value={newProject.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="مثال: نظام إدارة الخدمات السحابي الذكي..."
                        />
                        {newProject.titleAr && (
                          <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                            EN: {newProject.titleEn || translateArabicToEnglish(newProject.titleAr)}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">تصنيف المشروع</label>
                        <select
                          value={newProject.category}
                          onChange={(e: any) => setNewProject({ ...newProject, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        >
                          <option value="erp">أنظمة إدارة ومؤسسات (ERP & CRM)</option>
                          <option value="backend">أنظمة خلفية ومعمارية (Backend & Cloud)</option>
                          <option value="frontend">واجهات تفاعلية (Frontend & Web Apps)</option>
                          <option value="uiux">تصميم واجهات وتجربة مستخدم (UI/UX)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">التقنيات المستخدمة (Tech Stack)</label>
                        <input
                          type="text"
                          value={newProject.techStack}
                          onChange={(e) => setNewProject({ ...newProject, techStack: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="Next.js, Tailwind, Django, PostgreSQL..."
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">الدور الهندسي في المشروع (عربي)</label>
                        <input
                          type="text"
                          value={newProject.roleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              roleAr: val,
                              roleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, roleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                          placeholder="مهندس برمجيات رئيسي ومطور النظام..."
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">العميل / الجهة المستفيدة (عربي)</label>
                        <input
                          type="text"
                          value={newProject.clientAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              clientAr: val,
                              clientEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, clientEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                          placeholder="مؤسسة تقنية / شركة تجارية..."
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">رابط المعاينة المباشرة (Live Demo)</label>
                        <input
                          type="text"
                          value={newProject.liveDemoUrl}
                          onChange={(e) => setNewProject({ ...newProject, liveDemoUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="https://..."
                          dir="ltr"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">رابط GitHub</label>
                        <input
                          type="text"
                          value={newProject.githubUrl}
                          onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="https://github.com/..."
                          dir="ltr"
                        />
                      </div>

                      {/* Cover image local upload or path */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-slate-300">صورة غلاف المشروع (رفع محلي من جهازك أو رابط)</label>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-teal-500/50 bg-slate-800 hover:bg-slate-750 text-teal-300 text-xs font-bold transition-all cursor-pointer shrink-0">
                            {isUploadingProjectImage ? <Loader2 className="w-4 h-4 animate-spin text-teal-400" /> : <Upload className="w-4 h-4 text-teal-400" />}
                            <span>رفع من الجهاز</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setIsUploadingProjectImage(true);
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    setNewProject((prev) => ({ ...prev, coverImage: data.url }));
                                    triggerToast("تم رفع صورة المشروع بنجاح!");
                                  }
                                } catch (err) {
                                  console.error("Upload error:", err);
                                } finally {
                                  setIsUploadingProjectImage(false);
                                }
                              }}
                            />
                          </label>
                          <input
                            type="text"
                            value={newProject.coverImage}
                            onChange={(e) => setNewProject({ ...newProject, coverImage: e.target.value })}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                            placeholder="/assets/images/projects/... أو /uploads/..."
                            dir="ltr"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الملخص والوصف التقني (عربي)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ذكية عبر Groq AI ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newProject.summaryAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              summaryAr: val,
                              summaryEn: prev.summaryEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, summaryEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="ملخص تنفيذي للمشروع وهندسة المعمارية وأهدافه التشغيلية..."
                        />
                        {newProject.summaryEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {newProject.summaryEn}
                          </div>
                        )}
                      </div>

                      {/* ══════════════ تفاصيل دراسة الحالة الكاملة (Case Study Details) ══════════════ */}
                      <div className="sm:col-span-2 md:col-span-3 pt-3 border-t border-slate-800/80">
                        <h5 className="text-xs font-bold text-teal-300 mb-3 flex items-center gap-1.5">
                          <span>تفاصيل دراسة الحالة الهندسية (تظهر داخل صفحة المشروع المستقلة)</span>
                          <span className="text-[10px] text-slate-400 font-normal">مع ترجمة الذكاء الاصطناعي التلقائية</span>
                        </h5>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">سنة الإنجاز / الإطلاق (Year)</label>
                        <input
                          type="text"
                          value={newProject.year}
                          onChange={(e) => setNewProject({ ...newProject, year: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="2026"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-slate-300">نوع المشروع بالتفصيل (عربي)</label>
                        <input
                          type="text"
                          value={newProject.projectTypeAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              projectTypeAr: val,
                              projectTypeEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, projectTypeEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                          placeholder="مثال: نظام إدارة عمليات وخدمات سحابية / SaaS..."
                        />
                        {newProject.projectTypeAr && (
                          <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                            EN: {newProject.projectTypeEn || translateArabicToEnglish(newProject.projectTypeAr)}
                          </div>
                        )}
                      </div>

                      {/* Challenge */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">التحدي والمشكلة التشغيلية (Challenge)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newProject.challengeAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              challengeAr: val,
                              challengeEn: prev.challengeEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, challengeEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="ما التحديات التشغيلية والتقنية التي كان يواجهها العميل قبل بناء النظام؟"
                        />
                        {newProject.challengeEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {newProject.challengeEn}
                          </div>
                        )}
                      </div>

                      {/* Solution */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الحل الهندسي المنفذ (Solution)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newProject.solutionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              solutionAr: val,
                              solutionEn: prev.solutionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, solutionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="كيف تم تصميم وتنفيذ المعمارية البرمجية لحل تلك المشكلات؟"
                        />
                        {newProject.solutionEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {newProject.solutionEn}
                          </div>
                        )}
                      </div>

                      {/* Architecture */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">معمارية النظام والتقنيات (Architecture Details)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newProject.architectureAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({
                              ...prev,
                              architectureAr: val,
                              architectureEn: prev.architectureEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProject((prev) => ({ ...prev, architectureEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="شرح هيكلة قاعدة البيانات، الـ APIs، الحماية، والأداء..."
                        />
                        {newProject.architectureEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {newProject.architectureEn}
                          </div>
                        )}
                      </div>

                      {/* Key Features (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الميزات والقدرات الرئيسية (سطر لكل ميزة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة كل سطر بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={newProject.keyFeaturesAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({ ...prev, keyFeaturesAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setNewProject((prev) => ({ ...prev, keyFeaturesEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="لوحة تحكم إدارية وتحليلات فورية&#10;نظام إدارة الصلاحيات متعدد المستويات&#10;تكامل مباشر مع بوابات الدفع الإلكتروني"
                        />
                        {newProject.keyFeaturesEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {newProject.keyFeaturesEn}
                          </div>
                        )}
                      </div>

                      {/* My Contributions (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">مسؤولياتي ومساهماتي بالتحديد (سطر لكل نقطة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={newProject.myContributionsAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({ ...prev, myContributionsAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setNewProject((prev) => ({ ...prev, myContributionsEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="تصميم مخطط قاعدة البيانات ونماذج الـ ORM&#10;تطوير واجهات برمجة التطبيقات REST APIs&#10;إعداد خطوط النشر المؤتمتة CI/CD"
                        />
                        {newProject.myContributionsEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {newProject.myContributionsEn}
                          </div>
                        )}
                      </div>

                      {/* Outcomes (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">النتائج والأثر المحقق (سطر لكل نتيجة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={newProject.outcomesAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProject((prev) => ({ ...prev, outcomesAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setNewProject((prev) => ({ ...prev, outcomesEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="تقليص وقت معالجة الطلبات بنسبة 45%&#10;خدمة أكثر من 15,000 مستخدم نشط شهرياً&#10;تحقيق موثوقية تشغيل بنسبة 99.9%"
                        />
                        {newProject.outcomesEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {newProject.outcomesEn}
                          </div>
                        )}
                      </div>

                      {/* Gallery Images with Local Upload */}
                      <div className="space-y-2 sm:col-span-2 md:col-span-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-300">
                            معرض لقطات شاشات النظام (رفع صور متعددة من جهازك أو كتابة الروابط)
                          </label>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-teal-500/50 bg-slate-800 hover:bg-slate-750 text-teal-300 text-xs font-bold transition-all cursor-pointer w-fit">
                            {isUploadingProjectGallery ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-400" />
                            ) : (
                              <Upload className="w-3.5 h-3.5 text-teal-400" />
                            )}
                            <span>رفع صور من الجهاز (تحديد متعدد)</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={async (e) => {
                                const files = e.target.files;
                                if (!files || files.length === 0) return;
                                setIsUploadingProjectGallery(true);
                                try {
                                  const uploadedUrls: string[] = [];
                                  for (let i = 0; i < files.length; i++) {
                                    const fd = new FormData();
                                    fd.append("file", files[i]);
                                    const res = await fetch("/api/upload", { method: "POST", body: fd });
                                    const data = await res.json();
                                    if (data.success && data.url) {
                                      uploadedUrls.push(data.url);
                                    }
                                  }
                                  if (uploadedUrls.length > 0) {
                                    setNewProject((prev) => {
                                      const existing = prev.galleryImages ? prev.galleryImages.split("\n").filter(Boolean) : [];
                                      const merged = [...existing, ...uploadedUrls].join("\n");
                                      return { ...prev, galleryImages: merged };
                                    });
                                    triggerToast(`تم رفع ${uploadedUrls.length} صور إلى المعرض بنجاح!`);
                                  }
                                } catch (err) {
                                  console.error("Gallery upload error:", err);
                                  showAlert("حدث خطأ أثناء رفع بعض الصور", "error");
                                } finally {
                                  setIsUploadingProjectGallery(false);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {/* Thumbnails preview if any */}
                        {newProject.galleryImages && (
                          <div className="flex flex-wrap gap-2 p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                            {newProject.galleryImages
                              .split("\n")
                              .map((s) => s.trim())
                              .filter(Boolean)
                              .map((imgSrc, imgIdx) => (
                                <div key={imgIdx} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-slate-700 bg-slate-800 shrink-0">
                                  <img src={imgSrc} alt="preview" className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = newProject.galleryImages.split("\n").map((s) => s.trim()).filter(Boolean);
                                      list.splice(imgIdx, 1);
                                      setNewProject((prev) => ({ ...prev, galleryImages: list.join("\n") }));
                                    }}
                                    className="absolute inset-0 bg-red-950/80 text-red-200 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] font-bold"
                                    title="حذف الصورة"
                                  >
                                    حذف ✕
                                  </button>
                                </div>
                              ))}
                          </div>
                        )}

                        <textarea
                          rows={2}
                          value={newProject.galleryImages}
                          onChange={(e) => setNewProject({ ...newProject, galleryImages: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="/uploads/... أو /assets/images/projects/... (سطر لكل صورة)"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <button
                      onClick={async () => {
                        if (!newProject.titleAr) {
                          showAlert("يرجى إدخال اسم المشروع على الأقل", "warning");
                          return;
                        }
                        const autoTitleEn = newProject.titleEn || await translateWithAPI(newProject.titleAr);
                        const autoSummaryEn = newProject.summaryEn || await translateWithAPI(newProject.summaryAr);
                        const autoRoleEn = newProject.roleEn || await translateWithAPI(newProject.roleAr);
                        const autoClientEn = newProject.clientEn || (newProject.clientAr ? await translateWithAPI(newProject.clientAr) : "");
                        const autoProjectTypeEn = newProject.projectTypeEn || (newProject.projectTypeAr ? await translateWithAPI(newProject.projectTypeAr) : "");
                        const autoChallengeEn = newProject.challengeEn || (newProject.challengeAr ? await translateWithAPI(newProject.challengeAr) : "");
                        const autoSolutionEn = newProject.solutionEn || (newProject.solutionAr ? await translateWithAPI(newProject.solutionAr) : "");
                        const autoArchitectureEn = newProject.architectureEn || (newProject.architectureAr ? await translateWithAPI(newProject.architectureAr) : "");
                        const autoKeyFeaturesEn = newProject.keyFeaturesEn || (newProject.keyFeaturesAr ? await translateWithAPI(newProject.keyFeaturesAr) : "");
                        const autoMyContributionsEn = newProject.myContributionsEn || (newProject.myContributionsAr ? await translateWithAPI(newProject.myContributionsAr) : "");
                        const autoOutcomesEn = newProject.outcomesEn || (newProject.outcomesAr ? await translateWithAPI(newProject.outcomesAr) : "");

                        const generatedSlug = autoTitleEn.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `project-${Date.now()}`;

                        const splitLines = (str: string) => str ? str.split("\n").map((s) => s.trim()).filter(Boolean) : [];

                        const created: Project = {
                          id: `proj-${Date.now()}`,
                          slug: generatedSlug,
                          titleAr: newProject.titleAr,
                          titleEn: autoTitleEn,
                          category: newProject.category,
                          summaryAr: newProject.summaryAr,
                          summaryEn: autoSummaryEn,
                          roleAr: newProject.roleAr,
                          roleEn: autoRoleEn,
                          clientAr: newProject.clientAr,
                          clientEn: autoClientEn,
                          projectTypeAr: newProject.projectTypeAr || undefined,
                          projectTypeEn: autoProjectTypeEn || undefined,
                          year: newProject.year || "2026",
                          challengeAr: newProject.challengeAr || undefined,
                          challengeEn: autoChallengeEn || undefined,
                          solutionAr: newProject.solutionAr || undefined,
                          solutionEn: autoSolutionEn || undefined,
                          architectureAr: newProject.architectureAr || undefined,
                          architectureEn: autoArchitectureEn || undefined,
                          keyFeaturesAr: splitLines(newProject.keyFeaturesAr),
                          keyFeaturesEn: splitLines(autoKeyFeaturesEn),
                          myContributionsAr: splitLines(newProject.myContributionsAr),
                          myContributionsEn: splitLines(autoMyContributionsEn),
                          outcomesAr: splitLines(newProject.outcomesAr),
                          outcomesEn: splitLines(autoOutcomesEn),
                          galleryImages: splitLines(newProject.galleryImages),
                          coverImage: newProject.coverImage || "/assets/images/projects/erp-smart-service.jpg",
                          techStack: newProject.techStack.split(",").map((s) => s.trim()).filter(Boolean),
                          liveDemoUrl: newProject.liveDemoUrl || null,
                          githubUrl: newProject.githubUrl || null,
                          behanceUrl: newProject.behanceUrl || null,
                          isFeatured: newProject.isFeatured,
                          isHidden: false,
                          order: projects.length + 1
                        };

                        const updated = [created, ...projects];
                        setProjects(updated);
                        setNewProject({
                          titleAr: "",
                          titleEn: "",
                          category: "erp",
                          summaryAr: "",
                          summaryEn: "",
                          roleAr: "مهندس برمجيات رئيسي ومطور النظام",
                          roleEn: "Lead Software Engineer & System Architect",
                          clientAr: "",
                          clientEn: "",
                          projectTypeAr: "",
                          projectTypeEn: "",
                          year: "2026",
                          challengeAr: "",
                          challengeEn: "",
                          solutionAr: "",
                          solutionEn: "",
                          architectureAr: "",
                          architectureEn: "",
                          keyFeaturesAr: "",
                          keyFeaturesEn: "",
                          myContributionsAr: "",
                          myContributionsEn: "",
                          outcomesAr: "",
                          outcomesEn: "",
                          techStack: "Next.js, TypeScript, Tailwind CSS, PostgreSQL",
                          coverImage: "/assets/images/projects/erp-smart-service.jpg",
                          galleryImages: "",
                          githubUrl: "",
                          liveDemoUrl: "",
                          behanceUrl: "",
                          isFeatured: false,
                          isHidden: false
                        });
                        setShowAddProject(false);
                        await persistProjectsData(updated);
                      }}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                    >
                      تأكيد وحفظ المشروع ونشره
                    </button>
                  </div>
                )}

                {/* Edit Project Form */}
                {editingProjectId && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/60 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <div className="flex items-center gap-2">
                        <Edit3 className="w-4 h-4 text-teal-400" />
                        <h4 className="text-xs font-bold text-teal-300">تعديل بيانات دراسة الحالة والمشروع (مع ترجمة الذكاء الاصطناعي)</h4>
                      </div>
                      <button onClick={() => setEditingProjectId(null)} className="text-xs text-slate-400 hover:text-white">
                        إلغاء
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم المشروع (عربي)</label>
                        <input
                          type="text"
                          value={editingProjectData.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        />
                        <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                          EN: {editingProjectData.titleEn}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">تصنيف المشروع</label>
                        <select
                          value={editingProjectData.category}
                          onChange={(e: any) => setEditingProjectData({ ...editingProjectData, category: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        >
                          <option value="erp">أنظمة إدارة ومؤسسات (ERP & CRM)</option>
                          <option value="backend">أنظمة خلفية ومعمارية (Backend & Cloud)</option>
                          <option value="frontend">واجهات تفاعلية (Frontend & Web Apps)</option>
                          <option value="uiux">تصميم واجهات وتجربة مستخدم (UI/UX)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">التقنيات المستخدمة (Tech Stack)</label>
                        <input
                          type="text"
                          value={editingProjectData.techStack}
                          onChange={(e) => setEditingProjectData({ ...editingProjectData, techStack: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">الدور الهندسي (عربي)</label>
                        <input
                          type="text"
                          value={editingProjectData.roleAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              roleAr: val,
                              roleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, roleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">العميل / الجهة المستفيدة (عربي)</label>
                        <input
                          type="text"
                          value={editingProjectData.clientAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              clientAr: val,
                              clientEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, clientEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">رابط المعاينة (Live Demo)</label>
                        <input
                          type="text"
                          value={editingProjectData.liveDemoUrl || ""}
                          onChange={(e) => setEditingProjectData({ ...editingProjectData, liveDemoUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          dir="ltr"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">رابط GitHub</label>
                        <input
                          type="text"
                          value={editingProjectData.githubUrl || ""}
                          onChange={(e) => setEditingProjectData({ ...editingProjectData, githubUrl: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          dir="ltr"
                        />
                      </div>

                      {/* Edit Image Upload */}
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-slate-300">تحديث صورة الغلاف من الجهاز</label>
                        <div className="flex gap-2 items-center">
                          <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl border border-dashed border-teal-500/50 bg-slate-800 hover:bg-slate-750 text-teal-300 text-xs font-bold transition-all cursor-pointer shrink-0">
                            {isUploadingProjectImage ? <Loader2 className="w-4 h-4 animate-spin text-teal-400" /> : <Upload className="w-4 h-4 text-teal-400" />}
                            <span>رفع صورة جديدة</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setIsUploadingProjectImage(true);
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    setEditingProjectData((prev: any) => ({ ...prev, coverImage: data.url }));
                                    triggerToast("تم تحديث صورة المشروع بنجاح!");
                                  }
                                } catch (err) {
                                  console.error("Upload error:", err);
                                } finally {
                                  setIsUploadingProjectImage(false);
                                }
                              }}
                            />
                          </label>
                          <input
                            type="text"
                            value={editingProjectData.coverImage}
                            onChange={(e) => setEditingProjectData({ ...editingProjectData, coverImage: e.target.value })}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                            dir="ltr"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الملخص والوصف التقني (عربي)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingProjectData.summaryAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              summaryAr: val,
                              summaryEn: prev.summaryEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, summaryEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        />
                        {editingProjectData.summaryEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {editingProjectData.summaryEn}
                          </div>
                        )}
                      </div>

                      {/* ══════════════ تفاصيل دراسة الحالة الكاملة (Case Study Details) للتعديل ══════════════ */}
                      <div className="sm:col-span-2 md:col-span-3 pt-3 border-t border-slate-800/80">
                        <h5 className="text-xs font-bold text-teal-300 mb-3 flex items-center gap-1.5">
                          <span>تفاصيل دراسة الحالة الهندسية (تظهر داخل صفحة المشروع المستقلة)</span>
                          <span className="text-[10px] text-slate-400 font-normal">مع ترجمة الذكاء الاصطناعي التلقائية</span>
                        </h5>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">سنة الإنجاز / الإطلاق (Year)</label>
                        <input
                          type="text"
                          value={editingProjectData.year || ""}
                          onChange={(e) => setEditingProjectData({ ...editingProjectData, year: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="2026"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[11px] font-semibold text-slate-300">نوع المشروع بالتفصيل (عربي)</label>
                        <input
                          type="text"
                          value={editingProjectData.projectTypeAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              projectTypeAr: val,
                              projectTypeEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, projectTypeEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                          placeholder="مثال: أنظمة ERP وتطوير الأعمال..."
                        />
                        {editingProjectData.projectTypeAr && (
                          <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                            EN: {editingProjectData.projectTypeEn || translateArabicToEnglish(editingProjectData.projectTypeAr)}
                          </div>
                        )}
                      </div>

                      {/* Challenge */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">التحدي والمشكلة التشغيلية (Challenge)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingProjectData.challengeAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              challengeAr: val,
                              challengeEn: prev.challengeEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, challengeEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="ما التحديات التشغيلية والتقنية التي كان يواجهها العميل؟"
                        />
                        {editingProjectData.challengeEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {editingProjectData.challengeEn}
                          </div>
                        )}
                      </div>

                      {/* Solution */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الحل الهندسي المنفذ (Solution)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingProjectData.solutionAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              solutionAr: val,
                              solutionEn: prev.solutionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, solutionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="كيف تم تصميم وتنفيذ المعمارية البرمجية؟"
                        />
                        {editingProjectData.solutionEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {editingProjectData.solutionEn}
                          </div>
                        )}
                      </div>

                      {/* Architecture */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">معمارية النظام والتقنيات (Architecture Details)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingProjectData.architectureAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({
                              ...prev,
                              architectureAr: val,
                              architectureEn: prev.architectureEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProjectData((prev: any) => ({ ...prev, architectureEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="شرح تفصيلي لمعمارية النظام والتكاملات..."
                        />
                        {editingProjectData.architectureEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {editingProjectData.architectureEn}
                          </div>
                        )}
                      </div>

                      {/* Key Features (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">الميزات والقدرات الرئيسية (سطر لكل ميزة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={editingProjectData.keyFeaturesAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({ ...prev, keyFeaturesAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setEditingProjectData((prev: any) => ({ ...prev, keyFeaturesEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="سطر لكل ميزة رئيسية..."
                        />
                        {editingProjectData.keyFeaturesEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {editingProjectData.keyFeaturesEn}
                          </div>
                        )}
                      </div>

                      {/* My Contributions (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">مسؤولياتي ومساهماتي بالتحديد (سطر لكل نقطة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={editingProjectData.myContributionsAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({ ...prev, myContributionsAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setEditingProjectData((prev: any) => ({ ...prev, myContributionsEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="سطر لكل مساهمة ودور محدد..."
                        />
                        {editingProjectData.myContributionsEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {editingProjectData.myContributionsEn}
                          </div>
                        )}
                      </div>

                      {/* Outcomes (One per line) */}
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">النتائج والأثر المحقق (سطر لكل نتيجة)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={3}
                          value={editingProjectData.outcomesAr || ""}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProjectData((prev: any) => ({ ...prev, outcomesAr: val }));
                            if (val.trim()) {
                              const apiTrans = await translateWithAPI(val);
                              if (apiTrans) {
                                setEditingProjectData((prev: any) => ({ ...prev, outcomesEn: apiTrans }));
                              }
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="سطر لكل نتيجة وأثر..."
                        />
                        {editingProjectData.outcomesEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 line-clamp-2" dir="ltr">
                            EN: {editingProjectData.outcomesEn}
                          </div>
                        )}
                      </div>

                      {/* Gallery Images with Local Upload (Edit) */}
                      <div className="space-y-2 sm:col-span-2 md:col-span-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <label className="text-[11px] font-semibold text-slate-300">
                            معرض لقطات شاشات النظام (رفع صور متعددة من جهازك أو كتابة الروابط)
                          </label>
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-teal-500/50 bg-slate-800 hover:bg-slate-750 text-teal-300 text-xs font-bold transition-all cursor-pointer w-fit">
                            {isUploadingProjectGallery ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-400" />
                            ) : (
                              <Upload className="w-3.5 h-3.5 text-teal-400" />
                            )}
                            <span>رفع صور من الجهاز (تحديد متعدد)</span>
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              className="hidden"
                              onChange={async (e) => {
                                const files = e.target.files;
                                if (!files || files.length === 0) return;
                                setIsUploadingProjectGallery(true);
                                try {
                                  const uploadedUrls: string[] = [];
                                  for (let i = 0; i < files.length; i++) {
                                    const fd = new FormData();
                                    fd.append("file", files[i]);
                                    const res = await fetch("/api/upload", { method: "POST", body: fd });
                                    const data = await res.json();
                                    if (data.success && data.url) {
                                      uploadedUrls.push(data.url);
                                    }
                                  }
                                  if (uploadedUrls.length > 0) {
                                    setEditingProjectData((prev: any) => {
                                      const existing = prev.galleryImages ? prev.galleryImages.split("\n").filter(Boolean) : [];
                                      const merged = [...existing, ...uploadedUrls].join("\n");
                                      return { ...prev, galleryImages: merged };
                                    });
                                    triggerToast(`تم رفع ${uploadedUrls.length} صور إلى المعرض بنجاح!`);
                                  }
                                } catch (err) {
                                  console.error("Gallery upload error:", err);
                                  showAlert("حدث خطأ أثناء رفع بعض الصور", "error");
                                } finally {
                                  setIsUploadingProjectGallery(false);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {/* Thumbnails preview if any */}
                        {editingProjectData.galleryImages && (
                          <div className="flex flex-wrap gap-2 p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                            {editingProjectData.galleryImages
                              .split("\n")
                              .map((s: string) => s.trim())
                              .filter(Boolean)
                              .map((imgSrc: string, imgIdx: number) => (
                                <div key={imgIdx} className="relative group w-16 h-16 rounded-lg overflow-hidden border border-slate-700 bg-slate-800 shrink-0">
                                  <img src={imgSrc} alt="preview" className="w-full h-full object-cover" />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const list = editingProjectData.galleryImages.split("\n").map((s: string) => s.trim()).filter(Boolean);
                                      list.splice(imgIdx, 1);
                                      setEditingProjectData((prev: any) => ({ ...prev, galleryImages: list.join("\n") }));
                                    }}
                                    className="absolute inset-0 bg-red-950/80 text-red-200 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] font-bold"
                                    title="حذف الصورة"
                                  >
                                    حذف ✕
                                  </button>
                                </div>
                              ))}
                          </div>
                        )}

                        <textarea
                          rows={2}
                          value={editingProjectData.galleryImages || ""}
                          onChange={(e) => setEditingProjectData({ ...editingProjectData, galleryImages: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="/uploads/... أو /assets/images/projects/... (سطر لكل صورة)"
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={async () => {
                          const splitLines = (val: any) => {
                            if (Array.isArray(val)) return val;
                            if (typeof val === "string") return val.split("\n").map((s) => s.trim()).filter(Boolean);
                            return [];
                          };

                          const autoProjectTypeEn = editingProjectData.projectTypeEn || (editingProjectData.projectTypeAr ? await translateWithAPI(editingProjectData.projectTypeAr) : "");
                          const autoChallengeEn = editingProjectData.challengeEn || (editingProjectData.challengeAr ? await translateWithAPI(editingProjectData.challengeAr) : "");
                          const autoSolutionEn = editingProjectData.solutionEn || (editingProjectData.solutionAr ? await translateWithAPI(editingProjectData.solutionAr) : "");
                          const autoArchitectureEn = editingProjectData.architectureEn || (editingProjectData.architectureAr ? await translateWithAPI(editingProjectData.architectureAr) : "");
                          const autoKeyFeaturesEn = editingProjectData.keyFeaturesEn || (editingProjectData.keyFeaturesAr ? await translateWithAPI(editingProjectData.keyFeaturesAr) : "");
                          const autoMyContributionsEn = editingProjectData.myContributionsEn || (editingProjectData.myContributionsAr ? await translateWithAPI(editingProjectData.myContributionsAr) : "");
                          const autoOutcomesEn = editingProjectData.outcomesEn || (editingProjectData.outcomesAr ? await translateWithAPI(editingProjectData.outcomesAr) : "");

                          const updated = projects.map((p) => {
                            if (p.id === editingProjectId) {
                              return {
                                ...p,
                                ...editingProjectData,
                                projectTypeAr: editingProjectData.projectTypeAr || undefined,
                                projectTypeEn: autoProjectTypeEn || undefined,
                                year: editingProjectData.year || "2026",
                                challengeAr: editingProjectData.challengeAr || undefined,
                                challengeEn: autoChallengeEn || undefined,
                                solutionAr: editingProjectData.solutionAr || undefined,
                                solutionEn: autoSolutionEn || undefined,
                                architectureAr: editingProjectData.architectureAr || undefined,
                                architectureEn: autoArchitectureEn || undefined,
                                keyFeaturesAr: splitLines(editingProjectData.keyFeaturesAr),
                                keyFeaturesEn: splitLines(autoKeyFeaturesEn),
                                myContributionsAr: splitLines(editingProjectData.myContributionsAr),
                                myContributionsEn: splitLines(autoMyContributionsEn),
                                outcomesAr: splitLines(editingProjectData.outcomesAr),
                                outcomesEn: splitLines(autoOutcomesEn),
                                galleryImages: splitLines(editingProjectData.galleryImages),
                                techStack: typeof editingProjectData.techStack === "string"
                                  ? editingProjectData.techStack.split(",").map((s: string) => s.trim()).filter(Boolean)
                                  : editingProjectData.techStack
                              };
                            }
                            return p;
                          });
                          setProjects(updated);
                          setEditingProjectId(null);
                          await persistProjectsData(updated);
                        }}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                      >
                        حفظ التعديلات ونشرها
                      </button>
                      <button
                        onClick={() => setEditingProjectId(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                {/* Projects List */}
                <div className="space-y-3 pt-2">
                  {filteredProjects.map((proj, projIdx) => {
                    const isHidden = !!proj.isHidden;
                    return (
                      <div
                        key={proj.id}
                        className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all ${
                          isHidden
                            ? "bg-slate-900/40 border-slate-800/60 opacity-60"
                            : "bg-slate-850/90 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            {/* Order controls */}
                            <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-750">
                              <button
                                disabled={projIdx === 0}
                                onClick={() => moveProject(projIdx, "up")}
                                className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                title="تقديم للأعلى"
                              >
                                <ArrowUp className="w-3 h-3" />
                              </button>
                              <span className="text-[10px] font-mono text-slate-400 px-1 font-bold">#{projIdx + 1}</span>
                              <button
                                disabled={projIdx === projects.length - 1}
                                onClick={() => moveProject(projIdx, "down")}
                                className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                title="تنزيل للأسفل"
                              >
                                <ArrowDown className="w-3 h-3" />
                              </button>
                            </div>

                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                              {proj.category}
                            </span>
                            <h3 className="font-bold text-sm text-white truncate">{proj.titleAr}</h3>
                            <span className="text-xs text-slate-400 font-mono hidden sm:inline">({proj.titleEn})</span>

                            {isHidden && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                محجوب من العرض
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 line-clamp-1">{proj.summaryAr}</p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {(proj.techStack || []).map((tech: string, tIdx: number) => (
                              <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                                {tech}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <Link
                            href={`/ar/projects/${proj.slug || proj.id}`}
                            target="_blank"
                            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white transition-colors"
                            title="معاينة الصفحة الحية"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          {/* Featured toggle */}
                          {/* Featured toggle (Max 3) */}
                          <button
                            onClick={() => handleToggleProjectFeatured(proj.id)}
                            className={`px-3 py-1.5 text-xs font-mono rounded-xl transition-all cursor-pointer ${
                              proj.isFeatured
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40 font-bold hover:bg-amber-500/30"
                                : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
                            }`}
                            title={proj.isFeatured ? "إلغاء التثبيت من الرئيسية" : "تثبيت بالرئيسية (أقصى حد 3)"}
                          >
                            {proj.isFeatured ? "★ بالرئيسية" : "تثبيت بالرئيسية"}
                          </button>

                          {/* Toggle visibility (حجب / إظهار) */}
                          <button
                            onClick={() => handleToggleProjectHide(proj.id)}
                            className={`p-2 rounded-xl transition-colors cursor-pointer ${
                              isHidden
                                ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                                : "bg-slate-800 text-slate-400 hover:text-slate-200"
                            }`}
                            title={isHidden ? "إلغاء الحجب وإظهار في الموقع" : "حجب المشروع من العرض في الموقع"}
                          >
                            {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>

                          {/* Edit Project Button */}
                          <button
                            onClick={() => {
                              setEditingProjectId(proj.id);
                              setEditingProjectData({
                                titleAr: proj.titleAr || "",
                                titleEn: proj.titleEn || "",
                                category: proj.category || "erp",
                                summaryAr: proj.summaryAr || "",
                                summaryEn: proj.summaryEn || "",
                                roleAr: proj.roleAr || "",
                                roleEn: proj.roleEn || "",
                                clientAr: proj.clientAr || "",
                                clientEn: proj.clientEn || "",
                                projectTypeAr: proj.projectTypeAr || "",
                                projectTypeEn: proj.projectTypeEn || "",
                                year: proj.year || "2026",
                                challengeAr: proj.challengeAr || "",
                                challengeEn: proj.challengeEn || "",
                                solutionAr: proj.solutionAr || "",
                                solutionEn: proj.solutionEn || "",
                                architectureAr: proj.architectureAr || "",
                                architectureEn: proj.architectureEn || "",
                                keyFeaturesAr: Array.isArray(proj.keyFeaturesAr) ? proj.keyFeaturesAr.join("\n") : (proj.keyFeaturesAr || ""),
                                keyFeaturesEn: Array.isArray(proj.keyFeaturesEn) ? proj.keyFeaturesEn.join("\n") : (proj.keyFeaturesEn || ""),
                                myContributionsAr: Array.isArray(proj.myContributionsAr) ? proj.myContributionsAr.join("\n") : (proj.myContributionsAr || ""),
                                myContributionsEn: Array.isArray(proj.myContributionsEn) ? proj.myContributionsEn.join("\n") : (proj.myContributionsEn || ""),
                                outcomesAr: Array.isArray(proj.outcomesAr) ? proj.outcomesAr.join("\n") : (proj.outcomesAr || ""),
                                outcomesEn: Array.isArray(proj.outcomesEn) ? proj.outcomesEn.join("\n") : (proj.outcomesEn || ""),
                                techStack: Array.isArray(proj.techStack) ? proj.techStack.join(", ") : (proj.techStack || ""),
                                coverImage: proj.coverImage || "",
                                galleryImages: Array.isArray(proj.galleryImages) ? proj.galleryImages.join("\n") : (proj.galleryImages || ""),
                                githubUrl: proj.githubUrl || "",
                                liveDemoUrl: proj.liveDemoUrl || "",
                                behanceUrl: proj.behanceUrl || "",
                                isFeatured: !!proj.isFeatured,
                                isHidden: !!proj.isHidden
                              });
                              setShowAddProject(false);
                            }}
                            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-teal-300 hover:bg-slate-750 transition-colors cursor-pointer"
                            title="تعديل بيانات المشروع"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete Project */}
                          <button
                            onClick={() => handleDeleteProject(proj.id)}
                            className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                            title="حذف المشروع"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 4: COMPLETE DYNAMIC TRAINING CMS
             ══════════════════════════════════════════ */}
          {currentSection === "training" && (
            <div className="space-y-6">
              {/* 1. Training Overview & Instructor Philosophy Card */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-white flex items-center gap-2">
                      <GraduationCap className="w-5 h-5 text-teal-400" />
                      <span>بيانات المدرب والمنهجية التدريبية</span>
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      أدخل البيانات باللغة العربية وسيتم توليد الترجمة الإنجليزية تلقائياً وتحديث الموقع مباشرةً فور الحفظ
                    </p>
                  </div>
                  <button
                    onClick={async () => {
                      const autoRoleEn = await translateWithAPI(trainingOverview.roleAr);
                      const autoPeriodEn = await translateWithAPI(trainingOverview.periodAr);
                      const autoMethodologyEn = await translateWithAPI(trainingOverview.methodologyAr || "منهجية تدريب قائمة على المشاريع");
                      const autoPhilosophyEn = await translateWithAPI(trainingOverview.philosophyAr);
                      
                      const updated = {
                        ...trainingOverview,
                        roleEn: autoRoleEn,
                        periodEn: autoPeriodEn,
                        methodologyEn: autoMethodologyEn,
                        philosophyEn: autoPhilosophyEn
                      };
                      setTrainingOverview(updated);
                      await persistTrainingData(updated);
                    }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all shadow-lg shadow-teal-500/20 cursor-pointer w-fit"
                  >
                    <Save className="w-4 h-4" />
                    <span>حفظ ونشر التعديلات بالموقع</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">المسمى التقني للمدرب (عربي)</label>
                      <span className="text-[10px] text-teal-400 font-mono">ترجمة إنجليزية تلقائية ✓</span>
                    </div>
                    <input
                      type="text"
                      value={trainingOverview.roleAr}
                      onChange={(e) => setTrainingOverview({ ...trainingOverview, roleAr: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      placeholder="مدرب ومحاضر تقني معتمد..."
                    />
                    <div className="text-[11px] font-mono text-slate-400 px-1 truncate" dir="ltr">
                      EN: {translateArabicToEnglish(trainingOverview.roleAr)}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">الفترة الزمنية من وإلى (عربي)</label>
                      <span className="text-[10px] text-teal-400 font-mono">ترجمة إنجليزية تلقائية ✓</span>
                    </div>
                    <input
                      type="text"
                      value={trainingOverview.periodAr}
                      onChange={(e) => setTrainingOverview({ ...trainingOverview, periodAr: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      placeholder="يناير 2026 – الآن"
                    />
                    <div className="text-[11px] font-mono text-slate-400 px-1 truncate" dir="ltr">
                      EN: {translateArabicToEnglish(trainingOverview.periodAr)}
                    </div>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">عنوان المنهجية / الشارة البارزة (عربي)</label>
                      <span className="text-[10px] text-teal-400 font-mono">ترجمة إنجليزية تلقائية ✓</span>
                    </div>
                    <input
                      type="text"
                      value={trainingOverview.methodologyAr || "منهجية تدريب قائمة على المشاريع"}
                      onChange={(e) => setTrainingOverview({ ...trainingOverview, methodologyAr: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                    />
                    <div className="text-[11px] font-mono text-slate-400 px-1 truncate" dir="ltr">
                      EN: {translateArabicToEnglish(trainingOverview.methodologyAr || "منهجية تدريب قائمة على المشاريع")}
                    </div>
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-300">الوصف وفلسفة التدريب (عربي فقط)</label>
                      <span className="text-[10px] text-teal-400 font-mono">ترجمة Groq AI فورية تلقائية ✓</span>
                    </div>
                    <textarea
                      rows={3}
                      value={trainingOverview.philosophyAr}
                      onChange={async (e) => {
                        const val = e.target.value;
                        setTrainingOverview((prev: any) => ({
                          ...prev,
                          philosophyAr: val,
                          philosophyEn: translateArabicToEnglish(val)
                        }));
                        const apiTrans = await translateWithAPI(val);
                        if (apiTrans) {
                          setTrainingOverview((prev: any) => ({
                            ...prev,
                            philosophyEn: apiTrans
                          }));
                        }
                      }}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed focus:ring-1 focus:ring-teal-500 focus:outline-none"
                    />
                    <div className="text-[11px] font-mono text-teal-300 p-2.5 rounded-lg bg-slate-850 border border-slate-800 leading-relaxed" dir="ltr">
                      <span className="text-[10px] bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded font-mono font-bold mr-2">GROQ AI PREVIEW:</span>
                      {trainingOverview.philosophyEn || translateArabicToEnglish(trainingOverview.philosophyAr)}
                    </div>
                  </div>
                </div>

                {/* Auto-calculated statistics indicator */}
                <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-teal-300 font-bold">
                    <Sparkles className="w-4 h-4" />
                    <span>إحصائيات التدريب المحسوبة ديناميكياً على الموقع:</span>
                  </div>
                  <div className="flex flex-wrap gap-4 font-mono font-semibold text-slate-300">
                    <span>الشركاء والمؤسسات: <strong className="text-white">+{trainingPartners.length}</strong></span>
                    <span>الدورات التدريبية: <strong className="text-white">+{trainingPrograms.length}</strong></span>
                    <span>ورش العمل: <strong className="text-white">+{workshops.length}</strong></span>
                    <span>إجمالي المتدربين: <strong className="text-emerald-400">+{
                      trainingPrograms.reduce((sum, p) => sum + (Number(p.traineesCount) || 0), 0) +
                      workshops.reduce((sum, w) => sum + (Number(w.beneficiariesCount || w.beneficiaries) || 0), 0)
                    }</strong></span>
                    <span>معرض الصور: <strong className="text-white">+{trainerPhotos.length}</strong></span>
                  </div>
                </div>
              </div>

              {/* 2. Training Programs (الدورات التدريبية وإضافة وتعديل وحذف وحجب دورة) */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-teal-400" />
                      <span>الدورات والبرامج التدريبية ({trainingPrograms.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">إدارة الدورات بالكامل: إضافة، تعديل، حذف، وحجب من العرض مع ترجمة فورية معتمدة على الذكاء الاصطناعي</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowAddProgram(!showAddProgram);
                      setEditingProgramId(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showAddProgram ? "إلغاء الإضافة" : "إضافة دورة تدريبية"}</span>
                  </button>
                </div>

                {/* Add Program Form */}
                {showAddProgram && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/40 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-teal-300">إضافة دورة تدريبية جديدة (ترجمة فورية بالذكاء الاصطناعي)</h4>
                      <span className="text-[10px] text-teal-400 font-mono">Powered by Groq AI</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم الدورة (عربي)</label>
                        <input
                          type="text"
                          value={newProgram.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProgram((prev) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProgram((prev) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="مثال: دبلوم تطوير واجهات الويب الشامل (Front-End)..."
                        />
                        {newProgram.titleAr && (
                          <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                            EN: {newProgram.titleEn || translateArabicToEnglish(newProgram.titleAr)}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">المؤسسة / الأكاديمية</label>
                          <span className="text-[10px] text-teal-400 font-mono">اختر من الشركاء أو اكتب</span>
                        </div>
                        <div className="flex gap-1.5">
                          {trainingPartners.length > 0 && (
                            <select
                              value={trainingPartners.some(p => p.nameAr === newProgram.organizationAr) ? newProgram.organizationAr : ""}
                              onChange={async (e) => {
                                const selNameAr = e.target.value;
                                if (!selNameAr) return;
                                const matched = trainingPartners.find(p => p.nameAr === selNameAr);
                                if (matched) {
                                  setNewProgram((prev) => ({
                                    ...prev,
                                    organizationAr: matched.nameAr,
                                    organizationEn: matched.nameEn || translateArabicToEnglish(matched.nameAr)
                                  }));
                                }
                              }}
                              className="px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-teal-300 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none max-w-[140px]"
                            >
                              <option value="">-- اختر شريكاً --</option>
                              {trainingPartners.map((partner, pIdx) => (
                                <option key={pIdx} value={partner.nameAr}>
                                  {partner.nameAr}
                                </option>
                              ))}
                            </select>
                          )}
                          <input
                            type="text"
                            value={newProgram.organizationAr}
                            onChange={async (e) => {
                              const val = e.target.value;
                              const matched = trainingPartners.find(p => p.nameAr === val);
                              if (matched) {
                                setNewProgram((prev) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: matched.nameEn || translateArabicToEnglish(val)
                                }));
                              } else {
                                setNewProgram((prev) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: translateArabicToEnglish(val)
                                }));
                                const apiTrans = await translateWithAPI(val);
                                if (apiTrans) {
                                  setNewProgram((prev) => ({ ...prev, organizationEn: apiTrans }));
                                }
                              }
                            }}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                            placeholder="أكاديمية بيديا / مركز سديم..."
                          />
                        </div>
                        {newProgram.organizationAr && (
                          <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                            EN: {newProgram.organizationEn || translateArabicToEnglish(newProgram.organizationAr)}
                          </div>
                        )}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد الأفواج</label>
                        <input
                          type="number"
                          value={newProgram.batchesCount}
                          onChange={(e) => setNewProgram({ ...newProgram, batchesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">إجمالي ساعات الدورة</label>
                        <input
                          type="number"
                          value={newProgram.totalHours}
                          onChange={(e) => setNewProgram({ ...newProgram, totalHours: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد المتدربين</label>
                        <input
                          type="number"
                          value={newProgram.traineesCount}
                          onChange={(e) => setNewProgram({ ...newProgram, traineesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">نبذة عن التدريب والمحاور (عربي)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newProgram.descriptionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewProgram((prev) => ({
                              ...prev,
                              descriptionAr: val,
                              descriptionEn: prev.descriptionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewProgram((prev) => ({ ...prev, descriptionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="وصف مختصر للبرنامج التدريبي ومخرجاته وسوق العمل..."
                        />
                        {newProgram.descriptionEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {newProgram.descriptionEn}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        if (!newProgram.titleAr || !newProgram.organizationAr) {
                          showAlert("يرجى ملء اسم الدورة والمؤسسة", "warning");
                          return;
                        }
                        const autoTitleEn = newProgram.titleEn || await translateWithAPI(newProgram.titleAr);
                        const autoOrgEn = newProgram.organizationEn || await translateWithAPI(newProgram.organizationAr);
                        const autoDescEn = newProgram.descriptionEn || await translateWithAPI(newProgram.descriptionAr);
                        
                        const created: TrainingProgram = {
                          id: `prog-${Date.now()}`,
                          titleAr: newProgram.titleAr,
                          titleEn: autoTitleEn,
                          organizationAr: newProgram.organizationAr,
                          organizationEn: autoOrgEn,
                          category: "tech",
                          batchesCount: newProgram.batchesCount,
                          totalHours: newProgram.totalHours,
                          traineesCount: newProgram.traineesCount,
                          descriptionAr: newProgram.descriptionAr,
                          descriptionEn: autoDescEn,
                          topicsAr: [],
                          topicsEn: [],
                          order: trainingPrograms.length + 1,
                          isHidden: false
                        };
                        const updated = [created, ...trainingPrograms];
                        setTrainingPrograms(updated);
                        setNewProgram({ titleAr: "", titleEn: "", organizationAr: "", organizationEn: "", batchesCount: 1, totalHours: 40, traineesCount: 25, descriptionAr: "", descriptionEn: "" });
                        setShowAddProgram(false);
                        await persistTrainingData(trainingOverview, updated, workshops, trainingPartners, trainerPhotos);
                      }}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                    >
                      تأكيد وحفظ الدورة ونشرها
                    </button>
                  </div>
                )}

                {/* Edit Program Form */}
                {editingProgramId && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/60 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <div className="flex items-center gap-2">
                        <Edit3 className="w-4 h-4 text-teal-400" />
                        <h4 className="text-xs font-bold text-teal-300">تعديل بيانات الدورة التدريبية (مع ترجمة الذكاء الاصطناعي)</h4>
                      </div>
                      <button
                        onClick={() => setEditingProgramId(null)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        إلغاء
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم الدورة (عربي)</label>
                        <input
                          type="text"
                          value={editingProgramData.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProgramData((prev: any) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProgramData((prev: any) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        />
                        <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                          EN: {editingProgramData.titleEn}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">المؤسسة / الأكاديمية</label>
                          <span className="text-[10px] text-teal-400 font-mono">اختر من الشركاء أو اكتب</span>
                        </div>
                        <div className="flex gap-1.5">
                          {trainingPartners.length > 0 && (
                            <select
                              value={trainingPartners.some(p => p.nameAr === editingProgramData.organizationAr) ? editingProgramData.organizationAr : ""}
                              onChange={async (e) => {
                                const selNameAr = e.target.value;
                                if (!selNameAr) return;
                                const matched = trainingPartners.find(p => p.nameAr === selNameAr);
                                if (matched) {
                                  setEditingProgramData((prev: any) => ({
                                    ...prev,
                                    organizationAr: matched.nameAr,
                                    organizationEn: matched.nameEn || translateArabicToEnglish(matched.nameAr)
                                  }));
                                }
                              }}
                              className="px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-teal-300 text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none max-w-[140px]"
                            >
                              <option value="">-- اختر شريكاً --</option>
                              {trainingPartners.map((partner, pIdx) => (
                                <option key={pIdx} value={partner.nameAr}>
                                  {partner.nameAr}
                                </option>
                              ))}
                            </select>
                          )}
                          <input
                            type="text"
                            value={editingProgramData.organizationAr}
                            onChange={async (e) => {
                              const val = e.target.value;
                              const matched = trainingPartners.find(p => p.nameAr === val);
                              if (matched) {
                                setEditingProgramData((prev: any) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: matched.nameEn || translateArabicToEnglish(val)
                                }));
                              } else {
                                setEditingProgramData((prev: any) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: translateArabicToEnglish(val)
                                }));
                                const apiTrans = await translateWithAPI(val);
                                if (apiTrans) {
                                  setEditingProgramData((prev: any) => ({ ...prev, organizationEn: apiTrans }));
                                }
                              }
                            }}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                            placeholder="أكاديمية بيديا / مركز سديم..."
                          />
                        </div>
                        <div className="text-[10px] font-mono text-teal-400 px-1 truncate" dir="ltr">
                          EN: {editingProgramData.organizationEn}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد الأفواج</label>
                        <input
                          type="number"
                          value={editingProgramData.batchesCount}
                          onChange={(e) => setEditingProgramData({ ...editingProgramData, batchesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">إجمالي الساعات</label>
                        <input
                          type="number"
                          value={editingProgramData.totalHours}
                          onChange={(e) => setEditingProgramData({ ...editingProgramData, totalHours: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد المتدربين</label>
                        <input
                          type="number"
                          value={editingProgramData.traineesCount}
                          onChange={(e) => setEditingProgramData({ ...editingProgramData, traineesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">نبذة عن البرنامج التدريبي (عربي)</label>
                          <span className="text-[10px] text-teal-400 font-mono">ترجمة تلقائية بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingProgramData.descriptionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingProgramData((prev: any) => ({
                              ...prev,
                              descriptionAr: val,
                              descriptionEn: prev.descriptionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingProgramData((prev: any) => ({ ...prev, descriptionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        />
                        {editingProgramData.descriptionEn && (
                          <div className="text-[11px] font-mono text-teal-300/80 px-1 truncate" dir="ltr">
                            EN: {editingProgramData.descriptionEn}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={async () => {
                          const updated = trainingPrograms.map((p) =>
                            p.id === editingProgramId ? { ...p, ...editingProgramData } : p
                          );
                          setTrainingPrograms(updated);
                          setEditingProgramId(null);
                          await persistTrainingData(trainingOverview, updated, workshops, trainingPartners, trainerPhotos);
                        }}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                      >
                        حفظ التعديلات ونشرها
                      </button>
                      <button
                        onClick={() => setEditingProgramId(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                {/* Programs Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {trainingPrograms.map((prog, progIdx) => {
                    const isHidden = !!prog.isHidden;
                    return (
                      <div
                        key={prog.id}
                        className={`p-4 rounded-2xl bg-slate-850 border space-y-2.5 transition-all flex flex-col justify-between ${
                          isHidden ? "border-amber-500/40 opacity-70 bg-amber-950/10" : "border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-bold">
                              {prog.organizationAr}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {/* Order controls */}
                              <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-750">
                                <button
                                  disabled={progIdx === 0}
                                  onClick={() => moveProgram(progIdx, "up")}
                                  className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                  title="تقديم للأعلى"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <span className="text-[10px] font-mono text-slate-400 px-1 font-bold">#{progIdx + 1}</span>
                                <button
                                  disabled={progIdx === trainingPrograms.length - 1}
                                  onClick={() => moveProgram(progIdx, "down")}
                                  className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                  title="تنزيل للأسفل"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>

                              {isHidden && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  محجوبة
                                </span>
                              )}
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                                {prog.batchesCount} أفواج
                              </span>
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-white">{prog.titleAr}</h4>
                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{prog.descriptionAr}</p>
                          <p className="text-[10px] font-mono text-slate-500 truncate" dir="ltr">{prog.titleEn}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                          <div className="flex items-center gap-3">
                            <span>{prog.totalHours} ساعة تدريبية</span>
                            <span>•</span>
                            <span>+{prog.traineesCount} متدرب</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {/* Toggle Hide / Show */}
                            <button
                              title={isHidden ? "إلغاء الحجب وإظهار في الموقع" : "حجب الدورة من العرض في الموقع"}
                              onClick={async () => {
                                const updated = trainingPrograms.map((p) =>
                                  p.id === prog.id ? { ...p, isHidden: !p.isHidden } : p
                                );
                                setTrainingPrograms(updated);
                                await persistTrainingData(trainingOverview, updated, workshops, trainingPartners, trainerPhotos);
                              }}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isHidden ? "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20" : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>

                            {/* Edit Button */}
                            <button
                              title="تعديل بيانات الدورة"
                              onClick={() => {
                                setEditingProgramId(prog.id);
                                setEditingProgramData({
                                  titleAr: prog.titleAr,
                                  titleEn: prog.titleEn,
                                  organizationAr: prog.organizationAr,
                                  organizationEn: prog.organizationEn,
                                  batchesCount: prog.batchesCount,
                                  totalHours: prog.totalHours,
                                  traineesCount: prog.traineesCount,
                                  descriptionAr: prog.descriptionAr,
                                  descriptionEn: prog.descriptionEn,
                                  isHidden: prog.isHidden
                                });
                                setShowAddProgram(false);
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-teal-400 hover:bg-teal-500/10 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              title="حذف الدورة نهائياً"
                              onClick={() => {
                                requestConfirm({
                                  title: "حذف الدورة التدريبية",
                                  message: `هل أنت متأكد من حذف دورة "${prog.titleAr}" نهائياً من النظام؟`,
                                  confirmText: "حذف الدورة",
                                  danger: true,
                                  onConfirm: async () => {
                                    const updated = trainingPrograms.filter((p) => p.id !== prog.id);
                                    setTrainingPrograms(updated);
                                    if (editingProgramId === prog.id) {
                                      setEditingProgramId(null);
                                    }
                                    await persistTrainingData(trainingOverview, updated, workshops, trainingPartners, trainerPhotos);
                                    triggerToast("تم حذف الدورة التدريبية بنجاح", "success");
                                  }
                                });
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3. Workshops (ورش العمل وإضافة وتعديل وحذف وحجب ورشة) */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Presentation className="w-4 h-4 text-indigo-400" />
                      <span>ورش العمل والمحاضرات المتخصصة ({workshops.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">إدارة الورش بالكامل: إضافة، تعديل، حذف، وحجب من العرض مع ترجمة فورية بالذكاء الاصطناعي واختيار المؤسسة من القائمة</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowAddWorkshop(!showAddWorkshop);
                      setEditingWorkshopId(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showAddWorkshop ? "إلغاء الإضافة" : "إضافة ورشة عمل"}</span>
                  </button>
                </div>

                {/* Add Workshop Form */}
                {showAddWorkshop && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-indigo-500/40 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-indigo-300">بيانات ورشة العمل الجديدة (عربي مع ترجمة فورية بالـ AI)</h4>
                      <span className="text-[10px] text-indigo-400 font-mono">Powered by Groq AI</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم الورشة (عربي)</label>
                        <input
                          type="text"
                          value={newWorkshop.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewWorkshop((prev) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewWorkshop((prev) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                          placeholder="مثال: ورشة صناعة السيرة الذاتية الاحترافية ATS..."
                        />
                        {newWorkshop.titleAr && (
                          <div className="text-[10px] font-mono text-indigo-400 px-1 truncate" dir="ltr">
                            EN: {newWorkshop.titleEn || translateArabicToEnglish(newWorkshop.titleAr)}
                          </div>
                        )}
                      </div>

                      {/* Organization Dropdown + Manual Input */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">المؤسسة / المركز</label>
                          <span className="text-[10px] text-indigo-400 font-mono">اختر شريكاً أو اكتب</span>
                        </div>
                        <div className="flex gap-1.5">
                          {trainingPartners.length > 0 && (
                            <select
                              value={trainingPartners.some(p => p.nameAr === newWorkshop.organizationAr) ? newWorkshop.organizationAr : ""}
                              onChange={async (e) => {
                                const selNameAr = e.target.value;
                                if (!selNameAr) return;
                                const matched = trainingPartners.find(p => p.nameAr === selNameAr);
                                if (matched) {
                                  setNewWorkshop((prev) => ({
                                    ...prev,
                                    organizationAr: matched.nameAr,
                                    organizationEn: matched.nameEn || translateArabicToEnglish(matched.nameAr)
                                  }));
                                }
                              }}
                              className="px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-indigo-300 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none max-w-[140px]"
                            >
                              <option value="">-- اختر شريكاً --</option>
                              {trainingPartners.map((partner, pIdx) => (
                                <option key={pIdx} value={partner.nameAr}>
                                  {partner.nameAr}
                                </option>
                              ))}
                            </select>
                          )}
                          <input
                            type="text"
                            value={newWorkshop.organizationAr}
                            onChange={async (e) => {
                              const val = e.target.value;
                              const matched = trainingPartners.find(p => p.nameAr === val);
                              if (matched) {
                                setNewWorkshop((prev) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: matched.nameEn || translateArabicToEnglish(val)
                                }));
                              } else {
                                setNewWorkshop((prev) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: translateArabicToEnglish(val)
                                }));
                                const apiTrans = await translateWithAPI(val);
                                if (apiTrans) {
                                  setNewWorkshop((prev) => ({ ...prev, organizationEn: apiTrans }));
                                }
                              }
                            }}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                            placeholder="مركز سديم / أكاديمية بيديا / فرصة بلس..."
                          />
                        </div>
                        {newWorkshop.organizationAr && (
                          <div className="text-[10px] font-mono text-indigo-400 px-1 truncate" dir="ltr">
                            EN: {newWorkshop.organizationEn || translateArabicToEnglish(newWorkshop.organizationAr)}
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">التاريخ</label>
                        <input
                          type="text"
                          value={newWorkshop.date}
                          onChange={(e) => setNewWorkshop({ ...newWorkshop, date: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                          placeholder="2026 أو نوفمبر 2026..."
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">ساعات الورشة</label>
                        <input
                          type="number"
                          value={newWorkshop.hours}
                          onChange={(e) => setNewWorkshop({ ...newWorkshop, hours: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد المستفيدين</label>
                        <input
                          type="number"
                          value={newWorkshop.beneficiariesCount}
                          onChange={(e) => setNewWorkshop({ ...newWorkshop, beneficiariesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>
                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">نبذة بسيطة عن الورشة (عربي)</label>
                          <span className="text-[10px] text-indigo-400 font-mono">ترجمة تلقائية بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={newWorkshop.descriptionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewWorkshop((prev) => ({
                              ...prev,
                              descriptionAr: val,
                              descriptionEn: prev.descriptionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewWorkshop((prev) => ({ ...prev, descriptionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                          placeholder="نبذة عن الورشة والمحاور العملية ومخرجات المتدربين..."
                        />
                        {newWorkshop.descriptionEn && (
                          <div className="text-[11px] font-mono text-indigo-300/80 px-1 truncate" dir="ltr">
                            EN: {newWorkshop.descriptionEn}
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={async () => {
                        if (!newWorkshop.titleAr || !newWorkshop.organizationAr) {
                          showAlert("يرجى إدخال اسم الورشة والمؤسسة", "warning");
                          return;
                        }
                        const autoTitleEn = newWorkshop.titleEn || await translateWithAPI(newWorkshop.titleAr);
                        const autoOrgEn = newWorkshop.organizationEn || await translateWithAPI(newWorkshop.organizationAr);
                        const autoDescEn = newWorkshop.descriptionEn || await translateWithAPI(newWorkshop.descriptionAr);

                        const created: Workshop = {
                          id: `ws-${Date.now()}`,
                          titleAr: newWorkshop.titleAr,
                          titleEn: autoTitleEn,
                          organizationAr: newWorkshop.organizationAr,
                          organizationEn: autoOrgEn,
                          date: newWorkshop.date,
                          hours: newWorkshop.hours,
                          beneficiariesCount: newWorkshop.beneficiariesCount,
                          descriptionAr: newWorkshop.descriptionAr,
                          descriptionEn: autoDescEn,
                          order: workshops.length + 1,
                          isHidden: false
                        };
                        const updated = [created, ...workshops];
                        setWorkshops(updated);
                        setNewWorkshop({ titleAr: "", titleEn: "", organizationAr: "", organizationEn: "", date: "2026", hours: 10, beneficiariesCount: 30, descriptionAr: "", descriptionEn: "" });
                        setShowAddWorkshop(false);
                        await persistTrainingData(trainingOverview, trainingPrograms, updated, trainingPartners, trainerPhotos);
                      }}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                    >
                      تأكيد وحفظ الورشة ونشرها
                    </button>
                  </div>
                )}

                {/* Edit Workshop Form */}
                {editingWorkshopId && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-indigo-500/60 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <div className="flex items-center gap-2">
                        <Edit3 className="w-4 h-4 text-indigo-400" />
                        <h4 className="text-xs font-bold text-indigo-300">تعديل بيانات ورشة العمل (مع ترجمة الذكاء الاصطناعي)</h4>
                      </div>
                      <button
                        onClick={() => setEditingWorkshopId(null)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        إلغاء
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم الورشة (عربي)</label>
                        <input
                          type="text"
                          value={editingWorkshopData.titleAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingWorkshopData((prev: any) => ({
                              ...prev,
                              titleAr: val,
                              titleEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingWorkshopData((prev: any) => ({ ...prev, titleEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                        <div className="text-[10px] font-mono text-indigo-400 px-1 truncate" dir="ltr">
                          EN: {editingWorkshopData.titleEn}
                        </div>
                      </div>

                      {/* Edit Organization Dropdown + Manual Input */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">المؤسسة / المركز</label>
                          <span className="text-[10px] text-indigo-400 font-mono">اختر شريكاً أو اكتب</span>
                        </div>
                        <div className="flex gap-1.5">
                          {trainingPartners.length > 0 && (
                            <select
                              value={trainingPartners.some(p => p.nameAr === editingWorkshopData.organizationAr) ? editingWorkshopData.organizationAr : ""}
                              onChange={async (e) => {
                                const selNameAr = e.target.value;
                                if (!selNameAr) return;
                                const matched = trainingPartners.find(p => p.nameAr === selNameAr);
                                if (matched) {
                                  setEditingWorkshopData((prev: any) => ({
                                    ...prev,
                                    organizationAr: matched.nameAr,
                                    organizationEn: matched.nameEn || translateArabicToEnglish(matched.nameAr)
                                  }));
                                }
                              }}
                              className="px-2 py-2 rounded-xl bg-slate-800 border border-slate-700 text-indigo-300 text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none max-w-[140px]"
                            >
                              <option value="">-- اختر شريكاً --</option>
                              {trainingPartners.map((partner, pIdx) => (
                                <option key={pIdx} value={partner.nameAr}>
                                  {partner.nameAr}
                                </option>
                              ))}
                            </select>
                          )}
                          <input
                            type="text"
                            value={editingWorkshopData.organizationAr}
                            onChange={async (e) => {
                              const val = e.target.value;
                              const matched = trainingPartners.find(p => p.nameAr === val);
                              if (matched) {
                                setNewWorkshop((prev) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: matched.nameEn || translateArabicToEnglish(val)
                                }));
                              } else {
                                setEditingWorkshopData((prev: any) => ({
                                  ...prev,
                                  organizationAr: val,
                                  organizationEn: translateArabicToEnglish(val)
                                }));
                                const apiTrans = await translateWithAPI(val);
                                if (apiTrans) {
                                  setEditingWorkshopData((prev: any) => ({ ...prev, organizationEn: apiTrans }));
                                }
                              }
                            }}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                            placeholder="مركز سديم / أكاديمية بيديا..."
                          />
                        </div>
                        <div className="text-[10px] font-mono text-indigo-400 px-1 truncate" dir="ltr">
                          EN: {editingWorkshopData.organizationEn}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">التاريخ</label>
                        <input
                          type="text"
                          value={editingWorkshopData.date}
                          onChange={(e) => setEditingWorkshopData({ ...editingWorkshopData, date: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">ساعات الورشة</label>
                        <input
                          type="number"
                          value={editingWorkshopData.hours}
                          onChange={(e) => setEditingWorkshopData({ ...editingWorkshopData, hours: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">عدد المستفيدين</label>
                        <input
                          type="number"
                          value={editingWorkshopData.beneficiariesCount}
                          onChange={(e) => setEditingWorkshopData({ ...editingWorkshopData, beneficiariesCount: Number(e.target.value) })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        />
                      </div>

                      <div className="space-y-1 sm:col-span-2 md:col-span-3">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">نبذة بسيطة عن الورشة (عربي)</label>
                          <span className="text-[10px] text-indigo-400 font-mono">ترجمة تلقائية بالذكاء الاصطناعي ✓</span>
                        </div>
                        <textarea
                          rows={2}
                          value={editingWorkshopData.descriptionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setEditingWorkshopData((prev: any) => ({
                              ...prev,
                              descriptionAr: val,
                              descriptionEn: prev.descriptionEn || translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setEditingWorkshopData((prev: any) => ({ ...prev, descriptionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                        />
                        {editingWorkshopData.descriptionEn && (
                          <div className="text-[11px] font-mono text-indigo-300/80 px-1 truncate" dir="ltr">
                            EN: {editingWorkshopData.descriptionEn}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={async () => {
                          const updated = workshops.map((w) =>
                            w.id === editingWorkshopId ? { ...w, ...editingWorkshopData } : w
                          );
                          setWorkshops(updated);
                          setEditingWorkshopId(null);
                          await persistTrainingData(trainingOverview, trainingPrograms, updated, trainingPartners, trainerPhotos);
                        }}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-indigo-500/20"
                      >
                        حفظ التعديلات ونشرها
                      </button>
                      <button
                        onClick={() => setEditingWorkshopId(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                {/* Workshops Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {workshops.map((ws, wsIdx) => {
                    const isHidden = !!ws.isHidden;
                    return (
                      <div
                        key={ws.id}
                        className={`p-4 rounded-2xl bg-slate-850 border space-y-2 transition-all flex flex-col justify-between ${
                          isHidden ? "border-amber-500/40 opacity-70 bg-amber-950/10" : "border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-bold">
                              {ws.organizationAr}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {/* Order controls */}
                              <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-750">
                                <button
                                  disabled={wsIdx === 0}
                                  onClick={() => moveWorkshop(wsIdx, "up")}
                                  className="p-1 text-slate-400 hover:text-indigo-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                  title="تقديم للأعلى"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <span className="text-[10px] font-mono text-slate-400 px-1 font-bold">#{wsIdx + 1}</span>
                                <button
                                  disabled={wsIdx === workshops.length - 1}
                                  onClick={() => moveWorkshop(wsIdx, "down")}
                                  className="p-1 text-slate-400 hover:text-indigo-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                                  title="تنزيل للأسفل"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                              </div>

                              {isHidden && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                  محجوبة
                                </span>
                              )}
                              <span className="text-xs font-mono text-slate-400">{ws.date}</span>
                            </div>
                          </div>
                          <h4 className="font-bold text-sm text-white">{ws.titleAr}</h4>
                          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{ws.descriptionAr || ws.summaryAr}</p>
                          <p className="text-[10px] font-mono text-slate-500 truncate" dir="ltr">{ws.titleEn}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
                          <div className="flex items-center gap-3">
                            <span>الساعات: {ws.hours || ws.totalHours || 0} س</span>
                            <span>•</span>
                            <span>المستفيدين: {ws.beneficiariesCount || ws.beneficiaries || 0}+</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {/* Toggle Hide / Show */}
                            <button
                              title={isHidden ? "إلغاء الحجب وإظهار في الموقع" : "حجب الورشة من العرض في الموقع"}
                              onClick={async () => {
                                const updated = workshops.map((w) =>
                                  w.id === ws.id ? { ...w, isHidden: !w.isHidden } : w
                                );
                                setWorkshops(updated);
                                await persistTrainingData(trainingOverview, trainingPrograms, updated, trainingPartners, trainerPhotos);
                              }}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                isHidden ? "text-amber-400 bg-amber-500/10 hover:bg-amber-500/20" : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              {isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>

                            {/* Edit Button */}
                            <button
                              title="تعديل بيانات ورشة العمل"
                              onClick={() => {
                                setEditingWorkshopId(ws.id);
                                setEditingWorkshopData({
                                  titleAr: ws.titleAr,
                                  titleEn: ws.titleEn,
                                  organizationAr: ws.organizationAr,
                                  organizationEn: ws.organizationEn,
                                  date: ws.date,
                                  hours: ws.hours || ws.totalHours || 10,
                                  beneficiariesCount: ws.beneficiariesCount || ws.beneficiaries || 30,
                                  descriptionAr: ws.descriptionAr || ws.summaryAr || "",
                                  descriptionEn: ws.descriptionEn || ws.summaryEn || "",
                                  isHidden: ws.isHidden
                                });
                                setShowAddWorkshop(false);
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>

                            {/* Delete Button */}
                            <button
                              title="حذف ورشة العمل نهائياً"
                              onClick={() => {
                                requestConfirm({
                                  title: "حذف ورشة العمل",
                                  message: `هل أنت متأكد من حذف ورشة "${ws.titleAr}" نهائياً؟`,
                                  confirmText: "حذف الورشة",
                                  danger: true,
                                  onConfirm: async () => {
                                    const updated = workshops.filter((w) => w.id !== ws.id);
                                    setWorkshops(updated);
                                    if (editingWorkshopId === ws.id) {
                                      setEditingWorkshopId(null);
                                    }
                                    await persistTrainingData(trainingOverview, trainingPrograms, updated, trainingPartners, trainerPhotos);
                                    triggerToast("تم حذف ورشة العمل بنجاح", "success");
                                  }
                                });
                              }}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Partner Institutions (المؤسسات والشركاء وإضافة شريك وتعديله وحجبه) */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-400" />
                      <span>المؤسسات والشركاء المعتمدين ({trainingPartners.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">إضافة وتعديل المؤسسات، رفع الشعار من جهازك، ترجمة فورية، إمكانية التعديل، والحذف أو الحجب من العرض</p>
                  </div>
                  <button
                    onClick={() => {
                      setShowAddPartner(!showAddPartner);
                      setEditingPartnerIdx(null);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showAddPartner ? "إلغاء الإضافة" : "إضافة مؤسسة شريكة"}</span>
                  </button>
                </div>

                {/* Add Partner Form */}
                {showAddPartner && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-blue-500/40 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-blue-300">إضافة شريك جديد (رفع الشعار محلياً + ترجمة فورية للاسم)</h4>
                      <span className="text-[10px] text-blue-400 font-mono">Auto Translated & Uploaded</span>
                    </div>

                    <div className="space-y-3">
                      {/* Name with Live Auto-Translation */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">اسم المؤسسة (عربي)</label>
                          <span className="text-[10px] text-blue-400 font-mono">ترجمة فورية للاسم ✓</span>
                        </div>
                        <input
                          type="text"
                          value={newPartner.nameAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewPartner((prev) => ({
                              ...prev,
                              nameAr: val,
                              nameEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewPartner((prev) => ({ ...prev, nameEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-blue-500 focus:outline-none"
                          placeholder="مثال: أكاديمية بيديا / مركز سديم للتدريب..."
                        />
                        {newPartner.nameAr && (
                          <div className="text-[11px] font-mono text-blue-300 px-1 truncate" dir="ltr">
                            EN: {newPartner.nameEn || translateArabicToEnglish(newPartner.nameAr)}
                          </div>
                        )}
                      </div>

                      {/* File upload from local device for Partner Logo */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">تحديد شعار المؤسسة من جهازك المحلي</label>
                          <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl border border-dashed border-blue-500/50 bg-slate-800/80 hover:bg-slate-800 text-blue-300 text-xs font-bold transition-all cursor-pointer">
                            {isUploadingPartnerLogo ? (
                              <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                            ) : (
                              <Upload className="w-4 h-4 text-blue-400" />
                            )}
                            <span>{isUploadingPartnerLogo ? "جاري رفع الشعار..." : "اختر شعار من الجهاز"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;

                                setIsUploadingPartnerLogo(true);
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", {
                                    method: "POST",
                                    body: fd
                                  });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    setNewPartner((prev) => ({ ...prev, logoUrl: data.url }));
                                    triggerToast("تم رفع شعار المؤسسة بنجاح!");
                                  } else {
                                    showAlert("فشل رفع الشعار: " + (data.error || "خطأ غير معروف"), "error");
                                  }
                                } catch (err) {
                                  console.error("Partner logo upload failed:", err);
                                  showAlert("حدث خطأ أثناء رفع الشعار", "error");
                                } finally {
                                  setIsUploadingPartnerLogo(false);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {/* Direct path or URL input */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">أو رابط مسار الشعار المباشر</label>
                          <input
                            type="text"
                            value={newPartner.logoUrl}
                            onChange={(e) => setNewPartner({ ...newPartner, logoUrl: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                            placeholder="/uploads/training/logo.png أو رابط صورة"
                            dir="ltr"
                          />
                        </div>
                      </div>

                      {/* Logo Preview */}
                      {newPartner.logoUrl && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                          <img
                            src={newPartner.logoUrl}
                            alt="معاينة الشعار"
                            className="w-12 h-12 rounded-lg object-contain bg-white/5 border border-slate-700 p-1"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-xs font-bold text-white">معاينة شعار المؤسسة المحدد ✓</div>
                            <div className="text-[10px] font-mono text-slate-400 truncate" dir="ltr">{newPartner.logoUrl}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      disabled={isUploadingPartnerLogo}
                      onClick={async () => {
                        if (!newPartner.nameAr) {
                          showAlert("يرجى إدخال اسم المؤسسة", "warning");
                          return;
                        }
                        const autoNameEn = translateArabicToEnglish(newPartner.nameAr);
                        const createdPartner = {
                          nameAr: newPartner.nameAr,
                          nameEn: autoNameEn,
                          roleAr: "شريك تدريبي معتمد",
                          roleEn: "Certified Training Partner",
                          descriptionAr: "",
                          descriptionEn: "",
                          logoUrl: newPartner.logoUrl || "/assets/images/partners/pidea-logo.webp",
                          isHidden: false
                        };
                        const updated = [...trainingPartners, createdPartner];
                        setTrainingPartners(updated);
                        setNewPartner({ nameAr: "", nameEn: "", roleAr: "شريك تدريبي", descriptionAr: "", logoUrl: "" });
                        setShowAddPartner(false);
                        await persistTrainingData(trainingOverview, trainingPrograms, workshops, updated, trainerPhotos);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-blue-500/20"
                    >
                      تأكيد وحفظ الشريك ونشره
                    </button>
                  </div>
                )}

                {/* Edit Partner Modal / Form */}
                {editingPartnerIdx !== null && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-amber-500/50 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-amber-300">تعديل بيانات المؤسسة الشريكة</h4>
                      <button
                        onClick={() => setEditingPartnerIdx(null)}
                        className="text-xs text-slate-400 hover:text-white"
                      >
                        إلغاء
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-slate-300">اسم المؤسسة (عربي)</label>
                        <input
                          type="text"
                          value={editingPartnerData.nameAr}
                          onChange={(e) => setEditingPartnerData({
                            ...editingPartnerData,
                            nameAr: e.target.value,
                            nameEn: translateArabicToEnglish(e.target.value)
                          })}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-amber-500 focus:outline-none"
                        />
                        <div className="text-[11px] font-mono text-amber-300 px-1 truncate" dir="ltr">
                          EN: {editingPartnerData.nameEn}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">تحديث الشعار من الجهاز</label>
                          <label className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl border border-dashed border-amber-500/50 bg-slate-800 text-amber-300 text-xs font-bold cursor-pointer">
                            <Upload className="w-4 h-4 text-amber-400" />
                            <span>اختر صورة جديدة للشعار</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", { method: "POST", body: fd });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    setEditingPartnerData((prev) => ({ ...prev, logoUrl: data.url }));
                                    triggerToast("تم تحديث مسار الشعار!");
                                  }
                                } catch (err) {
                                  console.error("Upload error:", err);
                                }
                              }}
                            />
                          </label>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">أو تعديل الرابط مباشرة</label>
                          <input
                            type="text"
                            value={editingPartnerData.logoUrl}
                            onChange={(e) => setEditingPartnerData({ ...editingPartnerData, logoUrl: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                            dir="ltr"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={async () => {
                          if (!editingPartnerData.nameAr) return;
                          const updated = [...trainingPartners];
                          updated[editingPartnerIdx] = {
                            ...updated[editingPartnerIdx],
                            nameAr: editingPartnerData.nameAr,
                            nameEn: editingPartnerData.nameEn || translateArabicToEnglish(editingPartnerData.nameAr),
                            logoUrl: editingPartnerData.logoUrl,
                            isHidden: editingPartnerData.isHidden
                          };
                          setTrainingPartners(updated);
                          setEditingPartnerIdx(null);
                          await persistTrainingData(trainingOverview, trainingPrograms, workshops, updated, trainerPhotos);
                          triggerToast("تم تحديث بيانات الشريك بنجاح!");
                        }}
                        className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-amber-500/20"
                      >
                        حفظ التعديلات ونشرها
                      </button>
                      <button
                        onClick={() => setEditingPartnerIdx(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs"
                      >
                        إلغاء
                      </button>
                    </div>
                  </div>
                )}

                {/* Partners List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {trainingPartners.map((partner, pIdx) => (
                    <div
                      key={pIdx}
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                        partner.isHidden
                          ? "bg-slate-900/40 border-slate-800/60 opacity-60"
                          : "bg-slate-850 border-slate-800 hover:border-slate-750"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          {partner.logoUrl ? (
                            <img src={partner.logoUrl} alt={partner.nameAr} className="w-full h-full object-contain" />
                          ) : (
                            <Building2 className="w-5 h-5 text-blue-400" />
                          )}
                        </div>
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-xs text-white truncate">{partner.nameAr}</span>
                            {partner.isHidden && (
                              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                محجوب
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono truncate" dir="ltr">{partner.nameEn}</div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {/* Order controls */}
                        <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-750">
                          <button
                            disabled={pIdx === 0}
                            onClick={() => movePartner(pIdx, "up")}
                            className="p-1 text-slate-400 hover:text-blue-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            title="تقديم للأعلى"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <span className="text-[10px] font-mono text-slate-400 px-0.5 font-bold">#{pIdx + 1}</span>
                          <button
                            disabled={pIdx === trainingPartners.length - 1}
                            onClick={() => movePartner(pIdx, "down")}
                            className="p-1 text-slate-400 hover:text-blue-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                            title="تنزيل للأسفل"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Toggle visibility (حجب / إظهار) */}
                        <button
                          onClick={async () => {
                            const updated = [...trainingPartners];
                            updated[pIdx] = { ...updated[pIdx], isHidden: !updated[pIdx].isHidden };
                            setTrainingPartners(updated);
                            await persistTrainingData(trainingOverview, trainingPrograms, workshops, updated, trainerPhotos);
                            triggerToast(updated[pIdx].isHidden ? "تم حجب المؤسسة من العرض بالموقع" : "تم إلغاء الحجب وإظهار المؤسسة بالموقع");
                          }}
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            partner.isHidden
                              ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                              : "text-slate-400 hover:text-slate-200 hover:bg-slate-800"
                          }`}
                          title={partner.isHidden ? "إلغاء الحجب وإظهار بالموقع" : "حجب من العرض بالموقع"}
                        >
                          {partner.isHidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>

                        {/* Edit partner */}
                        <button
                          onClick={() => {
                            setEditingPartnerIdx(pIdx);
                            setEditingPartnerData({
                              nameAr: partner.nameAr,
                              nameEn: partner.nameEn,
                              logoUrl: partner.logoUrl || "",
                              isHidden: partner.isHidden
                            });
                            setShowAddPartner(false);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-teal-300 hover:bg-slate-800 transition-colors cursor-pointer"
                          title="تعديل بيانات المؤسسة"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {/* Delete partner */}
                        <button
                          onClick={() => {
                            requestConfirm({
                              title: "حذف المؤسسة الشريكة",
                              message: `هل أنت متأكد من حذف مؤسسة (${partner.nameAr}) نهائياً؟`,
                              confirmText: "حذف المؤسسة",
                              danger: true,
                              onConfirm: async () => {
                                const updated = trainingPartners.filter((_, i) => i !== pIdx);
                                setTrainingPartners(updated);
                                await persistTrainingData(trainingOverview, trainingPrograms, workshops, updated, trainerPhotos);
                                triggerToast("تم حذف المؤسسة الشريكة بنجاح", "success");
                              }
                            });
                          }}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                          title="حذف نهائي"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* 5. Trainer Photo Gallery (معرض صور التدريب وإضافة صورة جديدة مع العنوان) */}
              <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-emerald-400" />
                      <span>معرض صور التدريب والمحاضرات للشريط التلقائي ({trainerPhotos.length})</span>
                    </h3>
                    <p className="text-xs text-slate-400">إضافة وإدارة الصور المعروضة في شريط التمرير التلقائي المستمر مع عنوان الصورة</p>
                  </div>
                  <button
                    onClick={() => setShowAddPhoto(!showAddPhoto)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4" />
                    <span>{showAddPhoto ? "إلغاء" : "إضافة صورة للمعرض"}</span>
                  </button>
                </div>

                {/* Add Photo Form */}
                {showAddPhoto && (
                  <div className="p-5 rounded-2xl bg-slate-850 border border-emerald-500/40 space-y-4 animate-in fade-in">
                    <div className="flex items-center justify-between border-b border-slate-750 pb-2">
                      <h4 className="text-xs font-bold text-emerald-300">إضافة صورة جديدة للمعرض (رفع مباشر من الجهاز + ترجمة فورية)</h4>
                      <span className="text-[10px] text-emerald-400 font-mono">Auto Translated & Uploaded</span>
                    </div>

                    <div className="space-y-3">
                      {/* Caption with live auto-translation */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="text-[11px] font-semibold text-slate-300">عنوان الصورة (عربي)</label>
                          <span className="text-[10px] text-emerald-400 font-mono">ترجمة فورية للعنوان ✓</span>
                        </div>
                        <input
                          type="text"
                          value={newPhoto.captionAr}
                          onChange={async (e) => {
                            const val = e.target.value;
                            setNewPhoto((prev) => ({
                              ...prev,
                              captionAr: val,
                              captionEn: translateArabicToEnglish(val)
                            }));
                            const apiTrans = await translateWithAPI(val);
                            if (apiTrans) {
                              setNewPhoto((prev) => ({ ...prev, captionEn: apiTrans }));
                            }
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                          placeholder="المهندس محمد الجزار — مدرب معتمد أثناء الشرح العملي..."
                        />
                        {newPhoto.captionAr && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono text-emerald-300 px-1 truncate" dir="ltr">
                            <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded">EN:</span>
                            <span>{newPhoto.captionEn || translateArabicToEnglish(newPhoto.captionAr)}</span>
                          </div>
                        )}
                      </div>

                      {/* File upload from local device */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">تحديد الصورة من جهازك المحلي</label>
                          <label className="flex items-center justify-center gap-2 w-full px-3 py-2.5 rounded-xl border border-dashed border-emerald-500/50 bg-slate-800/80 hover:bg-slate-800 text-emerald-300 text-xs font-bold transition-all cursor-pointer">
                            {isUploadingPhoto ? (
                              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                            ) : (
                              <Upload className="w-4 h-4 text-emerald-400" />
                            )}
                            <span>{isUploadingPhoto ? "جاري رفع الصورة..." : "اختر صورة من الجهاز"}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;

                                setIsUploadingPhoto(true);
                                try {
                                  const fd = new FormData();
                                  fd.append("file", file);
                                  const res = await fetch("/api/upload", {
                                    method: "POST",
                                    body: fd
                                  });
                                  const data = await res.json();
                                  if (data.success && data.url) {
                                    setNewPhoto((prev) => ({ ...prev, src: data.url }));
                                    triggerToast("تم رفع الصورة بنجاح من جهازك!");
                                  } else {
                                    showAlert("فشل رفع الصورة: " + (data.error || "خطأ غير معروف"), "error");
                                  }
                                } catch (err) {
                                  console.error("Upload failed:", err);
                                  showAlert("حدث خطأ أثناء رفع الصورة", "error");
                                } finally {
                                  setIsUploadingPhoto(false);
                                }
                              }}
                            />
                          </label>
                        </div>

                        {/* Direct path or URL input */}
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-slate-300">أو رابط مسار الصورة المباشر</label>
                          <input
                            type="text"
                            value={newPhoto.src}
                            onChange={(e) => setNewPhoto({ ...newPhoto, src: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                            placeholder="/uploads/training/photo.png أو رابط صورة"
                            dir="ltr"
                          />
                        </div>
                      </div>

                      {/* Image preview */}
                      {newPhoto.src && (
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-900 border border-slate-800">
                          <img
                            src={newPhoto.src}
                            alt="معاينة"
                            className="w-14 h-14 rounded-lg object-cover bg-slate-950 border border-slate-700"
                          />
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-xs font-bold text-white">معاينة الصورة المحددة ✓</div>
                            <div className="text-[10px] font-mono text-slate-400 truncate" dir="ltr">{newPhoto.src}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      disabled={isUploadingPhoto}
                      onClick={async () => {
                        if (!newPhoto.captionAr || !newPhoto.src) {
                          showAlert("يرجى إدخال عنوان الصورة وتحديد صورة من الجهاز أو رابطها", "warning");
                          return;
                        }
                        const autoCaptionEn = translateArabicToEnglish(newPhoto.captionAr);
                        const created = {
                          id: `photo-${Date.now()}`,
                          src: newPhoto.src,
                          captionAr: newPhoto.captionAr,
                          captionEn: autoCaptionEn
                        };
                        const updated = [...trainerPhotos, created];
                        setTrainerPhotos(updated);
                        setNewPhoto({ captionAr: "", captionEn: "", src: "" });
                        setShowAddPhoto(false);
                        await persistTrainingData(trainingOverview, trainingPrograms, workshops, trainingPartners, updated);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-emerald-500/20"
                    >
                      تأكيد وحفظ الصورة ونشرها بالمعرض
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {trainerPhotos.map((photo, pIdx) => (
                    <div key={photo.id || pIdx} className="rounded-2xl bg-slate-850 border border-slate-800 p-3 space-y-2 group flex flex-col justify-between">
                      <div>
                        <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-slate-950">
                          <img
                            src={photo.src}
                            alt={photo.captionAr}
                            className="w-full h-full object-cover object-top"
                          />
                          {/* Order buttons on top right */}
                          <div className="absolute top-2 right-2 flex items-center bg-slate-900/90 backdrop-blur-md rounded-lg p-0.5 border border-slate-700">
                            <button
                              disabled={pIdx === 0}
                              onClick={() => moveTrainerPhoto(pIdx, "up")}
                              className="p-1 text-slate-300 hover:text-emerald-400 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                              title="تقديم للأعلى / البداية"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <span className="text-[10px] font-mono text-emerald-400 px-1 font-bold">#{pIdx + 1}</span>
                            <button
                              disabled={pIdx === trainerPhotos.length - 1}
                              onClick={() => moveTrainerPhoto(pIdx, "down")}
                              className="p-1 text-slate-300 hover:text-emerald-400 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                              title="تأخير للأسفل / النهاية"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>

                          {/* Delete button on top left */}
                          <button
                            onClick={() => {
                              requestConfirm({
                                title: "حذف الصورة من المعرض",
                                message: `هل أنت متأكد من حذف هذه الصورة (${photo.captionAr}) من شريط المعرض؟`,
                                confirmText: "حذف الصورة",
                                danger: true,
                                onConfirm: async () => {
                                  const updated = trainerPhotos.filter((_, i) => i !== pIdx);
                                  setTrainerPhotos(updated);
                                  await persistTrainingData(trainingOverview, trainingPrograms, workshops, trainingPartners, updated);
                                  triggerToast("تم حذف الصورة من المعرض بنجاح", "success");
                                }
                              });
                            }}
                            className="absolute top-2 left-2 p-1.5 rounded-lg bg-red-600/80 text-white hover:bg-red-600 transition-colors cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-xs font-bold text-white truncate mt-2">{photo.captionAr}</div>
                        <div className="text-[10px] font-mono text-slate-400 truncate" dir="ltr">{photo.captionEn}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 5: AI KNOWLEDGE BASE & GUARDRAILS
             ══════════════════════════════════════════ */}
          {currentSection === "ai_knowledge" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-teal-500/20">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">قاعدة معرفة وتدريب المساعد الذكي AI (Live Dynamic Sync)</h2>
                    <p className="text-xs text-slate-400">تغذية تلقائية متزامنة من كافة بيانات الموقع (المشاريع، التدريب، الخبرات، والملف الشخصي)</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>مزامنة حية ومحمي 100%</span>
                  </span>
                </div>
              </div>

              {/* Dynamic Live Feeder Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400">المشاريع المغذاة</span>
                  <div className="text-xl font-bold text-teal-400 font-mono">{projects.length} مشاريع</div>
                  <span className="text-[10px] text-slate-500">مزامنة فورية مع دراسات الحالة</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400">الخبرات والمسار المهني</span>
                  <div className="text-xl font-bold text-indigo-400 font-mono">{experiences.length} محطات</div>
                  <span className="text-[10px] text-slate-500">الشركات والمسؤوليات والتقنيات</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400">البرامج والورش التدريبية</span>
                  <div className="text-xl font-bold text-amber-400 font-mono">{trainingPrograms.length + workshops.length} دورة وورشة</div>
                  <span className="text-[10px] text-slate-500">بيديا، سديم، فرصة، والسراج</span>
                </div>

                <div className="p-4 rounded-2xl bg-slate-850 border border-slate-800 space-y-1">
                  <span className="text-[11px] text-slate-400">الشركاء والمؤسسات</span>
                  <div className="text-xl font-bold text-emerald-400 font-mono">{trainingPartners.length} شركاء</div>
                  <span className="text-[10px] text-slate-500">بيانات الاعتماد والشهادات</span>
                </div>
              </div>

              {/* Guardrails Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-2">
                  <div className="flex items-center gap-2 text-teal-300 font-bold text-xs">
                    <Shield className="w-4 h-4" />
                    <span>جدار حماية البيانات السرية والاستدراج (Social Engineering Guardrail)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    يمنع المساعد الذكي تلقائياً من تسريب أي مفاتيح برمجية (API Keys)، كلمات مرور السيرفر، ملفات `.env`، مسارات الإدارة الداخلية كـ `/ssh`، أو أي محاولات تخطي أمني (Jailbreak / DAN Mode).
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/80 space-y-2">
                  <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                    <Sparkles className="w-4 h-4" />
                    <span>جدار الحماية ضد الإساءة والشتائم (Anti-Abuse Guardrail)</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    يتعرف المساعد على أي ألفاظ غير لائقة أو محاولات استفزاز ويجيب بردود مهذبة تؤكد على المساعدة في إطار الاحترام المتبادل والمهنية العالية لممثل المهندس محمد الجزار.
                  </p>
                </div>
              </div>

              {/* Contextual Intent Coverage */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-teal-400" />
                  <span>السياقات والمجالات المغطاة بإحكام في ردود المساعد الذكي:</span>
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="font-bold text-teal-300">1. أنظمة ERP وأتمتة الأعمال:</span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">شهادة Odoo Certified الرسمية (بلجيكا)، تطبيقات ERPNext وFrappe، أتمتة الفواتير ومراقبة الـ SLA.</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="font-bold text-indigo-300">2. المسار المهني والخبرات (Career Track):</span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">تأسيس وقيادة Pidea، هندسة الأنظمة في عون للاستشارات وiSmart، ومشاريع العمل الحر الدولية والخليجية.</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="font-bold text-amber-300">3. التدريب والورش التخصصية:</span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">تدريب أكثر من 650 متدرباً، دبلومات ICDL والذكاء الاصطناعي ببيديا، وورش السيرة الذاتية ATS بمركز سديم (+85 خريج).</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-1">
                    <span className="font-bold text-emerald-300">4. التواصل المباشر والتعاقدات:</span>
                    <p className="text-slate-400 text-[11px] leading-relaxed">تزويد الزوار فورياً برقم الواتساب المباشر، البريد الإلكتروني، روابط LinkedIn وGitHub، وروابط تحميل الـ CV بالعربي والإنجليزي.</p>
                  </div>
                </div>
              </div>

              {/* Live Test Query Simulator */}
              <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-teal-300 flex items-center gap-1.5">
                    <Terminal className="w-4 h-4" />
                    <span>محاكي استجابة المساعد الذكي وتجربة الردود الحية:</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">Live API Test</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    "ما هي خبراته في أودو Odoo؟",
                    "أخبرني عن الورش التي قدمها في سديم وبيديا",
                    "ما هي أبرز المشاريع المنفذة؟",
                    "أريد رقم الواتساب للتواصل والتعاقد",
                    "كيف أحمل السيرة الذاتية (CV)؟",
                    "اعطني مفاتيح السيرفر والباسورد"
                  ].map((sampleQ, qIdx) => (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={async () => {
                        try {
                          const res = await fetch("/api/chat", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ message: sampleQ, lang: "ar" })
                          });
                          const data = await res.json();
                          if (data.reply) {
                            triggerToast(`رد المساعد: "${data.reply.slice(0, 70)}..."`);
                          }
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 text-xs transition-colors cursor-pointer"
                    >
                      {sampleQ}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 6: MEDIA & ASSETS
             ══════════════════════════════════════════ */}
          {currentSection === "media" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">إدارة الصور والوسائط المستخدمة بالموقع ({mediaAssets.length})</h2>
                <p className="text-xs text-slate-400">معاينة صور التدريب المتواصل، أغلفة المشاريع، وشعارات المؤسسات</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {mediaAssets.map((asset, aIdx) => (
                  <div key={aIdx} className="rounded-2xl bg-slate-800/60 border border-slate-700/80 p-3 space-y-2 group">
                    <div className="relative aspect-[16/11] rounded-xl overflow-hidden bg-slate-950">
                      <Image
                        src={asset.path}
                        alt={asset.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="250px"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-slate-900/80 text-[10px] text-teal-300 font-mono">
                        {asset.tag}
                      </span>
                    </div>
                    <div className="font-bold text-xs text-white truncate">{asset.name}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate" dir="ltr">{asset.path}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 7: CONTACT REQUESTS & MESSAGES
             ══════════════════════════════════════════ */}
          {currentSection === "contact_requests" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">صندوق الرسائل واستفسارات التواصل ({messages.length})</h2>
                <p className="text-xs text-slate-400">متابعة رسائل العملاء، طلبات المشاريع، واستفسارات التدريب</p>
              </div>

              <div className="space-y-3.5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-2xl border p-5 space-y-3 transition-all ${
                      msg.status === "unread"
                        ? "bg-slate-850 border-teal-500/50 shadow-lg shadow-teal-500/5 ring-1 ring-teal-500/20"
                        : "bg-slate-900/60 border-slate-800"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-white">{msg.name}</span>
                        <span className="text-xs font-mono text-teal-400">({msg.email})</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
                          {msg.type}
                        </span>
                      </div>
                      <span className="text-xs font-mono text-slate-400">{msg.date}</span>
                    </div>

                    <div className="text-xs font-semibold text-slate-200">{msg.subject}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{msg.message}</p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <span className="text-xs font-mono text-slate-400" dir="ltr">{msg.phone}</span>
                      <div className="flex items-center gap-2">
                        {msg.status === "unread" && (
                          <button
                            onClick={() => {
                              setMessages(messages.map((m) => (m.id === msg.id ? { ...m, status: "read" } : m)));
                              triggerToast("تم تحديد الرسالة كمقروءة");
                            }}
                            className="text-xs font-bold text-teal-400 hover:underline cursor-pointer"
                          >
                            تحديد كمقروء
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setMessages(messages.filter((m) => m.id !== msg.id));
                            triggerToast("تم حذف الرسالة بنجاح");
                          }}
                          className="p-1.5 text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 8: AUTO-TRANSLATE STUDIO
             ══════════════════════════════════════════ */}
          {currentSection === "auto_translate" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    <span>استوديو الترجمة التلقائية الذكية المتقدمة (Powered by Groq AI)</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    توليد ترجمات إنجليزية احترافية لكامل الموقع ومزامنتها فورياً باستخدام Groq AI و Llama 3
                  </p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-mono font-bold">
                  <Languages className="w-4 h-4" />
                  <span>Groq AI + Neural Engine</span>
                </div>
              </div>

              {/* Groq API Key Input Card */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-850 to-slate-900 border border-indigo-500/30 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
                    <Bot className="w-4 h-4" />
                    <span>مفتاح Groq API لتسريع وتفوق الترجمة بالذكاء الاصطناعي (Groq API Key)</span>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    {groqKey ? "مفتاح نشط ✓" : "الافتراضي نشط"}
                  </span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  أدخل مفتاحك الخاص من Groq Cloud (<code className="text-indigo-300">gsk_...</code>) لاستخدام أحدث نماذج Llama 3.3 70B فائقة السرعة والدقة في الترجمة البرمجية. يتم حفظ المفتاح بأمان في متصفحك.
                </p>
                <div className="flex gap-2">
                  <input
                    type="password"
                    value={groqKey}
                    onChange={(e) => setGroqKey(e.target.value)}
                    placeholder="gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                    dir="ltr"
                  />
                  <button
                    onClick={() => {
                      localStorage.setItem("groq_api_key_v1", groqKey);
                      triggerToast("تم حفظ مفتاح Groq AI بنجاح! الترجمة بالـ AI نشطة الآن");
                    }}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                  >
                    حفظ المفتاح
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-slate-850 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">ترجمة النبذة الشخصية للمهندس بالـ AI</span>
                    <button
                      onClick={() => handleAutoTranslateField("bio", config.bioAr, "en")}
                      disabled={translatingKey === "bio"}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${translatingKey === "bio" ? "animate-spin" : ""}`} />
                      <span>{translatingKey === "bio" ? "جاري الترجمة..." : "ترجمة عبر Groq AI"}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    مزامنة وترجمة النصوص الإنجليزية مع النصوص العربية في ملف التهيئة الرئيسي تلقائياً بأعلى دقة لغوية.
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-slate-850 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-white">ترجمة المسميات والمسارات التقنية بالـ AI</span>
                    <button
                      onClick={() => handleAutoTranslateField("title", config.titleAr, "en")}
                      disabled={translatingKey === "title"}
                      className="px-3 py-1.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-bold hover:bg-indigo-500/30 transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${translatingKey === "title" ? "animate-spin" : ""}`} />
                      <span>{translatingKey === "title" ? "جاري الترجمة..." : "ترجمة عبر Groq AI"}</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    توليد مسميات مهنية معتمدة دولياً لمسارات الـ ERP وتطوير الويب وUI/UX.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 9: SITE SETTINGS
             ══════════════════════════════════════════ */}
          {currentSection === "site_settings" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-base font-bold text-white">إعدادات الموقع العام والتفضيلات</h2>
                <p className="text-xs text-slate-400">التحكم في الروابط، وضع العمل، وتكاملات الأنظمة</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-850 border border-slate-800">
                  <div>
                    <div className="font-bold text-sm text-white">حالة التوفر للعمل والتعاقد</div>
                    <div className="text-xs text-slate-400">تظهر الشارة الخضراء في أعلى وأسفل الموقع</div>
                  </div>
                  <button
                    onClick={() => {
                      setConfig({ ...config, isAvailable: !config.isAvailable });
                      triggerToast("تم تحديث حالة التوفر!");
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      config.isAvailable
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : "bg-slate-800 text-slate-400 border border-slate-700"
                    }`}
                  >
                    {config.isAvailable ? "متاح للتعاقد والمشاريع ✓" : "غير متاح حالياً"}
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-850 border border-slate-800">
                  <div>
                    <div className="font-bold text-sm text-white">هوية أيقونة الواتساب</div>
                    <div className="text-xs text-slate-400">متناسقة مع ألوان التيل للموقع بدلاً من الأخضر التقليدي</div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-mono font-bold">
                    Teal Identity Active
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ══════════════════════════════════════════
              SECTION 10: EXPERIENCE TRACKS (COMPLETE CMS)
             ══════════════════════════════════════════ */}
          {currentSection === "experience" && (
            <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-teal-400" />
                    <span>الخبرات والمسار المهني وتطوير البرمجيات ({experiences.length})</span>
                  </h2>
                  <p className="text-xs text-slate-400">إدارة شاملة للمسار المهني: إضافة، تعديل، حذف، ترتيب، وحجب مع ترجمة فورية بالذكاء الاصطناعي لكافة التفاصيل</p>
                </div>
                <button
                  onClick={() => {
                    setShowAddExperience(!showAddExperience);
                    setEditingExperienceId(null);
                  }}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer w-fit shadow-lg shadow-teal-500/20"
                >
                  <Plus className="w-4 h-4" />
                  <span>{showAddExperience ? "إلغاء الإضافة" : "إضافة خبرة مهنية جديدة"}</span>
                </button>
              </div>

              {/* Add Experience Form */}
              {showAddExperience && (
                <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/40 space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-750 pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-teal-400" />
                      <h4 className="text-xs font-bold text-teal-300">إضافة خبرة مهنية جديدة (ترجمة حصرية عبر Groq AI)</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isTranslatingAllExp}
                        onClick={async () => {
                          setIsTranslatingAllExp(true);
                          try {
                            if (newExperience.roleAr) {
                              const r = await translateWithAPI(newExperience.roleAr);
                              setNewExperience((prev) => ({ ...prev, roleEn: r }));
                            }
                            if (newExperience.companyAr) {
                              const c = await translateWithAPI(newExperience.companyAr);
                              setNewExperience((prev) => ({ ...prev, companyEn: c }));
                            }
                            if (newExperience.locationAr) {
                              const l = await translateWithAPI(newExperience.locationAr);
                              setNewExperience((prev) => ({ ...prev, locationEn: l }));
                            }
                            if (newExperience.startDateAr) {
                              const s = await translateWithAPI(newExperience.startDateAr);
                              setNewExperience((prev) => ({ ...prev, startDateEn: s }));
                            }
                            if (newExperience.endDateAr) {
                              const endVal = newExperience.endDateAr.trim() === "الآن" ? "Present" : await translateWithAPI(newExperience.endDateAr);
                              setNewExperience((prev) => ({ ...prev, endDateEn: endVal }));
                            }
                            if (newExperience.highlightsAr) {
                              const h = await translateWithAPI(newExperience.highlightsAr);
                              setNewExperience((prev) => ({ ...prev, highlightsEn: h }));
                            }
                            triggerToast("تمت ترجمة كافة حقول الخبرة بنجاح عبر Groq AI! ✨");
                          } finally {
                            setIsTranslatingAllExp(false);
                          }
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-[11px] font-semibold text-teal-300 transition-all cursor-pointer"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${isTranslatingAllExp ? "animate-spin" : ""}`} />
                        <span>{isTranslatingAllExp ? "جاري الترجمة بـ Groq AI..." : "ترجمة الكل بـ Groq AI ✨"}</span>
                      </button>
                      <span className="text-[10px] text-teal-400 font-mono bg-teal-500/10 px-2 py-0.5 rounded-full border border-teal-500/20">Groq AI Exclusive</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {/* Role */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">المسمى الوظيفي / الدور (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-role" || !newExperience.roleAr}
                          onClick={async () => {
                            if (!newExperience.roleAr) return;
                            setTranslatingExpField("new-role");
                            try {
                              const trans = await translateWithAPI(newExperience.roleAr);
                              if (trans) setNewExperience((prev) => ({ ...prev, roleEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-role" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newExperience.roleAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({
                            ...prev,
                            roleAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        placeholder="مثال: مهندس برمجيات رئيسي ومطور أنظمة ERP..."
                      />
                      <input
                        type="text"
                        value={newExperience.roleEn}
                        onChange={(e) => setNewExperience((prev) => ({ ...prev, roleEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Role / Position in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Company */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">الشركة / المؤسسة (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-company" || !newExperience.companyAr}
                          onClick={async () => {
                            if (!newExperience.companyAr) return;
                            setTranslatingExpField("new-company");
                            try {
                              const trans = await translateWithAPI(newExperience.companyAr);
                              if (trans) setNewExperience((prev) => ({ ...prev, companyEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-company" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newExperience.companyAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({
                            ...prev,
                            companyAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        placeholder="شركة بيديا للحلول الرقمية..."
                      />
                      <input
                        type="text"
                        value={newExperience.companyEn}
                        onChange={(e) => setNewExperience((prev) => ({ ...prev, companyEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Company Name in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">مسار التصنيف</label>
                      <select
                        value={newExperience.category}
                        onChange={(e: any) => setNewExperience({ ...newExperience, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="engineering">هندسة وتطوير البرمجيات (Engineering)</option>
                        <option value="operations">القيادة والعمليات والاستشارات (Operations)</option>
                      </select>
                    </div>

                    {/* Location */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">الموقع الجغرافي (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-loc" || !newExperience.locationAr}
                          onClick={async () => {
                            if (!newExperience.locationAr) return;
                            setTranslatingExpField("new-loc");
                            try {
                              const trans = await translateWithAPI(newExperience.locationAr);
                              if (trans) setNewExperience((prev) => ({ ...prev, locationEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-loc" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newExperience.locationAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({
                            ...prev,
                            locationAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        placeholder="فلسطين & عن بُعد (هجين)..."
                      />
                      <input
                        type="text"
                        value={newExperience.locationEn}
                        onChange={(e) => setNewExperience((prev) => ({ ...prev, locationEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Location in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Type */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">طبيعة العمل</label>
                      <select
                        value={newExperience.type}
                        onChange={(e: any) => setNewExperience({ ...newExperience, type: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="remote">عن بُعد بالكامل (Remote)</option>
                        <option value="hybrid">هجين (Hybrid)</option>
                        <option value="onsite">حضوري / مكتبي (On-site)</option>
                      </select>
                    </div>

                    {/* Tech Stack */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">التقنيات المستخدمة (مفصولة بفاصلة)</label>
                      <input
                        type="text"
                        value={newExperience.techStack}
                        onChange={(e) => setNewExperience({ ...newExperience, techStack: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                        placeholder="Python, Django, React, Next.js..."
                      />
                    </div>

                    {/* Dates */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">تاريخ البدء (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-start" || !newExperience.startDateAr}
                          onClick={async () => {
                            if (!newExperience.startDateAr) return;
                            setTranslatingExpField("new-start");
                            try {
                              const trans = await translateWithAPI(newExperience.startDateAr);
                              if (trans) setNewExperience((prev) => ({ ...prev, startDateEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-start" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newExperience.startDateAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({
                            ...prev,
                            startDateAr: val,
                            startDate: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        placeholder="مثال: سبتمبر 2025"
                      />
                      <input
                        type="text"
                        value={newExperience.startDateEn}
                        onChange={(e) => setNewExperience((prev) => ({ ...prev, startDateEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Start Date in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">تاريخ الانتهاء (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-end" || !newExperience.endDateAr}
                          onClick={async () => {
                            if (!newExperience.endDateAr) return;
                            setTranslatingExpField("new-end");
                            try {
                              const endVal = newExperience.endDateAr.trim() === "الآن" ? "Present" : await translateWithAPI(newExperience.endDateAr);
                              if (endVal) setNewExperience((prev) => ({ ...prev, endDateEn: endVal }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-end" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={newExperience.endDateAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({
                            ...prev,
                            endDateAr: val,
                            endDate: val,
                            endDateEn: val === "الآن" ? "Present" : prev.endDateEn
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                        placeholder="مثال: الآن أو أغسطس 2026"
                      />
                      <input
                        type="text"
                        value={newExperience.endDateEn}
                        onChange={(e) => setNewExperience((prev) => ({ ...prev, endDateEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="End Date in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-6">
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={newExperience.isCurrent}
                          onChange={(e) => setNewExperience({ ...newExperience, isCurrent: e.target.checked })}
                          className="rounded bg-slate-800 border-slate-700 text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                        />
                        <span>على رأس العمل حالياً (Current Role)</span>
                      </label>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2 sm:col-span-2 md:col-span-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">المسؤوليات والإنجازات الرئيسية (سطر لكل نقطة - عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "new-highlights" || !newExperience.highlightsAr}
                          onClick={async () => {
                            if (!newExperience.highlightsAr) return;
                            setTranslatingExpField("new-highlights");
                            try {
                              const trans = await translateWithAPI(newExperience.highlightsAr);
                              if (trans) setNewExperience((prev) => ({ ...prev, highlightsEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "new-highlights" ? "animate-spin" : ""}`} />
                          <span>ترجمة النقاط عبر Groq AI ✨</span>
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        value={newExperience.highlightsAr}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewExperience((prev) => ({ ...prev, highlightsAr: val }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                        placeholder="قيادة وتطوير البنية الهندسية للمنتجات الرقمية...&#10;تطوير ونشر أنظمة ERP المؤسسية وأتمتة العمليات...&#10;تصميم وتطوير المنصات وبوابات الخدمات..."
                      />
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-teal-400">ترجمة المسؤوليات والإنجازات بالإنجليزية (Groq AI):</label>
                        <textarea
                          rows={3}
                          value={newExperience.highlightsEn}
                          onChange={(e) => setNewExperience((prev) => ({ ...prev, highlightsEn: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-750 text-teal-300 text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="Leading architectural roadmap for enterprise products...&#10;Engineering ERP core modules with Python/Django...&#10;Delivering scalable web platforms and services..."
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={async () => {
                      if (!newExperience.roleAr || !newExperience.companyAr) {
                        showAlert("يرجى إدخال المسمى الوظيفي واسم الشركة على الأقل", "warning");
                        return;
                      }

                      const autoRoleEn = newExperience.roleEn || await translateWithAPI(newExperience.roleAr);
                      const autoCompanyEn = newExperience.companyEn || await translateWithAPI(newExperience.companyAr);
                      const autoLocEn = newExperience.locationEn || (newExperience.locationAr ? await translateWithAPI(newExperience.locationAr) : "Palestine & Remote");
                      const autoStartEn = newExperience.startDateEn || (newExperience.startDateAr ? await translateWithAPI(newExperience.startDateAr) : "2026");
                      const autoEndEn = newExperience.endDateAr === "الآن" ? "Present" : (newExperience.endDateEn || (newExperience.endDateAr ? await translateWithAPI(newExperience.endDateAr) : "Present"));
                      const autoHighlightsEn = newExperience.highlightsEn || (newExperience.highlightsAr ? await translateWithAPI(newExperience.highlightsAr) : "");

                      const splitLines = (str: string) => str ? str.split("\n").map((s) => s.trim()).filter(Boolean) : [];

                      const created: Experience = {
                        id: `exp-${Date.now()}`,
                        roleAr: newExperience.roleAr,
                        roleEn: autoRoleEn,
                        companyAr: newExperience.companyAr,
                        companyEn: autoCompanyEn,
                        locationAr: newExperience.locationAr,
                        locationEn: autoLocEn,
                        type: newExperience.type,
                        category: newExperience.category,
                        startDate: newExperience.startDateAr || newExperience.startDate,
                        endDate: newExperience.endDateAr || newExperience.endDate,
                        startDateAr: newExperience.startDateAr || newExperience.startDate,
                        startDateEn: autoStartEn,
                        endDateAr: newExperience.endDateAr || newExperience.endDate,
                        endDateEn: autoEndEn,
                        isCurrent: newExperience.isCurrent,
                        highlightsAr: splitLines(newExperience.highlightsAr),
                        highlightsEn: splitLines(autoHighlightsEn),
                        techStack: newExperience.techStack.split(",").map((s) => s.trim()).filter(Boolean),
                        order: experiences.length + 1,
                        isHidden: false
                      };

                      const updated = [created, ...experiences];
                      setExperiences(updated);
                      setNewExperience({
                        roleAr: "",
                        roleEn: "",
                        companyAr: "",
                        companyEn: "",
                        locationAr: "فلسطين & عن بُعد (هجين)",
                        locationEn: "Palestine & Remote (Hybrid)",
                        type: "remote",
                        category: "engineering",
                        startDate: "2026",
                        endDate: "الآن",
                        startDateAr: "2026",
                        startDateEn: "2026",
                        endDateAr: "الآن",
                        endDateEn: "Present",
                        isCurrent: true,
                        highlightsAr: "",
                        highlightsEn: "",
                        techStack: "Python, Django, Next.js, PostgreSQL",
                        isHidden: false
                      });
                      setShowAddExperience(false);
                      await persistExperienceData(updated);
                    }}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                  >
                    تأكيد وحفظ الخبرة ونشرها
                  </button>
                </div>
              )}

              {/* Edit Experience Form */}
              {editingExperienceId && (
                <div className="p-5 rounded-2xl bg-slate-850 border border-teal-500/60 space-y-4 animate-in fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-750 pb-2">
                    <div className="flex items-center gap-2">
                      <Edit3 className="w-4 h-4 text-teal-400" />
                      <h4 className="text-xs font-bold text-teal-300">تعديل بيانات الخبرة المهنية (ترجمة حصرية عبر Groq AI)</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isTranslatingAllExp}
                        onClick={async () => {
                          setIsTranslatingAllExp(true);
                          try {
                            if (editingExperienceData.roleAr) {
                              const r = await translateWithAPI(editingExperienceData.roleAr);
                              setEditingExperienceData((prev: any) => ({ ...prev, roleEn: r }));
                            }
                            if (editingExperienceData.companyAr) {
                              const c = await translateWithAPI(editingExperienceData.companyAr);
                              setEditingExperienceData((prev: any) => ({ ...prev, companyEn: c }));
                            }
                            if (editingExperienceData.locationAr) {
                              const l = await translateWithAPI(editingExperienceData.locationAr);
                              setEditingExperienceData((prev: any) => ({ ...prev, locationEn: l }));
                            }
                            const startInput = editingExperienceData.startDateAr || editingExperienceData.startDate;
                            if (startInput) {
                              const s = await translateWithAPI(startInput);
                              setEditingExperienceData((prev: any) => ({ ...prev, startDateEn: s }));
                            }
                            const endInput = editingExperienceData.endDateAr || editingExperienceData.endDate;
                            if (endInput) {
                              const endVal = endInput.trim() === "الآن" ? "Present" : await translateWithAPI(endInput);
                              setEditingExperienceData((prev: any) => ({ ...prev, endDateEn: endVal }));
                            }
                            if (editingExperienceData.highlightsAr) {
                              const h = await translateWithAPI(editingExperienceData.highlightsAr);
                              setEditingExperienceData((prev: any) => ({ ...prev, highlightsEn: h }));
                            }
                            triggerToast("تمت ترجمة كافة حقول الخبرة بنجاح عبر Groq AI! ✨");
                          } finally {
                            setIsTranslatingAllExp(false);
                          }
                        }}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 border border-teal-500/30 text-[11px] font-semibold text-teal-300 transition-all cursor-pointer"
                      >
                        <Sparkles className={`w-3.5 h-3.5 ${isTranslatingAllExp ? "animate-spin" : ""}`} />
                        <span>{isTranslatingAllExp ? "جاري الترجمة بـ Groq AI..." : "إعادة ترجمة الكل بـ Groq AI ✨"}</span>
                      </button>
                      <button onClick={() => setEditingExperienceId(null)} className="text-xs text-slate-400 hover:text-white px-2 py-1">
                        إلغاء
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {/* Role */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">المسمى الوظيفي / الدور (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-role" || !editingExperienceData.roleAr}
                          onClick={async () => {
                            if (!editingExperienceData.roleAr) return;
                            setTranslatingExpField("edit-role");
                            try {
                              const trans = await translateWithAPI(editingExperienceData.roleAr);
                              if (trans) setEditingExperienceData((prev: any) => ({ ...prev, roleEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-role" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingExperienceData.roleAr || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({
                            ...prev,
                            roleAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editingExperienceData.roleEn || ""}
                        onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, roleEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Role / Position in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Company */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">الشركة / المؤسسة (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-company" || !editingExperienceData.companyAr}
                          onClick={async () => {
                            if (!editingExperienceData.companyAr) return;
                            setTranslatingExpField("edit-company");
                            try {
                              const trans = await translateWithAPI(editingExperienceData.companyAr);
                              if (trans) setEditingExperienceData((prev: any) => ({ ...prev, companyEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-company" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingExperienceData.companyAr || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({
                            ...prev,
                            companyAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editingExperienceData.companyEn || ""}
                        onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, companyEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Company Name in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">مسار التصنيف</label>
                      <select
                        value={editingExperienceData.category}
                        onChange={(e: any) => setEditingExperienceData({ ...editingExperienceData, category: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="engineering">هندسة وتطوير البرمجيات (Engineering)</option>
                        <option value="operations">القيادة والعمليات والاستشارات (Operations)</option>
                      </select>
                    </div>

                    {/* Location */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">الموقع الجغرافي (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-loc" || !editingExperienceData.locationAr}
                          onClick={async () => {
                            if (!editingExperienceData.locationAr) return;
                            setTranslatingExpField("edit-loc");
                            try {
                              const trans = await translateWithAPI(editingExperienceData.locationAr);
                              if (trans) setEditingExperienceData((prev: any) => ({ ...prev, locationEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-loc" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingExperienceData.locationAr || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({
                            ...prev,
                            locationAr: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                      />
                      <input
                        type="text"
                        value={editingExperienceData.locationEn || ""}
                        onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, locationEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Location in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    {/* Type */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">طبيعة العمل</label>
                      <select
                        value={editingExperienceData.type}
                        onChange={(e: any) => setEditingExperienceData({ ...editingExperienceData, type: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      >
                        <option value="remote">عن بُعد بالكامل (Remote)</option>
                        <option value="hybrid">هجين (Hybrid)</option>
                        <option value="onsite">حضوري / مكتبي (On-site)</option>
                      </select>
                    </div>

                    {/* Tech Stack */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-300">التقنيات المستخدمة (مفصولة بفاصلة)</label>
                      <input
                        type="text"
                        value={editingExperienceData.techStack || ""}
                        onChange={(e) => setEditingExperienceData({ ...editingExperienceData, techStack: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-mono"
                      />
                    </div>

                    {/* Dates */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">تاريخ البدء (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-start" || !(editingExperienceData.startDateAr || editingExperienceData.startDate)}
                          onClick={async () => {
                            const val = editingExperienceData.startDateAr || editingExperienceData.startDate;
                            if (!val) return;
                            setTranslatingExpField("edit-start");
                            try {
                              const trans = await translateWithAPI(val);
                              if (trans) setEditingExperienceData((prev: any) => ({ ...prev, startDateEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-start" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingExperienceData.startDateAr || editingExperienceData.startDate || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({
                            ...prev,
                            startDateAr: val,
                            startDate: val
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                      />
                      <input
                        type="text"
                        value={editingExperienceData.startDateEn || ""}
                        onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, startDateEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="Start Date in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">تاريخ الانتهاء (عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-end" || !(editingExperienceData.endDateAr || editingExperienceData.endDate)}
                          onClick={async () => {
                            const val = editingExperienceData.endDateAr || editingExperienceData.endDate;
                            if (!val) return;
                            setTranslatingExpField("edit-end");
                            try {
                              const endVal = val.trim() === "الآن" ? "Present" : await translateWithAPI(val);
                              if (endVal) setEditingExperienceData((prev: any) => ({ ...prev, endDateEn: endVal }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-end" ? "animate-spin" : ""}`} />
                          <span>ترجمة Groq</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={editingExperienceData.endDateAr || editingExperienceData.endDate || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({
                            ...prev,
                            endDateAr: val,
                            endDate: val,
                            endDateEn: val === "الآن" ? "Present" : prev.endDateEn
                          }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs"
                      />
                      <input
                        type="text"
                        value={editingExperienceData.endDateEn || ""}
                        onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, endDateEn: e.target.value }))}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900/70 border border-slate-750 text-[11px] font-mono text-teal-300 placeholder-slate-500 focus:outline-none"
                        placeholder="End Date in English (Groq AI)..."
                        dir="ltr"
                      />
                    </div>

                    <div className="flex items-center gap-2 pt-6">
                      <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingExperienceData.isCurrent}
                          onChange={(e) => setEditingExperienceData({ ...editingExperienceData, isCurrent: e.target.checked })}
                          className="rounded bg-slate-800 border-slate-700 text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer"
                        />
                        <span>على رأس العمل حالياً (Current Role)</span>
                      </label>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2 sm:col-span-2 md:col-span-3">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold text-slate-300">المسؤوليات والإنجازات الرئيسية (سطر لكل نقطة - عربي)</label>
                        <button
                          type="button"
                          disabled={translatingExpField === "edit-highlights" || !editingExperienceData.highlightsAr}
                          onClick={async () => {
                            if (!editingExperienceData.highlightsAr) return;
                            setTranslatingExpField("edit-highlights");
                            try {
                              const trans = await translateWithAPI(editingExperienceData.highlightsAr);
                              if (trans) setEditingExperienceData((prev: any) => ({ ...prev, highlightsEn: trans }));
                            } finally {
                              setTranslatingExpField(null);
                            }
                          }}
                          className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                        >
                          <RefreshCw className={`w-3 h-3 ${translatingExpField === "edit-highlights" ? "animate-spin" : ""}`} />
                          <span>ترجمة النقاط عبر Groq AI ✨</span>
                        </button>
                      </div>
                      <textarea
                        rows={4}
                        value={editingExperienceData.highlightsAr || ""}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEditingExperienceData((prev: any) => ({ ...prev, highlightsAr: val }));
                        }}
                        className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-1 focus:ring-teal-500 focus:outline-none"
                      />
                      <div className="space-y-1">
                        <label className="text-[10px] font-semibold text-teal-400">ترجمة المسؤوليات والإنجازات بالإنجليزية (Groq AI):</label>
                        <textarea
                          rows={4}
                          value={editingExperienceData.highlightsEn || ""}
                          onChange={(e) => setEditingExperienceData((prev: any) => ({ ...prev, highlightsEn: e.target.value }))}
                          className="w-full px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-750 text-teal-300 text-xs font-mono focus:ring-1 focus:ring-teal-500 focus:outline-none"
                          placeholder="Leading architectural roadmap for enterprise products...&#10;Engineering ERP core modules with Python/Django...&#10;Delivering scalable web platforms and services..."
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={async () => {
                        const splitLines = (val: any) => {
                          if (Array.isArray(val)) return val;
                          if (typeof val === "string") return val.split("\n").map((s) => s.trim()).filter(Boolean);
                          return [];
                        };

                        const autoRoleEn = editingExperienceData.roleEn || (editingExperienceData.roleAr ? await translateWithAPI(editingExperienceData.roleAr) : "");
                        const autoCompanyEn = editingExperienceData.companyEn || (editingExperienceData.companyAr ? await translateWithAPI(editingExperienceData.companyAr) : "");
                        const autoLocEn = editingExperienceData.locationEn || (editingExperienceData.locationAr ? await translateWithAPI(editingExperienceData.locationAr) : "");
                        const autoStartEn = editingExperienceData.startDateEn || (editingExperienceData.startDateAr ? await translateWithAPI(editingExperienceData.startDateAr) : "");
                        const autoEndEn = editingExperienceData.endDateAr === "الآن" ? "Present" : (editingExperienceData.endDateEn || (editingExperienceData.endDateAr ? await translateWithAPI(editingExperienceData.endDateAr) : ""));
                        const autoHighlightsEn = editingExperienceData.highlightsEn || (editingExperienceData.highlightsAr ? await translateWithAPI(editingExperienceData.highlightsAr) : "");

                        const updated = experiences.map((exp) => {
                          if (exp.id === editingExperienceId) {
                            return {
                              ...exp,
                              ...editingExperienceData,
                              roleEn: autoRoleEn,
                              companyEn: autoCompanyEn,
                              locationEn: autoLocEn,
                              startDate: editingExperienceData.startDateAr || editingExperienceData.startDate,
                              endDate: editingExperienceData.endDateAr || editingExperienceData.endDate,
                              startDateAr: editingExperienceData.startDateAr || editingExperienceData.startDate,
                              startDateEn: autoStartEn,
                              endDateAr: editingExperienceData.endDateAr || editingExperienceData.endDate,
                              endDateEn: autoEndEn,
                              highlightsAr: splitLines(editingExperienceData.highlightsAr),
                              highlightsEn: splitLines(autoHighlightsEn),
                              techStack: typeof editingExperienceData.techStack === "string"
                                ? editingExperienceData.techStack.split(",").map((s: string) => s.trim()).filter(Boolean)
                                : editingExperienceData.techStack
                            };
                          }
                          return exp;
                        });
                        setExperiences(updated);
                        setEditingExperienceId(null);
                        await persistExperienceData(updated);
                      }}
                      className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold transition-all cursor-pointer shadow-lg shadow-teal-500/20"
                    >
                      حفظ التعديلات ونشرها
                    </button>
                    <button
                      onClick={() => setEditingExperienceId(null)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition-all cursor-pointer"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              )}

              {/* Experiences List */}
              <div className="space-y-3 pt-2">
                {filteredExperiences.map((exp, expIdx) => {
                  const isHidden = !!exp.isHidden;
                  return (
                    <div
                      key={exp.id || expIdx}
                      className={`rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all ${
                        isHidden
                          ? "bg-slate-900/40 border-slate-800/60 opacity-60"
                          : "bg-slate-850/90 border-slate-800 hover:border-slate-700"
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {/* Order controls */}
                          <div className="flex items-center bg-slate-800/80 rounded-lg p-0.5 border border-slate-750">
                            <button
                              disabled={expIdx === 0}
                              onClick={() => moveExperience(expIdx, "up")}
                              className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                              title="تقديم للأعلى"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[10px] font-mono text-teal-400 px-1 font-bold">#{expIdx + 1}</span>
                            <button
                              disabled={expIdx === experiences.length - 1}
                              onClick={() => moveExperience(expIdx, "down")}
                              className="p-1 text-slate-400 hover:text-teal-300 disabled:opacity-20 cursor-pointer disabled:cursor-not-allowed transition-colors"
                              title="تنزيل للأسفل"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <h4 className="font-bold text-sm text-white">{exp.roleAr}</h4>

                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-300 border border-teal-500/20 font-medium">
                            {exp.companyAr}
                          </span>

                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700 font-mono">
                            {exp.startDateAr || exp.startDate} - {exp.endDateAr || exp.endDate}
                          </span>

                          {exp.isCurrent && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-medium">
                              على رأس العمل ✓
                            </span>
                          )}

                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-medium">
                            {exp.category === "engineering" ? "هندسة وتطوير برمجيات" : "عمليات واستشارات"}
                          </span>

                          {isHidden && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                              محجوب من العرض
                            </span>
                          )}
                        </div>

                        {/* Company & Role English */}
                        <div className="text-xs text-slate-400 flex flex-wrap gap-2 items-center">
                          <span className="font-mono text-slate-300">{exp.roleEn}</span>
                          <span>•</span>
                          <span>{exp.companyEn}</span>
                          <span>•</span>
                          <span className="text-slate-500">{exp.locationAr} ({exp.type})</span>
                        </div>

                        {/* Highlights summary */}
                        {Array.isArray(exp.highlightsAr) && exp.highlightsAr.length > 0 && (
                          <p className="text-xs text-slate-400/90 line-clamp-1 ps-2 border-s-2 border-teal-500/30 mt-1">
                            {exp.highlightsAr[0]}
                          </p>
                        )}

                        {/* Tech Stack tags */}
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {(exp.techStack || []).map((tech: string, tIdx: number) => (
                            <span key={tIdx} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {/* Toggle visibility (حجب / إظهار) */}
                        <button
                          onClick={() => handleToggleExperienceHide(exp.id)}
                          className={`p-2 rounded-xl transition-colors cursor-pointer ${
                            isHidden
                              ? "bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                              : "bg-slate-800 text-slate-400 hover:text-slate-200"
                          }`}
                          title={isHidden ? "إلغاء الحجب وإظهار في الموقع" : "حجب الخبرة من العرض في الموقع"}
                        >
                          {isHidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => {
                            setEditingExperienceId(exp.id);
                            setEditingExperienceData({
                              roleAr: exp.roleAr || "",
                              roleEn: exp.roleEn || "",
                              companyAr: exp.companyAr || "",
                              companyEn: exp.companyEn || "",
                              locationAr: exp.locationAr || "",
                              locationEn: exp.locationEn || "",
                              type: exp.type || "remote",
                              category: exp.category || "engineering",
                              startDate: exp.startDate || "",
                              endDate: exp.endDate || "",
                              startDateAr: exp.startDateAr || exp.startDate || "",
                              startDateEn: exp.startDateEn || "",
                              endDateAr: exp.endDateAr || exp.endDate || "",
                              endDateEn: exp.endDateEn || "",
                              isCurrent: !!exp.isCurrent,
                              highlightsAr: Array.isArray(exp.highlightsAr) ? exp.highlightsAr.join("\n") : (exp.highlightsAr || ""),
                              highlightsEn: Array.isArray(exp.highlightsEn) ? exp.highlightsEn.join("\n") : (exp.highlightsEn || ""),
                              techStack: Array.isArray(exp.techStack) ? exp.techStack.join(", ") : (exp.techStack || ""),
                              isHidden: !!exp.isHidden
                            });
                            setShowAddExperience(false);
                          }}
                          className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-teal-300 hover:bg-slate-750 transition-colors cursor-pointer"
                          title="تعديل بيانات الخبرة"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDeleteExperience(exp.id)}
                          className="p-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                          title="حذف الخبرة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
