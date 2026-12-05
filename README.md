# ExpenseBuddy

ExpenseBuddy is a student-focused web application for recording daily expenses and income, managing monthly budgets, understanding spending patterns, and tracking savings goals. The project combines a responsive React frontend with authenticated backend APIs and persistent per-student data.

The application is designed as a Software Engineering semester project. It demonstrates requirements analysis, modular design, iterative development, authentication, authorization, validation, data integrity, reporting, testing, and operational documentation.

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement](#problem-statement)
- [Objectives](#objectives)
- [Users and Stakeholders](#users-and-stakeholders)
- [Project Scope](#project-scope)
- [Functional Modules](#functional-modules)
- [Functional Requirements](#functional-requirements)
- [Non-Functional Requirements](#non-functional-requirements)
- [Software Development Life Cycle](#software-development-life-cycle)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Technology Stack](#technology-stack)
- [Repository Structure](#repository-structure)
- [Data Model](#data-model)
- [Backend API](#backend-api)
- [Feature Documentation](#feature-documentation)
- [Security and Privacy](#security-and-privacy)
- [Validation and Data Integrity](#validation-and-data-integrity)
- [Testing Strategy](#testing-strategy)
- [Installation and Local Development](#installation-and-local-development)
- [Deployment Considerations](#deployment-considerations)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)
- [License](#license)

## Project Overview

Students often manage money using informal notes, messaging apps, or spreadsheets. These approaches make it difficult to answer basic questions:

- How much was spent this month?
- Which category consumes the most money?
- How much budget remains?
- Is spending approaching the monthly limit?
- Are savings goals progressing?

ExpenseBuddy provides one centralized place to answer these questions. A student can authenticate, configure a profile, record transactions, organize categories, set a monthly budget, review charts, export reports, and manage savings goals.

## Problem Statement

The project addresses the lack of a simple, student-oriented financial tracking system. The solution must be easy to use, protect each student's private records, preserve accurate financial data, and provide useful summaries rather than only storing individual transactions.

## Objectives

1. Provide secure student registration, sign-in, session restoration, and logout.
2. Allow students to manage expense and income records through a complete CRUD lifecycle.
3. Organize transactions with default and custom categories.
4. Support month-specific budgets and automatically calculate usage.
5. Notify students when spending reaches 75%, 90%, or 100% of a budget.
6. Present understandable dashboards, charts, comparisons, and reports.
7. Support savings goals and progress tracking.
8. Protect records from unauthorized access or cross-student modification.
9. Validate user input and preserve data integrity.
10. Provide a maintainable foundation that can scale with additional students and records.

## Users and Stakeholders

### Primary user: Student

Students use the application to:

- Create or access an account.
- Maintain a personal profile.
- Record expenses and income.
- Set budgets and savings goals.
- Analyze spending and export reports.

### System administrator or project maintainer

The maintainer is responsible for:

- Configuring the deployment environment.
- Monitoring application behavior and errors.
- Reviewing security and recovery procedures.
- Maintaining the codebase and test specifications.

### Optional future stakeholders

Future versions could support a financial advisor, parent, or institution role with explicitly scoped read-only access. Such access is not part of the current implementation.

## Project Scope

### Included

- Student authentication through Supabase Auth.
- Student profile onboarding and profile updates.
- Expense and income management.
- Default and custom categories.
- Monthly budgets and budget alerts.
- Dashboard summaries and visual analytics.
- Search and filtering.
- CSV and print/PDF-friendly reporting.
- Savings goals.
- Per-student data isolation.
- Responsive layouts for mobile, tablet, and desktop.

### Not included

- Bank-account or payment-card synchronization.
- Automatic transaction import.
- Real money transfers or payment processing.
- Shared household budgets.
- Administrator access to student financial records.
- Application-managed password storage or password reset.

Authentication is provider-managed. ExpenseBuddy accepts passwords only for Supabase Auth and must never store credentials in its own records.

## Functional Modules

| No. | Module | Functionality |
| --- | --- | --- |
| 1 | User Management | Registration/sign-in through the identity provider, onboarding, session restoration, logout, and profile management |
| 2 | Expense Management | Add, edit, delete, view, search, filter, and review expense and income history |
| 3 | Category Management | Use default categories and create student-specific custom categories |
| 4 | Budget Management | Set monthly budgets, calculate usage, display remaining amounts, and issue threshold alerts |
| 5 | Dashboard and Analytics | Show totals, charts, category breakdowns, trends, comparisons, and income-versus-expense information |
| 6 | Search and Filter | Search by text and filter by category, type, date range, and amount range |
| 7 | Reports and Savings | Export monthly CSV reports, open print/PDF reports, and track savings goals |
| 8 | Profile and Settings | Update student information, preferred currency, account information, and application settings |

## Functional Requirements

| ID | Requirement |
| --- | --- |
| FR-01 | The system shall allow students to register, sign in, restore a session, and log out. |
| FR-02 | The system shall allow students to add, edit, delete, and view expenses and income. |
| FR-03 | The system shall store each transaction's type, title, amount, category, date, and description. |
| FR-04 | The system shall provide default categories and allow valid custom categories. |
| FR-05 | The system shall allow students to create and update monthly budgets. |
| FR-06 | The system shall calculate total expenses, remaining budget, and budget utilization. |
| FR-07 | The system shall notify students when spending approaches or exceeds a budget limit. |
| FR-08 | The system shall display expense summaries using charts and visual indicators. |
| FR-09 | The system shall allow students to record income. |
| FR-10 | The system shall allow students to search and filter transactions. |
| FR-11 | The system shall generate monthly reports and export them as CSV or print/PDF output. |
| FR-12 | The system shall allow students to set savings goals and track progress. |
| FR-13 | The system shall compare spending across different months. |
| FR-14 | The system shall allow students to update their profile and preferences. |
| FR-15 | The system shall prevent students from viewing or modifying another student's records. |

## Non-Functional Requirements

| ID | Area | Requirement |
| --- | --- | --- |
| NFR-01 | Performance | Pages and dashboards should load within three seconds under normal, measured conditions. |
| NFR-02 | Security | Authentication must be provider-managed and protected routes must require a verified identity. |
| NFR-03 | Privacy | A student may access only that student's records. |
| NFR-04 | Usability | Forms, navigation, charts, and feedback should be understandable to students. |
| NFR-05 | Responsiveness | The interface should work at mobile, tablet, and desktop widths. |
| NFR-06 | Reliability | Records should persist accurately and failures should be surfaced without false success messages. |
| NFR-07 | Data integrity | Required fields, dates, amounts, categories, currencies, and relationships must be validated. |
| NFR-08 | Maintainability | Frontend, backend, configuration, and test specifications should remain separated into clear modules. |
| NFR-09 | Compatibility | The application should be checked in current Chrome, Firefox, and Edge versions. |
| NFR-10 | Backup and recovery | Platform backup and restore capabilities must be confirmed before production reliance. |
| NFR-11 | Scalability | The design should support more students and records without a major redesign. |
| NFR-12 | Accessibility | Forms and navigation should use clear labels, readable text, keyboard focus, and reduced-motion behavior where appropriate. |

## Software Development Life Cycle

ExpenseBuddy follows an Agile/iterative approach. Work is divided into small increments so that core functionality can be implemented, tested, and improved continuously.

### 1. Planning

- Define the student financial-management problem.
- Identify users, stakeholders, assumptions, and project boundaries.
- Prioritize authentication, transactions, budgets, and privacy.

### 2. Requirements analysis

- Convert user needs into functional requirements.
- Define quality attributes such as security, usability, performance, reliability, and maintainability.
- Identify validation rules and failure cases before implementation.

### 3. Design

- Select a React single-page application architecture.
- Define frontend modules, backend routes, record types, and ownership rules.
- Design month-based calculations, category relationships, alert thresholds, and report scope.

### 4. Development

- Build the interface with React, TypeScript, Tailwind CSS, and application CSS.
- Implement authenticated backend routes with database persistence.
- Add validation, error handling, responsive layouts, charts, exports, and settings.

### 5. Testing

- Test happy paths and invalid inputs.
- Test authentication, authorization, data isolation, persistence, responsive behavior, exports, and threshold calculations.
- Measure performance and record browser-specific results instead of assuming that a smoke test proves all requirements.

### 6. Deployment and maintenance

- Build the Vite frontend for production.
- Deploy the Vite frontend to Vercel and the Express API to Render.
- Monitor errors, review operational limitations, and improve the system through future iterations.

## System Architecture

ExpenseBuddy uses a client-server architecture:

1. The React frontend renders the user interface and manages interaction state.
2. Supabase Auth verifies the current identity.
3. The Express backend verifies the Supabase access token for protected requests.
4. The backend derives the student's data partition from the verified Supabase user ID.
5. The persistent database stores transactions, categories, budgets, savings goals, and profile data.
6. The frontend converts stored data into dashboard cards, charts, filters, and reports.

### Architectural principles

- **Authentication at the boundary:** protected API routes use `requireAuth()`.
- **Server-derived ownership:** the backend uses the verified identity rather than a client-supplied owner ID.
- **Validation before persistence:** invalid records are rejected before writes.
- **Persistent source of truth:** browser state supports presentation; financial records are stored in the backend database.
- **Fail-closed safety checks:** incomplete data needed for destructive or financial calculations blocks the operation rather than producing a misleading result.

## Application Workflow

1. A student opens ExpenseBuddy.
2. The application checks whether an authenticated provider session exists.
3. A signed-out visitor sees the login experience rather than private records.
4. A first-time student completes onboarding with a name and institution.
5. The application loads the student's profile, transactions, categories, budgets, and goals.
6. The student records transactions and optionally creates categories, a budget, or savings goals.
7. The dashboard calculates monthly totals and requests budget-alert evaluation.
8. The student searches, filters, compares, or exports the selected month's data.
9. Changes are persisted through authenticated backend APIs and remain available after refresh and re-login.

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based frontend UI |
| TypeScript 5.7 | Static typing for frontend and configuration code |
| Vite 6 | Development server and production build |
| Tailwind CSS 3 | Utility-based responsive styling |
| Application CSS | Global styles and detailed component/layout behavior |
| Lucide React | Interface icons |
| Supabase Auth | Password sign-in, email-verified registration, and session management |
| Supabase Postgres | Persistent per-student records |
| Express 5 | Authenticated API routes and request validation |
| Supabase JavaScript client | Frontend authentication and server-side database access |

## Repository Structure

| Path | Responsibility |
| --- | --- |
| `source/src/App.tsx` | Main UI, navigation, application state, calculations, forms, charts, filtering, and API calls |
| `source/src/index.css` | Global styles, responsive behavior, layout, and component presentation |
| `source/src/main.tsx` | React application entry point |
| `source/backend/server.ts` | Express API, authentication, validation, database operations, ownership, and budget alerts |
| `source/supabase/schema.sql` | Database table, constraints, row-level security, and alert function |
| `source/.env.example` | Frontend environment variable template |
| `source/backend/.env.example` | Backend environment variable template |
| `source/tests/tests.json` | End-to-end test specifications and acceptance scenarios |
| `source/package.json` | Scripts and frontend dependencies |
| `source/vite.config.ts` | Vite configuration |
| `source/tailwind.config.js` | Tailwind configuration |
| `source/SECURITY-OPERATIONS.md` | Security, data limits, backup caveats, and recovery guidance |
| `build_manifest/` | Build and software-bill-of-materials artifacts |

## Data Model

The backend stores records in logical collections associated with the authenticated student's UUID:

### Transactions

Each transaction contains:

- `kind`: `expense` or `income`
- `title`
- `amount`
- `category`
- `date`
- `description`

### Categories

Categories contain a name, type, color, and icon. A category type must match the transaction type. Built-in expense categories include Food, Transportation, Education, Shopping, Entertainment, Healthcare, Accommodation, Utilities, and Other. Income categories include Allowance/Salary and Freelance.

### Budgets

A budget is associated with a `YYYY-MM` month and a positive amount. The record also stores delivered threshold markers so the same 75%, 90%, or 100% alert is not repeatedly emitted.

### Savings goals

A goal contains a name, target amount, saved amount, and optional deadline. Progress is calculated from saved amount relative to target amount.

### Profile

The profile stores the student's name, institution, and preferred currency. The authenticated email is taken from the identity provider and is not trusted from a client-editable profile field.

## Backend API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/bootstrap` | Load the authenticated student's initial data |
| `GET` | `/api/records/:kind` | List records of a supported type |
| `POST` | `/api/records/:kind` | Create a transaction, category, budget, goal, or profile |
| `PUT` | `/api/records/:kind/:id` | Update an owned record |
| `DELETE` | `/api/records/:kind/:id` | Delete an owned record |
| `POST` | `/api/budgets/:id/alerts` | Evaluate and persist budget threshold alerts |

Supported record types are `transactions`, `categories`, `budgets`, `goals`, and `profile`.

The backend validates UUID-shaped identities before constructing table names, checks record ownership through the authenticated partition, validates financial values, and returns explicit errors for invalid or unsafe requests.

## Feature Documentation

### User management

Supabase Auth manages password sign-in, email-verified registration, password recovery, session tokens, and sign-out. Students can sign in to existing accounts or create a new account with a password; new accounts receive a verification email before they can sign in. Existing link-only accounts can set a password using the password-recovery email. ExpenseBuddy restores the authenticated session, performs first-time profile onboarding, displays the verified email as read-only, and supports logout.

Passwords are sent directly to Supabase Auth and are never stored by ExpenseBuddy. Password recovery and updates are handled through the configured identity provider.

### Expense and income management

Students can create, edit, delete, and view transaction history. Both expenses and income use the same validated transaction model, while the transaction type determines the category set and dashboard treatment.

The application validates required text, positive finite amounts, valid calendar dates, maximum text lengths, and supported transaction types. Records are persisted so that changes survive refresh, logout, and re-login.

### Categories

Default categories provide a useful starting point. Students can add custom categories for personal needs. Category type validation prevents an income category from being used for an expense and vice versa.

Duplicate category names are rejected, and categories referenced by existing transactions are protected from unsafe deletion or renaming.

### Budgets and alerts

Budgets are isolated by calendar month. For a selected month:

```text
total expenses = sum of expense amounts dated in the month
remaining budget = monthly budget - total expenses
utilization (%) = total expenses / monthly budget * 100
```

The dashboard distinguishes unconfigured, normal, approaching-limit, and exceeded states. Alerts are evaluated at 75%, 90%, and 100%. Concurrent evaluations use conditional versioned updates and bounded retries so duplicate dashboard requests remain idempotent.

### Dashboard and analytics

The dashboard summarizes stored records rather than fabricated sample values. It can show:

- Total monthly expenses.
- Total monthly income.
- Remaining budget.
- Budget utilization.
- Transaction counts.
- Monthly spending trends.
- Category-wise spending.
- Income-versus-expense comparison.
- Previous-month comparisons.

### Search and filters

Transaction history can be narrowed by search text, transaction type, category, date range, minimum amount, and maximum amount. Filtering is intended to help students find individual records and understand subsets of their spending.

### Reports

CSV export is scoped to the selected month. Spreadsheet formula-like values are neutralized before export to reduce formula-injection risk. The print report view escapes untrusted HTML-like text and can be saved as PDF through the browser print dialog.

Reports are reporting outputs, not database backups. They do not contain all profile, category, budget, and savings-goal state.

### Savings goals

Students can create goals, define targets and optional deadlines, add saved amounts, and review progress. Goal values are validated so targets are positive and saved amounts are finite and non-negative.

### Profile and settings

Students can update their name, institution, and preferred currency. Supported currencies are PKR, USD, GBP, EUR, and AED. Account email is sourced from the authenticated identity and remains read-only in the application.

## Security and Privacy

- Protected data routes require `requireAuth()`.
- The backend derives ownership from the verified identity instead of accepting an owner ID from the browser.
- Student record collections are partitioned by validated authenticated UUIDs.
- Profile email is taken from the provider identity.
- Transaction, category, budget, goal, and profile payloads are validated on the backend.
- Cross-student read, update, and delete attempts must fail.
- Sensitive credentials are not stored in ExpenseBuddy.
- Exported values are handled defensively for CSV and HTML/print output.
- Incomplete collections block calculations or safety-sensitive operations where full history is required.

Production use should also confirm provider configuration, database access controls, platform backups, retention, restore points, and incident-response ownership.

## Validation and Data Integrity

The backend rejects:

- Unknown record types.
- Missing required fields.
- Empty or overlong text.
- Zero, negative, infinite, or excessively large amounts.
- Invalid calendar dates.
- Invalid `YYYY-MM` budget months.
- Unsupported currencies.
- Invalid category types or category ownership.
- Invalid savings deadlines.
- Duplicate month budgets or unsafe category operations where applicable.

Errors are returned explicitly so the frontend can show a meaningful failure rather than a success-shaped fallback.

## Testing Strategy

The acceptance scenarios in `source/tests/tests.json` cover:

1. Authentication, onboarding, session restoration, and logout.
2. Transaction and category CRUD, validation, search, filters, and persistence.
3. Monthly budgets, calculations, threshold alerts, and real-data charts.
4. Reports, savings goals, profile, and settings.
5. Backend authorization, data isolation, IDOR resistance, and validation.
6. Responsive layout, keyboard focus, reduced motion, reliability, and browser compatibility.
7. Record limits, performance measurement, persistence, backup disclosure, and recovery.

Before release, execute and record results for:

- A real QA sign-in and sign-out flow.
- CRUD and reload persistence for every record type.
- 75%, 90%, and 100% budget thresholds.
- Two-account cross-student authorization tests.
- Mobile, tablet, and desktop viewports.
- Current Chrome, Firefox, and Edge.
- Authenticated cold and warm load performance under a documented environment.

The JSON file defines test specifications; it is not itself proof that every scenario has passed.

## Installation and Local Development

### Requirements

- Node.js and npm.
- A Supabase project with email/password sign-in and email confirmations enabled.
- The database schema in `source/supabase/schema.sql` applied to that project.
- Supabase URL, anon key, and service-role key configured in the appropriate local environment files.

### Install dependencies

```bash
cd source
npm install
```

### Configure local environment

Copy `source/.env.example` to `source/.env.local` and set the Supabase URL and anon key. Copy `source/backend/.env.example` to `source/backend/.env` and set the same Supabase URL plus the service-role key. Keep the service-role key private and never add it to frontend environment variables.

### Start the development servers

In separate terminals, from `source`:

```bash
npm run dev:api
```

```bash
npm run dev
```

The Vite development server proxies `/api` requests to `http://localhost:3001`.

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

## Deployment Considerations

1. Apply `source/supabase/schema.sql` in the Supabase SQL Editor.
2. In Supabase Auth, enable email/password sign-in and email confirmations, configure email delivery, and allow the deployed frontend URL as a redirect URL.
3. Deploy the API as a Render Web Service with root directory `source`, build command `npm ci && npm run build:api`, and start command `npm start`.
4. Set Render variables `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `FRONTEND_ORIGIN`. `FRONTEND_ORIGIN` should be the exact deployed frontend origin.
5. Deploy the frontend to Vercel with root directory `source`, build command `npm ci && npm run build:web`, and output directory `dist`.
6. Set Vercel variables `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_URL` (the Render API's public URL), then redeploy.
7. Test email/password sign-in, email verification, registration, CRUD, authorization, responsive behavior, and exports using test accounts.
8. Configure Supabase backups/retention and measure performance under representative conditions.


## Known Limitations

- Password recovery is handled by Supabase email links; a password-change form inside account settings is not implemented.
- Existing records in the previous AppDeploy database are not migrated automatically. Export and securely reconcile any records before switching users to the Supabase deployment.
- Bootstrap reads up to 500 records per collection. A continuation token means the loaded history is incomplete.
- Budget alert calculations refuse to proceed when complete transaction history is unavailable.
- A three-second performance target requires measured evidence under a documented environment.
- Browser compatibility and cross-student security claims require actual recorded test runs.
- Automated backup scheduling, retention, point-in-time recovery, and restore are platform responsibilities and are not configured by this application.
- CSV reports cannot fully restore every type of application state.

## Future Enhancements

- Add pagination and server-side aggregation for histories beyond the current collection limit.
- Add automated unit and integration test execution in CI.
- Add configurable notification channels, subject to privacy and consent requirements.
- Add recurring transactions and scheduled budgets.
- Add optional receipt attachments with secure storage.
- Add richer accessibility audits and localized languages/currencies.
- Add platform-level backup verification and a documented restore drill.
- Add carefully scoped shared budgets if a future requirements phase approves them.

## License

No license is currently specified in this repository. Add a `LICENSE` file and update this section if the project is distributed under an open-source or commercial license.
