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
    slug: 'language', title: 'Language reference', pages: [
      { slug: 'syntax', title: 'Syntax', summary: 'Names, variables, strings, numbers, comments and indentation.' },
      { slug: 'statements', title: 'Statements', summary: 'version, input, fact, rule, allow, deny, require_approval, query.' },
      { slug: 'built-ins', title: 'Built-in predicates', summary: 'Every built-in with its exact rules.' },
      { slug: 'decisions', title: 'How decisions are made', summary: 'Precedence, evaluation order and the laws YOG keeps.' },
      { slug: 'compile-rules', title: 'Compile-time rules', summary: 'The checks C0 to C9 that run before any request.' },
      { slug: 'limits', title: 'Limits', summary: 'Resource limits and what happens when one is hit.' },
      { slug: 'versions', title: 'Version 1 and version 2', summary: 'What changed and how old policies behave.' },
      { slug: 'grammar', title: 'Grammar', summary: 'The whole language on one page.' },
    ],
  },
  {
    slug: 'guides', title: 'Guides', pages: [
      { slug: 'roles', title: 'Roles and permissions', summary: 'Role-based access with inherited roles.' },
      { slug: 'ownership', title: 'Owners and resources', summary: 'Let people act only on what they own.' },
      { slug: 'file-paths', title: 'Safe file paths', summary: 'Keep an agent inside one folder.' },
      { slug: 'urls', title: 'URLs and networks', summary: 'Allow trusted sites, block internal addresses.' },
      { slug: 'commands', title: 'Shell and SQL commands', summary: 'Block dangerous commands, approve risky ones.' },
      { slug: 'mcp-server', title: 'Guard an MCP server', summary: 'Put YOG in front of every tool of an MCP server.' },
      { slug: 'python-agent', title: 'Guard a Python agent', summary: 'Call yog.check() before each tool runs.' },
      { slug: 'migrate', title: 'Move a policy to version 2', summary: 'Upgrade a version 1 policy safely.' },
    ],
  },
  {
    slug: 'tools', title: 'Tools and APIs', pages: [
      { slug: 'yogc', title: 'yogc command line', summary: 'Every command, option and exit code.' },
      { slug: 'json', title: 'JSON requests and results', summary: 'The request format and how it becomes facts.' },
      { slug: 'c-api', title: 'C API', summary: 'Embed the engine in a C or C++ program.' },
      { slug: 'python', title: 'Python reference engine', summary: 'Run YOG from Python with no build step.' },
      { slug: 'rest-api', title: 'Studio REST API', summary: 'The HTTP endpoints YOG Studio exposes.' },
    ],
  },
  {
    slug: 'studio', title: 'YOG Studio', pages: [
      { slug: 'overview', title: 'How Studio works', summary: 'The five stages and the seventeen tools.' },
      { slug: 'conventions', title: 'Studio policy conventions', summary: 'How Studio names actions, actors and context.' },
      { slug: 'runtime', title: 'The patched agent', summary: 'What the yog.check() call added to your code does.' },
      { slug: 'device', title: 'Device simulator', summary: 'The smart-home demo and how YOG blocks a command.' },
    ],
  },
  {
    slug: 'security', title: 'Security', pages: [
      { slug: 'model', title: 'Security model', summary: 'Fail closed, deterministic, and what that means for you.' },
      { slug: 'threat-model', title: 'Threat model', summary: 'What YOG protects against and what it does not.' },
      { slug: 'known-limits', title: 'Known limits', summary: 'Honest notes on the current release.' },
    ],
  },
  {
    slug: 'evidence', title: 'Evidence', pages: [
      { slug: 'benchmarks', title: 'Engine benchmarks', summary: 'Speed measurements and how they were taken.' },
      { slug: 'agent-security', title: 'Agent security tests', summary: 'Offline replays of public agent-attack suites.' },
      { slug: 'translator', title: 'Translator benchmark', summary: 'How well Studio turns English into YOG.' },
    ],
  },
  {
    slug: 'help', title: 'Help', pages: [
      { slug: 'errors', title: 'Error messages', summary: 'Every compile error, what it means and how to fix it.' },
      { slug: 'glossary', title: 'Glossary', summary: 'Every YOG word in one sentence.' },
      { slug: 'faq', title: 'FAQ', summary: 'Short answers to common questions.' },
      { slug: 'changelog', title: 'Changelog', summary: 'What changed in each release.' },
      { slug: 'license', title: 'License and credits', summary: 'Apache-2.0, and who built what.' },
    ],
  },
]

export interface FlatPage extends DocPage { section: DocSection; path: string; index: number }

export const PAGES: FlatPage[] = SECTIONS.flatMap((section) =>
  section.pages.map((p) => ({ ...p, section, path: `/docs/${section.slug}/${p.slug}` })),
).map((p, index) => ({ ...p, index }))

export const findPage = (section?: string, page?: string): FlatPage | undefined =>
  PAGES.find((p) => p.section.slug === section && p.slug === page)
