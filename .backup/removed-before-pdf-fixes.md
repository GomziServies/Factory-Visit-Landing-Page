# Backup of Removed / Replaced Items (14 Dec 2026)

This file records every item removed or replaced while applying the `Factory visit page fix list` PDF so any item can be restored anytime.

## 1. Removed from `public/content.json` -> `certifications`
```json
{
  "name": "WHO",
  "label": "Profile Mark",
  "image": "/certs/who.webp"
},
{
  "name": "FDA",
  "label": "Profile Mark",
  "image": "/certs/fda.webp"
}
```
*(Original image files `public/certs/who.webp`, `public/certs/who.png`, `public/certs/fda.webp` are still preserved on disk.)*

## 2. Original `public/content.json` -> `budgetBands` & `quantityBands`
- `budgetBands`: `[]`
- `quantityBands`: `[]`

## 3. Replaced Texts in `src/App.jsx` & `src/components/Footer.jsx`
- **FAQ "Is there a fee?" (old):**
  `"Every visit is screened to keep batches small and productive. Our team shares all visit arrangements transparently during your screening call before you confirm travel."`
- **FAQ "Can I see the factory online first?" (old):**
  `"Yes. Watch our Virtual Factory Tour right on this page, and let our team know if you prefer an online introduction call before travelling to Surat."`
- **Guidance card (old):**
  `"Not sure if you are ready to travel yet? Watch our virtual factory walkthrough or connect with our team first."`
- **Next Visit Batches subtitle (when `batches.length === 0`, old):**
  `"Click an open batch below to pre-select your preferred start date in the application form."`
- **Final CTA heading (when `!nextBatch`, old):**
  `"Seats for upcoming batches are filling up."`
- **Final CTA kicker & Footer tagline (old):**
  `"SEE IT. TASTE IT. LEAVE WITH YOUR OWN BRAND."`
  `"See it. Taste it. Leave with your own brand."`
- **Virtual tour intro (old):**
  `"Explore every zone of our Surat Supplement manufacturing facility — from raw material verification to flavour tasting."`
- **LocalBusiness schema URL (old):**
  `"https://gomzilifesciences.in/factory-visit"`

## 4. Original 4 Heavy PNG Images (backed up in `.backup/images/` if moved/compressed)
- `public/images/industrial-truck-loading-inspection.png` (2,386,644 bytes)
- `public/images/process-filling-line-new.png` (2,262,760 bytes)
- `public/images/gomzi-whey-protein-packaging-line.png` (2,012,377 bytes)
- `public/images/process-lab-testing-new.png` (1,863,803 bytes)

## 5. Original `h1` CSS in `src/premium.css`
- `h1, h2, h3, h4 { letter-spacing: -.055em; }` (line 25)

## 6. Removed Dynamic Schema `useEffect` from `src/App.jsx`
```jsx
  useEffect(() => {
    if (!config) return;
    const localBusiness = document.createElement("script");
    localBusiness.type = "application/ld+json";
    localBusiness.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: "Gomzi Lifesciences",
      url: "https://factory-visit-landing-page.vercel.app/",
      email: config.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: config.address,
        addressLocality: "Surat",
        addressRegion: "Gujarat",
        postalCode: "394510",
        addressCountry: "IN",
      },
      ...(config.phone ? { telephone: config.phone } : {}),
    });

    const faqSchema = document.createElement("script");
    faqSchema.type = "application/ld+json";
    faqSchema.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(([q, a]) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    });

    document.head.append(localBusiness, faqSchema);
    return () => {
      localBusiness.remove();
      faqSchema.remove();
    };
  }, [config]);
```
