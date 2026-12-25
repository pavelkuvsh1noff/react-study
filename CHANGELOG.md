# Decision log — Mini-shop (Task 3)

## 2026-12-24 — State library: Redux Toolkit

- **Did:** Chose the state library for the global store (the cart). No code yet.
- **Options considered:** Redux Toolkit vs Zustand. Criteria given as questions to weigh
  (`docs/state-management.md` → _Questions to weigh_): structure vs boilerplate; selective subscriptions —
  how a component subscribes only to the part of state it reads; immutability — Immer in RTK reducers vs
  `set` in Zustand; DevTools and persistence middleware; testing the store and resetting it between tests;
  pairing with the Task 4 query library (Redux → RTK Query, Zustand → TanStack Query). Reading pointed to:
  `docs/state-management.md` → _Theory_ (both paths) and _Questions to weigh_. Before choosing, the student
  asked the coach for a recommendation; none was given — the question went back to the criteria and
  reading, and the student then chose on their own.
- **Decision & justification:** Redux Toolkit. Student's words: «Изначально думал выбрать redux toolkit и
  дальше идти по этому пути. Считаю что смогу детальнее разобраться как работает state management если
  выберу redux».
- **Concepts explained:** what each library is at a glance (RTK: slices, actions, reducers, selectors,
  Immer, DevTools; Zustand: `create()`, `set`/`get`, selector subscriptions, devtools middleware); how to
  turn criteria into a personal decision — which criterion you are ready to trade for which.
- **TODO:** While reading the RTK intro, list 2–3 specific mechanisms the student expects to understand
  better, and check whether Zustand has the same under another name — to strengthen the justification.
  Step 1: install RTK + React Redux, wire `configureStore` and `<Provider>`.

## 2026-12-24 — Build order: types → API → static layout → store

- **Did:** Changed the working order of the roadmap (it was the coach's proposal). New order: install
  packages → types for the API data → requests to the API → static layout (product cards, cart page,
  theme toggle, no styles) → store. Consequences for the roadmap: the router decision moves earlier (the
  layout has pages); the store-shape decision stays ahead of any store code; `configureStore` +
  `<Provider>` move to the store step.
- **Options considered:** (A) store → components; (B) components → store; (C) one thin end-to-end slice
  first. Criteria given as questions: what goes into the "basic components" before the store exists, and
  what will have to be rewritten once it appears; whether the store's shape dictates the components' data
  or the components' needs dictate the store's shape; how component tests and partial updates (Features 3, 8) work in each order; which feedback matters more now — seeing the UI or seeing the data flow. Reading
  pointed to: `docs/state-management.md` → _Redux Toolkit Path_ → Redux Essentials, part 3 (Basic Redux
  Data Flow), and the official React guide "Thinking in React" — two sources that build in different
  orders. Also shown: the decisions hidden inside the student's steps — products source (FakeStore API vs
  local `products.json`), router (pages imply navigation), the theme toggle before Context exists
  (Feature 5), store shape before store code; Task 4 pairs Redux Toolkit with RTK Query.
- **Decision & justification:** Option B with the data layer first. Student's words: «Мне удобнее в начале
  написать типы карточек и начать работу с апи, чтобы быстрее приступить к написанию самого макета
  страницы. Визуально я буду видеть какие у меня элементы на странице и мне будет проще написать потом
  логику работы store. Мне проще так придумывать логику».
- **Concepts explained:** build orders (store-first, UI-first, thin vertical slice) and how to compare
  them; which task decisions each step of the plan depends on.
- **TODO:** Decide the router when the layout gets its pages. At the layout step, settle whether the theme
  toggle is a plain button or already works, and where its state lives until the theme moves to Context.
  Keep the rework cost of the request layer in mind for when RTK Query arrives in Task 4.

## 2026-12-24 — Products source: FakeStore API

- **Did:** Chose where the product data comes from. No code yet.
- **Options considered:** FakeStore API vs a local `products.json` (both suggested in `docs/TASK.md`).
  Criteria given as questions: how to mock the data in unit tests; how it behaves in E2E and CI; whether a
  real network with its loading and error states is wanted. Reading pointed to: `docs/README.md` → the
  E2E / Mock APIs row.
- **Decision & justification:** FakeStore API. Student's words: «выбираю FakeStore API, потому как ее
  предложили использовать в задании. Тем более еще одна дополнительная возможность поработать с сетевыми
  запросами».
- **Concepts explained:** what a data-source choice affects downstream — unit-test mocking, E2E network
  stubbing, loading and error handling.
- **TODO:** In the testing-strategy step, decide how unit tests and E2E avoid depending on the real
  network.
