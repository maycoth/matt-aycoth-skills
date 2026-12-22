# Default stack

House defaults. Propose them, name any the project should depart from and why, and settle each layer with the engineer. A project turns on only the skills and connectors for what it chose, because every connected server adds to context even when unused.

| Layer | Choice | Skills and connectors |
|---|---|---|
| App and hosting | Next.js on Vercel | Vercel plugin skills as needed: ai-sdk, workflow, vercel-sandbox, eve, deployments-cicd. Next.js skills come from vercel/next.js |
| Database | Supabase. Neon when the project doesn't need Supabase's auth and storage | The chosen database's skill and connector |
| UI kit | shadcn/ui with shadcnuikit for internal tools. HeroUI Pro for products the client sells | The chosen kit's skill and MCP server. Chat and agent UI comes from the same kit |
| Design | One DESIGN.md per product | frontend-design, plus the uizze skill and MCP server |
| Browser | The built-in browser while building. Claude in Chrome only for sites that need a personal login | Nothing to install |
| Tests and CI | Playwright for the journey tests, run in Vercel CI | Playwright, which a cloud thread can also use to open a browser |
| Discovery | Circleback for transcripts, Composio for email | Both connectors |

Record each choice, its reason and its skill in Architecture.md. Add the skills and connectors the project needs to Phase 0 of the plan.
