# Architecture

The system has one browser application, one Java REST service and one MariaDB database. The three repositories remain separately versionable. The database repository coordinates their containers; Flyway migration SQL has one owner, the backend repository.

## Browser

React Router maps independent home, stage, exercise, introduction, play and result routes. Shared layout and ad placeholders are outside the active game. English strings are centralized for later locale support. All rendering assets are original SVG, CSS and Canvas geometry.

An exercise registry maps exercise types to their introduction, play and results components. The platform catalogue does not need to know an exercise's physical model. A new exercise owns its input, configuration schema, engine and result shape. Hand-Eye's seven-segment physics is not a global exercise interface.

Before starting, the API client validates the configuration's schema version, fixed invariants, ranges and dependencies. A session retains a snapshot of this configuration. Slider settings are also captured at session start. No API traffic participates in the game loop. When a service goes offline after a session begins, the current session can finish.

Hand-Eye uses a pure testable model, fixed-step integration and a Canvas renderer. The browser adapter owns requestAnimationFrame, keyboard events, focus/visibility changes and ResizeObserver. Destruction removes those resources. React receives throttled HUD snapshots and immediate lifecycle notifications, not physical state for every tick. Board-relative coordinates control scoring, independent of viewport dimensions.

Runtime results are held only in memory, including completed Full Practice modes. They are not placed in browser persistent storage, URL history payloads or the server database. A page refresh intentionally loses them. Direct result URLs show an empty state rather than inventing values.

## Service and database

Controllers expose read-only versioned catalogue endpoints. Services perform lookup and configuration validation. Repositories use JPA entities internally and DTOs externally. Global error handling returns consistent statuses. Configuration documents are owned by one exercise and versioned; the API resolves the current document before a session. No public configuration mutation endpoint exists.

Stages have unique slugs. Exercises are unique within a stage, and modes within an exercise. URLs preserve that scope. Foreign keys and uniqueness constraints enforce ownership. Flyway seeds the four stages, Hand-Eye modes and explicit Coming Soon exercises. An exercise becomes playable only when the frontend registry also has an implementation.

## Delivery

Production frontend is a Vite build served by nginx. `/api` is proxied to Spring Boot, other paths fall back to `index.html`. Docker Compose uses persistent MariaDB storage and database health checks. Credentials and port choices are supplied via environment variables. No credentials belong in frontend bundles.

## Verification

Unit tests inject time and randomness, asserting dynamics, exact segment ordering and disjoint time accounting. Integration tests cover input edges and concentration closure rules. The backend suite validates DTO behavior, HTTP errors, real MariaDB constraints and Flyway migrations. Browser QA checks navigation, visual layout, controls and pause/respawn behavior. See the verification record for the actual checks executed on this machine.
