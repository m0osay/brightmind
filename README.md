# Brightmind · interactive homeschool mockup

**▶ [Watch the 2½-minute demo video](https://drive.google.com/file/d/1qHTjUIU_axd5cK1AI_mEGcb_IHPmC-2N/view?usp=sharing)**: the home page, an adaptive lesson, a study table with classmates, the safety check, and the parent dashboard.

This is a fictional, browser-only pitch demo. No sign-in, database, remote AI, real messages, or real bookings are used. The older live modules and migrations are outside the demo entry point. Keep future changes mock-only.

Run `npm ci` and `npm run dev` for the preview. Open `/?demo` for the tour or `/?demo&parent` for the parent dashboard. The homepage and sample signup are available at `/` and `/?signup`. Use `npm run build` to generate the static files, then `node scripts/offline.mjs` for a portable copy in `artifact-dist/Brightmind.html`. Open that file in a browser. Offline typography uses system fallbacks and speech depends on installed voices.

## Rehearsal

Use **Next** or **1–5** outside text fields. The chevron hides the guide. Reset starts a fresh session. Progress, messages and notes last until reload or leaving the demo.

1. Begin at the illustrated campus. Select a weekday to change the featured activity. Use Monday for the circuit walkthrough.
2. Choose Next. Switch from Textbook to Visual Lab. Select Parallel Branches and enable Battery with Solar on and resistance at 2 Ω.
3. Bring the circuit to the study table. Try a sample reply, send it, and ask for a hint.
4. Check a sample address, then a helpful idea. Open the parent log to see which example was blocked.
5. Open Parent. Inspect progress, enable reading support, review changes and update the week. Join a meetup. Open the portfolio, then Finish for a recap.

For a longer walkthrough try Tuesday’s 60 cm Moon model, Wednesday’s evaporation → condensation → rainfall sequence, Thursday’s measured water yield, and Friday’s two-part journal. Every activity contributes to the same portfolio.
