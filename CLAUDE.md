# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

学生信息管理系统 (Student Information Management System) — a full-stack application with a Spring Boot 3.4.2 backend and Vue 3 + TypeScript + Element Plus frontend. Features include student/teacher/course management, scholarships, competitions, volunteer activities, leave approval, and forum discussions.

## Commands

### Frontend (`web-vue3-ts-element-plus-css/`)

```bash
npm install          # Install dependencies
npm run dev          # Start dev server on port 3000 (proxies /api and /auth to localhost:22222)
npm run build        # Build to java-server/src/main/resources/public/
npm run typecheck    # Run vue-tsc type checking (no emit)
npm run preview      # Preview production build
```

### Backend (`java-server/`)

```bash
./mvnw spring-boot:run              # Run dev server (port 22222, not 8080 as README says)
./mvnw clean package                # Build JAR to target/
./mvnw test                         # Run tests
```

The backend requires Java 21 and uses Spring Snapshots repository (`https://repo.spring.io/snapshot`).

## Architecture

### Backend (`java-server/`)

Standard Spring Boot layered architecture, base package `cn.edu.sdu.java.server`:

- **`controllers/`** — REST controllers (12 classes). Nearly all endpoints use `DataRequest` (a `Map<String, Object>` wrapper) as input and return `DataResponse` (code=0 success, code=1 error, plus data and msg).
- **`services/`** — Business logic (14 classes). Unlike typical Spring practice, services are concrete classes without interfaces, except `VolunteerService`/`VolunteerServiceImpl`.
- **`models/`** — JPA entities (19 classes). Core aggregate: `Person` 1-1 `User`, 1-1 `Student`, 1-1 `Teacher`. Most entities use `@ManyToOne`/`@OneToOne` relationships, except `Volunteer` which stores raw integer IDs.
- **`configs/`** — Security config: `SecurityConfiguration` (CSRF disabled, CORS allows all, `/api/**` requires auth, stateless sessions), `JwtAuthenticationFilter` (extracts JWT from `Authorization: Bearer` header), `ApplicationConfiguration` (BCrypt, AuthenticationManager).
- **`repositorys/`** — Spring Data JPA repositories (note: typo in directory name, kept as-is in codebase).
- **`util/`** — `CommonMethod` (response helpers, Excel export), `ComDataUtil` (in-memory dictionary cache singleton), `DateTimeTool`, `LoginControlUtil`.

Security model: two layers — `SecurityFilterChain` requires authentication for `/api/**`, then `@PreAuthorize` annotations on controller methods enforce role-based access (ROLE_ADMIN, ROLE_STUDENT, ROLE_TEACHER). JWT secrets and expiration are in `application.yml` under `security.jwt.*`.

### Frontend (`web-vue3-ts-element-plus-css/`)

Clean architecture with dependency injection (Inversify):

- **`components/`** — Page-level Vue 3 SFCs. The shell is `Navi/index.vue` (header + horizontal menu + `<router-view>`). Login page is standalone (`Login.vue`).
- **`domain/`** — Business logic layer:
  - `boundaries/` — Service interfaces (e.g. `IPersonService`, `ITeachingService`)
  - `services/` — Implementations that depend only on `IRequestService`
  - `presenters/` — Orchestrate services and transform data for views (e.g. `StudentPresenter`)
  - `models/` — Domain data interfaces/classes
- **`infrastructure/`** — Framework concerns:
  - `boundaries/` — Interfaces for HTTP, auth, messaging, utilities
  - `services/` — `RequestServiceImpl` (central HTTP layer, manually attaches `Authorization: Bearer` per-request, no Axios interceptors), `LoginServiceImpl`, `StoreServiceImpl`, etc.
  - `presenters/` — `AppPresenter` (login flow orchestration), `MainPagePresenter`
- **`stores/`** — Single Pinia store (`app`) persisted to localStorage via `pinia-plugin-persistedstate`. Holds auth state, user info, and menu config.
- **`router/`** — Hash-based routing (`createWebHashHistory`). No navigation guards; auth enforcement is in `Navi.vue`'s `onMounted`. Route `/` redirects based on stored auth state.
- **`styles/`** — SCSS with Element Plus theme overrides (namespace `ep`, primary color green). UnoCSS is also used for utility classes.

DI wiring is in `inverfiy.config.ts` (note: filename typo). All bindings use singleton scope. Symbol constants in `types.ts`.

### Key Integration Details

- **Request format**: All API POSTs send `{ data: <payload> }`. Backend unwraps from `data` key.
- **Auth flow**: Login → JWT token → stored in Pinia (persisted to localStorage) → manually attached as `Authorization: Bearer` on every `generalRequest` call.
- **Build output**: Frontend builds directly into `java-server/src/main/resources/public/` for single-deployment.
- **Dev proxy**: Vite proxies `/api` and `/auth` to `http://localhost:22222`.
- **Element Plus**: Auto-imported via `unplugin-vue-components`, no manual imports needed. Uses SASS import style.
