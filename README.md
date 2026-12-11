# Brightmind: a living homeschool campus

Brightmind is a campus for homeschool kids. Lessons change shape to fit how each child's brain works, kids learn at small peer tables instead of alone, every message passes a safety firewall, and parents get an AI co-pilot that plans the week.

Built with **Claude Code**. React 19, TypeScript, Vite and Tailwind CSS.

![The Living Village](screenshots/1-village.png)

## The five-step demo

Press keys **1–5**, or use the dark bar at the bottom of the screen.

| Key | Stop | What it shows |
|---|---|---|
| 1 | Living Village | An illustrated campus where each building is a subject, with live peer activity |
| 2 | Brain-Lens Morph | A dense textbook page morphs into a playable circuit lab, a 4-minute ADHD sprint, or a dyslexia-friendly read-aloud view |
| 3 | Co-Op Peer Table | Maya, Leo and Zoe solve a shared circuit board; the AI guide stays the smallest voice (78% peer talk, 22% AI) and won't hand over answers |
| 4 | Safety Firewall Test | Home addresses, phone numbers, social handles and "just give me the answer" prompts are blocked before they're sent and logged for parents |
| 5 | Parent Autopilot | Four agents plan the whole week, mapped to Maryland standards, with off-screen activities, peer pods and local co-op meetups |

| | |
|---|---|
| ![Textbook friction preview](screenshots/2-textbook-friction.png) | ![Visual circuit lab](screenshots/3-visual-lab.png) |
| ![Peer table and safety firewall](screenshots/4-peer-table-safety.png) | ![Parent autopilot](screenshots/5-parent-autopilot.png) |

## Run it

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL and publishable key
npm run dev
```

Then open http://localhost:5173. Add `?demo` to the URL for the guided presentation demo (keys 1–5), which needs no account.

## How the live app works

- **Accounts:** parents sign up with email and password and add their children. Kids never get their own login; a parent hands the device over with "Hand over", and an optional 4-digit parent PIN is needed to get back to the parent view.
- **Study tables:** each campus building is a shared group table. Messages, the shared circuit board, who's online and live cursors all sync through Supabase Realtime. There are no private messages.
- **Safety check:** every message goes through `send_table_message()` in Postgres, which blocks addresses, phone numbers, emails, usernames, answer-seeking prompts and unkind words *before* anything is stored. Blocked messages are logged (masked) for that child's parent only. Clients cannot insert messages directly.
- **Parent dashboard:** learning profile, peers-vs-AI balance and milestones from real activity, a weekly plan saved per child, and RSVPs to local co-ops.
- **AI guide and week planner:** currently rule-based (hints never give the answer). They are written so a Claude-backed Supabase Edge Function can replace them.

### Backend

The full schema, row-level security rules and server functions are in [`supabase/migrations/`](supabase/migrations). To set up a new project, run that SQL in the Supabase SQL editor (or `supabase db push`).

### Deploying (Vercel)

Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel project's environment variables, then redeploy. Without them, the deployed site falls back to the guided demo.

A presentation script for walking an audience through the demo is in [PRESENTATION_SCRIPT.md](PRESENTATION_SCRIPT.md).
