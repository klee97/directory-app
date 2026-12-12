"use client";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import MarkdownContent from "@/components/markdown/MarkdownContent";

interface FaqItem { question: string; answer: string; }
interface FaqSection { id?: string; category: string; items: FaqItem[]; }

interface FaqListProps {
  faqs: FaqSection[];
  /** Show jump links to each section (sections need an `id`). */
  showSectionNav?: boolean;
}

export default function FaqList({ faqs, showSectionNav = false }: FaqListProps) {
  const navSections = faqs.filter((section) => section.id);

  return (
    <>
      {showSectionNav && navSections.length > 0 && (
        <Box component="nav" aria-label="FAQ sections" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
          {navSections.map((section) => (
            <Chip
              key={section.id}
              label={section.category}
              component="a"
              href={`#${section.id}`}
              clickable
              variant="outlined"
            />
          ))}
        </Box>
      )}
      {faqs.map((section, index) => (
        <Box component="section" key={section.id ?? index} sx={{ mb: 4 }}>
          <Typography
            variant="h5"
            component="h2"
            id={section.id}
            sx={{ mt: 3, mb: 1.5, scrollMarginTop: 80 }}
          >
            {section.category}
          </Typography>
          {section.items.map((faq, i) => (
            <Accordion
              key={i}
              disableGutters
              elevation={0}
              sx={{
                border: 1,
                borderColor: 'divider',
                '&:not(:last-of-type)': { borderBottom: 0 },
                '&:first-of-type': { borderTopLeftRadius: 8, borderTopRightRadius: 8 },
                '&:last-of-type': { borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
                '&::before': { display: 'none' },
              }}
            >
              <AccordionSummary expandIcon={<ExpandMoreIcon />} sx={{ py: 0.5 }}>
                <Typography variant="h6" component="h3" fontWeight={600}>{faq.question}</Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ pt: 0 }}>
                <MarkdownContent content={faq.answer} />
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      ))}
    </>
  );
}
