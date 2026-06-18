import { GITHUB_REPO, SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["WebApplication", "SoftwareApplication"],
  name: SITE_NAME,
  alternateName: "AI Video Learning Assistant",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  sameAs: GITHUB_REPO,
  description: SITE_TAGLINE,
  image: `${SITE_URL}/og.png`,
  screenshot: `${SITE_URL}/og.png`,
  keywords: [
    "AI video learning assistant",
    "video to mindmap",
    "structured video notes",
    "AI quiz from video",
    "video study tool",
  ],
  featureList: [
    "Generate interactive mindmaps from video content",
    "Create structured, timestamped notes with keyframe screenshots",
    "Practice with context-aware AI Q&A",
    "Generate quizzes based on video knowledge points",
    "Navigate bidirectionally between mindmap, notes, and video timestamps",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
