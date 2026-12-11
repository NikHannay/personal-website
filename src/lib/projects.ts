// Case study content. Kept free of React and browser APIs so the build can also read it
// to pre-render a page for each case study (see vite.config.ts).

// --- Types ---
export interface ProjectDetail {
  title: string;
  content: string;
  visuals?: ProjectVisual[];
  // stack: an overlapping pair that fans apart · grid: a row of three · pair: two side by side
  // compare: a before/after pair with a drag handle (first visual is "before")
  visualLayout?: 'stack' | 'grid' | 'pair' | 'compare';
  stats?: { count: number; suffix?: string; label: string }[];
  objectives?: { title: string; image: string; measures: string[] }[];
  // A strip of logos (light artwork on transparent) that scrolls slowly
  logos?: { url: string; label: string };
}

export interface ProjectVisual {
  type: 'image' | 'video';
  url: string;
  poster?: string;
  caption?: string;
  // How a still image is brought to life in the case study; plain when left out
  effect?: 'drift' | 'reveal' | 'tilt' | 'float';
}

// A headline result, counted up as it scrolls into view and tied back to the objective it proves
export interface ProjectOutcome {
  label: string;
  objective?: string;
  count?: number;
  prefix?: string;
  suffix?: string;
  // Shown as-is for results that aren't a number
  value?: string;
}

// What the project card reveals on hover: a muted loop and headline results
export interface ProjectPreview {
  label?: string;
  video?: { src: string; poster: string };
  metrics?: { value: string; label: string }[];
}

export interface Project {
  title: string;
  slug: string;
  category: string;
  image: string;
  tags: string[];
  preview?: ProjectPreview;
  // A wider image for the case study header when it differs from the card cover
  heroImage?: string;
  // The header image slowly drifts across its frame
  heroEffect?: 'drift';
  outcomes?: ProjectOutcome[];
  // Optional backdrop for the outcomes band: a photo and an outlined word
  outcomesImage?: string;
  outcomesWatermark?: string;
  description: string;
  // One outcome-led sentence for search results and link previews (LinkedIn, Slack)
  summary?: string;
  details: ProjectDetail[];
  visuals?: ProjectVisual[];
  externalLink?: string;
  pullQuote?: string;
  // Who said it, shown under the quote
  pullQuoteSource?: string;
  attribution?: {
    text: string;
    link: string;
    linkText: string;
  };
}


// Each case study opens at /work/<slug>, so it can be linked to and shared directly
export const PROJECTS: Project[] = [
  {
    title: "NAB: Unifying design at enterprise scale",
    slug: "nab-elevate-design-system",
    summary: "How I led Elevate, NAB's enterprise design system: one system for 200+ designers, 50% faster sign-up and 100,000+ component reuses in year one.",
    category: "Design System",
    image: "/media/elevate-design-system.webp",
    tags: ["Design Systems", "Enterprise"],
    preview: {
      label: "Token swap",
      video: { src: "/media/token-swap-theming.mp4", poster: "/media/token-swap-theming-poster.webp" },
      metrics: [
        { value: "−50%", label: "Sign-up time" },
        { value: "100k+", label: "Component reuses" }
      ]
    },
    description: "Head of Design Systems · National Australia Bank · Digital, Data & AI\n\nWhen I joined the Elevate design system program at NAB, the scale of the problem was immediately clear. Across one of Australia's largest banks, serving 8.5 million customers, product teams had been solving the same design problems independently for years. The result was 65 distinct onboarding pathways, several component libraries (some nearly a decade old), and a design environment where a single change to a progress indicator could take days to resolve across dozens of files. Inconsistency wasn't just a craft problem. In a regulated financial environment, it was a compliance risk.\n\nThe strategic directive from our Chief Design Officer was simple: one way to do any one thing. My role was to make that real.",
    details: [
      { 
        title: "Building Elevate", 
        content: "The system we created, Elevate, is built on Figma Enterprise and extends Brad Frost's atomic design methodology with a layer of fully-composed, logic-bearing components we call 'machines'. Each machine encodes every state, validation rule, error path, and responsive behaviour its context requires. Teams drop them into any product flow without rebuilding from scratch. The distinction matters: these aren't static pattern library entries. They're functional design units that carry intent. Governance was built into the architecture from the start. Published libraries mean a core component update propagates instantly to every consuming file.",
        visuals: [
          {
            type: 'video',
            url: "/media/machines-in-action.mp4",
            poster: "/media/machines-in-action-poster.webp",
            caption: "Architecture: The evolution from Shells to Machines to Molecules"
          },
          {
            type: 'video',
            url: "/media/reusable-components.mp4",
            poster: "/media/reusable-components-poster.webp",
            caption: "The core Elevate design system component library"
          }
        ]
      },
      { 
        title: "Theming at scale", 
        content: "One of the more complex challenges was supporting NAB's white-label portfolio including Kogan Money, Qantas Money, and Bank of Queensland without duplicating work across teams. Figma Variables solved this cleanly. Each machine reads a small set of tokens for colour, typography, and corner radii. Switching brands is a token swap. What previously took weeks of bespoke design work now takes hours, and every white-label product stays in sync with the parent system automatically.",
        visuals: [
          {
            type: 'image',
            url: "/media/white-label-brands.webp",
            caption: "Multi-brand scaling: White-labeling via token-driven Figma Variables"
          },
          {
            type: 'video',
            url: "/media/token-swap-theming.mp4",
            poster: "/media/token-swap-theming-poster.webp",
            caption: "Tokens in action: Real-time brand switching across the portfolio"
          }
        ]
      },
      { 
        title: "Closing the handoff gap", 
        content: "Before Elevate, design-to-development handoff was manual and lossy: files attached to emails, specs maintained separately, and roughly half of our team's capacity spent checking builds against designs rather than advancing them. With Figma as a single end-to-end flows file, up to 80 people now work in context simultaneously. Developers inspect spacing, tokens, and component properties directly in Dev Mode and copy code-ready values without a meeting.",
        visuals: [
          {
            type: 'image',
            url: "/media/dev-mode-screen.webp",
            caption: "Developer inspection: Bridging the gap with logic-bearing components in Figma"
          },
          {
            type: 'image',
            url: "/media/dev-mode-spacing.webp",
            caption: "Precision handoff: Token-driven spacing and layout inspection"
          }
        ]
      },
      { 
        title: "Outcomes", 
        content: "The redesigned onboarding experience delivered measurable results for customers and teams alike. Sign-up time dropped by 50%. Form fields were reduced by 70%, removing friction at the most critical point in the customer relationship. In the first year, Elevate's libraries were used over 100,000 times across NAB: each reuse a designer-day redirected toward harder, more valuable problems. Over 200 designers now work from a single system.",
        visuals: [
          {
            type: 'video',
            url: "/media/homepage.mp4",
            poster: "/media/homepage-poster.webp",
            caption: "The unified onboarding experience in action"
          }
        ]
      },
      { 
        title: "What's next", 
        content: "Elevate is not a finished artefact, it's an evolving capability. Code Connect and Figma MCP are now integrated, connecting design tokens directly into engineering workflows and significantly reducing the back-and-forth between disciplines. The next frontier is agentic workflows: using AI to automate repeatable design and delivery tasks, reduce manual overhead across the system, and free the team to focus on higher-order problems.",
        visuals: [
          {
            type: 'image',
            url: "/media/elevate-design-system.webp",
            caption: "The roadmap for Elevate: From design system to design platform"
          }
        ]
      }
    ],
    pullQuote: "Figma provides us with a single canvas for collaboration, ensuring design intent is communicated accurately and enhancing the quality of our handover experience. It also enables us to visually showcase the value design provides to the broader business.",
    pullQuoteSource: "Nik Hannay, in Figma's customer story",
    attribution: {
      text: "This work was featured by Figma as a customer story.",
      link: "https://www.figma.com/customers/design-once-reuse-everywhere-how-nab-unified-design-at-enterprise-scale-with-figma/",
      linkText: "Read the original article"
    }
  },
  {
    title: "Once For All: Building a design function through to exit",
    slug: "once-for-all-design-leadership",
    category: "Design Leadership",
    image: "/media/ofa-prime-design-system.webp",
    tags: ["Leadership", "Team Building", "Design Ops"],
    preview: {
      metrics: [
        { value: "1 → 12", label: "Design team" },
        { value: "5 → 1", label: "Platforms" }
      ]
    },
    heroImage: "/media/ofa-crane-building.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/ofa-cranes-skyline.webp",
    outcomesWatermark: "Leadership",
    outcomes: [
      { count: 12, label: "Product designers and UX researchers, grown from one part-time designer", objective: "Build the function" },
      { count: 50, label: "Apps moved onto a single platform in under 12 months", objective: "Move at speed" },
      { value: "5 → 1", label: "Platforms across the UK and France consolidated into one", objective: "One platform" },
      { value: "Prime", label: "Design system created and rolled out across the organisation", objective: "One design language" },
      { value: "“Best in Class”", label: "How the Marketplace was assessed at the sale of the company", objective: "Platform value" }
    ],
    description: "Design Lead · Once For All · February 2022 to February 2024\n\nWhen I joined Once For All, design was one part-time designer. The private-equity-owned business ran similar but separate products in the UK and France, was moving from a support-led business to self-serve SaaS, and was working towards a sale on a fixed timeline.\n\nI reported to a product director, so building and leading the design function was mine to do: hiring the team, setting how we worked, and making sure design could carry a platform consolidation against the clock.",
    details: [
      {
        title: "Building the team",
        content: "I grew design from one part-time designer to a team of 12 product designers and UX researchers, with eight in the UK and three in France. Hiring both disciplines meant research was built into how we worked, not bolted on, and every major decision had evidence behind it. We also subcontracted to a designer in Ukraine, which became much harder to sustain once Russia's full-scale invasion began.",
        visuals: [
          { type: 'image', url: "/media/ofa-research-synthesis.webp", caption: "Placeholder image", effect: 'reveal' }
        ]
      },
      {
        title: "Global ways of working",
        content: "With designers in two countries, alignment couldn't rely on sitting together. I brought in airfocus for enterprise roadmapping, connecting leadership priorities all the way down to individual designers' work, so everyone could see how what they did tied to the plan. I ran regular design reviews to hold one quality bar across both countries, and wrote and implemented career frameworks so every designer had a clear path to grow.",
        visuals: [
          { type: 'image', url: "/media/ofa-requirements-board.webp", caption: "Placeholder image", effect: 'reveal' }
        ]
      },
      {
        title: "Five platforms, one product",
        content: "The UK and French businesses each ran similar products. Consolidating them onto one platform would improve retention and cut the support load of maintaining several, and the sale meant it had to happen fast. Across five platforms, that meant moving 50 apps onto a single platform in under 12 months.",
        visuals: [
          { type: 'image', url: "/media/ofa-hifi-screens.webp", caption: "Placeholder image", effect: 'float' }
        ]
      },
      {
        title: "The hard call: optimise or template",
        content: "The biggest trade-off was between optimising each experience and building reusable templates. Redesigning every app properly would have been better for each one in isolation, but we would never have made the deadline. I chose reusable template experiences: they let the team reskin 50 apps consistently and at speed, and gave us one base to improve from once the move was done."
      },
      {
        title: "Prime",
        content: "Those templates and components became Prime, the design system I created and rolled out across the organisation. It gave every team on the consolidated platform one design language, from brand and foundations to components and patterns.",
        visualLayout: 'stack',
        visuals: [
          { type: 'image', url: "/media/ofa-prime-design-system.webp", caption: "The Prime Design System site: brand, foundations, components and patterns" },
          { type: 'image', url: "/media/ofa-prime-launch.webp", caption: "Launching Prime to the wider organisation through the Design Team hub" }
        ]
      },
      {
        title: "Through to the sale",
        content: "I led design through to the company's sale, where the Marketplace my team launched was assessed as best in class. The full story of that launch is in the Marketplace case study."
      }
    ]
  },
  {
    title: "Once For All: Launching a construction Marketplace",
    slug: "once-for-all-marketplace",
    summary: "Launching Once For All's construction Marketplace: £1B of projects procured and 14,000+ suppliers engaged through vetted procurement notices.",
    category: "Product Design",
    image: "/media/ofa-marketplace-screens.webp",
    tags: ["Marketplace", "Construction", "SaaS"],
    preview: {
      metrics: [
        { value: "£1B", label: "Projects procured" },
        { value: "14,000+", label: "Suppliers engaged" }
      ]
    },
    heroImage: "/media/ofa-cranes-skyline.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/ofa-crane-building.webp",
    outcomesWatermark: "Marketplace",
    outcomes: [
      { prefix: "£", count: 1, suffix: "B", label: "Worth of projects procured since launch", objective: "Change perception" },
      { count: 14000, suffix: "+", label: "Suppliers engaged", objective: "Enhance visibility" },
      { count: 150, label: "Work packages published", objective: "Seamless procurement" },
      { count: 5000, suffix: "+", label: "Invites sent to suppliers", objective: "Optimise engagement" },
      { value: "Self-adopted", label: "Buyers adopted it without sales support, bringing suppliers onto the platform with them", objective: "Adoption rate" },
      { value: "“Best in Class”", label: "How the Marketplace was assessed at the sale of the company", objective: "Platform value" }
    ],
    description: "Head of Design · Once For All · Supply Chain Management\n\nConstruction runs on its supply chain, but finding, vetting and inviting the right suppliers was slow, manual and opaque. Main contractors were juggling spreadsheets and email chains to fill work packages, while smaller suppliers struggled to be seen at all.\n\nI led a strategic initiative to elevate Once For All's Supply Chain Management offering by launching the Marketplace to its user base. The Marketplace lets buyers publish procurement notices to suppliers and subcontractors already vetted against specific criteria: project needs, customer requirements or company compliance policies. The goal was to help users win more tender bids, increase productivity, beat the skills shortage, maximise profitability and improve supply chain relations.",
    details: [
      {
        title: "Objectives",
        content: "We set four objectives, each paired with the measures we would use to judge success. Every result in the outcomes above maps back to one of them.",
        objectives: [
          { title: "Seamless procurement", image: "/media/ofa-objective-procurement.webp", measures: ["Adoption rate", "Published opportunities"] },
          { title: "Enhance visibility", image: "/media/ofa-objective-visibility.webp", measures: ["Interaction metrics", "Supplier satisfaction"] },
          { title: "Optimise engagement", image: "/media/ofa-objective-engagement.webp", measures: ["Interaction metrics", "Bid submission rate"] },
          { title: "Change perception", image: "/media/ofa-objective-perception.webp", measures: ["Platform value metrics", "Case studies"] }
        ]
      },
      {
        title: "Research and discovery",
        content: "The Marketplace had two very different audiences. Buyers (main contractors, surveyors and project managers) needed to fill work packages quickly and compliantly. Suppliers (subcontractors and smaller organisations) needed a fair way to be found and to win work. I got to know both through workshops, interviews, surveys and additional engagements.",
        visualLayout: 'pair',
        visuals: [
          { type: 'image', url: "/media/ofa-users-buyers.webp", caption: "Buyers · Main contractors, surveyors and project managers" },
          { type: 'image', url: "/media/ofa-users-suppliers.webp", caption: "Suppliers · Subcontractors and smaller organisations" }
        ],
        logos: { url: "/media/ofa-client-logos.webp", label: "Buyers we designed with" }
      },
      {
        title: "Synthesis and evidence",
        content: "Every session was recorded and synthesised. Heatmaps showed where attention really went, and findings were played back to stakeholders as prioritised requirements that shaped the roadmap.",
        stats: [
          { count: 22, label: "Usability tests conducted" },
          { count: 23, label: "Hours of footage analysed" },
          { count: 540, label: "Highlights gathered" },
          { count: 110, label: "Insights generated" }
        ],
        visualLayout: 'grid',
        visuals: [
          { type: 'image', url: "/media/ofa-research-heatmap-navigation.webp", caption: "Where attention went on the portal navigation" },
          { type: 'image', url: "/media/ofa-research-heatmap-compliance.webp", caption: "Heatmap of the compliance dashboard" },
          { type: 'image', url: "/media/ofa-research-synthesis.webp", caption: "Findings played back as prioritised requirements" }
        ]
      },
      {
        title: "Mapping user flows",
        content: "I mapped requirements across every stage of procurement, from pipeline and expression of interest through RFI, ITT and award to post-award. Mapping user flows then let me visualise each user type's journey end to end. It kept navigation cohesive and surfaced the critical touchpoints for each feature, so we could prioritise and optimise the functionality that mattered most.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-requirements-board.webp",
            caption: "Requirements mapped across every procurement stage, from pipeline to post-award",
            effect: 'reveal'
          },
          {
            type: 'image',
            url: "/media/ofa-user-flows.webp",
            caption: "Mapping the end-to-end flow for completing a procurement stage",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "From wireframe to final design",
        content: "Wireframes captured and played back the requirements gathered across multiple workshops, along with wireflows and error scenarios. Testing early at low fidelity kept users focused on content and navigation rather than brand and interaction. The buyer's supplier-matching view shows how far each screen travelled before launch.",
        visualLayout: 'compare',
        visuals: [
          { type: 'image', url: "/media/ofa-compare-wireframe.webp", caption: "Wireframe" },
          { type: 'image', url: "/media/ofa-objective-procurement.webp", caption: "Final" }
        ]
      },
      {
        title: "High-fidelity design and prototyping",
        content: "High-fidelity prototypes gave a realistic preview of the final product, which proved invaluable when playing designs back to users and wider stakeholders. They also built a shared understanding between design, engineering and product. Every flow was designed in English and French, every screen was tested against WCAG AA, and designing the final solution gave me the opportunity to build new components for a new design system.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-hifi-opportunity.webp",
            caption: "A supplier's view of a published opportunity, with matched work categories",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-hifi-screens.webp",
            caption: "Finding, inviting and managing suppliers across the buyer journey",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-dev-mode-handoff.webp",
            caption: "Developer handoff in Figma Dev Mode, including the French-language variant",
            effect: 'drift'
          }
        ]
      },
      {
        title: "Testing and refinement",
        content: "User testing gave us honest insight into user behaviour, preferences and pain points. Prototypes were tested unmoderated in Maze, SUPR-Q surveys measured perceived usability, and individual sessions with buyers helped me optimise flows and prioritise features based on genuine user needs. We kept that loop going for every new feature request after launch, so the product grew organically while staying attuned to users' changing expectations.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-testing-maze-prototype.webp",
            caption: "Unmoderated prototype testing in Maze",
            effect: 'tilt'
          },
          {
            type: 'image',
            url: "/media/ofa-testing-supr-q.webp",
            caption: "SUPR-Q survey results measuring perceived ease of use",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Introducing Prime",
        content: "The components created for the Marketplace became the foundation of Prime, a design system I designed from scratch and rolled out successfully across the organisation. Prime gave every team an end-to-end design language, from brand and foundations to components, patterns and resources, so products across the platform could be built consistently and intuitively.",
        visualLayout: 'stack',
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-prime-design-system.webp",
            caption: "The Prime Design System site: brand, foundations, components and patterns"
          },
          {
            type: 'image',
            url: "/media/ofa-prime-launch.webp",
            caption: "Launching Prime to the wider organisation through the Design Team hub"
          }
        ]
      },
      {
        title: "Reflection",
        content: "Looking back, I would incentivise the supplier user base earlier and avoid presenting wireframes to certain audiences. The key learnings: collaboration is key, always prioritise user needs, iterate, iterate, iterate, and take the users with you on the journey.",
        visuals: [
          {
            type: 'image',
            url: "/media/ofa-marketplace-laptop.webp",
            caption: "The Marketplace in use: tracking an opportunity from interest to tender response",
            effect: 'float'
          }
        ]
      }
    ]
  },
  {
    title: "Serendata Insight",
    slug: "serendata-insight",
    summary: "Serendata Insight: brand, website and change management platform, taken from blank page to funded launch.",
    category: "Enterprise SaaS",
    image: "/media/sd-product-ui.webp",
    tags: ["SaaS", "Branding", "Data"],
    preview: {
      metrics: [
        { value: "4", label: "Beta clients" },
        { value: "124", label: "Published screens" }
      ]
    },
    heroImage: "/media/sd-mobile.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/sd-closing.webp",
    outcomesWatermark: "Insight",
    outcomes: [
      { count: 4, label: "Successful beta clients", objective: "Simpler, smarter delivery" },
      { count: 124, label: "Published screens", objective: "Single source of truth" },
      { count: 18, label: "Component types", objective: "Design system" },
      { count: 7, label: "Established patterns", objective: "Design system" },
      { value: "Funded", label: "Approved for the next round of funding", objective: "Business case" },
      { value: "A new USP", label: "Gave a consulting firm a unique selling point, revolutionising how it delivers change", objective: "Continuous improvement" }
    ],
    description: "Brand, web and product design · Serendata, part of the Sysdoc Group · Launched September 2021\n\nLarge transformation programmes were being run across sprawling, disconnected spreadsheets. Change consultants spent their days copying data between Excel and PowerPoint, and key insight only surfaced once things had started to go wrong.\n\nSerendata set out to change that. I took the business from a blank page to launch: the brand, the website and Insight, a data-rich platform that monitors how change is being received. Insight gives teams a single source of truth, and its insight engine recommends decisions based on the data captured.",
    details: [
      {
        title: "Project goals",
        content: "Enable Sysdoc consultants to work in a simpler, smarter way to deliver change programmes. Remove the need for spreadsheet maintenance during delivery and provide significant insights instead. Capture and benchmark data for future use, creating opportunities for continuous improvement."
      },
      {
        title: "Creating a brand",
        content: "The Serendata logo is a minimalist combination mark, crisp and efficient. Its accent is made up of multiple data points forming a target, representing the process of identifying insights from multiple sources. The primary palette captures the excitement of what data can do when used intelligently, and the clean, timeless sans serif uses two weights to emphasise a data-focused organisation.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-brand-guidelines.webp",
            caption: "Brand guidelines: logo, colour, values, photography and applications",
            effect: 'drift'
          }
        ]
      },
      {
        title: "Meet the target audience",
        content: "I identified and created five key personas, from C-suite to change analyst, summarising each user's needs, frustrations, goals and current tools. Focusing on a small set of distinct people helped the whole product team build empathy for who we were designing for, and stopped us trying to design for everyone.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-personas.webp",
            caption: "Five personas, from CEO and Transformation Director to Change Analyst",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Wireframing the solution",
        content: "Wireframes captured and played back the initial requirements gathered across multiple workshops. Early testing drove key insights, keeping users focused on content and navigation rather than brand and interaction.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-wireframes.webp",
            caption: "Wireframes for change impact capture and the project dashboard",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Mapping user flows",
        content: "Mapping user flows helped optimise the overall navigation, while highlighting opportunities for improvement. They also became a useful way to communicate with project stakeholders and developers.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-user-flows.webp",
            caption: "The Change Analyst's journey, from project dashboard to impacts, actions and reporting",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Crafting the UI",
        content: "The core UI is built from three layers: foundations, components and patterns. Each reflects the brand and its design principles of clean, authentic and distinct, with heavy consideration given to accessibility for a global, engaging end-to-end experience.",
        visualLayout: 'stack',
        visuals: [
          {
            type: 'image',
            url: "/media/sd-final-screens.webp",
            caption: "Programme overview and stakeholder sentiment"
          },
          {
            type: 'image',
            url: "/media/sd-product-ui.webp",
            caption: "Insight's dashboards for impacts, stakeholders and programmes"
          }
        ]
      },
      {
        title: "Building a design system",
        content: "Foundations, components and patterns were documented in a single system, from colour and typography with accessibility guidance through to every button state. It let a small team ship a large, consistent product quickly.",
        stats: [
          { count: 18, label: "Component types" },
          { count: 7, label: "Established patterns" },
          { count: 124, label: "Published screens" },
          { count: 5, label: "Personas designed for" }
        ],
        visuals: [
          {
            type: 'image',
            url: "/media/sd-design-system.webp",
            caption: "Components, colour palette and typography in the Insight design system",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Launching Insight",
        content: "The first challenge in designing Serendata's web app and website was bringing the new brand to life, balancing style with a sleek, efficient experience. The second was organising all of Insight's foundations, components and patterns into a product that felt seamless and intuitive.",
        visuals: [
          {
            type: 'image',
            url: "/media/sd-website.webp",
            caption: "The Serendata website, launched alongside Insight",
            effect: 'tilt'
          }
        ]
      }
    ]
  },
  {
    title: "McLaren: The Learning Hub",
    slug: "mclaren-learning-hub",
    summary: "McLaren's Learning Hub: winner of Excellence in Learning and Development at the Personnel Today Awards 2018.",
    category: "Product Design",
    image: "/media/mc-cover.webp",
    tags: ["EdTech", "UX", "Mobile"],
    preview: {
      metrics: [
        { value: "Winner", label: "Personnel Today 2018" },
        { value: "+55%", label: "Completion rate" }
      ]
    },
    heroImage: "/media/mc-hero.webp",
    heroEffect: 'drift',
    outcomesImage: "/media/mc-hero.webp",
    outcomesWatermark: "Learning",
    outcomes: [
      { prefix: "+", count: 55, suffix: "%", label: "Increase in completion rates within six months of rollout", objective: "Improve visibility of learning" },
      { count: 70, suffix: "%", label: "Of employees felt responsible for their own career within eight weeks, up from 67%", objective: "Ownership of careers" },
      { prefix: "+", count: 5, suffix: "%", label: "More employees felt they had the right opportunities to learn and grow", objective: "Modern ways of learning" },
      { count: 100, suffix: "%", label: "Of managers on the Management Excellence Programme said it would help them perform better", objective: "Stronger leadership" },
      { value: "Winner", label: "Excellence in Learning and Development, Personnel Today Awards 2018", objective: "Industry recognition" }
    ],
    description: "Lead Designer · McLaren Group · Learning and development\n\nMcLaren had always invested in learning, but its own people analytics showed that a traditional approach wasn't delivering the results it wanted. Its research found that personal development was the most important employment factor for 18 to 34 year olds, exactly the talent McLaren needed for its pipeline.\n\nI led the design of The Learning Hub, launched as the McLaren Learning Campus: a mobile-ready platform where employees across every McLaren business can find learning from multiple sources, complete personal capability assessments and connect with mentors. It went on to win the Excellence in Learning and Development Award at the Personnel Today Awards 2018.",
    details: [
      {
        title: "Project goals",
        content: "Shift McLaren's workplace culture towards modern ways of learning. Improve the visibility of everything the business offers, across a global, distributed workforce. And encourage employees to take ownership of their own careers, rather than waiting for development to be handed to them."
      },
      {
        title: "One campus for every McLaren business",
        content: "McLaren is several businesses under one roof: the Technology Group, F1 Racing, Applied Technologies and Marketing, plus its STEM outreach. The Hub gives each a home of its own within one shared experience, with a programme catalogue, programmes people have registered interest in, and search across everything. It works on any device, wherever and whenever suits the employee.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-landing.webp",
            caption: "The Learning Hub home: every McLaren business, registered programmes and the programme catalogue",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Learning from the people who do it",
        content: "Each business area introduces itself through video and staff profiles, and a dedicated mentoring section lets employees gain insight directly from McLaren's business leaders. Real-time discussion and social learning connect people who would otherwise never meet, so knowledge travels across teams and sites.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-f1-page.webp",
            caption: "The F1 Racing area: video introductions, staff profiles, quick links and FAQs",
            effect: 'reveal'
          }
        ]
      },
      {
        title: "Blended learning in every programme",
        content: "Each programme page brings online and in-person learning together: a video overview, recommended modules to work through at your own pace, and face-to-face workshops that can be booked straight from the page. People can start on their phone between meetings and finish in a workshop with their peers.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-programme-page.webp",
            caption: "A programme page: video overview, recommended modules and bookable face-to-face workshops",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "Management Excellence Programme",
        content: "Programmes like Management Excellence bring together objectives, content and a personal capability assessment. Completing the assessment generates a report that maps strengths across areas such as managing self, team management, problem solving and managing change, with clear next steps to discuss with a line manager.",
        visuals: [
          {
            type: 'image',
            url: "/media/mc-management-programme.webp",
            caption: "A programme page with its objectives and the generated capability report",
            effect: 'tilt'
          }
        ]
      },
      {
        title: "My role",
        content: "As Lead Designer I owned the experience end to end: user research with employees across the business, the mobile UX, the gamification strategy that encouraged people to keep progressing, and the interface itself, from the campus home to programme pages and assessment reports."
      }
    ],
    attribution: {
      text: "This work won the Excellence in Learning and Development Award at the Personnel Today Awards 2018.",
      link: "https://www.personneltoday.com/hr/personnel-today-awards-2018-excellence-in-learning-and-development/",
      linkText: "Read the award write-up"
    }
  }
];
