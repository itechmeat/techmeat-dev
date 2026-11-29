export const en = {
  "nav.home": "Home",
  "nav.breadcrumbLabel": "Breadcrumb",
  "nav.posts": "Posts",
  "nav.about": "About",
  "nav.stack": "Stack",
  "nav.skipToContent": "Skip to content",
  "footer.privacy": "Privacy",
  "footer.copyright": "© {year} Sergey Eroshenkov",
  "post.byAuthor": "By {author}",
  "post.readMore": "Read more →",
  "post.readingTime": "{min} min read",
  "post.updatedOn": "Updated:",
  "post.discuss": "Discuss this post",
  "post.discussHint": "Yes, you can comment even after it's merged.",
  "post.relatedPosts": "Related posts",
  "tags.heading": "Posts tagged: {tag}",
  "tags.indexHeading": "All tags",
  "tags.indexDescription":
    "Browse all topics and tags on techmeat.dev: AI coding agents, shared memory, playbooks, and engineering workflows.",
  "tags.tagDescription": "Articles tagged {tag} on techmeat.dev by Sergey Eroshenkov.",
  "home.allTags": "Browse by tag",
  "home.heroTagline": "Building real projects with AI-assisted coding. By Sergey Eroshenkov.",
  "home.latestPostsHeading": "Latest posts",
  "home.title": "techmeat.dev: AI-assisted engineering by Sergey Eroshenkov",
  "home.metaDescription":
    "Engineering journal by Sergey Eroshenkov on building real projects with AI coding agents, shared memory, and playbooks.",
  "home.recentlyUpdated": "Recently updated",
  "home.viewAllPosts": "View all posts →",
  "about.title": "About Sergey Eroshenkov",
  "about.description":
    "Sergey Eroshenkov is a software engineer with a long frontend background who now builds real projects with AI coding agents. He writes techmeat.dev.",
  "about.findMeHeading": "Find me on",
  "about.placeholder": "Placeholder content. CV-style narrative goes here.",
  "stack.description": "Tools, stack, and the methodology behind this site.",
  "stack.placeholder":
    "Placeholder content. Tools, hardware, AI assistants, stack, build pipeline, and AI-coding methodology will live here.",
  "posts.archiveDescription":
    "Full archive of articles on AI-assisted coding, agent memory, and autonomous workflows by Sergey Eroshenkov.",
  "posts.archiveHeading": "All posts",
  "404.title": "Page not found",
  "404.body": "The page you're looking for doesn't exist.",
  "404.linkHome": "Back home",
  "404.linkPosts": "All posts",
  "themeToggle.label": "Toggle theme",
  // test-only key referenced by t.test.ts:
  __only_en_test_key: "only-en-test-fallback",
} as const;

export type DictionaryKey = keyof typeof en;
