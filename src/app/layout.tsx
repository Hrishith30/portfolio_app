import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { DISCIPLINES, EDUCATION, EXPERIENCES, PROFILE, PROJECTS } from "@/data/portfolio";
import { ThemeFloatingToggle } from "@/components/motion/ThemeFloatingToggle";
import { GA_MEASUREMENT_ID } from "@/lib/analytics";

const bricolage = localFont({
  src: "../fonts/bricolage-grotesque-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

const ibmPlex = localFont({
  src: [
    { path: "../fonts/ibm-plex-sans-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-600-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/ibm-plex-sans-latin-700-normal.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-ibm-plex",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/jetbrains-mono-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#EAEEF3",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(PROFILE.siteUrl),
  title: {
    default: `${PROFILE.name} — Forward Deployed AI Engineer`,
    template: `%s | ${PROFILE.shortName}`,
  },
  description:
    "Portfolio of Hrishith Raj Reddy Malgireddy — AI-focused Forward Deployed Engineer and Founding Software Developer building GenAI agents, RAG systems, PyTorch models, Django/Next.js applications, and GCP/AWS security architectures.",
  keywords: [
    "Hrishith Raj Reddy Malgireddy",
    "Forward Deployed Engineer",
    "Founding Software Developer",
    "AI Engineer Portfolio",
    "GenAI",
    "RAG",
    "PyTorch",
    "Cure Culture",
    "University of Missouri Columbia",
    "Next.js",
    "Tailwind CSS",
    "Framer Motion",
  ],
  authors: [{ name: PROFILE.name, url: PROFILE.github }],
  creator: PROFILE.name,
  publisher: PROFILE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: `${PROFILE.shortName} — Portfolio`,
    title: `${PROFILE.name} — Forward Deployed AI Engineer`,
    description: PROFILE.manifestoLead,
  },
  twitter: {
    card: "summary_large_image",
    title: `${PROFILE.name} — Forward Deployed AI Engineer`,
    description: PROFILE.manifestoLead,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

function buildStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${PROFILE.siteUrl}/#website`,
        url: PROFILE.siteUrl,
        name: `${PROFILE.name} Portfolio`,
        description: PROFILE.manifestoLead,
        inLanguage: "en-US",
      },
      {
        "@type": "ProfilePage",
        "@id": `${PROFILE.siteUrl}/#profilepage`,
        url: PROFILE.siteUrl,
        name: `${PROFILE.name} — Forward Deployed AI Engineer`,
        mainEntity: { "@id": `${PROFILE.siteUrl}/#person` },
      },
      {
        "@type": "Person",
        "@id": `${PROFILE.siteUrl}/#person`,
        name: PROFILE.name,
        givenName: "Hrishith Raj Reddy",
        familyName: "Malgireddy",
        jobTitle: PROFILE.role,
        description: PROFILE.manifestoBody,
        email: `mailto:${PROFILE.email}`,
        telephone: PROFILE.phone,
        url: PROFILE.siteUrl,
        sameAs: [PROFILE.github, PROFILE.linkedin],
        address: {
          "@type": "PostalAddress",
          addressLocality: "Columbia",
          addressRegion: "MO",
          addressCountry: "US",
        },
        alumniOf: EDUCATION.map((edu) => ({
          "@type": "EducationalOrganization",
          name: edu.institution,
        })),
        worksFor: {
          "@type": "Organization",
          name: EXPERIENCES[0].company,
        },
        knowsAbout: DISCIPLINES.flatMap((d) => d.items),
      },
      {
        "@type": "ItemList",
        "@id": `${PROFILE.siteUrl}/#projects`,
        name: "AI & Software Engineering Projects",
        itemListElement: PROJECTS.map((project, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "CreativeWork",
            name: project.title,
            description: project.lead,
            keywords: project.stack.join(", "),
            author: { "@id": `${PROFILE.siteUrl}/#person` },
          },
        })),
      },
    ],
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const structuredData = buildStructuredData();

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${ibmPlex.variable} ${jetbrainsMono.variable} antialiased`}
    >
      <body className="min-h-screen flex flex-col bg-stone text-ink">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('hm-theme')==='dark')document.documentElement.classList.add('dark');}catch{}",
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        {children}
        <ThemeFloatingToggle />
      </body>
      {GA_MEASUREMENT_ID ? <GoogleAnalytics gaId={GA_MEASUREMENT_ID} /> : null}
    </html>
  );
}
