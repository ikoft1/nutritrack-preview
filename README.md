# goNutriTrack — Preview

Preview sandbox για React component pilots του [goNutriTrack](https://github.com/ikoft1/NutriTrack). Decoupled από το production codebase — zero risk.

## Τι είναι εδώ

Κάθε mockup που περνάει από Muse → μετατρέπεται σε React component → ζωντανό preview εδώ. Χρησιμοποιεί τα **ίδια CSS tokens** με το production app (brand green `#1D9E75`, macro colors, κτλ), ώστε η οπτική να είναι 1:1 με το τελικό.

## Routes

- `/` — index με λίστα όλων των pilot screens
- `/home` — Αρχική (Home pilot v3)
- *(περισσότερα screens προστίθενται σταδιακά)*

## Stack

- React 18 + Vite 6 + JavaScript (όχι TypeScript) — καθρέφτης του production stack
- `lucide-react` για icons
- `react-router-dom` για navigation ανάμεσα στα pilots
- Inline styles + CSS variables από `src/styles/globals.css`

## Local dev

```bash
npm install
npm run dev
```

## Deploy

Αυτόματο deploy μέσω Cloudflare Pages σε κάθε push στο `main`.
