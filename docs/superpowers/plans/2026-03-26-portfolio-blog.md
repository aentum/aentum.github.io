# Portfolio Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a minimal-light Astro portfolio + blog site deployable to GitHub Pages, with a centered hero, project showcase, tagged blog posts, and Pagefind search modal.

**Architecture:** Greenfield Astro 4 static site using Content Collections for blog posts and projects, Pagefind for client-side search, and GitHub Actions for automated deployment. No JS framework — pure `.astro` components with vanilla JS only where needed (search modal toggle, tag filter).

**Tech Stack:** Astro 4, Pagefind, DM Serif Display + DM Sans (Google Fonts), GitHub Actions, GitHub Pages

---

## File Map

```
tech-blog/
├── .github/
│   └── workflows/
│       └── deploy.yml                  # GitHub Actions: build + deploy to gh-pages
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── BaseLayout.astro        # HTML shell: fonts, meta, global CSS, slot
│   │   │   ├── Nav.astro               # Top nav: logo, links, search trigger
│   │   │   └── Footer.astro            # Footer: links, copyright
│   │   ├── home/
│   │   │   ├── Hero.astro              # Centered hero: avatar, name, tagline, CTAs
│   │   │   ├── FeaturedProjects.astro  # 2-col grid of featured project cards
│   │   │   └── RecentPosts.astro       # List of 3 most recent blog posts
│   │   ├── blog/
│   │   │   ├── PostCard.astro          # Post list item: title, date, tags, excerpt
│   │   │   └── TagBadge.astro          # Pill tag: colored, links to /tags/[tag]
│   │   ├── projects/
│   │   │   └── ProjectCard.astro       # Project card: title, desc, tech tags, links
│   │   └── search/
│   │       └── SearchModal.astro       # Pagefind modal overlay + trigger button
│   ├── lib/
│   │   └── tags.ts                     # Shared tag utility: getAllTags, getPostsByTag, getProjectsByTag
│   ├── content/
│   │   ├── config.ts                   # Zod schemas for blog + projects collections
│   │   ├── blog/
│   │   │   ├── hello-world.md          # Sample long-form post
│   │   │   └── til-git-rerere.md       # Sample short TIL post
│   │   └── projects/
│   │       ├── project-alpha.md        # Sample project 1 (featured: true)
│   │       └── project-beta.md         # Sample project 2 (featured: true)
│   ├── pages/
│   │   ├── index.astro                 # Homepage: Hero + FeaturedProjects + RecentPosts
│   │   ├── blog/
│   │   │   ├── index.astro             # Blog listing: all posts, tag filter bar
│   │   │   └── [...slug].astro         # Dynamic post page
│   │   ├── projects/
│   │   │   ├── index.astro             # Projects grid: all projects, tag filter
│   │   │   └── [...slug].astro         # Dynamic project page
│   │   ├── tags/
│   │   │   └── [tag].astro             # Auto-generated tag archive page
│   │   └── about.astro                 # About page
│   └── styles/
│       └── global.css                  # CSS custom properties + base reset + typography
├── public/                             # Static assets served as-is
├── astro.config.mjs                    # Astro config: site URL, integrations
├── package.json
└── tsconfig.json
```

---

## Design Tokens Reference

These tokens must be used throughout — never hardcode colors or fonts.

```css
:root {
  /* Colors */
  --color-bg: #ffffff;
  --color-bg-subtle: #f7f7f7;
  --color-border: #e5e5e5;
  --color-text: #111111;
  --color-text-muted: #666666;
  --color-accent: #1a5c5e;
  --color-accent-hover: #134748;

  /* Typography */
  --font-heading: 'DM Serif Display', Georgia, serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  /* Spacing scale */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;

  /* Max widths */
  --max-width-content: 42rem;   /* blog post prose */
  --max-width-wide: 68rem;      /* page container */
}
```

---

## Task 1: Scaffold Astro project + configure for GitHub Pages

**Files:**
- Create: `package.json`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1.1: Initialize Astro**

```bash
cd /Users/seungyou/Documents/1Projects/tech-blog
npm create astro@latest . -- --template minimal --typescript strict --no-install --no-git
```

Expected: project files scaffolded in current directory.

- [ ] **Step 1.2: Install dependencies**

```bash
npm install
npm install @astrojs/sitemap
npm install -D pagefind
```

- [ ] **Step 1.3: Update `astro.config.mjs`**

Replace the generated file with:

```js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://<YOUR_GITHUB_USERNAME>.github.io',
  base: '/',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
```

> Note: Replace `<YOUR_GITHUB_USERNAME>` with your actual GitHub username before deploying.

- [ ] **Step 1.4: Verify dev server starts**

```bash
npm run dev
```

Expected: Astro dev server running at `http://localhost:4321`. Stop with Ctrl+C.

- [ ] **Step 1.5: Create GitHub Actions deploy workflow**

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
      - name: Run Pagefind
        run: npx pagefind --site dist
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/configure-pages@v4
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 1.6: Verify build passes**

```bash
npm run build
```

Expected: `dist/` folder created, no errors.

- [ ] **Step 1.7: Commit**

```bash
git init
git add package.json package-lock.json astro.config.mjs tsconfig.json .github/
git commit -m "feat: scaffold Astro project with GitHub Pages deploy workflow"
```

---

## Task 2: Global styles + design tokens

**Files:**
- Create: `src/styles/global.css`
- Modify: `src/pages/index.astro` (temporary, just to confirm styles load)

- [ ] **Step 2.1: Create `src/styles/global.css`**

```css
/* ============================================================
   DESIGN TOKENS
   ============================================================ */
:root {
  --color-bg: #ffffff;
  --color-bg-subtle: #f7f7f7;
  --color-border: #e5e5e5;
  --color-text: #111111;
  --color-text-muted: #666666;
  --color-accent: #1a5c5e;
  --color-accent-hover: #134748;

  --font-heading: 'DM Serif Display', Georgia, serif;
  --font-body: 'DM Sans', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;

  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-6: 1.5rem;
  --space-8: 2rem;
  --space-12: 3rem;
  --space-16: 4rem;

  --max-width-content: 42rem;
  --max-width-wide: 68rem;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
}

/* ============================================================
   BASE RESET
   ============================================================ */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-text-size-adjust: 100%;
}

body {
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.6;
  color: var(--color-text);
  background-color: var(--color-bg);
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

/* ============================================================
   TYPOGRAPHY
   ============================================================ */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  line-height: 1.2;
  color: var(--color-text);
}

h1 { font-size: clamp(2rem, 5vw, 3rem); }
h2 { font-size: clamp(1.5rem, 3vw, 2rem); }
h3 { font-size: clamp(1.2rem, 2.5vw, 1.5rem); }

a {
  color: var(--color-accent);
  text-decoration: underline;
  text-decoration-color: transparent;
  transition: text-decoration-color 0.15s ease, color 0.15s ease;
}

a:hover {
  color: var(--color-accent-hover);
  text-decoration-color: var(--color-accent-hover);
}

code, pre {
  font-family: var(--font-mono);
  font-size: 0.9em;
}

pre {
  background: var(--color-bg-subtle);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-4);
  overflow-x: auto;
}

/* ============================================================
   PROSE (blog post content)
   ============================================================ */
.prose {
  max-width: var(--max-width-content);
  margin: 0 auto;
}

.prose h2 { margin-top: var(--space-8); margin-bottom: var(--space-3); }
.prose h3 { margin-top: var(--space-6); margin-bottom: var(--space-2); }
.prose p { margin-bottom: var(--space-4); }
.prose ul, .prose ol { margin-bottom: var(--space-4); padding-left: var(--space-6); }
.prose li { margin-bottom: var(--space-1); }
.prose pre { margin: var(--space-6) 0; }
.prose blockquote {
  border-left: 3px solid var(--color-accent);
  padding-left: var(--space-4);
  color: var(--color-text-muted);
  font-style: italic;
  margin: var(--space-6) 0;
}
.prose hr {
  border: none;
  border-top: 1px solid var(--color-border);
  margin: var(--space-8) 0;
}

/* ============================================================
   UTILITIES
   ============================================================ */
.container {
  width: 100%;
  max-width: var(--max-width-wide);
  margin: 0 auto;
  padding: 0 var(--space-6);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
```

- [ ] **Step 2.2: Verify dev server still starts cleanly**

```bash
npm run dev
```

Expected: no errors. Stop with Ctrl+C.

- [ ] **Step 2.3: Commit**

```bash
git add src/styles/global.css
git commit -m "feat: add global CSS with design tokens and base styles"
```

---

## Task 3: Content collection schemas

**Files:**
- Create: `src/content/config.ts`
- Create: `src/content/blog/hello-world.md`
- Create: `src/content/blog/til-git-rerere.md`
- Create: `src/content/projects/project-alpha.md`
- Create: `src/content/projects/project-beta.md`

- [ ] **Step 3.1: Create `src/content/config.ts`**

```ts
import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const projects = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    github: z.string().url().optional(),
    live: z.string().url().optional(),
    featured: z.boolean().default(false),
    order: z.number().default(99),
  }),
});

export const collections = { blog, projects };
```

- [ ] **Step 3.2: Create sample blog posts**

Create `src/content/blog/hello-world.md`:

```markdown
---
title: "Hello, World — Why I Started Writing"
description: "The first post: why a developer blog, what I plan to write about, and how this site was built."
pubDate: 2026-03-26
tags: ["meta", "astro", "python"]
---

Every developer blog starts with a post explaining why there's a developer blog. Here's mine.

## Why bother?

Writing forces clarity. I can *think* I understand something until I try to explain it — that's usually when I find the gaps.

## What I'll write about

A mix of things:
- Deep dives into problems I've spent days solving
- Quick notes on things I learned today
- Project write-ups

## How this site was built

Astro, deployed to GitHub Pages. Minimal light design with dark teal accents. DM Serif Display for headings because every dev blog uses Inter and I wanted something different.
```

Create `src/content/blog/til-git-rerere.md`:

```markdown
---
title: "TIL: git rerere saves you from re-resolving the same merge conflicts"
description: "git rerere (reuse recorded resolution) remembers how you resolved a conflict and applies it automatically next time."
pubDate: 2026-03-20
tags: ["til", "git"]
---

`git rerere` stands for "reuse recorded resolution." Enable it once, and Git remembers how you resolved a conflict and applies that resolution automatically when it sees the same conflict again.

```bash
git config --global rerere.enabled true
```

Especially useful when rebasing long-running feature branches repeatedly.
```

- [ ] **Step 3.3: Create sample projects**

Create `src/content/projects/project-alpha.md`:

```markdown
---
title: "Project Alpha"
description: "A FastAPI service that does something interesting. Replace this with your real project description."
tags: ["python", "fastapi", "postgresql"]
github: "https://github.com/yourusername/project-alpha"
featured: true
order: 1
---

## Overview

Longer description of the project goes here. What problem does it solve? What were the interesting technical challenges?

## Architecture

Describe the system design.

## What I learned

Key takeaways from building this.
```

Create `src/content/projects/project-beta.md`:

```markdown
---
title: "Project Beta"
description: "A CLI tool built in Python. Replace with your real project description."
tags: ["python", "cli", "open-source"]
github: "https://github.com/yourusername/project-beta"
featured: true
order: 2
---

## Overview

Description of this project.
```

- [ ] **Step 3.4: Verify content collections parse correctly**

```bash
npm run dev
```

Expected: dev server starts, no TypeScript/schema errors in terminal. Stop with Ctrl+C.

- [ ] **Step 3.5: Commit**

```bash
git add src/content/
git commit -m "feat: add content collection schemas and sample content"
```

---

## Task 4: BaseLayout, Nav, and Footer components

**Files:**
- Create: `src/components/layout/BaseLayout.astro`
- Create: `src/components/layout/Nav.astro`
- Create: `src/components/layout/Footer.astro`

- [ ] **Step 4.1: Create `src/components/layout/Nav.astro`**

```astro
---
const navLinks = [
  { href: '/projects', label: 'Projects' },
  { href: '/blog', label: 'Blog' },
  { href: '/about', label: 'About' },
];
const currentPath = Astro.url.pathname;
---

<header class="nav-header">
  <div class="container nav-inner">
    <a href="/" class="nav-logo" aria-label="Home">seungyou</a>

    <nav aria-label="Main navigation">
      <ul class="nav-links">
        {navLinks.map(link => (
          <li>
            <a
              href={link.href}
              class:list={['nav-link', { active: currentPath.startsWith(link.href) }]}
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>

    <button class="search-trigger" id="search-trigger" aria-label="Open search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    </button>
  </div>
</header>

<style>
  .nav-header {
    border-bottom: 1px solid var(--color-border);
    position: sticky;
    top: 0;
    background: var(--color-bg);
    z-index: 100;
  }

  .nav-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 3.5rem;
  }

  .nav-logo {
    font-family: var(--font-heading);
    font-size: 1.2rem;
    color: var(--color-text);
    text-decoration: none;
    font-weight: 400;
    letter-spacing: -0.01em;
  }

  .nav-logo:hover {
    color: var(--color-accent);
    text-decoration: none;
  }

  .nav-links {
    display: flex;
    list-style: none;
    gap: var(--space-6);
  }

  .nav-link {
    font-size: 0.9rem;
    color: var(--color-text-muted);
    text-decoration: none;
    transition: color 0.15s ease;
  }

  .nav-link:hover,
  .nav-link.active {
    color: var(--color-accent);
    text-decoration: none;
  }

  .search-trigger {
    background: none;
    border: none;
    cursor: pointer;
    color: var(--color-text-muted);
    padding: var(--space-1);
    display: flex;
    align-items: center;
    transition: color 0.15s ease;
  }

  .search-trigger:hover {
    color: var(--color-accent);
  }

  @media (max-width: 600px) {
    .nav-links {
      gap: var(--space-4);
    }
  }
</style>
```

- [ ] **Step 4.2: Create `src/components/layout/Footer.astro`**

```astro
---
const year = new Date().getFullYear();
---

<footer class="site-footer">
  <div class="container footer-inner">
    <p class="footer-copy">© {year} seungyou</p>
    <nav class="footer-links" aria-label="Footer links">
      <a href="https://github.com/yourusername" target="_blank" rel="noopener">GitHub</a>
      <a href="/blog">Blog</a>
      <a href="/about">About</a>
    </nav>
  </div>
</footer>

<style>
  .site-footer {
    margin-top: auto;
    border-top: 1px solid var(--color-border);
    padding: var(--space-8) 0;
  }

  .footer-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .footer-copy {
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }

  .footer-links {
    display: flex;
    gap: var(--space-4);
  }

  .footer-links a {
    font-size: 0.85rem;
    color: var(--color-text-muted);
    text-decoration: none;
  }

  .footer-links a:hover {
    color: var(--color-accent);
  }

  @media (max-width: 500px) {
    .footer-inner { flex-direction: column; gap: var(--space-3); text-align: center; }
  }
</style>
```

- [ ] **Step 4.3: Create `src/components/layout/BaseLayout.astro`**

```astro
---
import Nav from './Nav.astro';
import Footer from './Footer.astro';
import '../../styles/global.css';

interface Props {
  title: string;
  description?: string;
  ogImage?: string;
}

const {
  title,
  description = 'Software developer writing about what I build and learn.',
  ogImage,
} = Astro.props;

const canonicalURL = new URL(Astro.url.pathname, Astro.site);
---

<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <link rel="canonical" href={canonicalURL} />

    <title>{title}</title>
    <meta name="description" content={description} />

    <!-- Open Graph -->
    <meta property="og:title" content={title} />
    <meta property="og:description" content={description} />
    <meta property="og:type" content="website" />
    <meta property="og:url" content={canonicalURL} />
    {ogImage && <meta property="og:image" content={ogImage} />}

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Sans:ital,opsz,wght@0,9..40,300..700;1,9..40,300..700&display=swap"
      rel="stylesheet"
    />

    <link rel="sitemap" href="/sitemap-index.xml" />
    <meta name="generator" content={Astro.generator} />
  </head>
  <body>
    <Nav />
    <main id="main-content">
      <slot />
    </main>
    <Footer />
    <!-- SearchModal is added here in Task 12 -->
  </body>
</html>
```

- [ ] **Step 4.4: Update `src/pages/index.astro` to use BaseLayout**

Replace the generated content:

```astro
---
import BaseLayout from '../components/layout/BaseLayout.astro';
---

<BaseLayout title="seungyou">
  <p>Hello world</p>
</BaseLayout>
```

- [ ] **Step 4.5: Verify in browser**

```bash
npm run dev
```

Open `http://localhost:4321`. Expected: nav bar at top, "Hello world", footer at bottom. Google Fonts load (check Network tab). Stop server.

- [ ] **Step 4.6: Commit**

```bash
git add src/components/layout/ src/pages/index.astro
git commit -m "feat: add BaseLayout, Nav, and Footer components"
```

---

## Task 5: TagBadge and shared tag utilities

**Files:**
- Create: `src/components/blog/TagBadge.astro`
- Create: `src/lib/tags.ts`

- [ ] **Step 5.1: Create `src/lib/tags.ts`**

```ts
import { getCollection } from 'astro:content';

/** Returns all unique tags across both blog and projects collections */
export async function getAllTags(): Promise<string[]> {
  const [posts, projects] = await Promise.all([
    getCollection('blog', ({ data }) => !data.draft),
    getCollection('projects'),
  ]);

  const tags = new Set<string>();
  for (const entry of [...posts, ...projects]) {
    for (const tag of entry.data.tags) {
      tags.add(tag);
    }
  }
  return Array.from(tags).sort();
}

/** Returns all posts for a given tag (non-draft only) */
export async function getPostsByTag(tag: string) {
  return getCollection('blog', ({ data }) =>
    !data.draft && data.tags.includes(tag)
  );
}

/** Returns all projects for a given tag */
export async function getProjectsByTag(tag: string) {
  return getCollection('projects', ({ data }) => data.tags.includes(tag));
}
```

- [ ] **Step 5.2: Create `src/components/blog/TagBadge.astro`**

```astro
---
interface Props {
  tag: string;
  href?: string;
}

const { tag, href = `/tags/${tag}` } = Astro.props;
---

<a href={href} class="tag-badge">#{tag}</a>

<style>
  .tag-badge {
    display: inline-block;
    font-size: 0.75rem;
    font-family: var(--font-body);
    color: var(--color-accent);
    background: color-mix(in srgb, var(--color-accent) 8%, white);
    border: 1px solid color-mix(in srgb, var(--color-accent) 20%, white);
    padding: 2px 8px;
    border-radius: 99px;
    text-decoration: none;
    white-space: nowrap;
    transition: background 0.15s ease, border-color 0.15s ease;
  }

  .tag-badge:hover {
    background: color-mix(in srgb, var(--color-accent) 15%, white);
    border-color: var(--color-accent);
    color: var(--color-accent-hover);
    text-decoration: none;
  }
</style>
```

- [ ] **Step 5.3: Verify build still passes**

```bash
npm run build
```

Expected: build succeeds, no errors. Note: `tags.ts` imports from `astro:content` but is not yet referenced by any page — errors in this file will only surface in Task 8 when `blog/index.astro` imports it. This step confirms the rest of the project still compiles cleanly.

- [ ] **Step 5.4: Commit**

```bash
git add src/components/blog/TagBadge.astro src/lib/tags.ts
git commit -m "feat: add TagBadge component and tag utility functions"
```

---

## Task 6: PostCard and ProjectCard components

**Files:**
- Create: `src/components/blog/PostCard.astro`
- Create: `src/components/projects/ProjectCard.astro`

- [ ] **Step 6.1: Create `src/components/blog/PostCard.astro`**

```astro
---
import TagBadge from './TagBadge.astro';
import type { CollectionEntry } from 'astro:content';

interface Props {
  post: CollectionEntry<'blog'>;
}

const { post } = Astro.props;
const { title, description, pubDate, tags } = post.data;
const formattedDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
}).format(pubDate);
---

<article class="post-card">
  <div class="post-card-meta">
    <time datetime={pubDate.toISOString()} class="post-date">{formattedDate}</time>
  </div>
  <h2 class="post-title">
    <a href={`/blog/${post.slug}`}>{title}</a>
  </h2>
  <p class="post-description">{description}</p>
  <div class="tag-list">
    {tags.map(tag => <TagBadge tag={tag} />)}
  </div>
</article>

<style>
  .post-card {
    padding: var(--space-6) 0;
    border-bottom: 1px solid var(--color-border);
  }

  .post-card:last-child {
    border-bottom: none;
  }

  .post-card-meta {
    margin-bottom: var(--space-2);
  }

  .post-date {
    font-size: 0.85rem;
    color: var(--color-text-muted);
  }

  .post-title {
    font-size: 1.4rem;
    margin-bottom: var(--space-2);
  }

  .post-title a {
    color: var(--color-text);
    text-decoration: none;
  }

  .post-title a:hover {
    color: var(--color-accent);
  }

  .post-description {
    color: var(--color-text-muted);
    margin-bottom: var(--space-3);
    font-size: 0.95rem;
    line-height: 1.5;
  }
</style>
```

- [ ] **Step 6.2: Create `src/components/projects/ProjectCard.astro`**

```astro
---
import TagBadge from '../blog/TagBadge.astro';
import type { CollectionEntry } from 'astro:content';

interface Props {
  project: CollectionEntry<'projects'>;
}

const { project } = Astro.props;
const { title, description, tags, github, live } = project.data;
---

<article class="project-card">
  <h2 class="project-title">
    <a href={`/projects/${project.slug}`}>{title}</a>
  </h2>
  <p class="project-description">{description}</p>

  <div class="project-footer">
    <div class="tag-list">
      {tags.map(tag => <TagBadge tag={tag} />)}
    </div>
    <div class="project-links">
      {github && (
        <a href={github} target="_blank" rel="noopener" class="project-link">
          GitHub →
        </a>
      )}
      {live && (
        <a href={live} target="_blank" rel="noopener" class="project-link">
          Live →
        </a>
      )}
    </div>
  </div>
</article>

<style>
  .project-card {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-6);
    background: var(--color-bg);
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  .project-card:hover {
    border-color: var(--color-accent);
    box-shadow: 0 2px 12px color-mix(in srgb, var(--color-accent) 10%, transparent);
  }

  .project-title {
    font-size: 1.25rem;
    margin-bottom: var(--space-2);
  }

  .project-title a {
    color: var(--color-text);
    text-decoration: none;
  }

  .project-title a:hover {
    color: var(--color-accent);
  }

  .project-description {
    color: var(--color-text-muted);
    font-size: 0.9rem;
    line-height: 1.5;
    margin-bottom: var(--space-4);
  }

  .project-footer {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: var(--space-3);
    flex-wrap: wrap;
  }

  .project-links {
    display: flex;
    gap: var(--space-3);
  }

  .project-link {
    font-size: 0.85rem;
    color: var(--color-accent);
    text-decoration: none;
    white-space: nowrap;
  }

  .project-link:hover {
    color: var(--color-accent-hover);
    text-decoration: underline;
  }
</style>
```

- [ ] **Step 6.3: Commit**

```bash
git add src/components/blog/PostCard.astro src/components/projects/ProjectCard.astro
git commit -m "feat: add PostCard and ProjectCard components"
```

---

## Task 7: Homepage — Hero, FeaturedProjects, RecentPosts

**Files:**
- Create: `src/components/home/Hero.astro`
- Create: `src/components/home/FeaturedProjects.astro`
- Create: `src/components/home/RecentPosts.astro`
- Modify: `src/pages/index.astro`
- Create: `public/avatar-placeholder.png` (skip — use CSS placeholder)

- [ ] **Step 7.1: Create `src/components/home/Hero.astro`**

```astro
---
interface Props {
  name?: string;
  tagline?: string;
}

const {
  name = 'seungyou',
  tagline = 'Software developer. I build things and write about what I learn.',
} = Astro.props;
---

<section class="hero">
  <div class="avatar" aria-hidden="true">
    <!-- Replace src with your real avatar -->
    <img
      src="/avatar-placeholder.png"
      alt={name}
      width="72"
      height="72"
      class="avatar-img"
      onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
    />
    <div class="avatar-fallback" style="display:none">{name.charAt(0).toUpperCase()}</div>
  </div>

  <h1 class="hero-name">{name}</h1>
  <p class="hero-tagline">{tagline}</p>

  <div class="hero-ctas">
    <a href="/projects" class="btn btn-primary">Projects</a>
    <a href="/blog" class="btn btn-secondary">Blog</a>
  </div>
</section>

<style>
  .hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding: var(--space-16) var(--space-6) var(--space-12);
  }

  .avatar {
    margin-bottom: var(--space-4);
  }

  .avatar-img {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid var(--color-border);
  }

  .avatar-fallback {
    width: 72px;
    height: 72px;
    border-radius: 50%;
    background: var(--color-accent);
    color: white;
    font-size: 1.5rem;
    font-family: var(--font-heading);
    align-items: center;
    justify-content: center;
  }

  .hero-name {
    font-size: clamp(2rem, 5vw, 2.75rem);
    margin-bottom: var(--space-3);
    letter-spacing: -0.02em;
  }

  .hero-tagline {
    font-size: 1.05rem;
    color: var(--color-text-muted);
    max-width: 36rem;
    line-height: 1.6;
    margin-bottom: var(--space-8);
  }

  .hero-ctas {
    display: flex;
    gap: var(--space-3);
  }

  .btn {
    display: inline-block;
    padding: 0.6rem 1.4rem;
    border-radius: var(--radius-md);
    font-size: 0.9rem;
    font-family: var(--font-body);
    font-weight: 500;
    text-decoration: none;
    transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
  }

  .btn-primary {
    background: var(--color-accent);
    color: white;
    border: 1px solid var(--color-accent);
  }

  .btn-primary:hover {
    background: var(--color-accent-hover);
    border-color: var(--color-accent-hover);
    color: white;
    text-decoration: none;
  }

  .btn-secondary {
    background: transparent;
    color: var(--color-text);
    border: 1px solid var(--color-border);
  }

  .btn-secondary:hover {
    border-color: var(--color-accent);
    color: var(--color-accent);
    text-decoration: none;
  }
</style>
```

- [ ] **Step 7.2: Create `src/components/home/FeaturedProjects.astro`**

```astro
---
import { getCollection } from 'astro:content';
import ProjectCard from '../projects/ProjectCard.astro';

const projects = await getCollection('projects', ({ data }) => data.featured);
const sorted = projects.sort((a, b) => a.data.order - b.data.order);
---

{sorted.length > 0 && (
  <section class="featured-projects">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Featured Projects</h2>
        <a href="/projects" class="see-all">All projects →</a>
      </div>
      <div class="projects-grid">
        {sorted.map(project => <ProjectCard project={project} />)}
      </div>
    </div>
  </section>
)}

<style>
  .featured-projects {
    padding: var(--space-8) 0 var(--space-12);
    border-top: 1px solid var(--color-border);
  }

  .section-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: var(--space-6);
  }

  .section-title {
    font-size: 1.1rem;
    font-weight: 400;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    font-family: var(--font-body);
  }

  .see-all {
    font-size: 0.85rem;
    color: var(--color-accent);
    text-decoration: none;
  }

  .see-all:hover {
    text-decoration: underline;
  }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-4);
  }
</style>
```

- [ ] **Step 7.3: Create `src/components/home/RecentPosts.astro`**

```astro
---
import { getCollection } from 'astro:content';
import PostCard from '../blog/PostCard.astro';

const posts = await getCollection('blog', ({ data }) => !data.draft);
const recent = posts
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  .slice(0, 3);
---

{recent.length > 0 && (
  <section class="recent-posts">
    <div class="container">
      <div class="section-header">
        <h2 class="section-title">Recent Writing</h2>
        <a href="/blog" class="see-all">All posts →</a>
      </div>
      {recent.map(post => <PostCard post={post} />)}
    </div>
  </section>
)}

<style>
  .recent-posts {
    padding: var(--space-8) 0 var(--space-16);
    border-top: 1px solid var(--color-border);
  }

  .section-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    margin-bottom: var(--space-4);
  }

  .section-title {
    font-size: 1.1rem;
    font-weight: 400;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    font-family: var(--font-body);
  }

  .see-all {
    font-size: 0.85rem;
    color: var(--color-accent);
    text-decoration: none;
  }

  .see-all:hover {
    text-decoration: underline;
  }
</style>
```

- [ ] **Step 7.4: Update `src/pages/index.astro`**

```astro
---
import BaseLayout from '../components/layout/BaseLayout.astro';
import Hero from '../components/home/Hero.astro';
import FeaturedProjects from '../components/home/FeaturedProjects.astro';
import RecentPosts from '../components/home/RecentPosts.astro';
---

<BaseLayout
  title="seungyou — Software Developer"
  description="Software developer writing about what I build and learn."
>
  <Hero />
  <FeaturedProjects />
  <RecentPosts />
</BaseLayout>
```

- [ ] **Step 7.5: Verify homepage in browser**

```bash
npm run dev
```

Open `http://localhost:4321`. Expected:
- Avatar (or initial fallback), name, tagline, two CTA buttons
- Featured Projects section with 2 project cards
- Recent Writing section with 2 posts

- [ ] **Step 7.6: Commit**

```bash
git add src/components/home/ src/pages/index.astro public/
git commit -m "feat: build homepage with Hero, FeaturedProjects, and RecentPosts"
```

---

## Task 8: Blog listing and post pages

**Files:**
- Create: `src/pages/blog/index.astro`
- Create: `src/pages/blog/[...slug].astro`

- [ ] **Step 8.1: Create `src/pages/blog/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../components/layout/BaseLayout.astro';
import PostCard from '../../components/blog/PostCard.astro';
import TagBadge from '../../components/blog/TagBadge.astro';
import { getAllTags } from '../../lib/tags';

const posts = await getCollection('blog', ({ data }) => !data.draft);
const sorted = posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
const allTags = await getAllTags();
---

<BaseLayout title="Blog — seungyou" description="Writing about software development, things I've built, and things I've learned.">
  <div class="container blog-page">
    <header class="page-header">
      <h1>Blog</h1>
      <p class="page-subtitle">Writing about things I've built, debugged, and learned.</p>
    </header>

    {allTags.length > 0 && (
      <div class="tag-filter" role="navigation" aria-label="Filter by tag">
        <div class="tag-list">
          {allTags.map(tag => <TagBadge tag={tag} />)}
        </div>
      </div>
    )}

    <div class="posts-list">
      {sorted.map(post => <PostCard post={post} />)}
    </div>
  </div>
</BaseLayout>

<style>
  .blog-page {
    padding-top: var(--space-12);
    padding-bottom: var(--space-16);
  }

  .page-header {
    margin-bottom: var(--space-8);
  }

  .page-header h1 {
    margin-bottom: var(--space-2);
  }

  .page-subtitle {
    color: var(--color-text-muted);
    font-size: 1rem;
  }

  .tag-filter {
    margin-bottom: var(--space-8);
    padding-bottom: var(--space-6);
    border-bottom: 1px solid var(--color-border);
  }
</style>
```

- [ ] **Step 8.2: Create `src/pages/blog/[...slug].astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../components/layout/BaseLayout.astro';
import TagBadge from '../../components/blog/TagBadge.astro';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map(post => ({
    params: { slug: post.slug },
    props: { post },
  }));
}

const { post } = Astro.props;
const { title, description, pubDate, updatedDate, tags } = post.data;
const { Content } = await post.render();

const formattedDate = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}).format(pubDate);

const formattedUpdated = updatedDate
  ? new Intl.DateTimeFormat('en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(updatedDate)
  : null;
---

<BaseLayout title={`${title} — seungyou`} description={description}>
  <div class="container">
    <article class="post">
      <header class="post-header">
        <div class="post-meta">
          <time datetime={pubDate.toISOString()}>{formattedDate}</time>
          {formattedUpdated && (
            <span class="updated-date">Updated {formattedUpdated}</span>
          )}
        </div>
        <h1 class="post-title">{title}</h1>
        <p class="post-description">{description}</p>
        <div class="tag-list">
          {tags.map(tag => <TagBadge tag={tag} />)}
        </div>
      </header>

      <div class="prose">
        <Content />
      </div>

      <footer class="post-footer">
        <a href="/blog" class="back-link">← Back to blog</a>
      </footer>
    </article>
  </div>
</BaseLayout>

<style>
  .post {
    max-width: var(--max-width-content);
    margin: 0 auto;
    padding: var(--space-12) 0 var(--space-16);
  }

  .post-header {
    margin-bottom: var(--space-8);
    padding-bottom: var(--space-8);
    border-bottom: 1px solid var(--color-border);
  }

  .post-meta {
    display: flex;
    gap: var(--space-4);
    font-size: 0.85rem;
    color: var(--color-text-muted);
    margin-bottom: var(--space-4);
  }

  .post-title {
    font-size: clamp(1.75rem, 4vw, 2.5rem);
    margin-bottom: var(--space-3);
    letter-spacing: -0.02em;
  }

  .post-description {
    font-size: 1.05rem;
    color: var(--color-text-muted);
    line-height: 1.6;
    margin-bottom: var(--space-4);
  }

  .post-footer {
    margin-top: var(--space-12);
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-border);
  }

  .back-link {
    font-size: 0.9rem;
    color: var(--color-text-muted);
    text-decoration: none;
  }

  .back-link:hover {
    color: var(--color-accent);
  }
</style>
```

- [ ] **Step 8.3: Verify in browser**

```bash
npm run dev
```

Open `http://localhost:4321/blog`. Expected: post list with tags. Click a post — expected: post page with full content and tag badges.

- [ ] **Step 8.4: Commit**

```bash
git add src/pages/blog/
git commit -m "feat: add blog listing and post pages"
```

---

## Task 9: Projects listing and project pages

**Files:**
- Create: `src/pages/projects/index.astro`
- Create: `src/pages/projects/[...slug].astro`

- [ ] **Step 9.1: Create `src/pages/projects/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../components/layout/BaseLayout.astro';
import ProjectCard from '../../components/projects/ProjectCard.astro';
import TagBadge from '../../components/blog/TagBadge.astro';

const projects = await getCollection('projects');
const sorted = projects.sort((a, b) => a.data.order - b.data.order);

const allTags = [...new Set(projects.flatMap(p => p.data.tags))].sort();
---

<BaseLayout title="Projects — seungyou" description="Things I've built.">
  <div class="container projects-page">
    <header class="page-header">
      <h1>Projects</h1>
      <p class="page-subtitle">Things I've built.</p>
    </header>

    {allTags.length > 0 && (
      <div class="tag-filter">
        <div class="tag-list">
          {allTags.map(tag => <TagBadge tag={tag} />)}
        </div>
      </div>
    )}

    <div class="projects-grid">
      {sorted.map(project => <ProjectCard project={project} />)}
    </div>
  </div>
</BaseLayout>

<style>
  .projects-page {
    padding-top: var(--space-12);
    padding-bottom: var(--space-16);
  }

  .page-header {
    margin-bottom: var(--space-8);
  }

  .page-header h1 {
    margin-bottom: var(--space-2);
  }

  .page-subtitle {
    color: var(--color-text-muted);
  }

  .tag-filter {
    margin-bottom: var(--space-8);
    padding-bottom: var(--space-6);
    border-bottom: 1px solid var(--color-border);
  }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: var(--space-4);
  }
</style>
```

- [ ] **Step 9.2: Create `src/pages/projects/[...slug].astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../components/layout/BaseLayout.astro';
import TagBadge from '../../components/blog/TagBadge.astro';

export async function getStaticPaths() {
  const projects = await getCollection('projects');
  return projects.map(project => ({
    params: { slug: project.slug },
    props: { project },
  }));
}

const { project } = Astro.props;
const { title, description, tags, github, live } = project.data;
const { Content } = await project.render();
---

<BaseLayout title={`${title} — seungyou`} description={description}>
  <div class="container">
    <article class="project">
      <header class="project-header">
        <h1>{title}</h1>
        <p class="project-description">{description}</p>

        <div class="project-meta">
          <div class="tag-list">
            {tags.map(tag => <TagBadge tag={tag} />)}
          </div>
          <div class="project-links">
            {github && (
              <a href={github} target="_blank" rel="noopener" class="project-link">GitHub →</a>
            )}
            {live && (
              <a href={live} target="_blank" rel="noopener" class="project-link">Live →</a>
            )}
          </div>
        </div>
      </header>

      <div class="prose">
        <Content />
      </div>

      <footer class="project-footer">
        <a href="/projects" class="back-link">← Back to projects</a>
      </footer>
    </article>
  </div>
</BaseLayout>

<style>
  .project {
    max-width: var(--max-width-content);
    margin: 0 auto;
    padding: var(--space-12) 0 var(--space-16);
  }

  .project-header {
    margin-bottom: var(--space-8);
    padding-bottom: var(--space-8);
    border-bottom: 1px solid var(--color-border);
  }

  .project-header h1 {
    margin-bottom: var(--space-3);
  }

  .project-description {
    font-size: 1.05rem;
    color: var(--color-text-muted);
    margin-bottom: var(--space-4);
  }

  .project-meta {
    display: flex;
    gap: var(--space-4);
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .project-links {
    display: flex;
    gap: var(--space-3);
  }

  .project-link {
    font-size: 0.9rem;
    color: var(--color-accent);
    text-decoration: none;
  }

  .project-link:hover {
    text-decoration: underline;
  }

  .project-footer {
    margin-top: var(--space-12);
    padding-top: var(--space-6);
    border-top: 1px solid var(--color-border);
  }

  .back-link {
    font-size: 0.9rem;
    color: var(--color-text-muted);
    text-decoration: none;
  }

  .back-link:hover {
    color: var(--color-accent);
  }
</style>
```

- [ ] **Step 9.3: Verify in browser**

```bash
npm run dev
```

Open `http://localhost:4321/projects`. Expected: project grid. Click a project — expected: full project page.

- [ ] **Step 9.4: Commit**

```bash
git add src/pages/projects/
git commit -m "feat: add projects listing and project detail pages"
```

---

## Task 10: Tag archive pages

**Files:**
- Create: `src/pages/tags/[tag].astro`

- [ ] **Step 10.1: Create `src/pages/tags/[tag].astro`**

```astro
---
import { getCollection } from 'astro:content';
import BaseLayout from '../../components/layout/BaseLayout.astro';
import PostCard from '../../components/blog/PostCard.astro';
import ProjectCard from '../../components/projects/ProjectCard.astro';
import { getAllTags } from '../../lib/tags';

export async function getStaticPaths() {
  const tags = await getAllTags();
  return tags.map(tag => ({ params: { tag } }));
}

// tag is typed as string | undefined by Astro.params — safe to assert here
// since getStaticPaths guarantees this route only renders for valid tags
const { tag } = Astro.params as { tag: string };

const [allPosts, allProjects] = await Promise.all([
  getCollection('blog', ({ data }) => !data.draft && data.tags.includes(tag)),
  getCollection('projects', ({ data }) => data.tags.includes(tag)),
]);

const sortedPosts = allPosts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
---

<BaseLayout
  title={`#${tag} — seungyou`}
  description={`Posts and projects tagged with #${tag}`}
>
  <div class="container tag-page">
    <header class="page-header">
      <p class="tag-label">Tag</p>
      <h1>#{tag}</h1>
      <p class="tag-count">
        {sortedPosts.length + allProjects.length} item{sortedPosts.length + allProjects.length !== 1 ? 's' : ''}
      </p>
    </header>

    {sortedPosts.length > 0 && (
      <section class="tag-section">
        <h2 class="tag-section-title">Posts</h2>
        {sortedPosts.map(post => <PostCard post={post} />)}
      </section>
    )}

    {allProjects.length > 0 && (
      <section class="tag-section">
        <h2 class="tag-section-title">Projects</h2>
        <div class="projects-grid">
          {allProjects.map(project => <ProjectCard project={project} />)}
        </div>
      </section>
    )}
  </div>
</BaseLayout>

<style>
  .tag-page {
    padding-top: var(--space-12);
    padding-bottom: var(--space-16);
  }

  .page-header {
    margin-bottom: var(--space-8);
  }

  .tag-label {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
    margin-bottom: var(--space-1);
  }

  .page-header h1 {
    margin-bottom: var(--space-1);
    color: var(--color-accent);
  }

  .tag-count {
    color: var(--color-text-muted);
    font-size: 0.9rem;
  }

  .tag-section {
    margin-bottom: var(--space-12);
  }

  .tag-section-title {
    font-size: 0.9rem;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: var(--color-text-muted);
    font-family: var(--font-body);
    font-weight: 500;
    margin-bottom: var(--space-4);
    padding-bottom: var(--space-3);
    border-bottom: 1px solid var(--color-border);
  }

  .projects-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: var(--space-4);
  }
</style>
```

- [ ] **Step 10.2: Verify tag pages**

```bash
npm run dev
```

Click a tag badge anywhere on the site. Expected: `/tags/<tagname>` page showing filtered posts and/or projects.

- [ ] **Step 10.3: Commit**

```bash
git add src/pages/tags/
git commit -m "feat: add tag archive pages"
```

---

## Task 11: About page

**Files:**
- Create: `src/pages/about.astro`

- [ ] **Step 11.1: Create `src/pages/about.astro`**

```astro
---
import BaseLayout from '../components/layout/BaseLayout.astro';
---

<BaseLayout title="About — seungyou" description="Software developer. Who I am and what I work on.">
  <div class="container about-page">
    <article class="prose about-content">
      <h1>About</h1>

      <p>
        Hi, I'm seungyou — a software developer primarily working in Python.
        I build backend systems, CLI tools, and occasionally whatever seems interesting.
      </p>

      <p>
        This site is a portfolio of things I've built and a log of things I've learned.
        I write when I figure something out that I wish I'd found documented somewhere.
      </p>

      <h2>Currently</h2>
      <p>
        <!-- Fill this in with your current work / interests -->
        Working on [your current focus]. Interested in [your interests].
      </p>

      <h2>Links</h2>
      <ul>
        <li><a href="https://github.com/yourusername" target="_blank" rel="noopener">GitHub</a></li>
        <!-- Add more links: LinkedIn, email, etc. -->
      </ul>
    </article>
  </div>
</BaseLayout>

<style>
  .about-page {
    padding-top: var(--space-12);
    padding-bottom: var(--space-16);
  }

  .about-content {
    max-width: var(--max-width-content);
  }

  .about-content h1 {
    margin-bottom: var(--space-8);
  }
</style>
```

- [ ] **Step 11.2: Verify about page**

Open `http://localhost:4321/about`. Expected: clean about page.

- [ ] **Step 11.3: Commit**

```bash
git add src/pages/about.astro
git commit -m "feat: add about page"
```

---

## Task 12: Pagefind search modal

**Files:**
- Create: `src/components/search/SearchModal.astro`
- Modify: `src/components/layout/BaseLayout.astro`

> **What Pagefind does:** After `astro build`, running `npx pagefind --site dist` crawls the HTML output and creates a search index at `dist/pagefind/`. The Pagefind UI is a web component that loads lazily. To test search locally, build first then serve with `npx serve dist -p 4322` (see Step 12.3).

- [ ] **Step 12.1: Create `src/components/search/SearchModal.astro`**

```astro
---
// Pagefind UI is loaded lazily on first modal open — no bundle cost on page load.
---

<div id="search-modal" class="search-modal" role="dialog" aria-modal="true" aria-label="Search" hidden>
  <div class="search-modal-backdrop" id="search-backdrop"></div>
  <div class="search-modal-content">
    <div id="pagefind-search-container"></div>
  </div>
</div>

<script>
  let pagefindLoaded = false;

  async function loadPagefind() {
    if (pagefindLoaded) return;
    pagefindLoaded = true;

    // Load Pagefind UI CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = '/pagefind/pagefind-ui.css';
    document.head.appendChild(link);

    // Load Pagefind UI JS
    const script = document.createElement('script');
    script.src = '/pagefind/pagefind-ui.js';
    script.onload = () => {
      // @ts-ignore
      new PagefindUI({
        element: '#pagefind-search-container',
        showSubResults: true,
        resetStyles: false,
      });
      // Focus the input
      setTimeout(() => {
        const input = document.querySelector('#pagefind-search-container input') as HTMLInputElement;
        input?.focus();
      }, 50);
    };
    document.head.appendChild(script);
  }

  function openModal() {
    const modal = document.getElementById('search-modal')!;
    modal.removeAttribute('hidden');
    document.body.style.overflow = 'hidden';
    loadPagefind();
  }

  function closeModal() {
    const modal = document.getElementById('search-modal')!;
    modal.setAttribute('hidden', '');
    document.body.style.overflow = '';
  }

  // Trigger button in Nav
  document.getElementById('search-trigger')?.addEventListener('click', openModal);

  // Close on backdrop click
  document.getElementById('search-backdrop')?.addEventListener('click', closeModal);

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      openModal();
    }
  });
</script>

<style>
  .search-modal {
    position: fixed;
    inset: 0;
    z-index: 200;
    display: flex;
    align-items: flex-start;
    justify-content: center;
    padding-top: 10vh;
  }

  .search-modal[hidden] {
    display: none;
  }

  .search-modal-backdrop {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
  }

  .search-modal-content {
    position: relative;
    z-index: 1;
    width: 100%;
    max-width: 560px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    box-shadow: 0 8px 40px rgba(0, 0, 0, 0.15);
    padding: var(--space-4);
    max-height: 70vh;
    overflow-y: auto;
  }

  /* Override Pagefind default styles to match our design */
  :global(.pagefind-ui__search-input) {
    font-family: var(--font-body) !important;
    border-color: var(--color-border) !important;
    border-radius: var(--radius-md) !important;
  }

  :global(.pagefind-ui__search-input:focus) {
    border-color: var(--color-accent) !important;
    outline: none !important;
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-accent) 20%, transparent) !important;
  }

  :global(.pagefind-ui__result-title) {
    color: var(--color-accent) !important;
    font-family: var(--font-heading) !important;
  }

  @media (max-width: 600px) {
    .search-modal {
      padding-top: 5vh;
    }
    .search-modal-content {
      margin: 0 var(--space-3);
    }
  }
</style>
```

- [ ] **Step 12.2: Add SearchModal to BaseLayout**

In `src/components/layout/BaseLayout.astro`, add the import and component just before `</body>`:

```astro
---
// Add to existing imports:
import SearchModal from '../search/SearchModal.astro';
---
```

And in the `<body>`, before `</body>`:

```astro
    <SearchModal />
  </body>
```

- [ ] **Step 12.3: Verify search works after build**

```bash
npm run build && npx pagefind --site dist
```

Then serve the built site locally to test search:

```bash
npx serve dist -p 4322
```

Open `http://localhost:4322`. Click the search icon or press `Cmd+K`. Expected: search modal opens, typing finds posts and projects. Press Escape to close.

- [ ] **Step 12.4: Commit**

```bash
git add src/components/search/ src/components/layout/BaseLayout.astro
git commit -m "feat: add Pagefind search modal with Cmd+K shortcut"
```

---

## Task 13: Final verification + GitHub repo setup

- [ ] **Step 13.1: Full build with Pagefind**

```bash
npm run build && npx pagefind --site dist
```

Expected: no errors. Pagefind reports indexed N pages.

- [ ] **Step 13.2: Check all pages render**

Serve and manually verify:

```bash
npx serve dist -p 4322
```

Check:
- `/` — homepage with hero, projects, posts
- `/blog` — post listing with tags
- `/blog/hello-world` — full post
- `/projects` — project grid
- `/projects/project-alpha` — full project
- `/tags/python` — tag archive
- `/about` — about page
- Search modal opens and returns results

- [ ] **Step 13.3: Create GitHub repository**

> ⚠️ **Important — choose your repo name carefully:**
>
> **Option A (recommended for a portfolio):** Name the repo `<your-username>.github.io`. GitHub Pages will serve it at `https://<your-username>.github.io` with `base: '/'`. All hardcoded links in this plan (`/blog`, `/projects`, `/tags/...`) work without any changes.
>
> **Option B:** Name it anything else (e.g. `tech-blog`). GitHub Pages serves it at `https://<your-username>.github.io/tech-blog`. This requires `base: '/tech-blog'` in `astro.config.mjs` **AND** updating every hardcoded root-relative href in Nav, Footer, TagBadge, PostCard, ProjectCard, Hero, and SearchModal to prefix with `import.meta.env.BASE_URL`. This plan uses Option A to keep things simple.

For Option A:

```bash
gh repo create <your-username>.github.io --public --source=. --remote=origin --push
```

- [ ] **Step 13.4: Enable GitHub Pages in repo settings**

Go to: `https://github.com/<your-username>/<your-username>.github.io/settings/pages`

- Source: **GitHub Actions** (not a branch — the deploy.yml handles it)

- [ ] **Step 13.5: Update `site` in `astro.config.mjs`**

Replace the placeholder with your actual GitHub Pages URL:

```js
site: 'https://<your-username>.github.io',
base: '/',
```

Commit and push:

```bash
git add astro.config.mjs
git commit -m "chore: set production site URL for GitHub Pages"
git push
```

- [ ] **Step 13.6: Verify GitHub Actions deployment**

```bash
gh run watch
```

Expected: workflow passes, site live at your GitHub Pages URL.

---

## Customization Checklist (after initial deploy)

These aren't code tasks — just personal content to fill in:

- [ ] Replace `avatar-placeholder.png` in `public/` with a real square photo
- [ ] Update `name` and `tagline` props in `src/pages/index.astro`'s `<Hero>`
- [ ] Update GitHub link in `src/components/layout/Footer.astro`
- [ ] Update GitHub link in `src/pages/about.astro`
- [ ] Write a real About page in `src/pages/about.astro`
- [ ] Replace sample projects in `src/content/projects/` with real ones
- [ ] Replace sample blog posts in `src/content/blog/` with real ones
