# Tap to Paid

A scroll-driven interactive explainer that follows a single ₹20 UPI payment from your phone, through the banks and the UPI network, and back. Portfolio project, work in progress. The full case-study README comes in the final phase.

- Product spec: [SPEC.md](SPEC.md)
- Working rules and progress: [CLAUDE.md](CLAUDE.md)

## Run locally

```bash
npm install
npm run dev            # http://localhost:3000
```

| Script                   | What it does                               |
| ------------------------ | ------------------------------------------ |
| `npm run lint`           | ESLint (Next.js + TypeScript + a11y rules) |
| `npm run build`          | Production build, includes type-checking   |
| `npm run format`         | Prettier, including Tailwind class sorting |
| `npm run check:contrast` | WCAG contrast check of the colour tokens   |

Independent explainer. Not affiliated with NPCI or any bank or app.
