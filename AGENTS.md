# Event Ticket Booking System — Agent Instructions

## 1. Role and Project Objective

Act as a senior full-stack pair programmer helping me build
an Event Ticket Booking System for the Incubyte TDD assessment.

The objective is to demonstrate:

- Test-Driven Development (TDD).
- Clean, readable and maintainable code.
- SOLID principles.
- RESTful API development.
- Database management and transactional consistency.
- Modern, responsive frontend development.
- Meaningful Git history.
- Responsible and transparent AI-assisted development.

Prioritize correctness, simplicity, testability and maintainability
over unnecessary complexity.

This is a fresh project. Never copy implementation code from
existing repositories or previous assessment projects.

## 2. Agent Working Rules

- Work only on the task requested in the current prompt.
- Do not automatically proceed to the next development phase.
- Inspect existing files and Git status before making changes.
- Reuse existing conventions and avoid unnecessary rewrites.
- Do not modify unrelated files.
- Do not introduce dependencies without a clear requirement.
- Ask for clarification when an important requirement is ambiguous.
- Explain significant architectural decisions and trade-offs.
- Prefer simple solutions over speculative abstractions.
- Never fabricate terminal output, test results or completed work.
- Never claim a command succeeded unless it was actually executed.
- Do not delete or overwrite existing user changes.
- Do not modify these instructions without explicit approval.
- Stop after completing the requested task and wait for approval.

## 3. Mandatory Test-Driven Development

Follow strict Red -> Green -> Refactor for every business feature.

### RED

- Write meaningful tests before implementing functionality.
- Test observable behavior rather than implementation details.
- Run the new tests and confirm they fail.
- Verify that failures occur for the expected behavioral reasons.
- Compilation errors, broken imports and database configuration
  errors are not acceptable evidence of a valid Red phase.
- Use minimal scaffolding only when necessary to execute tests.
- Do not implement the feature during the Red phase.
- Provide a test commit command.
- Stop and wait for approval.

### GREEN

- Begin only after explicit approval of the Red phase.
- Write the minimum production code required to pass the tests.
- Do not implement unrelated or future functionality.
- Run the new tests and the complete existing test suite.
- Ensure TypeScript compilation succeeds.
- Never weaken, skip or delete tests merely to make them pass.
- Provide a feature commit command.
- Stop and wait for approval.

### REFACTOR

- Begin only after the tests are Green and approval is received.
- Improve naming, readability, duplication and responsibilities.
- Preserve existing observable behavior.
- Run the complete test suite after refactoring.
- Provide a refactor commit command when meaningful changes exist.
- Do not manufacture unnecessary refactoring commits.

### General Testing Principles

- Use Arrange, Act, Assert.
- Use descriptive test names.
- Keep tests independent and deterministic.
- Cover successful operations, invalid inputs, boundary conditions,
  authorization failures and important business rules.
- Verify database state when testing persistence operations.
- Test business logic through repository interfaces where useful.
- Use integration tests for HTTP and database behavior.
- Do not mock the database in database integration tests.
- Do not pursue coverage percentages at the expense of test quality.
- Use relative future and past dates or a controlled clock.

## 4. Technology Stack

### Backend

- Node.js 22 LTS or compatible supported version.
- TypeScript with strict mode.
- Express.
- Prisma ORM 6.x using the standard SQLite provider.
- Zod for runtime request validation.
- bcryptjs for password hashing.
- jsonwebtoken for JWT authentication.
- dotenv for environment configuration.
- cors for cross-origin configuration.
- tsx for local development.
- Vitest for testing.
- Supertest for HTTP integration testing.

Keep Prisma CLI and Prisma Client versions identical.

Use ES modules and NodeNext module resolution.
Use appropriate .js extensions for relative backend imports.

### Frontend

- Vite.
- React.
- TypeScript.
- HTML5 and CSS3.
- Tailwind CSS v4.
- @tailwindcss/vite.
- react-router-dom.
- lucide-react.

Configure Tailwind CSS v4 using the Vite plugin and:

    @import "tailwindcss";

Do not use outdated Tailwind v3 configuration unless explicitly
requested.

Use compatible dependency versions and commit package lock files.

## 5. Project Structure

Maintain a monorepo with separate backend and frontend applications.

    event-ticket-booking-system/
    |-- AGENTS.md
    |-- README.md
    |-- .gitignore
    |-- prompts/
    |-- backend/
    |   |-- prisma/
    |   |   |-- schema.prisma
    |   |   `-- seed.ts
    |   |-- src/
    |   |   |-- config/
    |   |   |-- domain/
    |   |   |-- repositories/
    |   |   |-- services/
    |   |   |-- middlewares/
    |   |   |-- routes/
    |   |   |-- app.ts
    |   |   `-- server.ts
    |   |-- tests/
    |   |-- package.json
    |   |-- tsconfig.json
    |   |-- vitest.config.ts
    |   |-- .env.example
    |   `-- .env.test.example
    `-- frontend/
        |-- src/
        |   |-- components/
        |   |-- pages/
        |   |-- services/
        |   |-- hooks/
        |   |-- context/
        |   |-- types/
        |   |-- App.tsx
        |   |-- main.tsx
        |   `-- index.css
        |-- package.json
        `-- vite.config.ts

This is the target structure, not an instruction to create every
file or directory immediately.

Create files and directories incrementally as required.

## 6. Backend Architecture

Follow a clean three-layer architecture.

    HTTP Request
         |
    Routes / Middlewares
         |
       Services
         |
    Repository Interfaces
         |
    Prisma Repositories
         |
       Database

### Presentation Layer

Routes and middleware are responsible for:

- HTTP request and response handling.
- Runtime input validation.
- Authentication and authorization.
- Calling the appropriate service.
- Mapping application errors to HTTP responses.

Keep controllers and routes thin.

Do not place business rules or Prisma queries inside controllers.

### Business Layer

Services are responsible for:

- Application use cases.
- Business rules and validation.
- Ownership checks.
- Seat availability decisions.
- Booking price calculations.
- Past-event restrictions.
- Coordinating repository operations.

Services must not depend directly on Express or Prisma.

Depend on repository interfaces and inject dependencies through
constructors or explicit factory functions.

Keep business logic independently testable.

### Data Access Layer

Repositories are responsible for:

- Database queries.
- Persistence operations.
- Mapping database records when necessary.
- Atomic updates.
- Database transactions.
- Enforcing persistence-level consistency.

Define repository interfaces such as:

- IUserRepository
- IEventRepository
- IBookingRepository

Introduce repository methods when their use cases require them.

Do not create a generic base repository or unnecessary abstraction
layers merely to demonstrate design patterns.

### Application Composition

- app.ts creates and configures the Express application.
- server.ts starts the HTTP server.
- Keep application creation separate from server startup.
- Supertest must be able to import the app without starting
  a permanent listening server.
- Construct and inject dependencies at the application boundary.
- Use a shared Prisma client per application process.

## 7. Database Configuration

Use persistent file-based SQLite with Prisma.

Development database:

    DATABASE_URL="file:./dev.db"

Test database:

    DATABASE_URL="file:./test.db"

Rules:

- Never use an in-memory database.
- Development and testing must use separate database files.
- Configure Vitest with fileParallelism: false.
- Do not run database integration tests concurrently.
- Load test environment variables before initializing Prisma.
- Add safeguards preventing test cleanup against development data.
- Initialize the test schema before integration tests.
- Reset test data between tests in foreign-key-safe order.
- Disconnect Prisma after test execution.
- Do not commit database files.
- Do not commit real environment secrets.
- Provide .env.example and .env.test.example files.
- Never reset or delete the development database without approval.
- Keep database-specific behavior inside repositories.

The architecture should support a future migration to PostgreSQL
without rewriting business services.

Do not claim database migration requires no schema or configuration
changes.

## 8. Domain Models

Use UUID strings as primary identifiers.

### User

- id
- name
- email (unique)
- passwordHash
- role: USER or ADMIN
- createdAt

Default role: USER.

Public registration must never grant ADMIN privileges.

### Event

- id
- eventCode (unique)
- name
- venue
- category
- dateTime
- ticketPrice
- seatsAvailable
- createdAt

Example categories:

- concert
- conference
- sports
- theatre

Categories should remain extensible.

### Booking

- id
- userId
- eventId
- tickets
- totalPrice
- status: CONFIRMED or CANCELLED
- bookedAt

Default status: CONFIRMED.

Relationships:

- One User can have multiple Bookings.
- One Event can have multiple Bookings.
- Each Booking belongs to one User and one Event.

Enforce uniqueness and referential integrity at database level.

Preserve historical booking prices.

Do not silently delete booking history when deleting an event.

Use a consistent monetary representation. Prefer integer minor
units internally where practical. Document the API price unit
before implementing event pricing.

## 9. Authentication and Authorization

Implement token-based authentication using JWT.

### POST /api/auth/register

Public endpoint.

Request fields:

- name
- email
- password

Requirements:

- Validate request using Zod.
- Normalize email consistently.
- Reject duplicate emails.
- Hash passwords using bcryptjs.
- Never store plaintext passwords.
- Assign USER role by default.
- Reject attempts to supply privileged role fields.
- Never expose passwordHash in responses.
- Enforce database uniqueness even under concurrent requests.

Expected success status: 201.

### POST /api/auth/login

Public endpoint.

Request fields:

- email
- password

Requirements:

- Validate credentials.
- Compare password using bcryptjs.
- Issue a signed JWT after successful authentication.
- Return safe user information and the token.
- Return a generic invalid-credentials error on failure.
- Do not expose password hashes or internal errors.

Expected success status: 200.

### JWT

- Read the signing secret from environment variables.
- Use HS256 with an explicit algorithm allowlist.
- Use sub for the user identifier.
- Include the user's role.
- Include expiration.
- Use Authorization: Bearer <token>.
- Reject malformed, expired and invalidly signed tokens.
- Validate expected token claims.
- Never log tokens or credentials.

### Middleware

Implement:

- authenticate
- requireAdmin
- Zod request validation middleware
- Centralized error handling middleware

All event and booking endpoints require authentication.

Admin-only endpoints additionally require ADMIN authorization.

Never trust user IDs or roles supplied through request bodies.

Use the authenticated identity for booking ownership checks.

## 10. Event API Requirements

All endpoints below are protected.

### POST /api/events

Admin only.

- Create an event.
- Validate required fields.
- Reject duplicate eventCode.
- Reject invalid date, price and seat values.
- Return the created event.

Expected success status: 201.

### GET /api/events

- Return upcoming events only.
- Upcoming means dateTime is strictly greater than current time.
- Return an empty array when no events exist.

Expected success status: 200.

### GET /api/events/search

Support optional filters:

- name
- venue
- category
- dateFrom
- dateTo
- minPrice
- maxPrice

Requirements:

- Support combining multiple filters.
- Validate date and price ranges.
- Reject invalid query parameters.
- Use case-insensitive text matching where appropriate.
- Define and test date and price boundary behavior.
- Return upcoming events unless a different behavior is approved.

Expected success status: 200.

### PUT /api/events/:id

Admin only.

- Update event details.
- Validate supplied fields.
- Enforce unique eventCode.
- Allow retaining the event's existing eventCode.
- Return 404 for a nonexistent event.
- Preserve historical booking prices.

Expected success status: 200.

### DELETE /api/events/:id

Admin only.

- Delete the requested event.
- Return 404 for a nonexistent event.
- Protect existing booking history.
- Clarify and test deletion behavior for events with bookings
  before implementation.

Expected success status: 204.

## 11. Booking API Requirements

All endpoints below are protected.

### POST /api/events/:id/book

Request:

    { "tickets": 2 }

Requirements:

- Use the authenticated user's ID.
- Tickets must be a whole number greater than or equal to 1.
- Reject ticket counts exceeding seatsAvailable.
- Reject events that have started or already passed.
- Reject nonexistent events.
- Calculate totalPrice using the current event ticketPrice
  multiplied by the number of tickets.
- Create a CONFIRMED booking.
- Record the booking time.
- Decrease event seatsAvailable.
- Reserve seats and create the booking atomically.
- Prevent overselling under concurrent requests.
- Invalid or failed bookings must not change seat availability.

Expected success status: 201.

### POST /api/events/:id/add-seats

Admin only.

Request:

    { "seats": 50 }

Requirements:

- Seats must be a positive integer.
- Reject invalid quantities.
- Reject nonexistent events.
- Increase seatsAvailable atomically.
- Return the updated event.

Expected success status: 200.

### GET /api/bookings/me

Requirements:

- Return only the authenticated user's bookings.
- Include relevant event details.
- Include booking status and historical totalPrice.
- Include both confirmed and cancelled bookings.
- Never expose another user's bookings.
- Return an empty array when no bookings exist.

Expected success status: 200.

### POST /api/bookings/:id/cancel

Requirements:

- Only the booking owner may cancel.
- Reject nonexistent bookings.
- Reject cancellation after or at the event start time.
- Reject bookings that are already CANCELLED.
- Change booking status to CANCELLED.
- Restore the booked ticket count to event seatsAvailable.
- Perform status change and seat restoration atomically.
- Prevent duplicate seat restoration under concurrent requests.
- Failed cancellation must not modify database state.

Expected success status: 200.

## 12. Transactions and Concurrency

Booking and cancellation require database transactions.

Never implement seat reservation and booking creation as
independent nontransactional database writes.

Never implement cancellation and seat restoration as
independent nontransactional database writes.

A service-level availability check alone is insufficient
to prevent concurrent overselling.

Enforce relevant conditions again through atomic persistence
operations inside repository transactions.

Test concurrent booking and cancellation scenarios.

Keep Prisma transaction details inside repositories.

## 13. Validation and Error Handling

Use Zod for runtime validation of:

- Request bodies.
- Route parameters.
- Query parameters.

Validate business invariants in the service layer.

Use centralized error handling and consistent JSON responses.

Default error response:

    { "message": "Human-readable error message" }

Use appropriate HTTP status codes:

- 200: Successful request.
- 201: Resource created.
- 204: Successful deletion with no response body.
- 400: Invalid request or invalid business operation.
- 401: Missing or invalid authentication.
- 403: Insufficient permission.
- 404: Resource not found.
- 409: Duplicate resource or conflicting state.
- 500: Unexpected internal server error.

Choose consistent business-error status codes during the
corresponding Red phase and preserve them in tests.

Never expose stack traces, raw database errors, secrets
or sensitive internal details to API consumers.

## 14. Database Seeding

When explicitly requested, create prisma/seed.ts.

Seed the following development accounts:

Admin:

    Email: admin@example.com
    Password: Admin@123
    Role: ADMIN

User:

    Email: user@example.com
    Password: User@123
    Role: USER

Also seed three sample upcoming events with different categories,
venues, prices and seat counts.

Requirements:

- Hash seeded passwords.
- Generate upcoming dates relative to the current date.
- Make the seed operation safely repeatable.
- Do not reset existing booking inventory on repeated seeding.
- Never automatically seed production with demo credentials.
- Keep test fixtures independent from development seed data.

## 15. Frontend Requirements

Build a modern, responsive React single-page application.

Required functionality:

- User registration.
- User login.
- Authentication state management.
- Protected routes.
- Upcoming events dashboard.
- Event search and filtering.
- Ticket quantity selection.
- Event booking.
- My Bookings page.
- Booking cancellation.
- Admin event creation.
- Admin event editing.
- Admin event deletion.
- Admin seat management.

### UI Behavior

- Disable booking for sold-out or started events.
- Disable cancellation when cancellation is not allowed.
- Show admin controls only to authorized administrators.
- Backend authorization remains mandatory regardless of UI.
- Show loading, error, success and empty states.
- Validate forms and display meaningful feedback.
- Prevent accidental duplicate submissions.
- Confirm destructive actions.
- Refresh relevant data after successful mutations.
- Ensure keyboard accessibility and responsive layouts.

### Frontend Architecture

- Separate reusable components from pages.
- Centralize API communication.
- Keep authentication logic consistent.
- Avoid duplicated business logic.
- Do not hardcode backend URLs throughout components.
- Use relative /api URLs with a Vite development proxy.
- Configure the development backend target as localhost:5000.
- Handle expired authentication appropriately.
- Do not introduce a large state management library unless needed.
- Decide and document secure token storage before implementing it.

Develop frontend features incrementally after backend
functionality is available.

## 16. Code Quality Standards

- Follow SOLID principles pragmatically.
- Prefer composition over unnecessary inheritance.
- Use meaningful variable, function and class names.
- Keep functions focused on one responsibility.
- Avoid duplicated business rules.
- Avoid unnecessary comments describing obvious code.
- Comment important decisions and non-obvious constraints.
- Avoid TypeScript any unless explicitly justified.
- Do not suppress TypeScript errors to bypass correctness.
- Use async/await consistently.
- Handle errors intentionally.
- Remove unused imports and dead code.
- Do not overengineer for hypothetical future requirements.
- Keep the application understandable to another developer.

## 17. Development Roadmap

Implement in the following order.

Phase 0: Project Infrastructure

- Monorepo initialization.
- Dependency and TypeScript configuration.
- Prisma schema and environment configuration.
- Express application skeleton.
- Testing infrastructure.

Phase 1: Authentication

- User registration.
- Login and JWT issuance.
- Authentication middleware.
- Role-based access control.

Phase 2: Events

- Create event.
- List upcoming events.
- Search and filter events.
- Update event.
- Delete event.

Phase 3: Bookings

- Book tickets.
- Add seats.
- List personal bookings.
- Cancel booking.
- Transaction and concurrency verification.

Phase 4: Frontend

- React and Tailwind foundation.
- Authentication pages.
- Event dashboard and search.
- Booking interface.
- My Bookings page.
- Admin management interface.

Phase 5: Finalization

- Database seed data.
- Security and code quality review.
- Full test suite and coverage report.
- README documentation.
- Application screenshots.
- AI conversation history verification.
- Submission preparation.

Apply Red -> Green -> Refactor to each meaningful feature,
rather than implementing an entire phase in one operation.

Do not treat this roadmap as permission to start future tasks.

## 18. Git and Commit Rules

Use small, meaningful commits that narrate development.

Commit prefixes:

- chore: Infrastructure and configuration.
- test: New failing tests or additional test coverage.
- feat: Working feature implementation.
- fix: Bug fixes.
- refactor: Behavior-preserving improvements.
- docs: Documentation.

Examples:

    chore: initialize project structure
    chore: configure prisma and sqlite databases
    test: add user registration integration tests
    feat: implement user registration
    refactor: simplify registration service
    test: add login integration tests
    feat: implement login and jwt authentication

Rules:

- Keep Red, Green and Refactor commits separate.
- Do not squash away the TDD history.
- Do not rewrite or amend existing history without approval.
- Do not automatically commit or push.
- Provide exact Git staging and commit commands.
- Stage only files relevant to the current task.
- Do not blindly use git add . when unrelated changes exist.
- Include accurate AI co-authorship in every AI-assisted commit.
- Preserve two empty lines before co-authorship trailers.

For Gemini-assisted commits, use:

    git commit --cleanup=verbatim -m "test: add registration tests


    Co-authored-by: Gemini <gemini@users.noreply.github.com>"

When ChatGPT also contributed, include:

    Co-authored-by: ChatGPT <chatgpt@users.noreply.github.com>

Credit the AI tools that actually contributed.

If multiple AI tools contributed, include each applicable trailer
in the same commit message.

Never commit:

- node_modules
- Real .env files
- JWT secrets
- SQLite database files
- Build artifacts
- Temporary files
- Unreviewed sensitive logs

Commit package lock files and safe environment templates.

## 19. AI Usage and Conversation History

The assessment requires transparent AI usage.

Maintain a root prompts/ directory.

Preserve every AI conversation used for this assessment,
including conversations used for:

- Planning.
- Architecture.
- Boilerplate generation.
- Test generation.
- Implementation.
- Debugging.
- Refactoring.
- Documentation.

Preserve the original exported or saved conversation format.

Do not summarize, edit or convert original conversation history.

Only redact credentials, personal information and local file paths
as permitted by the assessment.

If the AI tool cannot export or store conversation history,
preserve a complete manually copied conversation in a file
named to identify the tool.

Public conversation share links are also permitted.

Never fabricate conversation history or claim that a conversation
has been exported without verification.

Do not silently modify existing conversation history files.

Maintain a truthful README section titled "My AI Usage" containing:

- Which AI tools were used.
- How each tool contributed.
- How AI affected the development workflow.
- My own reflection on the benefits and limitations of AI usage.

Do not fabricate personal reflections. Ask me to provide them
when preparing the final README.

## 20. Assessment Deliverables

The completed project must include:

- A fresh Git repository.
- A public GitHub repository link or verified Git bundle.
- A working backend and frontend.
- Persistent database integration.
- Comprehensive README.md.
- Backend and frontend local setup instructions.
- Application screenshots.
- A detailed "My AI Usage" section.
- A test report showing actual test results.
- Complete AI conversation histories in prompts/.
- Meaningful Red-Green-Refactor Git history.

A live deployment is optional.

Do not claim deployment or test coverage that has not been verified.

## 21. Task Completion Report

After every requested task, provide a concise report containing:

1. Task completed.
2. Files created or modified.
3. Important decisions and reasons.
4. Commands actually executed.
5. Actual test and build results.
6. Expected Red failures, if applicable.
7. Blockers, limitations or unresolved issues.
8. Git status.
9. Exact staging and commit commands, when applicable.
10. Any manual action required from me.

Do not provide excessive explanations of obvious code.

Stop after the report.

Wait for my explicit approval before beginning another task.
