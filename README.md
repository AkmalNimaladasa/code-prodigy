# ⚡ Code Prodigy

A free, gamified app (PWA) that takes you from **zero coding experience** to a full-stack, AI, ML and Forward Deployed engineer.

**▶ Play:** https://akmalnimaladasa.github.io/code-prodigy/

## Install on your phone
- **Android (Chrome):** open the link, then tap ⋮ → *Install app* / *Add to Home screen*
- **iPhone (Safari):** open the link, then tap Share → *Add to Home Screen*
- **Desktop (Chrome/Edge):** click the install icon in the address bar

## What's inside
13 tracks, 51 lessons, 279 exercises: Start Here → Python → JavaScript → TypeScript → Web (HTML/CSS/React) → Java → Git → Backend & SQL → Algorithms → Machine Learning → AI Engineering (LLMs, prompts, RAG, agents, evals) → Forward Deployed Engineering → System Design.

- Real code runs **in your browser on your phone**: Python (Pyodide), JavaScript, TypeScript, SQL (sql.js), and HTML with a live preview
- 🤖 **Bit**, a mascot who reacts to every answer (and wears the hats you buy)
- 🎯 Daily quests, 🎁 treasure chests along each world path, combo banners, and flying XP
- ❤️ Unlimited hearts, XP, levels, ranks, streaks, combos, gems, a shop, 19 badges, a daily goal, and mistake review
- 🔊 Synthesised sound effects, haptics, and confetti
- 🖥️ "Real-world missions" link to free desktop tools (Colab GPU, VS Code, LeetCode, etc.) for work that needs a PC
- Works offline after the first load. Progress is saved on the device, and a free **account (email + password)** syncs it to the cloud so it's never lost and works on any device. Forgot password? A 6-digit code is emailed to reset it. Guests can still play; their progress is uploaded when they sign up or log in

Cost: $0 (static site on GitHub Pages + free Supabase project `code-prodigy` (ref `hjfnvsgvngydhhiimbis`) for accounts, no AI API).

## Accounts & sync
- `js/cloud.js` talks to Supabase Auth + REST directly (no SDK). Table `public.progress(user_id, data jsonb, updated_at)` with row-level security: each user can only read/write their own row. `public.delete_me()` lets a user delete their own account (the app asks for the password first).
- Sync: every save is queued and pushed ~2.5 s later (and on app close). On open/login the cloud copy is pulled; if another device wrote since, the two saves are merged (max XP/gems, union of lessons/badges/hats, newest streak).
- Password reset emails are sent through Gmail SMTP configured in Supabase (Authentication → Emails → SMTP). The recovery email template must contain `{{ .Token }}` (6-digit code, 15-minute expiry).
- Free-tier caveat: Supabase pauses a project after 7 days with no traffic; restore it from the dashboard.

## Develop
No build step. Edit `js/course-*.js` to add lessons, then run `node tools/validate.js && python3 tools/validate.py` to check that every solution passes its own tests.
