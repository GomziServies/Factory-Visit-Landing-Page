import React, { useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import Icon from "./components/Icons.jsx";
import Modal from "./components/Modal.jsx";
import ApplicationForm from "./components/ApplicationForm.jsx";
import CookieConsent from "./components/CookieConsent.jsx";
import BookSlotPopup from "./components/BookSlotPopup.jsx";
import ServerUnavailablePopup from "./components/ServerUnavailablePopup.jsx";
import {
  applicationReceipt,
  applicationText,
  classifyServerError,
  emptyApplication,
  getAttribution,
  normalizePhone,
  postJson,
  resolveHealthEndpoint,
  validateStep,
  validateSingleForm,
} from "./lib/application.js";

const TOUR_CHAPTERS = [
  {
    id: "raw",
    label: "Raw material",
    title: "Raw Material Receiving & COA Check",
    description:
      "Every whey lot arrives with supplier Certificates of Analysis and batch traceability before entering storage.",
    image: "/images/raw-material-processing.webp",
    alt: "Production team handling raw whey powder in an industrial processing area",
  },
  {
    id: "lab",
    label: "Lab",
    title: "In-House Analytical & Quality Lab",
    description:
      "Inspect moisture, solubility, protein assays, and hygiene testing right inside our quality control laboratory.",
    image: "/images/quality-lab-microscopy.webp",
    alt: "Gloved laboratory specialist checking a formulation sample under a microscope",
  },
  {
    id: "blending",
    label: "Blending",
    title: "Cleanroom Ribbon Blending",
    description:
      "See how whey protein, amino profiles, cocoa, and flavours are homogeneously blended in controlled cleanrooms.",
    image: "/images/tour-blending-real.webp",
    alt: "Cleanroom operators sifting and blending protein powder inside stainless steel mixer",
  },
  {
    id: "packaging",
    label: "Packaging",
    title: "Automated Filling, Sealing & Labelling",
    description:
      "Watch high-speed auger filling, induction sealing, and batch-coded labelling turn bulk blends into shelf-ready jars.",
    image: "/images/tour-packaging-cartons-real.jpg",
    alt: "Cleanroom operators packing sealed whey protein jars into shipping cartons",
  },
  {
    id: "tasting",
    label: "Tasting",
    title: "Live Flavour & Mixability Tasting Bar",
    description:
      "Sample real whey concentrate, isolate, and signature flavours side by side with our R&D formulation team.",
    image: "/images/tour-tasting-lab-real.jpg",
    alt: "Formulation specialist weighing raw ingredients on an analytical balance in the Gomzi lab",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    label: "Raw material & COA",
    title: "Verified Ingredient Sourcing",
    text: "Explore ingredient grades, origin documentation, and how every COA is verified on arrival.",
    image: "/images/process-raw-material-source.webp",
    alt: "Verified raw whey concentrate and isolate sacks with COA documentation",
  },
  {
    num: "02",
    label: "Lab testing",
    title: "Analytical & Quality Checks",
    text: "Walk through our QC lab to see moisture, microbiological, heavy metal, and active potency screening.",
    image: "/images/process-lab-testing-new.webp",
    alt: "Quality control chemist testing whey protein samples in the analytical lab",
  },
  {
    num: "03",
    label: "Blending & flavours",
    title: "Homogeneous Cleanroom Mixing",
    text: "Explore flavour systems, sweetener balance, instantization, and mixability optimization with our chemists.",
    image: "/images/process-blending-new.jpg",
    alt: "Stainless steel ribbon blender mixing flavoured whey protein powder in cleanroom",
  },
  {
    num: "04",
    label: "Filling & sealing",
    title: "Precision Auger Filling",
    text: "Follow automated jar dosing, weight checks, and induction sealing designed to lock in freshness.",
    image: "/images/process-filling-line-new.webp",
    alt: "Whey protein jars on the automated auger filling and induction sealing line",
  },
  {
    num: "05",
    label: "Label & packaging",
    title: "Compliance & Brand Finish",
    text: "Review FSSAI-compliant nutrition panels, jar formats, shrink sleeves, and label printing options.",
    image: "/images/gomzi-whey-protein-packaging-line.webp",
    alt: "Finished private-label whey protein jars with printed nutrition panels and shrink sleeves",
  },
  {
    num: "06",
    label: "Dispatch to your brand",
    title: "Scale to Market Launch",
    text: "Map out pilot batch timelines, commercial production planning, and dispatch readiness for your brand.",
    image: "/images/industrial-truck-loading-inspection.webp",
    alt: "Packed supplement cartons staged for quality inspection and dispatch",
  },
];

const VISIT_TIMELINE = [
  {
    time: "10:00 AM",
    icon: "factory",
    theme: "Session 01 · Discover the facility",
    title: "Meet the team. See the process.",
    description: "Begin with a welcome and guided walkthrough, following the path from incoming whey to controlled production.",
    highlights: ["Welcome & orientation", "Manufacturing floor tour"],
    takeaway: "See how your product could be made",
  },
  {
    time: "11:30 AM",
    icon: "flask",
    theme: "Session 02 · Understand the standards",
    title: "Explore quality & R&D.",
    description: "Discuss ingredient checks, formulation decisions and the quality process behind each batch with the team.",
    highlights: ["Ingredient & COA discussion", "Lab and quality overview"],
    takeaway: "Know the quality checkpoints",
  },
  {
    time: "01:30 PM",
    icon: "leaf",
    theme: "Session 03 · Shape the product",
    title: "Taste, compare & refine.",
    description: "Compare product formats, flavours and mixability to sharpen the direction of your first product brief.",
    highlights: ["Guided flavour tasting", "Product concept discussion"],
    takeaway: "Define your product direction",
  },
  {
    time: "03:00 PM",
    icon: "jar",
    theme: "Session 04 · Plan the launch",
    title: "See your brand take shape.",
    description: "Explore packaging, discuss quantities and costing, then review your branded jar concept and next steps.",
    highlights: ["Packaging & costing session", "Brand concept reveal"],
    takeaway: "Leave with a clearer launch plan",
  },
];

const VISIT_PREP = [
  {
    number: "01",
    title: "Know your customer",
    text: "Think about who you want to serve: first-time gym members, serious athletes, or everyday wellness buyers.",
  },
  {
    number: "02",
    title: "Bring your references",
    text: "Save a few products, flavours, or pack designs you like. They give the team a clearer starting point for discussion.",
  },
  {
    number: "03",
    title: "List your questions",
    text: "Write down what you want to understand about ingredients, testing, packaging, quantities, and timelines.",
  },
];

const VISIT_DISCUSSIONS = [
  {
    number: "01 / PRODUCT",
    title: "Find your product direction",
    text: "Compare concentrate, isolate, and other formats against the customer you want to reach. Discuss the ingredients and product claims that matter to your concept.",
    prompt: "What should make your first product different?",
  },
  {
    number: "02 / EXPERIENCE",
    title: "Taste before you decide",
    text: "Talk through flavour profiles, sweetness, texture, and mixability. A product people enjoy using is easier to build a brand around.",
    prompt: "What should the first sip feel like?",
  },
  {
    number: "03 / PACKAGING",
    title: "Picture it on the shelf",
    text: "Explore jar formats, label space, and the information your customer needs to see. Bring packaging references to make your ideas more concrete.",
    prompt: "What will someone notice first?",
  },
  {
    number: "04 / LAUNCH",
    title: "Plan the next conversation",
    text: "Bring your target price and launch goals into the costing discussion. Leave with clearer questions for your team and the next steps to confirm.",
    prompt: "What needs to be decided before production?",
  },
];

const DEFAULT_FAQS = [
  [
    "Where is the factory?",
    "Our facility is located at 443,444,445, 1st Floor, RJD Textile Park, At. Ichchhapor, Hazira Road, Surat, Gujarat 394510. Exact gate instructions and your host contact are shared on WhatsApp once your application is approved.",
  ],
  [
    "How long is the visit?",
    "It is a one-day guided experience covering the manufacturing floor, QC lab, formulation and tasting, packaging, business discussion, and your branded jar concept. Your coordinator will confirm the detailed schedule.",
  ],
  [
    "Is there a fee?",
    "No. The factory visit is free for approved applicants. You only cover your own travel.",
  ],
  [
    "What's the minimum order?",
    "Minimum order quantities and custom formulation options are discussed on your call based on your product format, flavours, and packaging needs.",
  ],
  [
    "Can I bring a partner?",
    "Yes. You can apply for 1 to 3 visitors in the application form (subject to batch seat availability and approval).",
  ],
  [
    "Do I need GST/FSSAI already?",
    "No, you can apply while planning your brand. Our team will walk you through the GST and FSSAI registration steps required before commercial launch.",
  ],
  [
    "Can I see the factory online first?",
    "Yes. Explore our Virtual Factory Tour right on this page, and let our team know if you prefer an online introduction call before travelling to Surat.",
  ],
  [
    "What if I miss my slot?",
    "Please inform your coordinator as early as possible so your seat can be released. Rescheduling is subject to upcoming batch availability and approval.",
  ],
  [
    "What should I prepare before visiting?",
    "Bring a rough idea of your target customer, product type, preferred flavours, packaging references and the questions you want to ask. You do not need a finished brand identity to have a useful discussion.",
  ],
  [
    "Can I compare flavours and product formats?",
    "The visit programme includes a guided tasting and product concept discussion. Share the formats and flavours you are interested in during your screening call so the team can plan your session.",
  ],
  [
    "Can I discuss my brand idea during the visit?",
    "Yes. Bring your brand vision and talk through products, flavours, custom formulations and packaging with our team, face to face.",
  ],
  [
    "Can I get a product pricing and manufacturing cost estimate during my factory visit?",
    "Absolutely! Your visit includes a direct discussion with our team on pricing, minimum order quantities, formulation options and packaging costs.",
  ],
];

const track = (event, details = {}) => {
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...details });
  } catch {
    // Optional analytics must never block an application.
  }
};

function recordSubmissionConsent() {
  try {
    const tracker = window.fgTracker;
    Promise.resolve(tracker?.consentOnSubmit?.()).catch(() => {});
    return tracker?.visitorId || undefined;
  } catch {
    return undefined;
  }
}

const safeRead = (key, storage = sessionStorage) => {
  try {
    return JSON.parse(storage.getItem(key));
  } catch {
    return null;
  }
};

const safeSave = (key, value, storage = sessionStorage) => {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage disabled */
  }
};

const safeRemove = (key, storage = sessionStorage) => {
  try {
    storage.removeItem(key);
  } catch {
    /* Storage disabled */
  }
};

const hasMeaningfulDraft = (draft) => {
  if (!draft?.values) return false;
  if ((draft.step || 0) > 0) return true;
  const v = draft.values;
  return Boolean(
    v.name?.trim() ||
    v.phone?.trim() ||
    v.email?.trim() ||
    v.brand?.trim() ||
    v.city?.trim() ||
    (Array.isArray(v.products) && v.products.length > 0),
  );
};

function CountUpStat({ target, suffix = "", label }) {
  const [value, setValue] = useState(target);
  const elRef = useRef(null);
  const animatedRef = useRef(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setValue(target);
      return;
    }

    setValue(0);
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || animatedRef.current) return;
        animatedRef.current = true;
        const duration = 900;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          setValue(Math.round(target * eased));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );

    if (elRef.current) observer.observe(elRef.current);
    return () => observer.disconnect();
  }, [target]);

  return (
    <div className="stat-item" ref={elRef}>
      <strong>
        {value}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

export default function App() {
  const [config, setConfig] = useState(null);
  const [configError, setConfigError] = useState(null);
  const [serverError, setServerError] = useState(null);
  const [serverHealthUrl, setServerHealthUrl] = useState(() =>
    resolveHealthEndpoint(import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() || ""),
  );

  const [activeChapter, setActiveChapter] = useState(0);
  const [tourInView, setTourInView] = useState(false);
  const [tourCycleNonce, setTourCycleNonce] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    () => window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false,
  );
  const [activeProcess, setActiveProcess] = useState(0);

  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [cookieOpenTrigger, setCookieOpenTrigger] = useState(0);

  const savedDraft = useRef(safeRead("gomzi-visit-draft", localStorage));
  const [hasSavedDraft, setHasSavedDraft] = useState(() =>
    hasMeaningfulDraft(savedDraft.current),
  );
  const [form, setForm] = useState({
    ...emptyApplication,
    ...savedDraft.current?.values,
    batch: "",
    alternate1: "",
    companyFax: "",
  });
  const [step, setStep] = useState(savedDraft.current?.step || 0);
  const [manualEntry, setManualEntry] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const [otpSent, setOtpSent] = useState(false);
  const [otpChallenge, setOtpChallenge] = useState("");
  const [otp, setOtp] = useState("");
  const [verification, setVerification] = useState(null);
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMessage, setOtpMessage] = useState("");

  const formHeadingRef = useRef(null);
  const scrollProgressRef = useRef(null);
  const attribution = useRef(
    safeRead("gomzi-attribution") || getAttribution(window.location.search),
  );
  const videoMilestonesRef = useRef(new Set());

  const handleVideoProgress = (videoKey, videoEl) => {
    if (!videoEl || !videoEl.duration || !Number.isFinite(videoEl.duration)) return;
    const pct = (videoEl.currentTime / videoEl.duration) * 100;
    [25, 50, 100].forEach((milestone) => {
      const token = `${videoKey}:${milestone}`;
      if (pct >= milestone && !videoMilestonesRef.current.has(token)) {
        videoMilestonesRef.current.add(token);
        track("video_play", { source: videoKey, progress: `${milestone}%` });
      }
    });
  };

  const selectTourChapter = (index, chapter) => {
    setActiveChapter(index);
    setTourCycleNonce((value) => value + 1);
    track("factory_photo_selected", { chapter });
  };

  const openTour = () => {
    setActiveChapter(0);
    setTourCycleNonce((value) => value + 1);
    setTourModalOpen(true);
  };

  useEffect(() => {
    let cancelled = false;
    const envEndpoint = import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() || "";

    const loadApp = async () => {
      try {
        const res = await fetch("/content.json", {
          signal: AbortSignal.timeout(10000),
        });
        if (!res.ok) throw new Error("Failed to load config");
        const data = await res.json();

        const resolvedHealth = resolveHealthEndpoint(
          envEndpoint || data.applicationEndpoint?.trim() || "",
          data.healthEndpoint,
        );
        if (!cancelled) setServerHealthUrl(resolvedHealth);

        let initialServerError = null;
        if (resolvedHealth) {
          try {
            const hRes = await fetch(resolvedHealth, {
              method: "GET",
              cache: "no-store",
              signal: AbortSignal.timeout(4000),
            });
            if (hRes.status >= 500) {
              initialServerError = {
                context: "server",
                ...classifyServerError(null, hRes.status),
              };
            }
          } catch (healthErr) {
            initialServerError = {
              context: "server",
              ...(classifyServerError(healthErr) || {
                kind: "offline",
                codeLabel: "Offline",
              }),
            };
          }
        }

        if (!initialServerError && data.batchesEndpoint) {
          try {
            const bRes = await fetch(data.batchesEndpoint, {
              signal: AbortSignal.timeout(10000),
            });
            if (bRes.ok) {
              data.batches = (await bRes.json()).batches || [];
            }
          } catch {
            /* Keep fallback batches from content.json */
          }
        }

        if (!cancelled) {
          setConfig(data);
          if (initialServerError) {
            setServerError(initialServerError);
            track("server_unavailable_shown", {
              context: "server",
              kind: initialServerError.kind,
              status: initialServerError.status || undefined,
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          const classified = classifyServerError(err) || {
            kind: "offline",
            codeLabel: "Unavailable",
          };
          setConfigError({
            context: "config",
            ...classified,
            message:
              "Unable to load page configuration from the server right now.",
          });
        }
      }
    };

    loadApp();

    safeSave("gomzi-attribution", attribution.current);
    track("factory_visit_page_view", attribution.current);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!config || serverError) return;
    if (document.querySelector('script[data-site="gls-factory-visit"]')) return;
    const appEndpoint = import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() || "";
    const apiBase = appEndpoint
      ? appEndpoint.replace(/\/factory-visit-application.*$/, "")
      : "https://api.fggroup.in/public/v1";
    const trackerScript = document.createElement("script");
    trackerScript.src = `${apiBase}/visitor/tracker.js`;
    trackerScript.setAttribute("data-site", "gls-factory-visit");
    trackerScript.setAttribute("data-profile-keys", "");
    trackerScript.defer = true;
    document.body.appendChild(trackerScript);
  }, [config, serverError]);

  const faqs =
    Array.isArray(config?.faqs) && config.faqs.length > 0
      ? config.faqs.map((item) => [item.question, item.answer])
      : DEFAULT_FAQS;

  useEffect(() => {
    if (!receipt) {
      safeSave(
        "gomzi-visit-draft",
        { values: { ...form, batch: "", alternate1: "", companyFax: "" }, step },
        localStorage,
      );
    } else {
      formHeadingRef.current?.focus({ preventScroll: true });
      formHeadingRef.current?.scrollIntoView({ block: "center" });
    }
  }, [form, step, receipt]);

  useEffect(() => {
    if (!config || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveProcess(Number(entry.target.dataset.process));
          }
        });
      },
      { rootMargin: "-30% 0px -45% 0px" },
    );
    document
      .querySelectorAll("[data-process]")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [config]);

  useEffect(() => {
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!media) return;
    const onChange = () => setPrefersReducedMotion(media.matches);
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (!config) return;
    const tour = document.getElementById("tour");
    if (!tour) return;
    if (typeof IntersectionObserver === "undefined") {
      setTourInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setTourInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(tour);
    return () => observer.disconnect();
  }, [config]);

  useEffect(() => {
    if (
      !config ||
      config.virtualTourVideoUrl ||
      prefersReducedMotion ||
      (!tourInView && !tourModalOpen)
    ) return;

    const interval = window.setInterval(() => {
      if (!document.hidden) {
        setActiveChapter((index) => (index + 1) % TOUR_CHAPTERS.length);
      }
    }, 3000);
    return () => window.clearInterval(interval);
  }, [config, prefersReducedMotion, tourInView, tourModalOpen, tourCycleNonce]);

  useEffect(() => {
    if (!config || config.virtualTourVideoUrl || (!tourInView && !tourModalOpen)) return;
    const nextImage = new Image();
    nextImage.src = TOUR_CHAPTERS[(activeChapter + 1) % TOUR_CHAPTERS.length].image;
  }, [config, activeChapter, tourInView, tourModalOpen]);

  useEffect(() => {
    const updateProgress = () => {
      if (!scrollProgressRef.current) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      scrollProgressRef.current.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  useEffect(() => {
    if (!config || typeof IntersectionObserver === "undefined") return;
    const prefersReduced = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const targets = document.querySelectorAll(
      ".section-header, .value-card, .timeline-card, .tour-viewer-card, .before-after-card, .final-cta-box",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" },
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
      } else {
        el.classList.add("reveal-ready");
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [config]);

  useEffect(() => {
    const updateProgress = () => {
      if (!scrollProgressRef.current) return;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      scrollProgressRef.current.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    return () => window.removeEventListener("scroll", updateProgress);
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => {
      if (key !== "batch") return { ...prev, [key]: value };
      const availableBatches = config?.batches || [];
      const preferredDate =
        availableBatches.find((batch) => batch.id === value)?.date || value;
      const alternateDate =
        availableBatches.find((batch) => batch.id === prev.alternate1)?.date ||
        prev.alternate1;
      return {
        ...prev,
        batch: value,
        alternate1:
          !value || (alternateDate && alternateDate <= preferredDate)
            ? ""
            : prev.alternate1,
      };
    });
    setErrors((prev) => ({
      ...prev,
      [key]: undefined,
      ...(key === "batch" ? { alternate1: undefined } : {}),
    }));
    setSubmitError("");
    if (key === "phone") {
      setVerification(null);
      setOtpSent(false);
      setOtp("");
    }
  };

  const discardDraft = () => {
    safeRemove("gomzi-visit-draft", localStorage);
    setForm({ ...emptyApplication });
    setStep(0);
    setErrors({});
    setSubmitError("");
    setVerification(null);
    setOtpSent(false);
    setOtp("");
    setOtpMessage("");
    setHasSavedDraft(false);
  };

  const applyWithPrefill = (batchId) => {
    if (batchId) updateField("batch", batchId);
  };

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());

  const batches = (Array.isArray(config?.batches) ? config.batches : [])
    .filter((b) => b.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));

  const openBatches = batches.filter(
    (b) => b.seatsLeft > 0 && b.status !== "closed",
  );
  const nextBatch = openBatches[0];

  const dateLabel = (isoDate) =>
    new Date(`${isoDate}T12:00:00+05:30`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    });

  const getWhatsappHref = (
    text = "Hi, I want to know about the Gomzi factory visit",
  ) =>
    config?.whatsappNumber
      ? `https://wa.me/${config.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(
        text,
      )}`
      : `mailto:${config?.email || "info@gomzilifesciences.in"}?subject=${encodeURIComponent(
        "Gomzi Factory Visit Enquiry",
      )}&body=${encodeURIComponent(text)}`;

  const contactButtonLabel = config?.whatsappNumber
    ? "Chat on WhatsApp"
    : "Email Our Team";

  const reportServerUnavailable = (info) => {
    if (!info) return;
    setServerError(info);
    track("server_unavailable_shown", {
      context: info.context || "unknown",
      kind: info.kind || "offline",
      status: info.status || undefined,
    });
  };

  async function handleVerifyPhone() {
    setOtpBusy(true);
    setOtpMessage("");
    try {
      const digits = normalizePhone(form.phone);
      if (!/^[6-9]\d{9}$/.test(digits)) {
        throw new Error("Enter a valid 10-digit Indian mobile number first.");
      }
      if (!otpSent) {
        const data = await postJson(config.otpSendEndpoint, {
          phone: `+91${digits}`,
          purpose: "factory-visit",
        });
        if (!data.challengeId) {
          throw new Error("Verification service returned an invalid response.");
        }
        setOtpChallenge(data.challengeId);
        setOtpSent(true);
        setOtpMessage("Code sent to your WhatsApp/SMS. Enter 6 digits.");
      } else {
        if (!/^\d{6}$/.test(otp)) {
          throw new Error("Enter the 6-digit verification code.");
        }
        const data = await postJson(config.otpVerifyEndpoint, {
          challengeId: otpChallenge,
          phone: `+91${digits}`,
          code: otp,
        });
        if (!data.token) throw new Error("Code verification failed.");
        setVerification({ token: data.token, phone: digits });
        setOtpMessage("WhatsApp number verified.");
      }
    } catch (err) {
      setOtpMessage(err.message);
      const serverErr = classifyServerError(err, err?.status);
      if (serverErr) {
        reportServerUnavailable({
          context: "otp",
          ...serverErr,
          message:
            serverErr.kind === "timeout"
              ? "The verification service took too long to respond."
              : "Could not reach the WhatsApp/SMS verification service.",
        });
      }
    } finally {
      setOtpBusy(false);
    }
  }

  function changeStep(next) {
    setStep(next);
    setErrors({});
    requestAnimationFrame(() => formHeadingRef.current?.focus());
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting || receipt) return;
    setSubmitError("");

    const found = validateSingleForm(form, openBatches, {
      allowManualFallback: manualEntry,
    });
    if (
      config.otpSendEndpoint &&
      (!verification || verification.phone !== normalizePhone(form.phone))
    ) {
      found.phone = "Please verify your WhatsApp number before continuing.";
    }
    if (Object.keys(found).length) {
      setErrors(found);
      requestAnimationFrame(() =>
        document.querySelector('#apply [aria-invalid="true"]')?.focus(),
      );
      return;
    }
    setErrors({});

    if (form.companyFax) {
      setSubmitError("We couldn't validate the form. Refresh the page and try again without autofill.");
      return;
    }
    const submitEndpoint =
      import.meta.env.VITE_APPLICATION_ENDPOINT?.trim() ||
      config.applicationEndpoint?.trim();
    if (!submitEndpoint) {
      const msg = "Applications are unavailable right now. Please contact our team.";
      setSubmitError(msg);
      reportServerUnavailable({
        context: "submit",
        kind: "config",
        codeLabel: "Unavailable",
        message: msg,
      });
      return;
    }

    setSubmitting(true);
    try {
      const visitDate = (id) => openBatches.find((b) => b.id === id)?.date || id;
      const payloadForm = {
        ...form,
        role: form.role || "To be discussed",
        products: form.products?.length ? form.products : ["To be discussed"],
        launch: form.launch || "To be discussed",
        budget: form.budget || "To be discussed",
        quantity: form.quantity || "To be discussed",
        brandReady: form.brandReady || "To be discussed",
        people: form.people || "1",
        travellingFrom: form.travellingFrom?.trim() || form.city.trim() || "To be discussed",
      };
      const result = await postJson(submitEndpoint, {
        name: payloadForm.name.trim(),
        email: payloadForm.email.trim(),
        mobile: normalizePhone(payloadForm.phone),
        companyFax: payloadForm.companyFax,
        subject: "Factory Visit",
        source: "https://gomzilifesciences.in/factory-visit",
        message: applicationText(payloadForm),
        details: {
          city: payloadForm.city.trim(),
          address: payloadForm.address.trim() || undefined,
          role: payloadForm.role,
          brand: payloadForm.brand.trim() || undefined,
          website: payloadForm.website.trim() || undefined,
          gst: payloadForm.gst.trim() || undefined,
          products: payloadForm.products,
          launch: payloadForm.launch,
          budget: payloadForm.budget,
          quantity: payloadForm.quantity,
          brandReady: payloadForm.brandReady,
          batch: visitDate(payloadForm.batch),
          alternate1: visitDate(payloadForm.alternate1) || undefined,
          people: payloadForm.people,
          travellingFrom: payloadForm.travellingFrom,
          questions: payloadForm.questions.trim() || undefined,
          cardImageUrl: payloadForm.cardImageUrl || undefined,
          attribution: attribution.current,
          originUrl: window.location.href,
          visitor_id: recordSubmissionConsent(),
          verificationToken: verification?.token || undefined,
          consent: payloadForm.consent,
        },
      });
      const saved = applicationReceipt(result);
      setReceipt(saved);
      setHasSavedDraft(false);
      safeRemove("gomzi-visit-draft", localStorage);
      track("form_submitted", {
        application_id: saved.id,
        lead_tag: result?.leadTag || "gn",
      });
    } catch (err) {
      const serverErr = classifyServerError(err, err?.status);
      const message =
        serverErr?.kind === "timeout"
          ? "The service took too long to respond. Please check your email and WhatsApp or contact our team before applying again."
          : err instanceof TypeError
            ? "Could not connect to the application service. Please check your connection and try again."
            : err.message;
      setSubmitError(message);
      if (serverErr) {
        reportServerUnavailable({
          context: "submit",
          ...serverErr,
          message:
            serverErr.kind === "server"
              ? err.message || "Our application server is temporarily unavailable."
              : message,
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  // Optional UTM headline personalisation (Spec Section 4F)
  const utmCampaign = (attribution.current.utm_campaign || "").toLowerCase();
  const utmContent = (attribution.current.utm_content || "").toLowerCase();
  const heroHeadline =
    utmCampaign.includes("gym") || utmContent.includes("gym")
      ? {
        main: "Launch Your Gym's Own Protein Brand.",
        accent: "Come See How It's Made.",
      }
      : utmCampaign.includes("influencer") || utmCampaign.includes("creator")
        ? {
          main: "Turn Your Audience Into",
          accent: "Your Own Supplement Brand.",
        }
        : {
          main: "Beyond Supplements.",
          accent: "Discover the Science Behind Better Health.",
        };

  const handleServerErrorRetry = (activeErr) => {
    const context = activeErr?.context;
    const kind = activeErr?.kind;
    setServerError(null);

    if (context === "config") {
      window.location.reload();
      return;
    }
    if (context === "server") {
      return;
    }
    if (context === "scan") {
      setManualEntry(true);
      requestAnimationFrame(() => {
        document.getElementById("name")?.focus();
      });
      return;
    }
    if (context === "otp") {
      handleVerifyPhone();
      return;
    }
    if (context === "submit") {
      if (kind === "offline") {
        // Pure network failure before server receipt — safe to trigger retry click.
        requestAnimationFrame(() => {
          document.querySelector('#apply button[type="submit"]')?.click();
        });
        return;
      }
      requestAnimationFrame(() => {
        const submitBtn = document.querySelector('#apply button[type="submit"]');
        submitBtn?.scrollIntoView({ behavior: "smooth", block: "center" });
        submitBtn?.focus({ preventScroll: true });
      });
    }
  };

  if (configError) {
    return (
      <ServerUnavailablePopup
        error={configError}
        healthUrl="/content.json"
        whatsappHref="mailto:info@gomzilifesciences.in?subject=Gomzi%20Factory%20Visit%20-%20Page%20Unavailable"
        contactLabel="Email our team"
        hasWhatsapp={false}
        onRetry={() => window.location.reload()}
        onRecovered={() => window.location.reload()}
        onContactClick={() => track("email_click", { source: "maintenance_screen" })}
      />
    );
  }

  if (!config) {
    return (
      <main className="status-screen">
        <img
          src="/images/gomzi-logo.webp"
          alt="Gomzi Lifesciences"
          width="180"
          height="66"
        />
        <p>Loading factory visit experience…</p>
      </main>
    );
  }

  return (
    <>
      <div className="scroll-progress-bar" ref={scrollProgressRef} aria-hidden="true" />
      <Header onApply={() => applyWithPrefill()} />

      <main id="main">
        {/* ==================== 1. HERO ==================== */}
        <section className="hero-section">
          <div className="container hero">
            <div className="hero-content">
              <span className="hero-kicker">
                SURAT FACTORY VISIT · BY APPLICATION ONLY
              </span>
              <h1>
                {heroHeadline.main}{" "}
                <span className="headline-accent">{heroHeadline.accent}</span>
              </h1>
              <p className="hero-subtitle">
                An Exclusive Factory Visit Experience in Surat. See how your
                product is made before you partner with us. Explore production,
                taste the flavours, test samples, and witness quality checks
                firsthand — by application only.
              </p>

              <div className="hero-cta-row">
                <a
                  href="#apply"
                  className="btn btn-red btn-lg"
                  onClick={() => applyWithPrefill()}
                >
                  Apply for a Factory Visit
                </a>
              </div>

              <p className="hero-batch-line">
                <Icon name="shield" size={16} />
                <span>
                  Limited seats per batch ·{" "}
                  {nextBatch
                    ? `Next batch: ${dateLabel(nextBatch.date)} (${nextBatch.seatsLeft} seats left)`
                    : "Every application is personally screened"}
                </span>
              </p>
            </div>

            <div className="hero-media-wrap">
              {config.heroVideoUrl ? (
                <video
                  className="hero-image"
                  autoPlay
                  muted
                  loop
                  playsInline
                  poster="/images/hero-auger-filling-real.webp"
                >
                  <source src={config.heroVideoUrl} />
                </video>
              ) : (
                <img
                  src="/images/hero-auger-filling-real.webp"
                  alt="Gomzi Lifesciences cleanroom blending and whey protein manufacturing line in Surat"
                  className="hero-image"
                  width="1330"
                  height="764"
                  loading="eager"
                  fetchpriority="high"
                />
              )}
              <div className="hero-media-badge">
                <Icon name="pin" size={15} />
                <span>Inside the Gomzi facility <small>Surat, Gujarat / India</small></span>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 2. TRUST BAR ==================== */}
        {(config.certifications?.length > 0 || config.statistics?.length > 0) && (
          <section className="trust-bar-section" aria-label="Certifications and numbers">
            <div className="container">
              {config.certifications?.length > 0 && (
                <div className="certs-marquee">
                  <div className="certs-row">
                    {config.certifications.map((cert) => (
                      <div key={cert.name} className="cert-pill">
                        <img
                          src={cert.image}
                          alt={cert.alt || `${cert.name} certification`}
                          loading="lazy"
                        />
                        <div>
                          <strong>{cert.name}</strong>
                          {cert.label && <span>{cert.label}</span>}
                        </div>
                      </div>
                    ))}
                    {config.certifications.map((cert) => (
                      <div
                        key={`clone-${cert.name}`}
                        className="cert-pill cert-pill-clone"
                        aria-hidden="true"
                      >
                        <img src={cert.image} alt="" loading="lazy" />
                        <div>
                          <strong>{cert.name}</strong>
                          {cert.label && <span>{cert.label}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {config.statistics?.length > 0 && (
                <div className="stats-grid">
                  {config.statistics.map((stat) => (
                    <CountUpStat
                      key={stat.label}
                      target={stat.target}
                      suffix={stat.suffix || ""}
                      label={stat.label}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ==================== 4. VIRTUAL FACTORY TOUR ==================== */}
        <section className="section" id="tour">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">VIRTUAL FACTORY TOUR</span>
              <h2>Step Inside Before You Travel</h2>
              <p className="section-subtitle">
                Explore every zone of our Surat supplement manufacturing
                facility — from raw material verification to flavour tasting.
              </p>
            </div>

            <div className={`tour-viewer-card${config.virtualTourVideoUrl ? " tour-viewer-video" : ""}`}>
              {config.virtualTourVideoUrl ? (
                <div className="tour-video-frame">
                  {config.virtualTourVideoUrl.includes("youtube.com") ||
                    config.virtualTourVideoUrl.includes("youtu.be") ? (
                    <iframe
                      src={config.virtualTourVideoUrl}
                      title="Gomzi Lifesciences Virtual Factory Tour"
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      preload="none"
                      poster="/images/hero-auger-filling-real.webp"
                      onPlay={() => track("video_play", { source: "virtual_tour", progress: "start" })}
                      onTimeUpdate={(e) => handleVideoProgress("virtual_tour", e.currentTarget)}
                      onEnded={(e) => handleVideoProgress("virtual_tour", e.currentTarget)}
                    >
                      <source src={config.virtualTourVideoUrl} />
                    </video>
                  )}
                </div>
              ) : (
                <div className="tour-gallery-layout">
                  <figure className="tour-photo-frame">
                    <img
                      key={`photo-${TOUR_CHAPTERS[activeChapter].id}`}
                      src={TOUR_CHAPTERS[activeChapter].image}
                      alt={TOUR_CHAPTERS[activeChapter].alt}
                      width="1330"
                      height="764"
                      loading="lazy"
                    />
                    <span className="tour-image-counter" aria-hidden="true">
                      {String(activeChapter + 1).padStart(2, "0")} / {String(TOUR_CHAPTERS.length).padStart(2, "0")}
                    </span>
                    <figcaption key={`caption-${TOUR_CHAPTERS[activeChapter].id}`} className="tour-photo-caption">
                      <span className="tour-photo-eyebrow">{TOUR_CHAPTERS[activeChapter].label}</span>
                      <strong>{TOUR_CHAPTERS[activeChapter].title}</strong>
                      <p>{TOUR_CHAPTERS[activeChapter].description}</p>
                    </figcaption>
                  </figure>
                  <nav className="tour-chapter-panel" aria-label="Factory tour chapters">
                    <div className="tour-panel-heading">
                      <span>Explore the facility</span>
                      <span>{String(activeChapter + 1).padStart(2, "0")} / {String(TOUR_CHAPTERS.length).padStart(2, "0")}</span>
                    </div>
                    <div className="tour-chapter-list">
                      {TOUR_CHAPTERS.map((chapter, idx) => (
                        <button
                          key={chapter.id}
                          type="button"
                          aria-pressed={activeChapter === idx}
                          className={`tour-chapter-button${activeChapter === idx ? " is-active" : ""}`}
                          onClick={() => selectTourChapter(idx, chapter.label)}
                        >
                          <span className="tour-chapter-number">{String(idx + 1).padStart(2, "0")}</span>
                          <img src={chapter.image} alt="" width="80" height="66" loading="lazy" />
                          <span className="tour-chapter-label">{chapter.label}</span>
                        </button>
                      ))}
                    </div>
                  </nav>
                </div>
              )}
            </div>

            <div className="centered-cta-box">
              <p className="cta-lead-text">Liked what you saw? See it live in Surat.</p>
              <a
                href="#apply"
                className="btn btn-red btn-lg"
                onClick={() => applyWithPrefill()}
              >
                Apply for a Factory Visit →
              </a>
            </div>
          </div>
        </section>

        {/* ==================== 5. THE JOURNEY BEHIND EVERY JAR ==================== */}
        <section className="section alt-bg" id="experience">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">6-STEP PRODUCTION JOURNEY</span>
              <h2>The Journey Behind Every Jar</h2>
              <p className="section-subtitle">
                Every batch follows a transparent, quality-verified path from
                imported raw material to your branded label.
              </p>
            </div>

            <div className="journey-grid">
              <div className="journey-sticky-col">
                <div className="journey-visual-card">
                  <img
                    key={PROCESS_STEPS[activeProcess].num}
                    className={[0, 1, 3, 4, 5].includes(activeProcess) ? "journey-image-inset" : undefined}
                    src={PROCESS_STEPS[activeProcess].image}
                    alt={PROCESS_STEPS[activeProcess].alt || PROCESS_STEPS[activeProcess].label}
                    width="800"
                    height="600"
                    loading="lazy"
                  />
                  <div className="journey-visual-footer">
                    <span className="benefit-tag">
                      Step {PROCESS_STEPS[activeProcess].num} of 06
                    </span>
                    <strong>{PROCESS_STEPS[activeProcess].label}</strong>
                  </div>
                </div>
              </div>

              <div className="journey-steps-col">
                {PROCESS_STEPS.map((item, idx) => (
                  <article
                    key={item.num}
                    data-process={idx}
                    className={`process-step journey-step-card${activeProcess === idx ? " is-active" : ""
                      }`}
                  >
                    <img
                      className="journey-mobile-img"
                      src={item.image}
                      alt={item.alt || item.label}
                      loading="lazy"
                    />
                    <div className="step-number">{item.num}</div>
                    <span className="journey-eyebrow">{item.label}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 6. ONE-DAY VISIT PLAN ==================== */}
        <section className="section visit-plan-section">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">ONE DAY. ONE CLEAR PATH FORWARD.</span>
              <h2>Your 1-Day Factory Experience</h2>
              <p className="section-subtitle">
                Follow a focused day from factory walkthrough to product tasting,
                packaging and a clearer launch plan.
              </p>
            </div>

            <div className="timeline-grid">
              {VISIT_TIMELINE.map((stop) => (
                <article key={stop.time} className="value-card timeline-card">
                  <div className="timeline-top">
                    <span className="timeline-icon">
                      <Icon name={stop.icon} size={22} />
                    </span>
                    <span className="timeline-day">{stop.time}</span>
                  </div>
                  <span className="timeline-step-label">{stop.theme}</span>
                  <h3>{stop.title}</h3>
                  <p className="timeline-description">{stop.description}</p>
                  <ul className="timeline-highlights">
                    {stop.highlights.map((highlight) => (
                      <li key={highlight}>
                        <Icon name="check" size={15} />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="timeline-takeaway">
                    <span>Your takeaway</span>
                    <strong>{stop.takeaway}</strong>
                  </div>
                </article>
              ))}
            </div>
            <p className="timeline-note">
              Times are indicative. Your coordinator will confirm the day's
              schedule and your batch date before you travel.
            </p>
          </div>
        </section>

        {/* ==================== PREPARE FOR THE VISIT ==================== */}
        <section className="section visit-prep-section" id="prepare">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">MAKE EVERY CONVERSATION COUNT</span>
              <h2>Come with an idea. Leave with a sharper plan.</h2>
              <p className="section-subtitle">
                You do not need every answer before you arrive. A few clear questions
                will help you use your time with the factory and formulation team well.
              </p>
            </div>

            <div className="visit-prep-layout">
              <div className="visit-prep-video-card">
                <video
                  src="/videos/glsvisit_1.mp4"
                  autoPlay={!prefersReducedMotion}
                  muted
                  loop
                  playsInline
                  controls
                  preload="metadata"
                  aria-label="Gomzi Lifesciences factory visit preview video"
                  onPlay={() =>
                    track("video_play", { source: "visit_prep", progress: "start" })
                  }
                  onTimeUpdate={(e) =>
                    handleVideoProgress("visit_prep", e.currentTarget)
                  }
                  onEnded={(e) =>
                    handleVideoProgress("visit_prep", e.currentTarget)
                  }
                />
              </div>

              <div className="visit-discussion-grid">
                {VISIT_DISCUSSIONS.map((item) => (
                  <article className="visit-discussion-card" key={item.number}>
                    <span className="visit-discussion-number">{item.number}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <div className="visit-discussion-prompt">
                      <span>A question to bring</span>
                      <strong>{item.prompt}</strong>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 8. WHO THIS IS FOR / NOT FOR ==================== */}
        <section className="section">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">SELF-SCREENING GUIDE</span>
              <h2>Who This Visit Is Built For</h2>
              <p className="section-subtitle">
                We keep batches small so every visitor gets real time with our team.
              </p>
            </div>

            <div className="audience-two-col">
              <div className="value-card audience-card-for">
                <div className="audience-card-head">
                  <span className="audience-badge-yes">
                    <Icon name="check" size={18} />
                  </span>
                  <h3>This Visit Is For</h3>
                </div>
                <ul className="audience-list">
                  {[
                    "Gym owners ready to launch a house protein line",
                    "Distributors & retailers expanding into private label",
                    "Fitness creators & influencers building a brand",
                    "Existing supplement brands seeking new R&D / manufacturing",
                    "D2C sellers scaling sports nutrition SKUs",
                    "Serious entrepreneurs ready to start a protein brand",
                  ].map((item) => (
                    <li key={item}>
                      <Icon name="check" size={17} className="list-icon-yes" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="value-card audience-card-not">
                <div className="audience-card-head">
                  <span className="audience-badge-no">
                    <Icon name="xCircle" size={18} />
                  </span>
                  <h3>Not Suitable For</h3>
                </div>
                <ul className="audience-list">
                  {[
                    "Individual retail buyers looking for single jars",
                    "Students seeking free samples or college tours",
                    "Casual sightseeing or 'just curious' visits",
                  ].map((item) => (
                    <li key={item}>
                      <Icon name="xCircle" size={17} className="list-icon-no" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <p className="audience-note">
                  Still exploring? Start with our Virtual Factory Tour above before
                  applying for an on-site slot.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 9. TESTIMONIALS & BRANDS LAUNCHED ==================== */}
        {(config.testimonials?.length > 0 ||
          config.beforeAfterStories?.length > 0 ||
          config.clientBrands?.length > 0) && (
            <section className="section alt-bg">
              <div className="container">
                <div className="section-header">
                  <span className="hero-kicker center-kicker">SOCIAL PROOF</span>
                  <h2>Founders Who Visited &amp; Launched</h2>
                </div>

                {config.beforeAfterStories?.length > 0 && (
                  <div className="before-after-grid">
                    {config.beforeAfterStories.map((story) => (
                      <article
                        key={`${story.brand}-${story.visited}`}
                        className="before-after-card"
                      >
                        <span className="benefit-tag">
                          Visited in {story.visited} → Launched in {story.launched}
                        </span>
                        <h3>{story.brand}</h3>
                        {story.summary && <p>{story.summary}</p>}
                      </article>
                    ))}
                  </div>
                )}

                {config.testimonials?.length > 0 && (
                  <div className="value-grid">
                    {config.testimonials.map((t) => (
                      <article key={t.name} className="value-card">
                        {t.video && (
                          <video
                            className="testimonial-video"
                            controls
                            preload="none"
                            poster={t.poster}
                          >
                            <source src={t.video} />
                            {t.captions && (
                              <track
                                kind="captions"
                                src={t.captions}
                                srcLang="en"
                                label="English"
                                default
                              />
                            )}
                          </video>
                        )}
                        {t.timelineBadge && (
                          <span className="benefit-tag">{t.timelineBadge}</span>
                        )}
                        <p>“{t.quote}”</p>
                        <strong className="testimonial-author">{t.name}</strong>
                        <span className="testimonial-brand">{t.brand}</span>
                      </article>
                    ))}
                  </div>
                )}

                {config.clientBrands?.length > 0 && (
                  <div className="brand-wall-grid">
                    {config.clientBrands.map((b) => (
                      <img
                        key={b.name}
                        src={b.image}
                        alt={b.name}
                        loading="lazy"
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

        {/* ==================== 10. NEXT VISIT BATCHES ==================== */}
        <section className="section" id="batches">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">LIMITED SEATS PER BATCH</span>
              <h2>Next Visit Batches</h2>
              <p className="section-subtitle">
                {batches.length > 0
                  ? "Click an open batch below to pre-select your preferred start date in the application form."
                  : "Share your preferred dates in the form. Our coordinator will confirm the next open batch."}
              </p>
            </div>

            {batches.length > 0 ? (
              <div className="batches-grid">
                {batches.slice(0, 4).map((b) => {
                  const isClosed = b.seatsLeft === 0 || b.status === "closed";
                  const statusText = isClosed
                    ? "Full"
                    : b.seatsLeft <= 3
                      ? "Few left"
                      : "Open";
                  const dayName = new Date(
                    `${b.date}T12:00:00+05:30`,
                  ).toLocaleDateString("en-IN", {
                    weekday: "long",
                    timeZone: "Asia/Kolkata",
                  });

                  return (
                    <a
                      key={b.id}
                      href={isClosed ? undefined : "#apply"}
                      aria-disabled={isClosed}
                      className={`value-card batch-card${isClosed ? " is-full" : ""
                        }${b.id === nextBatch?.id ? " is-next" : ""}`}
                      onClick={(e) => {
                        if (isClosed) {
                          e.preventDefault();
                          return;
                        }
                        applyWithPrefill(b.id);
                        track("batch_card_click", { batch_id: b.id });
                      }}
                    >
                      <div className="batch-top">
                        <span
                          className={`batch-pill ${isClosed
                            ? "pill-full"
                            : b.seatsLeft <= 3
                              ? "pill-low"
                              : "pill-open"
                            }`}
                        >
                          {statusText}
                        </span>
                        <span className="batch-day">{dayName}</span>
                      </div>
                      <h3>{dateLabel(b.date)}</h3>
                      <p className="batch-seats-text">
                        {isClosed
                          ? "0 seats left"
                          : `${b.seatsLeft} of ${b.capacity} seats left`}
                      </p>
                    </a>
                  );
                })}
              </div>
            ) : (
              <div className="value-card batch-empty-card">
                <div>
                  <h3>Next batch dates are updated by our team</h3>
                  <p>
                    Submit your application with your preferred start dates below and our
                    coordinator will share the upcoming open Surat batch slots.
                  </p>
                </div>
                <a
                  href="#apply"
                  className="btn btn-red btn-lg"
                  onClick={() => applyWithPrefill()}
                >
                  Apply for a Factory Visit
                </a>
              </div>
            )}
          </div>
        </section>

        {/* ==================== 11. APPLICATION FORM (3 STEPS) ==================== */}
        <ApplicationForm
          config={config}
          form={form}
          step={step}
          errors={errors}
          submitError={submitError}
          submitting={submitting}
          receipt={receipt}
          openBatches={openBatches}
          today={today}
          dateLabel={dateLabel}
          otpSent={otpSent}
          otp={otp}
          setOtp={setOtp}
          verification={verification}
          otpBusy={otpBusy}
          otpMessage={otpMessage}
          formHeadingRef={formHeadingRef}
          hasSavedDraft={hasSavedDraft}
          onDismissDraft={() => setHasSavedDraft(false)}
          onDiscardDraft={discardDraft}
          onUpdate={updateField}
          onVerifyPhone={handleVerifyPhone}
          onChangeStep={changeStep}
          onSubmit={handleSubmit}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          onOpenTour={openTour}
          getWhatsappHref={getWhatsappHref}
          manualEntry={manualEntry}
          onManualEntryChange={setManualEntry}
          onServerUnavailable={reportServerUnavailable}
        />

        {/* ==================== 12. WHAT HAPPENS AFTER YOU APPLY ==================== */}
        <section className="section after-steps-section">
          <div className="container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">CLEAR PROCESS</span>
              <h2>What Happens After You Apply</h2>
            </div>

            <div className="after-steps-grid">
              {[
                {
                  num: "01",
                  title: "Apply (2 min)",
                  text: "Fill out the 3-step application with your brand plan and preferred start dates.",
                },
                {
                  num: "02",
                  title: "Our team calls you (within 24 hrs)",
                  text: "A specialist reviews your goals, product plans, and confirms batch suitability.",
                },
                {
                  num: "03",
                  title: "Visit confirmed on WhatsApp",
                  text: "Receive your visit date, one-day schedule, factory address and coordinator contact.",
                },
                {
                  num: "04",
                  title: "Your 1-day visit",
                  text: "Explore production, quality, formulation and packaging before reviewing your branded jar concept.",
                },
              ].map((item) => (
                <div key={item.num} className="value-card after-step-card">
                  <div className="value-number">{item.num}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== 13. FAQ ==================== */}
        <section className="section alt-bg" id="faq">
          <div className="container faq-container">
            <div className="section-header">
              <span className="hero-kicker center-kicker">COMMON QUESTIONS</span>
              <h2>Frequently Asked Questions</h2>
            </div>

            <div className="faq-accordion">
              {faqs.map(([question, answer]) => (
                <details key={question} className="faq-item">
                  <summary className="faq-question">
                    <span>{question}</span>
                    <Icon name="chevron" size={18} className="faq-chevron" />
                  </summary>
                  <p className="faq-answer">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== 14. FINAL CTA BANNER ==================== */}
        <section className="section final-cta-section">
          <div className="container">
            <div className="final-cta-box">
              <span className="hero-kicker center-kicker">
                SEE IT. TASTE IT. LEAVE WITH YOUR BRAND PLAN.
              </span>
              <h2>
                {nextBatch
                  ? `Seats for ${dateLabel(nextBatch.date)} are filling up.`
                  : "Small batches, personally screened."}
              </h2>
              <p>
                Apply now for our screened Surat factory visit or connect with our
                team on WhatsApp if you have questions first.
              </p>
              <div className="final-cta-buttons">
                <a
                  href="#apply"
                  className="btn btn-red btn-lg"
                  onClick={() => applyWithPrefill()}
                >
                  Apply for a Factory Visit
                </a>
                <a
                  href={getWhatsappHref()}
                  className="btn btn-green btn-lg"
                  target={config.whatsappNumber ? "_blank" : undefined}
                  rel={config.whatsappNumber ? "noopener noreferrer" : undefined}
                  onClick={() =>
                    track(config.whatsappNumber ? "whatsapp_click" : "email_click")
                  }
                >
                  <Icon name={config.whatsappNumber ? "whatsapp" : "mail"} size={18} />
                  {contactButtonLabel}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer
        config={config}
        onOpenPrivacy={() => setPrivacyOpen(true)}
        onOpenCookieSettings={() => setCookieOpenTrigger((c) => c + 1)}
      />
      <CookieConsent openTrigger={cookieOpenTrigger} />
      <BookSlotPopup
        nextBatch={nextBatch}
        dateLabel={dateLabel}
        onBook={applyWithPrefill}
        paused={tourModalOpen || privacyOpen || Boolean(serverError)}
      />
      <ServerUnavailablePopup
        error={serverError}
        healthUrl={serverHealthUrl}
        whatsappHref={getWhatsappHref(
          "Hi, the factory visit page server seems unavailable right now. I'd like help applying for a visit.",
        )}
        contactLabel={
          config.whatsappNumber ? "Message us on WhatsApp" : "Email our team"
        }
        hasWhatsapp={Boolean(config.whatsappNumber)}
        onRetry={handleServerErrorRetry}
        onRecovered={() => setServerError(null)}
        onClose={serverError?.context === "server" ? undefined : () => setServerError(null)}
        onContactClick={() =>
          track(config.whatsappNumber ? "whatsapp_click" : "email_click", {
            source: "maintenance_screen",
          })
        }
      />

      {/* ==================== ALWAYS-ON CONTACT ==================== */}
      <div className="floating-action-container">
        <a
          href={getWhatsappHref()}
          className="floating-enquire-btn"
          aria-label={contactButtonLabel}
          title={contactButtonLabel}
          target={config.whatsappNumber ? "_blank" : undefined}
          rel={config.whatsappNumber ? "noopener noreferrer" : undefined}
          onClick={() =>
            track(config.whatsappNumber ? "whatsapp_click" : "email_click")
          }
        >
          <Icon name={config.whatsappNumber ? "whatsapp" : "mail"} size={26} />
        </a>
      </div>

      <div className="mobile-sticky-bar">
        <a
          href="#apply"
          className="btn btn-red full-width"
          onClick={() => applyWithPrefill()}
        >
          Apply for a Factory Visit
        </a>
        <a
          href={getWhatsappHref()}
          className="mobile-wa-btn"
          aria-label={contactButtonLabel}
          target={config.whatsappNumber ? "_blank" : undefined}
          rel={config.whatsappNumber ? "noopener noreferrer" : undefined}
          onClick={() =>
            track(config.whatsappNumber ? "whatsapp_click" : "email_click")
          }
        >
          <Icon name={config.whatsappNumber ? "whatsapp" : "mail"} size={22} />
        </a>
      </div>

      {/* ==================== MODALS ==================== */}
      {tourModalOpen && (
        <Modal
          title="Virtual Factory Tour"
          onClose={() => setTourModalOpen(false)}
          className="tour-modal"
        >
          <span className="hero-kicker">VIRTUAL FACTORY TOUR</span>
          <h2>Inside Gomzi Lifesciences, Surat</h2>
          {config.virtualTourVideoUrl ? (
            <div className="tour-video-frame modal-video-frame">
              {config.virtualTourVideoUrl.includes("youtube.com") ||
                config.virtualTourVideoUrl.includes("youtu.be") ? (
                <iframe
                  src={config.virtualTourVideoUrl}
                  title="Virtual Factory Tour"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video
                  controls
                  autoPlay
                  playsInline
                  onPlay={() => track("video_play", { source: "tour_modal", progress: "start" })}
                  onTimeUpdate={(e) => handleVideoProgress("tour_modal", e.currentTarget)}
                  onEnded={(e) => handleVideoProgress("tour_modal", e.currentTarget)}
                >
                  <source src={config.virtualTourVideoUrl} />
                </video>
              )}
            </div>
          ) : (
            <div className="modal-gallery-preview">
              <img
                key={TOUR_CHAPTERS[activeChapter].id}
                src={TOUR_CHAPTERS[activeChapter].image}
                alt={TOUR_CHAPTERS[activeChapter].alt}
              />
              <div className="tour-controls-row">
                <div className="chapter-tabs modal-chapter-tabs" role="tablist" aria-label="Factory tour chapters">
                  {TOUR_CHAPTERS.map((ch, idx) => (
                    <button
                      key={ch.id}
                      type="button"
                      role="tab"
                      aria-selected={activeChapter === idx}
                      className={`filter-tab${activeChapter === idx ? " active" : ""}`}
                      onClick={() => selectTourChapter(idx, ch.label)}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
              </div>
              <p className="modal-chapter-desc">
                <strong>{TOUR_CHAPTERS[activeChapter].title}:</strong>{" "}
                {TOUR_CHAPTERS[activeChapter].description}
              </p>
            </div>
          )}
          <div className="modal-cta-footer">
            <a
              href="#apply"
              className="btn btn-red btn-lg full-width"
              onClick={() => {
                setTourModalOpen(false);
                applyWithPrefill();
              }}
            >
              Liked what you saw? Apply for a Factory Visit
            </a>
          </div>
        </Modal>
      )}

      {privacyOpen && (
        <Modal title="Privacy Policy" onClose={() => setPrivacyOpen(false)}>
          <span className="hero-kicker">PRIVACY &amp; DATA PROTECTION</span>
          <h2>Privacy Notice</h2>
          <p>
            Your application details are used strictly to screen your factory visit
            request, coordinate your visit, and send WhatsApp/email updates you
            consent to receive.
          </p>
          <p>
            Unsent form drafts stay in your browser tab&apos;s session storage only.
            Other clients&apos; brands are never shown without written permission.
          </p>
          <p>
            To update or delete your information, email{" "}
            <a href={`mailto:${config.email}`}>{config.email}</a>.
          </p>
          {config.privacyUrl && (
            <a
              href={config.privacyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline"
            >
              Read Full Privacy Policy
            </a>
          )}
        </Modal>
      )}

    </>
  );
}
