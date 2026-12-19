/*
 * ============================================================================
 *  EDIT ME — all of your personal content lives in this one file.
 *  You never need to touch index.html to add a project or an AI test.
 *
 *  Everything below is SAMPLE CONTENT so the site looks complete out of the
 *  box. Replace it with your own details, then delete this note if you like.
 *
 *  Tips
 *  - Keep the property names exactly as they are; edit the values.
 *  - Start every path with "assets/..." and keep capitalization consistent
 *    (GitHub Pages is case-sensitive).
 *  - Use a comma after each object inside an array, but never after the last.
 *  - Add as many projects or tests as you like — the page renders them all.
 * ============================================================================
 */

window.PORTFOLIO = {
  /* ------------------------------------------------------------------------
   * PROFILE
   * Used by the header, hero, contact section and footer.
   * ---------------------------------------------------------------------- */
  profile: {
    name: "Lal Saud",                                       // your display name
    initials: "LS",                                         // 1–3 characters for the top-left logo
    title: "Software Developer • AI Educator • Technology Enthusiast", // shown under your name
    // Line breaks are preserved on the page; meta descriptions join them with " — " or a space.
    bio: "Software Developer | AI Educator\n" +
         "Passionate about technology, teaching & innovation.\n" +
         "Building, learning and sharing knowledge.",
    location: "Kitchener, ON Canada",
    availability: "Available for select projects & collaborations",
    email: "lalusaud+portfolio@gmail.com",                 // link, copy & form destination (filtered Gmail alias)
    displayEmail: "lalusaud@gmail.com",                    // text shown in the contact section
    github: "https://github.com/lalusaud",                 // leave as "" to hide GitHub links
    linkedin: "https://www.linkedin.com/in/lsaud/",         // leave as "" to hide LinkedIn links
    youtube: "https://www.youtube.com/@AIMadeSoSimple",     // leave as "" to hide the YouTube link
    photo: "assets/profile.webp",                          // your portrait — square-ish crops look best

    // The "cat now.txt" list inside the agent window. Add up to 3 short lines.
    currently: [
      "Designing accessible interfaces",
      "Benchmarking small language models",
      "Writing up what I learn"
    ]
  },

  /* ------------------------------------------------------------------------
   * PROJECTS
   * Copy an object to add a new card. Required: id, name, description, tags.
   * "id" must be unique and contain only lowercase letters, numbers, dashes.
   *
   * Optional fields
   *   liveUrl / sourceUrl  — leave as "" to hide that link
   *   category             — small label in the card header
   *   year                 — shown next to the title
   *   theme                — "ember" | "cobalt" | "moss" | "plum" (accent colour)
   *   featured             — true makes the card wide with a larger title
   *   image / imageAlt     — optional preview image and its description
   *   imageCaption         — optional caption under the preview image
   *
   * A single project fills the full row automatically. A featured card with an
   * image shows the preview beside the text on wider screens.
   * ---------------------------------------------------------------------- */
  projects: [
    {
      id: "vesper",
      name: "Vesper",
      description: "A local-first AI video upscaling desktop app for Windows, macOS, and Linux. It pairs Real-ESRGAN, SeedVR2, and RIFE with before/after comparison in an Electron + React workspace — no cloud uploads.",
      tags: ["Electron", "React", "Python", "FFmpeg", "Real-ESRGAN", "SeedVR2", "RIFE"],
      liveUrl: "",
      sourceUrl: "https://github.com/lalusaud/vesper",
      category: "Desktop app",
      year: "2026",
      theme: "cobalt",
      featured: true,
      image: "assets/projects/vesper-main.webp",
      imageAlt: "Vesper desktop workspace showing a video import area, resolution profiles, an AI model selector, and local processing controls.",
      imageCaption: "Vesper workspace — import, enhance, and export without cloud uploads."
    },
    {
      id: "cutlist",
      name: "Cutlist",
      description: "A self-hosted YouTube channel planner that takes videos from idea to publish. Strategies, briefs, checklists, a calendar, analytics, and an AI assistant that acts through the app's own API — stored locally in SQLite.",
      tags: ["Node.js", "JavaScript", "SQLite", "YouTube API", "AI assistant", "Self-hosted"],
      liveUrl: "",
      sourceUrl: "https://github.com/lalusaud/cutlist",
      category: "Creator tool",
      year: "2026",
      theme: "moss",
      featured: true,
      image: "assets/projects/cutlist-dashboard.webp",
      imageAlt: "Cutlist dashboard showing the video pipeline, items due now, a 14-day posting goal, and videos that need attention.",
      imageCaption: "Cutlist dashboard — pipeline, due items, and posting goals."
    }
  ],

  /* ------------------------------------------------------------------------
   * AI MODEL TESTS
   * Copy an object to add a new experiment. Required: id, name, category,
   * models (an array of one or more model names), description, prompt, result.
   * "screenshots" can be an empty array.
   *
   * Long prompts (over 700 characters or 12 lines) collapse behind a native
   * "Show full prompt" control. Every model in "models" becomes a filter chip.
   *
   * Screenshot object: { src: "assets/tests/my-image.webp", alt: "…", caption: "…" }
   * A good alt text describes what the screenshot shows or proves.
   * ---------------------------------------------------------------------- */
  tests: [
    {
      id: "ridgeline-storefront-build",
      name: "Ridgeline: build a working ecommerce store",
      category: "Web development",
      models: ["Claude Opus 5.5", "DeepSeek V4.1 1214", "Qwen4 35B FP8", "MiniMax M4"],
      date: "Dec 2026",
      description: "One dense prompt, four models. Each was asked to build the same fictional outdoor-apparel storefront using only HTML, CSS, and vanilla JavaScript. I opened every build, ran the purchase flow at desktop and phone widths, and compared what actually shipped.",
      prompt: [
        "Build a complete, working ecommerce website as a single-page application (or a small multi-file project) using only HTML, CSS, and vanilla JavaScript — no external frameworks, no build tools, no backend. The site must run by opening the HTML file directly in a browser.",
        "",
        "Store concept: a fictional outdoor apparel brand called \"Ridgeline.\" Use placeholder product images (generated via inline SVG, CSS gradients, or a reliable placeholder image service) and hardcoded product data in a JavaScript array.",
        "",
        "Required structure — three views, navigable without page reloads:",
        "",
        "Categories page — a grid of at least 4 categories (e.g., Jackets, Tops, Pants, Accessories). Clicking a category goes to the products page filtered to that category. Include a visible breadcrumb or back navigation.",
        "Products page — a grid of at least 8 products showing image, name, price, and a short one-line description. Include a category filter and a simple sort control (price low-to-high, high-to-low). Clicking a product opens the product detail page.",
        "Product detail page — shows a large product image, a thumbnail gallery, product name, price, description, a color selector (at least 3 colors) and a size selector (S, M, L, XL). Changing the color must visibly change the displayed product image (use distinct images or clearly different colored SVG/gradient placeholders per color). Changing the size must update the selected state and be reflected in the cart. Include a quantity selector and an \"Add to Cart\" button.",
        "",
        "Cart and checkout:",
        "",
        "A cart drawer or cart page showing added items with name, selected color, selected size, quantity, price, and a running total. Allow quantity changes and item removal.",
        "",
        "A \"Checkout\" button that leads to a fake order confirmation page showing an order number, a summary of purchased items, and a \"Continue Shopping\" button that returns to the categories page.",
        "",
        "Persist cart contents in localStorage so a page refresh doesn't lose the cart.",
        "",
        "Quality requirements:",
        "",
        "Responsive layout that works at 375px and 1280px widths.",
        "",
        "Clean, modern visual design with a consistent color palette and typography. No lorem ipsum — all text must be real and readable.",
        "",
        "Every interactive control must actually work. No dead buttons or placeholder alerts.",
        "",
        "Accessible basics: alt text on images, visible focus states, and semantic HTML where practical.",
        "",
        "Deliverable: the full code, with a short note on the file structure and how to run it. State any assumptions you made."
      ].join("\n"),
      result: "All four models built a complete storefront that loads from file:// with no external requests. Claude Opus 5.5, DeepSeek V4.1 1214, Qwen4 35B FP8, and MiniMax M4 each passed a 22–23 point browser checklist covering four categories, category filters, both price sorts, color and gallery changes, size/quantity state, a two-product cart with quantity edits and removal, checkout, order confirmation, and cart persistence after reload; key views were also checked at 375px and 1280px.\n\nThe difference was in the craft. Claude and DeepSeek each ship 12 products with garment-shaped, color-aware illustrations; Claude requires a size and validates it, while DeepSeek preselects M, shows four gallery views, and adds a free-shipping meter. MiniMax M4 also ships 12 products with garment-shaped SVG illustrations and a free-shipping meter, and passed all 23 checks with 0 axe violations. Qwen's build is lighter at 10 products and uses color-block mountain artwork that makes color changes clear without depicting the garment; an axe audit also found white-on-orange button contrast at 3.72:1, versus 0 violations on the core views for the other three. Takeaway: the prompt reliably produces a working store across model sizes, but visual specificity, guardrails, and accessibility polish still separate the results.",
      builds: [
        { model: "Claude Opus 5.5", href: "ridgeline-builds/claude-opus-5.5/index.html" },
        { model: "DeepSeek V4.1 1214", href: "ridgeline-builds/deepseek-v4.1-1214/index.html" },
        { model: "Qwen4 35B FP8", href: "ridgeline-builds/qwen4-35b-fp8/index.html" },
        { model: "MiniMax M4", href: "ridgeline-builds/minimax-m4/index.html" }
      ],
      screenshots: [
        {
          src: "assets/tests/ridgeline-landing-compare.webp",
          alt: "2x2 grid comparing the landing pages of all four Ridgeline builds: Claude Opus 5.5 (top-left), DeepSeek V4.1 1214 (top-right), Qwen4 35B FP8 (bottom-left), and MiniMax M4 (bottom-right).",
          caption: "Landing pages side by side — all four models at 1280px."
        },
        {
          src: "assets/tests/ridgeline-cart-compare.webp",
          alt: "2x2 grid comparing the cart drawers of all four Ridgeline builds: Claude Opus 5.5 (top-left), DeepSeek V4.1 1214 (top-right), Qwen4 35B FP8 (bottom-left), and MiniMax M4 (bottom-right).",
          caption: "Cart drawers side by side — all four models at 1280px."
        },
        {
          src: "assets/tests/ridgeline-claude-home.webp",
          alt: "Claude Opus 5.5 Ridgeline landing page with a dark green hero panel, mountain illustration, and the start of the category grid.",
          caption: "Claude Opus 5.5 — categories landing page at 1280px."
        },
        {
          src: "assets/tests/ridgeline-deepseek-home.webp",
          alt: "DeepSeek V4.1 Ridgeline home page with the headline Made for the long way round, a large mountain and tent illustration, and a featured jacket card.",
          caption: "DeepSeek V4.1 1214 — editorial landing page at 1280px."
        },
        {
          src: "assets/tests/ridgeline-qwen-home.webp",
          alt: "Qwen4 35B FP8 Ridgeline home page with a dark green hero and mountain-illustration category cards for Jackets, Tops, Pants and Accessories.",
          caption: "Qwen4 35B FP8 — categories landing page at 1280px."
        },
        {
          src: "assets/tests/ridgeline-claude-cart.webp",
          alt: "Claude Opus 5.5 Ridgeline cart drawer open over a product page, showing a Summit Shell Jacket in Glacier Blue, size L, quantity 2, and a $378 total.",
          caption: "Claude Opus 5.5 — cart drawer with color, size, quantity, and running total."
        },
        {
          src: "assets/tests/ridgeline-deepseek-cart.webp",
          alt: "DeepSeek V4.1 Ridgeline bag drawer showing a Cirque Insulated Jacket in Pine, size L, quantity 2, a free-shipping progress bar, and a $496 total.",
          caption: "DeepSeek V4.1 1214 — bag drawer with free-shipping progress and item controls."
        },
        {
          src: "assets/tests/ridgeline-qwen-cart.webp",
          alt: "Qwen4 35B FP8 Ridgeline cart drawer over a brown product page, showing a Summit Down Hoodie in Clay Red, size L, quantity 2, and a $458 total.",
          caption: "Qwen4 35B FP8 — cart drawer with the selected color, size, and running total."
        },
        {
          src: "assets/tests/ridgeline-minimax-home.webp",
          alt: "MiniMax M4 Ridgeline landing page with a dark green announcement bar, bold headline Technical layers for the long way home, and a mountain illustration.",
          caption: "MiniMax M4 — categories landing page at 1280px."
        },
        {
          src: "assets/tests/ridgeline-minimax-cart.webp",
          alt: "MiniMax M4 Ridgeline cart drawer open over a product page, showing an Alpine Shell Jacket in Pine, size L, quantity 2, a free-shipping progress bar, and a $496 total.",
          caption: "MiniMax M4 — cart drawer with free-shipping progress and item controls."
        }
      ]
    }
  ]
};
