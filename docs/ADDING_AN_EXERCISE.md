# Adding an exercise

1. Add a feature folder, e.g. `src/features/memory`. Define its configuration and result types independently of Hand-Eye.
2. Implement its engine/lifecycle, input and rendering with focused tests. Release browser listeners, timers and observers when the session ends.
3. Add an introduction, play screen and result view. Put user-facing copy in the locale catalogue. Use the common layout and advertisement placeholder only outside active play.
4. Register the exercise type in the UI exercise registry. Keep Home and Stage pages driven by the API catalogue.
5. Add an append-only Flyway migration in the backend repository for exercise metadata, mode metadata and its initial versioned configuration. Do not edit migrations already used by a database.
6. Add backend and frontend validators for the new configuration type. Publish a new schema version when compatibility changes; refuse unsupported versions clearly.
7. Test direct URLs, missing configuration, backend errors, empty results and teardown. Results remain in memory unless product requirements are explicitly changed later.

Existing tables can store new exercise types. No new table is necessary merely because a game has different physics or scoring. Its configuration validator and result UI provide the type-specific behavior.
