import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { Metadata } from "next";
import defaultImage from '@/assets/photo_website_preview.jpg';
import FaqList from "@/components/layouts/FaqList";
import MuiLink from "@mui/material/Link";
import NextLink from "next/link";
import { SITE_URL } from "@/seo/constants";
import { FAQPage as FAQPageSchema } from 'schema-dts';
import { stripMarkdownLinks } from "@/seo/markdownPlaintext";
import { jsonLdGraph, sanitizeJsonLdHtml } from "@/seo/jsonLdHtml";

const faqs = [
  {
    id: "about-the-directory",
    category: "About the Directory",
    items: [
      {
        question: "Who runs this site?",
        answer: "Katrina and Ivy! We are two Asian-American women who think it's too hard to find vendors for Asian-specific needs. Read more about why we started the directory on our [About](/about) page."
      },
      {
        question: "Why is the directory focused on Asian brides?",
        answer: "Finding a makeup artist who knows how to work with Asian features is harder than it should be. An artist might be rated five stars online but have no experience with Asian skin tones or eye shapes. We've experienced this firsthand, and built this directory so it's easier to find artists who make you feel your best.",
      },
      {
        question: "How do I find artists near me?",
        answer: "Head to the [Vendors](/vendors) page and enter your wedding location to see nearby artists. You can narrow results by skill (like Thai or South Asian makeup), by services, or to artists who travel worldwide.",
      },
      {
        question: "How do I contact an artist?",
        answer: "Open the artist's profile and click "Get a Quote" or "Contact". Tell them about your wedding date, the services you need, and your preferred makeup style, and the artist will reach out to you directly if it's a good fit.",
      },
      {
        question: "Why are most artists listed based in the United States?",
        answer: "We live in the U.S., so that was the easiest information to compile. We hope to expand the directory in the future!",
      },
      {
        question: "I'm looking for an artist who specializes in X.",
        answer: "Try the skill and service filters on the [Vendors](/vendors) page first. We are also working on adding more information to our listings, so please [reach out to us](/contact) if you are looking for something specific, and we can try to help!",
      },
      {
        question: "Can I recommend an artist?",
        answer: "Yes, please do! If you know a great hair and makeup artist for Asian features, [submit a recommendation](/recommend) to help us grow the directory.",
      },
      {
        question: "I'm a makeup artist. How do I get listed?",
        answer: "Visit our [For Vendors](/for-vendors) page to learn how to join the directory or claim your existing profile.",
      },
      {
        question: "One of your listings has inaccurate information!",
        answer: "We're sorry about that! Please [reach out to us](/partner/contact) so we can update it. Our listings are based on vendor websites and social media. While we strive for accuracy, mistakes happen. Let us know, and we'll make it right!"
      },
    ],
  },
  {
    id: "hair-and-makeup",
    category: "Hair & Makeup",
    items: [
      {
        question: "What does MUA and HMUA stand for?",
        answer: "MUA means Makeup Artist. HMUA is a Hair and Makeup Artist.",
      },
      {
        question: "When should I book hair and makeup for my wedding?",
        answer: "It depends on the artist's demand and whether your wedding date is during peak season, but generally 6 to 12 months in advance is recommended. This also gives you time to do a trial session if you want one.",
      },
      {
        question: "How do I prepare for a makeup trial?",
        answer: "Bring inspiration photos (even imperfect ones), and be upfront about what you like and dislike so changes happen at the trial rather than on your wedding day. Arrive with clean, hydrated skin, and bring photos of your dress and any hair accessories. Don't be discouraged if it takes more than one trial to find your look. Hear more trial tips from artists like [Lyndsey Ariel Pozo](/blog/artist-spotlight-lyndsey-ariel-pozo), [Jenny Nguyen](/blog/artist-spotlight-jenny-nguyen), [Mable Pang](/blog/makeup-artist-spotlight-mable-pang), and [Coco Liu](/blog/artist-spotlight-coco-liu).",
      },
      {
        question: "Why do some artists charge travel fees?",
        answer: "Travel fees cover transportation costs (fuel, tolls, parking) for artists to reach your wedding and additional time to set up equipment. Not all artists charge travel fees, especially if they are local to your wedding venue. You can also consider going to the artist's studio instead of the artist traveling to you.",
      },
      {
        question: "Do you tip hair and makeup artists for a wedding?",
        answer: "If your HMUA owns their business, tipping isn't required but appreciated. Otherwise, the industry standard is 15-20%. Other ways to show appreciation include writing a positive review, referring friends, and providing a meal if they are staying to do touch-ups.",
      },
      {
        question: "Can I do my own wedding makeup?",
        answer: "Yes! Just remember to test how it photographs, especially with flash, and ensure it lasts throughout the day.",
      },
      {
        question: "How do I keep my makeup from melting in heat and humidity?",
        answer: "Start with a good sunscreen, then use waterproof mascara and smudge-proof liner, and keep blotting papers and a face mist on hand for touch-ups. Learn [how Thai makeup stays flawless in heat, humidity, and rain](/blog/thai-makeup-techniques-how-thai-beauty-stays-flawless-in-heat-humidity-and), and compare [Korean, Japanese, and American sunscreens](/blog/the-best-sunscreen-to-prepare-for-your-wedding-korean-japanese-and-american-formulas) for your wedding.",
      },
      {
        question: "What is South Asian bridal makeup?",
        answer: "South Asian bridal makeup often includes bold and dramatic designs. In our [directory](/vendors), you can filter artists who are skilled in South Asian makeup.",
      },
      {
        question: "What is Thai makeup?",
        answer: "Thai makeup is on the rise around the world, especially for Asian bridal makeup. Influenced by both Hollywood glam and Korean beauty, Thai makeup creates a harmonious look that sculpts the face while highlighting Asian eyes and natural features. In our [directory](/vendors), you can filter artists who are skilled in Thai makeup styles. You can also learn more about Thai makeup on our [blog](/blog/what-is-thai-makeup)."
      },
      {
        question: "What hairstyle should I wear with a qipao or áo dài?",
        answer: "With a high-collared qipao, updos and swept-back styles keep the collar and embroidery visible. With an áo dài, a low bun pairs well with a traditional khăn đóng headpiece. Bring your outfit (or a photo) to your hair trial. See our guides to [qipao wedding hairstyles](/blog/bridal-qipao-hair-inspiration) and [Vietnamese bridal hairstyles for the áo dài](/blog/vietnamese-bridal-hairstyles-ao-dai).",
      },
      {
        question: "How do I choose a traditional Chinese hairpin?",
        answer: "A single-prong zan works as an accent or fastener, a two-prong chai can hold a bun in place, and a buyao has dangling pieces that sway as you move. Bring your hairpin to your hair trial so your stylist can anchor it securely. Learn more in our [Chinese hairpin guide](/blog/chinese-wedding-hairpin-styles-materials-and-motifs).",
      },
    ],
  },
  {
    id: "cultural-attire",
    category: "Cultural Attire",
    items: [
      {
        question: "Where can I get a hanbok, áo dài, or cheongsam?",
        answer: "If you're in California, check out our guides to the best [hanbok designers](/blog/the-best-wedding-korean-hanbok-designers-in-california), [áo dài designers](/blog/the-best-wedding-ao-dai-designers-in-california), and [bridal cheongsam shops](/blog/the-best-chinese-wedding-cheongsam-designers-in-california).",
      },
      {
        question: "What is the difference between a cheongsam and a qipao?",
        answer: "They're the same dress! Cheongsam comes from Cantonese and qipao from Mandarin. Many brides wear a white gown for the ceremony and change into a red and gold cheongsam for the tea ceremony or reception. Read about [the history of the cheongsam](/blog/history-of-the-cheongsam).",
      },
      {
        question: "What is a qungua?",
        answer: "A qungua is a traditional two-piece Chinese wedding outfit made of an embroidered jacket (gua) and skirt (qun), usually in red. It's often worn for the tea ceremony. Learn about [the history and symbolism of the qungua](/blog/the-qungua-the-history-and-symbolism-chinese-wedding-dress).",
      },
      {
        question: "What is traditionally worn at Korean, Vietnamese, and Filipino weddings?",
        answer: "Learn about the history and wedding traditions of the [hanbok](/blog/the-history-of-the-hanbok), the [áo dài](/blog/history-of-the-ao-dai), and the [barong tagalog and terno](/blog/barong-tagalog-and-terno-a-story-of-heritage-culture-and-identity) on our blog.",
      },
      {
        question: "What should I wear as a guest at an Indian wedding?",
        answer: "A sari or lehenga are both great choices. Avoid white and red, and check with the couple about any modesty expectations for temple or gurdwara ceremonies. Read our [guest's guide to the sari and lehenga](/blog/what-to-wear-to-an-indian-wedding-sari-and-lehenga).",
      },
    ],
  },
  {
    id: "wedding-planning",
    category: "Wedding Planning for Asian Brides",
    items: [
      {
        question: "How do I find makeup artists who are familiar with Asian features?",
        answer: "Browse our [directory](/vendors), which focuses on artists skilled with Asian features. Social media and wedding groups can also be great sources of recommendations.",
      },
      {
        question: "How do I incorporate cultural elements into a Western wedding?",
        answer: "Consider ceremonies, attire, food, decor, and wedding gifts that reflect your culture. Get inspired by our [Asian fusion wedding ideas](/blog/asian-fusion-wedding-ideas) and our guide to [Filipino wedding traditions](/blog/filipino-wedding-traditions-veil-cord).",
      },
      {
        question: "What is a wedding tea ceremony?",
        answer: "In Chinese and Vietnamese traditions, the couple serves tea to their elders to show respect, and elders offer blessings and red envelopes in return. Learn about [the history of the wedding tea ceremony](/blog/the-history-of-the-wedding-tea-ceremony-Chinese-and-Vietnamese-traditions-explained), or find [NYC tea houses to help plan your ceremony](/blog/nyc-tea-houses-to-help-you-plan-a-wedding-tea-ceremony).",
      },
      {
        question: "How do I choose an auspicious wedding date?",
        answer: "In Chinese culture, dates are traditionally chosen using the lunar calendar, with lucky numbers like 2, 6, and 8 favored and 4 avoided. See our guide to [auspicious wedding dates](/blog/auspicious-wedding-dates-in-chinese-culture).",
      },
      {
        question: "Should I book a lion dance for my wedding?",
        answer: "A lion dance brings good luck and energy to a celebration! Book early, since custom routines can take months to prepare, and check your venue for low ceilings or hanging decor. Read about [the cultural history of the lion dance](/blog/the-cultural-history-of-the-lion-dance-and-their-roles-in-weddings) and the [best SoCal lion dance troupes](/blog/best-socal-lion-dance-troupes).",
      },
      {
        question: "What are red envelopes for at weddings?",
        answer: "Guests and elders give red envelopes with money to the couple as a blessing. Learn more about [red envelope traditions](/blog/the-meaning-of-red-envelope-traditions-from-new-year-to-weddings).",
      },
      {
        question: "Where can I host a Chinese banquet reception?",
        answer: "Check out our picks for the [best Chinese banquet halls in New York City](/blog/best-chinese-banquet-halls-for-weddings-in-new-york-city) and [LA's best Chinese restaurants for wedding banquets](/blog/las-best-chinese-restaurants-for-wedding-receptions-and-banquets).",
      },
      {
        question: "What is a Hong Kong-style engagement shoot?",
        answer: "It's a cinematic, film-inspired photo style with night lighting, motion blur, and candid moments, often with retro outfits. See [how photographers create Hong Kong-style engagement shoots](/blog/hong-kong-style-engagement-shoots-ny-la-and-beyond).",
      },
      {
        question: "Any other tips for selecting vendors for an Asian wedding?",
        answer: "Ensure photographers understand key moments. Consider using bilingual MCs or check that they can pronounce names correctly!",
      },
    ],
  },
];

export const metadata: Metadata = {
  title: "FAQ | Asian Wedding Makeup",
  description: "Learn more about our Asian wedding makeup directory, and find answers to common questions about booking Asian bridal hair and makeup artists.",
  openGraph: {
    title: 'FAQ | Asian Wedding Makeup',
    description: 'Learn more about our Asian wedding makeup directory, and find answers to common questions about booking Asian bridal hair and makeup artists.',
    url: 'https://www.asianweddingmakeup.com/faq',
    type: 'website',
    images: [
      {
        url: defaultImage.src,
        width: 800,
        height: 421,
        alt: 'Wedding Vendor Directory Preview',
      },
    ],
  },
  alternates: {
    canonical: "https://www.asianweddingmakeup.com/faq",
  },
};


const FAQPage = () => {
  const allFaqItems = faqs.flatMap((group) => group.items);

  const faqSchema: FAQPageSchema = {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/faq#faq`,
    "url": `${SITE_URL}/faq`,
    "mainEntity": allFaqItems.map((item) => ({
      "@type": "Question",
      "name": stripMarkdownLinks(item.question),
      "acceptedAnswer": {
        "@type": "Answer",
        "text": stripMarkdownLinks(item.answer),
      },
    })),
  };

  const jsonLd = jsonLdGraph([faqSchema]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: sanitizeJsonLdHtml(jsonLd) }}
      />
      <Container maxWidth="md" sx={{ py: 4 }}>
        <br />
        <Typography variant="h1" gutterBottom>
          Frequently Asked Questions
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
          Answers to common questions about our directory and planning hair and makeup for your wedding. For more tips, visit our <MuiLink component={NextLink} href="/blog">blog</MuiLink>.
        </Typography>
        <FaqList faqs={faqs} showSectionNav />
        <Box sx={{ mt: 6, p: 3, borderRadius: 2, bgcolor: 'background.paper', textAlign: 'center' }}>
          <Typography variant="h5" component="h2" gutterBottom>
            Still have questions?
          </Typography>
          <Typography variant="body1" sx={{ mb: 2 }}>
            We&apos;re happy to help you find the right artist for your wedding.
          </Typography>
          <Button variant="contained" component={NextLink} href="/contact">
            Contact us
          </Button>
        </Box>
      </Container>
    </>
  );
};

export default FAQPage;