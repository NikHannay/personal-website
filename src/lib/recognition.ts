// Speaking & Recognition entries, newest first. Add new talks, features and awards here.

export type RecognitionKind = "Speaking" | "Hosting" | "Feature" | "Award";

export interface RecognitionItem {
  year: number;
  kind: RecognitionKind;
  role: string;
  title: string;
  description: string;
  link?: { label: string; href: string };
}

export const RECOGNITION: RecognitionItem[] = [
  {
    year: 2026,
    kind: "Hosting",
    role: "Host & Organiser",
    title: "Beyond Design, National Australia Bank",
    description:
      "NAB's design day, connecting 200+ designers across Australia and Vietnam, with speakers from Figma, Adobe and Qualtrics. I hosted, helped organise the day and launched the inaugural NAB Design Awards.",
    link: { label: "See the event", href: "https://lnkd.in/p/g8hYHQnG" },
  },
  {
    year: 2025,
    kind: "Speaking",
    role: "Panellist",
    title: "Figma, Sydney",
    description:
      "A panel marking Figma's first year in Australia. I talked about scaling design systems and AI across an enterprise.",
    link: {
      label: "See the post",
      href: "https://www.linkedin.com/posts/nik-hannay-design_this-week-i-had-the-privilege-of-representing-activity-7400271139299770369-iXGG",
    },
  },
  {
    year: 2025,
    kind: "Feature",
    role: "Featured",
    title: "Figma customer story",
    description: "How NAB unified design at enterprise scale with the Elevate design system.",
    link: {
      label: "Read the story",
      href: "https://www.figma.com/customers/design-once-reuse-everywhere-how-nab-unified-design-at-enterprise-scale-with-figma/",
    },
  },
  {
    year: 2018,
    kind: "Award",
    role: "Winner",
    title: "Personnel Today Awards",
    description: "Excellence in Learning and Development, for the McLaren Learning Hub.",
    link: {
      label: "Read the write-up",
      href: "https://www.personneltoday.com/hr/personnel-today-awards-2018-excellence-in-learning-and-development/",
    },
  },
];
