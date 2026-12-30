# SkillVerify: fix guide

## Do this first (security)
Your zip contained `server/firebase-service-account.json` (a private key) and `server/.env`.
1. Firebase Console > Project settings > Service accounts (Google Cloud): delete the old key.
2. If you shared the zip or pushed it to GitHub, also change every secret in `.env`.
3. Never commit these files. The app does not need the service-account file at all.

## How to run
    cd server && npm install && npm run dev     (keep your own server/.env; start MongoDB first)
    cd client && npm install && npm run dev     (second terminal)
The backend must now be running to submit assessments or run code.

## What was wrong and what changed
| Problem | Fix |
|---|---|
| Browser sent its own score, so anyone could get a certificate | Server grades the answers and issues the certificate |
| `PUT /api/skills` and `POST /api/certificates` let users mark themselves verified | Routes removed |
| MCQ score counted answered questions, not correct ones | Compared with an answer key |
| Empty submission still scored at least 55 | Minimum removed |
| "Run code" always showed Passed | Runs the two sample tests through Judge0 |
| Certificate IDs were made up in the browser | Server creates them; `GET /api/certificates/:id/verify` checks them |
| "Forgot password?" never appeared (`!register` typo) | `!isRegister` |
| New client could be saved as freelancer (timing bug) | Role stored before sign-in; atomic user creation |
| Default profile could overwrite your saved profile | Save only after loading |
| Next user on the same browser saw the previous user's data | Data cleared when the account changes |
| Certificate history lost on another device | Loaded from `GET /api/history` |
| Reports showed hardcoded 90/95/87 and fixed strengths | Real breakdown; AI analysis only if present |
| Timer did not submit at zero | Auto-submits (tries once; press Submit if it fails) |
| "Question x of 20" with only 4 questions | Shows the real count |
| No logout button on mobile | Restored |
| Printing one certificate printed all | Prints the chosen one |
| Anyone could choose Admin at registration | Option removed from registration |
| Admin email was trusted without verification | Verified email required |
| Suspended users could still use the API | Blocked |
| Profile/admin updates accepted any field | Allowed fields only |
| Bad input crashed with 500 errors; Gemini failure lost the submission | Handled |
| Assessment list exposed answers | Answers hidden |
| Unused `firebase-admin` package | Removed |
| Small UI issues (compare limit, profile form, project form, admin Disable) | Fixed |

## Still not done (features, not quick fixes)
- Client search and most admin pages use sample data from `mockData.js`, not the database.
- Every skill uses the same Python questions and coding task. Add questions per skill.
- Theory and practical are scored by text length only, so certificates are not yet meaningful.
- Coding is checked with two visible tests; a user could hardcode the output.
- File uploads, client settings and the 14-day retake rule are not implemented.
- The dashboard "Continue where you left off" card and "Recommended next" are fixed text.
- `npm audit` still reports 2 critical advisories through `mongoose` 8 (MongoDB OIDC login, which this code does not use). Fixing them means upgrading to mongoose 9, a breaking change.

## Testing done
The frontend builds. 11 API checks passed on a temporary MongoDB, with Google sign-in keys and Judge0 simulated.
The screens were not clicked through in a browser, so please test login, assessment and printing yourself.
