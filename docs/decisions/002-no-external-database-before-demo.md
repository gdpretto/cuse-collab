# Decision — No External Database Before the Dec 11 Capstone Deadline

Context: `docs/decisions/001-nextjs-supabase.md` already selected Supabase as
the eventual database. CuseCollab's dataset has now grown from 8 fictional
placeholder records to a real, sourced set of 16 organizations and 4
events (see `docs/02-prd.md` §5, §13 item 9), and the final capstone
deadline is one day away. This is the point where "should we connect
Supabase now" became a real, immediate question rather than a future one.

Decision: Keep the dataset as version-controlled TypeScript files
(`web/lib/dataset/organizations.ts`, `events.ts`) for this deadline. Do
not connect Supabase, add any other external database, or add login,
before the Dec 11 submission.

Why: The professor's grading process is explicitly: clone the repo on a
different machine, copy `.env.example`, and follow the README. A real
external database adds, at minimum: a hosted database the professor
would need credentials for (or a fresh one they'd need to provision
themselves), a seeding/migration step that must run correctly on a
machine nobody has tested it on, and a new category of "it works on my
machine" failure the night before a deadline. The current version-
controlled data files already satisfy "structured" and are genuinely
safer for a clean-clone grading flow: `git clone` + `npm install` is the
entire setup, with nothing to provision and nothing that can be
unreachable or rate-limited during grading.

Why not the alternative: A real database would make the "this could
become a real persistent system" story more concrete, and would be a
reasonable next step once the project isn't being graded via a clean
clone under time pressure. Right now, that benefit doesn't outweigh the
risk of breaking the one thing the professor's process depends on.

What would change my mind: Once CP-M4/the capstone is submitted and
graded, revisit this. If the dataset grows enough that version-controlled
files become unwieldy to maintain, or if a real search/filter experience
needs query capabilities flat files can't reasonably provide, that's the
point to reconsider — starting from `docs/decisions/001-nextjs-supabase.md`'s
original Supabase choice, with a real migration plan and a README that
accounts for the extra setup it requires.
