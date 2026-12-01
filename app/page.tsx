"use client";

import dynamic from "next/dynamic";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { motion, Variants, useScroll, useTransform } from "framer-motion";
import Footer from "@/components/Footer";
import { quoteTranslate, type QuoteLocale } from "@/lib/quote-i18n";
import HeroLens from "@/components/HeroLens";

const ChatAssistant = dynamic(() => import("@/components/ChatAssistant"), {
  ssr: false,
  loading: () => null,
});

type ServiceType =
  | "Regular Home Cleaning"
  | "Deep Cleaning"
  | "Airbnb Turnover Cleaning"
  | "Move In / Move Out Cleaning"
  | "After-party Cleanup";

type PropertyType =
  | "Studio"
  | "1 Bedroom Apartment"
  | "2 Bedroom Apartment"
  | "3 Bedroom Apartment"
  | "Villa / Large Home"
  | "Holiday Home";

type FrequencyType =
  | "One-time"
  | "Weekly"
  | "Bi-weekly"
  | "Monthly"
  | "Not sure yet";

type LanguageType = "Turkish" | "English" | "Russian";

const TERMS_VERSION = "2026-12-01";
const PRIVACY_VERSION = "2026-12-01";

type FormState = {
  fullName: string;
  email: string;
  whatsapp: string;
  preferredLanguage: LanguageType;
  location: string;
  fullAddress: string;
  serviceType: ServiceType;
  propertyType: PropertyType;
  bathrooms: string;
  propertySize: string;
  propertyCondition: string;
  floorNumber: string;
  elevator: string;
  frequency: FrequencyType;
  preferredDate: string;
  preferredTime: string;
  dateFlexibility: string;
  furnished: string;
  pets: string;
  suppliesNeeded: string;
  extraTasks: string[];
  sofaDetails: string;
  sofaType: string;
  sofaSeats: string;
  armchairCount: string;
  curtainCount: string;
  curtainType: string;
  mattressCount: string;
  mattressSizes: string;
  singleMattressCount: string;
  doubleMattressCount: string;
  kingMattressCount: string;
  allergies: string;
  parkingAvailable: string;
  accessDetails: string;
  specialNotes: string;
  termsAccepted: boolean;
  website: string;
  formStartedAt: number;
};

const serviceCards = [
  {
    title: "Regular Home Cleaning",
    href: "/apartment-cleaning-antalya",
    description:
      "Ongoing cleaning for apartments, private residences, and second homes.",
    icon: "🏡",
  },
  {
    title: "Deep Cleaning",
    href: "/deep-cleaning-antalya",
    description:
      "A more detailed reset when your home needs extra care and attention.",
    icon: "✨",
  },
  {
    title: "Airbnb Turnover Cleaning",
    href: "/airbnb-cleaning-antalya",
    description:
      "Fast, presentation-focused cleaning between guest stays and check-ins.",
    icon: "🛏️",
  },
  {
    title: "Move In / Move Out Cleaning",
    href: "/move-in-move-out-cleaning-antalya",
    description:
      "Detailed cleaning for property transitions, handovers, and fresh starts.",
    icon: "🧳",
  },
  {
    title: "After-party Cleanup",
    href: "/#quote-form",
    description:
      "Fast recovery cleaning after gatherings, events, and extra mess.",
    icon: "🥂",
  },
  {
    title: "Holiday Home Cleaning",
    href: "/villa-cleaning-antalya",
    description:
      "Ideal for owners who want their Antalya property kept guest-ready and elegant.",
    icon: "🌿",
  },
];

const extraTaskOptions = [
  "Interior windows",
  "Exterior windows (where safely accessible)",
  "Balcony / terrace",
  "Inside fridge",
  "Inside oven",
  "Inside kitchen cupboards & drawers (empty, clean & replace contents)",
  "Sofa & armchair deep cleaning",
  "Curtain cleaning",
  "Mattress deep cleaning",
  "Linen change",
  "Ironing",
  "After-party extra mess",
];

function extraTaskLabel(task: string, serviceType: ServiceType) {
  if (task === "Sofa & armchair deep cleaning") {
    return "Machine sofa & armchair washing — optional specialist extra";
  }
  if (task === "Mattress deep cleaning") {
    return "Machine mattress washing — optional specialist extra";
  }
  if (task === "Curtain cleaning" && serviceType === "Deep Cleaning") {
    return "Curtain removal, washing & rehanging — included";
  }
  if (task === "Curtain cleaning") {
    return "Curtain removal, washing & rehanging";
  }
  return task;
}

const trustBadges = [
  "Multilingual support & written coordination",
  "A real point of contact before, during & after",
  "Secure Stripe payment",
];

const quoteReasons = [
  {
    title: "Clear expectations before anyone arrives",
    text: "We turn your request into a written scope, confirm timing and extras, and explain what has — and has not — been agreed before the appointment.",
  },
  {
    title: "One accountable point of contact",
    text: "The cleaning is delivered by an independent local provider, but you do not have to manage the relationship alone. CleanNestPro remains your contact from quote to follow-up.",
  },
  {
    title: "Professional recovery when details are missed",
    text: "Cleaning is human work and small details can occasionally be overlooked. We listen, review feedback with the provider, and coordinate a fair next step instead of leaving you to resolve it alone.",
  },
];

const processSteps = [
  {
    step: "01",
    title: "Tell us what matters",
    text: "Share the property, preferred timing, priorities, and any details you do not want overlooked. Your preferred date remains a request until confirmed.",
  },
  {
    step: "02",
    title: "We coordinate the local delivery",
    text: "We check suitable independent providers, align the scope, clarify extras, and bring the available option back to you in writing.",
  },
  {
    step: "03",
    title: "You approve with clarity",
    text: "You see the proposed date, agreed scope, and final price before paying. There is no obligation to accept an option that does not work for you.",
  },
  {
    step: "04",
    title: "We stay involved afterwards",
    text: "After confirmation, we remain your point of contact. If something needs clarification or review, you come back to us — not into a chain of disconnected local calls.",
  },
];

const lifestylePanels = [
  {
    eyebrow: "Before the visit",
    title: "Clarity replaces guesswork",
    text: "We organise the request, timing, access details, priorities, and agreed extras in writing so the appointment begins with a shared understanding.",
    image: "/luxury-villa-cleaning.jpg",
    alt: "Luxury villa in Antalya prepared for premium home cleaning service",
  },
  {
    eyebrow: "During the visit",
    title: "You are encouraged to speak up",
    text: "When possible, point out priorities or anything you notice during the visit or at handover. Small details can be corrected most easily while the team is still on site.",
    image: "/bathroom-toiletries.jpg",
    alt: "Elegant bathroom toiletries and towels in a premium Antalya property",
  },
  {
    eyebrow: "After the visit",
    title: "Feedback is met with ownership",
    text: "If the result raises a concern, we review it constructively with the local provider and coordinate a proportionate solution. Good service is also about what happens when something is not perfect.",
    image: "/guest-ready-bedroom.jpg",
    alt: "Guest-ready premium bedroom in a holiday home in Antalya",
  },
];

const faqs = [
  {
    q: "How does the CleanNestPro service work?",
    a: "CleanNestPro is a UK-based cleaning coordination service for international clients in Antalya. Independent local providers perform the on-site work. We manage the customer experience around it: requirements, availability, written scope, quote, secure payment, multilingual communication, confirmation and follow-up.",
  },
  {
    q: "Who carries out the cleaning and who do I contact?",
    a: "The on-site cleaning is performed by an independent local service partner. Your booking and payment remain with CleanNestPro, and we remain your point of contact before, during and after the appointment — including when feedback needs to be reviewed or a reasonable solution coordinated.",
  },
  {
    q: "What makes the CleanNestPro experience different?",
    a: "We make arranging cleaning easier for international clients: communication in English, Turkish or Russian, a written scope and confirmed price, booking updates, secure payment and one point of contact for follow-up. Independent local providers deliver the agreed cleaning. We review concerns with the provider, but individual cleaning outcomes depend on the property and agreed scope.",
  },
  {
    q: "What should I do if I notice a missed detail?",
    a: "Please point it out during the visit or at handover whenever possible, because small details are easiest to correct while the team is still on site. If you notice something later, contact CleanNestPro promptly with a short explanation and, where useful, photos. We will review the feedback with the provider and coordinate a proportionate next step.",
  },
  {
    q: "Which areas in Antalya do you currently cover?",
    a: "We currently focus on selected areas in Antalya. Send your location in the quote form and we will make reasonable efforts to check suitable local provider availability before offering any booking option.",
  },
  {
    q: "Do you offer cleaning for Airbnb and holiday homes?",
    a: "Yes. Airbnb turnover cleaning and holiday home cleaning are part of the service. We can also note guest timing, access details, and linen-related needs in your request.",
  },
  {
    q: "Can the cleaner bring supplies?",
    a: "Yes. You can select this in the quote form if you would like cleaning supplies to be brought by the cleaner.",
  },
  {
    q: "Do you support international clients?",
    a: "Yes. The service is designed with expats, international residents, and holiday homeowners in mind, with support in English, Turkish, and Russian.",
  },
  {
    q: "How is pricing confirmed?",
    a: "The range shown on the page is indicative. Final pricing is confirmed only after we review your property details, requested extras, preferred timing, flexibility, and current local provider availability.",
  },
  {
    q: "How do I request a quote?",
    a: "Complete the quote form with the property type, preferred date, date flexibility, and any useful notes. This is an availability and quote request, not a confirmed booking. We then review the request and email you with any suitable option or alternatives we are able to source.",
  },
  {
    q: "How do I pay and confirm my booking?",
    a: "We first make reasonable efforts to source a suitable local provider and email you the proposed date, written scope, and final price. If you choose that option, we send a secure Stripe payment link. Your booking is confirmed only after you accept the option, complete payment, and receive our written booking confirmation.",
  },
  {
    q: "Is my preferred date guaranteed?",
    a: "Your selected date is your first preference, not a guaranteed appointment. Availability depends on independent local providers. We will make reasonable efforts to find a suitable option and may suggest alternative dates or times. You are free to accept or decline them, and there is nothing to pay unless you choose an option.",
  },
  {
    q: "What happens if CleanNestPro cannot provide the booked service?",
    a: "If a confirmed provider later becomes unavailable, we will make reasonable efforts to coordinate a suitable replacement or offer alternative dates. If we cannot do so, or the alternatives do not work for you, we will issue a full refund of the amount paid for the affected booking.",
  },
  {
    q: "What is the cancellation policy?",
    a: "Customer cancellations made at least 48 hours before the confirmed appointment are eligible for a full refund. Cancellations made 24 to 48 hours before the appointment are eligible for a 50% refund. Cancellations within 24 hours may not be refundable because the independent provider and time slot have already been reserved.",
  },
];

const createInitialState = (): FormState => ({
  fullName: "",
  email: "",
  whatsapp: "",
  preferredLanguage: "English",
  location: "",
  fullAddress: "",
  serviceType: "Regular Home Cleaning",
  propertyType: "1 Bedroom Apartment",
  bathrooms: "1",
  propertySize: "",
  propertyCondition: "Normally maintained",
  floorNumber: "",
  elevator: "Yes",
  frequency: "One-time",
  preferredDate: "",
  preferredTime: "",
  dateFlexibility: "Flexible by 3 days",
  furnished: "Yes",
  pets: "No",
  suppliesNeeded: "No",
  extraTasks: [],
  sofaDetails: "",
  sofaType: "L-shaped / corner sofa",
  sofaSeats: "4",
  armchairCount: "0",
  curtainCount: "",
  curtainType: "",
  mattressCount: "",
  mattressSizes: "",
  singleMattressCount: "0",
  doubleMattressCount: "0",
  kingMattressCount: "0",
  allergies: "",
  parkingAvailable: "Not sure",
  accessDetails: "",
  specialNotes: "",
  termsAccepted: false,
  website: "",
  formStartedAt: Date.now(),
});

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const softReveal: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const staggerWrap: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
    },
  },
};

// ─────────────────────────────────────────────────────────────
// Indicative pricing calibration — July 2026
//
// First completed local supplier reference (Hasan Bey):
//   • Deep cleaning: 7,000 TRY + VAT
//   • Sofa / upholstery cleaning: 3,000 TRY + VAT
//   • Mattress cleaning: 3,000 TRY + VAT
//   • Curtain removal, washing and rehanging: included in that deep-clean scope
//   • Combined supplier invoice: approximately 16,000 TRY including VAT
//
// These figures are supplier-cost references, not customer promises. The live
// customer quote still depends on property size, condition, exact quantities,
// access, date and current provider availability. REFERENCE_EUR_TRY_RATE is a
// maintainable operational reference rather than a live FX feed.
//
// CUSTOMER_RECOVERY_FACTOR leaves room for Stripe/FX costs, coordination and a
// target contribution margin. Final prices are always reviewed manually.
// ─────────────────────────────────────────────────────────────

const FALLBACK_EUR_TRY_RATE = 53;
const TURKISH_VAT_MULTIPLIER = 1.2;
const CUSTOMER_RECOVERY_FACTOR = 0.76;
// The completed job total was 16,000 TRY all-in versus 15,600 TRY from the
// itemised supplier prices. This small factor absorbs meals/rounding without
// showing a separate surprise fee to the customer.
const SUPPLIER_ALL_IN_FACTOR = 16000 / 15600;

function managedPriceFromSupplierTry(
  supplierPriceTryExVat: number,
  eurTryRate: number,
) {
  return (
    (supplierPriceTryExVat * TURKISH_VAT_MULTIPLIER * SUPPLIER_ALL_IN_FACTOR) /
    eurTryRate /
    CUSTOMER_RECOVERY_FACTOR
  );
}

const MAX_PROPERTY_PHOTOS = 5;
const MAX_PHOTO_BYTES = 700 * 1024;
const MAX_TOTAL_PHOTO_BYTES = 3.5 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

async function compressPropertyPhoto(file: File): Promise<File> {
  if (!ALLOWED_PHOTO_TYPES.has(file.type)) {
    throw new Error(`${file.name}: please choose a JPG, PNG or WebP image.`);
  }

  const sourceUrl = URL.createObjectURL(file);

  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = document.createElement("img");
      element.onload = () => resolve(element);
      element.onerror = () =>
        reject(new Error(`${file.name}: the image could not be read.`));
      element.src = sourceUrl;
    });

    const maxDimension = 1600;
    const scale = Math.min(
      1,
      maxDimension / Math.max(image.width, image.height),
    );
    const width = Math.max(1, Math.round(image.width * scale));
    const height = Math.max(1, Math.round(image.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    if (!context)
      throw new Error(`${file.name}: the image could not be processed.`);

    context.drawImage(image, 0, 0, width, height);

    let quality = 0.78;
    let blob: Blob | null = null;

    while (quality >= 0.48) {
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= MAX_PHOTO_BYTES) break;
      quality -= 0.08;
    }

    if (!blob || blob.size > MAX_PHOTO_BYTES) {
      throw new Error(`${file.name}: the compressed image is still too large.`);
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "property-photo";
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}

function parsePositiveCount(value: string, fallback = 1) {
  const parsed = Number.parseInt(value.match(/\d+/)?.[0] ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function estimateCurtainCleaning(data: FormState): [number, number] {
  const count = parsePositiveCount(data.curtainCount);
  const type = data.curtainType.toLowerCase();

  // The first completed supplier job included curtain removal, washing and
  // rehanging inside the deep-cleaning package. Standalone curtain pricing has
  // not yet been isolated, so this remains deliberately broad and is reviewed.
  const baseMin = count <= 2 ? 55 : 70 + (count - 2) * 12;
  const baseMax = count <= 2 ? 90 : 105 + (count - 2) * 18;
  const heavyMultiplier = /blackout|roller|roman|heavy|lined/.test(type)
    ? 1.25
    : 1;

  return [baseMin * heavyMultiplier, baseMax * heavyMultiplier];
}

function safeCount(value: string) {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function estimateMattressCleaning(
  data: FormState,
  eurTryRate: number,
): [number, number] {
  // The completed supplier job charged 3,000 TRY ex-VAT for two mattresses:
  // one single and one double. It was not a per-mattress price.
  const supplierTry =
    safeCount(data.singleMattressCount) * 1200 +
    safeCount(data.doubleMattressCount) * 1800 +
    safeCount(data.kingMattressCount) * 2000;
  const reference = managedPriceFromSupplierTry(supplierTry, eurTryRate);
  return [reference * 0.95, reference * 1.08];
}

function estimateSofaCleaning(
  data: FormState,
  eurTryRate: number,
): [number, number] {
  const seats = Math.max(2, safeCount(data.sofaSeats));
  let supplierTry = 0;

  if (data.sofaType === "L-shaped / corner sofa") supplierTry = 2200;
  else if (data.sofaType === "Large modular / sectional") supplierTry = 2600;
  else if (data.sofaType === "Sofa bed") supplierTry = 1500;
  else supplierTry = seats <= 2 ? 1000 : seats === 3 ? 1300 : 1600;

  supplierTry += safeCount(data.armchairCount) * 400;
  const reference = managedPriceFromSupplierTry(supplierTry, eurTryRate);
  return [reference * 0.95, reference * 1.08];
}

function estimateQuote(data: FormState, eurTryRate: number) {
  let baseMin = 0;
  let baseMax = 0;

  switch (data.propertyType) {
    case "Studio":
      baseMin = 50;
      baseMax = 65;
      break;
    case "1 Bedroom Apartment":
      baseMin = 60;
      baseMax = 78;
      break;
    case "2 Bedroom Apartment":
      baseMin = 75;
      baseMax = 95;
      break;
    case "3 Bedroom Apartment":
      baseMin = 95;
      baseMax = 120;
      break;
    case "Villa / Large Home":
      baseMin = 180;
      baseMax = 320;
      break;
    case "Holiday Home":
      baseMin = 95;
      baseMax = 130;
      break;
  }

  let min = baseMin;
  let max = baseMax;

  if (data.serviceType === "Deep Cleaning") {
    const deepReference = managedPriceFromSupplierTry(7000, eurTryRate);
    const scaleByProperty: Record<PropertyType, number> = {
      Studio: 0.65,
      "1 Bedroom Apartment": 0.78,
      "2 Bedroom Apartment": 1,
      "3 Bedroom Apartment": 1.15,
      "Villa / Large Home": 1.45,
      "Holiday Home": 1.1,
    };
    const reference = deepReference * scaleByProperty[data.propertyType];
    min = Math.max(min * 1.35, reference * 0.9);
    max = Math.max(max * 1.5, reference * 1.1);
  } else if (data.serviceType === "Airbnb Turnover Cleaning") {
    min *= 1.05;
    max *= 1.2;
  } else if (data.serviceType === "Move In / Move Out Cleaning") {
    min *= 1.35;
    max *= 1.55;
  } else if (data.serviceType === "After-party Cleanup") {
    min *= 1.15;
    max *= 1.4;
  }

  if (data.suppliesNeeded === "Yes") {
    min += 5;
    max += 8;
  }

  const bundleTasks = new Set([
    "Interior windows",
    "Balcony / terrace",
    "Inside fridge",
    "Inside oven",
    "Inside kitchen cupboards & drawers (empty, clean & replace contents)",
  ]);
  const bundleCount = data.extraTasks.filter((task) =>
    bundleTasks.has(task),
  ).length;

  if (bundleCount > 0) {
    const deepStyleService =
      data.serviceType === "Deep Cleaning" ||
      data.serviceType === "Move In / Move Out Cleaning";
    const included = deepStyleService ? 2 : 0;
    const chargeable = Math.max(0, bundleCount - included);
    min += (deepStyleService ? 8 : 10) + chargeable * 4;
    max += (deepStyleService ? 14 : 16) + chargeable * 7;
  }

  const extraPrices: Record<string, [number, number]> = {
    "Exterior windows (where safely accessible)": [8, 14],
    "Linen change": [5, 8],
    Ironing: [10, 18],
    "After-party extra mess": [18, 30],
  };

  for (const task of data.extraTasks) {
    if (
      task === "Sofa & armchair deep cleaning" ||
      task === "Curtain cleaning" ||
      task === "Mattress deep cleaning" ||
      bundleTasks.has(task)
    ) {
      continue;
    }
    const [extraMin, extraMax] = extraPrices[task] ?? [7, 12];
    min += extraMin;
    max += extraMax;
  }

  if (data.propertyCondition === "Needs extra attention") {
    min *= 1.06;
    max *= 1.1;
  } else if (data.propertyCondition === "Heavily soiled") {
    min *= 1.14;
    max *= 1.22;
  } else if (data.propertyCondition === "Empty / recently renovated") {
    min *= 1.08;
    max *= 1.15;
  }

  const sizeM2 = Number.parseInt(data.propertySize.match(/\d+/)?.[0] ?? "", 10);
  const typicalSize: Record<PropertyType, number> = {
    Studio: 40,
    "1 Bedroom Apartment": 65,
    "2 Bedroom Apartment": 100,
    "3 Bedroom Apartment": 135,
    "Villa / Large Home": 220,
    "Holiday Home": 140,
  };
  if (
    Number.isFinite(sizeM2) &&
    sizeM2 > typicalSize[data.propertyType] * 1.15
  ) {
    const oversizeRatio = Math.min(
      0.18,
      (sizeM2 / typicalSize[data.propertyType] - 1) * 0.3,
    );
    min *= 1 + oversizeRatio * 0.7;
    max *= 1 + oversizeRatio;
  }

  const bathroomCount =
    data.bathrooms === "4+" ? 4 : Number.parseInt(data.bathrooms, 10);
  if (Number.isFinite(bathroomCount) && bathroomCount > 1) {
    min += (bathroomCount - 1) * 7;
    max += (bathroomCount - 1) * 10;
  }

  if (data.frequency === "Weekly" || data.frequency === "Bi-weekly") {
    min *= 0.83;
    max *= 0.86;
  } else if (data.frequency === "Monthly") {
    min *= 0.92;
    max *= 0.95;
  }

  if (data.extraTasks.includes("Sofa & armchair deep cleaning")) {
    const [sofaMin, sofaMax] = estimateSofaCleaning(data, eurTryRate);
    min += sofaMin;
    max += sofaMax;
  }

  if (data.extraTasks.includes("Curtain cleaning")) {
    const includedInDeepScope = data.serviceType === "Deep Cleaning";
    if (!includedInDeepScope) {
      const [curtainMin, curtainMax] = estimateCurtainCleaning(data);
      min += curtainMin;
      max += curtainMax;
    }
  }

  if (data.extraTasks.includes("Mattress deep cleaning")) {
    const [mattressMin, mattressMax] = estimateMattressCleaning(
      data,
      eurTryRate,
    );
    min += mattressMin;
    max += mattressMax;
  }

  min = Math.max(35, min);
  max = Math.max(min + 15, max);

  const midpoint = (min + max) / 2;
  const displayMin = Math.max(min, midpoint * 0.9);
  const displayMax = Math.min(max, midpoint * 1.1);
  const roundedMin = Math.round(displayMin / 5) * 5;
  const roundedMax = Math.max(roundedMin + 10, Math.round(displayMax / 5) * 5);

  return `€${roundedMin}–€${roundedMax}`;
}

function getFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

function getCoordinationServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "CleanNestPro",
    url: "https://www.cleannestpro.com",
    serviceType: "Managed home cleaning service",
    provider: {
      "@type": "Organization",
      name: "CleanNestPro",
      url: "https://www.cleannestpro.com",
    },
    areaServed: {
      "@type": "City",
      name: "Antalya",
    },
    availableLanguage: ["English", "Turkish", "Russian"],
    description:
      "A UK-based cleaning coordination service for residents and international property owners in Antalya, with multilingual communication, written scope and confirmed quotes, secure payment and one point of contact before, during and after the visit. Independent local providers carry out the cleaning.",
  };
}

function trackQuoteEvent(eventName: string) {
  if (typeof window === "undefined") return;
  const browser = window as Window & {
    clarity?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  };
  // Both vendors are activated only after explicit analytics consent.
  browser.clarity?.("event", eventName);
  browser.gtag?.("event", eventName);
}

export default function Home() {
  const [form, setForm] = useState<FormState>(createInitialState());
  const [eurTryRate, setEurTryRate] = useState(FALLBACK_EUR_TRY_RATE);
  const [draftReady, setDraftReady] = useState(false);
  const [formStep, setFormStep] = useState(0);
  const [quoteLocale, setQuoteLocale] = useState<QuoteLocale>("en");
  const t = (english: string) => quoteTranslate(quoteLocale, english);
  const [submitted, setSubmitted] = useState(false);
  const [showFloatingQuote, setShowFloatingQuote] = useState(false);
  const [sending, setSending] = useState(false);
  const [processingPhotos, setProcessingPhotos] = useState(false);
  const [propertyPhotos, setPropertyPhotos] = useState<File[]>([]);

  const quoteSectionRef = useRef<HTMLElement | null>(null);
  const quoteStartedRef = useRef(false);
  const quoteViewedRef = useRef(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.18], [1, 0.72]);

  const estimate = useMemo(
    () => estimateQuote(form, eurTryRate),
    [form, eurTryRate],
  );
  const photoPreviews = useMemo(
    () =>
      propertyPhotos.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [propertyPhotos],
  );

  useEffect(() => {
    return () =>
      photoPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
  }, [photoPreviews]);

  useEffect(() => {
    window.localStorage.removeItem("cleannestpro-quote-draft");
    const savedDraft = window.localStorage.getItem("cleannestpro-quote-draft-v2");
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft) as { expiresAt: number; fields: Partial<FormState> };
        if (!draft.expiresAt || draft.expiresAt <= Date.now()) throw new Error("Expired draft");
        const parsed = draft.fields;
        setForm({
          ...createInitialState(),
          ...parsed,
          termsAccepted: false,
          website: "",
          formStartedAt: Date.now(),
        });
      } catch {
        window.localStorage.removeItem("cleannestpro-quote-draft-v2");
      }
    }
    // Source-page language controls the quote experience, not the visitor's IP.
    const search = new URLSearchParams(window.location.search);
    const locale = search.get("lang");
    const selectedLocale: QuoteLocale =
      locale === "tr" || locale === "ru" ? locale : "en";
    setQuoteLocale(selectedLocale);
    const presetService = search.get("service");
    const availableServices: ServiceType[] = [
      "Regular Home Cleaning", "Deep Cleaning",
      "Airbnb Turnover Cleaning", "Move In / Move Out Cleaning",
      "After-party Cleanup",
    ];
    const property = search.get("property");
    setForm((previous) => ({
      ...previous,
      preferredLanguage: selectedLocale === "tr" ? "Turkish" : selectedLocale === "ru" ? "Russian" : "English",
      ...(availableServices.includes(presetService as ServiceType) ? { serviceType: presetService as ServiceType } : {}),
      ...(property === "Villa / Large Home" ? { propertyType: "Villa / Large Home" as PropertyType } : {}),
    }));
    setDraftReady(true);
  }, []);

  useEffect(() => {
    if (!draftReady || submitted) return;
    const timer = window.setTimeout(() => {
      window.localStorage.setItem(
        "cleannestpro-quote-draft-v2",
        JSON.stringify({ expiresAt: Date.now() + 24 * 60 * 60 * 1000, fields: { serviceType: form.serviceType, propertyType: form.propertyType, bathrooms: form.bathrooms, frequency: form.frequency, furnished: form.furnished, suppliesNeeded: form.suppliesNeeded, extraTasks: form.extraTasks } }),
      );
    }, 350);
    return () => window.clearTimeout(timer);
  }, [form, draftReady, submitted]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/fx-rate", {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) throw new Error("FX rate unavailable");
        return response.json();
      })
      .then((data: { rate?: number }) => {
        const liveRate = data.rate;
        if (typeof liveRate !== "number" || !Number.isFinite(liveRate) || liveRate <= 0) return;
        // Preserve the existing 2.5% FX buffer and 0.5 TRY rounding.
        const protectedRate = Math.floor(liveRate * 0.975 * 2) / 2;
        if (protectedRate > 0) setEurTryRate(protectedRate);
      })
      .catch(() => {
        // Keep the existing reference fallback if the provider is unavailable.
        // This estimate is not a confirmed quote and is reviewed manually.
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingQuote(window.scrollY > 120);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const section = quoteSectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !quoteViewedRef.current) {
          quoteViewedRef.current = true;
          trackQuoteEvent("quote_form_viewed");
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    if (key !== "website" && !quoteStartedRef.current) {
      quoteStartedRef.current = true;
      trackQuoteEvent("quote_form_started");
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleExtraTask(task: string) {
    setForm((prev) => {
      const exists = prev.extraTasks.includes(task);
      return {
        ...prev,
        extraTasks: exists
          ? prev.extraTasks.filter((item) => item !== task)
          : [...prev.extraTasks, task],
      };
    });
  }

  const quoteSteps = ["Property", "Services", "Schedule", "Contact & review"];

  function goToNextStep() {
    if (formStep === 0 && !form.location.trim()) {
      alert(t("Area in Antalya") + (quoteLocale === "tr" ? " bilgisini girin." : quoteLocale === "ru" ? ": укажите район." : " is required."));
      return;
    }

    const nextStep = Math.min(formStep + 1, quoteSteps.length - 1);
    trackQuoteEvent(`quote_step_${nextStep + 1}_viewed`);
    if (formStep === 0) trackQuoteEvent("quote_estimate_seen");
    setFormStep(nextStep);
  }

  function goToPreviousStep() {
    trackQuoteEvent(`quote_step_${Math.max(formStep, 1)}_back`);
    setFormStep((current) => Math.max(current - 1, 0));
  }

  async function handlePhotoSelection(e: ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    e.target.value = "";
    if (!selected.length) return;

    if (propertyPhotos.length + selected.length > MAX_PROPERTY_PHOTOS) {
      alert(`You can upload up to ${MAX_PROPERTY_PHOTOS} property photos.`);
      return;
    }

    setProcessingPhotos(true);
    try {
      const compressed = await Promise.all(selected.map(compressPropertyPhoto));
      const nextPhotos = [...propertyPhotos, ...compressed];
      const totalBytes = nextPhotos.reduce((sum, file) => sum + file.size, 0);

      if (totalBytes > MAX_TOTAL_PHOTO_BYTES) {
        throw new Error(
          "The selected photos are too large in total. Please remove one or more photos.",
        );
      }

      setPropertyPhotos(nextPhotos);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "The photos could not be processed.",
      );
    } finally {
      setProcessingPhotos(false);
    }
  }

  function removePropertyPhoto(index: number) {
    setPropertyPhotos((current) =>
      current.filter((_, photoIndex) => photoIndex !== index),
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.termsAccepted) {
      alert(
        "Please accept the Terms of Service and acknowledge the Privacy Policy.",
      );
      return;
    }

    trackQuoteEvent("quote_submission_attempted");
    setSending(true);
    setSubmitted(false);

    try {
      if (form.website.trim() !== "") {
        setSending(false);
        return;
      }

      const secondsOnForm = Math.floor(
        (Date.now() - form.formStartedAt) / 1000,
      );

      if (secondsOnForm < 4) {
        setSending(false);
        alert("Please take a little more time to complete the form.");
        return;
      }

      const payload = {
        ...form,
        estimatedRange: estimate,
        termsVersion: TERMS_VERSION,
        termsAcceptedAt: new Date().toISOString(),
        privacyAcknowledged: true,
        privacyVersion: PRIVACY_VERSION,
      };

      const requestBody = new FormData();
      requestBody.append("payload", JSON.stringify(payload));
      propertyPhotos.forEach((photo) =>
        requestBody.append("propertyPhotos", photo),
      );

      const res = await fetch("/api/quote", {
        method: "POST",
        body: requestBody,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Failed to send quote request.");
      }

      trackQuoteEvent("quote_form_submitted");
      setSubmitted(true);
      window.localStorage.removeItem("cleannestpro-quote-draft-v2");
      setForm({
        ...createInitialState(),
        preferredLanguage: quoteLocale === "tr" ? "Turkish" : quoteLocale === "ru" ? "Russian" : "English",
      });
      setFormStep(0);
      setPropertyPhotos([]);
      if (photoInputRef.current) photoInputRef.current.value = "";
    } catch (error) {
      trackQuoteEvent("quote_submission_failed");
      console.error(error);
      alert(quoteLocale === "tr" ? "Teklif talebi gönderilemedi. Lütfen tekrar deneyin." : quoteLocale === "ru" ? "Не удалось отправить запрос. Попробуйте ещё раз." : "Something went wrong while sending your quote request.");
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <Script
        id="cleannestpro-faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(getFaqJsonLd()) }}
      />
      <Script
        id="cleannestpro-coordination-service-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getCoordinationServiceJsonLd()),
        }}
      />

      <main className="min-h-screen overflow-x-hidden bg-[#fcfbf8] text-slate-900 dark:bg-[#0b1020] dark:text-slate-100">
        {quoteLocale !== "en" ? (
          <section lang={quoteLocale} className="relative overflow-hidden bg-[#122522] text-white">
            <div className="absolute inset-0 opacity-20">
              <Image src="/premium-villa-cleaning-service-antalya-turkey.avif" alt="" fill sizes="100vw" className="object-cover" aria-hidden="true" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#122522] via-[#122522]/95 to-[#122522]/70" />
            <div className="relative mx-auto max-w-6xl px-6 py-14 md:py-20">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link href={quoteLocale === "tr" ? "/tr/luks-villa-temizligi-antalya" : "/ru"} className="inline-flex items-center gap-3 text-lg font-semibold">
                  <Image src="/logo.png" alt="" width={36} height={36} className="h-9 w-9 object-contain" /> CleanNestPro
                </Link>
                <div className="flex flex-wrap gap-3 text-sm text-white/85">
                  <Link href={quoteLocale === "tr" ? "/tr/luks-villa-temizligi-antalya" : "/ru"} className="hover:text-white">
                    {quoteLocale === "tr" ? "Hizmetler" : "Услуги"}
                  </Link>
                  <a href="#quote-form" className="rounded-full border border-white/40 px-4 py-2 hover:bg-white/10">
                    {quoteLocale === "tr" ? "Teklif al" : "Получить расчёт"}
                  </a>
                </div>
              </div>
              <div className="mt-14 grid items-center gap-10 md:grid-cols-[1fr_0.85fr] md:gap-14">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-200">
                    {quoteLocale === "tr" ? "Antalya • Profesyonel temizlik" : "Анталья • Профессиональная уборка"}
                  </p>
                  <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
                    {quoteLocale === "tr" ? "Eviniz için teklif alın. Gerisini biz koordine edelim." : "Получите расчёт уборки. Мы позаботимся об организации."}
                  </h1>
                  <p className="mt-6 text-lg leading-8 text-slate-200">
                    {quoteLocale === "tr"
                      ? "Villa, rezidans, yazlık ve daire temizliği için ihtiyaçlarınızı paylaşın. Uygun bağımsız yerel hizmet ekiplerini araştırır, kapsamı ve fiyatı yazılı olarak netleştiririz."
                      : "Расскажите о вашей квартире, вилле или доме для отдыха. Мы уточним условия, проверим доступность независимых местных исполнителей и согласуем предложение письменно."}
                  </p>
                  <a href="#quote-form" className="mt-8 inline-flex rounded-full bg-white px-7 py-3.5 font-semibold text-[#122522] hover:bg-emerald-50">
                    {quoteLocale === "tr" ? "Ücretsiz teklif iste" : "Запросить бесплатный расчёт"}
                  </a>
                  <p className="mt-3 text-sm text-white/75">
                    {quoteLocale === "tr" ? "Şimdi ödeme yok • Kesin rezervasyon değil" : "Оплата сейчас не требуется • Это не бронирование"}
                  </p>
                </div>
                <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border border-white/15 shadow-2xl">
                  <Image
                    src="/premium-villa-cleaning-service-antalya-turkey.avif"
                    alt={quoteLocale === "tr" ? "Antalya'da profesyonel villa ve ev temizliği" : "Профессиональная уборка дома и виллы в Анталье"}
                    fill
                    sizes="(max-width: 767px) 100vw, 44vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="mt-12 grid gap-3 sm:grid-cols-3">
                {(quoteLocale === "tr"
                  ? ["Türkçe iletişim ve yazılı teklif", "Yerel ekip uygunluk kontrolü", "Güvenli ödeme, şeffaf koordinasyon"]
                  : ["Общение на русском и письменный расчёт", "Проверка доступности местных команд", "Безопасная оплата и прозрачная координация"]
                ).map((benefit) => (
                  <div key={benefit} className="rounded-2xl border border-white/20 bg-white/10 p-4 text-sm font-medium text-white/90 backdrop-blur-sm">
                    <span className="mr-2 text-emerald-200">✓</span>{benefit}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {quoteLocale === "en" ? (
          <>
        <section
          ref={heroRef}
          className="relative min-h-[100svh] w-full overflow-hidden text-white"
        >
          <motion.div
            style={{ y: heroY, opacity: heroOpacity }}
            className="absolute inset-0"
          >
            <Image
              src="/premium-villa-cleaning-service-antalya-turkey.avif"
              alt="Premium home cleaning in Antalya for international residents"
              fill
              priority
              sizes="100vw"
              className="object-cover scale-[1.02]"
            />
            <div className="absolute inset-0 bg-[#071b20]/20" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#081b20]/22 via-[#081b20]/10 to-[#081b20]/34" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#051d22]/18 via-transparent to-[#051d22]/10" />
          </motion.div>

          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-black/10 to-transparent" />

          <div className="hidden md:block">
            <HeroLens containerRef={heroRef} />
          </div>

          <div className="relative z-30 flex min-h-[100svh] w-full flex-col px-4 pb-8 pt-4 sm:px-6 md:px-8 md:pb-10 md:pt-6">
            <header
              className={`mx-auto flex w-full max-w-6xl items-center justify-between rounded-full border border-white/15 bg-black/22 px-3 py-2.5 shadow-sm backdrop-blur-md transition-all duration-300 sm:px-4 md:px-6 md:py-3 ${
                showFloatingQuote
                  ? "pointer-events-none translate-y-[-20px] opacity-0"
                  : "translate-y-0 opacity-100"
              }`}
            >
              <div className="flex items-center gap-3 text-lg font-semibold tracking-tight text-white">
                <Image
                  src="/logo.png"
                  alt="CleanNestPro"
                  width={36}
                  height={36}
                  className="h-9 w-9 object-contain"
                  priority
                />
                <span className="text-lg sm:text-xl">CleanNestPro</span>
              </div>

              <nav className="hidden items-center gap-6 text-sm text-white/80 md:flex">
                <a href="#services" className="hover:text-white">
                  Services
                </a>
                <a href="#gallery" className="hover:text-white">
                  Experience
                </a>
                <a href="#why-us" className="hover:text-white">
                  Why us
                </a>
                <a href="#how-it-works" className="hover:text-white">
                  How it works
                </a>
                <a href="#faq" className="hover:text-white">
                  FAQ
                </a>
                <a href="/about" className="hover:text-white">
                  About
                </a>
              </nav>

              <button
                onClick={() =>
                  document
                    .getElementById("quote-form")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="rounded-full bg-white/92 px-3 py-2 text-xs font-medium text-slate-900 transition hover:bg-white sm:px-4 sm:text-sm"
              >
                Request quote
              </button>
            </header>

            <div className="flex w-full flex-1 items-center justify-center px-1 py-6 sm:px-6 md:py-8">
              <motion.div
                initial="hidden"
                animate="show"
                variants={staggerWrap}
                className="w-full max-w-6xl py-3 text-center sm:py-5"
              >
                <motion.div
                  variants={fadeUp}
                  className="mx-auto inline-flex rounded-full border border-white/30 bg-[#0c2428]/50 px-4 py-1.5 text-sm text-white shadow-sm backdrop-blur-md"
                >
                  <span className="sm:hidden">
                    Cleaning for international residents
                  </span>
                  <span className="hidden sm:inline">
                    Designed for international residents in Antalya
                  </span>
                </motion.div>

                <motion.h1
                  variants={fadeUp}
                  className="mx-auto mt-5 max-w-6xl text-[clamp(2.7rem,5.8vw,6.15rem)] font-light leading-[1.04] tracking-[-0.04em] text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.28)] sm:mt-6"
                >
                  Home Cleaning in Antalya.
                  <br />A better-managed experience.
                </motion.h1>

                <motion.p
                  variants={fadeUp}
                  className="mx-auto mt-5 max-w-3xl text-base leading-7 text-white/92 drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)] sm:text-lg sm:leading-8 lg:text-xl lg:leading-8"
                >
                  <span className="sm:hidden">
                    Local professionals carry out the cleaning. We make it easier
                    to arrange, with multilingual support and one point of contact.
                  </span>
                  <span className="hidden sm:inline">
                    Independent local cleaning professionals carry out the work.
                    CleanNestPro makes the experience easier with multilingual
                    communication, clear written expectations and one point of
                    contact before, during and after the visit.
                  </span>
                </motion.p>

                <motion.div
                  variants={fadeUp}
                  className="mx-auto mt-5 hidden max-w-5xl flex-wrap items-center justify-center gap-2 lg:flex"
                >
                  {trustBadges.map((badge) => (
                    <span
                      key={badge}
                      className="rounded-full border border-white/25 bg-[#0a1c22]/50 px-4 py-2 text-sm font-medium text-white backdrop-blur-md"
                    >
                      {badge}
                    </span>
                  ))}
                </motion.div>

                <motion.div
                  variants={fadeUp}
                  className="mt-6 flex flex-col items-center justify-center gap-3 sm:mt-7 sm:flex-row"
                >
                  <a
                    href="#quote-form"
                    className="inline-flex w-full max-w-[320px] items-center justify-center rounded-2xl bg-white px-7 py-4 text-base font-semibold text-[#122522] shadow-[0_12px_30px_rgba(0,0,0,0.25)] transition hover:bg-emerald-50 sm:w-auto sm:min-w-[235px]"
                  >
                    Check local availability
                  </a>

                  <button
                    onClick={() =>
                      window.dispatchEvent(new CustomEvent("open-clean-chat"))
                    }
                    className="hidden min-w-[210px] items-center justify-center rounded-2xl border border-white/50 bg-[#0d2024]/65 px-6 py-4 text-base font-medium text-white shadow-[0_12px_30px_rgba(0,0,0,0.2)] backdrop-blur-md transition hover:bg-[#0d2024]/85 sm:inline-flex"
                  >
                    Ask the assistant
                  </button>
                </motion.div>

                <motion.p
                  variants={fadeUp}
                  className="mx-auto mt-4 max-w-xl rounded-2xl border border-white/15 bg-[#0b2025]/50 px-4 py-2 text-xs leading-5 text-white/90 backdrop-blur-md sm:mt-5 sm:max-w-3xl sm:border-0 sm:bg-transparent sm:px-0 sm:py-0 sm:text-sm sm:leading-6 sm:text-white/90"
                >
                  We do not promise human work will be flawless. We promise
                  clear expectations, responsive support and professional
                  follow-up when something needs attention.
                </motion.p>
              </motion.div>
            </div>
          </div>
        </section>

        <motion.section
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="mx-auto max-w-6xl px-6 py-16 md:px-8 md:py-20"
        >
          <div className="overflow-hidden rounded-[36px] border border-slate-200 bg-white px-7 py-10 shadow-[0_18px_60px_rgba(15,23,42,0.06)] dark:border-white/10 dark:bg-white/5 dark:shadow-none md:px-12 md:py-14">
            <div className="grid gap-8 md:grid-cols-[0.9fr_1.1fr] md:items-center">
              <div>
                <div className="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
                  Our service culture
                </div>
                <h2 className="mt-4 text-3xl font-semibold tracking-tight md:text-5xl">
                  Perfection is an aspiration. Accountability is the promise.
                </h2>
              </div>
              <div>
                <p className="text-lg leading-8 text-slate-600 dark:text-slate-300">
                  Cleaning is physical, detailed and human work. Even good teams
                  can occasionally miss a small area, and some permanent stains
                  may remain visible after professional treatment. What should
                  never be missing is clear communication, ownership and a
                  constructive response.
                </p>
                <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
                  That is where CleanNestPro adds value: we set expectations,
                  coordinate local delivery, encourage real-time feedback and
                  stay involved when a concern needs to be understood or
                  resolved.
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          id="services"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerWrap}
          className="mx-auto max-w-7xl px-6 py-24 md:px-8"
        >
          <motion.div
            variants={fadeUp}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
              Services
            </div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              The right cleaning service, wrapped in better coordination
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Choose the cleaning your property needs. We then manage the parts
              that often create stress: scope, availability, written
              confirmation, multilingual communication, secure payment and
              follow-up.
            </p>
          </motion.div>

          <div className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-2 xl:grid-cols-3">
            {serviceCards.map((card, index) => (
              <motion.div
                key={card.title}
                variants={softReveal}
                whileHover={{ y: -10 }}
                className="group relative overflow-hidden rounded-[34px] border border-white/40 bg-[linear-gradient(180deg,rgba(255,255,255,0.95),rgba(248,245,240,0.88))] p-8 shadow-[0_18px_60px_rgba(15,23,42,0.08)] transition duration-500 dark:border-white/10 dark:bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] dark:shadow-none"
              >
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.9),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(15,23,42,0.05),transparent_30%)] opacity-80 dark:bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.06),transparent_30%)]" />

                <div className="pointer-events-none absolute inset-0 rounded-[34px] ring-1 ring-inset ring-white/50 dark:ring-white/10" />

                <div className="pointer-events-none absolute -left-1/3 top-0 h-full w-1/2 -skew-x-12 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.72),transparent)] opacity-0 blur-xl transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100 dark:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.22),transparent)]" />

                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-4">
                    <div className="relative flex h-16 w-16 items-center justify-center rounded-[20px] border border-white/60 bg-[linear-gradient(145deg,rgba(255,255,255,0.95),rgba(234,228,218,0.75))] text-3xl shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[linear-gradient(145deg,rgba(255,255,255,0.10),rgba(255,255,255,0.03))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                      <div className="pointer-events-none absolute inset-0 rounded-[20px] bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.95),transparent_45%)] opacity-90 dark:opacity-40" />
                      <span className="relative z-10">{card.icon}</span>
                    </div>

                    <div className="inline-flex rounded-full border border-slate-200/80 bg-white/80 px-3 py-1 text-xs font-medium tracking-[0.18em] text-slate-500 backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                      0{index + 1}
                    </div>
                  </div>

                  <h3 className="mt-6 text-[22px] font-semibold tracking-tight text-slate-900 dark:text-white">
                    {card.title}
                  </h3>

                  <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                    {card.description}
                  </p>

                  <div className="mt-6 flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-slate-300">
                    <span className="inline-block h-2 w-2 rounded-full bg-slate-400/70 dark:bg-white/60" />
                    Locally delivered, centrally supported
                  </div>

                  <Link
                    href={card.href}
                    className="mt-5 inline-flex text-sm font-semibold text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900 dark:text-white dark:decoration-white/30 dark:hover:decoration-white"
                  >
                    View service details
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mx-auto mt-10 max-w-4xl text-center">
            <p className="text-sm uppercase tracking-[0.18em] text-slate-400">
              Explore more
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/villa-cleaning-antalya"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Villa Cleaning in Antalya
              </Link>

              <Link
                href="/airbnb-cleaning-antalya"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Airbnb Cleaning in Antalya
              </Link>
              <Link
                href="/deep-cleaning-antalya"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Deep Cleaning in Antalya
              </Link>
              <Link
                href="/cleaning-service-konyaalti"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Cleaning in Konyaaltı
              </Link>
              <Link
                href="/cleaning-service-muratpasa"
                className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
              >
                Cleaning in Muratpaşa
              </Link>
            </div>
          </div>
        </motion.section>

        <section id="gallery" className="relative py-24 md:py-32">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(15,23,42,0.035),transparent_34%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_34%)]" />

          <div className="relative mx-auto max-w-7xl px-6 md:px-8">
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.12 }}
              variants={staggerWrap}
              className="mx-auto max-w-3xl text-center"
            >
              <motion.div
                variants={fadeUp}
                className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400"
              >
                The CleanNestPro experience
              </motion.div>

              <motion.h2
                variants={fadeUp}
                className="text-3xl font-semibold tracking-tight md:text-5xl"
              >
                Local expertise. Clear communication. Thoughtful coordination.
              </motion.h2>

              <motion.p
                variants={fadeUp}
                className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300"
              >
                We focus on the experience around your cleaning: clear written
                requirements, confirmed pricing, multilingual updates and
                follow-up when something needs attention. Independent local
                professionals carry out the agreed on-site work.
              </motion.p>
            </motion.div>

            <div className="mt-16 space-y-10 md:mt-20">
              {lifestylePanels.map((panel, index) => (
                <motion.article
                  key={panel.title}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, amount: 0.16 }}
                  variants={softReveal}
                  className={`group grid items-center gap-8 overflow-hidden rounded-[36px] border border-slate-200/90 bg-white p-4 shadow-[0_20px_70px_rgba(15,23,42,0.06)] transition hover:shadow-[0_28px_90px_rgba(15,23,42,0.10)] dark:border-white/10 dark:bg-white/5 dark:shadow-none md:p-5 ${
                    index % 2 === 0
                      ? "md:grid-cols-[1.15fr_0.85fr]"
                      : "md:grid-cols-[0.85fr_1.15fr]"
                  }`}
                >
                  <div className={`${index % 2 === 1 ? "md:order-2" : ""}`}>
                    <div className="relative h-[320px] overflow-hidden rounded-[28px] bg-slate-100 md:h-[440px] dark:bg-white/5">
                      <Image
                        src={panel.image}
                        alt={panel.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 55vw"
                        className="object-cover transition duration-700 group-hover:scale-[1.03]"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-black/28 via-black/6 to-transparent" />

                      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
                        <div className="inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white/90 backdrop-blur">
                          {panel.eyebrow}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`px-2 py-4 md:px-6 ${
                      index % 2 === 1 ? "md:order-1" : ""
                    }`}
                  >
                    <div className="text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
                      {panel.eyebrow}
                    </div>

                    <h3 className="mt-4 text-2xl font-semibold tracking-tight md:text-4xl">
                      {panel.title}
                    </h3>

                    <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
                      {panel.text}
                    </p>

                    <div className="mt-8 flex flex-wrap gap-3">
                      {[
                        "Clear expectations",
                        "Responsive support",
                        "Accountable follow-up",
                      ].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        <motion.section
          id="why-us"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerWrap}
          className="relative overflow-hidden bg-[#f6f3ee] py-24 dark:bg-[#0f172a]"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.45),transparent_35%)] dark:bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.04),transparent_35%)]" />
          <div className="relative mx-auto max-w-7xl px-6 md:px-8">
            <motion.div
              variants={fadeUp}
              className="mx-auto max-w-3xl text-center"
            >
              <div className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
                What you are really buying
              </div>
              <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
                Not only cleaning — a managed customer experience
              </h2>
              <p className="mt-5 text-lg leading-8 text-slate-600 dark:text-slate-300">
                The local provider delivers the physical cleaning. CleanNestPro
                designs and manages the experience around it: clear
                expectations, written scope, multilingual communication, secure
                payment, responsive support and a fair process if something
                needs attention.
              </p>
            </motion.div>

            <div className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-3">
              {quoteReasons.map((item) => (
                <motion.div
                  key={item.title}
                  variants={softReveal}
                  whileHover={{ y: -6 }}
                  className="rounded-[32px] border border-slate-200 bg-white/80 p-8 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/5"
                >
                  <h3 className="text-xl font-semibold">{item.title}</h3>
                  <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                    {item.text}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        <motion.section
          id="how-it-works"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={staggerWrap}
          className="mx-auto px-6 py-24 md:px-8"
        >
          <motion.div
            variants={fadeUp}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
              Process
            </div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              How it works
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              From the first request to the final follow-up, the process is
              designed so you always know what is happening, who to contact and
              what happens next.
            </p>
          </motion.div>

          <div className="mx-auto mt-10 max-w-4xl rounded-[30px] border border-emerald-200 bg-emerald-50/80 p-6 text-left shadow-sm dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-xl dark:bg-emerald-500/15">
                ✓
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                  Clear coordination, locally delivered cleaning
                </h3>
                <p className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
                  Our service is designed around communication, coordination
                  and customer care — with written expectations and follow-up
                  if something needs attention. An
                  independent local partner performs the on-site work;
                  CleanNestPro remains responsible for managing your experience
                  and response.
                </p>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-14 grid max-w-6xl gap-6 md:grid-cols-2 xl:grid-cols-4">
            {processSteps.map((item) => (
              <motion.div
                key={item.step}
                variants={softReveal}
                className="relative overflow-hidden rounded-[32px] border border-slate-200 bg-white p-8 shadow-sm dark:border-white/10 dark:bg-white/5"
              >
                <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-slate-100 blur-3xl dark:bg-white/5" />
                <div className="relative z-10">
                  <div className="text-sm font-semibold tracking-[0.18em] text-slate-400">
                    {item.step}
                  </div>
                  <h3 className="mt-4 text-xl font-semibold">{item.title}</h3>
                  <p className="mt-4 leading-7 text-slate-600 dark:text-slate-300">
                    {item.text}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>

          </>
        ) : null}

        <motion.section
          ref={quoteSectionRef}
          id="quote-form"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.1 }}
          variants={staggerWrap}
          className="w-full px-6 py-24 md:px-10 lg:px-16"
        >
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="grid items-start gap-10 lg:grid-cols-[0.72fr_1.28fr] xl:gap-14">
              <motion.div
                variants={fadeUp}
                className="max-w-2xl lg:sticky lg:top-8"
              >
                <div className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400">{quoteLocale === "tr" ? "Tek merkezden yönetilen hizmet" : quoteLocale === "ru" ? "Единая координация" : "One managed experience"}</div>

                <h2 className="text-4xl font-semibold tracking-tight md:text-5xl lg:text-6xl">{quoteLocale === "tr" ? "Önceliklerinizi anlatın." : quoteLocale === "ru" ? "Расскажите, что важно." : "Tell us what matters."}<br />{quoteLocale === "tr" ? "Gerisini biz koordine edelim." : quoteLocale === "ru" ? "Мы всё организуем." : "We manage the experience."}</h2>

                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600 dark:text-slate-300 md:text-xl">{quoteLocale === "tr" ? "Önceliklerinizi, tarih ve mülk bilgilerinizi paylaşın. Uygun yerel ekipleri araştırır, iş kapsamını yazılı olarak netleştirir ve süreç boyunca iletişimi koordine ederiz." : quoteLocale === "ru" ? "Расскажите о недвижимости, сроках и пожеланиях. Мы подберём местных исполнителей, согласуем объём работ письменно и будем на связи." : "Share your priorities, timing and property details once. We coordinate suitable independent local providers, put the proposed scope in writing and remain available if anything needs clarification before, during or after the service."}</p>

                <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-100">{quoteLocale === "tr" ? "Seçtiğiniz tarih henüz kesin rezervasyon değildir. Uygun değilse alternatifleri sunarız; kabul etmek zorunda değilsiniz." : quoteLocale === "ru" ? "Выбранная дата пока не подтверждена. Если она недоступна, предложим альтернативы без обязательств." : "Your selected date is a preference, not a confirmed appointment. If it is unavailable, we may suggest suitable alternatives. You are free to accept or decline any option."}</div>

                <div className="mt-10 rounded-[32px] border border-slate-200 bg-[#f6f3ee] p-8 dark:border-white/10 dark:bg-white/5">
                  <h3 className="text-lg font-semibold">{quoteLocale === "tr" ? "CleanNestPro neleri koordine eder?" : quoteLocale === "ru" ? "Что организует CleanNestPro" : "The experience CleanNestPro manages"}</h3>
                  <ul className="mt-5 space-y-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                    <li>{quoteLocale === "tr" ? "• İhtiyaçların belirlenmesi ve beklentilerin netleştirilmesi" : quoteLocale === "ru" ? "• Изучение пожеланий и ожиданий" : "• Understanding your priorities and setting expectations"}</li>
                    <li>{quoteLocale === "tr" ? "• Uygun yerel ekiplerin bulunması ve iş kapsamının belirlenmesi" : quoteLocale === "ru" ? "• Подбор местных исполнителей и согласование работ" : "• Finding suitable local providers and coordinating the scope"}</li>
                    <li>
                      • Confirming timing, access details and requested extras
                      in writing
                    </li>
                    <li>{quoteLocale === "tr" ? "• Fiyat, tarih ve sorumlulukların açıklanması" : quoteLocale === "ru" ? "• Прозрачные цены, сроки и обязанности" : "• Keeping pricing, timing and responsibilities clear"}</li>
                    <li>{quoteLocale === "tr" ? "• Çok dilli iletişim ve güvenli Stripe ödemesi" : quoteLocale === "ru" ? "• Поддержка на разных языках и безопасная оплата Stripe" : "• Multilingual communication and secure Stripe payment"}</li>
                    <li>{quoteLocale === "tr" ? "• Hizmet sonrası takip ve sorunların çözüm koordinasyonu" : quoteLocale === "ru" ? "• Контроль после уборки и решение вопросов" : "• Service follow-up and constructive issue coordination"}</li>
                  </ul>
                  <p className="mt-5 border-t border-slate-200 pt-5 text-sm leading-6 text-slate-500 dark:border-white/10 dark:text-slate-400">{quoteLocale === "tr" ? "Temizlik yerinde bağımsız yerel hizmet sağlayıcıları tarafından yapılır. CleanNestPro, çok dilli iletişim, yazılı iş kapsamı, teyit edilmiş fiyat ve hizmet sonrası destek için tek iletişim noktanızdır. Sonuçlar mülkün durumuna ve işin koşullarına göre değişebilir." : quoteLocale === "ru" ? "Уборку выполняют независимые местные партнёры. CleanNestPro — ваша единая точка контакта: общение на русском, английском или турецком языке, письменное согласование работ и цены, поддержка после уборки. Результат зависит от состояния объекта и условий работы." : "Independent local partners carry out the cleaning. CleanNestPro is your point of contact for multilingual communication, written scope and confirmed pricing, booking updates and service follow-up. Cleaning outcomes can vary with property condition, access, time and the limits of stain or material treatment."}</p>
                </div>
              </motion.div>

              <motion.form
                lang={quoteLocale}
                variants={softReveal}
                onSubmit={handleSubmit}
                className="overflow-hidden rounded-[36px] border border-slate-200 bg-white shadow-[0_24px_80px_rgba(15,23,42,0.08)] dark:border-white/10 dark:bg-[#11182a] dark:shadow-none"
              >
                <div className="border-b border-slate-200 bg-[#f7f5f0] px-6 py-6 dark:border-white/10 dark:bg-white/[0.035] md:px-9">
                  <div className="mb-4 flex items-center justify-end gap-2">
                    <label htmlFor="quote-form-language" className="text-xs font-medium text-slate-500 dark:text-slate-300">
                      {quoteLocale === "tr" ? "Form dili" : quoteLocale === "ru" ? "Язык формы" : "Form language"}
                    </label>
                    <select
                      id="quote-form-language"
                      value={quoteLocale}
                      onChange={(event) => {
                        const next = event.target.value as QuoteLocale;
                        setQuoteLocale(next);
                        setForm((previous) => ({
                          ...previous,
                          preferredLanguage: next === "tr" ? "Turkish" : next === "ru" ? "Russian" : "English",
                        }));
                        const currentUrl = new URL(window.location.href);
                        if (next === "en") currentUrl.searchParams.delete("lang");
                        else currentUrl.searchParams.set("lang", next);
                        window.history.replaceState(null, "", currentUrl.pathname + currentUrl.search + currentUrl.hash);
                      }}
                      className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
                    >
                      <option value="en">English</option>
                      <option value="tr">Türkçe</option>
                      <option value="ru">Русский</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                        {t("Step")} {formStep + 1} {t("of")} {quoteSteps.length}
                      </p>
                      <h3 className="mt-1 text-xl font-semibold tracking-tight">
                        {t(quoteSteps[formStep])}
                      </h3>
                    </div>
                    <div className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold dark:border-white/10 dark:bg-white/5">
                      {formStep === 0 ? t("No payment now") : estimate}
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {quoteSteps.map((step, index) => (
                      <button
                        key={step}
                        type="button"
                        onClick={() => index < formStep && setFormStep(index)}
                        className="group text-left"
                        aria-label={`${t("Step")}: ${t(step)}`}
                      >
                        <span
                          className={`block h-1.5 rounded-full transition ${
                            index <= formStep
                              ? "bg-slate-950 dark:bg-white"
                              : "bg-slate-200 dark:bg-white/10"
                          }`}
                        />
                        <span className="mt-2 hidden text-[11px] font-medium text-slate-500 sm:block">
                          {t(step)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => updateField("website", e.target.value)}
                  />
                </div>

                <div className="min-h-[520px] p-6 md:p-9">
                  {formStep === 0 ? (
                    <div className="space-y-7">
                      <StepIntro
                        eyebrow={t("Your space")}
                        title={t("What are we cleaning?")}
                        text={t("A few property details help us match the right local team and equipment.")}
                      />
                      <div className="grid gap-5 md:grid-cols-2">
                        <Field>
                          <Label htmlFor="serviceType">{t("Service type")}</Label>
                          <Select
                            id="serviceType"
                            value={form.serviceType}
                            onChange={(e) =>
                              updateField(
                                "serviceType",
                                e.target.value as ServiceType,
                              )
                            }
                          >
                            <option value="Regular Home Cleaning">{t("Regular Home Cleaning")}</option>
                            <option value="Deep Cleaning">{t("Deep Cleaning")}</option>
                            <option value="Airbnb Turnover Cleaning">{t("Airbnb Turnover Cleaning")}</option>
                            <option value="Move In / Move Out Cleaning">{t("Move In / Move Out Cleaning")}</option>
                            <option value="After-party Cleanup">{t("After-party Cleanup")}</option>
                          </Select>
                        </Field>
                        <Field>
                          <Label htmlFor="propertyType">{t("Property type")}</Label>
                          <Select
                            id="propertyType"
                            value={form.propertyType}
                            onChange={(e) =>
                              updateField(
                                "propertyType",
                                e.target.value as PropertyType,
                              )
                            }
                          >
                            <option value="Studio">{t("Studio")}</option>
                            <option value="1 Bedroom Apartment">{t("1 Bedroom Apartment")}</option>
                            <option value="2 Bedroom Apartment">{t("2 Bedroom Apartment")}</option>
                            <option value="3 Bedroom Apartment">{t("3 Bedroom Apartment")}</option>
                            <option value="Villa / Large Home">{t("Villa / Large Home")}</option>
                            <option value="Holiday Home">{t("Holiday Home")}</option>
                          </Select>
                        </Field>
                        <Field className="md:col-span-2">
                          <Label htmlFor="location">{t("Area in Antalya")}</Label>
                          <Input
                            id="location"
                            value={form.location}
                            onChange={(e) =>
                              updateField("location", e.target.value)
                            }
                            placeholder={t("e.g. Muratpaşa, Lara or Konyaaltı")}
                            autoComplete="address-level2"
                          />
                        </Field>
                        <details className="md:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.025]">
                          <summary className="cursor-pointer text-sm font-semibold text-slate-700 dark:text-slate-200">{t("Add optional property details for a more accurate estimate")}</summary>
                          <div className="mt-5 grid gap-5 md:grid-cols-2">
                            <Field>
                              <Label htmlFor="bathrooms">{t("Bathrooms")}</Label>
                              <Select
                                id="bathrooms"
                                value={form.bathrooms}
                                onChange={(e) =>
                                  updateField("bathrooms", e.target.value)
                                }
                              >
                                <option>1</option>
                                <option>2</option>
                                <option>3</option>
                                <option>4+</option>
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="propertySize">{t("Approximate size")}</Label>
                              <Input
                                id="propertySize"
                                value={form.propertySize}
                                onChange={(e) =>
                                  updateField("propertySize", e.target.value)
                                }
                                placeholder={t("e.g. 100 m²")}
                              />
                            </Field>
                            <Field>
                              <Label htmlFor="furnished">{t("Furnished?")}</Label>
                              <Select
                                id="furnished"
                                value={form.furnished}
                                onChange={(e) =>
                                  updateField("furnished", e.target.value)
                                }
                              >
                                <option value="Yes">{t("Yes")}</option>
                                <option value="No">{t("No")}</option>
                                <option value="Partly">{t("Partly")}</option>
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="propertyCondition">{t("Current condition")}</Label>
                              <Select
                                id="propertyCondition"
                                value={form.propertyCondition}
                                onChange={(e) =>
                                  updateField(
                                    "propertyCondition",
                                    e.target.value,
                                  )
                                }
                              >
                                <option value="Normally maintained">{t("Normally maintained")}</option>
                                <option value="Needs extra attention">{t("Needs extra attention")}</option>
                                <option value="Heavily soiled">{t("Heavily soiled")}</option>
                                <option value="Empty / recently renovated">{t("Empty / recently renovated")}</option>
                                <option value="Not sure">{t("Not sure")}</option>
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="floorNumber">{t("Floor")}</Label>
                              <Input
                                id="floorNumber"
                                value={form.floorNumber}
                                onChange={(e) =>
                                  updateField("floorNumber", e.target.value)
                                }
                                placeholder={t("e.g. 7th floor")}
                              />
                            </Field>
                            <Field>
                              <Label htmlFor="elevator">{t("Elevator available?")}</Label>
                              <Select
                                id="elevator"
                                value={form.elevator}
                                onChange={(e) =>
                                  updateField("elevator", e.target.value)
                                }
                              >
                                <option value="Yes">{t("Yes")}</option>
                                <option value="No">{t("No")}</option>
                                <option value="Not applicable">{t("Not applicable")}</option>
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="fullAddress">{t("Address or nearby landmark (optional)")}</Label>
                              <Input
                                id="fullAddress"
                                value={form.fullAddress}
                                onChange={(e) =>
                                  updateField("fullAddress", e.target.value)
                                }
                                placeholder={t("Street, building or a nearby landmark")}
                                autoComplete="street-address"
                              />
                            </Field>
                          </div>
                        </details>
                      </div>
                    </div>
                  ) : null}

                  {formStep === 1 ? (
                    <div className="space-y-7">
                      <StepIntro
                        eyebrow={t("Build the scope")}
                        title={t("Choose everything you need")}
                        text={t("Select as much as you like. Specialist details only appear when relevant.")}
                      />
                      {form.serviceType === "Deep Cleaning" ? (
                        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-100">
                          <p className="font-semibold">{t("Included in Deep Cleaning")}</p>
                          <p className="mt-1">{t("Detailed room cleaning, normal surface cleaning of sofas and armchairs, plus curtain removal, washing and rehanging are included. Machine washing of sofa fabric, armchairs or mattresses is a separate specialist service only when you select it below.")}</p>
                        </div>
                      ) : null}
                      <Field>
                        <Label htmlFor="suppliesNeeded">{t("Should the team bring all supplies and equipment?")}</Label>
                        <Select
                          id="suppliesNeeded"
                          value={form.suppliesNeeded}
                          onChange={(e) =>
                            updateField("suppliesNeeded", e.target.value)
                          }
                        >
                          <option value="No">{t("No")}</option>
                          <option value="Yes">{t("Yes")}</option>
                        </Select>
                      </Field>
                      <fieldset>
                        <legend className="mb-3 text-sm font-medium text-slate-700 dark:text-slate-200">{t("Additional services")}</legend>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {extraTaskOptions.map((task) => {
                            const active = form.extraTasks.includes(task);
                            return (
                              <button
                                key={task}
                                type="button"
                                aria-pressed={active}
                                onClick={() => toggleExtraTask(task)}
                                className={`flex min-h-14 items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${active ? "border-slate-950 bg-slate-950 text-white shadow-sm dark:border-white dark:bg-white dark:text-slate-950" : "border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-400 hover:bg-white dark:border-white/10 dark:bg-white/[0.035] dark:text-slate-200 dark:hover:bg-white/[0.07]"}`}
                              >
                                <span>
                                  {t(extraTaskLabel(task, form.serviceType))}
                                </span>
                                <span
                                  className={`ml-3 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs ${active ? "border-white/30 bg-white/15 dark:border-slate-900/20 dark:bg-slate-900/10" : "border-slate-300 dark:border-white/15"}`}
                                >
                                  {active ? "✓" : "+"}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </fieldset>
                      {form.extraTasks.includes(
                        "Sofa & armchair deep cleaning",
                      ) ? (
                        <DetailPanel title={t("Optional machine sofa & armchair washing")}>
                          <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                              <Label htmlFor="sofaType">{t("Main sofa type")}</Label>
                              <Select
                                id="sofaType"
                                value={form.sofaType}
                                onChange={(e) =>
                                  updateField("sofaType", e.target.value)
                                }
                              >
                                <option value="Standard sofa">{t("Standard sofa")}</option>
                                <option value="L-shaped / corner sofa">{t("L-shaped / corner sofa")}</option>
                                <option value="Sofa bed">{t("Sofa bed")}</option>
                                <option value="Large modular / sectional">{t("Large modular / sectional")}</option>
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="sofaSeats">{t("Approx. seats")}</Label>
                              <Select
                                id="sofaSeats"
                                value={form.sofaSeats}
                                onChange={(e) =>
                                  updateField("sofaSeats", e.target.value)
                                }
                              >
                                {[2, 3, 4, 5, 6, 7, 8].map((count) => (
                                  <option key={count}>{count}</option>
                                ))}
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="armchairCount">{t("Armchairs")}</Label>
                              <Select
                                id="armchairCount"
                                value={form.armchairCount}
                                onChange={(e) =>
                                  updateField("armchairCount", e.target.value)
                                }
                              >
                                {[0, 1, 2, 3, 4].map((count) => (
                                  <option key={count}>{count}</option>
                                ))}
                              </Select>
                            </Field>
                          </div>
                        </DetailPanel>
                      ) : null}
                      {form.extraTasks.includes("Curtain cleaning") ? (
                        <DetailPanel title={t("Curtain details")}>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <Input
                              value={form.curtainCount}
                              onChange={(e) =>
                                updateField("curtainCount", e.target.value)
                              }
                              placeholder={t("Number of curtains / rooms")}
                            />
                            <Input
                              value={form.curtainType}
                              onChange={(e) =>
                                updateField("curtainType", e.target.value)
                              }
                              placeholder={t("Sheer, blackout, roller, unknown…")}
                            />
                          </div>
                        </DetailPanel>
                      ) : null}
                      {form.extraTasks.includes("Mattress deep cleaning") ? (
                        <DetailPanel title={t("Optional machine mattress washing")}>
                          <div className="grid gap-4 sm:grid-cols-3">
                            <Field>
                              <Label htmlFor="singleMattressCount">{t("Single")}</Label>
                              <Select
                                id="singleMattressCount"
                                value={form.singleMattressCount}
                                onChange={(e) =>
                                  updateField(
                                    "singleMattressCount",
                                    e.target.value,
                                  )
                                }
                              >
                                {[0, 1, 2, 3, 4].map((count) => (
                                  <option key={count}>{count}</option>
                                ))}
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="doubleMattressCount">{t("Double")}</Label>
                              <Select
                                id="doubleMattressCount"
                                value={form.doubleMattressCount}
                                onChange={(e) =>
                                  updateField(
                                    "doubleMattressCount",
                                    e.target.value,
                                  )
                                }
                              >
                                {[0, 1, 2, 3, 4].map((count) => (
                                  <option key={count}>{count}</option>
                                ))}
                              </Select>
                            </Field>
                            <Field>
                              <Label htmlFor="kingMattressCount">{t("King / queen")}</Label>
                              <Select
                                id="kingMattressCount"
                                value={form.kingMattressCount}
                                onChange={(e) =>
                                  updateField(
                                    "kingMattressCount",
                                    e.target.value,
                                  )
                                }
                              >
                                {[0, 1, 2, 3, 4].map((count) => (
                                  <option key={count}>{count}</option>
                                ))}
                              </Select>
                            </Field>
                          </div>
                        </DetailPanel>
                      ) : null}
                      <div className="grid gap-5 md:grid-cols-2">
                        <Field>
                          <Label htmlFor="pets">{t("Any pets?")}</Label>
                          <Select
                            id="pets"
                            value={form.pets}
                            onChange={(e) =>
                              updateField("pets", e.target.value)
                            }
                          >
                            <option value="No">{t("No")}</option>
                            <option value="Yes">{t("Yes")}</option>
                          </Select>
                        </Field>
                        <Field>
                          <Label htmlFor="allergies">{t("Cleaning product preferences (no medical details)")}</Label>
                          <Input
                            id="allergies"
                            value={form.allergies}
                            onChange={(e) =>
                              updateField("allergies", e.target.value)
                            }
                            placeholder={t("For example, fragrance-free products")}
                          />
                        </Field>
                      </div>
                    </div>
                  ) : null}

                  {formStep === 2 ? (
                    <div className="space-y-7">
                      <StepIntro
                        eyebrow={t("Timing & access")}
                        title={t("What timing would work for you?")}
                        text={t("Choose your first preference and tell us how flexible you are. We will make reasonable efforts to check suitable local availability before offering any booking option.")}
                      />
                      <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm leading-6 text-sky-900 dark:border-sky-500/20 dark:bg-sky-500/10 dark:text-sky-100">{t("Your preferred date is not yet a confirmed appointment. If it is unavailable, we may email suitable alternatives for you to accept or decline.")}</div>
                      <div className="grid gap-5 md:grid-cols-2">
                        <Field>
                          <Label htmlFor="preferredDate">{t("First-choice date (optional)")}</Label>
                          <Input
                            id="preferredDate"
                            type="date"
                            value={form.preferredDate}
                            onChange={(e) =>
                              updateField("preferredDate", e.target.value)
                            }
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="preferredTime">{t("Preferred arrival time")}</Label>
                          <Input
                            id="preferredTime"
                            type="time"
                            value={form.preferredTime}
                            onChange={(e) =>
                              updateField("preferredTime", e.target.value)
                            }
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="dateFlexibility">{t("How flexible are your dates?")}</Label>
                          <Select
                            id="dateFlexibility"
                            value={form.dateFlexibility}
                            onChange={(e) =>
                              updateField("dateFlexibility", e.target.value)
                            }
                          >
                            <option value="This date only">{t("This date only")}</option>
                            <option value="Flexible by 1 day">{t("Flexible by 1 day")}</option>
                            <option value="Flexible by 3 days">{t("Flexible by 3 days")}</option>
                            <option value="Flexible within the same week">{t("Flexible within the same week")}</option>
                            <option value="Please suggest the earliest available option">{t("Please suggest the earliest available option")}</option>
                            <option value="I’m fully flexible">{t("I’m fully flexible")}</option>
                          </Select>
                        </Field>
                        <Field>
                          <Label htmlFor="frequency">{t("Cleaning frequency")}</Label>
                          <Select
                            id="frequency"
                            value={form.frequency}
                            onChange={(e) =>
                              updateField(
                                "frequency",
                                e.target.value as FrequencyType,
                              )
                            }
                          >
                            <option value="One-time">{t("One-time")}</option>
                            <option value="Weekly">{t("Weekly")}</option>
                            <option value="Bi-weekly">{t("Bi-weekly")}</option>
                            <option value="Monthly">{t("Monthly")}</option>
                            <option value="Not sure yet">{t("Not sure yet")}</option>
                          </Select>
                        </Field>
                        <Field>
                          <Label htmlFor="parkingAvailable">{t("Parking nearby?")}</Label>
                          <Select
                            id="parkingAvailable"
                            value={form.parkingAvailable}
                            onChange={(e) =>
                              updateField("parkingAvailable", e.target.value)
                            }
                          >
                            <option value="Not sure">{t("Not sure")}</option>
                            <option value="Yes">{t("Yes")}</option>
                            <option value="No">{t("No")}</option>
                            <option value="Paid parking only">{t("Paid parking only")}</option>
                          </Select>
                        </Field>
                        <Field>
                          <Label htmlFor="accessDetails">{t("Access arrangement")}</Label>
                          <Input
                            id="accessDetails"
                            value={form.accessDetails}
                            onChange={(e) =>
                              updateField("accessDetails", e.target.value)
                            }
                            placeholder={t("I will be home, key handover, reception…")}
                          />
                        </Field>
                      </div>
                    </div>
                  ) : null}

                  {formStep === 3 ? (
                    <div className="space-y-7">
                      <StepIntro
                        eyebrow={t("Almost done")}
                        title={t("Where should we send the available options?")}
                        text={t("We manually review your request, make reasonable efforts to check suitable local provider availability, and email you before any booking or payment.")}
                      />
                      <div className="grid gap-5 md:grid-cols-2">
                        <Field>
                          <Label htmlFor="fullName">{t("Full name")}</Label>
                          <Input
                            id="fullName"
                            value={form.fullName}
                            onChange={(e) =>
                              updateField("fullName", e.target.value)
                            }
                            placeholder={t("Your full name")}
                            required
                            autoComplete="name"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="email">{t("Email")}</Label>
                          <Input
                            id="email"
                            type="email"
                            value={form.email}
                            onChange={(e) =>
                              updateField("email", e.target.value)
                            }
                            placeholder="you@example.com"
                            required
                            autoComplete="email"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="whatsapp">{t("WhatsApp number (optional)")}</Label>
                          <Input
                            id="whatsapp"
                            type="tel"
                            value={form.whatsapp}
                            onChange={(e) =>
                              updateField("whatsapp", e.target.value)
                            }
                            placeholder={t("Include country code")}
                            autoComplete="tel"
                          />
                        </Field>
                        <Field>
                          <Label htmlFor="preferredLanguage">{t("Preferred language")}</Label>
                          <Select
                            id="preferredLanguage"
                            value={form.preferredLanguage}
                            onChange={(e) =>
                              updateField(
                                "preferredLanguage",
                                e.target.value as LanguageType,
                              )
                            }
                          >
                            <option value="English">{t("English")}</option>
                            <option value="Russian">{t("Russian")}</option>
                            <option value="Turkish">{t("Turkish")}</option>
                          </Select>
                        </Field>
                        <Field className="md:col-span-2">
                          <Label htmlFor="specialNotes">{t("Anything else we should know?")}</Label>
                          <Textarea
                            id="specialNotes"
                            value={form.specialNotes}
                            onChange={(e) =>
                              updateField("specialNotes", e.target.value)
                            }
                            placeholder={t("Stains, priority areas, guest timings, fragile surfaces or anything else that will help us quote accurately.")}
                          />
                        </Field>
                      </div>
                      <DetailPanel title={t("Property photos (optional)")}>
                        <p className="mb-3 text-sm leading-6 text-slate-500 dark:text-slate-400">{t("Photos improve quote accuracy. Please exclude people, documents, screens and family photographs.")}</p>
                        <input
                          ref={photoInputRef}
                          id="propertyPhotos"
                          name="propertyPhotos"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          multiple
                          onChange={handlePhotoSelection}
                          disabled={
                            sending ||
                            processingPhotos ||
                            propertyPhotos.length >= MAX_PROPERTY_PHOTOS
                          }
                          className="block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 file:mr-4 file:rounded-xl file:border-0 file:bg-slate-950 file:px-4 file:py-2 file:text-sm file:font-medium file:text-white disabled:opacity-50 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:file:bg-white dark:file:text-slate-900"
                        />
                        {photoPreviews.length ? (
                          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {photoPreviews.map((preview, index) => (
                              <div
                                key={`${preview.file.name}-${index}`}
                                className="relative overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10"
                              >
                                <Image
                                  src={preview.url}
                                  alt={`${t("Property photos (optional)")} ${index + 1}`}
                                  width={320}
                                  height={224}
                                  unoptimized
                                  className="h-24 w-full object-cover"
                                />
                                <button
                                  type="button"
                                  onClick={() => removePropertyPhoto(index)}
                                  className="absolute right-2 top-2 rounded-full bg-black/70 px-2.5 py-1 text-xs text-white"
                                >{t("Remove")}</button>
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </DetailPanel>
                      <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-[#f7f5f0] p-5 dark:border-white/10 dark:bg-white/[0.035] sm:grid-cols-[1fr_auto] sm:items-center">
                        <div>
                          <p className="text-sm font-semibold">{t("Indicative all-in range")}</p>
                          <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{t("Final timing and price follow a manual scope and local availability review. This is the total customer price; CleanNestPro adds no VAT at checkout.")}</p>
                        </div>
                        <div className="text-3xl font-semibold tracking-tight">
                          {estimate}
                        </div>
                      </div>
                      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200">{t("🔒 No payment is requested now. We first check local availability. If you choose an available date and accept the final quote, we send a secure Stripe payment link and confirm the booking in writing.")}</div>
                      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-white/[0.035]">
                        <label
                          htmlFor="termsAccepted"
                          className="flex cursor-pointer items-start gap-3"
                        >
                          <input
                            id="termsAccepted"
                            name="termsAccepted"
                            type="checkbox"
                            required
                            checked={form.termsAccepted}
                            onChange={(e) =>
                              updateField("termsAccepted", e.target.checked)
                            }
                            className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 accent-slate-950"
                          />
                          <span className="text-sm leading-6 text-slate-600 dark:text-slate-300">
                            {quoteLocale === "tr"
                              ? "Bu talebin kesin rezervasyon olmadığını anlıyorum. "
                              : quoteLocale === "ru"
                                ? "Я понимаю, что это запрос, а не подтверждённое бронирование. "
                                : "I understand that this is an availability and quote request, not a confirmed booking. I agree to the "}
                            <Link href="/terms" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 underline underline-offset-2 dark:text-white">
                              {t("Terms of Service")}
                            </Link>
                            {quoteLocale === "tr" ? " kabul ediyorum ve " : quoteLocale === "ru" ? " принимаю и подтверждаю ознакомление с " : " and acknowledge the "}
                            <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-900 underline underline-offset-2 dark:text-white">
                              {t("Privacy Policy")}
                            </Link>
                            {quoteLocale === "tr" ? " metnini okuduğumu onaylıyorum." : quoteLocale === "ru" ? "." : "."}
                          </span>
                        </label>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="border-t border-slate-200 bg-slate-50/70 px-6 py-5 dark:border-white/10 dark:bg-white/[0.025] md:px-9">
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={goToPreviousStep}
                      disabled={formStep === 0}
                      className="rounded-2xl border border-slate-300 px-5 py-3 text-sm font-medium transition hover:bg-white disabled:invisible dark:border-white/15 dark:hover:bg-white/5"
                    >{t("Back")}</button>
                    {formStep < quoteSteps.length - 1 ? (
                      <button
                        type="button"
                        onClick={goToNextStep}
                        className="rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-slate-950"
                      >{t("Continue")}<span aria-hidden="true">→</span>
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={sending || processingPhotos}
                        className="rounded-2xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-slate-950"
                      >
                        {processingPhotos
                          ? t("Preparing photos…")
                          : sending
                            ? t("Sending…")
                            : t("Check local availability")}
                      </button>
                    )}
                  </div>
                </div>

                {submitted ? (
                  <div className="m-6 rounded-[24px] border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">{t("Your availability and quote request has been sent.")}</p>
                    <p className="mt-2 text-sm leading-6 text-emerald-700/90 dark:text-emerald-200/90">{t("Thank you. We’ll review the scope, check suitable local provider availability, and email you with any suitable option or alternatives we are able to source. Nothing is booked and no payment is due yet.")}</p>
                  </div>
                ) : null}

                <p className="mx-6 mb-6 mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  {t("Are you a cleaner in Antalya?")}{" "}
                  <Link
                    href="/apply"
                    className="underline hover:text-black dark:hover:text-white"
                  >{t("Apply to work with us")}</Link>
                </p>
              </motion.form>
            </div>
          </div>
        </motion.section>

        {quoteLocale !== "en" ? (
          <section lang={quoteLocale} className="bg-[#f4f6f2] px-6 py-16 dark:bg-[#13201e]">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-3xl font-semibold text-slate-900 dark:text-white">
                {quoteLocale === "tr" ? "Teklif süreci nasıl işler?" : "Как работает запрос?"}
              </h2>
              <div className="mt-8 grid gap-5 md:grid-cols-3">
                {(quoteLocale === "tr"
                  ? [
                      ["1. Bilgileri paylaşın", "Mülkünüzü, hizmet türünü ve uygun tarihleri belirtin. Fotoğraf eklemek isteğe bağlıdır."],
                      ["2. Uygunluğu kontrol edelim", "Bağımsız yerel hizmet sağlayıcılarından uygunluk ve kapsam bilgisi alalım."],
                      ["3. Teklifi onaylayın", "Kesin ücret ve tarih yazılı olarak iletilir. Kabul ederseniz güvenli ödeme bağlantısı gönderilir."],
                    ]
                  : [
                      ["1. Опишите объект", "Укажите тип уборки, параметры жилья и предпочтительные даты. Фото необязательны."],
                      ["2. Мы проверим доступность", "Уточним объём работ и варианты у независимых местных исполнителей."],
                      ["3. Подтвердите предложение", "Получите финальную стоимость и дату письменно. Оплата — только после вашего согласия."],
                    ]
                ).map(([title, desc]) => (
                  <article key={title} className="rounded-3xl bg-white p-7 shadow-sm dark:bg-white/5">
                    <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
                    <p className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">{desc}</p>
                  </article>
                ))}
              </div>
              <p className="mt-10 text-sm leading-7 text-slate-600 dark:text-slate-300">
                {quoteLocale === "tr"
                  ? "Not: Temizlik hizmeti bağımsız yerel ekipler tarafından sağlanır. CleanNestPro iletişim, teklif, ödeme ve müşteri desteğini koordine eder. Tahmini fiyat nihai teklif değildir."
                  : "Примечание: уборку выполняют независимые местные исполнители. CleanNestPro координирует коммуникацию, предложения, оплату и поддержку. Предварительная оценка не является окончательной ценой."}
              </p>
              <a href="#quote-form" className="mt-6 inline-block rounded-full bg-[#122522] px-6 py-3 font-semibold text-white">
                {quoteLocale === "tr" ? "Forma dön" : "Вернуться к форме"}
              </a>
            </div>
          </section>
        ) : null}
        {quoteLocale === "en" ? (
          <>
        <motion.section
          id="faq"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.14 }}
          variants={staggerWrap}
          className="mx-auto max-w-6xl px-6 py-24 md:px-8"
        >
          <motion.div
            variants={fadeUp}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-slate-400">
              FAQ
            </div>
            <h2 className="text-3xl font-semibold tracking-tight md:text-5xl">
              Frequently asked questions
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-300">
              Clear answers about local delivery, our coordination role and what
              you can expect if something needs attention.
            </p>
          </motion.div>

          <div className="mx-auto mt-14 space-y-4">
            {faqs.map((item) => (
              <motion.details
                key={item.q}
                variants={softReveal}
                className="group rounded-[28px] border border-slate-200 bg-white p-6 shadow-sm open:shadow-md dark:border-white/10 dark:bg-white/5"
              >
                <summary className="cursor-pointer list-none text-lg font-semibold marker:hidden">
                  <div className="flex items-center justify-between gap-4">
                    <span>{item.q}</span>
                    <span className="text-slate-400 transition group-open:rotate-45">
                      +
                    </span>
                  </div>
                </summary>
                <p className="mt-4 max-w-4xl leading-7 text-slate-600 dark:text-slate-300">
                  {item.a}
                </p>
              </motion.details>
            ))}
          </div>
        </motion.section>

        <motion.section
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.16 }}
          variants={fadeUp}
          className="mx-auto max-w-5xl px-6 pb-24 text-center md:px-8"
        >
          <div className="rounded-[36px] border border-slate-200 bg-white px-8 py-12 shadow-[0_18px_60px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/5 dark:shadow-none">
            <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
              Local cleaning, backed by accountable coordination
            </h2>

            <p className="mx-auto mt-5 max-w-3xl leading-8 text-slate-600 dark:text-slate-300">
              CleanNestPro is a UK-based coordination service for international
              clients in Antalya. Local independent professionals perform the
              cleaning; we manage the customer experience around it with clear
              communication, written coordination, secure payment and responsive
              follow-up. Perfection is an aspiration. Accountability is the
              promise.
            </p>
          </div>
        </motion.section>

          </>
        ) : null}

        {quoteLocale === "en" ? (
          <>
            <ChatAssistant />
            <Footer />
          </>
        ) : (
          <footer lang={quoteLocale} className="border-t border-slate-200 bg-white py-14 text-slate-700 dark:border-white/10 dark:bg-[#0f172a] dark:text-slate-200">
            <div className="mx-auto max-w-6xl px-6">
              <div className="grid gap-8 md:grid-cols-2">
                <div>
                  <h2 className="text-xl font-semibold">CleanNestPro</h2>
                  <p className="mt-4 max-w-lg text-sm leading-7">
                    {quoteLocale === "tr"
                      ? "Antalya'da bağımsız yerel temizlik ekipleriyle profesyonel temizlik koordinasyonu. İhtiyaçlarınızı ve tarih tercihlerinizi yazılı olarak değerlendiriyoruz."
                      : "Профессиональная координация уборки в Анталье с независимыми местными исполнителями. Условия и доступность подтверждаются письменно."}
                  </p>
                  <p className="mt-3 text-sm">support@cleannestpro.com</p>
                </div>
                <div>
                  <h3 className="font-semibold">{quoteLocale === "tr" ? "İlgili sayfalar" : "Полезные страницы"}</h3>
                  <div className="mt-4 flex flex-col items-start gap-3 text-sm">
                    {quoteLocale === "tr" ? (
                      <>
                        <Link className="hover:underline" href="/tr/luks-villa-temizligi-antalya">Lüks villa temizliği</Link>
                        <Link className="hover:underline" href="/tr/profesyonel-ev-temizligi-antalya">Profesyonel ev temizliği</Link>
                        <Link className="hover:underline" href="/tr/detayli-temizlik-antalya">Detaylı temizlik</Link>
                      </>
                    ) : (
                      <>
                        <Link className="hover:underline" href="/ru">Уборка в Анталье</Link>
                        <Link className="hover:underline" href="/ru/uborka-kvartir-antaliya">Уборка квартир</Link>
                        <Link className="hover:underline" href="/ru/generalnaya-uborka-antaliya">Генеральная уборка</Link>
                      </>
                    )}
                    <Link className="hover:underline" href="/terms">{quoteLocale === "tr" ? "Hizmet şartları (İngilizce)" : "Условия обслуживания (англ.)"}</Link>
                    <Link className="hover:underline" href="/privacy-policy">{quoteLocale === "tr" ? "Gizlilik politikası (İngilizce)" : "Политика конфиденциальности (англ.)"}</Link>
                  </div>
                </div>
              </div>
              <p className="mt-10 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">© {new Date().getFullYear()} CleanNestPro · BetaOffice Ltd</p>
            </div>
          </footer>
        )}
      </main>
    </>
  );
}

function Field({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

function StepIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
        {eyebrow}
      </p>
      <h4 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
        {title}
      </h4>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
        {text}
      </p>
    </div>
  );
}

function DetailPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[24px] border border-slate-200 bg-slate-50/70 p-5 dark:border-white/10 dark:bg-white/[0.035]">
      <p className="mb-3 text-sm font-semibold text-slate-800 dark:text-slate-100">
        {title}
      </p>
      {children}
    </div>
  );
}

function Label({
  children,
  htmlFor,
}: {
  children: React.ReactNode;
  htmlFor: string;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
    >
      {children}
    </label>
  );
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-white/25 dark:focus:ring-white/10 dark:[color-scheme:dark]"
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-slate-500 focus:ring-2 focus:ring-slate-200 [color-scheme:light] dark:border-white/15 dark:bg-slate-900 dark:text-white dark:focus:border-white/25 dark:focus:ring-white/10 dark:[color-scheme:dark]"
    >
      {props.children}
    </select>
  );
}

function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      rows={5}
      className="w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200 dark:border-white/15 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-400 dark:focus:border-white/25 dark:focus:ring-white/10"
    />
  );
}
