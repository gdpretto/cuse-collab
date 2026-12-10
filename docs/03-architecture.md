# CuseCollab Technical Architecture

> **Status note (added 2026-12-11, pre-submission):** This is the
> original CP-M3 architecture document, unedited below this note. One
> part of the plan changed before CP-M4 shipped: the MVP keeps the
> organization/event dataset as version-controlled TypeScript files
> instead of a live Supabase database — see
> `docs/decisions/002-no-external-database-before-demo.md` for why. The
> rest of this document — the Next.js interface/server-logic split, the
> rule-based (non-ML) matching approach, and the FR/US mapping — matches
> what was actually built for CP-M4.

## 1. Architecture Overview

CuseCollab will be a web app built with Next.js and TypeScript, with Supabase used to store organization and event data.

The main goal is to keep the system focused on what the MVP actually needs. A Syracuse University student organization e-board member should be able to choose which organization or organizations are planning an event, describe their event idea, enter the goal and audience, and optionally add a timeframe.

After submitting that information, CuseCollab should show:

- possible organizations to collaborate with
- similar campus events
- possible programming areas that seem less common in the available data

The app should also explain why something was recommended. If there is not enough information to give a useful result, it should say that instead of forcing a recommendation.

The MVP will not include accounts, saved sessions, direct messaging, automatic emails, room reservations, budgets, attendance tracking, flyer creation, social media posting, or a live Cuse Activities connection.

The basic flow is:

Browser → Next.js → Supabase → matching logic → results back to the user

---

## 2. Main Parts of the App

### Next.js User Interface

The main part that the user sees will be built in the existing `web/` Next.js project.

The interface will let the user:

- select one or more planning organizations
- enter an event description
- enter the goal of the event
- enter the intended audience
- optionally enter a timeframe
- submit the planning session
- view possible collaborators
- view similar events
- view possible programming gaps
- see explanations for recommendations
- see organization information when available
- see clear messages when there is no good result or information is missing

This mainly supports US-01 through US-07 in the PRD.

Filtering is not being treated as part of the main MVP because it is only a Could Have feature.

---

### Next.js Server Logic

The server side of the Next.js app will handle the logic behind the results.

It will check the user's input, get the needed data from Supabase, compare the event idea with organization and event information, and decide what results should be shown.

The server logic will:

- check that required fields are filled in
- reject fields that are only spaces
- check if the input is too vague to make a useful match
- get organization and event data from Supabase
- remove the user's own organization from collaborator results
- compare organizations to the event idea
- compare past events to the event idea
- prioritize similar events from the most relevant academic year
- compare categories and themes to look for possible programming gaps
- keep track of why something matched
- show a no-match or not-enough-data result when needed

This mainly supports FR-1 through FR-24.

---

### Supabase Database

Supabase will hold the organization and event data that CuseCollab uses.

The MVP will use a controlled dataset, so the app will not search the web or scrape Cuse Activities while someone is using it.

The database will mainly contain two types of information.

### Organizations

Possible fields:

- organization ID
- organization name
- mission or description
- audience
- interests or topics
- organization category

### Events

Possible fields:

- event ID
- event name
- hosting organization
- event description
- topic or category
- intended audience
- date or timeframe
- programming type

There may also be smaller tables for things like audiences or categories if that makes the data easier to organize.

The app will only show organizations and events that actually exist in the dataset.

---

## 3. How Collaborator Matching Will Work

The PRD already explains what should count as a useful match, but CP-M3 is where I have to decide how that will actually work.

For the MVP, I plan to use a rule-based matching system instead of machine learning or an AI recommendation model.

I think this makes more sense because it will be easier to test and easier to explain why something was recommended.

A possible collaborator should have at least one real connection to the proposed event.

That could include:

- similar topics or interests
- similar audiences
- related missions or goals
- similar past programming

Something basic like both groups being student organizations would not be enough by itself.

Organizations that meet the minimum match can then be ranked based on how many useful characteristics they share with the event.

The organization or organizations already planning the event will be removed from the collaborator options.

The app will also keep track of what caused the match so it can explain the recommendation to the user.

---

## 4. Similar Event Matching

Similar events will mainly be compared using:

- topic or purpose
- intended audience
- type of programming

Events should not be considered similar just because they happened around the same time.

There should be at least one real similarity in the topic, audience, or type of event.

If multiple similar events are found, CuseCollab will prioritize events from the academic year that matches the user's timeframe.

For this project, an academic year runs from August 1 through July 31.

If the user gives a preferred timeframe, that will be used as the reference point. If they do not, the current date will be used.

Events from other academic years can still show up, but the more relevant year will be prioritized.

---

## 5. Programming Gaps

Programming-gap results will be based on what appears in the event dataset.

The basic idea is to compare how often different topics, audiences, categories, or types of programming appear.

If one category appears much less often than similar categories, CuseCollab may show that as a possible programming gap.

The app should word this carefully. It should say something like:

"This type of programming appears less represented in the available event data."

It should not say that an event idea is completely unique or that nobody at Syracuse has ever done it before.

If there is not enough data to make a useful comparison, the app should say that instead of guessing.

The exact number of records needed can be adjusted later once I see what the real dataset looks like.

---

## 6. Handling Input That Is Too Vague

The PRD says the app should not generate recommendations from input that is technically filled in but does not really say anything useful.

For the MVP, I plan to use simple rules to check this.

For example:

- making sure the field has enough actual text
- making sure it has more than just one or two vague words
- rejecting things like "event" or "something fun"

If the event description, goal, or audience is too vague, the app will tell the user which part needs more detail before generating results.

The exact rules can be adjusted while building and testing the app.

---

## 7. Request Path

A normal request through CuseCollab would work like this:

1. The user opens CuseCollab in a browser.

2. The user selects the organization or organizations planning the event.

3. The user enters:
   - event description
   - event goal
   - intended audience
   - optional timeframe

4. Next.js checks the information.

5. If something required is missing or too vague, the app tells the user what needs to be fixed.

6. If the input is okay, Next.js gets organization and event data from Supabase.

7. For collaborators, the app:
   - removes the organization already planning the event
   - checks for meaningful overlap
   - ranks the useful matches
   - keeps track of why they matched

8. For similar events, the app:
   - compares topic, audience, and event type
   - prioritizes the right academic year
   - keeps track of why an event was considered similar

9. For programming gaps, the app:
   - compares categories and themes
   - checks whether there is enough data
   - either shows an observation or says there is not enough information

10. The results are sent back to the Next.js interface.

11. The user sees:
   - collaborator results or a no-match message
   - similar events or a no-match message
   - programming-gap observations or an insufficient-data message
   - explanations for the results

---

## 8. Error and No-Match Cases

The app also needs to handle situations where something goes wrong or there is not enough information.

### Missing information

If a required field is missing, the app tells the user exactly what is missing and does not generate results yet.

### Organization not available

If the user's organization is not in the dataset, the app says that it is not currently available instead of guessing another organization.

### No collaborator match

The app says that no strong collaborator match was found in the available data.

### No similar event

The app says that no sufficiently similar events were found in the available data.

### Not enough data for a programming gap

The app says there is not enough information to make a useful comparison.

### Technical problem

If Supabase or the server has an issue, the app should show a simple error message and let the user try again.

---

## 9. What I Am Not Building for the MVP

The following are not part of the current architecture:

- accounts or login
- saved planning sessions
- saved search history
- messaging between organizations
- automatic emails
- automatically contacting collaborators
- room reservations
- event registration
- budget management
- attendance tracking
- flyer generation
- social media posting
- full organization management
- creating or editing organization records
- live Cuse Activities integration
- live web scraping
- filtering as a required MVP feature

These are being left out because they are outside the scope of the MVP.

---

## 10. Technology Choice

### Next.js

The project already has a Next.js and TypeScript app set up in the `web/` folder.

Next.js will handle both the website itself and the server logic.

This keeps me from having to build a completely separate backend for the MVP.

The downside is that Next.js is more complicated than plain HTML. I have to deal with React components, routing, dependencies, and server-side logic.

I still think it is worth using because CuseCollab is moving past a static prototype and now needs real data and dynamic results.

### Supabase

Supabase will be used for the database.

It works well for this project because the data has clear relationships between organizations, events, audiences, and categories.

It also means I do not have to set up and host my own database server.

The downside is that Supabase is another service the project depends on, and it does not build the recommendation system for me. I still have to create the database structure, matching rules, explanations, and data checks.

---

## 11. Why This Architecture Makes Sense for CuseCollab

The MVP really only needs a few main pieces:

Next.js interface → Next.js logic → Supabase data → matching → results

That is enough to support the main CuseCollab flow without adding extra systems that I do not need right now.

It also feels realistic for the amount of time I have to build the capstone.

If something does not work well once I start building, I can change the architecture later and document why I changed it.