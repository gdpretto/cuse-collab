# Stack Decision — Next.js + Supabase

Context: CuseCollab needs to turn the static prototype into a working web app that can take event-planning information, use organization and event data, and give useful recommendations.

Decision: I will use Next.js with TypeScript for the website and server logic, and Supabase PostgreSQL for storing the organization and event data.

Why: This lets me keep the app in one main web project while still having a real database and enough flexibility to build the matching system.

Why not the alternative: Plain HTML would be easier at first, but once I need database-backed results and matching logic I would have to add a lot more around it. Using FastAPI would also work, but it would give me another framework and backend to manage that I do not really need for the MVP.

What would change my mind: I would reconsider this setup if Next.js becomes too complicated to finish the MVP on time, if Supabase cannot handle the data I need, or if the real dataset turns out to work better with a different structure.