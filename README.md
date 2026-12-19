# Lal Saud — Personal Portfolio

A complete, responsive personal website built with **only HTML, CSS, and vanilla JavaScript**. It has a clean, modern **coding-agent / terminal theme**, a light/dark toggle, a data-driven project grid, a filterable AI-test notebook, and a contact section that works without a backend. Everything is ready to host for free on GitHub Pages.

> **Sample content notice.** Your name (**Lal Saud**), initials (**LS**), title, bio, location (**Kitchener, ON Canada**), portrait, GitHub profile (**github.com/lalusaud**), LinkedIn profile (**linkedin.com/in/lsaud**), YouTube channel (**youtube.com/@AIMadeSoSimple**), displayed contact email (**lalusaud@gmail.com**), email-link alias (**lalusaud+portfolio@gmail.com**), the **Vesper** and **Cutlist** project cards (sourced from their GitHub repositories), and the **Ridgeline** four-model AI test (with screenshots from the actual builds) are set throughout the site. The availability message and `currently` list are still sample content — replace those two profile fields before publishing.

---

## Features

- **One-page layout:** About / hero, Projects, AI Model Tests, Contact.
- **Terminal-inspired design:** a prompt-style hero, an agent window with your portrait and `whoami` output, source-file project cards, dark prompt panels, and a composer-style contact window.
- **Dark by default, light on demand.** The sun/moon toggle switches themes, updates the browser UI color, and persists the choice in `localStorage`.
- **Projects are data-driven.** Add a project by copying one object in `data.js` — no HTML editing.
- **AI Model Tests are data-driven and filterable** by model and category. Every entry supports a name, description, one or more models, prompt, result, and any number of optional screenshots. Long prompts collapse behind an accessible “Show full prompt” control.
- **Screenshot lightbox** using the native `<dialog>` element, with keyboard navigation and focus return.
- **Copy-to-clipboard** buttons for prompts and the email address.
- **Backend-free contact form:** validates fields and opens the visitor's email app with a prefilled message via `mailto:`.
- **Responsive** at mobile, tablet, and desktop sizes, with a collapsible mobile navigation menu.
- **Accessible:** semantic landmarks, skip link, labelled controls, visible focus styles, alt text, ARIA live regions, reduced-motion support, and high-contrast color pairs.
- **No dependencies** except one Google Fonts request, which is optional. All icons are inline SVG.
- **Clear to customize:** all personal content lives in `data.js`; colors and fonts are tokens at the top of `styles.css`.
- **Zero build step.** Upload the folder and it runs.

---

## File structure

```text
portfolio/
├── index.html                 # Page structure, copy, and inline icon sprite
├── styles.css                 # Design tokens, layout, components, responsive rules
├── script.js                  # Theme, navigation, data rendering, filters, lightbox, form
├── data.js                    # EDIT THIS: profile, projects, and AI tests
├── README.md                  # This guide
└── assets/
    ├── favicon.svg            # Small site icon
    ├── profile.webp            # Your profile portrait
    ├── projects/
    │   ├── vesper-main.webp    # Vesper workspace screenshot for its project card
    │   └── cutlist-dashboard.webp # Cutlist dashboard screenshot for its project card
    └── tests/
        ├── ridgeline-claude-home.webp
        ├── ridgeline-deepseek-home.webp
        ├── ridgeline-qwen-home.webp
        ├── ridgeline-claude-cart.webp
        ├── ridgeline-deepseek-cart.webp
        └── ridgeline-qwen-cart.webp
```

`assets/projects/vesper-main.webp` and `assets/projects/cutlist-dashboard.webp` are screenshots from their respective repositories, optimized for the project cards. The files in `assets/experiments/` are organized by test — each test gets its own subfolder (e.g., `ridgeline-storefront-build/`). The current test has three 2×2 comparison grids (landing, products, cart) captured at 1280px from all four model builds.

---

## Quick start

1. Keep the files together in one folder.
2. Double-click `index.html` to open it in a browser.
3. To preview with a local web server (recommended, and needed for clipboard features to behave like they do on the live site):

   ```bash
   cd portfolio
   python3 -m http.server 8000
   ```

   Then open <http://localhost:8000>.

No installation, package manager, or build command is needed.

---

## Make it yours

### 1. Edit your profile — `data.js`

Open `data.js` and update the `profile` object. Every field here is used somewhere on the page:

| Field | What it controls |
| --- | --- |
| `name` | Hero headline, logo aria-label, footer, email signature |
| `initials` | Short text in the top-left logo (1–3 characters) |
| `title` | The role line beneath your name in the hero; also page title suffix. Bullet-separated roles wrap only between phrases. |
| `bio` | Hero paragraph; line breaks (`\n`) are preserved on the page. Meta descriptions join them with ` — `, or a space when the previous line ends with `.`, `?`, or `!`. |
| `location` | Hero and contact details |
| `availability` | Hero pill and contact details |
| `email` | Destination behind the contact email link, Copy button, and contact form (`lalusaud+portfolio@gmail.com`) |
| `displayEmail` | Text shown in the contact section (`lalusaud@gmail.com`); display only, not used as the link destination |
| `github` / `linkedin` / `youtube` | Social links and "More on GitHub". Set any one to `""` to hide that link. |
| `photo` | Path to your portrait |
| `currently` | Lines in the `cat now.txt` list inside the agent window |

**About the two email fields:** the contact section displays `displayEmail` (`lalusaud@gmail.com`), while the link, Copy button, and contact form all use `email` (`lalusaud+portfolio@gmail.com`). In Gmail, create a filter for messages sent to the plus-alias (for example, apply a “Portfolio” label) to keep them organized. The displayed address is plain text in the page and can be harvested; routing links through the alias keeps those messages filterable and easy to redirect. Changing `profile.email` updates the live links and form action automatically; update the matching static `mailto:` and `action` values in `index.html` to keep the no-JavaScript fallback in sync. Edit `profile.displayEmail` to change the visible text.

### 2. Update your portrait

Your portrait is already installed at `assets/profile.webp` and connected through `profile.photo` in `data.js`:

```js
photo: "assets/profile.webp",
```

To replace it later:

1. Put a new portrait in `assets/` (for example `assets/profile.jpg`). A square-ish image or a 4:5 crop works; around 800–1000 px on the long edge is plenty. Compress it before uploading.
2. Either overwrite `assets/profile.webp` directly, or point `profile.photo` in `data.js` to your new filename.

The alt text is generated automatically from `name`. The current value is `"Portrait of Lal Saud"`; edit `initProfile()` in `script.js` if you want different alt text.

### 3. Add a project

Copy one object inside the `projects` array in `data.js`, paste it, and change the values:

```js
{
  id: "my-new-project",              // unique; lowercase letters, numbers, dashes
  name: "My New Project",
  description: "One or two clear sentences about what it is and why it matters.",
  tags: ["JavaScript", "CSS", "Accessibility"],
  liveUrl: "https://my-project.example.com",        // "" hides the Live demo link
  sourceUrl: "https://github.com/you/my-project",  // "" hides the Source code link
  category: "Web app",
  year: "2026",
  theme: "ember",                    // "ember" | "cobalt" | "moss" | "plum"
  featured: false,                   // true = wide card with a larger title
  image: "",                         // optional preview, e.g. "assets/projects/my-project.webp"
  imageAlt: "",                      // describe the preview when image is set
  imageCaption: ""                   // optional caption under the preview
}
```

A comma must separate objects inside the array. Leave off the comma after the final object.

**About `featured`, previews, and the grid:** a featured card gets a larger title and a small `featured` tag. With one project, the card fills the row automatically. With exactly two projects, both cards each fill their own row so the section stays balanced. With three or more projects, featured cards span two of three desktop columns and standard cards span one — use an even number of featured cards for the tidiest 3-column layout. An optional `image` (plus `imageAlt` and an optional `imageCaption`) is shown beside the text from 901px upward on featured cards and on one- or two-project layouts; on smaller screens it stacks beneath. The current **Vesper** and **Cutlist** entries both use `featured: true` with an optimized screenshot preview.

**About `theme`:** this only changes the card’s accent color (top border, file dot), not the card text. If you omit it, the card falls back to `ember`.

### 4. Add an AI model test

Copy one object inside the `tests` array in `data.js`. Use `models` for one or more model names — every name becomes a filter chip, and a test stays visible when any one of its models is selected.

```js
{
  id: "my-new-test",
  name: "A clear, specific test name",
  category: "Reasoning",            // used for the category filter
  models: ["Model A", "Model B"],   // one or more; each becomes a model filter chip
  date: "Mar 2026",
  description: "What question were you trying to answer?",
  prompt: "The exact input or prompt you used.\n\nLine breaks are preserved.",
  result: "What happened, what surprised you, and what you'd test next.",
  screenshots: [
    {
      src: "assets/experiments/my-test/my-screenshot.png",
      alt: "Describe what the screenshot shows, including the result.",
      caption: "Short caption shown below the thumbnail."
    }
  ]
}
```

- Add as many screenshot objects as you like, or use `screenshots: []` for none.
- New models and categories automatically appear in the filter bar — no HTML changes. A single-model entry can still use `model: "Model name"` instead of `models`.
- A prompt over 700 characters or 12 lines is folded behind a native “Show full prompt” disclosure so the card stays scannable; the Copy button still copies the entire prompt.
- A screenshot's image can be PNG, JPG, WebP, or SVG. Keep it reasonably small; images are lazy-loaded.
- After adding a model or category, the list re-renders on the next page load. Filter choices combine with AND (for example: model **Claude Opus 5.5** + category **Web development**).
- The "Reset filters" control appears as soon as a filter is active; the empty state also offers a reset button.

### 5. Edit static labels and copy — `index.html`

Most content comes from `data.js`, but these bits of interface copy live in `index.html` and are worth a read:

- `<title>` and the meta `description` — initial values before JavaScript runs; JavaScript updates them from `profile.name`, `profile.title`, and `profile.bio`.
- The hero buttons: "View projects" and "Run AI tests".
- Section headings, prompt paths, and their short descriptions — look for the comment banners beginning `PROJECTS`, `AI MODEL TESTS`, and `CONTACT`.
- The contact lede, form labels, and helper text.
- The decorative ticker phrases (search for `ticker-group`).
- The `<noscript>` message if you care about JavaScript-disabled visitors.

You can change the contact form's helper text and button label directly in the form markup. It doesn't need a backend: it validates and opens the visitor's default email app with the name, address, and message filled in. Nothing is sent or stored by the site.

> **Using Formspree instead?** The form markup and submit handler are in `index.html` and `initContact()` in `script.js`. Replace the `mailto:` logic with your Formspree endpoint if you prefer a hosted form. As shipped, the site deliberately has no third-party form/tracking calls.

### 6. Change colors or fonts (optional)

All design tokens are at the top of `styles.css`:

```css
:root {
  /* Dark theme (the default) */
  --bg: #080b0a;
  --surface: #0f1512;
  --ink: #e9f0ea;
  --accent: #b7f774;
  /* ...and the light-theme overrides in :root[data-theme="light"] below */
}
```

- **Fonts:** the two families (Geist and Geist Mono) are loaded in the `<head>` of `index.html`. Change that Google Fonts URL and the `--font-sans` / `--font-mono` stacks in `styles.css`. Delete the three font `<link>` tags to rely on system fonts.
- **Terminal colors:** `--term-*` tokens control the always-dark terminal windows, prompt blocks, contact composer, and sample prompt accents. They are intentionally shared by both themes.
- **Project accents:** `[data-theme="ember" | "cobalt" | "moss" | "plum"]` in the Projects section of `styles.css` set the colored top border and file dot for each card.
- **Icons:** all icons live in one inline `<svg class="icon-sprite">` block near the top of `<body>`. No icon library is loaded.
- **Theme storage key:** the value `portfolio-theme` is used by the small inline script in `<head>` and by `script.js`. Keep them in sync if you rename it.
- **Default theme:** dark is used for first-time visitors. To make light the default, change `var theme = 'dark';` to `'light'` in the inline script in `<head>` (leave the storage key logic alone).
- **Favicon:** replace `assets/favicon.svg`.

### 7. Remaining sample content

The **Vesper** and **Cutlist** project cards and the **Ridgeline** four-model AI test are real content sourced from their GitHub repositories and benchmark builds. These profile fields are still samples and should be replaced before publishing:

- `profile.availability` — the availability pill and terminal status line
- `profile.currently` — the `cat now.txt` list inside the agent window

Update those two values in `data.js`. To add another AI test, follow section 4: its models and category automatically join the filter bar. If you remove all tests, the section shows a clean empty state.

---

## Deploy to GitHub Pages — step by step

GitHub Pages publishes static files straight from a repository — no server, build process, or workflow file needed.

### Step 1 — Create a GitHub account and a repository

1. Sign in at [github.com](https://github.com).
2. Click **+ → New repository**.
3. Choose a name:
   - `your-username.github.io` gives you the short URL `https://your-username.github.io/`.
   - Any other name (for example `portfolio`) gives you `https://your-username.github.io/portfolio/`.
4. Leave **Initialize this repository with** unchecked if you're uploading these files from your computer.
5. Click **Create repository**.

### Step 2 — Upload the site

**Option A — GitHub website (no Git needed):**

1. On the new repository page, click **uploading an existing file** (or **Add file → Upload files**).
2. Drag in `index.html`, `styles.css`, `script.js`, `data.js`, `README.md`, and the entire `assets/` folder. Keep the folder structure exactly as shown above.
3. Add a commit message such as `Initial portfolio`.
4. Click **Commit changes**.

**Option B — Git command line:**

```bash
cd path/to/portfolio
git init
git add .
git commit -m "Initial portfolio"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git push -u origin main
```

If Git asks you to authenticate, use GitHub's browser sign-in or a personal access token.

### Step 3 — Enable GitHub Pages in repository settings

1. Open your repository on GitHub.
2. Click the **Settings** tab (the gear icon near the top right of the repo pages).
3. In the left sidebar, click **Pages**.
4. Under **Build and deployment**:
   - Set **Source** to **Deploy from a branch**.
   - Under **Branch**, choose **main**.
   - Choose the folder **/ (root)** — this is where `index.html` lives.
   - Click **Save**.
5. Wait for the deployment. GitHub creates a `github-pages` environment and shows the live URL near the top of the Pages settings. You can also follow progress in the **Actions** tab (look for the `pages build and deployment` workflow).

### Step 4 — Visit your site

Your address will be one of:

- `https://YOUR-USERNAME.github.io/` — if the repo is named `YOUR-USERNAME.github.io`
- `https://YOUR-USERNAME.github.io/YOUR-REPO/` — for any other repo name

The first deployment can take 1–3 minutes. A `404` right after saving usually just means the build is still running.

### Updating the site later

Edit `data.js` (or any other file), then push/upload again to the `main` branch. GitHub Pages redeploys automatically after each push. Allow a minute or two, then hard-refresh (`Ctrl/Cmd + Shift + R`) if you don't see the change immediately.

### Custom domain (optional)

1. In **Settings → Pages → Custom domain**, enter your domain and click **Save**.
2. Add the DNS records GitHub shows for your domain at your registrar.
3. Wait for the DNS check to pass, then enable **Enforce HTTPS**.

### Troubleshooting

- **Page shows 404:** confirm the branch is `main`, the folder is `/ (root)`, and `index.html` is in the repository root (not inside a subfolder).
- **Page loads without styles or scripts:** file names are case-sensitive on GitHub Pages. Confirm `styles.css`, `script.js`, `data.js`, and the `assets/...` paths match exactly.
- **Projects or tests don't appear:** open the browser console. Most likely there's a missing comma or quote in `data.js`. `node --check data.js` is a quick syntax check if you have Node installed.
- **Fonts look different:** Google Fonts may be blocked or offline; the site falls back to the system sans-serif and monospace fonts gracefully.
- **Clipboard buttons don't copy when opening via `file://`:** some browsers restrict clipboard access outside `https://` / `localhost`. The deployed GitHub Pages site and a local server work correctly; there is also a fallback copy method for browsers without the Clipboard API.
- **Form opens nothing:** the visitor's browser must have a default email app configured. The email address and the direct `mailto:` link remain visible in the contact section.

---

## Accessibility and privacy notes

- A "Skip to main content" link is the first focusable item.
- The page uses one `<h1>` and a logical heading order. Sections are labelled with `aria-labelledby`.
- All images have alt text; generated project and test content is escaped before insertion into the page.
- Icon-only buttons have `aria-label`; the theme button uses `aria-pressed` to expose dark-mode state.
- The filter controls are `aria-pressed` toggle buttons inside labelled groups; the result count is announced via `role="status"`.
- The mobile menu button manages `aria-expanded`, closes with Escape, closes after choosing a link, and returns focus when Escape is used.
- The screenshot lightbox is a native modal `<dialog>`; Escape closes it and focus returns to the button that opened it. Left/Right arrows move through multiple screenshots.
- `prefers-reduced-motion: reduce` disables the ticker, scroll-reveal animation, smooth scrolling, and transitions.
- The contact form only uses `mailto:`; it sends no data anywhere else. There are no analytics, cookies, or third-party embeds. The only external request is Google Fonts (optional).
- The theme preference is stored in `localStorage` under the key `portfolio-theme`. If storage is unavailable, the toggle still works for the current page view.

Tested in current Chrome at mobile, tablet, and desktop widths. The layout uses widely supported CSS (grid, custom properties, clamp) and is built for current Safari, Firefox, and Edge as well. Native `<dialog>` and `IntersectionObserver` are used, with JavaScript fallbacks for browsers that lack them.

---

## Tech stack

- HTML5
- CSS3 (custom properties, Grid, Flexbox, `clamp()`)
- Vanilla JavaScript (ES5-style syntax inside an IIFE — no modules, no bundler)
- Google Fonts: Geist + Geist Mono
- Inline SVG icons, the Vesper and Cutlist workspace screenshots, and six Ridgeline storefront screenshots
- GitHub Pages for free static hosting

You're welcome to use, modify, and publish this template as your own portfolio.
