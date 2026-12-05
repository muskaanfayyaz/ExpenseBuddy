# ExpenseBuddy — Security and Operations Notes

## Authentication and passwords

- Sign-in, registration, and password recovery are handled by Supabase Auth using email/password and the Supabase JavaScript client; new accounts require email confirmation.
- Passwords are submitted directly to Supabase Auth and are not stored or logged by the application. Token issuance and refresh are responsibilities of Supabase Auth. Do not store credentials in ExpenseBuddy records.
- Every data API route verifies the bearer token with Supabase Auth and derives record ownership from the verified user ID.

## Student data isolation

- The Express API uses the verified Supabase user ID for every query; the client cannot supply an owner ID.
- The `expense_records` table is keyed by user, record kind, and record ID. The service-role key is only used on the server, and all queries include the authenticated user ID.
- Row-level security is enabled, and direct `anon`/`authenticated` table access is revoked. The API is the only supported data access path.
- Transaction categories are checked server-side against the built-in set and the authenticated student's custom categories.
- Financial amounts, calendar dates, month values, required text fields, and category attributes are validated on the backend.

## Performance and record limits

- Bootstrap reads the student's record collections concurrently and reads the single profile by known key rather than scanning the profile table.
- Dashboard aggregations and category/chart series are memoized in the React client.
- Writes are guarded against concurrent duplicate clicks in the UI.
- The current bootstrap implementation reads at most 500 records per collection. If a collection has another page, the application displays a warning; totals and reports must not be treated as complete until pagination is implemented or the account is reviewed. Budget alert evaluation also refuses to mark thresholds when more than 500 transactions exist.
- A sub-three-second page-load target has not been benchmarked under representative production load. Measure real authenticated cold and warm loads before claiming that SLA.

## Backup and restoration

- ExpenseBuddy uses Supabase Postgres, not browser local storage or in-memory state.
- No automated database backup schedule, retention policy, point-in-time recovery, or restore operation is configured by this application. Configure and verify backups with the Supabase project owner before storing important financial records.
- CSV exports are reporting exports, not complete restorable backups: they do not include all categories, budgets, profile fields, and savings goals. Exported CSV files should be stored securely, but they are not a substitute for a database snapshot.
- For a suspected data-loss incident, stop making further writes, record the project ID and approximate incident time, and consult the configured Supabase backup/restore options. If no restore point is available, rebuild transaction records from retained CSV reports and manually recreate budgets, categories, profile details, and savings goals. Validate monthly totals after recovery.
- Before production use with important financial records, obtain confirmation from the platform operator about database backup frequency, retention, encryption, and recovery-time objectives.

## Verification status for this release

- Deployment status: requires Supabase project configuration and deployment of the updated frontend and API.
- Review frontend, backend, and network errors after deployment; a clean smoke check is not proof that every functional test passed.
- Responsive source changes include local table scrolling, narrow-screen layout adjustments, keyboard focus indicators, and reduced-motion support. Automated visual snapshots are not a full device/browser compatibility certification.
- `tests/tests.json` contains seven end-to-end test specifications spanning authentication, all finance modules, exports, authorization, responsive behavior, record limits and operational recovery. These are test plans; do not report them as executed unless the test runner returns individual results.
- Chrome, Firefox, and Edge were not each manually exercised. The 3-second load target was not measured. Cross-user IDOR tests require two real test accounts to execute.
- Password recovery links and password updates use Supabase Auth. ExpenseBuddy never stores student passwords; an in-app password-change form is not implemented.
- Database backup/restore remains a Supabase project configuration and operational responsibility; it is unverified until tested.
- Local calendar helpers use the browser's local timezone for month and date defaults; monthly report CSV export is scoped to the selected month.
- Backend duplicate and in-use category/budget checks fail closed when a database collection has more than 500 records and the first page is incomplete.
