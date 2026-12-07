# Varun Tolani — 3D Portfolio

Based on the MIT-licensed [portfolio-3d](https://github.com/anujjainbatu/portfolio-3d) template (original 3D work by Redoyanul Haque; Anuj Jain’s fork). Content and profile customized for **Varun Tolani**.

## Run locally

```bash
cd /home/vtolani/Documents/career/portfolio
npm install
npm run dev
```

Open http://localhost:5173

## Customize

Edit `shared/publicProfile.ts` — that single file drives the site + chat facts.

Optional AI chat: copy `.env.example` → `.env.local` and add a `GEMINI_API_KEY` or `GROQ_API_KEY`.

## Deploy

```bash
npx vercel login
npx vercel --prod
```

## License

See `LICENSE` and `LICENSES.md` (RobotExpressive model is CC0).
