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

## 2026-12-25 — Types, API module, and where errors surface

- **Did:** Wrote `Product` and `ProductRating` from a real FakeStore API response, and `getProducts(limit?)`
  in `src/api/productsApi.ts` (throws on a non-OK response). Installed `@reduxjs/toolkit` and `react-redux`
  (`31aa0fd`). Coach review of the same code: `pnpm lint`, `pnpm build`, `pnpm test` green; `pnpm format`
  fails on both new files at the time of this entry.
- **Options considered:** None presented — this step was the student's own plan (types → API requests).
  Before the code, the student was asked to sketch three things: where the request function lives, what it
  returns on an error, and who shows loading and error to the user.
- **Decision & justification:** Errors are shown in the product list. Student's words: «ошибка будет
  выводиться в списке продуктов».
- **Concepts explained:** review findings, left as questions for the student: a network failure rejects
  `fetch` itself, which is a different shape of error from an HTTP status; what URL `getProducts(0)`
  builds and whether `limit` is needed anywhere in the task; `response.json()` is untyped at the API
  boundary, so TypeScript does not check that the payload is `Product[]`.
- **TODO:** Run `pnpm format:fix`. Try the offline experiment (DevTools → Network → Offline) and note what
  the rejection looks like. Answer the `limit` and `response.json()` questions when the first tests for
  `getProducts` are written. Confirm where the loading state is shown.

## 2026-12-25 — Cart item shape: product copy + quantity

- **Did:** Decided what a cart item looks like — the first part of the store-shape decision.
  `CartItem extends Product { quantity }` in `src/types/products.ts` stays as written.
- **Options considered:** A. Reference — `{ id, quantity }`, with title and price taken from the products
  list; B. Copy — the whole `Product` plus `quantity`. Criteria given as questions: where a cart line gets
  its title and price; what the user sees after a reload (Feature 7), while products are being loaded
  again, or when a product is gone or its price has changed; what data the total selector needs and where
  it gets it; how complex the fixtures for reducer and selector tests are. Reading pointed to:
  `docs/state-management.md` → _Redux Toolkit Path_ → Redux Essentials, part "Using Redux Data" (how the
  tutorial stores entities and references between them).
- **Decision & justification:** B — the copy. Student's words: «Думаю будет меньше лишних связей».
- **Concepts explained:** reference vs copy as two ways to link a cart line to a product, and what each
  means for rendering, derived totals, rehydration and tests.
- **TODO:** The rest of the store-shape decision before any store code: what is server data and what is
  client state, what is derived rather than stored, which slices and selectors are needed. Keep the
  reload case in mind for the cart page (stale price, missing product).

## 2026-12-25 — Layout sketch and cart UI: flyout

- **Did:** Sketched the layout: on the products page — product cards, header and footer; in the header —
  the theme toggle, a button that opens the cart, and the store name as text; links to the student's
  GitHub and to the school page (the student wrote "header" twice — most likely the footer; to be
  confirmed). Decided the cart's shape in the UI: a flyout. Reordered the roadmap again: layout → store →
  cart and the other features, with unit tests right after the store. Student ran `pnpm format:fix` on
  both new files; `pnpm format` and `pnpm lint` are green.
- **Options considered:** Cart UI — no list of options was presented; the student read Feature 4 ("a cart
  summary (e.g., sticky flyout)") and chose from what the task suggests. Before the layout the student was
  asked to sketch components, the place of the theme toggle and the cart summary, who calls
  `getProducts`, and whether the theme toggle is a plain button at this step — and to decide the router.
- **Decision & justification:** The cart is a flyout (pop-up). Student's words: «я посмотрел feature 4 и
  для корзины можно сделать всплывающее окно. Так и хочу реализовать эту фичу». Data fetching is an
  intention, not a decision yet: «getproducts предполагаю вызывать в slice когда буду делать хранилище».
- **Concepts explained:** which task decisions the sketch depends on: what "navigation" means in this app
  (the router) and where the data fetch lives.
- **TODO:** Router decision (React Router / TanStack Router / no router) — asked, not yet answered; it
  decides what "persists across navigation" (Features 4 and 9) means here. Confirm: the links live in the
  footer; the theme toggle is a plain button at this step; where the cards take their data while the
  fetch waits for the store. `getProducts` in a slice — to be decided with a reason at the store-shape
  step.

## 2026-12-26 — Static layout: components and mock data

- **Did:** Added `Header` (store name as `<h1>`, theme toggle button, cart button), `ProductList` with
  `ProductCard` (props only), `Footer` (links to the student's GitHub and to the RS School React course),
  a small global reset in `src/main.css`; composed them in `App.tsx`. No component logic yet; the cart
  flyout is postponed until after the store. Added mock data in `src/mocks/shopMocks.ts` —
  `MOCK_PRODUCTS` copied from the real API, and `MOCK_CART` — for display now and for tests later. Coach
  review: `pnpm format`, `pnpm lint`, `pnpm build` green; `pnpm test` fails — the smoke test in
  `src/App.test.tsx` still expects a heading matching "mini-shop", while the header renders "Mini Shop".
  `e2e/example.spec.ts` carries the same expectation (not run at the time of this entry).
- **Options considered:** None presented for the layout itself — it follows the student's sketch. Open
  questions put to the student before the code: where the cards take their data while the fetch waits for
  the store; whether the theme toggle is a plain button; the accessible names of the buttons; the router.
- **Decision & justification:** The cards are fed by mock data for now. Student's words: «добавил моковые
  данные для временного отображения. В будущем буду использовать их для тестирования». No logic in the
  components until the store exists: «Логику в компоненты не добавлял. Буду добавлять после того как
  добавлю store».
- **Concepts explained:** review findings, left as questions: a global `outline: none` removes the
  keyboard focus indicator; heading levels jump from `<h1>` to `<h3>`; the smoke tests encode the
  placeholder heading and need a decision — change the heading, change the expectation, or replace the
  smoke tests with real ones; `MOCK_CART` repeats the first product literally; for the store step — how
  the list will get its data (props or its own subscription).
- **TODO:** Fix the failing smoke test and check `pnpm e2e`. Decide on `outline: none` and the heading
  levels. Router decision — asked three times, no answer yet; still needed before the "cart persists
  across navigation" journey. Store-shape decision before any store code: products in the store or not;
  what is stored vs derived; slices and selectors.

## 2026-12-26 — Store shape: products and cart in the store, two slices

- **Did:** Decided the store's shape before any store code. Nothing implemented yet.
- **Options considered:** Products — A. only the cart in the store, products requested by the list
  component; B. products and cart in the store, products loaded by async logic in a slice. Criteria given
  as questions: who changes each piece of data — the user or the server; which states loading has and
  where they live in each option; what has to be reworked when RTK Query arrives in Task 4; how to mock
  `getProducts` in tests in each option; Feature 3 — how to keep adding an item from re-rendering the
  product list. For "stored vs derived" and "slices and selectors" the questions were open. Reading
  pointed to: `docs/state-management.md` → _Redux Toolkit Path_ → Redux Essentials, parts 3 (Basic Redux
  Data Flow) and 5 (Async Logic and Data Fetching), and the part on selectors and performance.
- **Decision & justification:** B — products and cart both live in the store. Student's words: «Продукты и
  корзина будут в store. Продукты будет загружать async-логика в слайсе». **Declined by student — chose
  B but gave no reason**; the one-line "why" was asked for with the options and again on 2026-12-26.
  Justification still owed. Stored vs derived: «Минимальный набор данных для хранения — это массив
  товаров каталога, статус/ошибка его загрузки, массив позиций корзины и флаг открытия окна. Остальное —
  общее количество штук, общая сумма заказа, стоимость каждой строки, пустота корзины и так далее — будет
  вычисляться через селекторы». Slices and selectors: «Думаю будет два слайса: корзина и список товаров.
  В слайсе товаров будет селектор продуктов, статуса загрузки и ошибки. В слайсе корзины будут селектор
  всех товаров в корзине, статус открытой корзины, количество товара и общая цена».
- **Concepts explained:** stored vs derived state — what is the minimal set of data everything else is
  computed from; selectors live next to a slice but receive the whole store state.
- **TODO:** One-line reason for putting products in the store. Where the open-window flag lives — options
  and criteria given on 2026-12-26, awaiting the student's choice. First slice, then the products slice
  with async logic, then `configureStore` + `<Provider>`; the student explains the dispatch flow with
  the first slice.

## 2026-12-26 — Router: not decided

- **Did:** Nothing implemented for navigation: the app is a single page and the cart is a flyout.
- **Options considered:** React Router / TanStack Router / no router ("pages" switched by state). Criteria:
  what "persists across navigation" (Feature 4) actually requires, and what "navigation" is in this app
  given the E2E journey "cart persists across navigation" (Feature 9); setup cost against what the
  student already knows from the Routing task; the pairing — TanStack Router belongs to the TanStack
  family (like TanStack Query), React Router is a standalone library. Reading pointed to: `docs/router.md`
  and the TanStack Router documentation.
- **Decision & justification:** Declined by student — asked on 2026-12-25 and three times in total by
  2026-12-26; the student did not answer. The decision stays open and is needed before the "cart persists
  across navigation" journey (Features 4 and 9) or as soon as a second page appears.
- **Concepts explained:** what "navigation" can mean in a single-page app with a flyout cart; that the
  header, cards and footer do not depend on this decision.
- **TODO:** Decide, or postpone with a named moment to revisit.

## 2026-12-26 — Router: no router

- **Did:** Answered the question left open in "Router: not decided". Nothing implemented for navigation.
- **Options considered:** Same options, criteria and reading as in "Router: not decided" (React Router /
  TanStack Router / no router).
- **Decision & justification:** No router. Student's words: «Роутинг настраивать не буду. Открытие
  предполагаю сделать в виде всплывающего окна» — the second sentence is read as the reason: the cart opens
  as a pop-up window.
- **Concepts explained:** None in this step.
- **TODO:** Say what "navigation" will be in an app without a router, given the E2E journey "cart persists
  across navigation" (Feature 9) and Feature 4 — asked on 2026-12-26, not answered yet. The location of
  the open-window flag was not named either (see the next entry).

## 2026-12-26 — Products slice (not wired yet); unit tests deferred

- **Did:** Wrote `src/store/slices/productsSlice.ts`: state `items`, `status`
  (`idle | loading | succeeded | failed`) and `error`; the `fetchProducts` thunk over `getProducts`;
  `extraReducers` for pending / fulfilled / rejected; selectors `selectProducts`, `selectProductsStatus`,
  `selectProductsError`. Not connected to a store or to components yet. Handled the layout review tails:
  removed `outline: none` from the global reset; deleted the failing smoke test `src/App.test.tsx`. Coach
  checks: `pnpm format` and `pnpm lint` green; `pnpm build` fails — `RootState` is not defined yet
  (`productsSlice.ts:42–44`); `pnpm test` fails — no test files left.
- **Options considered:** The slice follows Redux Essentials part 5; its state and selectors were decided
  in "Store shape" (2026-12-26). For the tails the student was asked to fix or replace the smoke test and
  to decide on `outline: none` and the heading levels.
- **Decision & justification:** Unit tests — **Deferred by student**. Student's words: «Убрал падающий
  тест. В данный момент решил не исправлять, а когда буду писать все тесты сразу напишу все необходимые
  тесты». Revisit at the testing-strategy step and before any push: the pre-push hook runs `pnpm test`.
  Outline — the global `outline: none` was removed; student's words: «Исправил свойство outline. Если мне
  не будет нравится оформление элемента то только в таком случае буду исправлять outline». Heading levels
  — the student wrote «Также добавил h2»; no `<h2>` was found in `src/` at the time of this entry (the
  component files are unchanged since the layout commit) — to be confirmed. The one-line reason for
  "products in the store" is still owed; asked for again with this entry.
- **Concepts explained:** review findings, left as questions: where `RootState` will come from; what
  `dispatch(fetchProducts())` does without an argument (optional `limit`); what the user sees in the list
  on a 404 and with no network (`action.error.message`). Explain-back asked against this code: why
  `state.status = 'loading'` is allowed inside `createSlice` although the task penalises direct state
  mutation, and who changes state between `dispatch(fetchProducts())` and `status === 'succeeded'`.
- **TODO:** Answer the explain-back questions. Define the store (`RootState`, `AppDispatch`) so the build
  is green. Decide where the open-window flag lives — options and criteria given on 2026-12-26, not
  answered yet. Confirm the `<h2>`. Revisit the reason for products in the store when writing the
  rationale (Feature 6).

## 2026-12-26 — Open-window flag: in the cart slice

- **Did:** Decided where the "cart window is open" flag lives, before the cart slice is written. No code
  yet.
- **Options considered:** In the cart slice; in the local state of the component that owns the button and
  the window; in a separate UI slice. Criteria given as questions: who needs the flag — only the button
  and the window, or also the "add to cart" button; Feature 7 — what ends up in `localStorage` if the
  whole cart slice is persisted; Feature 3 — what re-renders when the flag changes in each option; how it
  is tested. Reading pointed to: `docs/state-management.md` → _Additional Resources_ → _General State
  Management_.
- **Decision & justification:** In the cart slice. **Declined by student — chose but gave no reason**; the
  one-line "why" was asked for with the options and again after the choice. Justification still owed.
  Student's words: «Я думаю сделать флаг открытия окна в слайсе корзины».
- **Concepts explained:** where UI state can live — a store slice, local component state, or a separate
  slice — and what each choice affects.
- **TODO:** One-line reason for the choice. Keep the persistence criterion in mind at the persistence step
  (Feature 7).

## 2026-12-26 — Explain-back: products slice

- **Did:** The student explained their own slice (`src/store/slices/productsSlice.ts`) in their own words,
  asked against the code. The `<h2>` heading was saved in `productList.tsx` after the earlier miss.
- **Options considered:** None — no decision in this step; three questions were asked.
- **Decision & justification:** Not a decision step — a check of understanding.
- **Concepts explained:** Student's words. On `state.status = 'loading'` inside `createSlice`: «Это не
  совсем мутация. В данном случае работает под капотом библиотека immer, она перехватывает изменения и
  создает объект иммутабельный» — correct: Immer, built into Redux Toolkit, records the changes made to a
  draft and produces a new state object, while the original stays untouched. On the flow from dispatch to
  `succeeded`: «getProducts вызывает внутренний обработчик (middleware), а state меняют редюсеры слайса»
  — correct as far as it goes; the missing link was pointed out: the thunk itself dispatches the
  `pending`, `fulfilled` or `rejected` actions that the `extraReducers` react to. On `RootState`: «RootState
  будет браться из store когда он будет написан» — correct.
- **TODO:** Watch the three lifecycle actions in Redux DevTools once the store is wired.

## 2026-12-26 — Store wired: configureStore, Provider, typed hooks

- **Did:** Added `src/store/index.ts` — `store = configureStore({ reducer: { products } })`, `RootState`,
  `AppDispatch`; `src/store/hooks.ts` with typed `useAppDispatch` and `useAppSelector`; wrapped `<App />`
  in `<Provider store={store}>` in `src/main.tsx`; the products slice now imports `RootState` from the
  store. Nothing dispatches or subscribes yet, so the app looks the same. Coach checks: `pnpm format`,
  `pnpm lint`, `pnpm build` green; `pnpm test` fails — still no test files (deferred by the student).
- **Options considered:** None presented — the wiring follows Redux Essentials parts 2–3 and the
  TypeScript guides. The student was asked to think where `<Provider>` lives (`main.tsx` or `App.tsx`)
  with unit tests in mind.
- **Decision & justification:** No new decision — the wiring follows the logged ones (Redux Toolkit,
  store shape). `<Provider>` was placed in `main.tsx`; the reason was not stated.
- **Concepts explained:** two explain-back questions asked against this code: the slice imports
  `RootState` from the store while the store imports the reducer from the slice — is that a circular
  dependency and why does it work; why typed hooks exist next to plain `useSelector` / `useDispatch`.
  Pointed out as a consequence: with the provider in `main.tsx`, component tests will have to render
  inside `<Provider>` with a test store.
- **TODO:** Answer the two questions. Cart slice: add it to `reducer`; decide in code what `addToCart`
  does for an item already in the cart and what `changeQuantity` does at zero.

## 2026-12-27 — Cart slice: add / remove / update quantity, open flag, selectors

- **Did:** Wrote `src/store/slices/cartSlice.ts` — state `items: CartItem[]` and `isOpen`; reducers
  `addToCart`, `removeFromCart`, `updateCart`, `clearCart`, `openCart`, `closeCart`; selectors
  `selectCartItems`, `selectIsCartOpen`, `selectTotalCount`, `selectTotalPrice`; registered as `cart` in
  the store. Not connected to components yet. Coach checks: `pnpm format`, `pnpm lint`, `pnpm build` green;
  `pnpm test` fails — no test files yet (deferred by the student).
- **Options considered:** None presented — the slice follows the logged store-shape decisions (cart item
  as a product copy, open flag in the cart slice, derived totals). Before the code the student was asked
  what `addToCart` does for an item already in the cart and what the quantity change does at zero.
- **Decision & justification:** Behaviors chosen by the student. Student's words: «addToCart не добавит
  дубликат, а найдёт существующую позицию по id и увеличит её количество на 1. Если количество станет
  равно 0 (или меньше), changeQuantity полностью удалит товар из корзины, не оставляя позиций с нулевым
  количеством». The quantity reducer is named `updateCart` in the code.
- **Concepts explained:** review findings, left as questions: after `addToCart`, which parts of the state
  get new objects and which keep their references, and what re-renders because of that (Feature 3);
  whether `clearCart` is used anywhere in the task or the layout; the name `updateCart` against the
  described behavior; floating point in the total (3 × 109.95) as a future test case.
- **TODO:** Answer the questions. Connect the components: who dispatches `fetchProducts` and when; the
  three list states (loading / error / data) and their copy; how Feature 3 (no needless re-render of the
  product list) will be checked. Still unanswered from the store step: the circular `RootState` import
  and the purpose of the typed hooks.

## 2026-12-27 — Explain-back: store wiring; plan for connecting ProductList

- **Did:** The student answered the questions asked against the store code and planned the next chunk.
  Nothing is wired yet — the list still reads `MOCK_PRODUCTS`.
- **Options considered:** No options presented — two open questions: who and when dispatches
  `fetchProducts`; how to check that adding an item does not re-render the product list (Feature 3).
- **Decision & justification:** `ProductList` dispatches `fetchProducts` on its first mount. Student's
  words: «Компонент ProductList отправляет fetchProducts при своём первом монтировании». The reason was
  not stated. Feature 3 is checked in a test. Student's words: «Проверку того что добавление товара не
  перерисовывает список товаров буду делать в тесте» — the test itself waits for the testing step.
- **Concepts explained:** Student's words. On the circular import between the store and the slice:
  «приложение работает без ошибок, потому что при компиляции TypeScript полностью удаляет import type и в
  итоговом JavaScript никакого цикла не остаётся» — correct. On the typed hooks: «useAppDispatch и
  useAppSelector нужны, чтобы заранее "вшить" типы вашего конкретного стора (AppDispatch и RootState) в
  стандартные хуки react-redux один раз на весь проект» — correct; added: the typed `dispatch` is what
  lets thunks type-check.
- **TODO:** Connect `ProductList`: the three states (loading / error / data) and their copy; how a screen
  reader learns about loading and failure; after wiring, check in Redux DevTools and the Network tab how
  many requests leave on page load and why. Still unanswered: what gets a new object after `addToCart`
  (Feature 3); `clearCart` usage; the name `updateCart`; navigation without a router.

## 2026-12-27 — Components connected to the store (except the cart)

- **Did:** Connected `ProductList` to the store — reads `selectProducts`, `selectProductsStatus`,
  `selectProductsError`; dispatches `fetchProducts(12)` from an effect when the status is `idle`; renders
  three states (loading, error with a retry button, list). `MOCK_PRODUCTS` is no longer used by the list.
  `ProductCard` stays presentational and gets an `onAdd` prop; `ProductList` passes
  `(item) => dispatch(addToCart(item))`. `Header` reads `selectTotalCount` and `selectIsCartOpen`
  (`aria-expanded`); the cart button has no handler yet — the cart comes next. Renamed the quantity
  reducer `updateCart` → `changeQuantity`. Coach checks: `pnpm format`, `pnpm lint`, `pnpm build` green;
  `pnpm test` fails — no test files yet (deferred by the student).
- **Options considered:** No new options presented — the wiring follows the logged plan (`ProductList`
  dispatches `fetchProducts` on mount). Before the code the student was asked what the user sees in the
  loading and error states and how a screen reader learns about them.
- **Decision & justification:** Student's answers to the cart-slice questions. After `addToCart`: «ветка
  state products и все товары, которые не трогали останутся нетронутыми» — correct: the products branch
  keeps its reference, so the list does not re-render. `clearCart`: «будет использоваться в компоненте
  cart, который еще не делали мы». The name: «changeQuantity более точное имя чем updateCart» — renamed
  in the code.
- **Concepts explained:** coach's browser inspection of the student's dev server (accessibility snapshot
  and network log only): 12 cards render; two identical requests to `/products?limit=12` leave on one page
  load in development; after three "add to cart" clicks the header shows 3, while the button's accessible
  name still says "товаров: 1". Findings left as questions: why the `idle` guard in the effect does not
  stop the second request under StrictMode; the hardcoded `aria-label` against the dynamic visible count;
  no status or alert roles on the loading and error headings; the raw error text ("404", "Failed to
  fetch") shown to the user; the number 12 written twice; the missing favicon (console 404); mixed
  interface languages.
- **TODO:** Answer the findings. Cart flyout — before the code: a sketch (where it is rendered, how it
  opens and closes, what is inside) and how focus moves in and back out without direct DOM manipulation,
  which the task allows only for the theme attribute. Still open: navigation without a router.

## 2026-12-27 — Cart flyout: first version

- **Did:** Added `src/components/cart/cart.tsx` (+ `cart.css`) and rendered it in `App.tsx`; the header's
  cart button now dispatches `openCart`. The cart is an overlay with a backdrop button and a
  `<dialog aria-modal="true" aria-labelledby="cart-dialog-title">`: list of items (title, − / + quantity
  buttons with descriptive names, line total, remove), empty state "Корзина пуста", "Очистить"
  (`clearCart`), total from `selectTotalPrice`. Escape closes it through
  `window.addEventListener('keydown')` in an effect. The sketch and focus questions asked before the code
  were not answered — the code was written straight away. Coach checks: `pnpm build` green; `pnpm format`
  fails on `cart.tsx` and `cart.css`; `pnpm lint` warns `max-lines-per-function` (`Cart` — 122 lines,
  limit 50); `pnpm test` fails — no test files yet (deferred by the student).
- **Options considered:** None presented — the cart follows the student's earlier decisions (flyout, open
  flag in the cart slice, cart item as a product copy). After the code, three ways to handle Escape and
  focus were put up against the task's rule on direct DOM access: A. keep as is and be ready to defend
  `window.addEventListener`; B. no window listener — `onKeyDown` on the cart window plus moving focus into
  it on open (e.g. `autoFocus`); C. the native modal `<dialog>` via `showModal()`. Criteria: how each
  option fits the wording of Technical Requirements and Penalties in `docs/TASK.md`; what each gives for
  focus inside the window, Escape, focus return and the background; how it is tested in jsdom (Feature 8)
  and E2E (Feature 9); how much code is hand-written. Reading pointed to: `docs/TASK.md` → Technical
  Requirements, Penalties; `/a11y-review` after the change.
- **Decision & justification:** Not decided yet — asked on 2026-12-27 after the code.
- **Concepts explained:** coach's browser inspection of the student's dev server (accessibility snapshot
  only): the cart works — opens from the header, quantity buttons update the line total and the total
  ($219.90 → $329.85), Escape and the ✕ button close it. Focus facts shown to the student: on open, focus
  stays on the header button; Tab then moves to a product button behind the overlay; after closing with ✕
  no element has focus; the backdrop is a focusable button. Also pointed out: the `<dialog>` is shown
  without the `open` attribute only because CSS overrides `display`.
- **TODO:** Choose and justify the focus / Escape approach; fix formatting; decide how to split `Cart`
  (lint warning). Findings from the previous entry are still open: the hardcoded `aria-label` of the cart
  button, the double request in development, the loading and error states' accessibility and copy,
  navigation without a router.

## 2026-12-27 — Cart: Escape without a window listener (variant B)

- **Did:** Reworked the cart after the review: removed `window.addEventListener('keydown')`; Escape is now
  handled by `onKeyDown` on the `<dialog>`, which now carries the `open` attribute. Formatting fixed by
  the student (`pnpm format` green). Coach checks: `pnpm build` green; `pnpm lint` still warns
  `max-lines-per-function` (`Cart` — 117 lines); `pnpm test` fails — no test files yet (deferred by the
  student).
- **Options considered:** A. keep as is; B. no window listener — `onKeyDown` on the cart window plus
  moving focus into it on open; C. the native modal `<dialog>` via `showModal()`. Criteria: fit with the
  wording of Technical Requirements and Penalties in `docs/TASK.md`; what each gives for focus inside the
  window, Escape, focus return and the background; testing in jsdom and E2E; amount of hand-written code.
- **Decision & justification:** B. Student's words: «решил переписать замечание по
  window.addEventListener('keydown'). переписал во варианту B». The one-line reason was asked for and not
  stated.
- **Concepts explained:** `onKeyDown` on an element fires only when the key event starts inside that
  element, so Escape now depends on where focus is. Coach's browser check (accessibility snapshot only):
  right after opening the cart from the header, Escape does not close it — focus is still on the header
  button; after a click inside the window, Escape closes it.
- **TODO:** Finish variant B — move focus into the window when it opens (the second half of the option);
  then think about focus after closing and about the focusable backdrop. Still open: splitting `Cart`
  (lint warning); the hardcoded `aria-label` of the cart button; the double request in development; the
  loading and error states; navigation without a router.

## 2026-12-27 — Explain-back: two requests on page load

- **Did:** The student answered why two requests leave on one page load in development. No code change.
- **Options considered:** None — a check of understanding. What to do about the duplicate request in
  development was not decided.
- **Decision & justification:** Not a decision step. Student's words: «Два запроса происходят из-за того
  что при разработке в react все происходит два запроса. При деплое будет один же».
- **Concepts explained:** correct in substance: React StrictMode (wrapping the app in `src/main.tsx`)
  re-runs effect setup in development only, so a production build sends one request. StrictMode was not
  named by the student. Left as a question: why the `status === 'idle'` guard does not stop the second
  call (both runs of the effect close over the same render's `status`); and whether to leave the
  development-only duplicate as it is or to prevent duplicate requests — Redux Essentials part 5 covers
  that.
- **TODO:** Decide whether the duplicate request in development stays.

## 2026-12-27 — Theme via Context (first version)

- **Did:** Added `src/context/themeContex.tsx`: `Theme = 'light' | 'dark'`, a context created with a `null`
  default, `ThemeProvider` with `useState('light')`, a `useEffect` that sets `data-theme` on `<html>`,
  `toggleTheme`, and a `useTheme` hook that throws outside the provider. Wired `ThemeProvider` in
  `src/main.tsx`; the header button uses `useTheme`. CSS variables for light and dark in `src/main.css`
  (`[data-theme='dark']`); component styles are not switched over yet. The header cart button's
  `aria-label` is now dynamic. The three theme questions asked before the code (rationale, value shape,
  initial value) were not answered in words; the choices are visible in the code. Coach checks:
  `pnpm build` green; `pnpm format` fails on `themeContex.tsx`, `header.tsx`, `main.css`; `pnpm lint`
  warns `prefer-dom-node-dataset` and `max-lines-per-function` (`Cart`); `pnpm test` fails — no test files
  yet (deferred by the student).
- **Options considered:** Context value shape: only the theme / theme and toggle together / two contexts.
  Criteria given: who reads what; what re-renders when the theme changes; how to keep a stable reference
  to the value; how to test. Initial value: system setting / saved choice / constant. Rationale criteria
  for Feature 6: how often each value changes, how many components read it, no selective subscription in
  Context. Reading pointed to: `docs/context-api.md` → _Understanding Context API_.
- **Decision & justification:** As written in the code: theme and the toggle function in one value;
  initial theme is the `'light'` constant, not read from the system and not remembered. The rationale
  "theme in Context, cart in the store" in the student's own words was asked for and not given yet — it
  is the graded Feature 6.
- **Concepts explained:** the direct DOM use here is the one the task allows (the theme attribute in a
  `useEffect`). Coach's browser check of the student's dev server (computed styles only): the toggle
  works — `data-theme` goes light → dark → light, the button text changes, the body background follows
  the variable. In dark mode the headings and prices stay `rgb(0, 0, 0)` on a `#121212` background,
  because component styles do not use the variables yet. Findings left as questions: when
  `ThemeProvider` re-renders and what consumers get from the inline `value` object; what a screen reader
  learns about the current theme from the button; the file name `themeContex.tsx` (a letter missing).
- **TODO:** Write the Feature 6 rationale in the student's own words. Fix formatting; finish the dark-mode
  styles so the whole app switches; decide on the lint warning; rename the file. Still open from earlier:
  cart focus on open (the second half of variant B), `Cart` length, the loading and error states,
  navigation without a router.

## 2026-12-27 — Theme rationale (Feature 6) and memoized context value

- **Did:** The student wrote the rationale for Feature 6 in their own words and fixed the context value:
  `toggleTheme` is wrapped in `useCallback`, `value` in `useMemo` with `[theme, toggleTheme]`. The context
  file was renamed to `src/context/ThemeContext.tsx`. Coach checks: `pnpm build` green; `pnpm format`
  still fails on `ThemeContext.tsx`, `header.tsx`, `main.css`; `pnpm lint` still warns
  `prefer-dom-node-dataset` and `max-lines-per-function`; `pnpm test` fails — no test files yet (deferred
  by the student).
- **Options considered:** Same criteria as in "Theme via Context (first version)": how often each value
  changes; how many components read it; no selective subscription in Context. For the value — the
  question was when `ThemeProvider` re-renders and what consumers get from an object created in JSX.
- **Decision & justification:** Theme in Context, cart in the store. Student's words: «Тему кладут в React
  Context, потому что она меняется редко и затрагивает весь интерфейс целиком, а корзину — в Redux store,
  так как она обновляется часто, требует сложной логики и точечных перерисовок отдельных компонентов». The
  memoized value: «В моем случае все было бы нормально не было бы ререндеров, так у нас нет родительского
  компонента у themeProvider. Решил переписать».
- **Concepts explained:** the student's reasoning was checked: the provider sits at the root and
  re-renders only when its own state changes, so the inline object was harmless in this placement; with
  `useMemo` consumers re-render only when `theme` changes, and the provider stays safe if it is ever moved
  under a re-rendering parent. Noted without rewriting the student's text: the third criterion (no
  selective subscription in Context) is implied by "точечных перерисовок" rather than named.
- **TODO:** Use the same words in `README.md` at the finale (Feature 6 allows README or CHANGELOG). Fix
  formatting. Next decisions: cart persistence (Feature 7), testing strategy (Feature 8), E2E scope
  (Feature 9). Still open: cart focus on open, dark-mode styles, the loading and error states, navigation
  without a router.

## 2026-12-27 — Order update: persistence → styles → tests

- **Did:** The student set the next order of work. No code yet.
- **Options considered:** Cart persistence, put up for decision: A. persistence middleware; B. a store
  subscription; C. a custom hook writing to `localStorage`. Criteria given as questions: where the sync
  logic lives and who knows about it; rehydration on load and what to do with corrupted or old data; what
  exactly is saved (the open-window flag lives in the cart slice); how each option is tested; what
  dependencies each brings. Reading pointed to: `docs/state-management.md` → _Redux Toolkit Path_.
- **Decision & justification:** Order: first cart persistence, then styles, then tests. Student's words:
  «Сначала я напишу сохранение в localStorage и добавлю стили. Стили добавлять как раз хотел после
  добавления всего функционала. После буду писать тесты». The persistence approach itself is not chosen
  yet — asked again with this entry.
- **Concepts explained:** None in this step.
- **TODO:** Choose the persistence approach (A / B / C) with a one-line reason; say whether the
  open-window flag is saved and what happens on load with empty or corrupted storage.

## 2026-12-28 — Cart persistence: store subscription (variant B); styles and texts

- **Did:** Added cart persistence in `src/store/index.ts`: `loadCartFromStorage()` feeds
  `preloadedState.cart.items` (empty on missing, non-array or invalid JSON, with a warning in the
  console); a `store.subscribe` writes `cart.items` to `localStorage` under `mini-shop-cart` only when
  the items array reference changes; the open flag is not saved. Also restyled the components with the
  CSS variables for both themes and moved some blocks; part of the visible texts moved to English. Coach
  checks: `pnpm format` green; `pnpm build` green; `pnpm lint` still warns `max-lines-per-function`
  (`Cart` — 117 lines); `pnpm test` fails — no test files yet (deferred by the student).
- **Options considered:** A. persistence middleware; B. a store subscription; C. a custom hook writing to
  `localStorage`. Criteria: where the sync logic lives and who knows about it; rehydration on load and
  what to do with corrupted or old data; what exactly is saved; how each option is tested; what
  dependencies each brings. Reading pointed to: `docs/state-management.md` → _Redux Toolkit Path_.
- **Decision & justification:** B — a store subscription. Student's words: «Выбрал вариант В для
  реализации. Вариант С не выбрал чтобы логика сохранения в localStorage не была в компоненте и чтобы
  компонент отвечал только за отображение на странице. Вариант А не выбрал из-за того что мое
  приложение не такое сложное чтобы выбрать этот вариант. Если бы приложение было довольно большим и с
  большой логикой то выбрал бы вариант А. Флаг открытия в localStorage не сохраняется. Если localStorage
  битые данные или пусто то приложение загружается с пустой корзиной».
- **Concepts explained:** coach's browser checks of the student's dev server: the cart survives a reload
  (3 items before and after); only `items` are stored; invalid JSON gives an empty cart and a warning in
  the console. A gap shown to the student: an array of a wrong shape, e.g. `[{"id":1}]`, passes the
  `Array.isArray` check — the cart renders buttons named "… undefined", line totals `$NaN` and
  "Total: $NaN", with a React "Received NaN" error in the console. Theme: measured contrast — text is
  15–17:1 in both themes, but button labels on the accent background are 3.58:1 in light and 2.77:1 in
  dark, and footer links are 4.31:1 in light (WCAG AA asks 4.5:1 for normal text). Texts: Russian strings
  remain — all `aria-label`s, "Корзина пуста", "шт.", "Ошибка:", "Повторить попытку".
- **TODO:** Decide how to treat stored items of a wrong shape (validate, filter, or accept) — a test case
  for the testing step. Decide on button and link contrast. Finish the translation or keep two languages
  on purpose. Still open: cart focus on open, the loading and error states, `Cart` length, navigation
  without a router. Next by the student's order: styles, then tests.

## 2026-12-28 — UI texts: all in English

- **Did:** Translated the strings that were left — all `aria-label`s, the empty-cart text, the cart
  counter, the error heading and the retry button — so every visible and accessible name is in English;
  no Cyrillic left in `src`. Coach checks: `pnpm format` and `pnpm build` green; `pnpm lint` still warns
  `max-lines-per-function` (`Cart`); `pnpm test` fails — no test files yet (deferred by the student).
- **Options considered:** None presented — a follow-up on the review finding (Russian strings left after
  the first pass). The student was asked to pick one language and keep to it, because E2E locators rely
  on accessible names.
- **Decision & justification:** One language for the interface and its accessible names — English.
  Student's words: «перевел на английский язык все элементы».
- **Concepts explained:** accessible names as the contract between the UI and E2E locators.
- **TODO:** Use these names in the E2E specs. Still open: stored items of a wrong shape, button and link
  contrast, cart focus on open, the loading and error states, `Cart` length, navigation without a router.
  Next by the student's order: tests — the testing-strategy decision was put up with this entry.

## 2026-12-28 — Testing strategy (Feature 8)

- **Did:** Decided how to test, before the first tests are written. No test code yet.
- **Options considered:** Store — A. directly: reducers as pure functions with a given action, selectors
  with a given state; B. through components: render inside `<Provider>` with a test store, click, check
  the DOM. FakeStore API — A. stub `fetch` (`vi.stubGlobal` / `vi.spyOn`); B. mock the `productsApi`
  module (`vi.mock`); C. MSW as an extra dependency. Theme context — A. through a component inside
  `<ThemeProvider>`; B. the `useTheme` hook alone with `renderHook`; C. both. Criteria given as
  questions: what a failing test says about where the bug is; how Feature 3 is proven; how much code one
  test needs; how close the test stays to the real network boundary; what stays covered; how much setup
  is needed; what the context test proves; whether the "hook without provider" branch gets covered.
  Reading pointed to: `docs/README.md` → Vitest, React Testing Library. Also asked: how to get a clean
  store and a clean `localStorage` between tests, since the store is a module singleton that writes to
  storage.
- **Decision & justification:** Store — both ways. Student's words: «store лучше тестировать обоими
  способами: клики на стороне компонента, а логику в самом store». Theme context — both. Student's
  words: «theme context тестировать лучше обоими способами: логику в отдело, а клики по кнопке в
  компоненте». FakeStore API — «лучше тестировать с помощью моковых данных»: the mechanism (stubbed
  `fetch`, mocked module or MSW) was not named — asked again; no reason was given for any of the three
  choices.
- **Concepts explained:** each level tests its own thing — store logic against pure functions, user
  behaviour against rendered components; accessible names as the contract with the tests; test-case
  candidates collected from the reviews.
- **TODO:** Name the API mocking mechanism. Say how the store and `localStorage` are reset between
  tests. Write the tests in slices: store logic directly → products slice with the mocked API →
  components → theme context; reach the coverage bar, after which a push passes the hook again.

## 2026-12-28 — Unit tests: cart slice, products slice, API

- **Did:** Wrote `src/store/slices/cartSlice.test.ts` (7 tests: initial state, add, increment an existing
  item, change quantity and removal at zero, remove by id and clear, open and close, totals),
  `src/store/slices/productSlice.test.ts` (3 tests: pending, fulfilled, rejected — a fresh
  `configureStore` per test, `getProducts` replaced with `vi.spyOn`) and `src/api/productsApi.test.ts`
  (3 tests: the URL without and with `limit`, throwing on a non-OK response — `fetch` replaced with
  `vi.spyOn(globalThis, 'fetch')`). `MOCK_PRODUCTS` from `src/mocks/shopMocks.ts` is the fixture. Coach
  checks: `pnpm test` — 13 of 13 pass; `pnpm coverage` passes the thresholds (statements 91.07, branches
  83.33, functions 80, lines 100); `pnpm build` green; `pnpm format` fails on the three test files;
  `pnpm lint` warns `require-await` twice in `productsApi.test.ts` and `max-lines-per-function` in
  `cartSlice.test.ts` and `Cart`.
- **Options considered:** Follows "Testing strategy (Feature 8)". The two questions left open there were
  answered in the code: the API call is replaced at two levels — `fetch` in the API test, the
  `getProducts` export in the slice test; a clean store comes from a new `configureStore` in each test.
- **Decision & justification:** No new decision — the first slice of the logged testing strategy.
  Student's words: «Написал тесты для двух слайсов и апи. Дальше не шел».
- **Concepts explained:** what the coverage number covers: in this setup the report includes only the
  files loaded during the test run — `cartSlice.ts`, `productsSlice.ts`, `productsApi.ts`,
  `shopMocks.ts`. The components, `ThemeContext.tsx`, `store/hooks.ts` and `store/index.ts`
  (persistence) are neither tested nor counted. Review findings left as questions: no test proves that
  a reducer leaves the previous state untouched; uncovered branches — `changeQuantity` for an id that
  is not in the cart, and the fallback message when a rejection carries no message; `getProducts(0)`
  and a rejected `fetch` are not tested; some tests check two behaviours under one name; the test file
  name `productSlice.test.ts` against the source `productsSlice.ts`.
- **TODO:** Fix formatting; decide on the lint warnings in the tests; decide whether untested files
  should count in the coverage report. Next slices: components (`Header`, `ProductCard`, `Cart`,
  `ProductList` with its three states) inside `<Provider>` and `<ThemeProvider>`, the Feature 3 test,
  the theme context, the persistence in `store/index.ts`. Still open from earlier: stored items of a
  wrong shape, button contrast, cart focus on open, `Cart` length, navigation without a router.

## 2026-12-28 — Unit tests: components, theme context, persistence; focus moved into the cart

- **Did:** Added `cart.test.tsx` (5 tests), `header.test.tsx` (1), `productList.test.tsx` (3: loading
  then cards, add to cart, error and retry), `footer.test.tsx` (1), `ThemeContext.test.tsx` (3: the hook
  alone with `renderHook`, throws outside the provider, the header button and the `data-theme`
  attribute) and `store/index.test.ts` (3: saves items only, restores with the window closed, corrupted
  JSON gives an empty cart — `vi.resetModules()` and `localStorage.clear()` before each test). Components
  are rendered inside `<Provider>` with a fresh `configureStore` per test, and inside `<ThemeProvider>`
  where it is needed. Added `coverage.include: ['src/**/*.{ts,tsx}']` to `vite.config.ts`, so untested
  files count in the report. Cart: on open, focus moves to the close button through a ref and an
  effect. Coach checks: `pnpm test` — 29 of 29 pass; `pnpm coverage` — statements 98.52, branches 88.63,
  functions 98.14, lines 98.34, thresholds pass; `pnpm format` and `pnpm build` green; `pnpm lint` warns
  `max-lines-per-function` in four `describe` callbacks and in `Cart` (125 lines). Tests exist now, so
  the pre-push hook can pass again.
- **Options considered:** Follows "Testing strategy (Feature 8)". Questions left open there were
  answered in the code: untested files now count in the coverage report; a clean store and storage come
  from a fresh `configureStore` per render and, for the real store, from `vi.resetModules()` with
  `localStorage.clear()`.
- **Decision & justification:** No new decision beyond the logged strategy; the choices made in the code
  are listed above. Student's words: «Добавил тесты компонентов и подправил фокус в нопке закрытия
  корзины».
- **Concepts explained:** coach's browser check of the student's dev server: Escape now closes the cart
  right after opening — focus lands on the close button; after closing with ✕ no element has focus, as
  before. Findings left as questions: the Feature 3 test (the list does not re-render when an item is
  added) is still not written, although the student chose to prove it with a test; no test asserts the
  focus move; `App.tsx` is in the report at 0%; uncovered branches — `cart.tsx:30`,
  `ThemeContext.tsx:28`, `store/index.ts:42`, `cartSlice.ts:36`, `productsSlice.ts:38`; stored items of
  a wrong shape are still not tested; several tests check three behaviours under one name; the
  imperative `focus()` touches the same task rule for which the window listener was removed.
- **TODO:** Write the Feature 3 test. Decide on the focus call against the task's rule on direct DOM
  access, and on focus after closing. Cover `App.tsx` and the open branches; add the wrong-shape
  storage test. Decide on the lint warnings in the tests. Next decision: E2E scope and structure
  (Feature 9). Still open: button contrast, the loading and error states, `Cart` length, navigation
  without a router.

## 2026-12-28 — Feature 3 proven with a test; E2E decision put up

- **Did:** Added the test "does not re-render product list when adding an item to cart" to
  `productList.test.tsx`: `ProductCard` is wrapped in `vi.spyOn`, the number of calls is taken after the
  list has loaded and asserted to equal the number of mock products, then "Add … to cart" is clicked —
  the cart gets one item and the call count stays the same. Coach checks: `pnpm test` — 30 of 30 pass;
  `pnpm coverage` unchanged (statements 98.52, thresholds pass); `pnpm build` green; `pnpm format`
  fails on `productList.test.tsx` (indentation of the new test); `pnpm lint` adds `require-unicode-regexp`
  for the new regular expression.
- **Options considered:** E2E scope and structure (Feature 9), put up for decision. Journeys — A. the
  four named in the task (add to cart, change quantity, cart persists across navigation, theme toggle);
  B. those plus reload persistence and the empty cart; C. one long end-to-end user path. Network — stub
  FakeStore API with `page.route` vs the real API. Isolation — Playwright's fresh context per test vs
  clearing `localStorage` explicitly. Structure — a page-object helper vs inline role-based locators.
  Criteria: what each spec proves; what a failure tells; runtime and CI reliability; determinism of the
  data; how many specs share locators. Reading pointed to: `docs/README.md` → Playwright, Mock APIs.
  The question open since 2026-12-26 was raised again as the blocker: what "navigation" is in an app
  without a router, since the task names the journey "cart persists across navigation"
  (Features 4 and 9) — A. views switched by state; B. a real link, which is a full reload; C. a router
  after all.
- **Decision & justification:** Feature 3 check — implemented as decided on 2026-12-27 (a test).
  Student's words: «дописал тест по фиче 3». E2E decisions — not made yet.
- **Concepts explained:** the test counts `ProductCard` calls as a proxy for list renders; left as a
  question: when the two numbers could diverge (a memoized card). Still open from the previous entry: a
  test for the focus move, `App.tsx` at 0%, the uncovered branches, stored items of a wrong shape.
- **TODO:** Fix the formatting of the test. Answer the E2E questions — first of all what "navigation" is
  without a router. `e2e/example.spec.ts` still expects the placeholder heading and must be replaced;
  the first run needs `pnpm exec playwright install chromium`.

## 2026-12-28 — E2E: first spec

- **Did:** Replaced `e2e/example.spec.ts` with `e2e/shop.spec.ts`: one test — "completes purchase flow,
  persists cart on reload, and toggles theme". It adds two products, checks the cart button's accessible
  name "Open cart, items: 2", reloads and checks it again, opens the cart, checks the total, removes an
  item, closes the cart with Escape, toggles the theme and checks `data-theme` on `<html>`. The product
  request is stubbed with `page.route('**/products*')` and an inline fixture; locators are role-based and
  written inline; isolation relies on Playwright's fresh context per test. Coach checks: `pnpm e2e` — one
  of one passes against the built app (11.3 s); `pnpm format` fails on `e2e/shop.spec.ts`; `pnpm lint`
  unchanged (warnings about function length only); `pnpm verify:harness` green.
- **Options considered:** The E2E questions put up on 2026-12-28 — journeys (the four named in the task /
  those plus reload and the empty cart / one long path), network (`page.route` vs the real API),
  isolation (fresh context vs clearing `localStorage`), structure (page object vs inline locators), and
  what "navigation" is without a router.
- **Decision & justification:** As written in the code: the API is stubbed with `page.route`; one long
  path; a fresh context per test; inline role-based locators. No reason was stated for any of them, and
  the navigation question was not answered. Student's words: «добавил e2e тесты».
- **Concepts explained:** the spec was compared with the journeys named in Feature 9 (add to cart,
  change quantity, cart persists across navigation, theme toggle): add to cart and theme toggle are
  covered; the quantity is not changed in E2E — an item is removed instead; "cart persists across
  navigation" is not covered — reload is a different journey (Feature 7), and the app still has no
  navigation. Questions left: why the spec focuses the close button itself before Escape, and what it
  will not notice if the app stops moving focus; where else the page goes to the network (the fixture's
  `image` values are real addresses); what the test name says when only the theme step fails.
- **TODO:** Add the missing journeys — changing the quantity, and the cart persisting across navigation
  (first decide what "navigation" is: views switched by state, a real link, or a router). Consider
  asserting the focus instead of setting it. Fix the formatting. Then the finale: the rationale in
  `README.md`, deployment, the PR into `state-management`.

## 2026-12-28 — E2E: second version — quantity, navigation, reload

- **Did:** Reworked `e2e/shop.spec.ts` into two tests. "adds items, changes quantity with + and -,
  removes item, and toggles theme": adds two products, opens the cart, increases and decreases the
  quantity and checks the total and the cart button's name, removes an item, closes with Escape, toggles
  the theme. "persists cart across navigation and page reload": adds a product, leaves for
  `about:blank`, returns with `goBack()`, checks the cart button's name, reloads, opens the cart and
  checks the item and the total. Coach checks: `pnpm e2e` — 2 of 2 pass against the built app (7.5 s);
  `pnpm format` still fails on `e2e/shop.spec.ts`; `pnpm lint` adds a `max-lines-per-function` warning
  for the spec's `describe`.
- **Options considered:** Same E2E questions as in "E2E: first spec", plus the journeys named in
  Feature 9.
- **Decision & justification:** As written in the code: "navigation" is leaving the page and coming
  back through the browser history. No reason was stated. Student's words: «Подправил e2e тесты».
- **Concepts explained:** against the Feature 9 list: add to cart, change quantity, theme toggle and
  navigation are covered now, plus reload. Questions left: what the browser does on `goto('about:blank')`
  and `goBack()` — a new document or a restore from the back-forward cache — and where the cart gets its
  item after the return; the spec still focuses the close button itself before Escape; the fixture's
  image URLs are real addresses.
- **TODO:** Fix the formatting. Finale: deployment and the live link in the PR, the PR into
  `state-management`, the reasons still owed to the log, the open review findings; `/defend` before the
  PR.
