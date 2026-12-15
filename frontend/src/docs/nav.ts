// The docs in reading order. Each page is docs/content/<section>/<page>.md. backend/tests/test_docs_examples.py reads this
// order too (by parsing the slugs below), so a page listed here without a file, or a file not listed, fails the tests.

export interface DocPage { slug: string; title: string; summary: string }
export interface DocSection { slug: string; title: string; pages: DocPage[] }

export const DOCS_VERSION = 'YOG 1.0 · language v2'

export const SECTIONS: DocSection[] = [
  {
    slug: 'getting-started', title: 'Getting started', pages: [
      { slug: 'introduction', title: 'What is YOG?', summary: 'What YOG does, in plain words, and when to use it.' },
      { slug: 'install', title: 'Install yogc', summary: 'Download for Windows, macOS or Linux, or build from source.' },
      { slug: 'quickstart', title: 'Your first policy', summary: 'Write a policy and get a real ALLOW and DENY in five minutes.' },
      { slug: 'studio-tour', title: 'A tour of YOG Studio', summary: 'From an agent file to a tested, approved policy in the browser.' },
    ],
  },
  {
    slug: 'learn', title: 'Learn YOG', pages: [
      { slug: 'facts', title: '1. Facts', summary: 'Tell YOG what is true.' },
      { slug: 'rules', title: '2. Rules', summary: 'Name an idea once and reuse it.' },
      { slug: 'allow-and-deny', title: '3. Allow and deny', summary: 'Make decisions, and see why DENY always wins.' },
      { slug: 'not', title: '4. Saying "not"', summary: 'Conditions that must be false.' },
      { slug: 'comparisons', title: '5. Numbers and comparisons', summary: 'Limits, ranges and equality.' },
      { slug: 'inputs', title: '6. Requests with data', summary: 'Version 2, input declarations and JSON requests.' },
      { slug: 'built-ins', title: '7. Checking text, paths and addresses', summary: 'in, matches, glob, under, cidr and friends.' },
      { slug: 'time-and-context', title: '8. Time and context', summary: 'Time windows and facts that come with each request.' },
      { slug: 'approvals', title: '9. Approvals and obligations', summary: 'Ask a human first, and attach duties to a yes.' },
      { slug: 'testing', title: '10. Testing your policy', summary: 'Queries, expected results and the yogc commands.' },
      { slug: 'smart-home', title: '11. Project: guard a smart home', summary: 'Put it all together in one complete policy.' },
    ],
  },
  {
    slug: 'help', title: 'Help', pages: [
      { slug: 'errors', title: 'Error messages', summary: 'Every compile error, what it means and how to fix it.' },
    ],
  },
]

export interface FlatPage extends DocPage { section: DocSection; path: string; index: number }

export const PAGES: FlatPage[] = SECTIONS.flatMap((section) =>
  section.pages.map((p) => ({ ...p, section, path: `/docs/${section.slug}/${p.slug}` })),
).map((p, index) => ({ ...p, index }))

export const findPage = (section?: string, page?: string): FlatPage | undefined =>
  PAGES.find((p) => p.section.slug === section && p.slug === page)
