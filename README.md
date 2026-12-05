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
npm run dev
```

Then open http://localhost:5173.

## Notes

This is a front-end demo: the learner (Maya), her peers, co-op events and safety events are sample data, and the safety firewall runs as client-side pattern checks in `src/lib/sentinel.ts`.

A presentation script for walking an audience through the demo is in [PRESENTATION_SCRIPT.md](PRESENTATION_SCRIPT.md).
