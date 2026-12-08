# Ubiquitous Language: Solo Travel Companion (STC)

The shared vocabulary for the STC team. Use these terms, and only these terms, in conversation, documentation, code (models, routes, components), tests and UI copy. If a term is missing or wrong, change this file first.

## People and accounts

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **User** | A registered person on the platform with a profile and login. Role is `USER` or `ADMIN`. | member, account holder | `backend/prisma/schema.prisma` model `User` |
| **Admin** | A User with role `ADMIN`; can deactivate Users and moderate Travel Plans. | moderator, superuser | `backend/src/domain/enums.js` `Role`; `backend/src/domain/admin.js` |
| **Profile** | A User's public identity: name, photo, bio, interests, travel style and stats. Email is private. | page, bio page | `backend/src/services/user.service.js`; `frontend/src/pages/Profile.jsx` |
| **Interests** | Tags a User or Travel Plan is associated with (e.g. trekking, food). | hobbies, tags | `backend/src/domain/interests.js` `INTERESTS` |
| **Travel Style** | A User's preferred way of travelling (e.g. budget, luxury, adventure); used in matching. | travel type | `backend/prisma/schema.prisma` `User.travelStyle` |
| **Session** | A logged-in state held by a JWT in an httpOnly cookie. | token login | `backend/src/services/auth.service.js`; `backend/src/middleware/csrf.js` |

## Trips

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Travel Plan** | A trip published by a Host: destination, dates, cover photo, Itinerary, optional companion limit. | trip, journey, post, listing | `backend/prisma/schema.prisma` model `TravelPlan` |
| **Host** | The User who created a Travel Plan. | owner, creator, organizer | `backend/src/domain/plan.js` `assertHost` |
| **Itinerary** | The ordered day-by-day schedule inside a Travel Plan. | schedule, route, agenda | `backend/src/validation/itinerary.schema.js` |
| **Itinerary Day** | One day of an Itinerary: a title and a list of activities. | step, stop | `backend/src/validation/itinerary.schema.js` |
| **Cover Photo** | The main image of a Travel Plan, stored in Cloudinary. | banner, thumbnail | `backend/prisma/schema.prisma` `TravelPlan.coverUrl` |
| **Max Companions** | The optional limit on accepted Companions for a Travel Plan. | capacity, seats | `backend/src/domain/plan.js`; `TravelPlan.maxCompanions` |
| **Spots Left** | Max Companions minus accepted Companions; shown as "2/3 joined". | vacancies | `backend/src/domain/plan.js` `statusFor` |
| **Plan Status** | `OPEN` (accepting requests), `FULL` (limit reached), `CLOSED` (trip started or closed by Host). | active/inactive | `backend/src/domain/enums.js` `PlanStatus` |
| **Auto-Close** | The scheduled job that sets a Travel Plan to `CLOSED` once its start date has passed. | expire | `backend/src/jobs/closePlans.js` `closeStartedPlans` |

## Joining a trip

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Join Request** | A User's request to join someone else's Travel Plan. States: `PENDING`, `ACCEPTED`, `REJECTED`, `CANCELLED`. | application, invite | `backend/src/domain/request.js`; model `JoinRequest` |
| **Accept / Reject** | The Host's decision on a pending Join Request. | approve/deny | `backend/src/services/request.service.js` |
| **Cancel** | The requester withdraws their own pending Join Request. | withdraw | `backend/src/services/request.service.js` |
| **Companion** | A User whose Join Request on a Travel Plan was accepted. | member, participant, joiner | `backend/prisma/schema.prisma` model `Companion` |
| **Leave Trip** | A Companion removes themselves from a Travel Plan. | quit, exit | `backend/src/services/request.service.js` |
| **Remove Companion** | The Host removes a Companion from their Travel Plan. | kick, ban | `backend/src/services/request.service.js` |
| **Trips Hosted / Trips Joined** | Profile stats: Travel Plans the User hosts / is a Companion on. | created, attended | `backend/src/services/plan.service.js` `forUser` |

## Social

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Friend** | A mutual connection between two Users, from an accepted Friend Request or from becoming Companions. | contact, buddy | `backend/src/domain/friendship.js` |
| **Friend Request** | A pending request from one User to another to become Friends. | follow, invite | `backend/src/services/friend.service.js` |
| **Friendship** | The stored mutual connection between two Users (model `Friendship`); states `PENDING` and `ACCEPTED`. | connection, link | `backend/prisma/schema.prisma` model `Friendship` |
| **Unfriend** | Ending a Friendship. | remove contact | `backend/src/services/friend.service.js` |
| **Block / Unblock** | One User prevents another from contacting or befriending them, and reverses it. | mute, ban | `backend/src/domain/block.js`; model `Block` |
| **Private Chat** | Real-time one-to-one messaging between Friends. | DM, inbox | `backend/src/domain/chat.js`; `backend/src/sockets/index.js` |
| **Message** | A single chat entry in a Private Chat. | text, note | `backend/prisma/schema.prisma` model `Message` |
| **Unread Badge** | The count of unread Messages shown on a chat. | notification dot | `frontend/src/context/NotificationContext.jsx` |

## Discovery

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Explore Feed** | The paginated, filterable, searchable list of Travel Plans. | home feed, marketplace | `frontend/src/pages/Explore.jsx`; `backend/src/repositories/plan.repository.js` `search` |
| **Filter** | Narrowing the Explore Feed by interest, date range, open-only or hide-ended. | facet | `backend/src/validation/plan.schemas.js` |

## AI layer

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Itinerary Generator** | AI feature that turns destination, dates, budget and interests into a structured Itinerary that pre-fills the Create Plan form. | trip bot | `backend/src/ai/itinerary/generate.js` |
| **Generated Itinerary** | The JSON day-by-day output of the Itinerary Generator; a draft the User edits before saving. | AI plan | `backend/src/ai/itinerary/parse.js` |
| **Embedding** | A vector representing a Travel Plan or User Profile, stored in Postgres with pgvector. | fingerprint | `backend/src/ai/matching/embeddingText.js` |
| **Companion Matching** | Ranking Travel Plans and Users by Embedding similarity. | recommendation engine | `backend/src/ai/matching/rank.js` |
| **Recommended for You** | The strip of Travel Plans on the Explore page ranked by Companion Matching for the current User. | suggested | `backend/src/services/ai.service.js` |
| **Best Match** | A traveler ranked as a good fit for a given Travel Plan. | top user | `backend/src/ai/matching/rank.js` `rankUsersForPlan` |
| **Match Reason** | The short "why this match" line shown with a Best Match. | explanation | `backend/src/ai/matching/score.js` `matchReason` |
| **Travel Assistant** | The chatbot agent that answers questions using tools against real platform data. | AI chat, bot | `backend/src/ai/assistant/assistant.js` |
| **Assistant Tool** | A read-only function the Travel Assistant can call: search plans, or get one plan's summary. | plugin, action | `backend/src/ai/assistant/tools.js` |

## Admin

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Admin Panel** | The role-restricted area for platform stats, user management and moderation. | dashboard, backoffice | `frontend/src/pages/admin/AdminDashboard.jsx` |
| **Platform Stats** | Aggregate counts shown to Admins (users, plans, requests, etc.). | analytics | `backend/src/services/admin.service.js` |
| **Account Deactivation** | An Admin disabling a User's ability to log in without deleting their data. | ban, suspend | `backend/src/services/admin.service.js` |
| **Moderation** | Admin review and removal of Travel Plans. | censorship | `backend/src/services/admin.service.js` `removePlan`, `setHidden` |

## Hidden plans (new)

| Term | Definition | Aliases to avoid | Named in code at |
|---|---|---|---|
| **Hide / Restore** | An Admin takes a Travel Plan off the site for everyone, Host included, and can bring it back. Reversible. | disable, suspend | `backend/src/services/admin.service.js` `setHidden`; `TravelPlan.hidden` |
| **Delete Permanently** | An Admin erases a Travel Plan with its Companions and Join Requests. Cannot be undone. | remove, delete (alone) | `backend/src/services/admin.service.js` `removePlan` |

## Flagged ambiguities

| Word(s) | The problem | Which term wins |
|---|---|---|
| member / participant / Companion | Three words for a person on a trip. | **Companion**. The Host is never a Companion. |
| Friend vs Friendship | A person and the stored link between two people. | **Friend** is the User, **Friendship** is the record. |
| Delete vs Hide | Removing a plan could mean reversible or permanent. | **Hide** is reversible, **Delete Permanently** is not. "Delete" alone is the Host's own action on their plan. |
| Interests vs tags | Same concept, two words. Interests are a fixed list a User picks from. | **Interests** in code and docs, "tags" only in UI wording. |
| Closed vs Full | A plan with no room is not a plan that stopped accepting. | **FULL** = limit reached (can reopen). **CLOSED** = started or closed by the Host. |
| Chat vs Private Chat | UI says "Chat". | **Private Chat** in docs and code, "Chat" is the UI label. |

## Key rules (invariants)

- A Travel Plan has exactly one Host; the Host is never a Companion of their own plan.
- A User has at most one Join Request per Travel Plan.
- Accepted Companions never exceed Max Companions; reaching it sets the plan to `FULL`.
- A Travel Plan becomes `CLOSED` once its start date has passed.
- Accepting a Join Request makes the Companion and the Host Friends.
- A Friendship exists once per pair of Users.
- Private Chat is only allowed between Friends who have not blocked each other.
- A User's email is visible only to that User and Admins; API responses never include password hashes.
